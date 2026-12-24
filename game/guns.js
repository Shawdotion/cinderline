/* GENERATED from src/guns.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* guns.ts (The range): a gun as one thing, and the hands that work it.

   Until now a man's weapon was a few numbers on him: which gun (u.weaponId), how many rounds it would fire before a
   change (u.rounds), the sight his army fitted (u.fit), and a magazine was a count in his pouch. A gun lying on the
   ground was a ground item with a count in it (kit.ts), and a gun picked up took the picker's army's sight. Nothing in
   the battle knew whether a gun had a magazine in it, a round in its chamber or its bolt held open; nothing knew that a
   telescope taken off one rifle and put on another shoots somewhere else until it is zeroed there. A range is where all
   of that is the whole point, so here it is, in the battle, for any gun that has it.

   WHAT THE BATTLE ALREADY HAD, used as it stands:
     the shot           CinderSim.fire and every wrap of it (weapons.ts, fall-of-shot.ts), possess.ts playerFire (the
                        round out of the muzzle along the bore, the bore the sight line turned up by the zero), the
                        malfunctions' fouling. Nothing here fires a weapon or draws a die.
     the hands          hands.ts: an act is named steps, each a hand's way between sites on his body or out in the world,
                        timed by his body (body.js's reach, the corrections a small target asks for, his fear and skill).
                        The acts below are made with its helpers (HM.registerAct, HM.api) and end in its own way.
     the ground items   kit.ts sim.groundItems: a gun or a magazine lying, with its body in things.ts (it falls, lies on
                        its side, rests on a bench). A gun taken up is his weapon through kit.ts's own list (u.kit.gun).
     the sights         attach.ts: the catalogue, what fits what (fits), a fit made safe (clean), a man's fit (u.fit).
     a man's hands
     empty              u.routine.unarmed: what the bases already use for a man who left his rifle in the rack. The page
                        draws no gun for him and nothing fires.

   WHAT IS ADDED:
     THE GUN            a record of one weapon: which it is, its serial, its sight and kit (an attach.ts fit), its
                        magazine (a record of its own, with its rounds) or none, a round in the chamber or not, its bolt
                        held open or not, its safety, its rounds fired and fouling, and its ZERO: for each sight that has
                        been on it, where that sight's line lies against this bore (`axis`) and what its turrets are
                        set to (`dial`, in clicks). Lying, it is a ground item's (`it.gun`); in a man's hands, his
                        (`u.gun`), and his battle numbers are read off it: u.rounds is the magazine's and the chamber's
                        together (thirty and one), u.fit its sight.
     ITS WORKING        each gun its own action: how it feeds, whether its bolt stays back on the last round (an AR's,
                        a pistol's slide, an SVD's and an M14's do; an AK's, a G3's and an MP5's do not), how its
                        magazine comes out (a button, or a paddle pushed while the hand rocks it out), how it is charged
                        (a handle at the back, one on the right, an HK's on its tube slapped down, a turn-bolt, a slide).
                        A shot fires the round in the chamber and the action feeds the next, or holds open on an empty
                        magazine; with nothing in the chamber the trigger clicks; on safe it does not move.
     THE ZERO           a round leaves along the bore; the sight is on the man's eye. A sight never zeroed on this
                        barrel has its line somewhere within a few milliradians of where it should be (where is the
                        sight's and the barrel's: a hash of their serials, standing for how this sight sits on this
                        rail over this bore); taken off and put back, it returns within its mount's own figure. Its
                        turrets move the strike by their click: dialled up, the strike goes up. The strike's error is
                        dial x click - axis, and zeroing is making it nothing.
     THE ACTS           his hands: a gun taken from a bench or the ground and put down again, a magazine out (into his
                        hand, onto the bench or into a pouch) and in (from the bench or a pouch), the action worked
                        (charging handle, bolt or slide: a round fed, or the one in the chamber thrown out), the bolt
                        locked back and the chamber shown clear. Each is a plan of hands.ts steps; the gun's state
                        changes at the step where his hands change it, never before.

   THE CONTRACT (what other pieces read)
     S.gunModel                          figures and switch (on false: no gun record is made and nothing here acts)
     S.gunAction(id) -> {kind, self, holdOpen, release, handle, rock, lockUp}   how a gun works, or null
     sim.gunMake(weaponId, o?) -> g      a gun: o {fit, zeroed (its sights zeroed to it), mag: rounds or null, chamber}
     sim.magMake(weaponId, n) -> m       a magazine with n rounds
     sim.gunLay(g, at) -> item           g lying at at {x, y, z, yaw, roll} (a ground item and its body)
     sim.magLay(m, at) -> item           a magazine lying
     sim.gunToMan(u, g) / gunFromMan(u)  in his hands / out of them (his battle numbers kept with it)
     sim.gunOf(u) -> g or null           the gun in his hands
     sim.gunTotal(g)                     rounds it will fire without a magazine change (magazine and chamber)
     sim.gunTrim(g) -> {e, w, sid}       where its rounds strike against where its sight is laid (rad; up, right)
     sim.gunDial(u, de, dw) -> words     its turrets turned by clicks (the player's arrows)
     sim.gunSafe(u) -> words             the safety turned (the player's X goes safe, semi, auto)
     sim.gunCard(u|g) -> lines           what a look at it shows (the inspect view)
     sim.playerGun(u, what, arg) -> {ok, words}   'take' {item}, 'put' {at}, 'magOut' {at|pouch}, 'magIn' {item|pouch},
                                                  'charge', 'lock' (locked back, shown clear), 'check' (press check)
     u.gunMove                           while a gun goes between a bench and his hands: {item, from|to pose, t0, t1}
     u.gunHand                           the magazine in his support hand on its way, or null
     it.gun / it.mag                     the record a lying gun or magazine is; it.drawnBy 'range' (gl-range.ts draws it)
   Determinism: nothing here draws from the battle's stream; a sight's lie on a barrel is a hash of their serials. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype, DM = root.CinderDMath || Math;
  const W = S.weaponProfiles, HM = S.handlingModel, AT = S.attachModel;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const MOA = Math.PI / 10800, MIL = 0.001;

  const GM      = S.gunModel = {
    on: true,
    /* The controls' own holds beyond the hand's way to them (s, EST): a button pressed with the trigger finger or the
       thumb; a paddle pushed forward while the hand that holds the magazine rocks it out; the lips into the well's mouth;
       pushed home until the catch takes it; an AK's hooked in at its front and rocked back; a tug to know it is home; the
       bolt catch struck to send the bolt home; a charging handle drawn back and let fly; an HK's handle unlocked from its
       notch and slapped down, or turned up into it; a turn-bolt worked through; a pistol's slide drawn back over the top
       and let go; the bolt catch pressed with the bolt held back; a look into the chamber and the well; the safety under
       the thumb. */
    t: { release: 0.12, paddle: 0.22, index: 0.1, seat: 0.16, rock: 0.2, tug: 0.2, boltRelease: 0.15, handle: 0.32, slap: 0.22,
      lockUp: 0.18, bolt: 0.7, slide: 0.3, catch: 0.2, look: 0.55, selector: 0.12 },
    /* how far a magazine's well lets a magazine in off its line (m): hands.ts's own figure for a rifle's and a pistol's */
    tol: { bench: 0.03, handle: 0.02, catch: 0.012 },
    /* A sight never zeroed on this barrel (rad): its line within this of the bore's zero line, either way, as a sight
       mounted cold sits (EST: 2-5 mrad is usual; a bore-sighting puts it within 1-2); a rifle's own iron sights as they
       left the factory (EST); and a sight taken off and put back on the same gun, by how it is held there (EST: a lever
       mount returns best, a screw clamp on a Picatinny well, a side rail worse). */
    fresh: 0.0035, factory: 0.0009,
    ret: { rail: 0.0003, ak: 0.0005, claw: 0.0002, base: 0.0003, lever: 0.00015 },
    stats: { made: 0, shots: 0, clicks: 0, fed: 0, heldOpen: 0, ejected: 0, refused: 0, acts: {}        },
  };
  S.gunSwitches = ['gunModel'];
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('gunModel')) L.push('gunModel'); }
  const on = () => GM.on === true;

  /* ---- how each gun works ---------------------------------------------------------------------------------------------
     self: it feeds its next round itself (a turn-bolt's is worked by his hand: the battle times it as its cycle, possess.ts
     BOLT). holdOpen: its bolt (or slide) stays back when the magazine is empty, held by the follower against its catch, and
     goes home when the catch is struck or the handle worked. release: how its magazine is let go. handle: what charges it.
     rock: its magazine is hooked in at the front and rocked back. lockUp: its handle can be turned up into a notch to hold
     the bolt back (an HK's). From the makers' manuals as recalled. */
  const ACT                      = {
    ar: { kind: 'ar', self: true, holdOpen: true, release: 'button', handle: 'rear', rock: false, lockUp: false, catchBolt: true },
    ak: { kind: 'ak', self: true, holdOpen: false, release: 'paddle', handle: 'right', rock: true, lockUp: false, catchBolt: false },
    svd: { kind: 'svd', self: true, holdOpen: true, release: 'paddle', handle: 'right', rock: true, lockUp: false, catchBolt: false },
    m14: { kind: 'm14', self: true, holdOpen: true, release: 'paddle', handle: 'right', rock: true, lockUp: false, catchBolt: true },
    hk: { kind: 'hk', self: true, holdOpen: false, release: 'button', handle: 'tube', rock: false, lockUp: true, catchBolt: false },
    bolt: { kind: 'bolt', self: false, holdOpen: false, release: 'button', handle: 'bolt', rock: false, lockUp: false, catchBolt: false },
    /* (Sparks) a plasma gun's cell: pushed home and it is live, with nothing to draw back and nothing left in a chamber */
    cell: { kind: 'cell', self: true, holdOpen: true, release: 'button', handle: 'rear', rock: false, lockUp: false, catchBolt: true },
    pistol: { kind: 'pistol', self: true, holdOpen: true, release: 'button', handle: 'slide', rock: false, lockUp: false, catchBolt: true },
  };
  const ACT_OF                         = {
    m4a1: 'ar', ar15p: 'ar', carbineSuppressed: 'ar', m4sd: 'ar', blk300: 'ar', m110: 'ar', gl40: 'ar', m107: 'ar',
    ak74: 'ak', akm: 'ak', ak103: 'ak', svd: 'svd', dmr762: 'm14', m14: 'm14', g3: 'hk', mp5: 'hk', torus1: 'cell',
    sniper338: 'bolt', hunting308: 'bolt', amr127: 'bolt', spike127: 'bolt',
  };
  const REVOLVER                          = { sw10: true, sw686: true, webley6: true, enfield2: true };
  function actionOf(id        )      {
    if (!id || !W[id]) return null;
    if (ACT_OF[id]) return ACT[ACT_OF[id]];
    if (W[id].pistol && !REVOLVER[id]) return ACT.pistol;
    return null;
  }
  S.gunAction = actionOf;
  const isPistol = (id        ) => !!(W[id] && W[id].pistol);

  /* ---- the clicks: what one click of a sight's adjuster moves the strike by (rad). An Aimpoint's 13 mm at 100 m and a
     PM II's 0.1 mil are their makers'; the rest EST, from the usual figures for each kind (1/4 MOA a hunting or Mark 4
     telescope, 1/2 MOA a prism or a holographic sight, a Mark 4 M3's 1 MOA). Iron sights by family (EST: an AR's front
     post 1.2 MOA a notch and its rear drum 1/2 MOA; an M14's rear sight 1 MOA both ways; an AK's post a quarter turn and
     its rear blade's drift; an HK's drum sight). [elevation, windage] */
  const CLICK                           = {
    compm4: [0.00013, 0.00013], exps3: [0.5 * MOA, 0.5 * MOA], kobra: [0.25 * MIL, 0.25 * MIL], p1p63: [0.25 * MIL, 0.25 * MIL],
    ta31: [0.5 * MOA, 0.5 * MOA], m150: [0.5 * MOA, 0.5 * MOA], specter: [0.5 * MOA, 0.5 * MOA], p1p78: [0.5 * MIL, 0.5 * MIL],
    mk4lrt: [0.25 * MOA, 0.25 * MOA], mk4m3: [1 * MOA, 0.5 * MOA], pmii525: [0.1 * MIL, 0.1 * MIL], hunter: [0.25 * MOA, 0.25 * MOA],
    pso1: [0.5 * MIL, 0.5 * MIL], zf424: [0.5 * MOA, 0.5 * MOA], g33: [0, 0],
    'iron:ar': [1.2 * MOA, 0.5 * MOA], 'iron:m14': [1 * MOA, 1 * MOA], 'iron:ak': [0.5 * MIL, 0.5 * MIL], 'iron:svd': [0.5 * MIL, 0.5 * MIL],
    'iron:hk': [1 * MOA, 1 * MOA], 'iron:bolt': [1 * MOA, 1 * MOA], 'iron:pistol': [1.5 * MOA, 1.5 * MOA],
  };
  GM.clicks = CLICK;
  function sightOf(g     )         { return g && g.fit && g.fit.optic ? g.fit.optic : 'iron'; }
  function clickOf(g     , sid        )           {
    if (sid !== 'iron') return CLICK[sid] || [0.25 * MOA, 0.25 * MOA];
    const A = actionOf(g.weaponId);
    return CLICK['iron:' + (A ? A.kind : 'ar')] || [MOA, MOA];
  }
  function hash(s        )         { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }
  const h01 = (s        ) => (hash(s) % 100003) / 100003;
  /* Where a sight's line lies on this bore: within r either way of the zero line, by the gun's and the sight's serials (a
     sight is a sight by its id and the bench it came from: the record keeps `sightSerial` for each). */
  function axisOf(sim     , g     , sid        , r        )      {
    const k = (sim.operationSeed != null ? sim.operationSeed : sim.seed || 1) + ':' + g.id + ':' + sid + ':' + ((g.sightSerial && g.sightSerial[sid]) || 0);
    return { e: (h01(k + ':e') * 2 - 1) * r, w: (h01(k + ':w') * 2 - 1) * r };
  }
  /* the turrets set to the nearest click to it: the armourer's zero, within half a click */
  function zeroDial(g     , sid        )      {
    const c = clickOf(g, sid), a = g.axis[sid] || { e: 0, w: 0 };
    return { e: c[0] > 0 ? Math.round(a.e / c[0]) : 0, w: c[1] > 0 ? Math.round(a.w / c[1]) : 0 };
  }

  /* ---- the records --------------------------------------------------------------------------------------------------- */
  P.magMake = function (           weaponId        , n         )      {
    const w = W[weaponId], size = (w && w.magazine) || 30;
    const m = { mid: this._magN = (this._magN || 0) + 1, weaponId, cal: (w && w.caliber) || null, size, n: clamp(n == null ? size : n | 0, 0, size) };
    return m;
  };
  P.gunMake = function (           weaponId        , o      )      {
    if (!on() || !W[weaponId]) return null;
    o = o || {};
    const fit = AT && AT.clean ? AT.clean(weaponId, o.fit || (AT.refFit ? AT.refFit(weaponId) : {})) : { gun: weaponId, optic: null };
    const g      = { id: this._gunN = (this._gunN || 0) + 1, weaponId, fit, mag: null, chamber: 0, open: false, safe: true, auto: false,
      axis: {}, dial: {}, sightSerial: {}, fired: 0, fouling: 0, made: this.time || 0 };
    /* its iron sights as they came from the factory, and the sight on it */
    g.axis.iron = axisOf(this, g, 'iron', GM.factory);
    const sid = sightOf(g);
    if (sid !== 'iron') g.axis[sid] = axisOf(this, g, sid, o.zeroed ? GM.ret.rail : GM.fresh);
    /* the range's own guns are zeroed by its armourer, each sight on it to its turrets' nearest click */
    if (o.zeroed) { g.dial.iron = zeroDial(g, 'iron'); if (sid !== 'iron') g.dial[sid] = zeroDial(g, sid); }
    if (o.mag != null) g.mag = this.magMake(weaponId, o.mag);
    if (o.chamber && g.mag && g.mag.n > 0) { g.mag.n--; g.chamber = 1; }
    GM.stats.made++;
    return g;
  };
  const total = (g     ) => (g ? (g.mag ? g.mag.n : 0) + (g.chamber ? 1 : 0) : 0);
  P.gunTotal = function (g     ) { return total(g); };
  P.gunOf = function (u     ) { return u && u.gun ? u.gun : null; };
  /* where its rounds strike against its sight's line (rad, up and right): its turrets' clicks less the sight's own lie */
  function trimOf(g     )      {
    const sid = sightOf(g), c = clickOf(g, sid), a = g.axis[sid] || (g.axis[sid] = { e: 0, w: 0 }), d = g.dial[sid] || { e: 0, w: 0 };
    return { e: d.e * c[0] - a.e, w: d.w * c[1] - a.w, sid, click: c, dial: d };
  }
  P.gunTrim = function (g     ) { return g ? trimOf(g) : null; };

  /* ---- lying: a ground item and its body (kit.ts's shape, things.ts's body) ------------------------------------------- */
  function addGround(sim     , o     )      {
    const L = sim.groundItems || (sim.groundItems = []);
    o.id = sim._giN = (sim._giN || 0) + 1; o.t = sim.time || 0;
    L.push(o);
    return o;
  }
  function body(sim     , it     , at     )       {
    if (!sim.thingOfItem) return;
    const t = sim.thingOfItem(it, { x: at.x, y: at.y, z: at.z, yaw: at.yaw || 0 });
    if (t && (at.roll || at.pitch)) {
      /* turned onto its side (or tipped) as it is laid: the body's own attitude from its yaw, pitch and roll (things.ts's
         own order of the turns, fromEuler) */
      const T = root.CinderThings && root.CinderThings.model && root.CinderThings.model.api;
      if (T && T.matrix) {
        const cy = DM.cos((at.yaw || 0) / 2), sy = DM.sin((at.yaw || 0) / 2), cp = DM.cos((at.pitch || 0) / 2), sp = DM.sin((at.pitch || 0) / 2);
        const cr = DM.cos((at.roll || 0) / 2), sr = DM.sin((at.roll || 0) / 2);
        t.qw = cy * cp * cr + sy * sp * sr; t.qx = cy * cp * sr - sy * sp * cr; t.qy = cy * sp * cr + sy * cp * sr; t.qz = sy * cp * cr - cy * sp * sr;
        T.matrix(t);
        for (let i = 0; i < t.n; i++) { const p = T.world(t, i); t.last[3 * i] = p[0]; t.last[3 * i + 1] = p[1]; t.last[3 * i + 2] = p[2]; }
      }
    }
    if (t) { t.vx = t.vy = t.vz = 0; t.wx = t.wy = t.wz = 0; }
  }
  P.gunLay = function (           g     , at     )      {
    if (!g || !at) return null;
    const w = W[g.weaponId];
    const it = addGround(this, { kind: isPistol(g.weaponId) ? 'pistol' : 'long', weaponId: g.weaponId, n: total(g), size: (w && w.magazine) || 0,
      from: null, state: 'lying', why: 'range', gun: g, drawnBy: 'range', x: at.x, y: at.y, z: at.z, angle: at.yaw || 0 });
    body(this, it, at);
    return it;
  };
  P.magLay = function (           m     , at     )      {
    if (!m || !at) return null;
    const it = addGround(this, { kind: 'mag', weaponId: m.weaponId, n: m.n, size: m.size, from: null, state: m.n > 0 ? 'lying' : 'empty',
      why: 'range', mag: m, drawnBy: 'range', x: at.x, y: at.y, z: at.z, angle: at.yaw || 0 });
    body(this, it, at);
    return it;
  };
  function takeGround(sim     , it     )          {
    const L = sim.groundItems, i = L ? L.indexOf(it) : -1;
    if (i < 0) return false;
    L.splice(i, 1);
    return true;
  }
  /* the guns, magazines and sights lying within r of (x, y) */
  P.gunItemsNear = function (           x        , y        , r        )        {
    const out        = [];
    for (const it of this.groundItems || []) if ((it.gun || it.mag || it.sight) && !it.held && (it.x - x) ** 2 + (it.y - y) ** 2 <= r * r) out.push(it);
    return out;
  };

  /* ---- in his hands --------------------------------------------------------------------------------------------------- */
  const HELD = (u     ) => u._handsHeld || (u._handsHeld = { long: 'hand', pistol: 'holster' });
  /* His battle numbers read off the gun: which, how many rounds before a change, the sight and its kit, the fouling. His
     options are the gun in his hands (kit.ts's list of a weapon picked up), so nothing re-issues him another. */
  P.gunToMan = function (           u     , g     )       {
    if (!u || !g) return;
    u.gun = g;
    const K = this.kitInit ? this.kitInit(u) : null;
    if (K) { K.gun = g.weaponId; K.longDown = null; }
    u.activeSlot = 'primary'; u.primaryWeapon = null; u.sidearm = null;
    u.weaponId = g.weaponId; u.weapon = isPistol(g.weaponId) ? 'PISTOL' : u.rangeRole || 'RIFLE';
    u.rounds = total(g); u.reloadUntil = 0; u.cooldown = 0; u.burstRemaining = 0; u.aimTarget = null; u.aimReady = 0;
    u.fouling = g.fouling || 0; u.stoppage = null; u.primaryBroken = false;
    u.fit = AT && AT.clean ? AT.clean(g.weaponId, g.fit) : g.fit;
    if (u.routine) u.routine.unarmed = false;
    const H = HELD(u); H.long = 'hand'; H.pistol = 'none';
    if (this.syncReserve) this.syncReserve(u);
  };
  /* Out of his hands: the gun keeps what it is, and his hands are empty (the bases' own mark of a man with no gun). */
  P.gunFromMan = function (           u     )      {
    const g = u && u.gun;
    if (!g) return null;
    keep(this, u, g);
    u.gun = null; u.rounds = 0;
    u.routine = u.routine || {};
    u.routine.unarmed = true;
    const H = HELD(u); H.long = 'none';
    return g;
  };
  /* what the battle did to his numbers since the gun last looked, kept on the gun */
  function keep(sim     , u     , g     )       {
    g.fouling = u.fouling || 0;
    reconcile(sim, u, g);
  }
  const baseOpt = P.weaponOptions;
  P.weaponOptions = function (           u     ) {
    if (on() && u && u.gun) return [u.gun.weaponId];
    return baseOpt.apply(this, arguments);
  };

  /* ---- the shot ---------------------------------------------------------------------------------------------------------
     The round in the chamber goes; the action feeds the next from the magazine, or, empty, holds open where it does (its
     follower up against the catch: with no magazine in, nothing holds it). A turn-bolt is worked by his hand: the battle
     times that as its cycle, so the round is fed with the shot. */
  function fed(sim     , u     , g     )       {
    const A = actionOf(g.weaponId);
    g.chamber = 0; g.fired++;
    GM.stats.shots++;
    if (g.mag && g.mag.n > 0) { g.mag.n--; g.chamber = 1; GM.stats.fed++; }
    else if (A && A.holdOpen && g.mag) { g.open = true; GM.stats.heldOpen++; }
    u.rounds = total(g);
  }
  /* A shot that left with a gun's record: bent by where its sight is laid against its bore (dial x click - axis), up and
     right of the line the round was given. A player's round is given its line after the battle's shot (possess.ts), so
     his is bent there (below). */
  function bend(p     , tr     , up                 , right                 )       {
    if (!p || !tr || (!tr.e && !tr.w)) return;
    const v = Math.hypot(p.vx, p.vy, p.vz);
    if (!(v > 0)) return;
    let U = up, R = right;
    if (!R) { const h = Math.hypot(p.vx, p.vy) || 1; R = [-p.vy / h, p.vx / h, 0]; }
    if (!U) U = [0, 0, 1];
    let x = p.vx + (U[0] * tr.e + R[0] * tr.w) * v, y = p.vy + (U[1] * tr.e + R[1] * tr.w) * v, z = p.vz + (U[2] * tr.e + R[2] * tr.w) * v;
    const k = v / (Math.hypot(x, y, z) || 1);
    p.vx = x * k; p.vy = y * k; p.vz = z * k;
  }
  const baseFire = SIM.fire;
  if (baseFire) SIM.fire = function (           u     , target     ) {
    const g = on() && u ? u.gun : null;
    if (!g) return baseFire.apply(this, arguments);
    /* a man of the battle's own takes the safety off as the gun comes up, and on a magazine with nothing in the chamber his
       drill works the action first (the player does each himself: playerFire, the range's keys) */
    if (!u._playerShot && !u.possessed) {
      if (g.safe) g.safe = false;
      if (!g.chamber && g.mag && g.mag.n > 0) { g.open = false; feedFromMag(g); u.rounds = total(g); }
    }
    if (g.safe || !g.chamber || g.open) { u.rounds = total(g); GM.stats.refused++; return; }
    const n0 = this.projectiles.length, r0 = u.rounds;
    const res = baseFire.apply(this, arguments);
    if (u.rounds < r0) {
      fed(this, u, g);
      /* his own rounds (not the player's, whose line possess.ts gives after this) bent by the sight's lie */
      if (!u._playerShot) { const tr = trimOf(g); for (let i = n0; i < this.projectiles.length; i++) if (this.projectiles[i].owner === u.id) bend(this.projectiles[i], tr, null, null); }
    }
    return res;
  };
  const basePF = P.playerFire;
  if (basePF) P.playerFire = function (           u     , at     , opts     ) {
    const g = on() && u ? u.gun : null;
    if (g) {
      if (u.hands) return { fired: false, why: 'his hands are busy' };
      if (g.safe) return { fired: false, why: 'on safe (X)', safe: true };
      if (g.open) return { fired: false, why: g.mag && g.mag.n > 0 ? 'the bolt is held open: send it home' : 'empty, the bolt held open', click: false };
      if (!g.chamber) return { fired: false, why: g.mag && g.mag.n > 0 ? 'click: nothing in the chamber (charge it)' : 'click: empty', click: true };
    }
    const n0 = this.projectiles.length;
    const r = basePF.apply(this, arguments);
    if (g && r && r.fired) {
      const L = opts && opts.launch, tr = trimOf(g), U = L ? [L.up.x, L.up.y, L.up.z] : null, R = L ? [L.right.x, L.right.y, L.right.z] : null;
      for (let i = n0; i < this.projectiles.length; i++) if (this.projectiles[i].owner === u.id) bend(this.projectiles[i], tr, U, R);
    }
    return r;
  };
  /* A gun's count against his: anything the battle did to his rounds that was not a shot through this file (its own
     magazine change: the old one stowed with what it held, a full one fitted). A change over a round in the chamber is
     thirty and one; over an empty chamber the drill sends the bolt home on the new magazine's first. */
  function reconcile(sim     , u     , g     )       {
    const t = total(g);
    if (u.rounds === t) return;
    if (u.rounds > t) {
      const n = u.rounds;
      if (g.chamber) { g.mag = sim.magMake(g.weaponId, n); u.rounds = n + 1; }
      else { g.mag = sim.magMake(g.weaponId, n); if (g.mag.n > 0) { g.mag.n--; g.chamber = 1; } g.open = false; }
      return;
    }
    /* fewer: taken from the magazine first, then the chamber */
    let d = t - u.rounds;
    if (g.mag) { const k = Math.min(d, g.mag.n); g.mag.n -= k; d -= k; }
    if (d > 0 && g.chamber) g.chamber = 0;
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'guns.keep', reads: ['units'], writes: ['units'], phase: 'end', after: ['things'],
    when: (sim     ) => on() && !!sim._gunN,
    run(sim     ) {
      for (const u of sim.units) {
        const g = u.gun;
        if (!g) continue;
        if (u.dead || !u.alive && u.incapacitated) { dropGun(sim, u); continue; }
        if (u.weaponId !== g.weaponId) { u.weaponId = g.weaponId; }
        /* a gun with nothing in the chamber reads as empty to the battle's choosers until it is worked: the player's own
           hand works it; for him u.rounds is what his gun has, and the trigger tells him the rest */
        reconcile(sim, u, g);
        g.fouling = u.fouling || 0;
        /* a move between a bench and his hands that has ended */
        if (u.gunMove && sim.time > u.gunMove.t1 + 0.05 && !u.hands) u.gunMove = null;
      }
    },
  });
  /* down with him: a man with a gun who goes down lets it fall where his hands were (the gun itself, not kit.ts's count of
     it: kit's own drop is held off while he falls, as machines.ts holds it off for a hound's turret gun) */
  function dropGun(sim     , u     )       {
    const g = u.gun; if (!g) return;
    keep(sim, u, g);
    u.gun = null;
    const a = u.angle || 0;
    sim.gunLay(g, { x: u.x + DM.cos(a) * 0.4, y: u.y + DM.sin(a) * 0.4, z: (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + 0.6, yaw: a, roll: Math.PI / 2 });
  }
  const baseIncap = P.incapacitate;
  if (baseIncap) P.incapacitate = function (           u     ) {
    if (!on() || !u || !u.gun || !this.kitInit) return baseIncap.apply(this, arguments);
    const K = this.kitInit(u), was = K.longDown;
    K.longDown = 'gun';
    try { return baseIncap.apply(this, arguments); }
    finally { if (K.longDown === 'gun') K.longDown = was; if (u.dead || u.incapacitated) dropGun(this, u); }
  };

  /* ---- his hands on it ----------------------------------------------------------------------------------------------- */
  /* Sites (hands.ts's table: [joint, forward, left, up] from that joint, the standard man standing): a bench's top before
     him at his belt for each hand; an AK's handle on the right of its receiver at the ready; an HK's on its tube over the
     barrel; a turn-bolt's knob; a pistol's slide held out before his chest. EST. */
  const NEW_SITES                        = {
    bench: ['chest', 0.5, -0.12, -0.55], benchL: ['chest', 0.5, 0.12, -0.55],
    akHandle: ['shR', 0.36, 0.05, -0.17], hkTube: ['shR', 0.55, 0.11, -0.13], boltKnob: ['shR', 0.21, 0.02, -0.16],
    slide: ['chest', 0.36, 0.0, -0.12], catchL: ['chest', 0.3, 0.05, -0.13],
  };
  {
    const SITE = S.handsSites;
    if (HM && HM.sites) for (const k in NEW_SITES) {
      HM.sites[k] = NEW_SITES[k];
      const s = NEW_SITES[k], j = HM.joint0 && HM.joint0[s[0]];
      if (SITE && j) SITE[k] = [j[0] + s[1], j[1] + s[2], j[2] + s[3]];
    }
  }
  const T = () => GM.t;
  const handleSite = (A     ) => (A.handle === 'right' ? 'akHandle' : A.handle === 'tube' ? 'hkTube' : A.handle === 'bolt' ? 'boltKnob' : A.handle === 'slide' ? 'slide' : 'charge');
  /* how high a thing lies over his feet, and how far down he goes for it (a bench at his belt takes no bend) */
  function lowOf(sim     , u     , z        )         {
    const g = sim.heightAt ? sim.heightAt(u.x, u.y) : 0, rise = z - g;
    return rise < 0.45 ? 1 : rise < 0.72 ? 0.5 : 0;
  }
  const itemOf = (it     ) => ({ kind: it.kind, weaponId: it.weaponId, n: it.n, id: it.id });

  function planTake(sim     , u     , m     , arg     , A     )               {
    const it = arg.item;
    if (!it || !it.gun || u.gun || it.held || (sim.groundItems || []).indexOf(it) < 0) return null;
    const steps        = [], low = lowOf(sim, u, it.z != null ? it.z : 0), item = itemOf(it);
    if (low > 0) steps.push(A.kstep('stoop', A.bodyT(u, m, low >= 1 ? 'kneel' : 'bend'), ['side', 'side'], ['side', 'side'], ['none', 'none'], { body: true, stoop0: 0, stoop: low }));
    const r = A.motor(m, 'side', low > 0 ? 'low' : 'bench', GM.tol.bench), l = A.motor(m, 'sideL', low > 0 ? 'low' : 'benchL', GM.tol.bench);
    steps.push(A.kstep('reach', Math.max(r.T, l.T), ['side', 'ground'], ['side', 'ground'], ['none', 'none'], { look: true, stoop0: low, stoop: low }));
    steps.push(A.kstep('grip', HM.grasp + Math.max(r.n, l.n) * HM.correct, ['ground', 'ground'], ['ground', 'ground'], ['none', 'none'],
      { look: true, n: Math.max(r.n, l.n), e: r.e, item, stoop0: low, stoop: low, fx: 'gunGrip' }));
    const up = A.motor(m, low > 0 ? 'low' : 'bench', 'grip');
    steps.push(A.kstep('lift', up.T + (low > 0 ? A.K().rise : 0), ['ground', 'grip'], ['ground', 'guard'], ['ground', 'hold'],
      { item, stoop0: low, stoop: 0, held: { long: 'hand' }, fx: 'gunUp' }));
    return steps;
  }
  function planPut(sim     , u     , m     , arg     , A     )               {
    const g = u.gun, at = arg.at;
    if (!g || !at || u.gunHand) return null;
    const steps        = [], low = lowOf(sim, u, at.z), item = { kind: isPistol(g.weaponId) ? 'pistol' : 'long', weaponId: g.weaponId, n: total(g) };
    const d = A.motor(m, 'grip', low > 0 ? 'low' : 'bench', GM.tol.bench);
    steps.push(A.kstep('lower', d.T + (low > 0 ? A.bodyT(u, m, low >= 1 ? 'kneel' : 'bend') : 0), ['grip', 'ground'], ['guard', 'ground'], ['hold', 'ground'],
      { item, look: true, stoop0: 0, stoop: low, fx: 'gunLower' }));
    steps.push(A.kstep('set', HM.grasp + 0.2 + d.n * HM.correct, ['ground', 'ground'], ['ground', 'ground'], ['ground', 'ground'],
      { item, look: true, n: d.n, e: d.e, stoop0: low, stoop: low, fx: 'gunSet' }));
    steps.push(A.kstep('back', A.motor(m, low > 0 ? 'low' : 'bench', 'side').T + (low > 0 ? A.K().rise : 0), ['ground', 'side'], ['ground', 'side'], ['none', 'none'],
      { stoop0: low, stoop: 0, held: { long: 'none' } }));
    return steps;
  }
  /* The magazine out: his support hand under it, the release (a button; an AK's paddle pushed with the thumb while the hand
     rocks it forward and out), and it is in his hand; then down on the bench where he looks, or into a pouch. */
  function planMagOut(sim     , u     , m     , arg     , A     )               {
    const g = u.gun, Ac = g ? actionOf(g.weaponId) : null;
    if (!g || !g.mag || !Ac || u.gunHand) return null;
    const steps        = [], gun = ['hold', 'hold'], item = { kind: 'mag', weaponId: g.weaponId, n: g.mag.n };
    const pistol = Ac.kind === 'pistol', well = pistol ? 'pistolWell' : 'well', a = A.motor(m, 'guard', well);
    steps.push(A.kstep('reach', a.T, ['grip', 'grip'], ['guard', well], gun, { nh: 'L' }));
    steps.push(A.kstep('release', HM.grasp + (Ac.release === 'paddle' ? T().paddle + T().rock : T().release), ['grip', 'grip'], [well, well], gun,
      { look: false, item, nh: 'L', fx: 'magFree' }));
    if (arg.at) {
      const d = A.motor(m, well, 'benchL', GM.tol.bench);
      steps.push(A.kstep('down', d.T, ['grip', 'grip'], [well, 'ground'], gun, { look: true, item, nh: 'L' }));
      steps.push(A.kstep('set', HM.grasp + d.n * HM.correct, ['grip', 'grip'], ['ground', 'ground'], gun, { look: true, n: d.n, e: d.e, item, nh: 'L', fx: 'magDown' }));
      steps.push(A.kstep('back', A.motor(m, 'benchL', 'guard').T, ['grip', 'grip'], ['ground', 'guard'], gun));
    } else {
      const dst = 'magPouch' + clamp((u.magazines || []).length, 0, 5), b = A.motor(m, well, dst, HM.tol.pouch);
      steps.push(A.kstep('stow', b.T + b.n * HM.correct + A.K().flap, ['grip', 'grip'], [well, dst], gun, { look: b.n > 0, n: b.n, e: b.e, item, nh: 'L', fx: 'magStowed' }));
      steps.push(A.kstep('back', A.motor(m, dst, 'guard').T, ['grip', 'grip'], [dst, 'guard'], gun));
    }
    return steps;
  }
  /* A magazine in: from the bench where it lies, or out of a pouch; to the well (a small target: his corrections, looking,
     the frightened man's fumble at its mouth as at any well); its lips in, pushed home (an AK's hooked at the front and
     rocked back), a tug; and on a bolt held open, the catch struck and the bolt home on the first round. */
  function planMagIn(sim     , u     , m     , arg     , A     )               {
    const g = u.gun, Ac = g ? actionOf(g.weaponId) : null;
    if (!g || g.mag || !Ac || u.gunHand) return null;
    const steps        = [], gun = ['hold', 'hold'], pistol = Ac.kind === 'pistol', well = pistol ? 'pistolWell' : 'well';
    const tol = pistol ? HM.tol.pistolWell : HM.tol.well;
    let from = 'guard', item     ;
    if (arg.item) {
      const it = arg.item;
      if (!it.mag || it.held || (sim.groundItems || []).indexOf(it) < 0 || it.mag.weaponId !== g.weaponId && !fitsWell(g, it.mag)) return null;
      item = { kind: 'mag', weaponId: it.weaponId, n: it.mag.n, id: it.id };
      const a = A.motor(m, 'guard', 'benchL', GM.tol.bench);
      steps.push(A.kstep('reach', a.T, ['grip', 'grip'], ['guard', 'ground'], gun, { look: true, nh: 'L' }));
      steps.push(A.kstep('take', HM.grasp + a.n * HM.correct, ['grip', 'grip'], ['ground', 'ground'], gun, { look: true, n: a.n, e: a.e, item, nh: 'L', fx: 'magTaken' }));
      from = 'benchL';
    } else {
      const P0 = u.magazines || [];
      const k = arg.pouch != null ? arg.pouch : P0.findIndex((q     ) => q && q.rounds > 0 && (!q.rec || fitsWell(g, q.rec)));
      if (k < 0 || !P0[k]) return null;
      const src = 'magPouch' + clamp(k, 0, 5), a = A.motor(m, 'guard', src, HM.tol.pouch);
      item = { kind: 'mag', weaponId: g.weaponId, n: P0[k].rounds, pouch: k };
      steps.push(A.kstep('reach', a.T, ['grip', 'grip'], ['guard', src], gun, { nh: 'L' }));
      steps.push(A.kstep('out', HM.grasp + A.K().flap + a.n * HM.correct, ['grip', 'grip'], [src, src], gun, { look: a.n > 0, n: a.n, e: a.e, item, nh: 'L', fx: 'magTaken' }));
      from = src;
    }
    const w = A.motor(m, from === 'benchL' ? 'benchL' : from, well, tol);
    steps.push(A.kstep('index', w.T + T().index + w.n * HM.correct, ['grip', 'grip'], [from === 'benchL' ? 'ground' : from, well], gun,
      { look: w.n > 0, n: w.n, e: w.e, item, nh: 'L' }));
    steps.push(A.kstep('seat', Ac.rock ? T().rock : T().seat, ['grip', 'grip'], [well, well], gun, { item, nh: 'L', fx: 'magSeated' }));
    steps.push(A.kstep('tug', T().tug, ['grip', 'grip'], [well, well], gun, { nh: 'L' }));
    if (g.open && Ac.catchBolt) {
      /* the catch struck: an AR's with the support hand's palm, a pistol's slide stop with the thumb */
      const c = A.motor(m, well, pistol ? 'slide' : 'catchL', GM.tol.catch);
      steps.push(A.kstep('release', c.T + T().boltRelease + c.n * HM.correct, ['grip', 'grip'], [well, pistol ? 'slide' : 'catchL'], gun, { n: c.n, e: c.e, nh: 'L', fx: 'boltHome' }));
      steps.push(A.kstep('back', A.motor(m, pistol ? 'slide' : 'catchL', 'guard').T, ['grip', 'grip'], [pistol ? 'slide' : 'catchL', 'guard'], gun));
    } else steps.push(A.kstep('back', A.motor(m, well, 'guard').T, ['grip', 'grip'], [well, 'guard'], gun));
    return steps;
  }
  /* a magazine of another gun goes in where its well takes it: the same calibre and the same magazine (an M4's in an
     AR-15, an AK-103's in an AKM) */
  function fitsWell(g     , mg     )          {
    const a = W[g.weaponId], b = W[mg.weaponId];
    return !!a && !!b && a.caliber === b.caliber && a.magazine === b.magazine && actionOf(g.weaponId) === actionOf(mg.weaponId);
  }
  /* The action worked: the handle (or bolt, or slide) back, the round in the chamber thrown out, and home on the next. An
     HK's held back in its notch is slapped down instead. */
  function planCharge(sim     , u     , m     , arg     , A     )               {
    const g = u.gun, Ac = g ? actionOf(g.weaponId) : null;
    if (!g || !Ac || u.gunHand) return null;
    const steps        = [], gun = ['hold', 'hold'], site = handleSite(Ac), byRight = Ac.handle === 'right' || Ac.handle === 'bolt';
    const a = A.motor(m, byRight ? 'grip' : 'guard', site, GM.tol.handle);
    const work = Ac.handle === 'bolt' ? T().bolt : Ac.handle === 'slide' ? T().slide : Ac.lockUp && g.open ? T().slap : T().handle;
    if (byRight) {
      steps.push(A.kstep('reach', a.T, ['grip', site], ['guard', 'guard'], gun));
      steps.push(A.kstep('work', HM.grasp + work + a.n * HM.correct, [site, site], ['guard', 'guard'], gun, { look: a.n > 0, n: a.n, e: a.e, fx: 'charged' }));
      steps.push(A.kstep('back', A.motor(m, site, 'grip').T, [site, 'grip'], ['guard', 'guard'], gun));
    } else {
      steps.push(A.kstep('reach', a.T, ['grip', 'grip'], ['guard', site], gun, { nh: 'L' }));
      steps.push(A.kstep('work', HM.grasp + work + a.n * HM.correct, ['grip', 'grip'], [site, site], gun, { look: a.n > 0, n: a.n, e: a.e, nh: 'L', fx: 'charged' }));
      steps.push(A.kstep('back', A.motor(m, site, 'guard').T, ['grip', 'grip'], [site, 'guard'], gun));
    }
    return steps;
  }
  /* Locked back and shown clear: the magazine first if one is in (it goes where he says), the handle drawn back and held
     while the catch is pressed (an HK's turned up into its notch; an AK's drawn and let go, nothing holds it), and a look
     into the chamber and the well. What was in the chamber is thrown out. */
  function planLock(sim     , u     , m     , arg     , A     )               {
    const g = u.gun, Ac = g ? actionOf(g.weaponId) : null;
    if (!g || !Ac || u.gunHand) return null;
    let steps        = [];
    if (g.mag) { const s0 = planMagOut(sim, u, m, arg, A); if (!s0) return null; steps = s0; }
    const gun = ['hold', 'hold'], site = handleSite(Ac), byRight = Ac.handle === 'right' || Ac.handle === 'bolt';
    const a = A.motor(m, byRight ? 'grip' : 'guard', site, GM.tol.handle);
    const hold = Ac.catchBolt ? T().catch : Ac.lockUp ? T().lockUp : 0;
    const R0 = byRight ? ['grip', site] : ['grip', 'grip'], L0 = byRight ? ['guard', 'guard'] : ['guard', site];
    steps.push(A.kstep('reach', a.T, R0, L0, gun, byRight ? {} : { nh: 'L' }));
    steps.push(A.kstep('back', HM.grasp + T().handle * 0.6 + hold + a.n * HM.correct, [R0[1], R0[1]], [L0[1], L0[1]], gun, { look: true, n: a.n, e: a.e, fx: 'lockedBack' }));
    steps.push(A.kstep('look', T().look, [R0[1], 'grip'], [L0[1], 'guard'], gun, { look: true, fx: 'shownClear' }));
    return steps;
  }
  /* ---- sights and kit, fitted by hand ---------------------------------------------------------------------------------
     A sight is a thing of its own as a gun is: lying, a ground item (it.sight: its serial, attach.ts's catalogue id, and
     its turrets as they were last set: a sight carries its own clicks, so on another gun it is set as it was on the last);
     fitted, the gun's (g.sights[slot]). So are a weapon light, a laser, a fore-grip and a bipod. Fitting one is an act of
     his hands: what is in that slot now loosened and lifted off onto the bench, the new one taken up, set on its rail (a
     small target: a rail's slot, his corrections) and slid to its place, and locked down by its own mount: a lever or two,
     an ACOG's thumb nuts, a telescope's ring screws, an AK side rail's clamp, a G3's claws, a torch taped to a fore-end.
     A sight's line on this barrel is where it sits there: one never on this gun lies within a few milliradians of the
     zero; one put back returns within its mount's own figure (GM.ret) about where it was. */
  const SLOT = (id        ) => (AT && AT.optics && AT.optics[id] ? (AT.optics[id].kind === 'magnifier' ? 'magnifier' : 'optic') : id === 'torch' ? 'light' : id);
  /* how a sight or a piece of kit is held on, by its kind and the gun's mount: [how many, seconds each] (EST) */
  const HOLD                           = { lever: [2, 0.35], nuts: [2, 1.4], rings: [4, 2.0], clamp: [1, 0.45], claw: [1, 0.6], tape: [2, 1.6], studs: [1, 0.8] };
  function holdOf(gunId        , id        )         {
    const m = AT && AT.mounts ? AT.mounts[gunId] || {} : {}, o = AT && AT.optics ? AT.optics[id] : null, slot = SLOT(id);
    if (slot === 'optic' || slot === 'magnifier') {
      if (m.top === 'ak') return 'clamp';
      if (m.top === 'claw') return 'claw';
      if (m.top === 'scope') return 'rings';
      if (o && (o.body === 'acog' || id === 'm150' || id === 'ta31')) return 'nuts';
      if (o && (o.kind === 'scope') && o.body !== 'specter') return 'rings';
      return 'lever';
    }
    if (slot === 'bipod') return 'studs';
    return m.fore === 'tape' ? 'tape' : 'lever';
  }
  GM.holdOf = holdOf;
  /* the return of a sight to its seat on a rail, by how it is held (rad) */
  const RET                         = { lever: 0.00015, nuts: 0.0003, rings: 0.0003, clamp: 0.0005, claw: 0.0002, tape: 0.002, studs: 0 };
  P.sightMake = function (           id        )      { return { sid: this._sightN = (this._sightN || 0) + 1, id, dial: { e: 0, w: 0 }, fits: 0 }; };
  P.sightLay = function (           rec     , at     )      {
    if (!rec || !at) return null;
    return addGround(this, { kind: 'sight', weaponId: null, n: 0, size: 0, from: null, state: 'lying', why: 'range', sight: rec, drawnBy: 'range',
      x: at.x, y: at.y, z: at.z, angle: at.yaw || 0 });
  };
  /* the sights on a gun as records: its reference sight comes with it, and its kit */
  function sightsOf(sim     , g     )      {
    if (g.sights) return g.sights;
    const S0      = g.sights = {};
    const f = g.fit || {};
    for (const slot of ['optic', 'magnifier', 'light']) if (f[slot]) S0[slot] = sim.sightMake(f[slot]);
    for (const slot of ['laser', 'grip', 'bipod']) if (f[slot]) S0[slot] = sim.sightMake(slot);
    if (S0.optic) { S0.optic.dial = { e: (g.dial[f.optic] || { e: 0 }).e, w: (g.dial[f.optic] || { w: 0 }).w }; S0.optic.fits = 1; }
    return S0;
  }
  function planFit(sim     , u     , m     , arg     , A     )               {
    const g = u.gun, it = arg.item, rec = it && it.sight;
    if (!g || !rec || it.held || (sim.groundItems || []).indexOf(it) < 0 || u.gunHand) return null;
    const slot = SLOT(rec.id), f = g.fit || {};
    const behind = slot === 'magnifier' ? f.optic : null;
    if (!AT || !AT.fits || !AT.fits(g.weaponId, rec.id, behind)) return null;
    const steps        = [], gun = ['hold', 'hold'], site = slot === 'optic' || slot === 'magnifier' ? 'rail' : 'foreRail';
    const how = holdOf(g.weaponId, rec.id), H = HOLD[how] || HOLD.lever;
    const had = sightsOf(sim, g)[slot];
    if (had) {
      /* the one there: loosened, lifted off and laid on the bench where the new one lies */
      const a = A.motor(m, 'guard', site, GM.tol.handle);
      steps.push(A.kstep('reach', a.T, ['grip', 'grip'], ['guard', site], gun, { nh: 'L' }));
      steps.push(A.kstep('loosen', H[0] * H[1] * 0.7 + a.n * HM.correct, ['grip', 'grip'], [site, site], gun, { look: true, n: a.n, e: a.e, nh: 'L' }));
      const d = A.motor(m, site, 'benchL', GM.tol.bench);
      steps.push(A.kstep('off', d.T + HM.grasp, ['grip', 'grip'], [site, 'ground'], gun, { look: true, nh: 'L', item: { kind: 'sight', id: had.id } }));
      steps.push(A.kstep('down', HM.grasp + d.n * HM.correct, ['grip', 'grip'], ['ground', 'ground'], gun, { look: true, n: d.n, e: d.e, nh: 'L', fx: 'sightOff' }));
    } else {
      const a = A.motor(m, 'guard', 'benchL', GM.tol.bench);
      steps.push(A.kstep('reach', a.T, ['grip', 'grip'], ['guard', 'ground'], gun, { look: true, nh: 'L' }));
    }
    steps.push(A.kstep('take', HM.grasp + 0.1, ['grip', 'grip'], ['ground', 'ground'], gun, { look: true, nh: 'L', item: { kind: 'sight', id: rec.id }, fx: 'sightTaken' }));
    /* onto its rail: the mount's jaw over the rail and a cross-slot found (EST 4 mm), slid home, and held down */
    const r = A.motor(m, 'benchL', site, 0.004);
    steps.push(A.kstep('on', r.T + r.n * HM.correct, ['grip', 'grip'], ['ground', site], gun, { look: true, n: r.n, e: r.e, nh: 'L', item: { kind: 'sight', id: rec.id } }));
    steps.push(A.kstep('seat', 0.3, ['grip', 'grip'], [site, site], gun, { look: true, nh: 'L' }));
    steps.push(A.kstep('lock', H[0] * H[1], ['grip', 'grip'], [site, site], gun, { look: true, nh: 'L', fx: 'sightOn' }));
    steps.push(A.kstep('back', A.motor(m, site, 'guard').T, ['grip', 'grip'], [site, 'guard'], gun));
    return steps;
  }
  /* sites for it: the top rail before his chest at the ready, the fore-end's rail out along the gun */
  {
    const SITE = S.handsSites, more                        = { rail: ['shR', 0.42, 0.11, -0.07], foreRail: ['shR', 0.58, 0.11, -0.16] };
    if (HM && HM.sites) for (const k in more) { HM.sites[k] = more[k]; const s = more[k], j = HM.joint0 && HM.joint0[s[0]]; if (SITE && j) SITE[k] = [j[0] + s[1], j[1] + s[2], j[2] + s[3]]; }
  }
  /* where a sight lands on a gun: its line against this bore, and its turrets as it carries them */
  function sightOn(sim     , u     , g     , rec     )       {
    const slot = SLOT(rec.id), S0 = sightsOf(sim, g);
    S0[slot] = rec;
    const f = Object.assign({}, g.fit || {});
    if (slot === 'optic' || slot === 'magnifier' || slot === 'light') f[slot] = rec.id; else f[slot] = true;
    g.fit = AT && AT.clean ? AT.clean(g.weaponId, f) : f;
    if (slot === 'optic') {
      const base = (g.axisBase || (g.axisBase = {}))[rec.sid];
      rec.fits = (rec.fits || 0) + 1;
      if (base) {
        /* back on a gun it has been on: about where it was, within its mount's return */
        const r = RET[holdOf(g.weaponId, rec.id)] || 0.0003, k = (sim.operationSeed || sim.seed || 1) + ':' + g.id + ':' + rec.sid + ':' + rec.fits;
        g.axis[rec.id] = { e: base.e + (h01(k + ':e') * 2 - 1) * r, w: base.w + (h01(k + ':w') * 2 - 1) * r };
      } else {
        g.sightSerial[rec.id] = rec.sid;
        g.axis[rec.id] = axisOf(sim, g, rec.id, GM.fresh);
        g.axisBase[rec.sid] = { e: g.axis[rec.id].e, w: g.axis[rec.id].w };
      }
      g.dial[rec.id] = { e: rec.dial.e, w: rec.dial.w };
    }
    if (u && u.gun === g) u.fit = AT && AT.clean ? AT.clean(g.weaponId, g.fit) : g.fit;
    GM.stats.fits = (GM.stats.fits || 0) + 1;
  }
  function sightOff(sim     , u     , g     , slot        )      {
    const S0 = sightsOf(sim, g), rec = S0[slot];
    if (!rec) return null;
    if (slot === 'optic' && g.dial[rec.id]) rec.dial = { e: g.dial[rec.id].e, w: g.dial[rec.id].w };
    S0[slot] = null;
    const f = Object.assign({}, g.fit || {}); f[slot] = slot === 'optic' || slot === 'magnifier' || slot === 'light' ? null : false;
    /* a magnifier goes with the sight it sat behind */
    if (slot === 'optic' && f.magnifier) f.magnifier = null;
    g.fit = AT && AT.clean ? AT.clean(g.weaponId, f) : f;
    if (u && u.gun === g) u.fit = AT && AT.clean ? AT.clean(g.weaponId, g.fit) : g.fit;
    return rec;
  }
  GM.sightOn = sightOn; GM.sightOff = sightOff; GM.sightsOf = sightsOf;

  if (HM && HM.registerAct) {
    HM.registerAct('fit', planFit, 'Fitting it to the gun');
    HM.registerAct('gunTake', planTake, 'Taking up the gun');
    HM.registerAct('gunPut', planPut, 'Laying the gun down');
    HM.registerAct('magOut', planMagOut, 'Taking the magazine off');
    HM.registerAct('magIn', planMagIn, 'Fitting a magazine');
    HM.registerAct('charge', planCharge, 'Working the action');
    HM.registerAct('lock', planLock, 'Making it safe');
  }
  const MINE                          = { gunTake: true, gunPut: true, magOut: true, magIn: true, charge: true, lock: true, fit: true };
  /* The drawing between steps (hands.ts handsPoseAt): every other act takes the gun down out of his eye's view and up again
     over its length; these work the gun itself, in front of him, so it stays in his hands (range-ui.ts tilts it to the
     hand that works it, as first person tilts it for a magazine change) */
  const basePose = S.handsPoseAt;
  if (basePose) S.handsPoseAt = function (sim     , u     , t        ) {
    const r = basePose.apply(this, arguments);
    if (r && MINE[r.act]) r.down = 0;
    return r;
  };

  /* the round in the chamber thrown out by a hand on the action: it goes where the empties go (casings.ts), a live one */
  function eject(sim     , u     , g     )       {
    if (!g.chamber) return;
    g.chamber = 0; GM.stats.ejected++;
    u.gunLive = (u.gunLive || 0) + 1;
    const C = sim.casings;
    if (Array.isArray(C)) {
      const a = u.angle || 0, rx = -DM.sin(a), ry = DM.cos(a);
      C.push({ x: u.x + DM.cos(a) * 0.3 + rx * 0.5, y: u.y + DM.sin(a) * 0.3 + ry * 0.5, z: (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + 0.01,
        angle: a + 1.3, born: sim.time, restAt: sim.time, rest: true, size: 0.057, live: true });
    }
  }
  function feedFromMag(g     )       {
    if (g.mag && g.mag.n > 0) { g.mag.n--; g.chamber = 1; }
  }
  /* where the gun lies, as the page draws it (a body's pose), for the move between it and his hands */
  function poseOf(it     )      {
    const t = it && it.thing;
    if (t) return { x: t.px, y: t.py, z: t.pz, R: t.R.slice(0, 9) };
    return it ? { x: it.x, y: it.y, z: it.z, R: null, yaw: it.angle || 0 } : null;
  }
  const baseStepEnd = P.kitStepEnd, baseDone = P.kitDone, baseAbort = P.kitAbort;
  P.kitStepEnd = function (           u     , h     , s     ) {
    if (!MINE[h.act]) return baseStepEnd ? baseStepEnd.apply(this, arguments) : undefined;
    const a = h.arg || {}, g = u.gun;
    const stepAfter = (ph        ) => { const St = h.steps || []; const i = St.indexOf(s); const n = St[i + 1]; return n && n.ph === ph ? n : null; };
    switch (s.fx) {
      case 'gunGrip': {
        const it = a.item;
        if (!it || !it.gun || it.held || (this.groundItems || []).indexOf(it) < 0) { h.failed = true; return; }
        it.held = u.id;
        const lift = stepAfter('lift');
        u.gunMove = { kind: 'up', item: it, from: poseOf(it), t0: lift ? lift.t0 : this.time, t1: lift ? lift.t1 : this.time + 0.4 };
        this.gunToMan(u, it.gun);
        break;
      }
      case 'gunUp': {
        const it = a.item;
        if (it) { takeGround(this, it); it.held = null; }
        break;
      }
      case 'gunLower': break;
      case 'gunSet': {
        if (!g) return;
        this.gunFromMan(u);
        const it = this.gunLay(g, a.at);
        u.gunMove = null;
        u.gunLaid = it;
        break;
      }
      case 'magFree': {
        if (!g || !g.mag) return;
        u.gunHand = g.mag; g.mag = null;
        /* an empty magazine out from under a bolt held open: nothing holds it now, an AR's catch excepted (it stays where the
           follower put it until it is struck) */
        u.rounds = total(g);
        break;
      }
      case 'magDown': {
        const mg = u.gunHand; if (!mg) return;
        u.gunHand = null;
        this.magLay(mg, a.at);
        break;
      }
      case 'magStowed': {
        const mg = u.gunHand; if (!mg) return;
        u.gunHand = null;
        (u.magazines || (u.magazines = [])).push({ rounds: mg.n, size: mg.size, rec: mg });
        if (this.syncReserve) this.syncReserve(u);
        break;
      }
      case 'magTaken': {
        if (a.item) {
          const it = a.item;
          if (!it.mag || (this.groundItems || []).indexOf(it) < 0) { h.failed = true; return; }
          takeGround(this, it);
          u.gunHand = it.mag;
        } else {
          const P0 = u.magazines || [], k = s.item && s.item.pouch != null ? s.item.pouch : -1, q = P0[k];
          if (!q) { h.failed = true; return; }
          P0.splice(k, 1);
          u.gunHand = q.rec || this.magMake(g ? g.weaponId : u.weaponId, q.rounds);
          if (!q.rec) u.gunHand.n = q.rounds;
          if (this.syncReserve) this.syncReserve(u);
        }
        break;
      }
      case 'magSeated': {
        const mg = u.gunHand; if (!g || !mg) return;
        u.gunHand = null; g.mag = mg;
        u.rounds = total(g);
        break;
      }
      case 'boltHome': {
        if (!g) return;
        g.open = false; feedFromMag(g); u.rounds = total(g);
        break;
      }
      case 'charged': {
        if (!g) return;
        const Ac = actionOf(g.weaponId);
        eject(this, u, g);
        g.open = false;
        feedFromMag(g);
        /* an empty magazine under a bolt that holds open: it stays back */
        if (!g.chamber && Ac && Ac.holdOpen && g.mag) g.open = true;
        u.rounds = total(g);
        break;
      }
      case 'lockedBack': {
        if (!g) return;
        const Ac = actionOf(g.weaponId);
        eject(this, u, g);
        g.open = !!(Ac && (Ac.catchBolt || Ac.lockUp));
        u.rounds = total(g);
        break;
      }
      case 'sightOff': {
        const it = a.item, rec = it && it.sight;
        if (!g || !rec) return;
        const old = sightOff(this, u, g, SLOT(rec.id));
        /* laid on the bench beside the one he is about to take up */
        if (old) this.sightLay(old, { x: it.x + 0.14, y: it.y, z: it.z, yaw: it.angle || 0 });
        break;
      }
      case 'sightTaken': {
        const it = a.item;
        if (!it || !it.sight || (this.groundItems || []).indexOf(it) < 0) { h.failed = true; return; }
        takeGround(this, it); u.sightHand = it.sight;
        break;
      }
      case 'sightOn': {
        if (!g || !u.sightHand) return;
        sightOn(this, u, g, u.sightHand); u.sightHand = null;
        break;
      }
      case 'shownClear': {
        if (g) { g.shownAt = this.time; g.clear = !g.chamber && !g.mag; }
        break;
      }
    }
  };
  P.kitDone = function (           u     , h     ) {
    if (!MINE[h.act]) return baseDone ? baseDone.apply(this, arguments) : undefined;
    GM.stats.acts[h.act] = (GM.stats.acts[h.act] || 0) + 1;
    u.gunMove = null;
  };
  /* Cut short: what was taken up is his; what was between a bench and his hands goes where it was going; a magazine in his
     hand goes into his pouch (or falls if he has none). */
  P.kitAbort = function (           u     , h     ) {
    if (!MINE[h.act]) return baseAbort ? baseAbort.apply(this, arguments) : undefined;
    const a = h.arg || {};
    if (h.act === 'gunTake' && a.item && a.item.held === u.id) { takeGround(this, a.item); a.item.held = null; }
    if (h.act === 'gunPut' && u.gun && u.gunMove && u.gunMove.kind === 'down') { u.gunMove = null; }
    if (u.gunHand) {
      const mg = u.gunHand; u.gunHand = null;
      (u.magazines || (u.magazines = [])).push({ rounds: mg.n, size: mg.size, rec: mg });
    }
    /* a sight in his hand goes back on the bench where it came from */
    if (u.sightHand) { const rec = u.sightHand, it = a.item; u.sightHand = null; this.sightLay(rec, it ? { x: it.x, y: it.y, z: it.z, yaw: it.angle || 0 } : { x: u.x, y: u.y, z: 0.9 }); }
    u.gunMove = null;
  };

  /* ---- the player's hand on it (pov-control.ts through the range's keys) -------------------------------------------------- */
  const theGun = (g     ) => (W[g.weaponId] ? W[g.weaponId].name : 'the gun');
  P.playerGun = function (           u     , what        , arg      )      {
    if (!on() || !u || !u.alive || u.incapacitated) return { ok: false, words: '' };
    if (u.hands) return { ok: false, words: 'His hands are busy' };
    if (u.carry) return { ok: false, words: 'His hands are full' };
    arg = arg || {};
    const g = u.gun;
    const start = (act        , a     , words        ) => (this.handsStart(u, act, a) > 0 ? { ok: true, words } : { ok: false, words: 'His hands cannot do that now' });
    if (what === 'take') {
      if (g) return { ok: false, words: 'He has ' + theGun(g) + ' in his hands: put it down first (E on the bench)' };
      const it = arg.item; if (!it || !it.gun) return { ok: false, words: '' };
      /* within his reach: its grip (a hand's breadth or two from its butt) no further than his arm and a lean (EST 1.15 m
         from where he stands, by his stature) */
      const b = this.bodyOf ? this.bodyOf(u) : null, k = b && b.stature ? b.stature / 1.75 : 1;
      const len = S.gunLength ? S.gunLength(it.weaponId) : 0.9, d = it.dir || [DM.cos(it.angle || 0), DM.sin(it.angle || 0), 0], back = Math.max(0, len / 2 - (isPistol(it.weaponId) ? 0.05 : 0.3));
      if (Math.hypot(it.x - d[0] * back - u.x, it.y - d[1] * back - u.y) > 1.15 * k) return { ok: false, words: 'Out of his reach: a step closer' };
      return start('gunTake', { item: it }, 'Taking up the ' + theGun(it.gun));
    }
    if (!g) return { ok: false, words: 'Nothing in his hands' };
    if (what === 'put') {
      if (!arg.at) return { ok: false, words: 'Nowhere to lay it' };
      const r = start('gunPut', { at: arg.at }, 'Laying the ' + theGun(g) + ' down');
      /* the way down, known as the act begins: from his hands to where it will lie, over the lowering */
      const St = r.ok && u.hands && u.hands.steps, lo = St ? St.find((x     ) => x.ph === 'lower') : null;
      if (lo) u.gunMove = { kind: 'down', to: arg.at, t0: lo.t0, t1: lo.t1 };
      return r;
    }
    const Ac = actionOf(g.weaponId);
    if (!Ac) return { ok: false, words: 'Not a gun he can work that way' };
    if (what === 'magOut') {
      if (!g.mag) return { ok: false, words: 'No magazine in it' };
      return start('magOut', { at: arg.at || null }, arg.at ? 'Magazine off, onto the bench' : 'Magazine off, into his pouch');
    }
    if (what === 'magIn') {
      if (g.mag) return { ok: false, words: 'A magazine is in it already' };
      if (arg.item && arg.item.mag && !fitsWell(g, arg.item.mag) && arg.item.mag.weaponId !== g.weaponId) return { ok: false, words: 'That magazine is not this gun\'s' };
      return start('magIn', arg.item ? { item: arg.item } : { pouch: arg.pouch }, 'Fitting a magazine' + (arg.item ? ' from the bench' : ' from his pouch'));
    }
    if (what === 'charge') return start('charge', {}, Ac.lockUp && g.open ? 'Slapping the handle down' : Ac.handle === 'bolt' ? 'Working the bolt' : Ac.handle === 'slide' ? 'Racking the slide' : 'Working the charging handle');
    if (what === 'lock') return start('lock', { at: arg.at || null }, 'Making it safe: magazine off, action open, shown clear');
    if (what === 'check') return start('check', {}, 'Press check');
    if (what === 'fit') {
      const it = arg.item, rec = it && it.sight;
      if (!rec) return { ok: false, words: '' };
      const slot = SLOT(rec.id), name = AT && AT.optics && AT.optics[rec.id] ? AT.optics[rec.id].name : ({ light: 'weapon light', torch: 'torch', laser: 'aiming laser', grip: 'fore-grip', bipod: 'bipod' }       )[rec.id] || rec.id;
      if (!AT || !AT.fits || !AT.fits(g.weaponId, rec.id, slot === 'magnifier' ? (g.fit || {}).optic : null))
        return { ok: false, words: 'The ' + name + ' does not go on the ' + theGun(g) + (slot === 'magnifier' ? ' (a magnifier wants a red dot or a ring in front of it)' : ': it has no mount for it') };
      return start('fit', { item: it }, 'Fitting the ' + name + ' (' + holdOf(g.weaponId, rec.id) + ')');
    }
    return { ok: false, words: '' };
  };
  /* The safety: safe, then fire (and automatic where it has it). His thumb, with no act: as quick as a thumb is. */
  P.gunSafe = function (           u     )         {
    const g = u && u.gun; if (!g) return 'Nothing in his hands';
    const w = W[g.weaponId];
    if (g.safe) { g.safe = false; g.auto = false; return 'Off safe: semi-automatic'; }
    if (!g.auto && w && w.cyclic) { g.auto = true; return 'Automatic'; }
    g.safe = true; g.auto = false; return 'On safe';
  };
  /* The turrets: dialled up, the strike goes up; right, it goes right. Each click is its sight's. */
  P.gunDial = function (           u     , de        , dw        )         {
    const g = u && u.gun; if (!g) return 'Nothing in his hands';
    const sid = sightOf(g), c = clickOf(g, sid);
    if (!(c[0] > 0)) return 'Nothing on that sight to turn';
    const d = g.dial[sid] || (g.dial[sid] = { e: 0, w: 0 });
    d.e += de | 0; d.w += dw | 0; GM.stats.clicks += Math.abs(de | 0) + Math.abs(dw | 0);
    const mm = (k        ) => (k * 100).toFixed(1);
    const name = sid === 'iron' ? 'iron sights' : (AT && AT.optics && AT.optics[sid] ? AT.optics[sid].short || AT.optics[sid].name : sid);
    return name + ': ' + (d.e >= 0 ? 'up ' : 'down ') + Math.abs(d.e) + ', ' + (d.w >= 0 ? 'right ' : 'left ') + Math.abs(d.w) + ' (a click ' + mm(c[0] * 1000 / 10) + ' cm at 100 m)';
  };
  /* What a look at it shows: its name and calibre, the magazine and what is in it, the chamber, the bolt, the safety, the
     sight and its turrets, its kit, the rounds it has fired. (The chamber is only known by looking: a press check or the
     bolt held open; from outside a man knows only whether a magazine is in.) */
  P.gunCard = function (           x     )           {
    const g = x && x.gun ? x.gun : x && x.weaponId && x.axis ? x : null;
    if (!g) return [];
    const w = W[g.weaponId] || {}, Ac = actionOf(g.weaponId), kg = S.gunKg ? S.gunKg(g.weaponId, isPistol(g.weaponId) ? 'PISTOL' : 'RIFLE') : null;
    const sid = sightOf(g), od = sid !== 'iron' && AT && AT.optics ? AT.optics[sid] : null, tr = trimOf(g);
    const out = [(w.name || g.weaponId) + ' · ' + (w.caliber || '') + ' · no. ' + g.id + (kg ? ' · ' + kg.toFixed(1) + ' kg' : ''),
      g.mag ? 'Magazine in: ' + g.mag.n + ' of ' + g.mag.size : 'No magazine',
      g.open ? 'Bolt held open' + (g.chamber ? '' : ': the chamber empty') : (x.shownAt != null || g.shownAt != null) && g.clear ? 'Shown clear' : 'Bolt forward',
      'Safety: ' + (g.safe ? 'SAFE' : g.auto ? 'AUTO' : 'SEMI'),
      'Sight: ' + (od ? od.name : 'iron sights') + ' · turrets ' + (tr.dial.e >= 0 ? '+' : '') + tr.dial.e + ' / ' + (tr.dial.w >= 0 ? '+' : '') + tr.dial.w,
      'Rounds fired: ' + g.fired + (Ac ? ' · ' + Ac.kind.toUpperCase() + ' action' : '')];
    const f = g.fit || {};
    const kit = [f.magnifier ? 'magnifier' : null, f.light ? 'light' : null, f.laser ? 'laser' : null, f.grip ? 'grip' : null, f.bipod ? 'bipod' : null].filter(Boolean);
    if (kit.length) out.push('Kit: ' + kit.join(', '));
    return out;
  };
  /* What the press check shows him: brass in the chamber or none (the battle's own check act, read at its end) */
  P.gunChamberSeen = function (           u     )                 { const g = u && u.gun; return g ? !!g.chamber : null; };

  root.CinderGuns = { model: GM, ACT, actionOf, total, trimOf, sightOf, clickOf, fitsWell };
  if (typeof module !== 'undefined') module.exports = root.CinderGuns;
})(typeof globalThis !== 'undefined' ? globalThis : this);
