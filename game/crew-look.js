/* GENERATED from src/crew-look.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* crew-look.ts (Alive aboard): where each man aboard a vehicle of the battle is looking, and his head on its way there.

   One look for every man of the battle who rides: the pilots' (pilot-look.ts). What a look is, how long it rests, how the
   next is chosen and how his head gets there are that file's: his style from his person (styleFor: his training and eye
   for the ground make his looks short, his caution keeps his lookout up, his empathy his eye on his mates, his composure
   how hard a threat holds him, his quirks and his habits from his name), the weighted choice that never stays on one
   thing (pick), the eyes taking the first part of a turn and the head the rest within his neck's reach, the head's turn
   the minimum-jerk path in 0.12 s and 4.5 ms a degree. What is added here is only what a vehicle's men are there to
   watch, by their stations and by what the battle knows:

     THE DRIVER         the way ahead, and into a turn the way the hull is going (as a pilot looks where his turn will take
                        him, about two seconds of it); a wheeled vehicle's mirrors and its gauges.
     THE COMMANDER      the lookout round his vehicle, centred on the arc it watches (ai-vehicles.js v.watch: toward the
                        enemy it expects, as wide as its task's sweep); a contact the crew reported (v.watch.cue) first.
     THE GUNNER         along his gun, and its target when it has one, first.
     THE LOADER         to the rear and the left, the quarters the commander and gunner have least.
     A PASSENGER        an open vehicle's out over his side, ahead and back along it, and the sky; one on a lorry's bench
                        the men across from him, the road going away through the open back, the floor and his kit.
     HIS HANDS          his rifle while he checks it (hands.js's act), before anything.
     ANY OF THEM        a hit on the hull (v.lastHit): toward the face it struck, at once; a mate hurt aboard (his
                        condition), by the man's empathy; riding rough, the way ahead and his footing more; a look of his
                        own (his watch, the sky, his weapon, the ground going by), as a pilot has his.

   Each look is a direction in a level frame turned to the hull's heading [az to the right of the nose, el up], or a point
   in the battle: the head and the eyes keep the gaze on it while the hull pitches and rolls under him, as a man's neck and
   inner ear do; the ride (aboard.ts) still sways his head about it. Past his neck's reach a seated man turns his shoulders
   (up to CL.twist) and a standing one his body. The battle steps it ten times a second ('crew.look') and keeps it on his
   crew record (c.look); the page only reads it (lookAt). Its choices are drawn from the man's name and his count of looks,
   never from the battle's dice, and nothing the battle reads is written: the crews look, they do not yet see by it (the
   vehicle's eye stays ai-vehicles.js's). S.crewLookModel.on is the switch. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim, PL = root.CinderPilotLook;
  if (!CS || !CS.Simulation || !PL) return;
  const S = CS.Simulation, P = S.prototype, K = PL.K, DEG = Math.PI / 180, PI = Math.PI;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const lerp = (a        , b        , t        ) => a + (b - a) * t;
  const wrap = (a        ) => Math.atan2(Math.sin(a), Math.cos(a));

  const CL      = S.crewLookModel = {
    on: true, every: 0.1,
    /* how far past his neck a seated man turns his shoulders to look round (rad), and a standing man's body is free to turn
       (EST) */
    twist: 45 * DEG,
    /* the way ahead's weight by station, and the share of it a rough ride adds (EST) */
    ahead: { Driver: 3.2, Commander: 1.0, Gunner: 0.45, Loader: 0.35, passenger: 0.45, rough: 0.8 },
    /* how long a hit on the hull and a fresh contact hold everyone's first look (s since it) */
    hitFor: 2.5, cueFor: 3,
    /* a rider's own looks, one of which is his (as a pilot has his) */
    pets: [
      { what: 'his watch', why: 'the time', in: true, dir: [-20 * DEG, -55 * DEG] },
      { what: 'the sky', why: 'aircraft', in: false, dir: [0, 30 * DEG] },
      { what: 'his weapon', why: 'that it is right', in: true, hands: true, dir: [5 * DEG, -50 * DEG] },
      { what: 'the ground going by', why: 'the country', in: false, dir: [70 * DEG, -20 * DEG] },
    ],
    stats: { men: 0, looks: 0 },
  };

  /* ---- who rides, and where ---------------------------------------------------------------------------------------- */
  const SITE      = {}, OUT        = [], BY = new Map          ();
  const live = (c     ) => c && !c.dismounted && !c.climb && c.condition !== 'Dead' && c.condition !== 'Unconscious';
  /* the level frame of a hull: its heading's, from its datum */
  function frameOf(v     ) {
    const a = v.angle || 0, c = Math.cos(a), s = Math.sin(a);
    return { o: [v.x, v.y, 0], F: [c, s, 0], R: [-s, c, 0], U: [0, 0, 1] };
  }
  /* his eye in the hull's axes and in the battle: over his hips by his head's height sat or stood */
  /* (Vision points 7.99) his eye in the hull's axes, over his hips by his head's height sat or stood: the one eye of a man
     aboard, which vision.ts looks out of for a man at a hatch, a ring, an open seat or the glass of a cab */
  CL.eyeIn = function (sim     , v     , c     , me     , L          )          {
    sim.aboardSite(v, c, me || null, SITE);
    const stand = SITE.how === 'stand', up = stand ? 0.62 : 0.7;
    L[0] = SITE.x; L[1] = SITE.y; L[2] = SITE.z + up;
    return stand;
  };
  function eyeOf(sim     , v     , c     , me     )                                                             {
    const L = [0, 0, 0], stand = CL.eyeIn(sim, v, c, me, L);
    const p = sim.chassisPoint ? sim.chassisPoint(v, L[0], L[1], L[2]) : null;
    const g = sim.heightAt ? sim.heightAt(v.x, v.y) || 0 : 0;
    const W = p ? [p.x, p.y, p.z] : (() => { const F = frameOf(v); return [v.x + F.F[0] * L[0] + F.R[0] * L[1], v.y + F.F[1] * L[0] + F.R[1] * L[1], g + L[2]]; })();
    return { L, W, face: SITE.face || 0, stand };
  }
  const roleOf = (c     ) => c.passenger ? 'passenger' : c.station || 'passenger';

  /* ---- what his station asks of his eyes ------------------------------------------------------------------------- */
  function demands(sim     , v     , c     , me     , E     , St     , Y     )        {
    const L        = [], role = roleOf(c), cls = sim.vehicleClass ? sim.vehicleClass(v) : {}, t = sim.time;
    const add = (d     ) => { if (!d.key) d.key = d.what; L.push(d); return d; };
    const rough = !!(c.ride && c.ride.rough), face = E.face, open = !!(cls.armor && cls.armor.top === 0);
    /* the way ahead, into a turn as far as two seconds of it */
    const into = clamp((St.turnRate || 0) * 2, -55 * DEG, 55 * DEG);
    const wA = ((CL.ahead       )[role] ?? CL.ahead.passenger) * (rough ? 1 + CL.ahead.rough : 1);
    add({ key: 'ahead', what: Math.abs(into) > 12 * DEG ? 'into the turn' : 'the way ahead', why: 'where it is going', w: wA, dir: [into, (role === 'Driver' ? -4 : -3) * DEG], kind: 'out' });
    /* the arc his vehicle watches, as a bearing from its nose */
    const W = v.watch && t < (v.watch.until || 0) ? v.watch : null, arc = W ? wrap(W.a - (v.angle || 0)) : 0, sweep = W ? Math.max(.2, W.sweep || .38) : .5;
    if (role === 'Driver') {
      if (cls.wheeled) for (const s of [-1, 1]) add({ what: s < 0 ? 'the left mirror' : 'the right mirror', why: 'behind him', w: .22 + .3 * Y.w.out / 2, dir: [s * 38 * DEG, -6 * DEG], kind: 'in' });
      add({ what: 'his gauges', why: 'speed, heat, fuel', w: .2 + .25 * Y.w.in / 2, in: true, dir: [0, -32 * DEG], kind: 'in' });
    } else if (role === 'Commander') {
      /* the lookout: across the arc his vehicle watches and round the rest of it, more for a careful man */
      const w = Y.w.out;
      add({ what: 'the arc it watches', why: W && W.cue ? 'a contact there' : 'where the enemy may be', w: w * 1.4, dir: [arc, -2 * DEG], kind: 'out' });
      for (const s of [-1, 1]) add({ what: s < 0 ? 'the left of the arc' : 'the right of the arc', why: 'the lookout', w: w * .7, dir: [wrap(arc + s * (sweep + 25 * DEG)), -2 * DEG], kind: 'out' });
      for (const s of [-1, 1]) add({ what: s < 0 ? 'out to the left' : 'out to the right', why: 'the lookout', w: w * .5, dir: [s * 95 * DEG, -3 * DEG], kind: 'out' });
      if (open || (me && me.how === 'stand')) add({ what: 'behind', why: 'the lookout', w: w * .35, dir: [PI, -2 * DEG], kind: 'out' });
    } else if (role === 'Gunner' || role === 'Loader') {
      const m = (v.mounts || []).find((q     ) => q.station === role && q.kind !== 'coax');
      const lay = m && m.bearing != null ? wrap(m.bearing - (v.angle || 0)) : role === 'Gunner' ? wrap((v.turretAngle ?? v.angle ?? 0) - (v.angle || 0)) : null;
      if (lay != null) add({ key: 'gun', what: 'along his gun', why: 'what it is laid on', w: role === 'Gunner' ? 2.2 : 1.2, dir: [lay, -2 * DEG], kind: 'out' });
      if (role === 'Gunner' && lay != null) for (const s of [-1, 1]) add({ what: s < 0 ? 'left of his gun' : 'right of his gun', why: 'his sector', w: .45 * Y.w.out, dir: [wrap(lay + s * 35 * DEG), -2 * DEG], kind: 'out' });
      if (role === 'Loader') { add({ what: 'the left rear', why: 'his quarter', w: .8 * Y.w.out, dir: [-135 * DEG, -3 * DEG], kind: 'out' }); add({ what: 'out to the left', why: 'his quarter', w: .6 * Y.w.out, dir: [-90 * DEG, -3 * DEG], kind: 'out' }); }
      /* his gun's target */
      const tg = m && m.target && m.target.alive !== false ? m.target : null;
      if (tg) add({ key: 'target', what: 'his target', why: 'what he is firing at', w: 4.5, at: { x: tg.x, y: tg.y, z: (sim.heightAt ? sim.heightAt(tg.x, tg.y) || 0 : 0) + 1.2 }, kind: 'target' });
    } else {
      /* a passenger */
      const side = c.side || ((c.seat || 0) % 2 ? 1 : -1);
      if (open || (me && me.kind === 'seat')) {
        add({ what: 'out over his side', why: 'the lookout', w: 1.2 * Y.w.out, dir: [side * 90 * DEG, -4 * DEG], kind: 'out' });
        add({ what: 'ahead on his side', why: 'what is coming', w: .7 * Y.w.out, dir: [side * 50 * DEG, -3 * DEG], kind: 'out' });
        add({ what: 'back on his side', why: 'what is behind', w: .5 * Y.w.out, dir: [side * 135 * DEG, -3 * DEG], kind: 'out' });
      } else {
        /* on a bench under a tilt, facing in */
        add({ what: 'the men across', why: 'his section', w: .5 + .7 * Y.w.mate / 1.5, dir: [face, -6 * DEG], kind: 'out' });
        add({ what: 'out of the back', why: 'the road behind', w: .9, dir: [PI, -6 * DEG], kind: 'out' });
        add({ what: 'the floor', why: 'his footing, his kit', w: .3 + (rough ? .6 : 0), in: true, dir: [face, -50 * DEG], kind: 'in' });
        for (const s of [-1, 1]) add({ what: s < 0 ? 'the man on his left' : 'the man on his right', why: 'his mate', w: .25 + .3 * Y.w.mate / 1.5, dir: [wrap(face + s * 65 * DEG), -12 * DEG], kind: 'out' });
      }
      if (open) add({ what: 'the sky', why: 'aircraft', w: .12 + .2 * Y.w.out / 2, dir: [side * 40 * DEG, 30 * DEG], kind: 'out' });
    }
    /* a contact his crew reported: first for the men who watch for them, wanted by everyone else */
    if (W && W.cue && St.cueAt != null && t - St.cueAt < CL.cueFor) {
      const firstFor = role === 'Commander' || role === 'Gunner';
      add({ key: 'contact', what: 'the contact', why: W.why || 'reported', w: firstFor ? 0 : 2.5, first: firstFor, dir: [arc, -2 * DEG], kind: 'threat' });
    }
    /* his hands at his rifle (hands.js's act 'check'): his eyes on it, before anything */
    const u = c.unitId != null && sim.unitById ? sim.unitById(c.unitId) : null, act = u && u.hands;
    if (act && act.act === 'check') add({ key: 'rifle', what: 'his rifle', why: 'checking it', w: 0, first: true, in: true, dir: [face, -55 * DEG], kind: 'in' });
    /* a hit on the hull: toward the face it struck, at once */
    const H = v.lastHit;
    if (H && H.time != null && t - H.time < CL.hitFor && t >= H.time) {
      const f = String(H.face || ''), az = /rear/.test(f) ? PI : /front/.test(f) ? 0 : /side|left|right/.test(f) ? (/left/.test(f) ? -PI / 2 : /right/.test(f) ? PI / 2 : (arc >= 0 ? PI / 2 : -PI / 2)) : arc;
      add({ key: 'hit', what: 'where the hit came from', why: 'the hull was hit', w: 0, first: true, dir: [az, 0], kind: 'threat' });
    }
    /* a mate hurt aboard */
    for (const o of v.crew || []) {
      if (o === c || o.dismounted || !(o.condition === 'Wounded' || o.condition === 'Unconscious' || (o.injury || 0) > .25)) continue;
      const Eo = eyeOf(sim, v, o, BY.get(o));
      add({ key: 'mate:' + (o.id ?? o.station), what: 'his hurt mate', why: (o.name || 'a mate') + ' is hit', w: .3 + .9 * Y.w.men / 1.7, at: { x: Eo.W[0], y: Eo.W[1], z: Eo.W[2] - .3 }, kind: 'out' });
      break;
    }
    /* a hit on the hull takes his eyes off his rifle */
    const hitD = L.find((d) => d.key === 'hit'), rifleD = L.find((d) => d.key === 'rifle');
    if (hitD && rifleD) rifleD.first = false;
    /* his own look */
    /* (his weapon only for a man who has it in his hands: a passenger; a crewman's is stowed) */
    const pets = CL.pets.filter((q     ) => role === 'passenger' || !q.hands), pet = pets[Math.floor(hashKey(Y.key, 9) * pets.length)];
    add({ what: pet.what, why: pet.why, w: Y.w.pet, in: pet.in, dir: [wrap(face + pet.dir[0]), pet.dir[1]], kind: pet.in ? 'in' : 'out' });
    return L;
  }
  function hashKey(s        , n        ) {
    let h = 2166136261; const k = s + ':' + n;
    for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }

  /* ---- the look, a step ----------------------------------------------------------------------------------------------- */
  const minJerk = PL.minJerk;
  function dirOf(Fr     , eyeW          , d     )           {
    if (d.dir) return d.dir;
    const dx = d.at.x - eyeW[0], dy = d.at.y - eyeW[1], dz = (d.at.z || 0) - eyeW[2];
    const x = dx * Fr.F[0] + dy * Fr.F[1], y = dx * Fr.R[0] + dy * Fr.R[1];
    return [Math.atan2(y, x), Math.atan2(dz, Math.hypot(x, y))];
  }
  /* his head and shoulders (or body) where the gaze is: the eyes take the first of it, the neck the rest within its reach,
     the shoulders (sat) or the body (stood) what the neck cannot */
  function headFor(gaz        , gel        , face        , stand         , Y     )           {
    const rel = wrap(gaz - face), eyes = clamp(rel, -Y.eyes, Y.eyes);
    let hz = rel - eyes, tw = 0;
    const reach = Y.reach;
    if (Math.abs(hz) > reach) { tw = stand ? hz - Math.sign(hz) * reach : clamp(hz - Math.sign(hz) * reach, -CL.twist, CL.twist); hz -= tw; }
    /* (sat, what is behind him past his shoulders and his neck he does not see: his head stops at its reach) */
    hz = clamp(hz, -reach, reach);
    const hel = clamp(gel - clamp(gel, -K.eyes.pitch, K.eyes.pitch) + Y.carriage.pitch, -K.neck.down, K.neck.up);
    return [hz, hel, tw];
  }
  function stateOf(c     ) {
    return c.look || (c.look = { n: 0, fix: null, until: -1, head: null, shift: null, t: null, hdg: null, turnRate: 0, cue: false, cueAt: null, gaze: null });
  }
  function headAt(St     , t        )           {
    const Sh = St.shift;
    if (!Sh) return St.head ? St.head.slice() : [0, -5 * DEG, 0];
    const k = Number.isFinite(Sh.T) ? minJerk((t - Sh.t0) / Sh.T) : 0;
    return [Sh.from[0] + wrap(Sh.to[0] - Sh.from[0]) * k, lerp(Sh.from[1], Sh.to[1], k), lerp(Sh.from[2], Sh.to[2], k)];
  }
  function update(sim     , v     , c     , me     ) {
    const t = sim.time, St = stateOf(c), Fr = frameOf(v);
    const hdg = v.angle || 0;
    if (St.t != null && t > St.t) { const dt = t - St.t; St.turnRate = lerp(St.turnRate, wrap(hdg - St.hdg) / dt, clamp(dt / .6, 0, 1)); }
    if (St.t == null || t < St.t - 1) { St.fix = null; St.until = -1; St.head = null; St.shift = null; }
    St.hdg = hdg; St.t = t;
    /* a contact reported since he was last asked */
    const cue = !!(v.watch && v.watch.cue && t < (v.watch.until || 0));
    if (cue && !St.cue) St.cueAt = t;
    St.cue = cue;
    const Y = PL.styleFor(sim, c, String(v.id) + ':' + (c.station || c.seat), .6, v.team);
    const E = eyeOf(sim, v, c, me), L = demands(sim, v, c, me, E, St, Y), first = L.find((d) => d.first);
    const stale = !St.fix || t >= St.until || !L.some((d) => d.key === St.fix.key);
    if (first && (!St.fix || St.fix.key !== first.key) || stale) { const q = PL.pick(null, St, L, t, Y, Fr, E.W); St.fix = q.d; St.until = q.until; St.n++; CL.stats.looks++; }
    else { const cur = L.find((d) => d.key === St.fix.key); if (cur) St.fix = cur; }
    const [gaz, gel] = dirOf(Fr, E.W, St.fix);
    const to = headFor(gaz, gel, E.face, E.stand, Y), now = headAt(St, t);
    if (!St.shift || Math.hypot(wrap(to[0] + to[2] - St.shift.to[0] - St.shift.to[2]), to[1] - St.shift.to[1]) > K.pursue) {
      const amp = Math.hypot(wrap(to[0] + to[2] - now[0] - now[2]), to[1] - now[1]) / DEG;
      St.shift = { from: now, to, t0: t, T: (K.turn.t0 + K.turn.perDeg * amp) / Y.speed };
    } else if (t >= St.shift.t0 + St.shift.T) St.shift.to = to;
    St.head = headAt(St, t);
    St.gaze = [gaz, gel];
  }
  P.stepCrewLook = function (         ) {
    let men = 0;
    for (const v of this.vehicles || []) {
      if (!v || v.editorRemoved || v.destroyed || !(v.crew && v.crew.length) || !this.aboardSite) continue;
      const L = this.crewOutside ? this.crewOutside(v, OUT) : OUT;
      BY.clear(); for (const m of L) BY.set(m.c, m);
      for (const c of v.crew) {
        if (!live(c)) { if (c.look) { c.look.fix = null; c.look.gaze = null; } continue; }
        update(this, v, c, BY.get(c) || null); men++;
      }
    }
    CL.stats.men = men;
  };
  /* The look of man c aboard v at the time t (the page's, between the battle's steps), read and never written:
     {what, why, az, el (his gaze from the hull's nose, level), head: [az from his seat's facing, el], twist (his shoulders,
     or his body stood, from his seat's facing), at}. Null when he has no look (out of it, or none taken yet). */
  CL.lookAt = function (v     , c     , t        )      {
    const St = c && c.look;
    if (!St || !St.fix || !St.gaze) return null;
    const h = headAt(St, t);
    return { what: St.fix.what, why: St.fix.why, az: St.gaze[0], el: St.gaze[1], head: [h[0], h[1]], twist: h[2], at: St.fix.at || null, n: St.n };
  };
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'crew.look', reads: ['vehicles.pose', 'vehicles.crew', 'vehicles.watch'], writes: ['vehicles.crew.look'],
    phase: 'end', every: CL.every, after: ['aboard'],
    when: (sim     ) => CL.on && !!(sim.vehicles && sim.vehicles.length),
    run(sim     ) { sim.stepCrewLook(); },
  });
})(typeof window !== 'undefined' ? window : globalThis);
