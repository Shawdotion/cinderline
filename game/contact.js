/* GENERATED from src/contact.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Contact (7.74) — a body meets a body, and both feel it.

   Until now a man who ran into a crate, a car or a wall lost the part of his way that went into it, and that was all:
   the crate did not move, the car did not lurch, he was not checked or hurt, and a loose thing lying at rest was a wall to
   him that he never woke. Momentum crossed only when the other body was the one moving (a thing flying at him: things.ts;
   a hull driving into him: hullmen.ts; a comrade staggering into him: men-balance.js). Here the man's own momentum meets
   what he meets, by one law, for every pair:

     THE MEETING   two bodies closing at v along the line between them meet with the impulse
                       J = (1 + e) mu v,      mu = m1 m2 / (m1 + m2)
                   (mu the reduced mass; for a wall, a building or anything else that does not move, mu is his own mass),
                   and each changes its speed by J over its own mass. e is how much of the closing speed comes back: a
                   man's body 0.25, a sandbag almost none (EST, as things.ts's contact springs give them).
     WHO MOVES     the other: a loose thing is woken and given J at the height he met it (it slides, tips, or flies), a
                   laid sandbag wall is made its bags first if the blow could move one; a hull takes J at his place for
                   one substep of the chassis (it lurches on its springs); another man takes it into his own balance. A
                   man who ran into something light keeps going at what is left of his speed; one stopped by something
                   heavy comes back off it at what the meeting gives back, into his own balance (men-balance.js: sway,
                   stagger or fall). A thing below his knee, heavy enough to stop his foot, is a trip: his feet stop and
                   the rest of him goes on (his centre of mass keeps its speed over a base that has stopped), so he
                   goes down forward over it; a light one is kicked on.
     WHO IS HURT   the part of him that met it takes the energy of the meeting at that part's own mass (head 0.07 of
                   him, trunk 0.375, pelvis 0.3, a leg 0.12: Dempster's shares, rounded), shared with the other body by
                   how far each gives before they stop (two springs in series store the energy in proportion to how far
                   each gives): a laid sandbag gives some 12 cm and takes most of it, a car's sheet 6 cm, brick 4 mm and
                   nearly none. A man who sees it coming (it is before him) meets it with his arms, which give 15 cm.
                   The share that is his is a blunt wound to that part against the battle's own thresholds (things.ts
                   STRIKE.refJ: brain 150 J, chest 300, legs 200), as a thing striking him is. A frame's plates give
                   nothing and its wound is its trunk's (machines.js).

   What makes a meeting: the walker (locomotion.js) records the speed his way lost against a box (u._bump), and the
   balance (men-balance.js) the speed of a stagger a wall stopped; a man walking into a hull is met in hullmen.ts; two men
   meet here when one is going faster than a walk and they come within their bodies' width. Below 0.9 m/s of closing
   speed a touch is only a touch: a man leaning on a wall, or slid along it by the walker, meets nothing.

   One world: the masses are the battle's (locoMass: his body and his kit, a frame's own body; things' and hulls' own),
   the thing's push is P.thingImpulse, the hull's is the chassis's force hook, every man's answer is men-balance's, and
   the wound is the wound model's. S.contactModel.on false: nothing here runs, and the battle is as it was. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation) return;
  const S = SIM.Simulation, P = S.prototype;
  const DM = root.CinderDMath;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const BNEAR = SIM.boxNear;

  const CM      = S.contactModel = {
    on: true,
    min: 0.9,            // m/s: a closing speed below this is a touch, not a meeting
    sees: 0.6,           // cos: within this of the way he faces, he saw it coming and meets it with his arms (EST)
    e: { body: 0.25, stone: 0.3, wood: 0.25, steel: 0.35, sheet: 0.3, bag: 0.02, card: 0.1, earth: 0.1, glass: 0.3, frame: 0.35 },
    /* m a surface or a part of him gives before the meeting stops (EST) */
    give: { head: 0.01, trunk: 0.04, pelvis: 0.04, leg: 0.02, arms: 0.15, frame: 0.003,
      stone: 0.003, wood: 0.01, steel: 0.004, sheet: 0.06, bag: 0.12, card: 0.04, earth: 0.05, glass: 0.005, man: 0.05 },
    /* the share of his mass behind each part (Dempster, rounded) */
    share: { head: 0.07, trunk: 0.375, pelvis: 0.3, leg: 0.12, arms: 0.05 },
    region: { head: 'brain', trunk: 'chest', pelvis: 'abdomen', leg: 'legs', arms: 'arms' },
    /* the energy for a wound of severity one; the head's the melee's own 300 J (melee-contact.js meleeWoundMan), one
       figure for a blow to the head whatever gave it (Off his feet 7.78; it was 150, twice the melee's) */
    ref: { brain: 300, chest: 300, abdomen: 300, legs: 200, arms: 200 },
    floor: 0.25,         // the least severity booked as a wound (things.ts STRIKE.floor)
    trip: 0.5,           // a foot that keeps less than this share of its speed was stopped: he trips
    knee: 0.285,         // his knee's height over his stature (physique.js's Drillis share)
    fast: 2,             // m/s: a man going faster than this can meet another man here
    bagHalf: 0.35,       // m: half the width of the sandbags a man meets (his body's half width and a little)
    bagBelow: 0.3,       // m below where he met it that the bags pushed with it begin
    bagRho: 1100,        // kg/m3 of a laid sandbag wall (a 17 kg bag of 0.5 x 0.28 x 0.11 m)
    com: 0.56,           // his centre of mass's height over his stature (men-balance.js)
    over: 2.5,           // m/s: stopped faster than this by something lower than his middle, he goes on over it
    near: 0.55,          // m between two men's middles at which they meet (two half-widths and a little)
    again: 0.5,          // s before the same two men can meet again
    collide: 3,          // m/s: two men who see each other meet only when they close faster than this
    hands: 0.55,         // his hands' height on what he pushes, over his stature (EST: a little above his hips)
    reach: 0.45,         // m from his middle to what he pushes, past its own size (his arms, bent to push)
    bowl: 3,             // m/s: a man given more than this by a meeting is bowled off his feet into the flight (Off his feet)
    /* (The trial) m: a loose thing lower than this the walker lets a man step over (operations.js fixedAt's figure); one
       who does not see it meets it with his foot (lowMeet). 0: he steps through it as before */
    low: 0.35,
    stats: { bumps: 0, things: 0, hulls: 0, walls: 0, men: 0, trips: 0, hurt: 0, maxJ: 0, bags: 0, pushes: 0, maxF: 0, bowled: 0, sweeps: 0, struck: 0 },
  };

  /* Whether he meets what is in his way rather than stopping short of it: a man walking where he can see stops for a wall,
     a car or a crate, as the walker has always stopped him. He meets it when he could not or would not stop: the player's
     own body (whoever steers it), a man told to go through (u.goThrough: the trial's lanes), a man stepping sideways or
     backwards (his eyes are not on his way), or one thrown, staggering or falling (the balance hands those over itself). */
  S.contactBlind = function (u     )          {
    return !!u && (!!u.possessed || !!u.goThrough || (u._gait | 0) !== 0);
  };

  /* ---- what the other body is to the law ------------------------------------------------------------------------- */
  /* A box of the battle's: its material as the law reads it */
  function matOf(o     )         {
    const m = String(o.material || o.mat || '').toLowerCase();
    if (o.drawnBy === 'bags' || /sand|bag/.test(m)) return 'bag';
    if (/wood|timber|log|plank/.test(m)) return 'wood';
    if (/steel|iron|metal/.test(m)) return 'steel';
    if (/glass/.test(m)) return 'glass';
    if (/earth|soil|dirt|bank|hedge/.test(m)) return 'earth';
    if (/card|paper/.test(m)) return 'card';
    return 'stone';
  }
  /* A loose thing's material as the law reads it (things.ts mat) */
  function thingMat(t     )         {
    /* (The trial) a thing's material is its kind's (things.ts K.mat): it read t.mat, which no thing has, and every loose
       thing met a man as steel, a ration carton and a sack of sand alike */
    const m = t.mat || (t.K && t.K.mat) || '';
    return m === 'bag' ? 'bag' : m === 'card' ? 'card' : m === 'wood' ? 'wood' : 'steel';
  }

  /* The box a man of clearance r at (x, y) meets, and the way out of it (the face's outward normal, toward him): the
     standing cover the walker is stopped by (operations.js fixedAt's own test), a turned box in its own frame. */
  P.contactBox = function (           x        , y        , r        )      {
    const pad = this.GRID_PAD, gw = this.gridW, gh = this.gridH, cells = this.cells;
    if (!cells) return null;
    let best      = null;
    for (let a = Math.floor((x - r) / 6); a <= Math.floor((x + r) / 6); a++) for (let b = Math.floor((y - r) / 6); b <= Math.floor((y + r) / 6); b++) {
      const gx = a + pad, gy = b + pad, list = gx >= 0 && gy >= 0 && gx < gw && gy < gh ? cells[gy * gw + gx] : null;
      if (!list) continue;
      for (let i = 0; i < list.length; i++) {
        const o = list[i];
        if (!(o.hp > 0) || (o.z || 0) >= 1.8 || o.editorRemoved) continue;
        let lx        , ly        , c = 1, s = 0;
        if (o.yaw) { c = DM.cos(o.yaw); s = DM.sin(o.yaw); const dx = x - o.x, dy = y - o.y; lx = dx * c + dy * s; ly = -dx * s + dy * c; }
        else { lx = x - o.x; ly = y - o.y; }
        const ox = o.w / 2 + r - Math.abs(lx), oy = o.d / 2 + r - Math.abs(ly);
        if (ox <= 0 || oy <= 0) continue;
        const alongX = ox < oy, sx = lx >= 0 ? 1 : -1, sy = ly >= 0 ? 1 : -1;
        const nx = alongX ? c * sx : -s * sy, ny = alongX ? s * sx : c * sy, depth = alongX ? ox : oy;
        if (!best || depth < best.depth) best = { o, nx, ny, depth };
      }
    }
    return best;
  };

  /* (the open road) The hull a man in flight at (x, y), his feet at height z (absolute), of clearance r, flies or slides
     into: a vehicle or a lorry with a body (its box, the chassis's L by B turned by its heading, from its datum up its
     height: hullmen.ts's own test), and the way out of it (the face's outward normal, toward him), the face's own velocity
     at his place, and the hull as the law reads it. Not the one he has just left (skip: its id). Null if none. */
  const HULLS        = [];
  P.contactHull = function (           x        , y        , r        , z        , skip      )      {
    const CH = S.chassisModel, api = CH && CH.api;
    if (!api) return null;
    HULLS.length = 0;
    for (const v of this.vehicles || []) HULLS.push(v);
    for (const v of this.transports || []) if (!v.aircraft && !v.boat) HULLS.push(v);
    let best      = null;
    for (const v of HULLS) {
      const b = v._ch;
      if (!b || v.editorRemoved || v.departed || (skip != null && v.id === skip)) continue;
      const L = b.L / 2, B = b.B / 2, dx = x - v.x, dy = y - v.y, R = L + B + r;
      if (dx > R || dx < -R || dy > R || dy < -R) continue;
      const a = v.angle || 0, c = DM.cos(a), s = DM.sin(a), lx = dx * c + dy * s, ly = -dx * s + dy * c;
      const ox = L + r - Math.abs(lx), oy = B + r - Math.abs(ly);
      if (ox <= 0 || oy <= 0) continue;
      const g0 = v.z != null ? v.z : (this.heightAt ? this.heightAt(v.x, v.y) || 0 : 0);
      if (z > g0 + b.H || z < g0 - 1) continue;
      const alongX = ox < oy, sx = lx >= 0 ? 1 : -1, sy = ly >= 0 ? 1 : -1;
      const nx = alongX ? c * sx : -s * sy, ny = alongX ? s * sx : c * sy, depth = alongX ? ox : oy;
      if (best && depth >= best.depth) continue;
      api.matrix(b);
      const W = api.pointOf(b, lx, ly, 0.5);
      const name = v.transport ? 'lorry' : ((this.vehicleClass && this.vehicleClass(v)) || {}).name || 'vehicle';
      best = { o: null, nx, ny, depth, vx: W.vx, vy: W.vy, g0, top: b.H, name: String(name).toLowerCase(),
        hull: { kind: 'hull', v, mass: b.m || 2000, mat: 'sheet', nx, ny } };
    }
    return best;
  };

  /* The part of him at height z over his ground (head, trunk, pelvis, leg) */
  function partAt(sim     , u     , z        )         {
    const b = sim.bodyOf ? sim.bodyOf(u) : null, H = b && b.stature ? b.stature : 1.75, ph = u._ph != null ? clamp(u._ph, 0.3, 1) : 1;
    const f = z / (H * ph);
    return f > 0.86 ? 'head' : f > 0.6 ? 'trunk' : f > 0.4 ? 'pelvis' : 'leg';
  }
  /* body.js's channel for that height (the side by which way he faces) */
  function channelOf(sim     , u     , part        , nx        , ny        )         {
    if (part === 'head') return 'head';
    if (part === 'trunk' || part === 'arms') return 'chest';
    if (part === 'pelvis') return 'pelvis';
    const a = u.angle || 0, left = DM.sin(a) * nx - DM.cos(a) * ny;   // his left is (sin a, -cos a): the battle's axes
    return left >= 0 ? 'lKn' : 'rKn';
  }
  function massOf(sim     , u     )         {
    return sim.locoMass ? sim.locoMass(u) : (sim.bodyOf ? sim.bodyOf(u).mass : 80) + 24;
  }

  /* ---- the law -------------------------------------------------------------------------------------------------------
     u meets `other` closing at vn (m/s) along -n (n the outward normal of what he met, pointing back at him), at height z
     over his ground. other: {kind 'wall'|'thing'|'hull'|'man', mass (Infinity: does not move), mat, t | o | v | w}.
     Returns what was done, for the tests and the films. */
  P.bodyMeet = function (           u     , other     , nx        , ny        , vn        , z        , why         , vown         )      {
    if (!CM.on || !u || !u.alive || u.vehicle || !(vn > CM.min)) return null;
    /* vn is the closing speed (what the meeting is); vown his own speed into it (what he has left after it) */
    const own = vown != null ? vown : vn;
    const sim = this, M = massOf(sim, u), m2 = other.mass > 0 ? other.mass : Infinity;
    const mu = isFinite(m2) ? M * m2 / (M + m2) : M;
    const mat = other.mat || 'stone', e = Math.min(CM.e.body, CM.e[mat] != null ? CM.e[mat] : 0.25);
    const fwdx = -nx, fwdy = -ny;                                   // the way he was going into it
    const b = sim.bodyOf ? sim.bodyOf(u) : null, H = b && b.stature ? b.stature : 1.75;
    let part = partAt(sim, u, z);
    /* a thing below his knee is met by his foot: a trip if it stops the foot, a kick if it does not */
    if (part === 'leg' && other.kind !== 'man' && z < CM.knee * H + 0.05) {
      const mf = CM.share.leg * M, muF = isFinite(m2) ? mf * m2 / (mf + m2) : mf;
      const Jf = (1 + e) * muF * vn, keep = 1 - Jf / (mf * Math.max(own, 1e-3));
      pushOther(sim, other, fwdx * Jf, fwdy * Jf, u, z);
      if (keep < CM.trip && (u._ph == null || u._ph > 0.5)) {
        /* his feet stopped: the rest of him goes on over a base that has stopped (men-balance judges the fall) */
        if (sim.bodyImpulse) sim.bodyImpulse(u, 'com', { x: fwdx * M * vn, y: fwdy * M * vn, why: 'trip' });
        CM.stats.trips++;
        u.intent = 'Tripped over ' + labelOf(other);
      }
      hurt(sim, u, other, 'leg', mf, vn, nx, ny, mat);
      CM.stats.bumps++;
      return { kind: other.kind, J: Jf, trip: keep < CM.trip, part: 'leg' };
    }
    /* met with his arms if it was before him and he is up */
    const a = u.angle || 0, ahead = DM.cos(a) * fwdx + DM.sin(a) * fwdy;
    if (ahead > CM.sees && !u.incapacitated && (u._ph == null || u._ph > 0.5) && part !== 'head') part = 'arms';
    const J = (1 + e) * mu * vn;
    CM.stats.bumps++; if (J > CM.stats.maxJ) CM.stats.maxJ = J;
    pushOther(sim, other, fwdx * J, fwdy * J, u, z);
    /* him: what is left of his way into it, or what comes back off it */
    const after = own - J / M;                                      // along his way: + he goes on, - he comes back
    /* a man he ran into: nothing stopped him first, so the meeting takes J off his own way (the walker had not); a box
       or a hull: the walker or hullmen.ts had already taken his way into it, and he goes on at what is left */
    if (other.kind === 'man') { u._vx = (u._vx || 0) - fwdx * Math.min(own, J / M); u._vy = (u._vy || 0) - fwdy * Math.min(own, J / M); }
    else if (after > 0.05) { if (sim.locoImpulse) { u._vx = (u._vx || 0) + fwdx * after; u._vy = (u._vy || 0) + fwdy * after; } }
    else if (after < -0.05 && sim.bodyImpulse) {
      const Jb = M * -after;
      sim.bodyImpulse(u, channelOf(sim, u, part, nx, ny), { x: nx * Jb, y: ny * Jb, why: why || 'bump' });
    }
    hurt(sim, u, other, part, CM.share[part] * M, vn, nx, ny, mat, mu);
    if (other.kind === 'wall') CM.stats.walls++;
    return { kind: other.kind, J, after, part, mu };
  };

  function labelOf(other     )         {
    if (other.kind === 'thing') return 'the ' + String(other.t && other.t.label || 'thing').toLowerCase();
    if (other.kind === 'hull') return 'the vehicle';
    if (other.kind === 'man') return (other.w && other.w.name) || 'a man';
    return 'the wall';
  }

  /* the other body takes the push along his way */
  function pushOther(sim     , other     , jx        , jy        , u     , z        )       {
    const g = sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0;
    if (other.kind === 'thing' && other.t && sim.thingImpulse) {
      sim.thingImpulse(other.t, { x: jx, y: jy, z: 0 }, { x: u.x - other.nx * 0.2, y: u.y - other.ny * 0.2, z: g + z });
      CM.stats.things++;
    } else if (other.kind === 'hull' && other.v) {
      const v = other.v, J = v._cJ || (v._cJ = { fx: 0, fy: 0, x: u.x, y: u.y, z: g + z });
      J.fx += jx; J.fy += jy;
      if (v._ch) { v._ch.asleep = false; v._ch.still = 0; }
      CM.stats.hulls++;
    } else if (other.kind === 'man' && other.w && sim.bodyImpulse) {
      const w = other.w, M2 = massOf(sim, w);
      const ch = channelOf(sim, w, partAt(sim, w, z), -other.nx, -other.ny), dv = J2(jx, jy) / M2;
      /* (Off his feet 7.78) given more than his legs can take (a frame at a run), he is bowled off them: carried along at
         most of what he was given, a little up, into the one flight (blast-throw.js) */
      if (dv > CM.bowl && sim.launchBody && !w.thrown) { sim.launchBody(w, jx / M2 * 0.8, jy / M2 * 0.8, 0.25 * dv, { why: 'bowled' }); CM.stats.bowled++; }
      else sim.bodyImpulse(w, ch, { x: jx, y: jy, why: 'bumped' });
      /* and his way: what he was given that his legs do not take */
      if (sim.locoImpulse && J2(jx, jy) / M2 > 0.5) sim.locoImpulse(w, jx * 0.5, jy * 0.5);
      CM.stats.men++;
    } else if (other.kind === 'bags' && other.bags && sim.thingImpulse) {
      /* the bags of a sandbag wall where he met it, each its share of the push by its mass */
      for (const t of other.bags) { const k = t.m / other.mass; sim.thingImpulse(t, { x: jx * k, y: jy * k, z: 0 }, { x: t.px, y: t.py, z: t.pz }); }
      CM.stats.bags += other.bags.length;
    }
  }
  const J2 = (x        , y        ) => Math.sqrt(x * x + y * y);
  /* the pairs of men that have met, by battle, and when (a WeakMap: nothing hung on the battle or on a man) */
  const MET = new WeakMap                          ();

  /* his part's share of the meeting's energy, as a blunt wound */
  function hurt(sim     , u     , other     , part        , mp        , vn        , nx        , ny        , mat        , muAll         )       {
    const region = CM.region[part] || 'chest', F = S.fallModel;
    let E        , sev        ;
    if ((other.kind === 'wall' && mat !== 'bag' || other.kind === 'hull') && F) {
      /* (Off his feet 7.78) a wall's face or a vehicle's, flat and wider than the part that meets it, is met as the
         ground is: the battle's one law for a body meeting a flat face (rotors.ts S.fallModel, from the paratroopers' hard
         landing), at the speed his part feels by how strong he is. What is smaller than he is or gives round him (a
         crate's edge, another man, the bags) puts its energy into the part instead, below. */
      const b = sim.bodyOf ? sim.bodyOf(u) : null, k = Math.sqrt(Math.max(0.3, b && b.strength ? b.strength.index : 1)), s = vn / k;
      E = vn * vn * 18; sev = s < F.safe ? 0 : (s - F.first[0]) / F.first[1];
    } else {
      const m2 = other.mass > 0 ? other.mass : Infinity;
      const muP = isFinite(m2) ? mp * m2 / (mp + m2) : mp;
      const gb = u.mech ? CM.give.frame : CM.give[part] || 0.04, go = other.kind === 'man' ? (other.w && other.w.mech ? CM.give.frame : CM.give.man) : CM.give[mat] || 0.01;
      E = 0.5 * muP * vn * vn * gb / (gb + go); sev = E / (CM.ref[region] || 300);
    }
    if (sev >= CM.floor && sim.addWound) {
      sim.addWound(u, region, clamp(sev, 0.1, 2), 'blunt', E, null);
      CM.stats.hurt++;
      if (!u.intent || !/^Tripped/.test(u.intent)) u.intent = 'Ran into ' + labelOf(other);
    }
  }

  /* ---- what makes a meeting: the walker's lost way against a box, and men meeting men ------------------------------- */
  /* (The trial) What lies lower than the walker stops for (a loose thing under CM.low: operations.js fixedAt lets a man
     step over it) is met by his foot when he does not see it to step over: a man told to go through, the player's body, a
     man stepping sideways or back. Run straight at a ration carton on the trial's course, a man went through it as
     through air and the carton never moved. Below his knee, so the law's foot (bodyMeet): a trip if it stops his foot, a
     kick if it does not. One thing once for each man in CM.again s. */
  const LOWMET = new WeakMap                          ();
  function lowMeet(sim     , u     )       {
    const vx = u._vx || 0, vy = u._vy || 0;
    if (vx * vx + vy * vy <= CM.min * CM.min || !u.alive || u.thrown || u.vehicle || u.incapacitated) return;
    if (!sim.thingsNear) return;
    const r = 0.23, x = u.x + vx * 0.06, y = u.y + vy * 0.06, g = sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0;
    let best      = null;
    for (const t of sim.thingsNear(x, y, 1.6)) {
      /* a gun or a magazine lying is too small to trip a man (things.ts tell); what is held is in a man's hands */
      if (t.held || t.broken || t.K.box === false || !t.R || !t.box) continue;
      /* its box in its own axes (things.ts: world = R local + its place), and how high its top stands */
      const R = t.R, B = t.box, top = t.pz - g + Math.abs(R[6]) * B[0] + Math.abs(R[7]) * B[1] + Math.abs(R[8]) * B[2];
      if (top >= CM.low) continue;
      const dx = x - t.px, dy = y - t.py, dz = 0;
      const lx = R[0] * dx + R[3] * dy + R[6] * dz - B[3], ly = R[1] * dx + R[4] * dy + R[7] * dz - B[4];
      const ox = B[0] + r - Math.abs(lx), oy = B[1] + r - Math.abs(ly);
      if (ox <= 0 || oy <= 0) continue;
      /* the face he came in by, its outward normal on the ground toward him */
      const alongX = ox < oy, sgn = alongX ? (lx >= 0 ? 1 : -1) : (ly >= 0 ? 1 : -1);
      let nx = alongX ? R[0] * sgn : R[1] * sgn, ny = alongX ? R[3] * sgn : R[4] * sgn;
      const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const depth = alongX ? ox : oy;
      if (!best || depth < best.depth) best = { t, nx, ny, depth, top };
    }
    if (!best) return;
    const t = best.t, own = -(vx * best.nx + vy * best.ny);
    const vn = own + (t.vx || 0) * best.nx + (t.vy || 0) * best.ny;
    if (!(vn > CM.min)) return;
    let M = LOWMET.get(sim); if (!M) { M = new Map(); LOWMET.set(sim, M); }
    const key = u.id + ':' + t.id, was = M.get(key);
    if (was != null && sim.time - was < CM.again) return;
    M.set(key, sim.time);
    const z = clamp(best.top - 0.05, 0.05, CM.low);
    sim.bodyMeet(u, { kind: 'thing', t, mass: t.m, mat: thingMat(t), nx: best.nx, ny: best.ny }, best.nx, best.ny, vn, z, 'kick', own);
  }
  function boxMeet(sim     , u     )       {
    const k = u._bump; u._bump = null;
    if (!k || !u.alive || u.thrown || u.vehicle) return;
    if (k.hull) {
      /* the battle's own vehicle he was stepping round: met head on, at his place */
      const sp = Math.hypot(k.vx, k.vy), v = k.hull, m = v._ch && v._ch.m > 0 ? v._ch.m : 2000;
      if (sp > CM.min) sim.bodyMeet(u, { kind: 'hull', v, mass: m, mat: 'sheet', nx: -k.vx / sp, ny: -k.vy / sp }, -k.vx / sp, -k.vy / sp, sp, 1.0, 'ran into a vehicle');
      return;
    }
    const r = k.r || 0.23, hit = sim.contactBox(k.x + k.vx * 0.06, k.y + k.vy * 0.06, r) || sim.contactBox(k.x, k.y, r + 0.05);
    if (!hit) return;
    const own = -(k.vx * hit.nx + k.vy * hit.ny);                   // his speed into its face
    const o = hit.o, g = sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0;
    /* a thing already moving away from him is met at the speed he closes on it, not his own */
    const tt = o.thing && o.loose ? o.thing : null, vn = own + (tt ? (tt.vx || 0) * hit.nx + (tt.vy || 0) * hit.ny : 0);
    if (!(vn > CM.min)) { if (tt && (k.press || vn > 0)) press(sim, u, tt, hit); return; }
    /* where on him it is met: the top of what he met, or his chest, the lower */
    const b = sim.bodyOf ? sim.bodyOf(u) : null, H = b && b.stature ? b.stature : 1.75;
    const top = (o.z || 0) + (o.h || 1);
    const z = clamp(Math.min(top - 0.05, 0.72 * H), 0.1, 0.95 * H);
    const other = otherOf(sim, u, hit, vn, z, top, g);
    const res = sim.bodyMeet(u, other, hit.nx, hit.ny, vn, z, 'bump', own);
    /* over the top: stopped by something lower than his middle, his trunk goes on over it about where it met him */
    const hc = CM.com * H * (u._ph != null ? clamp(u._ph, .3, 1) : 1);
    if (res && !res.trip && top < hc && res.after != null && res.after < 0.5 && vn > CM.over && sim.bodyImpulse) {
      const k = 1 - top / hc, M = massOf(sim, u);
      sim.bodyImpulse(u, 'com', { x: -hit.nx * M * vn * k, y: -hit.ny * M * vn * k, why: 'over' });
    }
  }
  /* What a box he met is to the law: a loose thing, a wall, or (a sandbag wall that gives where it is met) the bags there,
     from a little below where he met it to the top and through the wall's depth (they ride on those below and are pushed
     together), if the meeting could move them as the blast reckons a bag (0.4 m/s); a wall not yet laid bag by bag is
     made its bags first. */
  function otherOf(sim     , u     , hit     , vn        , z        , top        , g        )      {
    const o = hit.o, t = o.thing && o.loose ? o.thing : null;
    let other      = t ? { kind: 'thing', t, mass: t.m, mat: thingMat(t), nx: hit.nx, ny: hit.ny }
      : { kind: 'wall', o, mass: Infinity, mat: matOf(o), nx: hit.nx, ny: hit.ny };
    if (!t && other.mat === 'bag') {
      const M = massOf(sim, u), est = clamp(2 * CM.bagHalf * Math.max(0.2, top - (z - CM.bagBelow)) * (o.d || 0.7), 0.05, 2) * CM.bagRho;
      if (M * vn / (M + est) > 0.4) {
        if (!o.drawnBy && sim.wallToBags) sim.wallToBags(o);
        const bags = patchOf(sim, u, hit, g + z - CM.bagBelow, g + top + 0.2);
        if (bags.length) { let m = 0; for (const q of bags) m += q.m; other = { kind: 'bags', bags, mass: m, mat: 'bag', nx: hit.nx, ny: hit.ny }; }
      }
    }
    return other;
  }
  /* (Off his feet 7.78) A body already in the air meets what it flies or slides into (blast-throw.js's flight): the same
     law, the other pushed and his part hurt, his own speed left to the flight (it takes J/M off him itself). */
  function meetFlying(sim     , u     , hit     , vn        , z        , why        )      {
    if (!CM.on || !u || !(vn > 0.3)) return null;
    const g = sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0, o = hit.o, top = hit.hull ? hit.top : (o.z || 0) + (o.h || 1);
    /* (the open road) a hull is the hull (contactHull), a box what it is made of */
    const other = hit.hull || otherOf(sim, u, hit, vn, z, top, g), M = massOf(sim, u), m2 = other.mass > 0 ? other.mass : Infinity;
    const mu = isFinite(m2) ? M * m2 / (M + m2) : M, mat = other.mat || 'stone';
    const e = Math.min(CM.e.body, CM.e[mat] != null ? CM.e[mat] : 0.25), J = (1 + e) * mu * vn;
    pushOther(sim, other, -hit.nx * J, -hit.ny * J, u, z);
    /* in the air he does not brace: the part of him at that height takes it */
    const part = partAt(sim, u, z);
    hurt(sim, u, other, part, CM.share[part] * M, vn, hit.nx, hit.ny, mat, mu);
    CM.stats.bumps++; if (J > CM.stats.maxJ) CM.stats.maxJ = J;
    if (other.kind === 'wall') CM.stats.walls++;
    return { J, other, part };
  }
  /* (Off his feet 7.78) Struck by a moving body (a hull's face): the same law the other way about. It closes on him at vn
     along -n (n its face's outward normal, toward him) at height z over his ground: J = (1 + e) mu vn by the two masses;
     the part it met by that height (his arms if it came at his trunk from before him and he was up), hurt by what that
     part and its face give; he leaves at J / M, his top turned toward it if it took him below his middle (his legs go
     with it, his top stays) and away from it if above, at the flight's own turn for a caught base by how far from his
     middle it took him. The caller books what the other lost. Returns {J, dv, part, spin}. */
  function struckBy(sim     , u     , other     , nx        , ny        , vn        , z        , why        )      {
    if (!CM.on || !u || !u.alive || u.vehicle || !(vn > CM.min)) return null;
    const M = massOf(sim, u), m2 = other.mass > 0 ? other.mass : Infinity, mu = isFinite(m2) ? M * m2 / (M + m2) : M;
    const mat = other.mat || 'sheet', e = Math.min(CM.e.body, CM.e[mat] != null ? CM.e[mat] : 0.25);
    const b = sim.bodyOf ? sim.bodyOf(u) : null, H = b && b.stature ? b.stature : 1.75;
    let part = partAt(sim, u, z);
    const a = u.angle || 0, ahead = -(DM.cos(a) * nx + DM.sin(a) * ny);   // n points at him: he faces it along -n
    if (ahead > CM.sees && part === 'trunk' && !u.incapacitated && (u._ph == null || u._ph > 0.5)) part = 'arms';
    const J = (1 + e) * mu * vn, dv = J / M, com = CM.com * H;
    CM.stats.bumps++; CM.stats.struck++; if (J > CM.stats.maxJ) CM.stats.maxJ = J;
    hurt(sim, u, other, part, CM.share[part] * M, vn, nx, ny, mat, mu);
    if (why) u.intent = why.charAt(0).toUpperCase() + why.slice(1);
    const FM = S.flightModel, spin = (FM ? FM.catch : 0.55) * dv / com * clamp((z - com) / com, -1, 1);
    return { J, dv, part, spin };
  }
  /* (Off his feet 7.78) Swept off his feet: something takes his legs from under him (a sweep of a leg, a pole, the lab's
     hand). His feet go the way they were swept while his middle stays where it was, so he goes down the other way, onto
     his back or his side, and no step can save him (his feet are not under him): men-balance.js's fall, told so. */
  P.sweepLegs = function (           u     , dx        , dy        )          {
    if (!CM.on || !u || !u.alive || u.vehicle || u.thrown || !this.manImpulse) return false;
    const d = Math.hypot(dx, dy) || 1, M = massOf(this, u);
    this.manImpulse(u, { x: -dx / d * M * 1.5, y: -dy / d * M * 1.5 }, this.time, 'sweep');
    CM.stats.sweeps++;
    return true;
  };

  /* ---- the push: a man leaning on a loose thing and driving with his legs -------------------------------------------
     What he pushes with is the lesser of what his legs give at the speed he is going (his push-off line, locomotion.js:
     a0 (1 - v/v0) over his whole mass) and what his feet hold before they slip (men-balance.js's braced share of the
     ground's grip, 0.7 mu M g). A frame's legs push harder than a man's, but its feet hold only by its weight: an S7 of
     176 kg pushes about 970 N on dry ground, a rifleman of 104 kg some 560. The thing takes it at his hands (about his
     hips' height and a little above, where a man leans on a barrel), and slides, tips or stays as its own weight and the
     ground say (things.ts); he takes it back as a force on his feet (men-balance.js P.manForce), which holds. */
  function press(sim     , u     , t     , hit     )       {
    const c = u._lcap || (sim.locoCaps ? sim.locoCaps(u) : null);
    if (!c || !(c.a0 > 0)) return;
    /* his hands reach it: its own body, not the box the battle last told of it (a rolling drum's box lags behind it) */
    if (Math.hypot(t.px - u.x, t.py - u.y) > (t.rad || 0.5) + CM.reach) return;
    const dt = sim.dt || 1 / 30, M = c.mass || massOf(sim, u), v = Math.hypot(u._vx || 0, u._vy || 0);
    const legs = c.a0 * M * Math.max(0, 1 - v / Math.max(0.5, c.v0)), MB = S.menBalanceModel;
    const grip = (MB && MB.hold ? MB.hold.braced : 0.7) * (c.mu || 0.8) * M * 9.81;
    const F = Math.min(legs, grip), b = sim.bodyOf ? sim.bodyOf(u) : null, H = b && b.stature ? b.stature : 1.75;
    const g = sim.heightAt ? sim.heightAt(u.x, u.y) || 0 : 0, z = g + Math.min(CM.hands * H, t.pz + (t.h || 0.5) / 2);
    sim.thingImpulse(t, { x: -hit.nx * F * dt, y: -hit.ny * F * dt, z: 0 }, { x: u.x - hit.nx * 0.3, y: u.y - hit.ny * 0.3, z });
    /* he braces to push (his feet set, his weight in it): the balance judges the push against the braced hold, the same
       0.7 mu M g his push is held to, so a push he can make is one he can stand */
    if (sim.manStance) sim.manStance(u, 'braced');
    if (sim.manForce) sim.manForce(u, { x: hit.nx * F, y: hit.ny * F }, 'push');
    CM.stats.pushes++; if (F > CM.stats.maxF) CM.stats.maxF = F;
  }
  /* the sandbags of a wall within his width of where he met it and between heights z0 and z1 */
  function patchOf(sim     , u     , hit     , z0        , z1        )        {
    const out        = [], ax = -hit.ny, ay = hit.nx, cx = u.x - hit.nx * (0.23 + 0.05), cy = u.y - hit.ny * (0.23 + 0.05);
    for (const t of sim.things || []) {
      if (t.kind !== 'sandbag' || t.held) continue;
      const dx = t.px - cx, dy = t.py - cy, along = dx * ax + dy * ay, depth = -(dx * hit.nx + dy * hit.ny);
      if (Math.abs(along) > CM.bagHalf || depth < -0.3 || depth > 1.2 || t.pz < z0 || t.pz > z1) continue;
      out.push(t);
    }
    return out;
  }
  function menMeet(sim     , fast       )       {
    const met = new Set        ();
    let mem = MET.get(sim);
    if (!mem) { mem = new Map                (); MET.set(sim, mem); }
    if (mem.size > 512) for (const [k, t] of mem) if (sim.time - t > CM.again) mem.delete(k);
    for (const u of fast) {
      if (!u.alive || u.thrown) continue;
      const vu = Math.hypot(u._vx || 0, u._vy || 0);
      /* the men index answers with ids (men-index.js) */
      const near        = sim.menNear ? sim.menNear(u.x, u.y, CM.near).map((id     ) => sim.unitById ? sim.unitById(id) : sim.units[id]).filter(Boolean)
        : sim.units.filter((w     ) => Math.abs(w.x - u.x) < CM.near && Math.abs(w.y - u.y) < CM.near);
      for (const w of near) {
        if (w === u || !w.alive || w.vehicle || w.thrown || w.mounted || w.zombie || w.isRow) continue;
        const dx = w.x - u.x, dy = w.y - u.y, d = Math.hypot(dx, dy);
        if (!(d > 1e-3) || d > CM.near) continue;
        const ex = dx / d, ey = dy / d;                              // from him to the other
        const vc = ((u._vx || 0) - (w._vx || 0)) * ex + ((u._vy || 0) - (w._vy || 0)) * ey;   // closing speed
        if (!(vc > CM.min) || vu < CM.fast * 0.5) continue;
        /* men who see each other ease past (operations.js crowdPass): a meeting is a man who could not, or a real collision */
        if (vc < CM.collide && !S.contactBlind(u) && !S.contactBlind(w)) continue;
        const key = u.id < w.id ? u.id + ':' + w.id : w.id + ':' + u.id;
        if (met.has(key)) continue;
        met.add(key);
        /* a pair meets once as they come together, not again each step they are still pressed together */
        const last = mem.get(key);
        if (last != null && sim.time - last < CM.again) continue;
        mem.set(key, sim.time);
        const z = 0.72 * ((sim.bodyOf ? sim.bodyOf(u).stature : 1.75));
        const r = sim.bodyMeet(u, { kind: 'man', w, mass: massOf(sim, w), mat: 'man', nx: -ex, ny: -ey }, -ex, -ey, vc, z, 'ran into a man');
        /* and the man he ran into takes the same meeting on his own part, at his own mass */
        if (r) {
          /* he takes it on his arms if he saw the other coming (before him) and is up, as the runner does */
          let pw = partAt(sim, w, z);
          const aw = w.angle || 0;
          if (DM.cos(aw) * -ex + DM.sin(aw) * -ey > CM.sees && !w.incapacitated && (w._ph == null || w._ph > 0.5) && pw !== 'head') pw = 'arms';
          hurt(sim, w, { kind: 'man', w: u, mass: massOf(sim, u) }, pw, CM.share[pw] * massOf(sim, w), vc, ex, ey, 'man');
        }
      }
    }
  }

  /* the hull's push from a man who met it: once, in the chassis's next substep (as hullmen.ts's own) */
  const CH = S.chassisModel;
  if (CH && CH.force) CH.force('contact', function (sim     , b     , v     , h        )       {
    const J = v._cJ;
    if (!J || !CM.on) return;
    v._cJ = null;
    CH.api.addAt(b, J.x, J.y, J.z, J.fx / h, J.fy / h, 0);
  });

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'contact',
    reads: ['units', 'objects', 'things'], writes: ['units.balance', 'things', 'vehicles.force'],
    phase: 'end', after: ['things', 'hull.men'],
    when: (sim     ) => CM.on && !!(sim.units && sim.units.length),
    run(sim     ) {
      const fast        = [];
      for (const u of sim.units) {
        if (u._bump) boxMeet(sim, u);
        else if (CM.low > 0 && S.contactBlind(u)) lowMeet(sim, u);
        if (u.alive && !u.vehicle && !u.zombie && !u.isRow && ((u._vx || 0) * (u._vx || 0) + (u._vy || 0) * (u._vy || 0)) > CM.fast * CM.fast) fast.push(u);
      }
      if (fast.length) menMeet(sim, fast);
    },
  });
  root.CinderContact = { model: CM, matOf, partAt, meet: meetFlying, struck: struckBy };
})(typeof globalThis !== 'undefined' ? globalThis : this);
