"""The men's skin, made in Blender from the game's own measurements (The rig 7.349). Run by scripts/make-body.cjs:

    blender -b -P scripts/body-mesh.py -- <spec.json> <out folder>

WHAT COMES IN (spec.json, written by make-body.cjs from the game itself): the rest pose's 17 joints, the standard man's
limb and trunk widths as he is drawn dressed (kit.ts limbsOf, trunkOf), his body's lengths (physique.ts), the bones'
names, how many triangles each piece may have at each level of detail, and a few poses of the battle as bone
matrices, to look at.

WHAT IS MADE. A dressed man in the rest pose, as closed shapes laid over one another, each cut to those measurements:
a jacket's trunk, a collar, a neck, the seat of his trousers; for each side a shoulder, an upper arm, a forearm with a
cuff, a hand with its fingers curled and a thumb, a thigh, a knee, a shin bloused into the boot, a boot with its shaft,
upper and sole. Each shape knows, at every point, what it is (sleeve, hand, trouser, boot, skin), from where the point
lies along its limb.

The shapes of his clothes are then fused into one surface (Blender's voxel remesh: the union of their volumes),
smoothed so that a shoulder runs into a chest as cloth does; a hand, a boot and his neck are each fused into a surface
of their own, which the cloth's end is drawn over. Each is thinned to every level of detail. A point of a thinned
surface takes what it is from the nearest point of the shapes it was fused from, and the bones that carry it from
where it stands (one smooth field over space: `field`).

WHAT GOES OUT (the out folder): body.json, every level's points, normals, triangles, bones and cloth, in Blender's
own axes (the man faces -Y, his left is +X, up is +Z), for make-body.cjs to pack as a .glb; and sheet-*.png, pictures
of the result to judge it by before it goes near the game.

THE AXES. The game's ground is x east, y south, z up, so a man facing east has his RIGHT at +y: a left-handed set.
Everything below is worked in that set ("man space": front, right, up), since the measurements are in it, and turned
into Blender's right-handed one only where a mesh is made: (x, y, z) = (-right, -front, up). That is a mirror, as it
must be, so the man in Blender is the right way round and not his own reflection. """
import bpy, bmesh, json, math, os, sys
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.interpolate import poly_3d_calc

ARGS = sys.argv[sys.argv.index('--') + 1:]
SPEC = json.load(open(ARGS[0]))
OUT = ARGS[1]
BONES = SPEC['bones']
BI = {n: i for i, n in enumerate(BONES)}
NB = len(BONES)
RJ = np.array(SPEC['rj'], float).reshape(17, 3)
J = SPEC['joints']
LIMB, TRUNK, SEG = SPEC['limbs'], SPEC['trunk'], SPEC['seg']
# cloth channels: how far down the arm, how far down the leg, bare neck, and how dark (1 the cloth's own colour)
ARM_C, LEG_C, NECK_C, TONE_C = 0, 1, 2, 3
ARM_SPAN, LEG_SPAN = SPEC['cloth']['armSpan'], SPEC['cloth']['legSpan']


def unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


def smooth(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def ring(c, ax, ay, a_pos, a_neg, b, n=2.0, count=32):
    """A closed curve round c in the plane of ax and ay: a superellipse (n = 2 an ellipse, more a rounder box),
    a_pos out along +ax, a_neg along -ax, b either way along ay."""
    th = np.arange(count) * (2 * math.pi / count)
    cs, sn = np.cos(th), np.sin(th)
    x = np.sign(cs) * np.abs(cs) ** (2.0 / n) * np.where(cs >= 0, a_pos, a_neg)
    y = np.sign(sn) * np.abs(sn) ** (2.0 / n) * b
    return np.asarray(c, float)[None, :] + x[:, None] * np.asarray(ax, float)[None, :] + y[:, None] * np.asarray(ay, float)[None, :]


def loft(rings, round0=0.0, round1=0.0):
    """Rings joined into a closed skin, each end shut with a fan about its middle (pushed out by round0, round1 along
    the loft's line, for a domed end)."""
    n = len(rings[0])
    verts = [p for r in rings for p in r]
    faces = []
    for k in range(len(rings) - 1):
        for i in range(n):
            a, b = k * n + i, k * n + (i + 1) % n
            faces.append((a, b, b + n, a + n))
    c0, c1 = np.mean(rings[0], axis=0), np.mean(rings[-1], axis=0)
    if len(rings) > 1:
        d0, d1 = unit(c0 - np.mean(rings[1], axis=0)), unit(c1 - np.mean(rings[-2], axis=0))
        c0, c1 = c0 + d0 * round0, c1 + d1 * round1
    i0, i1 = len(verts), len(verts) + 1
    verts += [c0, c1]
    last = (len(rings) - 1) * n
    for i in range(n):
        faces.append((i0, (i + 1) % n, i))
        faces.append((i1, last + i, last + (i + 1) % n))
    return np.array(verts), faces


def ellipsoid(c, ax, ay, az, ra, rb, rc, count=24, bands=9):
    rings = []
    for k in range(1, bands):
        lat = -math.pi / 2 + math.pi * k / bands
        rings.append(ring(np.asarray(c) + np.asarray(az) * (rc * math.sin(lat)), ax, ay, ra * math.cos(lat), ra * math.cos(lat), rb * math.cos(lat), 2.0, count))
    return loft(rings, rc * (1 - math.sin(math.pi / 2 - math.pi / bands)), rc * (1 - math.sin(math.pi / 2 - math.pi / bands)))


def tube(a, z, x, rows, n=2.0, count=28, round0=0.0, round1=0.0):
    """A limb's sleeve along the line z from a: rows of (how far along, half-width along x, half-width along y, and
    optionally how far its middle sits out along x, and along y). y is z cross x."""
    y = np.cross(z, x)
    rings = []
    for row in rows:
        d, rx, ry = row[0], row[1], row[2]
        off = row[3] if len(row) > 3 else 0.0
        offy = row[4] if len(row) > 4 else 0.0
        rings.append(ring(np.asarray(a) + np.asarray(z) * d + np.asarray(x) * off + y * offy, x, y, rx, rx, ry, n, count))
    return loft(rings, round0, round1)


PARTS = []


def part(vf, cloth, trunk=False, group='body'):
    """A shape, what each point of it is (its cloth numbers), whether it is one of his trunk's, and which surface it
    is fused into (his clothes: 'body'; or 'hand', 'boot', 'neck'). Which bones carry a point is not the shape's to
    say (field)."""
    v, f = vf
    PARTS.append({'v': v, 'f': f, 'c': cloth(v), 'trunk': trunk, 'group': group})


def mirror(v):
    m = np.array(v, float)
    m[:, 1] = -m[:, 1]
    return m


# ---- which bones carry a point -----------------------------------------------------------------------------------
# ONE FIELD OVER SPACE. A point's bones depend on where it stands in the rest pose, so two points side by side on the
# fused surface have nearly the same bones, whichever shapes they came from. (A rule for each shape left a cliff along
# every seam, and an edge across it was drawn out thirteen times its length when he crouched.)
#
# HIS SHOULDERS AND HIS HIPS ARE BALLS THAT TURN IN PLACE, as the old figure's were (every limb had a round end about
# its joint). A ball about such a joint is carried whole by ONE bone, so it keeps its size however far the joint
# turns, and the bone on the other side takes its points up over a hand's breadth clear of the ball.
#   - his trunk's shapes, and a ball about each hip, are his trunk's (his seat stays round when his thighs rise); a
#     leg is its own by how far it stands clear of them, sooner on its front than behind (the fold of his hip)
#   - the ball of his shoulder is his arm's, and with the arm goes what of his trunk lies within a few fingers of the
#     ball (the muscle that rounds a shoulder is the arm's, and draws his chest and back after it); the rest of his
#     arm is its own by how far it stands clear of his trunk
# HIS KNEES AND HIS ELBOWS ARE HINGES, AND SHARE THEIR BEND ACROSS THE JOINT. A point is the upper bone's above the
# joint and the lower bone's below it, by how far it stands from the plane that halves the bend, turning from the one
# to the other over the limb's own half thickness either side of that plane (HINGE). A point held by both bones lands
# between where each would put it, nearer the hinge than either by the cosine of half the turn from the pose the skin
# was modelled in: 8 parts in 100 at the 45 degrees a kneeling man's knee is turned, and that in the joint's own round
# alone; past the joint, a bone's surface is that bone's, and no other moves it. (These were balls too at first, a
# knee's the thigh's and an elbow's the forearm's, the other bone taking its points up over a hand's breadth clear of
# the ball. A dressed knee's ball is 8 cm about the joint, so the top quarter of his shin was carried more by his
# thigh than by itself: on a straight leg the front of his shin sank to the bone under his knee, from 7.2 cm off it
# to 0.3, and the knee a man knelt on stood 4.6 cm into the ground where the old figure's was 0.9 cm in.)
#   - along a limb: the swing bone by the joint, turning into the bone that carries the twist down the upper part; his
#     hand past his wrist; his boot below his ankle and forward of his shin
#   - within his trunk: his pelvis below, his chest above, his neck near its own line
PELVIS, CHEST, HEAD = RJ[J['pelvis']], RJ[J['chest']], RJ[J['head']]
pz, cz = PELVIS[2], CHEST[2]
lean = (HEAD[0] - CHEST[0]) / (HEAD[2] - CHEST[2])                 # his neck's lean forward, as the pose has it
# the balls' radii: the limb's own there and a few millimetres, so the joint's surface is inside and nothing carried
# with the ball can stand out of it (what is inside a ball that turns about its middle stays inside); and how far
# clear of a ball the other bone has a point to itself
BALL = {'Sh': LIMB['upper'][0] / 2 + 0.003, 'Hi': LIMB['thigh'][0] / 2 + 0.004}
CLEAR = {'Sh': 0.05, 'Hi': 0.11}
# a hinge's reach either side of the plane that halves its bend: the limb's own half thickness at the joint. Wide
# enough that the outside of the bend is not folded over itself when the limb straightens (a point's share has to
# change more slowly round the joint than one in the turn: a reach over three quarters of the half thickness times
# the turn in radians, 5.2 cm for a knee straightened 50 degrees), and no wider than the joint's own round
HINGE = {'El': LIMB['upper'][1] / 2, 'Kn': LIMB['thigh'][1] / 2}
DRAWN = 0.06                                                          # how far from his shoulder's ball his trunk is drawn after his arm
FOLD = 0.025                                                          # and how far clear the front of his thigh is its own: the fold of his hip
FRONT_OF = np.array([1.0, 0, 0])


def C(n, arm=0.0, leg=0.0, neck=0.0, tone=1.0):
    c = np.zeros((n, 4))
    c[:, ARM_C], c[:, LEG_C], c[:, NECK_C], c[:, TONE_C] = arm, leg, neck, tone
    return c


def limb_axes(a, b, c):
    return unit(b - a), unit(c - b), float(np.linalg.norm(b - a))


def off_line(P, a, z, length):
    """How far each point is from the line from a along z, taken no farther along it than length."""
    d = np.clip((P - a) @ z, 0.0, length)
    return np.linalg.norm(P - a - np.outer(d, z), axis=1)


def field(P, clear):
    """Each point's share of every bone (rows add up to 1), from where it stands in the rest pose (man space) and how
    far it stands clear of his trunk's own shapes (m)."""
    P = np.asarray(P, float)
    n, z = len(P), P[:, 2]
    reach, shares = [], []
    for s in ('l', 'r'):
        # HIS ARM
        a, b, c = [RJ[J[s + k]] for k in ('Sh', 'El', 'Ha')]
        z1, z2, l1 = limb_axes(a, b, c)
        d1, d2 = (P - a) @ z1, (P - b) @ z2
        side = (P - b) @ unit(z1 + z2)                                # more than nought: his forearm's side of the elbow
        e = smooth(-HINGE['El'], HINGE['El'], side)                   # his forearm's share
        t = smooth(0.04, 0.26, d1)                                    # the twist, taken up down his upper arm
        h = smooth(SEG['forearm'] - 0.03, SEG['forearm'] + 0.03, d2)  # past his wrist
        w = np.zeros((n, NB))
        w[:, BI[s + 'ArmT']], w[:, BI[s + 'Arm']] = (1 - t) * (1 - e), t * (1 - e)
        w[:, BI[s + 'Fore']], w[:, BI[s + 'Hand']] = e * (1 - h), e * h
        own = np.maximum(smooth(0.0, CLEAR['Sh'], clear), 1 - smooth(0.0, DRAWN, np.linalg.norm(P - a, axis=1) - BALL['Sh']))
        reach.append(np.minimum(off_line(P, a, z1, l1), off_line(P, b, z2, 0.5)) / LIMB['upper'][0])
        shares.append((w, own))
        # HIS LEG, and his boot with it
        a, b, c = [RJ[J[s + k]] for k in ('Hi', 'Kn', 'Fo')]
        z1, z2, l1 = limb_axes(a, b, c)
        l2 = float(np.linalg.norm(c - b))
        d1 = (P - a) @ z1
        side = (P - b) @ unit(z1 + z2)                                # more than nought: his shin's side of the knee
        e = smooth(-HINGE['Kn'], HINGE['Kn'], side)                   # his shin's share (and his boot's, below)
        t = smooth(0.06, 0.34, d1)
        # his boot: below his ankle, and forward of his shin's own line as far up as the foot of its tongue. The ankle
        # is 10 cm over the ground (his foot's point 5, FEET.sole under it): the shaft above it is his shin's, tongue
        # and all, so that a boot laid back behind a kneeling man turns under its shaft and does not take the shaft's
        # front down into the ground with it
        low = 1 - smooth(c[2] + 0.019, c[2] + 0.084, z)
        ahead = P[:, 0] - (c[0] + z2[0] / z2[2] * (z - c[2]))
        foot = np.maximum(low, smooth(0.035, 0.075, ahead) * (1 - smooth(c[2] + 0.034, c[2] + 0.094, z)))
        w = np.zeros((n, NB))
        w[:, BI[s + 'ThighT']], w[:, BI[s + 'Thigh']] = (1 - t) * (1 - e), t * (1 - e)
        w[:, BI[s + 'Shin']], w[:, BI[s + 'Foot']] = e * (1 - foot), e * foot
        # how far clear of his trunk a point of his leg is the leg's own depends on which side of his thigh it is on.
        # Behind, where his seat is drawn out round the bend as his thigh rises, a hand's breadth: the stretch is
        # shared along it. Before, where his thigh folds up against his belly, two fingers: a point held half by his
        # trunk and half by his thigh lands midway between hanging and risen, which is down inside the fold, and a
        # hand's breadth of sharing there cut a notch out of the top of a kneeling man's thigh (its top began 22 cm
        # out from the joint, and the grass showed between his thigh and his belly)
        fore = unit(FRONT_OF - (FRONT_OF @ z1) * z1)                  # his thigh's own front, square to its line
        round_it = ((P - a) - np.outer(d1, z1)) @ fore / (LIMB['thigh'][0] / 2)      # 1 on its front, -1 on its back
        width = CLEAR['Hi'] + (FOLD - CLEAR['Hi']) * smooth(-0.4, 0.5, round_it)
        own = smooth(0.0, 1.0, np.minimum(clear, np.linalg.norm(P - a, axis=1) - BALL['Hi']) / width)
        boot_line = off_line(P, c + np.array([-0.07, 0, -0.01]), np.array([1.0, 0, 0]), 0.27)
        reach.append(np.minimum(np.minimum(off_line(P, a, z1, l1), off_line(P, b, z2, l2)), boot_line) / LIMB['thigh'][0])
        shares.append((w, own))
    # a point clear of his trunk is the limb's whose line it is nearest (in that limb's own thicknesses)
    whose = np.argmin(np.stack(reach), axis=0)
    out, limb = np.zeros((n, NB)), np.zeros(n)
    for k, (w, own) in enumerate(shares):
        m = whose == k
        out[m] = w[m] * own[m, None]
        limb[m] = own[m]
    up = smooth(pz + 0.05, pz + 0.31, z)                             # his pelvis turning into his chest, up his waist
    from_neck = np.hypot(P[:, 0] - (CHEST[0] + lean * (z - cz)), P[:, 1])
    nk = smooth(cz - 0.01, cz + 0.07, z) * (1 - smooth(0.075, 0.125, from_neck))
    out[:, BI['pelvis']] += (1 - limb) * (1 - up)
    out[:, BI['chest']] += (1 - limb) * up * (1 - nk)
    out[:, BI['neck']] += (1 - limb) * up * nk
    return out / np.maximum(out.sum(axis=1, keepdims=True), 1e-12)


def arm_along(s):
    """How far down an arm a point is, on the cloth's scale (0 at his shoulder, 1 at ARM_SPAN metres along)."""
    a, b, c = [RJ[J[s + k]] for k in ('Sh', 'El', 'Ha')]
    z1, z2, l1 = limb_axes(a, b, c)
    return lambda v: np.where((v - b) @ unit(z1 + z2) < 0, np.clip((v - a) @ z1, 0, l1), l1 + np.clip((v - b) @ z2, 0, 1)) / ARM_SPAN


def leg_along(s):
    a, b, c = [RJ[J[s + k]] for k in ('Hi', 'Kn', 'Fo')]
    z1, z2, l1 = limb_axes(a, b, c)
    return lambda v: np.where((v - b) @ unit(z1 + z2) < 0, np.clip((v - a) @ z1, 0, l1), l1 + np.clip((v - b) @ z2, 0, 1)) / LEG_SPAN


# ---- the shapes (man space: front, right, up; the right side made, the left its mirror) --------------------------
# THE RULE THEY ARE CUT TO. The skin lies inside the figure the game drew before it (SPEC['figure'], from
# scripts/body-figure.cjs: three columns for his trunk, bars for his shoulders and hips, a tapered round limb a bone, a
# round fist, boxes for his boots), because that figure is what the rest of him is fitted to: his carrier and pouches,
# his pack, the rifle the pose holds clear of his chest. So every width below is that figure's own, from the same
# measurements, and the forms are worked INTO it: a chest fuller than a waist, shoulders that slope from his neck, an
# upper arm deeper than it is wide, a calf behind a shin. Where the skin does leave the figure it is printed (OUTSIDE).
FRONT, RIGHT, UP = np.array([1.0, 0, 0]), np.array([0, 1.0, 0]), np.array([0, 0, 1.0])
CL = SPEC['cloth']
MID, SIDE, SPREAD = TRUNK['mid'], TRUNK['side'], TRUNK['spread']
hip_y, hip_z = abs(RJ[J['rHi']][1]), RJ[J['rHi']][2]
sh_y, sh_z = abs(RJ[J['rSh']][1]), RJ[J['rSh']][2]
hb = hip_y + LIMB['hips'] / 2            # half his breadth over his hips
hem = CL['hem']


def deep(z):
    """Half his trunk's depth at a height: his seat's below, his chest's above (kit.ts trunkOf mid)."""
    u = min(1.0, max(0.0, (z - pz) / (cz - pz)))
    return (MID[0] + (MID[1] - MID[0]) * u) / 2


def broad(z):
    """Half his trunk's breadth: his waist's below, his chest's above (trunkOf side and spread)."""
    u = min(1.0, max(0.0, (z - pz) / (cz - pz)))
    return SPREAD + (SIDE[0] + (SIDE[1] - SIDE[0]) * u) / 2


def trunk_ring(z, c, af, ab, b, n=2.3):
    return ring([c, 0, z], FRONT, RIGHT, af, ab, b, n, 48)


def jacket_row(z, c, front, back, side, n=2.3):
    """A ring of the jacket at a height, so much inside his depth before and behind, and his breadth."""
    return trunk_ring(z, c, deep(z) - front, deep(z) - back, broad(z) - side, n)


jacket = lambda v: C(len(v))
# THE JACKET: its skirt over his hips, in at his waist, his chest fullest a hand under his armpits, his back rounder
# across the shoulder blades; then out to his shoulders and up the slope of them to the root of his neck. From his waist
# to his armpits it is round as an egg is (a plain ellipse, no squarer): that is where his carrier goes round him, and
# its band is drawn 1.5 cm off the old figure's side columns, which a squarer chest's corners came through.
part(loft([
    trunk_ring(hem, 0.000, 0.101, 0.113, hb + 0.005, 2.6),
    trunk_ring(hip_z, 0.000, 0.110, 0.119, hb + 0.004, 2.5),
    jacket_row(pz + 0.03, 0.000, 0.006, 0.005, -0.008, 2.4),
    jacket_row(pz + 0.10, 0.001, 0.008, 0.010, 0.002, 2.0),
    jacket_row(pz + 0.20, 0.002, 0.009, 0.009, 0.002, 2.0),
    jacket_row(pz + 0.30, 0.003, 0.001, 0.006, 0.000, 2.0),
    jacket_row(pz + 0.37, 0.002, 0.003, 0.004, -0.004, 2.1),
    trunk_ring(sh_z - 0.035, -0.002, deep(sh_z) - 0.012, deep(sh_z) - 0.008, sh_y - 0.014),
    trunk_ring(sh_z - 0.008, -0.005, 0.104, 0.112, sh_y - 0.002, 2.2),
    trunk_ring(sh_z + 0.012, -0.008, 0.088, 0.102, sh_y - 0.030, 2.1),
    trunk_ring(cz + 0.004, -0.008, 0.074, 0.092, 0.116, 2.0),
    trunk_ring(cz + 0.022, -0.006, 0.068, 0.084, 0.084, 2.0)]), jacket, trunk=True)
# HIS COLLAR standing round the root of his neck, and his neck up through it into his head (leaning as the pose's does)
nr = LIMB['neck'] / 2
part(loft([ring([CHEST[0] + lean * (z - cz) - 0.004, 0, z], FRONT, RIGHT, a, a + 0.008, a + 0.004, 2.0, 32)
           for z, a in ((cz + 0.004, 0.071), (cz + 0.030, 0.070), (cz + 0.052, 0.0675))]), jacket, trunk=True)
part(loft([ring([CHEST[0] + lean * (z - cz), 0, z], FRONT, RIGHT, nr - 0.002, nr, nr - 0.001, 2.0, 28)
           for z in (cz - 0.01, cz + 0.05, cz + 0.10, cz + 0.16)]), lambda v: C(len(v), neck=1.0), trunk=True, group='neck')
# THE SEAT OF HIS TROUSERS under the jacket's skirt: his bottom behind, flat before, down to the fork
part(loft([
    trunk_ring(pz - 0.155, 0.000, 0.050, 0.058, 0.050, 2.0),
    trunk_ring(pz - 0.120, 0.000, 0.088, 0.100, 0.140, 2.3),
    trunk_ring(pz - 0.085, -0.002, 0.098, 0.110, 0.176, 2.4),
    trunk_ring(hip_z, -0.002, 0.106, 0.114, 0.184, 2.4),
    trunk_ring(pz + 0.020, 0.000, 0.110, 0.110, 0.168, 2.4)], round0=0.02), lambda v: C(len(v), leg=CL['trouser']), trunk=True)


def within(length, w0, w1):
    """The old limb's radius a distance along it: straight from its near end's to its far end's."""
    return lambda d: (w0 + (w1 - w0) * min(1.0, max(0.0, d / length))) / 2


for side in (1, -1):
    s = 'r' if side > 0 else 'l'
    flip = (lambda vf: vf) if side > 0 else (lambda vf: (mirror(vf[0]), vf[1]))

    def add(vf, cloth, group='body'):
        """A shape of this side: his clothes' on both, a hand's or a boot's on his right alone (the left is the
        right's mirror, made after thinning, so the two are alike to the point)."""
        if group == 'body' or side > 0:
            part(vf, cloth, group=group)
    sh, el, ha = [RJ[J['r' + k]] for k in ('Sh', 'El', 'Ha')]     # the right arm; the left is its mirror
    z1, z2, l1 = limb_axes(sh, el, ha)
    x1 = unit(FRONT - z1 * (FRONT @ z1))
    x2 = unit(x1 - z2 * (x1 @ z2))
    along_a = arm_along(s)
    sleeve = lambda v: C(len(v), arm=np.minimum(along_a(v), CL['cuff'] - 0.02))
    skin = lambda v: C(len(v), arm=np.maximum(along_a(v), CL['cuff'] + 0.02))
    wr = SEG['forearm']                                             # his wrist, down his forearm from the elbow
    ru, rf = within(l1, *LIMB['upper']), within(wr, *LIMB['fore'])
    # HIS SHOULDER AND UPPER ARM in the sleeve. The joint the pose turns his arm about is at the height of the point of
    # his shoulder, where a man's is a hand lower, inside it: so the arm's flesh hangs UNDER the bone's line at the
    # shoulder (toward his armpit, by half its thickness) and comes onto the line by the middle of the upper arm. A
    # round limb about the line itself stood up over his shoulder like a pad. Deeper than it is wide; fullest a third down.
    add(flip(tube(sh, z1, x1, [(-0.020, ru(0) - 0.012, ru(0) - 0.018, 0, 0.034), (0.010, ru(0) - 0.003, ru(0) - 0.009, 0, 0.030), (0.045, ru(0.045) - 0.001, ru(0.045) - 0.005, 0, 0.021),
                               (0.09, ru(0.09) - 0.0005, ru(0.09) - 0.0035, 0, 0.011), (0.17, ru(0.17) - 0.0005, ru(0.17) - 0.004, 0, 0.002),
                               (0.25, ru(0.25) - 0.0005, ru(0.25) - 0.0035), (l1, ru(l1) - 0.0005, ru(l1) - 0.002)],
                   round0=0.03, round1=0.02)), sleeve)
    add(flip(ellipsoid(el, x1, np.cross(z1, x1), z1, ru(l1), ru(l1) - 0.0015, ru(l1) + 0.003)), sleeve)
    # HIS FOREARM, the sleeve tapering to its cuff at his wrist
    add(flip(tube(el, z2, x2, [(-0.01, rf(0) - 0.001, rf(0) - 0.002), (0.05, rf(0.05), rf(0.05) - 0.0015), (0.12, rf(0.12) - 0.001, rf(0.12) - 0.003),
                               (0.19, rf(0.19) - 0.001, rf(0.19) - 0.003), (wr - 0.018, rf(wr) + 0.001, rf(wr) - 0.001), (wr - 0.004, rf(wr) + 0.0005, rf(wr) - 0.0015)],
                   round0=0.02)), sleeve)
    # HIS HAND as it holds a thing: the wrist out of the cuff, the palm a little back of his forearm's line, four fingers
    # together closed round a grip 3 cm through, his thumb over them. Its middle is the pose's hand joint (where a rifle's
    # grip is put), as the round fist it replaces was. Hanging, his palm faces his thigh.
    W0 = el + z2 * wr
    palm = unit(-RIGHT - z2 * (-RIGHT @ z2))                        # the way his palm faces (the right hand's)
    across = np.cross(palm, z2)                                     # across his knuckles, toward his thumb
    if across @ x2 < 0:
        across = -across

    def hand_ring(d, back, a, t, n=2.5, cnt=24):
        return ring(W0 + z2 * d - palm * back, across, palm, a, a, t, n, cnt)
    add(flip(loft([hand_ring(-0.030, 0.000, 0.0280, 0.0205), hand_ring(0.000, 0.002, 0.0290, 0.0195), hand_ring(0.030, 0.008, 0.0380, 0.0165),
                    hand_ring(0.062, 0.013, 0.0420, 0.0150), hand_ring(0.088, 0.014, 0.0410, 0.0140)])), skin, 'hand')
    at, rings_f, was = W0 + z2 * 0.088 - palm * 0.014, [], 0.0
    for bend, length, a, t in ((65, 0.036, 0.0400, 0.0125), (145, 0.025, 0.0385, 0.0115), (195, 0.019, 0.0365, 0.0105), (195, 0.0, 0.0345, 0.0095)):
        mid = math.radians((was + bend) / 2)                        # a ring at each knuckle, square to the bend's middle
        dn = z2 * math.cos(mid) + palm * math.sin(mid)
        rings_f.append(ring(at, across, np.cross(dn, across), a, a, t, 2.5, 24))
        at = at + (z2 * math.cos(math.radians(bend)) + palm * math.sin(math.radians(bend))) * length
        was = bend
    add(flip(loft(rings_f, round1=0.007)), skin, 'hand')
    t0 = W0 + z2 * 0.028 + across * 0.024 - palm * 0.006
    d0, d1 = unit(z2 * 0.72 + across * 0.28 + palm * 0.62), unit(z2 * 0.80 - across * 0.20 + palm * 0.55)
    dm = unit(d0 + d1)
    q0, qm, q1 = unit(np.cross(d0, palm)), unit(np.cross(dm, palm)), unit(np.cross(d1, palm))
    add(flip(loft([ring(t0, q0, np.cross(d0, q0), 0.0135, 0.0135, 0.0125, 2.0, 16), ring(t0 + d0 * 0.038, qm, np.cross(dm, qm), 0.0120, 0.0120, 0.0110, 2.0, 16),
                    ring(t0 + d0 * 0.038 + d1 * 0.028, q1, np.cross(d1, q1), 0.0100, 0.0100, 0.0092, 2.0, 16)], round0=0.006, round1=0.008)), skin, 'hand')

    hi, kn, fo = [RJ[J['r' + k]] for k in ('Hi', 'Kn', 'Fo')]
    z1, z2, l1 = limb_axes(hi, kn, fo)
    l2 = float(np.linalg.norm(fo - kn))
    x1 = unit(FRONT - z1 * (FRONT @ z1))
    x2 = unit(x1 - z2 * (x1 @ z2))
    along_l = leg_along(s)
    trouser = lambda v: C(len(v), leg=np.clip(along_l(v), CL['trouser'], CL['bootTop'] - 0.02))
    leather = lambda v: C(len(v), leg=np.maximum(along_l(v), CL['bootTop'] + 0.02))
    top = l2 - CL['bootHeight']                                     # his boot's top, down his shin from the knee
    rt, rs = within(l1, *LIMB['thigh']), within(l2 * 0.78, *LIMB['shin'])
    # HIS THIGH in its trouser leg: fullest a hand under the hip, narrower from side to side as it nears the knee
    add(flip(tube(hi, z1, x1, [(-0.03, rt(0) - 0.0145, rt(0) - 0.0165), (0.03, rt(0.03) - 0.001, rt(0.03) - 0.0035), (0.10, rt(0.10) - 0.0006, rt(0.10) - 0.004, 0.0005),
                               (0.20, rt(0.20) - 0.0006, rt(0.20) - 0.0055, 0.0005), (0.31, rt(0.31) - 0.0005, rt(0.31) - 0.006), (0.40, rt(0.40) - 0.0008, rt(0.40) - 0.005),
                               (l1, rt(l1) - 0.001, rt(l1) - 0.004)], round0=0.03, round1=0.02)), trouser)
    # HIS KNEE: the round of it
    add(flip(ellipsoid(kn + x1 * 0.002, x1, np.cross(z1, x1), z1, rt(l1) - 0.0015, rt(l1) - 0.005, rt(l1) + 0.001)), trouser)
    # HIS SHIN: his calf behind and the bone's flat before, the trouser leg bloused over the boot's top: the cloth
    # gathered by its band swells a little above it and rolls under into the boot, steeply, so the leg ends in a soft
    # roll and the cloth meets the leather along one clean line (cut square, the leg ended as a pipe does, and lying down
    # the boot looked a thinner pipe pushed into it). The roll stands over the boot's collar by what the fusing takes
    # off the cloth (3 mm) and 4 to 5 mm more, so the collar's rim never shows through it.
    add(flip(tube(kn, z2, x2, [(-0.01, rs(0) - 0.0035, rs(0) - 0.007), (0.05, rs(0.05) - 0.002, rs(0.05) - 0.006, -0.001), (0.12, rs(0.12) - 0.0025, rs(0.12) - 0.0075, -0.002),
                               (0.19, rs(0.19) - 0.004, rs(0.19) - 0.009, -0.0015), (top - 0.035, rs(top - 0.035) - 0.0035, rs(top - 0.035) - 0.0075),
                               (top - 0.016, rs(top - 0.016) + 0.0005, rs(top - 0.016) - 0.0025), (top - 0.004, rs(top) + 0.0015, rs(top) - 0.001),
                               (top + 0.006, rs(top) - 0.0015, rs(top) - 0.004), (top + 0.012, 0.0590, 0.0565), (top + 0.017, 0.0530, 0.0500)], round0=0.02)), trouser)
    # HIS BOOT: the shaft up his shin with its collar, the upper over his foot, the sole under it
    add(flip(tube(kn, z2, x2, [(top - 0.002, 0.0635, 0.0610), (top + 0.020, 0.0625, 0.0600), (top + 0.06, 0.0600, 0.0565), (top + 0.12, 0.0555, 0.0500, -0.002),
                               (l2 - 0.03, 0.0520, 0.0455, -0.002), (l2 + 0.01, 0.0520, 0.0450)])), leather, 'boot')
    low = fo[2] - CL['soleDrop']                                    # the sole's bottom

    def boot_ring(xf, half, z0, z1b, n=3.0, cnt=24):
        return ring([fo[0] + xf, fo[1], (z0 + z1b) / 2], RIGHT, UP, half, half, (z1b - z0) / 2, n, cnt)
    # the upper: heel counter, instep, toe cap
    add(flip(loft([boot_ring(x, h, low + 0.016, low + zt, 2.4) for x, h, zt in
                    ((-0.068, 0.026, 0.085), (-0.050, 0.036, 0.100), (-0.015, 0.040, 0.112), (0.030, 0.042, 0.102), (0.070, 0.0445, 0.086), (0.110, 0.0465, 0.072),
                     (0.150, 0.0460, 0.064), (0.180, 0.040, 0.056), (0.197, 0.026, 0.046))], round0=0.008, round1=0.010)),
         lambda v: C(len(v), leg=1.0, tone=np.where(v[:, 0] > fo[0] + 0.125, 0.78, 1.0)), 'boot')
    # the sole: a heel block, the waist lifted off the ground, the tread under the ball, a little spring at the toe
    add(flip(loft([boot_ring(x, h, low + zb, low + zt, 4.0) for x, h, zb, zt in
                    ((-0.074, 0.024, 0.000, 0.030), (-0.062, 0.038, 0.000, 0.030), (-0.020, 0.042, 0.000, 0.028), (0.014, 0.041, 0.000, 0.026), (0.026, 0.040, 0.010, 0.024),
                     (0.060, 0.044, 0.010, 0.022), (0.082, 0.050, 0.000, 0.020), (0.150, 0.053, 0.000, 0.019), (0.186, 0.045, 0.003, 0.019), (0.203, 0.028, 0.006, 0.019))],
                   round0=0.004, round1=0.006)), lambda v: C(len(v), leg=1.0, tone=0.42), 'boot')


# ---- how far a point is outside the old figure -------------------------------------------------------------------
FIGURE = SPEC['figure']


def outside(P):
    """For each point (man space): how far outside every piece of the old figure it is (m; nought or less: inside),
    and which piece it is nearest."""
    P = np.asarray(P, float)
    best, who = np.full(len(P), 1e9), np.zeros(len(P), dtype=np.int64)
    for k, e in enumerate(FIGURE):
        if e['kind'] == 'capsule':
            a, b = np.array(e['a'], float), np.array(e['b'], float)
            d = b - a
            t = np.clip((P - a) @ d / max(d @ d, 1e-12), 0.0, 1.0)
            dist = np.linalg.norm(P - a - np.outer(t, d), axis=1) - (e['ra'] + (e['rb'] - e['ra']) * t)
        else:
            lo, hi2 = np.array(e['lo'], float), np.array(e['hi'], float)
            q = np.abs(P - (lo + hi2) / 2) - (hi2 - lo) / 2
            dist = np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0)
        m = dist < best
        best[m], who[m] = dist[m], k
    return best, who


# ---- how far a point stands clear of his trunk -------------------------------------------------------------------
def trunk_tree():
    v, f, base = [], [], 0
    for p in PARTS:
        if p['trunk']:
            v += [tuple(q) for q in p['v']]
            f += [tuple(i + base for i in poly) for poly in p['f']]
            base += len(p['v'])
    return BVHTree.FromPolygons(v, f)


TRUNK_TREE = trunk_tree()


def trunk_clear(P):
    """How far each point (man space) is from the nearest of his trunk's shapes (m). The points asked about are on the
    fused surface, so none is inside a shape by more than the smoothing moved it: the distance needs no sign."""
    return np.array([TRUNK_TREE.find_nearest(Vector(q))[3] for q in P])


# ---- Blender: the shapes fused, smoothed, thinned ----------------------------------------------------------------
# HIS CLOTHES, AND WHAT COMES OUT OF THEM. His jacket, its sleeves, his trousers and their legs are fused into one
# surface, since cloth runs from one into the next. Each hand, each boot and his neck is a closed surface of its own
# that the cloth's end is drawn over, as a hand comes out of a cuff: so a cuff, a boot's top and a collar are real
# edges, and each piece is thinned the way that suits it.
#   - The clothes by Blender's quad remesher (QuadriFlow): even four-sided faces in rings round each limb. Rings are
#     what a joint needs: every point of a ring is shared alike between the two bones, so a ring stays a ring when
#     the joint bends. (Thinned by collapsing edges, the same surface kept long splinters down each limb, the corners
#     of one shared differently, and a bent elbow frayed like a torn sleeve.)
#   - A hand or a boot by collapsing edges, which keeps a knuckle, a toe cap and a heel where even faces would round
#     them off. Only the right is made: the left is its mirror.
#   - The last level, a few hundred triangles for a man a few pixels high, all by collapsing edges.
def to_blender(v):
    v = np.asarray(v, float)
    return np.stack([-v[:, 1], -v[:, 0], v[:, 2]], axis=1)


def from_blender(v):
    v = np.asarray(v, float)
    return np.stack([-v[:, 1], -v[:, 0], v[:, 2]], axis=1)


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def as_object(name, me):
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    return ob


def baked(ob):
    """An object's mesh as its modifiers leave it."""
    return bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))


def points_of(me):
    n = len(me.vertices)
    pos, nor = np.zeros(n * 3), np.zeros(n * 3)
    me.vertices.foreach_get('co', pos)
    me.vertices.foreach_get('normal', nor)
    return pos.reshape(n, 3), nor.reshape(n, 3)


class Piece:
    """The shapes of one group fused into one closed surface (the union of their volumes, smoothed so that a shoulder
    runs into a chest as cloth does), and what is needed to ask that surface things."""

    def __init__(self, name, voxel, soften):
        v, f, c, base = [], [], [], 0
        for p in PARTS:
            if p['group'] == name:
                v.append(to_blender(p['v']))
                f += [tuple(i + base for i in poly) for poly in p['f']]
                c.append(p['c'])
                base += len(p['v'])
        self.name, self.src_v, self.src_f, self.src_c = name, np.concatenate(v), f, np.concatenate(c)
        self.src_tree = BVHTree.FromPolygons([tuple(q) for q in self.src_v], f)
        me = bpy.data.meshes.new(name + '.shapes')
        me.from_pydata([tuple(q) for q in self.src_v], [], f)
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)     # each shape's faces turned outward: the remesh fills what they enclose
        bm.to_mesh(me)
        bm.free()
        me.update()
        ob = as_object(name + '.shapes', me)
        m = ob.modifiers.new('fuse', 'REMESH')
        m.mode, m.voxel_size, m.adaptivity, m.use_smooth_shade = 'VOXEL', voxel, 0.0, True
        m = ob.modifiers.new('soften', 'SMOOTH')
        m.factor, m.iterations = 0.5, soften
        self.mesh = baked(ob)
        bpy.data.objects.remove(ob)
        self.pos, self.nor = points_of(self.mesh)
        self.faces = [tuple(p.vertices) for p in self.mesh.polygons]
        self.tris = sum(len(q) - 2 for q in self.faces)
        self.tree = BVHTree.FromPolygons([tuple(q) for q in self.pos], self.faces)
        print('BODY %s fused: %d points, %d triangles' % (name, len(self.pos), self.tris))

    def thinned(self, target, how):
        """This surface as about `target` triangles: 'quads' by the quad remesher (and each point put back on the
        fused surface, which the remesher rounds off a little), else by collapsing edges ('mirrored': alike on his
        two sides). Each point comes with the fused surface's normal there, so a few thousand triangles are lit as
        the round thing they stand for, and with what it is: the nearest shape's word (a toe cap's edge stays an edge:
        nothing of what a point IS is blended across two shapes)."""
        ob = as_object(self.name + '.thin', self.mesh.copy())
        if how == 'quads':
            ob.data.use_mirror_x = True
            bpy.context.view_layer.update()
            for o in scene.collection.objects:
                o.select_set(False)
            bpy.context.view_layer.objects.active = ob
            ob.select_set(True)
            bpy.ops.object.quadriflow_remesh(use_mesh_symmetry=True, use_preserve_sharp=False, use_preserve_boundary=False, preserve_attributes=False,
                                             smooth_normals=False, mode='FACES', target_faces=max(8, target // 2), seed=0)
        else:
            d = ob.modifiers.new('thin', 'DECIMATE')
            d.ratio = min(1.0, target / self.tris)
            d.use_symmetry, d.symmetry_axis = how == 'mirrored', 'X'
        ob.modifiers.new('tri', 'TRIANGULATE')
        me = baked(ob)
        bpy.data.objects.remove(ob)
        n = len(me.vertices)
        pos, _ = points_of(me)
        tri = np.zeros(len(me.polygons) * 3, dtype=np.int64)
        me.polygons.foreach_get('vertices', tri)
        nor, c = np.zeros((n, 3)), np.zeros((n, 4))
        for i in range(n):
            loc, _, fi, _ = self.tree.find_nearest(Vector(pos[i]))
            ids = self.faces[fi]
            for j, kj in zip(ids, poly_3d_calc([Vector(self.pos[j]) for j in ids], loc)):
                nor[i] += self.nor[j] * kj
            nor[i] /= max(np.linalg.norm(nor[i]), 1e-9)
            if how == 'quads':
                pos[i] = loc
            loc, _, fi, _ = self.src_tree.find_nearest(Vector(pos[i]))
            ids = self.src_f[fi]
            for j, kj in zip(ids, poly_3d_calc([Vector(self.src_v[j]) for j in ids], loc)):
                c[i] += self.src_c[j] * kj
            c[i, NECK_C] = round(c[i, NECK_C])
        return {'pos': pos, 'nor': nor, 'tri': tri.reshape(-1, 3), 'c': c}


def mirrored(L):
    """A piece's other side: across his middle (Blender's x), its triangles wound the other way."""
    pos, nor = L['pos'].copy(), L['nor'].copy()
    pos[:, 0] *= -1
    nor[:, 0] *= -1
    return {'pos': pos, 'nor': nor, 'tri': L['tri'][:, ::-1].copy(), 'c': L['c'].copy()}


def joined(pieces):
    base, out = 0, {'pos': [], 'nor': [], 'tri': [], 'c': []}
    for L in pieces:
        for k in ('pos', 'nor', 'c'):
            out[k].append(L[k])
        out['tri'].append(L['tri'] + base)
        base += len(L['pos'])
    return {k: np.concatenate(v) for k, v in out.items()}


CLOTHES, HAND, BOOT, NECK = Piece('body', SPEC['voxel'], SPEC['soften']), Piece('hand', 0.0025, 3), Piece('boot', 0.0035, 4), Piece('neck', 0.005, 4)


def level(plan):
    """A level of detail: his clothes, his two hands, his two boots and his neck, each thinned to the plan's count,
    as one list of points and triangles; then the bones that carry each point, from where it stands."""
    hand, boot = HAND.thinned(plan['hand'], 'collapse'), BOOT.thinned(plan['boot'], 'collapse')
    L = joined([CLOTHES.thinned(plan['clothes'], plan['how']), hand, mirrored(hand), boot, mirrored(boot), NECK.thinned(plan['neck'], 'collapse')])
    man = from_blender(L['pos'])
    w = field(man, trunk_clear(man))
    # the four bones that hold a point most, in bytes that add up to 255
    order = np.argsort(-w, axis=1)[:, :4]
    top = np.take_along_axis(w, order, axis=1)
    top = top / np.maximum(top.sum(axis=1, keepdims=True), 1e-12)
    wb = np.floor(top * 255 + 0.5).astype(np.int64)
    wb[:, 0] += 255 - wb.sum(axis=1)
    order[wb == 0] = 0
    return {'pos': L['pos'], 'nor': L['nor'], 'tri': L['tri'], 'joints': order, 'weights': wb, 'cloth': np.clip(np.floor(L['c'] * 255 + 0.5), 0, 255).astype(np.int64)}


LODS = [level(plan) for plan in SPEC['levels']]
for k, L in enumerate(LODS):
    print('BODY level %d: %d points, %d triangles' % (k, len(L['pos']), len(L['tri'])))
# how far the finest level leaves the old figure, part by part (mm at most)
man0 = from_blender(LODS[0]['pos'])
far, who = outside(man0)
OUTSIDE, WHERE = {}, {}
for i in range(len(far)):
    name = FIGURE[who[i]]['part']
    if far[i] * 1000 > OUTSIDE.get(name, 0.0):
        OUTSIDE[name], WHERE[name] = round(float(far[i]) * 1000, 1), man0[i]
print('BODY outside the old figure, mm at most (and where: forward, to his right, up): ' +
      ', '.join('%s %.0f (%.2f %.2f %.2f)' % (k, v, *WHERE[k]) for k, v in sorted(OUTSIDE.items())))
json.dump({'levels': [{'positions': np.round(L['pos'], 5).ravel().tolist(), 'normals': np.round(L['nor'], 4).ravel().tolist(), 'indices': L['tri'].ravel().tolist(),
                       'joints': L['joints'].ravel().tolist(), 'weights': L['weights'].ravel().tolist(), 'cloth': L['cloth'].ravel().tolist()} for L in LODS],
           'axes': 'blender: x his left, -y his front, z up', 'fused': {p.name: [len(p.pos), p.tris] for p in (CLOTHES, HAND, BOOT, NECK)}, 'shapes': len(PARTS), 'outside': OUTSIDE},
          open(os.path.join(OUT, 'body.json'), 'w'))


# ---- the pictures ------------------------------------------------------------------------------------------------
def limb_lines():
    """The limbs as modelled, arms then legs, left then right (rig-skin.js limbLines): each one's middle joint, the way
    its two bones run, and its hinge's axis turned to his outer side (straight out from his side if it is modelled
    straight)."""
    out = []
    for a, b, c, side in (('lSh', 'lEl', 'lHa', -1), ('rSh', 'rEl', 'rHa', 1), ('lHi', 'lKn', 'lFo', -1), ('rHi', 'rKn', 'rFo', 1)):
        A, B, C = RJ[J[a]], RJ[J[b]], RJ[J[c]]
        z1, z2 = unit(B - A), unit(C - B)
        h = np.cross(z1, z2)
        hl = np.linalg.norm(h)
        if hl < 0.05:
            d = z1[1] * side
            h = np.array([-z1[0] * d, side - z1[1] * d, -z1[2] * d])
            hl = np.linalg.norm(h) or 1.0
        if h[1] * side < 0:
            hl = -hl
        out.append((B, z1, z2, h / hl))
    return out


LIMB_LINES = limb_lines()


def carry(rest, W, pal):
    """Points (man space) carried by a pose's bone matrices, as the graphics card carries them (rig-skin.js carry, where
    the reasoning is): each bone's carrying by its share (W: a point's share of each bone), summed; and a point shared
    across a knee or an elbow put back as far from the hinge's axis as its bones each put it, on the outside of the
    bend, where the sum alone went flat."""
    A = np.array(pal, float).reshape(NB, 3, 4)
    out = np.zeros_like(rest)
    for b in range(NB):
        if W[:, b].any():
            out += W[:, b:b + 1] * (rest @ A[b][:, :3].T + A[b][:, 3])
    for h, (Bh, z1, z2, H) in enumerate(LIMB_LINES):
        top, upper, lower = 3 + 4 * h, 4 + 4 * h, 5 + 4 * h               # limb h's bones (rig-schema.js)
        sel = (W[:, lower] > 0) & (W[:, top] + W[:, upper] > 0)
        if not sel.any():
            continue
        p, Ws, u, lo = rest[sel], W[sel], A[upper], A[lower]
        Jp = (u[:, :3] @ Bh + u[:, 3] + lo[:, :3] @ Bh + lo[:, 3]) / 2
        n = unit(u[:, :3] @ H + lo[:, :3] @ H)
        rho = np.zeros(len(p))
        for b in np.nonzero(Ws.any(0))[0]:
            d = p @ A[b][:, :3].T + A[b][:, 3] - Jp
            rho += Ws[:, b] * np.linalg.norm(d - np.outer(d @ n, n), axis=1)
        d = out[sel] - Jp
        a = d @ n
        e = d - np.outer(a, n)
        el = np.linalg.norm(e, axis=1)
        o = z1 - z2
        ol = np.linalg.norm(o)
        t = np.ones(len(p)) if ol < 0.05 else np.clip(((p - Bh) @ o / ol + 0.02) / 0.04, 0, 1)
        t = t * t * (3 - 2 * t)
        s = np.where(el > 1e-9, 1 + t * (rho / np.maximum(el, 1e-9) - 1), 1.0)
        out[sel] = Jp + np.outer(a, n) + e * s[:, None]
    return out


def posed(L, pal):
    """A level's points carried by a pose's bone matrices, as the graphics card will carry them."""
    rest = from_blender(L['pos'])
    W = np.zeros((len(rest), NB))
    for k in range(4):
        np.add.at(W, (np.arange(len(rest)), L['joints'][:, k].astype(int)), L['weights'][:, k] / 255.0)
    return to_blender(carry(rest, W, pal))


def figure(L, name, pos, turn, shift, colours=None, flat=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(p) for p in pos], [], [tuple(int(i) for i in t) for t in L['tri']])
    for p in me.polygons:
        p.use_smooth = not flat
    if colours is not None:
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        ca.data.foreach_set('color', np.concatenate([colours, np.ones((len(colours), 1))], axis=1).ravel())
    ob = bpy.data.objects.new(name, me)
    ob.rotation_euler = (0, 0, turn)
    ob.location = shift
    scene.collection.objects.link(ob)
    return ob


def region_colours(L):
    c = L['cloth'] / 255.0
    col = np.tile(np.array([[0.36, 0.38, 0.27]]), (len(c), 1))                       # jacket
    col[c[:, LEG_C] > 0.03] = (0.30, 0.31, 0.24)                                      # trousers
    col[c[:, LEG_C] > CL['bootTop']] = (0.13, 0.10, 0.08)                             # boots
    col[c[:, ARM_C] > CL['cuff']] = (0.62, 0.46, 0.36)                                # hands
    col[c[:, NECK_C] > 0.5] = (0.62, 0.46, 0.36)                                      # neck
    return col * c[:, TONE_C:TONE_C + 1]


def bone_colours(L):
    rng = np.random.default_rng(7)
    pal = rng.uniform(0.15, 0.95, (NB, 3))
    return np.einsum('nk,nkc->nc', L['weights'] / 255.0, pal[L['joints']])


def shoot(path, width, height, centre, span, objs, colour='VERTEX'):
    for o in scene.collection.objects:
        o.hide_render = o not in objs
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = span
    co = bpy.data.objects.new('cam', cam)
    co.location = (centre[0], centre[1] - 10, centre[2])
    co.rotation_euler = (math.radians(90), 0, 0)
    scene.collection.objects.link(co)
    scene.camera = co
    scene.render.engine = 'BLENDER_WORKBENCH'
    sh = scene.display.shading
    sh.light = 'STUDIO'
    sh.color_type = colour
    sh.show_cavity = True
    sh.cavity_type = 'BOTH'
    sh.show_shadows = False
    sh.show_specular_highlight = False
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.film_transparent = False
    scene.render.filepath = path
    scene.world = scene.world or bpy.data.worlds.new('w')
    scene.world.color = (0.42, 0.44, 0.47)
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(co)


L0 = LODS[0]
mid = (PELVIS[2] - 0.05)
# the rest pose from four sides, in the colours of what each part is
views = [figure(L0, 'v%d' % k, L0['pos'], math.radians(a), (k * 1.25, 0, 0), region_colours(L0)) for k, a in enumerate((0, 50, 90, 180, 230))]
shoot(os.path.join(OUT, 'sheet-rest.png'), 2200, 800, (2.5, 0, mid), 6.3, views)
# the same in clay, to read the form alone
clay = [figure(L0, 'c%d' % k, L0['pos'], math.radians(a), (k * 1.25, 0, 0)) for k, a in enumerate((0, 50, 90, 180, 230))]
shoot(os.path.join(OUT, 'sheet-clay.png'), 2200, 800, (2.5, 0, mid), 6.3, clay, 'SINGLE')
# each level of detail
lods = [figure(L, 'l%d' % k, L['pos'], math.radians(40), (k * 1.25, 0, 0), region_colours(L)) for k, L in enumerate(LODS)]
shoot(os.path.join(OUT, 'sheet-levels.png'), 2000, 900, (1.25 * (len(LODS) - 1) / 2, 0, mid), 1.25 * len(LODS) + 0.6, lods)
# each level's own faces, unsmoothed: how the triangles lie
faces = [figure(L, 'q%d_%d' % (k, j), L['pos'], math.radians(a), ((k * 2 + j) * 1.15, 0, 0), flat=True) for k, L in enumerate(LODS) for j, a in enumerate((35, 215))]
shoot(os.path.join(OUT, 'sheet-faces.png'), 2400, 760, (1.15 * (len(faces) - 1) / 2, 0, mid), 1.15 * len(faces) + 0.2, faces, 'SINGLE')
# which bones hold what
bones = [figure(L0, 'b%d' % k, L0['pos'], math.radians(a), (k * 1.25, 0, 0), bone_colours(L0)) for k, a in enumerate((0, 90, 180))]
shoot(os.path.join(OUT, 'sheet-bones.png'), 1500, 800, (1.25, 0, mid), 3.9, bones)
# the battle's poses, carried by their matrices
for row, a in enumerate((35, 215)):
    ps = [figure(L0, 'p%d_%d' % (row, k), posed(L0, P['pal']), math.radians(a), (k * 1.5, 0, 0), region_colours(L0)) for k, P in enumerate(SPEC['poses'])]
    shoot(os.path.join(OUT, 'sheet-poses-%d.png' % row), 2400, 760, (1.5 * (len(SPEC['poses']) - 1) / 2, 0, 0.9), 1.5 * len(SPEC['poses']) + 0.4, ps)
# the hard ones closer: where a joint is bent furthest (sprinting, kneeling, crouched and moving, prone)
hard = [SPEC['poses'][k] for k in (3, 4, 5, 6) if k < len(SPEC['poses'])]
# and the fused surface itself in them, before any thinning: what the sharing of points between bones does alone
def fine_all():
    pos, faces, base = [], [], 0
    for piece, flipped in ((CLOTHES, False), (HAND, False), (HAND, True), (BOOT, False), (BOOT, True), (NECK, False)):
        q = piece.pos.copy()
        if flipped:
            q[:, 0] *= -1
        pos.append(q)
        faces += [tuple(i + base for i in (f[::-1] if flipped else f)) for f in piece.faces]
        base += len(q)
    return np.concatenate(pos), faces


fine_pos, fine_faces = fine_all()
fine_man = from_blender(fine_pos)
fine_w = field(fine_man, trunk_clear(fine_man))
FINE = {'tri': fine_faces}


def posed_fine(pal):
    return to_blender(carry(fine_man, fine_w, pal))


for row, a in enumerate((35, 215)):
    ps = [figure(FINE, 'f%d_%d' % (row, k), posed_fine(P['pal']), math.radians(a), (k * 1.3, 0, 0)) for k, P in enumerate(hard)]
    shoot(os.path.join(OUT, 'sheet-fine-%d.png' % row), 2400, 1000, (1.3 * (len(hard) - 1) / 2, 0, 0.72), 1.3 * len(hard), ps, 'SINGLE')
for row, a in enumerate((35, 215)):
    ps = [figure(L0, 'h%d_%d' % (row, k), posed(L0, P['pal']), math.radians(a), (k * 1.3, 0, 0), region_colours(L0)) for k, P in enumerate(hard)]
    shoot(os.path.join(OUT, 'sheet-hard-%d.png' % row), 2400, 1000, (1.3 * (len(hard) - 1) / 2, 0, 0.72), 1.3 * len(hard), ps)
print('BODY done')
