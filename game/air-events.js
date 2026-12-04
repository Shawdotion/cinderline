/* GENERATED from src/air-events.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* air-events.ts (The proving air 7.197, piece 1): gusts put into the battle's one air.

   The battle's air is one field for everything in it (air.ts wind: near the ground sward.js's wind and its gusts, aloft
   the sky's mean and turbulence, and downwash.ts the air its own machines stir). Until now nothing could be put into it
   at a place and a moment: a gust was only ever the wind's own turbulence, everywhere and nowhere in particular. Here a
   gust is a thing in that air, with a place, a size, a strength and a moment, carried with the air round it. Whatever
   reads the air there meets it (each part of an aeroplane where that part is, a rotor, a man, the grass, a parachute, a
   round, the smoke and the dust) and is moved only by what the gust does to it: a wing meets it as it meets the wind.

     A FRONT   the discrete gust of the airworthiness codes (CS-23.341, CS-25.341): a sheet of air moving at
                  u = U/2 (1 - cos(pi s / H)),  0 <= s <= 2H
               s metres into it along the way through it (n), H the gradient distance (for a light aircraft's design
               gust CS-23.341 takes 12.5 mean chords: 18.6 m for a 172), its velocity along d (up for the codes' vertical
               gust, across for a lateral one). It stands in the air and moves with it (frozen, as Taylor had turbulence):
               an aircraft meets it at its own airspeed. `width` gives it sides: round the line it is put on, out to
               width metres, the last `edge` of them tapering to nothing as (1 + cos) / 2; without, it runs on for ever.
     A PUFF    a ball of moving air (or a box: an area of it), its velocity U along d at its middle falling to nothing
               at its edge as (1 + cos(pi r / R)) / 2 (a box at full strength inside and tapering over its last `edge`
               metres on each axis), carried with the wind or at a velocity of its own, coming up over `rise` seconds,
               held `hold`, dying away over `fall`.
   Neither keeps the air from gathering or thinning (a real gust is part of an eddy that does): the codes' gust is a
   sheet, and so is this one (EST: the share of an eddy that turns back round is left out).

   sim.airEvents holds each one and its moment; sim.airGust(spec) puts one in and returns it (the sandbox's hand, a
   storm's, or any system's). The air at a point is the sum of every event holding it now: near the ground through the
   battle's windAt (what men, the grass and a man's parachute read, and air.ts below the hand-over), aloft through
   air.ts, the smoke and dust through the field's flows (smoke.ts airOf). With none put, the air is as it was, to the bit.
   S.airEventModel.on is the switch. Nothing here draws the battle's dice. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype, DM = root.CinderDMath;
  if (!DM) return;
  const AE      = Sim.airEventModel || (Sim.airEventModel = {});
  if (AE.on === undefined) AE.on = true;
  {
    const L = Sim.livingSwitches || (Sim.livingSwitches = []);
    if (!L.includes('airEventModel')) L.push('airEventModel');
  }
  const PI = Math.PI;
                                     

                      
                                                              
                                                                                                                                
                                                                                                                                     
                                                                                                                        
                                                         
                                                                                                                    
                                                                                     
                                                                      
                  
   

  const unit = (v          )     => { const l = Math.hypot(v[0], v[1], v[2]); return l > 1e-12 ? [v[0] / l, v[1] / l, v[2] / l] : [0, 0, 1]; };
  const groundAt = (sim     , x        , y        )         => (sim && sim.heightAt ? sim.heightAt(x, y) : 0) || 0;

  /* Put a gust into the battle's air. spec: kind ('front' | 'puff'), x, y, z (or agl: height over the ground there), U
     (m/s), dir [x, y, z] (the way it blows: up is [0, 0, 1]); a front: way [x, y, z] (the way through it: the way an
     aircraft flying into it goes), H (gradient distance, m), width, edge (m; none: without sides); a puff: R (m) or box
     [a, b, c] half sizes with edge; rise, hold, fall (s); carry [vx, vy, vz] (m/s; none: the wind's where it is put);
     t0 (battle s; none: now). */
  P.airGust = function (           spec     )           {
    const sim = this, t = sim.time || 0, L = sim.airEvents || (sim.airEvents = []);
    const z = spec.z != null ? spec.z : groundAt(sim, spec.x, spec.y) + (spec.agl != null ? spec.agl : 0);
    let carry     = spec.carry ? [spec.carry[0] || 0, spec.carry[1] || 0, spec.carry[2] || 0] : [0, 0, 0];
    if (!spec.carry) {
      /* (carried by the air round it: the mean wind where it is put, without any event's own) */
      const AIR = root.CinderAir;
      if (AIR && AIR.windMean && sim.wind && (sim.wind.x || sim.wind.y)) {
        const keep = sim.airEvents; sim.airEvents = null;
        try { const w = AIR.windMean(sim, spec.x, spec.y, z, t); carry = [w.x || 0, w.y || 0, 0]; } finally { sim.airEvents = keep; }
      }
    }
    const kind = spec.kind === 'front' ? 'front' : 'puff';
    const ev           = {
      id: (sim._airEventN = (sim._airEventN || 0) + 1), kind, shape: spec.box ? 'box' : 'ball',
      x: spec.x, y: spec.y, z, U: spec.U || 0, d: unit(spec.dir || [0, 0, 1]), carry,
      t0: spec.t0 != null ? spec.t0 : t, rise: Math.max(0, spec.rise || 0), hold: spec.hold != null ? Math.max(0, spec.hold) : (kind === 'front' ? Infinity : 1), fall: Math.max(0, spec.fall || 0),
      n: unit(spec.way || [1, 0, 0]), H: Math.max(0.5, spec.H || 15), width: Math.max(0, spec.width || 0), edge: Math.max(0, spec.edge != null ? spec.edge : (spec.width || 0) / 4),
      R: Math.max(0.5, spec.R || 10), half: spec.box ? [Math.max(0.5, spec.box[0]), Math.max(0.5, spec.box[1]), Math.max(0.5, spec.box[2])] : [0, 0, 0],
      until: Infinity, note: spec.note,
    };
    if (ev.shape === 'box') ev.edge = Math.max(0, spec.edge != null ? spec.edge : Math.min(ev.half[0], ev.half[1], ev.half[2]) / 2);
    /* gone when its moment has passed: a puff after it has died away, a front when told (spec.life) or never */
    ev.until = spec.life != null ? ev.t0 + spec.life : ev.t0 + ev.rise + ev.hold + ev.fall;
    L.push(ev);
    return ev;
  };
  P.airGustClear = function (         )       { if (this.airEvents) this.airEvents.length = 0; };

  /* how strong it is at battle time t, 0 to 1: rising, held, dying away (each as (1 - cos) / 2) */
  function envOf(ev          , t        )         {
    const a = t - ev.t0;
    if (!(a >= 0)) return 0;
    if (a < ev.rise) return (1 - DM.cos(PI * a / ev.rise)) / 2;
    const b = a - ev.rise;
    if (b <= ev.hold) return 1;
    const c = b - ev.hold;
    return c < ev.fall ? (1 + DM.cos(PI * c / ev.fall)) / 2 : 0;
  }
  /* full strength out to `full`, then down to nothing over `edge` as (1 + cos) / 2 */
  function taper(r        , full        , edge        )         {
    if (r <= full) return 1;
    if (!(edge > 0) || r >= full + edge) return 0;
    return (1 + DM.cos(PI * (r - full) / edge)) / 2;
  }
  /* The share of its strongest speed an event has at a point (x, y, z over the datum) at battle time t: 0 to 1. */
  function shareAt(ev          , x        , y        , z        , t        )         {
    const e = envOf(ev, t);
    if (!(e > 0)) return 0;
    const dt = t - ev.t0, px = ev.x + ev.carry[0] * dt, py = ev.y + ev.carry[1] * dt, pz = ev.z + ev.carry[2] * dt;
    const qx = x - px, qy = y - py, qz = z - pz;
    if (ev.kind === 'front') {
      const s = qx * ev.n[0] + qy * ev.n[1] + qz * ev.n[2];
      if (!(s >= 0 && s <= 2 * ev.H)) return 0;
      let f = (1 - DM.cos(PI * s / ev.H)) / 2;
      if (ev.width > 0) {
        const lx = qx - s * ev.n[0], ly = qy - s * ev.n[1], lz = qz - s * ev.n[2];
        f *= taper(Math.sqrt(lx * lx + ly * ly + lz * lz), Math.max(0, ev.width - ev.edge), Math.min(ev.edge, ev.width));
      }
      return f * e;
    }
    if (ev.shape === 'box') {
      const h = ev.half, E = ev.edge;
      const f = taper(Math.abs(qx), Math.max(0, h[0] - E), Math.min(E, h[0])) * taper(Math.abs(qy), Math.max(0, h[1] - E), Math.min(E, h[1])) * taper(Math.abs(qz), Math.max(0, h[2] - E), Math.min(E, h[2]));
      return f * e;
    }
    const r2 = qx * qx + qy * qy + qz * qz, R = ev.R;
    if (r2 >= R * R) return 0;
    return (1 + DM.cos(PI * Math.sqrt(r2) / R)) / 2 * e;
  }
  /* Every event's air at (x, y, z over the datum) at time t, k times it, added to out ({x, y, z}). */
  function addAt(sim     , x        , y        , z        , t        , out     , k        )          {
    const L = sim && sim.airEvents;
    if (AE.on !== true || !L || !L.length || !(k > 0)) return false;
    let any = false;
    for (let i = 0; i < L.length; i++) {
      const ev = L[i], f = shareAt(ev, x, y, z, t);
      if (!(f > 0)) continue;
      const u = ev.U * f * k;
      out.x = (out.x || 0) + u * ev.d[0]; out.y = (out.y || 0) + u * ev.d[1]; out.z = (out.z || 0) + u * ev.d[2];
      any = true;
    }
    return any;
  }
  /* Only the events' air at a point (m/s), for whoever asks (the sandbox's readouts, the checks). */
  P.airGustAt = function (           x        , y        , z        , t         )                                      {
    const o = { x: 0, y: 0, z: 0 };
    addAt(this, x, y, z, t == null ? this.time || 0 : t, o, 1);
    return o;
  };

  /* The battle's air near the ground (sward.js, with the wash in it, downwash.ts), with the events in it: what a man, the
     grass and a parachute read, and air.ts below its hand-over (z is the height over the ground there). */
  const baseWind = P.windAt;
  if (baseWind) {
    P.windAt = function (           x        , y        , z        , t         ) {
      const w = baseWind.call(this, x, y, z, t);
      if (AE.on === true && this.airEvents && this.airEvents.length) addAt(this, x, y, (z || 0) + groundAt(this, x, y), t == null ? this.time || 0 : t, w, 1);
      return w;
    };
  }

  /* ---- for the smoke field: what the events blow along the ground, in each of its layers -------------------------------- */

  const MID = [0.4, 1.5, 5], TOP = 8;
  const EO = { x: 0, y: 0, z: 0 };
  /* the events the field's layers (0 to 8 m over the ground) can meet now: their discs, and whether one has no sides */
  function reachOf(sim     , ev          , t        )                                             {
    if (!(envOf(ev, t) > 0)) return null;
    const dt = t - ev.t0, px = ev.x + ev.carry[0] * dt, py = ev.y + ev.carry[1] * dt, pz = ev.z + ev.carry[2] * dt;
    const g = groundAt(sim, px, py);
    if (ev.kind === 'front') {
      const far = 1e6;
      /* (a front without sides reaches everything; one with sides reaches round its line out to its width) */
      if (!(ev.width > 0)) return { x: px, y: py, r: far };
      return { x: px + ev.n[0] * ev.H, y: py + ev.n[1] * ev.H, r: ev.width + 2 * ev.H };
    }
    if (ev.shape === 'box') {
      if (pz - ev.half[2] > g + TOP || pz + ev.half[2] < g) return null;
      return { x: px, y: py, r: Math.hypot(ev.half[0], ev.half[1]) };
    }
    if (pz - ev.R > g + TOP || pz + ev.R < g) return null;
    return { x: px, y: py, r: ev.R };
  }
  /* Added to the field's air (smoke.ts airOf, after the wash's): the events' discs, and their velocity along the ground in
     each layer at each cell's middle; never kept from one step to the next (they move and come and go). */
  function airFlows(sim     , air     )       {
    const L = sim.airEvents;
    if (AE.on !== true || !L || !L.length) return;
    const t = sim.time || 0, discs                                             = [];
    for (const ev of L) { const d = reachOf(sim, ev, t); if (d) discs.push(d); }
    if (!discs.length) return;
    air.flows = (air.flows || []).concat(discs);
    air.flowKey = undefined;
    const prevTile = air.flowTile, prevPoint = air.flow;
    const layerAt = (x        , y        , g        , Lr        , k        , o          ) => {
      EO.x = 0; EO.y = 0; EO.z = 0;
      addAt(sim, x, y, g + MID[Lr], t, EO, 1);
      o[k] += EO.x; o[k + 1] += EO.y;
    };
    air.flow = (x        , y        , Lr        , out          ) => {
      if (prevPoint) prevPoint(x, y, Lr, out); else { out[0] = 0; out[1] = 0; }
      layerAt(x, y, groundAt(sim, x, y), Lr, 0, out);
    };
    air.flowTile = (x0        , y0        , n        , a              )         => {
      if (prevTile) prevTile(x0, y0, n, a); else a.fill(0, 0, 3 * n * n * 2);
      const FL = n * n * 2, o = [0, 0];
      let most = 0;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const x = x0 + i + 0.5, y = y0 + j + 0.5, g = groundAt(sim, x, y), c2 = (j * n + i) * 2;
        for (let Lr = 0; Lr < 3; Lr++) {
          o[0] = a[Lr * FL + c2]; o[1] = a[Lr * FL + c2 + 1];
          layerAt(x, y, g, Lr, 0, o);
          a[Lr * FL + c2] = o[0]; a[Lr * FL + c2 + 1] = o[1];
          const q = Math.abs(o[0]) + Math.abs(o[1]);
          if (q > most) most = q;
        }
      }
      return most;
    };
  }

  /* ---- on the step: an event whose moment has passed is gone -------------------------------------------------------------- */

  const E = root.CinderEngine;
  if (E) {
    E.system({
      name: 'air.events',
      reads: ['air.events'], writes: ['air.events'],
      phase: 'end',
      when: (sim     ) => !!sim.airEvents && sim.airEvents.length > 0,
      run(sim     ) {
        const L = sim.airEvents, t = sim.time || 0;
        for (let i = L.length - 1; i >= 0; i--) if (t > L[i].until) L.splice(i, 1);
      },
    });
  }

  root.CinderAirEvents = { model: AE, addAt, shareAt, envOf, airFlows };
  if (typeof module !== 'undefined') module.exports = root.CinderAirEvents;
})(typeof globalThis !== 'undefined' ? globalThis : this);
