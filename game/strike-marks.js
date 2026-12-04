/* GENERATED from src/strike-marks.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* strike-marks.ts (Crisp strikes): what a round leaves on the face it strikes, worked out from the strike itself, and drawn
   crisp by gl-core.ts (DECAL_FS kind 9).

   Every strike on every surface left the same mark before: a masonry pock, a hole of a couple of centimetres in a bruise
   five to fifteen across, spun to a random angle so no two lay alike, on a paper target as on a concrete wall (gore-fx.ts
   wallImpact), and the same blob on the ground. A mark is the strike's own now:

   HOW BIG. The round's diameter, from its firer's weapon's calibre (a 5.56 is 5.6 mm, a 9 mm 9.0, a .338 8.6; buckshot's
   pellet 8.4 mm; a fragment the span of its own mass of steel), and what the face does with it:
     a sheet (paper, card, canvas) is punched: a hole of 0.95 of the round (the paper stretches round its nose and closes a
       little), a grey ring of what the round wipes off on it, a few short tears where the sheet splits;
     a pane is holed and cracked: a hole of 1.6 of the round, a crushed ring, cracks out as far as the round's energy;
     timber is pushed through: a hole of 1.05 of it in a ring of torn fibre, splinters out from it;
     loose fill and earth take a hole of 1.4 of it, and a ring of what it threw up;
     board (plaster on studs) a hole of 1.3 of it in its powder;
     masonry craters: the crater's volume is the energy the round brings square to the face over the face's resistance to
       a crater (materials.ts faceMPa, by cavity expansion: V = E cos^2(theta) / R_s), a cone as wide as twice its depth,
       its edge broken, its powder round it, cracks from it, the round's own channel dark in its middle;
     steel (and the hard metals) is not entered by ball: the round flattens on it, its lead spreads in a smear half a
       millimetre thick (its own volume: r = sqrt(V / (pi t))), the paint gone where it spreads, and streaks of it spray out
       along the face as far again as its energy throws them; a round through it leaves a hole of its own size.
   ITS SHAPE. A round meeting a face at theta off square leaves a hole 1 / cos(theta) long along its line, and the mark is
   laid along that line (a crater breaks out downrange by half as much again; a round in the ground at a shallow angle
   ploughs a furrow up to five times its width), not spun at random.
   ITS GRAIN. Where the tears, splinters, cracks and a crater's broken edge fall is the material's, not the round's: drawn
   from a hash of where and when the strike was, so the same strike gives the same mark and no two strikes the same.

   Drawing only: nothing here is read by the battle or drawn from its stream; the range (range-targets.ts) keeps a struck
   sheet's marks on its own moving face, gore-fx.ts the walls' and the ground's.

     CinderStrikeMarks.diaOf(sim, p)                              the round's diameter (m)
     CinderStrikeMarks.mark(sim, p, material, n, E, through, x, y, z, t)
        -> { kind, code, r, su, sv, hf, en, through, seed, u: [x, y, z], rgb, p3, p4 }    or null (a hedge keeps nothing)
        n the face's outward normal, E the round's energy at the face (J). su and sv are half the mark's length along the
        round's line and across it (m); r the hole's radius (m); hf the hole's radius over su; p3 and p4 the shader's two
        numbers (code + hf, en + 2 if it went through). */
(function (root     ) {
  'use strict';
  const SM      = root.CinderStrikeMarks = {};
  /* the shader's codes (gl-core.ts DECAL_FS kind 9) */
  const CODE      = { sheet: 0, steel: 1, timber: 2, masonry: 3, pane: 4, fill: 5, board: 6 };
  SM.codes = CODE;
  SM.model = {
    sheet: 0.95, pane: 1.6, timber: 1.05, fill: 1.4, board: 1.3, through: 1.05,
    /* a sheet's mark reaches 2.6 holes out (the wipe, the tears); timber's and board's 3, fill's 3.5 */
    reach: { sheet: 2.6, timber: 3, board: 3, fill: 3.5, steelHole: 2.4 },
    smear: 0.0005, lead: 10500,                     // m a flattened round's smear, kg/m3 its lead and copper
    crack: 25,                                      // a pane's cracks reach 25 rounds out at 1700 J, as the root of its energy
    stretchMax: 3, groundStretchMax: 5,
    concrete: 387e6,                                // Pa, a face that does not say: concrete's (materials.ts cavity(30))
    colours: { sheet: [76, 76, 78], steel: [172, 174, 176], timber: [204, 174, 124], masonry: [196, 192, 184], pane: [236, 240, 244],
      fill: [120, 104, 82], board: [228, 225, 218] },
  };
  const M = SM.model;

  /* the leading figure of a calibre's name: millimetres (5.56x45 mm, 9x19 mm, 7.62x54R) or inches (.45 ACP, .338) */
  function calibreOf(name     )         {
    if (!name) return 0;
    const s = String(name);
    if (/buck/i.test(s)) return 0.0084;
    if (/slug/i.test(s)) return 0.0185;
    let m = s.match(/^\s*\.(\d+)/); if (m) return parseFloat('0.' + m[1]) * 0.0254;
    m = s.match(/^\s*(\d+(?:\.\d+)?)\s*(?:[×x]|mm)/); if (m) return parseFloat(m[1]) / 1000;
    return 0;
  }
  SM.calibreOf = calibreOf;
  const DIA = new WeakMap();
  SM.diaOf = function (sim     , p     )         {
    if (!p) return 0.0057;
    const had = DIA.get(p); if (had) return had;
    let d = 0;
    if (p.kind === 'fragment') d = 1.3 * Math.cbrt((p.mass || 0.002) / 7850);
    else {
      const S = root.CinderSim && root.CinderSim.Simulation, W = S && S.weaponProfiles;
      const u = typeof p.owner === 'number' && sim && sim.unitById ? sim.unitById(p.owner) : null;
      const w = u && W ? W[u.weaponId] : null;
      d = w ? calibreOf(w.caliber) : 0;
      /* none known: a round of its mass of lead three times as long as it is wide, its nose taking a fifth */
      if (!(d > 0)) d = Math.cbrt((p.mass || 0.004) / (M.lead * Math.PI / 4 * 3 * 0.8));
    }
    DIA.set(p, d);
    return d;
  };
  /* what a face does with a round, from its material (materials.ts rows) */
  function kindOf(material     , R     )                {
    const m = String(material || '');
    if (m === 'hedge') return null;
    if (m === 'canvas' || m === 'paper' || m === 'card') return 'sheet';
    if (m === 'glass' || m === 'laminate') return 'pane';
    if (m === 'wood') return 'timber';
    if (m === 'sand' || m === 'earth' || m === 'ground' || m === 'snow') return 'fill';
    if (m === 'frame') return 'board';
    /* (a vehicle's sheet, ballistics.ts vehicleSkin: a truck's or a car's body, 'metal') */
    if (m === 'steel' || m === 'alloy' || m === 'titanium' || m === 'bronze' || m === 'armor' || m === 'metal') return 'steel';
    if (R && R.build === 'sheet') return 'sheet';
    if (R && R.build === 'fill') return 'fill';
    return 'masonry';
  }
  SM.kindOf = kindOf;
  /* (Clean edges) What a face of a thing is made of, by which side of it it is. A stud wall's outside is its siding, boards
     (box-geom.ts draws a frame house in boards), and its inside its board; a brick skin's outside is its brick and its
     inside the frame's board; a partition is board both sides. A wall that does not know its outside (o.out, district-gen.ts
     sets it on an outside wall) keeps what it always was: a stud wall board, a brick skin brick. The rest: their own. */
  SM.faceMaterial = function (o     , material     , n          )      {
    const CM = root.CinderMaterials, R = CM && CM.row ? CM.row(material) : null;
    if (!R || !o || !(R.build === 'stud' || R.build === 'skin')) return material;
    if (o.partition) return 'frame';
    if (!o.out) return material;
    const outward = n[0] * o.out[0] + n[1] * o.out[1] > 0.5;
    return !outward ? 'frame' : R.build === 'skin' ? (R.skin || 'brick') : 'wood';
  };
  /* a hash of where and when, in [0, 1): the material's grain at this strike */
  function grain(x        , y        , z        , t        )         {
    let h = Math.imul(Math.round(x * 997) | 0, 73856093) ^ Math.imul(Math.round(y * 991) | 0, 19349663) ^ Math.imul(Math.round(z * 983) | 0, 83492791) ^ Math.imul(Math.round(t * 977) | 0, 2654435761 | 0);
    h = Math.imul(h ^ (h >>> 15), 2246822507 | 0); h = Math.imul(h ^ (h >>> 13), 3266489909 | 0); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  SM.grain = grain;

  SM.mark = function (sim     , p     , material     , n          , E        , through         , x        , y        , z        , t        , vel           )      {
    const CM = root.CinderMaterials, R0 = CM && CM.row ? CM.row(material) : null;
    const kind = kindOf(material, R0);
    if (!kind || !p) return null;
    /* the face a round meets first is its skin's (veneer: a wythe of brick over the frame) */
    const R = R0 && R0.skin && CM.row ? CM.row(R0.skin) || R0 : R0;
    /* the round's line at the strike: vel when the caller kept it (gore-fx.ts lays its marks a frame later, by when the
       round may have been turned off something else), else the round's own */
    const V = vel || [p.vx || 0, p.vy || 0, p.vz || 0];
    const d = SM.diaOf(sim, p), v = Math.hypot(V[0], V[1], V[2]) || 1;
    const dv = [V[0] / v, V[1] / v, V[2] / v];
    let dn = dv[0] * n[0] + dv[1] * n[1] + dv[2] * n[2];
    const N = dn > 0 ? [-n[0], -n[1], -n[2]] : n; dn = -Math.abs(dn);
    const cos = Math.max(1e-3, -dn);
    /* the round's line along the face: its direction less its part along the normal */
    let u = [dv[0] - dn * N[0], dv[1] - dn * N[1], dv[2] - dn * N[2]], ul = Math.hypot(u[0], u[1], u[2]);
    if (ul < 1e-4) { u = Math.abs(N[2]) < 0.9 ? [-N[1], N[0], 0] : [1, 0, 0]; ul = Math.hypot(u[0], u[1], u[2]); }
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const ground = material === 'ground' || material === 'earth' || material === 'snow';
    const long = Math.min(ground ? M.groundStretchMax : M.stretchMax, 1 / cos);
    const en = Math.max(0, Math.min(0.999, Math.sqrt(Math.max(0, E) / 6000)));
    let r = 0, su = 0, sv = 0, hf = 0, depth = 0;
    if (kind === 'masonry') {
      /* a crater: V = E cos^2 / R_s, a cone twice as wide as deep (V = 4 pi h^3 / 3), broken out downrange. (Clean edges) A
         round that goes on through craters going in as one that stops does: the crater forms first and the round bores on
         through its floor, its channel open (it was drawn a small hole in a ring of powder) */
      const Rs = R && R.faceMPa > 0 ? R.faceMPa * 1e6 : M.concrete;
      const V = Math.max(0, E) * Math.max(cos * cos, 0.1) / Rs, h = Math.cbrt(3 * V / (4 * Math.PI)), rc = Math.max(2 * h, 0.6 * d);
      r = through ? 0.5 * d * M.through : 0.6 * d; sv = rc * 1.35; su = sv * (1 + 0.5 * (long - 1)); hf = r / sv; depth = h;
    } else if (kind === 'steel' && !through) {
      /* the round flattened on it: its volume in a smear half a millimetre thick, its spray out as far again as its energy */
      const Vb = (p.mass || 0.004) / M.lead, rs = Math.sqrt(Vb / (Math.PI * M.smear)), reach = rs * (1 + 1.5 * Math.sqrt(Math.max(0, E) / 1700));
      r = rs; sv = Math.max(reach, rs * 1.2); su = sv * (1 + 0.6 * (long - 1)); hf = rs / sv;
    } else if (kind === 'pane') {
      r = 0.5 * d * M.pane;
      const reach = Math.min(0.35, Math.max(4 * r, d * M.crack * Math.sqrt(Math.max(0, E) / 1700)));
      su = sv = reach; hf = r / reach;
    } else {
      const k = through && kind === 'steel' ? 'through' : kind;
      r = 0.5 * d * (M       )[k === 'through' ? 'through' : kind];
      const reach = kind === 'steel' ? M.reach.steelHole : (M.reach       )[kind];
      sv = r * reach; su = sv * long; hf = 1 / reach;
    }
    const seed = grain(x, y, z, t);
    const code = CODE[kind];
    return { kind, code, r, su, sv, hf, en, through: !!through, seed, u, n: N, d, cos, depth, rgb: (M.colours       )[kind].slice(),
      p3: code + Math.min(0.99, hf), p4: en + (through ? 2 : 0) };
  };

  /* ---- where a face ends (Clean edges) -----------------------------------------------------------------------------
     A mark is drawn on the plane of the face it lies on, a square of its own reach about the strike; near the face's edge
     that square hung past it, into the air (a crater on a wall's corner drawn half in the street). The face is the struck
     thing's own box (the battle's worldBox: the box the round met): its two axes in its plane, e2 its up (the world's up
     on a side, the box's own across on its top) and e1 = e2 x n, so that e1, e2 and n turn as x, y and z do; and how far
     the strike is from each of its four edges. An edge the face carries on past (a wall built of boxes side by side, a
     pier beside its sill, a corner where the next wall goes on) is no edge: the battle's own things are asked whether
     one stands just past it, flush with the face or proud of it, and the mark is cut only where none does.

     The drawing (gl-core.ts DECAL_VS/FS) is given the four distances and the angle of the mark's u from e1, and keeps
     what lies within: a point s along u and t across it is at  q1 = s cos(phi) - t sin(phi)  along e1 and
     q2 = s sin(phi) + t cos(phi)  along e2. */
  const OPEN = 99;                                   // m: an edge the mark does not reach, or that is no edge
  SM.probe = { past: 0.02, depth: 0.03, flush: 0.004 };
  const AXW = (k        , c        , s        )           => k === 0 ? [c, s, 0] : k === 1 ? [-s, c, 0] : [0, 0, 1];
  function boxOf(sim     , o     , part         )      {
    const b = o && sim && sim.worldBox ? sim.worldBox(o) : o;
    if (!(b && b.w > 0 && b.d > 0 && b.h > 0)) return null;
    if (part == null || !b.parts || !b.parts[part]) return b;
    /* a part of a thing (a bench's top, a leg): its own box, turned with the thing (sim.ts segmentParts) */
    const q = b.parts[part], cs = turnOf(b);
    const foot = (b.z || 0) + b.h - (b.sh != null ? b.sh : b.h);   // its own foot (sim.ts segmentParts)
    return { x: b.x + q.x * cs[0] - q.y * cs[1], y: b.y + q.x * cs[1] + q.y * cs[0], z: foot + q.z, w: q.w, d: q.d, h: q.h, yaw: b.yaw, yc: b.yc, ys: b.ys };
  }
  function turnOf(b     )           { return [b.yc != null ? b.yc : (b.yaw ? Math.cos(b.yaw) : 1), b.ys != null ? b.ys : (b.yaw ? Math.sin(b.yaw) : 0)]; }
  /* a world point in the box's own frame, from its middle: along its w, its d, and up */
  function inBox(b     , c        , s        , x        , y        , z        )           {
    const dx = x - b.x, dy = y - b.y; return [dx * c + dy * s, -dx * s + dy * c, z - (b.z || 0) - b.h / 2];
  }
  SM.faceOf = function (sim     , o     , x        , y        , z        , n          , part         )      {
    const b = boxOf(sim, o, part); if (!b) return null;
    const [c, s] = turnOf(b), L = inBox(b, c, s, x, y, z), H = [b.w / 2, b.d / 2, b.h / 2];
    const nl = [n[0] * c + n[1] * s, -n[0] * s + n[1] * c, n[2]];
    let k = 0; if (Math.abs(nl[1]) > Math.abs(nl[k])) k = 1; if (Math.abs(nl[2]) > Math.abs(nl[k])) k = 2;
    const sn = nl[k] < 0 ? -1 : 1;
    /* [the box's axis, its sign] for e2 and for e1 = e2 x n */
    const a2 = k === 2 ? [1, 1] : [2, 1], a1 = k === 0 ? [1, sn] : k === 1 ? [0, -sn] : [0, sn];
    const e1 = AXW(a1[0], c, s).map((v) => v * a1[1]), e2 = AXW(a2[0], c, s).map((v) => v * a2[1]);
    const q1 = a1[1] * L[a1[0]], q2 = a2[1] * L[a2[0]];
    return { e1, e2, n: AXW(k, c, s).map((v) => v * sn), k, sn, b,
      d: [H[a1[0]] + q1, H[a1[0]] - q1, H[a2[0]] + q2, H[a2[0]] - q2] };
  };
  /* whether a face goes on past its edge: a short line through the face's plane, just past the edge, from in front of it
     to behind; a thing met on it no further back than the face (or one the line starts inside) carries the face on */
  function goesOn(sim     , o     , P          , e          , dist        , n          )          {
    const CS = root.CinderSim, segBox = CS && CS.segmentBox, Q = SM.probe;
    if (!sim || !sim.collisionCandidates || !segBox) return false;
    const k = dist + Q.past, q = [P[0] + e[0] * k, P[1] + e[1] * k, P[2] + e[2] * k];
    const a = { x: q[0] + n[0] * Q.depth, y: q[1] + n[1] * Q.depth, z: q[2] + n[2] * Q.depth };
    const b = { x: q[0] - n[0] * Q.depth, y: q[1] - n[1] * Q.depth, z: q[2] - n[2] * Q.depth };
    const tFlush = 0.5 + Q.flush / (2 * Q.depth);
    for (const t of sim.collisionCandidates(a, b)) {
      /* (the thing itself only when it is of parts: another of its parts may carry the face on) */
      if (!t || (t === o && !o.parts) || t.vehicle || t.editorRemoved || t.rtMark) continue;
      const hit = segBox(a, b, sim.worldBox ? sim.worldBox(t) : t);
      if (hit && hit.t <= tFlush) return true;
    }
    return false;
  }
  SM.goesOn = goesOn;
  /* mk.clip: the four distances (along -e1, +e1, -e2, +e2) and the angle of u from e1 plus ten (the drawing's flag), or
     null when no edge cuts it */
  SM.clip = function (sim     , o     , x        , y        , z        , mk     , part         )      {
    mk.clip = null;
    const F = SM.faceOf(sim, o, x, y, z, mk.n, part); if (!F) return mk;
    const reach = Math.hypot(mk.su, mk.sv), P = [x, y, z], d = F.d.slice();
    const toward = [F.e1.map((v        ) => -v), F.e1, F.e2.map((v        ) => -v), F.e2];
    let cut = false;
    for (let i = 0; i < 4; i++) {
      if (d[i] >= reach || goesOn(sim, o, P, toward[i], Math.max(0, d[i]), F.n)) { d[i] = OPEN; continue; }
      d[i] = Math.max(0, d[i]); cut = true;
    }
    if (!cut) return mk;
    const u = mk.u, c = u[0] * F.e1[0] + u[1] * F.e1[1] + u[2] * F.e1[2], s = u[0] * F.e2[0] + u[1] * F.e2[1] + u[2] * F.e2[2];
    mk.clip = [d[0], d[1], d[2], d[3], Math.atan2(s, c) + 10];
    return mk;
  };

  /* (Both sides) The cut for a face of a box given in a frame of its own (a hull's solid, hull-plan.ts: forward, left, up
     from the hull's datum), the boxes beside it in that frame carrying the face on where one stands just past an edge,
     flush with the face or proud of it (a point past the edge, two millimetres inside the face's plane, within one). */
  function inPlain(b     , q          )          {
    return Math.abs(q[0] - b.x) <= b.w / 2 && Math.abs(q[1] - b.y) <= b.d / 2 && q[2] >= (b.z || 0) && q[2] <= (b.z || 0) + b.h;
  }
  SM.clipIn = function (box     , x        , y        , z        , mk     , others        )      {
    mk.clip = null;
    const F = SM.faceOf(null, box, x, y, z, mk.n); if (!F) return mk;
    const reach = Math.hypot(mk.su, mk.sv), d = F.d.slice();
    const toward = [F.e1.map((v        ) => -v), F.e1, F.e2.map((v        ) => -v), F.e2];
    let cut = false;
    for (let i = 0; i < 4; i++) {
      if (d[i] >= reach) { d[i] = OPEN; continue; }
      const k = Math.max(0, d[i]) + SM.probe.past, e = toward[i];
      const q = [x + e[0] * k - F.n[0] * 0.002, y + e[1] * k - F.n[1] * 0.002, z + e[2] * k - F.n[2] * 0.002];
      if (others && others.some((b     ) => b !== box && inPlain(b, q))) { d[i] = OPEN; continue; }
      d[i] = Math.max(0, d[i]); cut = true;
    }
    if (!cut) return mk;
    const u = mk.u, c = u[0] * F.e1[0] + u[1] * F.e1[1] + u[2] * F.e1[2], s = u[0] * F.e2[0] + u[1] * F.e2[1] + u[2] * F.e2[2];
    mk.clip = [d[0], d[1], d[2], d[3], Math.atan2(s, c) + 10];
    return mk;
  };

  /* ---- the way out (Clean edges) -------------------------------------------------------------------------------------
     The battle meets a thing at the face a round enters by: it prices the whole thickness there (materialResistance over
     how squarely it meets it) and lets the round on, through. The far face is where that thickness ends: where the
     round's line leaves the thing's box. A ray from the way in, d its unit direction, leaves each pair of the box's
     faces at  t = (+-H - L) / D  (L the way in and D the direction, both in the box's own frame, H the half-size); the
     nearest of the three is the way out, T metres of the thing later. */
  SM.exitOf = function (sim     , o     , x        , y        , z        , dir          , part         )      {
    const b = boxOf(sim, o, part); if (!b) return null;
    const [c, s] = turnOf(b), L = inBox(b, c, s, x, y, z), H = [b.w / 2, b.d / 2, b.h / 2];
    const D = [dir[0] * c + dir[1] * s, -dir[0] * s + dir[1] * c, dir[2]];
    let T = Infinity, k = -1;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(D[i]) < 1e-9) continue;
      const ti = ((D[i] > 0 ? H[i] : -H[i]) - L[i]) / D[i];
      if (ti < T) { T = ti; k = i; }
    }
    if (k < 0 || !(T > 1e-4) || !isFinite(T)) return null;
    const sn = D[k] > 0 ? 1 : -1;
    return { x: x + dir[0] * T, y: y + dir[1] * T, z: z + dir[2] * T, n: AXW(k, c, s).map((v) => v * sn), T, k, sn };
  };
  /* What the far face shows: a stud wall's (and a brick skin's: the frame behind it) is its board; the rest their own */
  function exitKindOf(material     , R     )                {
    const m = String(material || '');
    if (m === 'frame' || m === 'veneer' || (R && (R.build === 'stud' || R.build === 'skin'))) return 'board';
    return kindOf(material, R);
  }
  SM.exitKindOf = exitKindOf;
  /* A face's tensile strength, the weak way: the row's own (materials.ts tensileMPa: Eurocode 2's 0.30 fc^(2/3) for the
     brittle family, timber's across its grain); a row that does not say, the brittle family's from its compressive.
     (7.225 took timber's compressive strength across its grain, 5 MPa, for this: the cone is held in tension, about half
     as strong, and its plug is 2.65 a, not 2 a.) */
  SM.tensileMPa = function (R     , kind        )         {
    if (R && R.tensileMPa > 0) return R.tensileMPa;
    const fc = R && R.strengthMPa > 0 ? R.strengthMPa : 30;
    return 0.3 * Math.pow(fc, 2 / 3);
  };
  /* THE PLUG. At the far face what is left of the thing in front of the round's nose is pushed out ahead of it. The
     nose pushes with the face's crater pressure over its own area, R_s pi a^2 (a its radius); a cone of the stuff holds
     it back by its tensile strength across the cone's face, and the push along the line that a cone of any angle can
     hold is that strength over the ring the cone covers on the far face,  sigma_t pi (R^2 - a^2). It breaks when the
     push wins:  R = a sqrt(1 + R_s / sigma_t),  whatever the cone's angle. Concrete: R_s 387 MPa, sigma_t 2.9: R = 11.6 a
     (a 5.56's spall 65 mm across, a .50's 147 mm, where its crater going in is 89); timber 2.65 a. The cone is as deep as
     its reach over one and a half (a breakout cone's, 35 degrees to the face), so a wall thinner than its crater going in
     and its cone coming out is broken through: the cone is cut to what is left. */
  SM.plugR = function (a        , Rs        , ft        )         { return a * Math.sqrt(1 + Rs / Math.max(ft, 1e-6)); };
  SM.exitMark = function (sim     , p     , material     , n          , E        , T        , depthIn        , x        , y        , z        , t        , vel           )      {
    const CM = root.CinderMaterials, R = CM && CM.row ? CM.row(material) : null;
    const kind = exitKindOf(material, R);
    if (!kind || !p) return null;
    const V = vel || [p.vx || 0, p.vy || 0, p.vz || 0], vv = Math.hypot(V[0], V[1], V[2]) || 1, dv = [V[0] / vv, V[1] / vv, V[2] / vv];
    const d = SM.diaOf(sim, p), a = d / 2, cos = Math.max(1e-3, dv[0] * n[0] + dv[1] * n[1] + dv[2] * n[2]);
    let u = [dv[0] - cos * n[0], dv[1] - cos * n[1], dv[2] - cos * n[2]], ul = Math.hypot(u[0], u[1], u[2]);
    if (ul < 1e-4) { u = Math.abs(n[2]) < 0.9 ? [-n[1], n[0], 0] : [1, 0, 0]; ul = Math.hypot(u[0], u[1], u[2]); }
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const long = Math.min(M.stretchMax, 1 / cos), en = Math.max(0, Math.min(0.999, Math.sqrt(Math.max(0, E) / 6000)));
    let r = 0, su = 0, sv = 0, hf = 0, Rc = 0;
    if (kind === 'masonry' || kind === 'timber') {
      const Rs = R && R.faceMPa > 0 ? R.faceMPa * 1e6 : M.concrete, ft = SM.tensileMPa(R, kind) * 1e6;
      Rc = SM.plugR(a, Rs, ft);
      if (kind === 'masonry') Rc = Math.min(Rc, a + 1.5 * Math.max(0, (T || 0) - (depthIn || 0)));
      Rc = Math.max(Rc, a * 1.2);
      r = a * M.through;
      sv = Rc * (kind === 'masonry' ? 1.35 : 1.6); su = sv * (1 + 0.5 * (long - 1)); hf = r / sv;
    } else if (kind === 'steel') {
      r = a * M.through; sv = r * M.reach.steelHole; su = sv * long; hf = 1 / M.reach.steelHole;
    } else {
      r = a * (M       )[kind];
      const reach = kind === 'pane' ? 2.4 : (M.reach       )[kind];
      sv = r * reach; su = sv * long; hf = 1 / reach;
    }
    const seed = grain(x, y, z, t + 0.5), code = CODE[kind];
    return { kind, code, r, su, sv, hf, en, through: true, exit: true, seed, u, n: n.slice(), d, cos, Rc, rgb: (M.colours       )[kind].slice(),
      p3: code + Math.min(0.99, hf), p4: en + 6 };
  };
  if (typeof module !== 'undefined') module.exports = SM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
