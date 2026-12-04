/* GENERATED from src/airbase-tower.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The cab 7.25 — the control tower from the inside.

   The airbase (src/airbase.ts, 7.23) stood a control tower beside the apron and put its controllers in the cab; the
   cab was an empty glazed room and nobody but they could go up. This file is what the battle needs for the tower to
   be a place a man can walk into and read:

     THE CAB'S PLAN     where its console, its positions, the stair's head and every screen are (S.airbaseModel.cab):
                        the drawing (places-fx.js towerCab) and the screens (src/tower-cab.ts) both read it, so
                        nothing is placed twice.
     WHAT THE SCREENS SHOW
                        sim.airbaseTowerData(): the field's own state, gathered once for all of them. A screen is a
                        drawing of this and of nothing else: the radar's blips are the battle's aircraft where they
                        are, the strips are the day's sorties, the wind is the wind. Each aircraft's last few places
                        are kept (a radar's trail) by a system of the engine, every two seconds.
     THE STAIR          a man taken by the hand (you, src/you.ts; or a controller) climbs it: thirteen and a half
                        metres at a stair's pace, the time it takes the staff (places.js PLACE.stair). Up there he is
                        on the cab's floor (u.routine.z, which the drawing and the first-person eye both read) and
                        kept on it: the floor has edges.

   Nothing here decides anything about an aircraft: the tower's rules are airbase.ts's. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation;
  if (!S || !S.airbaseModel) return;
  const P = S.prototype, AB = S.airbaseModel;
  const DEG = Math.PI / 180, SOUTH = Math.PI / 2;
  const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));

  /* ==== THE CAB'S PLAN ============================================================================================== */

  /* d = (dx east, dy south, dz up) from the cab's centre on its floor. A screen: its centre, its width and height (m),
     the way its face looks (the battle's angles) and how far it leans back from upright (negative: forward, down at
     the men, as a display hung from the roof beams does). The console is one desk along the north glass, low enough
     that nothing on it stands above the sill: a controller's first instrument is the window. Sizes EST from tower
     consoles of the kind (a 21 inch display is about 0.47 by 0.30 m). */
  const C0 = AB.tower.cab;
  const SCREEN = { w: .5, h: .32, tilt: 55 * DEG };
  const desk = (id        , where        , dx        ) => ({ id, where, dx, dy: -3.05, dz: .86, w: SCREEN.w, h: SCREEN.h, yaw: SOUTH, tilt: SCREEN.tilt, room: 'cab' });
  AB.cab = {
    x: C0.x, y: C0.y, z: C0.z, s: C0.s, h: C0.h,
    desk: { x0: -3.1, x1: 3.1, y0: -3.42, y1: -2.57, top: .74, back: .88 },
    positions: [{ pos: 'local', dx: -1.6, label: 'LOCAL' }, { pos: 'ground', dx: 0, label: 'GROUND' }, { pos: 'assistant', dx: 1.6, label: 'ASSISTANT' }],
    stand: -1.9,                                             /* dy a man stands at, at his position */
    stool: -1.4,                                             /* dy of the stool behind him (places-fx.js cabStool) */
    hatch: { dx: .9, dy: .9, w: 1.2, d: 1.6 },               /* the stair's head, over the shaft */
    /* where a man may stand on the cab's floor: clear of the console, the glass and the walls of the room below it */
    floor: { x0: -2.7, x1: 2.7, y0: -2.4, y1: 3.1 },
    screens: [
      desk('radar', 'local', -1.89), desk('runway', 'local', -1.31),
      desk('surface', 'ground', -.29), desk('strips', 'ground', .29),
      desk('programme', 'assistant', 1.31), desk('field', 'assistant', 1.89),
      { id: 'clock', where: 'overhead', dx: -1.2, dy: -2.6, dz: 2.55, w: .8, h: .36, yaw: SOUTH, tilt: -20 * DEG, room: 'cab' },
      { id: 'status', where: 'overhead', dx: 1.2, dy: -2.6, dz: 2.55, w: .8, h: .36, yaw: SOUTH, tilt: -20 * DEG, room: 'cab' },
    ],
    /* the approach room's four, on its two consoles (the battle's props, at the tower's north wall on the ground
       floor): world places, z above the ground */
    below: [
      { id: 'approach', where: 'approach 1', x: AB.tower.x0 + 2.0, y: AB.tower.y0 + 1.1, z: 1.05, w: .56, h: .56, yaw: SOUTH, tilt: 20 * DEG, room: 'approach' },
      { id: 'tracks', where: 'approach 1', x: AB.tower.x0 + 2.9, y: AB.tower.y0 + 1.1, z: 1.0, w: .5, h: .32, yaw: SOUTH, tilt: 20 * DEG, room: 'approach' },
      { id: 'par', where: 'approach 2', x: AB.tower.x0 + 5.5, y: AB.tower.y0 + 1.1, z: 1.05, w: .56, h: .56, yaw: SOUTH, tilt: 20 * DEG, room: 'approach' },
      { id: 'met', where: 'approach 2', x: AB.tower.x0 + 6.4, y: AB.tower.y0 + 1.1, z: 1.0, w: .5, h: .32, yaw: SOUTH, tilt: 20 * DEG, room: 'approach' },
    ],
    /* the foot of the stair, in the stair room on the ground floor */
    foot: { x: C0.x, y: AB.tower.y1 - 2.2 },
  };
  /* Every screen with its place in the world: x, y on the map and z above the ground under the tower. */
  AB.cabScreens = function ()        {
    const K = AB.cab;
    return K.screens.map((s     ) => ({ ...s, x: K.x + s.dx, y: K.y + s.dy, z: K.z + s.dz })).concat(K.below.map((s     ) => ({ ...s })));
  };

  /* ==== WHAT THE SCREENS SHOW ======================================================================================= */

  const TRAIL = { every: 2, keep: 8 };
  /* A radar remembers where a target was on its last few sweeps: each aircraft's place is kept every two seconds. */
  P.airbaseTrailStep = function (         ) {
    const AIR = this.airbase; if (!AIR) return;
    for (const p of AIR.craft) {
      const B = p.base; if (!B) continue;
      const inWorld = B.kind === 'jet' ? this.aircraft.includes(p) : p.state !== 'GONE' && p.state !== 'WAITING';
      if (!inWorld) { B.trail = null; continue; }
      const T = B.trail || (B.trail = []);
      T.push([p.x, p.y]); if (T.length > TRAIL.keep) T.shift();
    }
  };
  const vehicleKind = (v     ) => v.vehicleClass === 'tender' ? 'tender' : v.vehicleClass === 'tug' ? 'tug' : v.vehicleClass === 'bowser' ? 'bowser' : 'lorry';
  P.airbaseTowerData = function (         ) {
    const AIR = this.airbase, FLT = root.CinderFlight; if (!AIR || !this.place) return null;
    const PL = this.place, F = PL.field, R = AB.runway, rep = this.airbaseReport(), dir = AIR.runway.dir, AIRM = AB.air;
    const w = this.wind || { x: 0, y: 0 }, KT = 1.944;
    const gnd = (x        , y        ) => this.heightAt ? this.heightAt(clamp(x, 0, this.map.w), clamp(y, 0, this.map.h)) : 0;
    /* (On the scope, S3) the code an aircraft's pilot has declared on (7700, 7600: radar.ts emergencyOf, the one answer
       the transponder and the strips both read), whether or not his transponder can still say it */
    const RD = root.CinderRadar, sq = (p     )                => RD && RD.emergencyOf ? RD.emergencyOf(this, p) : null;
    const tracks        = [];
    for (const p of AIR.craft) {
      const B = p.base, jet = B.kind === 'jet';
      if (jet ? B.phase === 'away' || !p.fm && B.phase !== 'cold' && B.phase !== 'turn' : p.state === 'GONE' || p.state === 'WAITING') continue;
      const onGround = jet ? !p.fm || !!p.fm.gnd : !((p.h || 0) > .5);
      const agl = jet ? (onGround ? 0 : Math.max(0, p.z - FLT.GEAR[p.model].h - gnd(p.x, p.y))) : Math.max(0, p.h || 0);
      tracks.push({
        id: p.id, callsign: p.callsign, kind: B.kind, model: p.model || p.kind, flight: B.flight, x: p.x, y: p.y, agl, speed: Math.abs(p.speed || 0), heading: p.angle || 0,
        phase: B.phase, gnd: onGround, req: B.req || null, clr: B.clr || null, fault: B.fault || null,
        emergency: !!(AIR.crash && AIR.crash.p === p && AIR.crash.kind !== 'practice') || !!sq(p), sq: sq(p), practice: !!B.practice, hook: !!p.hook, towed: p.towedBy != null,
        way: B.way && ['taxiout', 'taxiin', 'lineup'].includes(B.phase) ? B.way.pts.slice(B.way.seg + 1).map((q     ) => ({ x: q.x, y: q.y })) : null,
        trail: B.trail ? B.trail.map((q          ) => [q[0], q[1]]) : [],
      });
    }
    const vehicles        = [];
    for (const v of this.vehicles || []) {
      if (v.editorRemoved || v.departed || !v.placeHeld) continue;
      vehicles.push({ id: v.id, kind: vehicleKind(v), x: v.x, y: v.y, heading: v.angle || 0, moving: (v.speedNow || 0) > .3, manned: v.wheel != null });
    }
    /* the day's sorties, each with the aircraft of its flight */
    const byFlight      = {};
    for (const p of AIR.craft) (byFlight[p.base.flight] = byFlight[p.base.flight] || []).push(p);
    const strips = AIR.sorties.map((s     ) => {
      /* the aircraft that are flying it (a flight re-tasked flies under another sortie's name: the attack pair's
         close support is sortie A1 flown by flight F3); before anybody is told off for it, the flight it is written for */
      /* (S3: the code an aircraft of the strip is squawking goes on the strip, whichever of its aircraft it is: the
         aircraft a strip names, M, and not only those still told off for it, since a sortie's jets coming home are
         no longer its; but only on the strip of the sortie being flown, not on the flight's other strips of the day) */
      const mine = AIR.craft.filter((p     ) => p.base.sortie === s.id), M = mine.length ? mine : byFlight[s.flight] || [];
      const live = mine.length > 0 || s.state === 'out' || s.state === 'back';
      return {
        id: s.id, flight: s.flight, callsigns: M.map((p     ) => p.callsign), model: M[0] ? M[0].model || M[0].kind : '', kind: M[0] ? M[0].base.kind : 'jet',
        at: s.at, dur: s.dur, state: s.state, what: s.what, outAt: s.outAt ?? null, homeAt: s.homeAt ?? null,
        phases: mine.map((p     ) => ({ callsign: p.callsign, phase: p.base.phase, stand: p.base.standK, pad: p.base.padK, node: p.base.node || null, clr: p.base.clr || null })),
        emergency: mine.some((p     ) => AIR.crash && AIR.crash.p === p && AIR.crash.kind !== 'practice') || live && M.some((p     ) => !!sq(p)), sq: live ? M.map(sq).find((c     ) => !!c) || null : null, drill: !!s.drill, casevac: !!s.casevac, scramble: !!s.scramble,
      };
    });
    const now = this.time, log = (this.radioLog || []).filter((m     ) => m.net === AIRM.net).slice(-10)
      .map((m     ) => ({ t: Math.max(0, now - (m.time ?? now)), from: m.fromCall || m.from && m.from.callsign || '', to: m.toCall || '', text: m.text || '' }));
    /* Who is at each position of the cab, what he is at, and whether it is his voice on the air. The tower is one
       station on the net: while a call of its own is going out (airbase.ts talkStep: the field's `onAir` runs until
       the words are said, and the net's log has who began them), the voice is the ground controller's if the call is
       about the taxiways and the stands and he is at his position, and the local controller's otherwise: the runway,
       the air, and everything said to all stations. */
    const said = log.length ? log[log.length - 1] : null;
    const speaking = !!AIR.onAir && now < AIR.onAir.until && !!said && said.from === AIR.tower.name;
    const at = (pos        ) => (PL.people || []).find((x     ) => x.state === 'there' && x.station && x.station.kind === 'towerpos' && x.station.pos === pos);
    const ofGround = !!said && /\bTAXI\b|\bSTAND\b|HOLDING POINT/.test(said.text) && !/RUNWAY .* (CLEARED|LINE UP|IS CLOSED|IS OPEN)/.test(said.text);
    const voice = speaking ? (ofGround && at('ground') ? 'ground' : at('local') ? 'local' : at('ground') ? 'ground' : null) : null;
    /* What each has in hand, by what the position is for. The local controller has the runway and the air: whoever
       holds the runway, else the first on the approach, else one just off the ground. The ground controller has the
       pavement: one asking to taxi or for her stand, else one taxiing. The assistant has the paper: the sortie whose
       crews are walking out or starting. (All three men's eyes go to the same aircraft, the one making the noise:
       airbase.ts looksStep; that says where a man is looking, not what is his.) */
    const phaseOf = (p     ) => p.base.phase, jets = AIR.jets || [];
    const first = (list       , phases          ) => { for (const ph of phases) { const p = list.find((x     ) => phaseOf(x) === ph); if (p) return p; } return null; };
    const inHand      = {
      local: (AIR.runway.on[0] || first(jets, ['rollout', 'stuck', 'final', 'goaround', 'lineup', 'roll', 'inbound', 'climb']) || first(AIR.helos || [], ['lifting', 'padin'])),
      ground: jets.find((p     ) => (p.base.req === 'taxi' || p.base.req === 'stand') && p.fm && p.fm.gnd) || first(jets, ['taxiout', 'taxiin', 'towed', 'hold', 'waittaxi']) || first(AIR.helos || [], ['waitlift']),
    };
    const forming = AIR.sorties.find((s     ) => s.state === 'forming');
    const positions = AB.cab.positions.map((K     ) => {
      const q = at(K.pos), p = inHand[K.pos];
      const working                = !q ? null : K.pos === 'assistant' ? (forming ? forming.flight + ' ' + String(forming.what || '').toUpperCase() : null) : p ? p.callsign : null;
      return { pos: K.pos, label: K.label, name: q ? q.name : null, manned: !!q, doing: q && q.want ? q.want.doing || '' : '', working, talking: voice === K.pos };
    });
    const met        = [];
    for (let h = 0; h < 24; h++) { const day = Math.floor(PL.clock / 24) * 24, v = this.placeWindAt ? this.placeWindAt(day + h) : null; if (v) { const sp = Math.hypot(v.x, v.y); let from = Math.atan2(-v.x, v.y) / DEG; from = (Math.round(from / 10) * 10 % 360 + 360) % 360; met.push({ h, from: from || 360, kt: Math.round(sp * KT) }); } }
    return {
      time: this.time, clock: this.placeClockText(), hour: this.placeHour(), dark: !!(this.isDark && this.isDark()), weather: this.weather || 'CLEAR',
      tower: { name: AIR.tower.name, manned: !!AIR.tower.manned, hands: !!AIR.tower.hands },
      runway: { name: dir > 0 ? '09' : '27', other: dir > 0 ? '27' : '09', dir, x0: R.x0, x1: R.x1, y: R.y, w: R.w, thr: { x: dir > 0 ? R.x0 : R.x1, y: R.y },
        held: AIR.runway.on.map((p     ) => p.callsign), closed: AIR.runway.closed || null, closedFor: AIR.runway.closed ? this.time - AIR.runway.closedAt : 0,
        lit: !!(AIR.lit && AIR.lit.runway), wet: !!(FLT.WET && FLT.WET[this.weather]) },
      wind: { from: rep.wind.from, kt: rep.wind.kt, head: Math.round(-(w.x || 0) * dir * KT), cross: Math.round(-(w.y || 0) * dir * KT) },
      approach: { slope: AIRM.slope, aim: AIRM.aim, decide: AIRM.decide, spawn: AIRM.spawn },
      field: {
        taxiway: { y: AB.taxiway.y, w: AB.taxiway.w }, links: AB.links.map(([id, x]       ) => ({ id, x })), hold: AB.hold, padSize: AB.padSize,
        apron: { x0: AB.apron.x0, y0: AB.apron.y0, x1: AB.apron.x1, y1: AB.apron.y1, standY: AB.apron.standY, backY: AB.apron.backY },
        stands: F.stands.map((s     ) => ({ k: s.k, x: s.x, y: s.y, user: s.user || null })), pads: F.pads.map((s     ) => ({ i: s.i, x: s.x, y: s.y })),
        tower: { x: AB.cab.x, y: AB.cab.y }, road: { y: AB.road.y, x0: AB.road.x0, x1: AB.road.x1 },
        cables: (AIR.cables || []).map((g     ) => ({ id: g.id, x: g.x, y: g.y, half: g.half, state: g.state, out: g.out || 0, hook: g.hook ? { x: g.hook.x, y: g.hook.y } : null, pull: g.F || 0 })),
      },
      tracks, vehicles, strips, radio: log, positions,
      /* (The umbrella U1) what the field's radars see (src/radar.ts): the surveillance radar's plots and tracks, which
         the tower's repeater, the approach radar and the track list draw, and the precision approach radar's, which its
         own screen draws; and the field's height, which a transponder's pressure height is read against. `tracks`
         above stays the field's own record of its aircraft (the strips, the surface display); no radar screen reads it. */
      radar: this.radarPicture && this.radar ? { asr: this.radarPicture('asr'), par: this.radarPicture('par'), field: gnd((R.x0 + R.x1) / 2, R.y) } : null,
      crash: rep.crash, tug: rep.tug, practice: rep.practice, standby: rep.standby,
      stock: { fuel: AIR.stock.fuel, fuelMost: AB.fuel.kg * AB.fuel.tanks.length, airmun: AIR.stock.airmun },
      bowsers: (AIR.bowsers || []).map((b     ) => ({ id: b.v.id, state: b.state, load: b.load, job: b.job ? b.job.callsign : null })),
      doing: { drill: rep.drill, casevac: rep.casevac, run: rep.run },
      lit: { runway: !!(AIR.lit && AIR.lit.runway), apron: !!(AIR.lit && AIR.lit.apron) },
      stats: { departures: AIR.stats.departures, arrivals: AIR.stats.arrivals, goArounds: AIR.stats.goArounds, holds: AIR.stats.holds, lifts: AIR.stats.lifts, padLandings: AIR.stats.padLandings,
        emergencies: AIR.stats.emergencies || 0, closedFor: AIR.stats.closedFor || 0 },
      met,
    };
  };

  /* ==== THE STAIR, FOR A MAN TAKEN BY THE HAND ====================================================================== */

  /* The staff climb it by its time (places.js: a man at the stair's foot is at his station when the climb's time is
     done). A man the player has taken is moved up it: from the foot to the stair's head over the same time, his floor
     rising under him; and down it the same. `use` is the hands' own key at the foot or at the head. */
  const STAIR = { reach: 2.2, reachUp: 1.6 };
  const stairPace = () => (S.placeModel && S.placeModel.stair) || .55;
  const headOf = () => ({ x: AB.cab.x + AB.cab.hatch.dx, y: AB.cab.y + AB.cab.hatch.dy });
  /* What the stair would do for him here: 'up' at its foot, 'down' at its head, or nothing. */
  P.towerStairAt = function (           u     )                {
    if (!this.airbase || !u || !u.routine || u.stair) return null;
    const up = (u.routine.z || 0) > 1, F = AB.cab.foot, Hd = headOf();
    if (!up && Math.hypot(u.x - F.x, u.y - F.y) < STAIR.reach) return 'up';
    if (up && Math.hypot(u.x - Hd.x, u.y - Hd.y) < STAIR.reachUp) return 'down';
    return null;
  };
  P.towerStairUse = function (           u     )                {
    const way = this.towerStairAt(u); if (!way) return null;
    const F = AB.cab.foot, Hd = headOf(), Z = AB.cab.z;
    u.stair = way === 'up' ? { a: { x: F.x, y: F.y }, b: Hd, z0: 0, z1: Z, t0: this.time, dur: Z / stairPace() } : { a: Hd, b: { x: F.x, y: F.y }, z0: Z, z1: 0, t0: this.time, dur: Z / stairPace() };
    u.path = [];
    return way;
  };
  /* Every step: a man on the stair is carried along it; a man on the cab's floor is kept on it. Only for a man the
     player has (the staff are stood at their stations by places.js). */
  P.towerStairStep = function (         ) {
    if (!this.airbase || !this.place) return;
    const K = AB.cab;
    for (const u of this.units || []) {
      if (!u || !u.routine || !(u.possessed || this.place.you === u.id)) continue;
      const St = u.stair;
      if (St) {
        const k = clamp((this.time - St.t0) / St.dur, 0, 1);
        u.x = St.a.x + (St.b.x - St.a.x) * k; u.y = St.a.y + (St.b.y - St.a.y) * k; u.routine.z = St.z0 + (St.z1 - St.z0) * k;
        u.path = []; u.vx = 0; u.vy = 0;
        if (k >= 1) { u.stair = null; u.routine.z = St.z1; if (St.z1 > 0) { u.x = K.x + K.hatch.dx; u.y = K.y + K.hatch.dy - K.hatch.d / 2 - .45; } }
        continue;
      }
      if ((u.routine.z || 0) > 1) {
        /* the cab's floor: inside the glass and the console, and not down the stair's well except by the stair */
        u.x = clamp(u.x, K.x + K.floor.x0, K.x + K.floor.x1); u.y = clamp(u.y, K.y + K.floor.y0, K.y + K.floor.y1);
        /* the well has a rail on three sides and a drop on the fourth: he is put back at whichever edge of it he is
           nearest (the stair is taken by the hands' key from beside it, never by walking into the hole) */
        { const Hh = K.hatch, m = .3, x0 = K.x + Hh.dx - Hh.w / 2 - m, x1 = K.x + Hh.dx + Hh.w / 2 + m, y0 = K.y + Hh.dy - Hh.d / 2 - m, y1 = K.y + Hh.dy + Hh.d / 2 + m;
          if (u.x > x0 && u.x < x1 && u.y > y0 && u.y < y1) {
            const d = [u.x - x0, x1 - u.x, u.y - y0, y1 - u.y], k = d.indexOf(Math.min(d[0], d[1], d[2], d[3]));
            if (k === 0) u.x = x0; else if (k === 1) u.x = x1; else if (k === 2) u.y = y0; else u.y = y1;
          } }
        /* and round the three stools, which stand where their men pushed them back */
        for (const Q of K.positions) { const sx = K.x + Q.dx, sy = K.y + K.stool, dd = Math.hypot(u.x - sx, u.y - sy), r = .55; if (dd < r && dd > 1e-6) { u.x = sx + (u.x - sx) / dd * r; u.y = sy + (u.y - sy) / dd * r; } }
        u.routine.z = K.z;
      }
    }
  };
  /* How far up the stair he is, 0 to 1, for the page (the stair is a dark shaft: the view is dimmed while he climbs). */
  P.towerStairProgress = function (           u     )                {
    return u && u.stair ? clamp((this.time - u.stair.t0) / u.stair.dur, 0, 1) : null;
  };

  if (root.CinderEngine) {
    root.CinderEngine.system({
      name: 'airbase.scope', reads: ['aircraft', 'rotors', 'place'], writes: [], phase: 'end', every: TRAIL.every, after: ['airbase.fly'],
      when: (sim     ) => !!sim.airbase,
      run(sim     ) { sim.airbaseTrailStep(); },
    });
    root.CinderEngine.system({
      name: 'airbase.stair', reads: ['place', 'units'], writes: ['units'], phase: 'end', after: ['airbase.fly'],
      when: (sim     ) => !!sim.airbase,
      run(sim     ) { sim.towerStairStep(); },
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
