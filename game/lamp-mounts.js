/* GENERATED from src/lamp-mounts.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* lamp-mounts.ts (By their own light 7.422): THE LAMPS TURNED FROM A MOUNT, and the headlamps an army drives without.

   THE TRUCK'S SPOTLIGHT. A lamp the size of a saucepan clamped beside the gun on a truck's ring, so it looks where the gun looks:
   two hundred thousand candela, a man lit at three hundred metres as well as a street lamp lights him from ten. Its gunner has his
   own eyes and no goggles (crewmen.ts), so on a dark night he loses a man at forty metres that he saw at sixty. Then he brings
   the gun round to where the man was, lights it and swings it over the place. It costs him: whoever is out there sees the lamp
   from as far as the ground lets him, and is told where the truck is. So he does it for a man just lost and not otherwise, keeps
   it on whoever it finds, and puts it out when rounds come at it. One who knows his work looks in glances, and lights
   nothing at all with a rocket about. One in goggles sees further than that lamp is worth, until the night is black: then he
   has an infrared glass to clip over it.

   THE POLICE CAR'S. The same lamp on the driver's windscreen pillar, turned by a handle inside. Parked at a call at night, it is
   left on the place they have been called to: a policeman wants to be seen as well as to see, and whoever faces it cannot see who
   walks up behind it.

   THE HELICOPTER'S. Under its nose, for the last of the way down: a pilot judges his height and his drift by the ground, and on a
   dark night there is none to see. An army that flies on goggles has it behind an infrared glass, a field lit like day to
   its own men and black to everybody without; one that does not lights the place white, and out it goes when it is shot at. Over a
   man it is winching up at sea or on a hill, the big one: 1,600 watts of xenon, twenty million candela.

   HEADLAMPS. Civilians and policemen drive on theirs (traffic.ts). An army in a battle does not, and its lamps are still there: whoever
   the player drives or rides with puts them on at his word.

   THE CONTRACT
     S.lampMountModel        its switch and figures
     v.spotLamp              {on, a, e, t, why, ir}: a vehicle's spotlight, lit or not, and which way it looks (rad)
     v.lampSet               the player's word: {head, spot, a, e}, while he is in it
     sim.playerVehicleLamp(v, 'head' | 'spot') -> {ok, words};   sim.playerLampAim(v, yaw, pitch)
     LM.place(sim, v, o)     where a vehicle's spotlight is, in its hull's own axes (o.hx, hy, hz) and in the world
     LM.nose(T)              where an aircraft of type T has its own, in its frame
   Nothing here is random. */
(function (root     ) {
  'use strict';
  const S = root.CinderSim && root.CinderSim.Simulation, DM = root.CinderDMath, EY = root.CinderEyesight;
  if (!S || !DM || !S.beamModel || !S.beams) return;
  const P = S.prototype, BM = S.beamModel, TAU = Math.PI * 2;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const LM      = S.lampMountModel || (S.lampMountModel = {});
  if (LM.on == null) LM.on = true;
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('lampMountModel')) L.push('lampMountModel'); }
  Object.assign(LM, {
    look: 260,            // m within which a gunner lights where he lost a man
    keep: 12,             // s he goes on looking for him (EST; mounts.ts: his memory of him is 14)
    lap: 1.7,             // half discs a worked beam is moved on by, so that two places meet
    need: 1.2,            // times (0.45 + d / 150) s: what an eye needs of a lit man d metres off (weapons.ts perceive)
    learnt: [0.1, 1.1],   // the share of that a raw man holds it, and what learning adds (EST)
    glimpse: 0.3,         // how sure he is of a shape when it stops the lamp
    gone: [3, 1.8],       // m, and m a second since he was seen, he may be from there
    apart: 0.6,           // rad to either side that is ever worked round a place
    blink: 1.6,           // s dark between two looks, of a gunner who knows what a lamp brings (EST)
    duck: 0.3,            // the fire on him that puts it out
    turn: 1.6,            // rad/s a lamp on a pillar is turned by its handle
    near: 55, far: 320,   // m over the ground, and from its landing place, within which a landing lamp is lit
    winch: 70, lift: 18,  // m over the ground it is lit at in a hover, and going up
    hot: 12,              // s after a round near it a white one is kept out
    goggles: 0.45,        // the share of an army's men with goggles from which its aircrews all fly on them (EST)
    stats: { truck: 0, police: 0, air: 0 },
  });
  /* which vehicles have a spotlight, worked by whom, and where its glass is: on the ring (m from the gun's pivot: along the bore,
     to its right, up: outside the shield where there is one), or on the hull (m ahead, right, up) */
  const SPOT      = LM.spot = {
    guntruck: { by: 'Gunner', ring: true, at: [0.05, 0.3, 0.05] },
    utility: { by: 'Gunner', ring: true, at: [0.02, 0.34, 0.05] },
    patrolcar: { by: 'Driver', at: [1.12, -1.07, 1.18] },
  };
  const on = () => LM.on === true && BM.on === true;
  const ringOf = (v     )      => { for (const m of v.mounts || []) if (m.kind === 'pintle' && m.station === 'Gunner') return m; return null; };
  const ground = (sim     , x        , y        )         => (sim.heightAt ? sim.heightAt(x, y) : 0);
  const wrap = (a        ) => a - TAU * Math.round(a / TAU);
  const RG      = {};
  LM.place = function (sim     , v     , o     )      {
    const q = SPOT[v.vehicleClass]; if (!q) return null;
    let x = q.at[0], y = q.at[1], z = q.at[2]; o.rb = null;
    if (q.ring) {
      const m = ringOf(v); if (!m || !sim.mountGrips) return null;
      const g = sim.mountGrips(v, m, sim.time, RG); o.rb = g.rb; o.m = m;
      const s = x, r = y, u = z; x = g.px + s * g.ax + r * g.rx + u * g.ux; y = g.py + s * g.ay + r * g.ry + u * g.uy; z = g.pz + s * g.az + u * g.uz;
    }
    const c = DM.cos(v.angle || 0), n = DM.sin(v.angle || 0);
    o.hx = x; o.hy = y; o.hz = z; o.x = v.x + x * c - y * n; o.y = v.y + x * n + y * c; o.z = ground(sim, v.x, v.y) + z;
    return o;
  };
  /* the light at a place without this one's own lamps */
  function luxBut(sim     , v     , p     )         { const was = BM.skip; BM.skip = v; try { return sim.luxAt ? sim.luxAt(p) : 0; } finally { BM.skip = was; } }

  /* ---- working a beam over a place ---------------------------------------------------------------------------------------
     A beam shows a man only while he is in it, and an eye needs as long to make a man out there as by day at that distance:
     a second and a half at 110 m. A spotlight's disc is eight metres wide there, so one swung to and fro is over a man for a
     quarter of a second and shows nobody anything, which is what everyone does who is first given one. So it is worked: held,
     then moved on by a disc, as far to either side as who is looked for may have gone, and back over it again. How long it is
     held is what a man has learnt, and a raw one hurries. A shape half made out stops the lamp for anybody.
     w is where he is with it (off: rad from the middle; lit: false while he moves it in the dark); caught, the way to a shape
     he half sees, or null; dark, the seconds he keeps it out between two looks. */
  S.workBeam = function (w     , time        , key        , d        , wide        , skill        , caught               , dark = 0)      {
    const step = S.beams.LAMPS[key].disc * LM.lap, hold = LM.need * (0.45 + d / 150) * clamp(LM.learnt[0] + LM.learnt[1] * skill, 0.1, 1.1);
    if (w.off == null || !(time - w.seen < 3) || time < w.seen) { w.off = 0; w.way = 1; w.at = time; }   // taken up afresh
    w.seen = time; w.hold = hold;
    if (caught != null) { w.off = caught; w.at = Math.min(w.at, time); if (time - w.at > hold) w.at = time; }
    else if (time - w.at >= hold) {
      w.at = time + dark; w.off += w.way * step;
      if (Math.abs(w.off) > wide) { w.way = w.off > 0 ? -1 : 1; w.off = clamp(w.off, -wide, wide); }
    }
    w.lit = time >= w.at;
    return w;
  };
  /* how far to either side of where he was somebody may be, d metres off and seen `ago` seconds since (rad) */
  S.workWide = (d        , ago        )         => Math.min(LM.apart, DM.atan2(LM.gone[0] + LM.gone[1] * Math.max(0, ago), Math.max(3, d)));
  /* the way from the middle of what is worked (a, from x, y) to somebody he half sees near his light, or null; sure(id) goes over a store */
  S.halfSeen = function (sim     , store     , x        , y        , a        , wide        )                {
    let best = LM.glimpse, at                = null;
    const ask = (c        , id     ) => {
      if (!(c >= best)) return;
      const t = (sim.entity && (sim.entity(id) || sim.entity(+id))) || (sim.rcById && sim.rcById(id)) || null; if (!t || t.alive === false || t.x == null) return;
      const r = wrap(DM.atan2(t.y - y, t.x - x) - a); if (Math.abs(r) < wide) { best = c; at = r; }
    };
    if (!store) return null;
    if (typeof store.forEach === 'function') store.forEach(ask); else for (const id in store) ask(store[id], id);
    return at;
  };

  /* ---- the gunner's ----------------------------------------------------------------------------------------------------- */
  const AIM = { x: 0, y: 0 }, W      = { on: false, x: 0, y: 0, why: '', ir: false };
  function gunner(sim     , v     , L     )      {
    W.on = false; W.why = null;
    const m = ringOf(v), c = m && sim.stationCrew ? sim.stationCrew(v, 'Gunner') : null;
    if (!c || !sim.crewAble || !sim.crewAble(c) || sim.time < (m.downUntil || 0) || (m.suppression || 0) > LM.duck) return W;
    const CM = S.crewMenModel, u = CM && CM.soldierOf ? CM.soldierOf(sim, c) : null;
    const nv = W.ir = !!(u && sim.gogglesOn && sim.gogglesOn(u));
    const wise = u && sim.skill ? sim.skill(u, 'fieldcraft') : 0.5;
    let at      = null, d = 0, found = false;
    if (m.seen && m.seen.length) {
      /* somebody seen: only if it is the lamp that shows him */
      if (!L.on) return W;
      let bd = Infinity; for (const id of m.seen) { const t = sim.entity ? sim.entity(id) : null; if (!t || t.alive === false || t.x == null) continue; const e = Math.hypot(t.x - v.x, t.y - v.y); if (e < bd) { bd = e; at = t; } }
      d = bd; found = true;
    } else { const M = m.memory; if (M && sim.time - M.time < LM.keep && M.x != null) { at = M; d = Math.hypot(M.x - v.x, M.y - v.y); } }
    if (!at || d > LM.look || d < 6) return W;
    /* how far he would see a man there without it, asked four times a second */
    const age = sim.time - L.askT;
    if (!(age >= 0 && age < 0.25)) {
      L.askT = sim.time; const E = sim.showLux(at, luxBut(sim, v, at)); L.bare = nv ? EY.tubeReach(E, u.tubeKind) : EY.reach(E);
      /* (and not at all, if he knows of a rocket about and has the sense to think of it) */
      L.shy = wise > 0.45 && L.bare < d && !!(sim.launchersKnown && sim.launchersKnown(v).length);
    }
    if (L.shy || !(L.bare < d)) return W;
    W.on = true; W.x = at.x; W.y = at.y; W.why = found ? 'Holding his light on him' : 'Looking for him with the spotlight';
    if (!found) {
      /* worked over where the man may have got to since; one who knows what a lamp brings lights a place, looks, and moves it on in the dark */
      const a = DM.atan2(at.y - v.y, at.x - v.x), wide = S.workWide(d, sim.time - at.time), k = L.work || (L.work = {});
      const w = S.workBeam(k, sim.time, 'spot', d, wide, wise, S.halfSeen(sim, m.spotted, v.x, v.y, a, wide + 0.05), wise > 0.6 ? LM.blink : 0);
      W.x = v.x + DM.cos(a + w.off) * d; W.y = v.y + DM.sin(a + w.off) * d; W.on = w.lit;
    }
    return W;
  }

  /* through an infrared glass: nothing to a bare eye */
  const IR = { ir: true, rgb: [1, 1, 1], sp: 0 };
  const HERE      = {};
  function vehicle(sim     , v     , dt        , dark         )       {
    const q = SPOT[v.vehicleClass]; if (!q) return;
    const L = v.spotLamp || (v.spotLamp = { on: false, a: v.angle || 0, e: -0.05, t: -9, why: null, ir: false }), set = v.lampSet && v.lampSet.spot ? v.lampSet : null;
    let x = 0, y = 0, want = false, z = 1, why                = null, free = false;
    if (v.hp > 0 && v.alive !== false && !v.editorRemoved) {
      if (set) { want = true; L.ir = false; free = set.a != null; const a = set.a ?? L.a; x = v.x + DM.cos(a) * 60; y = v.y + DM.sin(a) * 60; why = 'The spotlight, at the player\'s word'; }
      else if (dark && q.ring) { const w = gunner(sim, v, L); want = w.on; x = w.x; y = w.y; why = w.why; if (want) L.ir = w.ir; if (!want && w.why && L.on) L.t = sim.time; }
      else if (dark && v.police && typeof v.police === 'object' && v.police.parked && v.police.scene && !v.police.dark) {
        const s = v.police.scene; if (Math.hypot(s.x - v.x, s.y - v.y) > 4) { want = true; x = s.x; y = s.y; why = 'Its spotlight on the place'; }
      }
    }
    if (!want) { if (L.on) { L.on = false; L.t = sim.time; } L.why = null; if (L.on !== true && !q.ring) return; }
    else if (q.ring) { const m = ringOf(v); if (m && !(m.seen && m.seen.length) && sim.layMount) { AIM.x = x; AIM.y = y; sim.layMount(v, m, AIM, dt); } }
    const o = LM.place(sim, v, HERE); if (!o) { L.on = false; return; }
    if (q.ring) L.a = (v.angle || 0) + (o.rb || 0);
    else if (want) { const d = wrap(DM.atan2(y - o.y, x - o.x) - L.a); L.a += clamp(d, -LM.turn * dt, LM.turn * dt); }
    if (want) {
      if (free) L.e = set .e || 0; else { const d = Math.max(3, Math.hypot(x - o.x, y - o.y)); L.e = clamp(DM.atan2(ground(sim, x, y) + z - o.z, d), -0.9, 0.7); }
      if (!L.on) { L.on = true; L.t = sim.time; LM.stats[q.ring ? 'truck' : 'police']++; }
      L.why = why;
    }
  }

  /* ---- the helicopter's --------------------------------------------------------------------------------------------------- */
  /* under the nose, behind its cockpit's front (its frame: ahead, right, up), its glass as far below the skin as the lamp hangs */
  const NOSE = new Map               ();
  LM.nose = function (T     )                  {
    let n = NOSE.get(T); if (n) return n;
    const c = (T.parts || []).find((p     ) => p.name === 'cockpit'); if (!c) return null;
    n = LM.noseAt && LM.noseAt[T.label] || [c.x[0] + (c.x[1] - c.x[0]) * 0.42, 0, c.z[0] - 0.2]; NOSE.set(T, n ); return n ;
  };
  const flies = (sim     , h     )          => { if (h.type.nvg) return true; const F = S.factions && sim.factionKey ? S.factions[sim.factionKey(h.team)] : null, K = F && (F.kit || F); return !!(K && K.nvg >= LM.goggles); };
  function air(sim     , h     , lamp     , dark         )       {
    const T = h.type;
    if (!dark || !T || T.role !== 'transport' || h.state === 'DOWN' || h.state === 'GONE' || h.state === 'FALLING') return;
    const alt = h.h || 0, c = DM.cos(h.angle), s = DM.sin(h.angle); let x = 0, y = 0, key = 'land';
    if (h.state === 'APPROACH' && h.lz && alt < LM.near && Math.hypot(h.lz.x - h.x, h.lz.y - h.y) < LM.far) { x = h.lz.x; y = h.lz.y; if (Math.hypot(x - h.x, y - h.y) < 9) { x = h.x + c * 9; y = h.y + s * 9; } }
    else if (h.state === 'HOVER' && alt < LM.winch) {
      const t = h.hover && h.hover.track != null && sim.unitById ? sim.unitById(h.hover.track) : null; if (t && t.x != null) { x = t.x; y = t.y; } else { x = h.x + c * 5; y = h.y + s * 5; }
      if (h.hoist && h.hoist.phase !== 'DONE') key = 'heli';
    } else if (h.state === 'LIFTING' && alt < LM.lift) { x = h.x + c * 22; y = h.y + s * 22; }
    else return;
    const ir = flies(sim, h); if (!ir && sim.time - (h.shotAt ?? -99) < LM.hot) return;
    const n = LM.nose(T); if (!n || !sim.rotorToWorld) return;
    const p = sim.rotorToWorld(h, n), d = Math.max(0.5, Math.hypot(x - p.x, y - p.y));
    LM.stats.air++;
    lamp('h' + h.id, h, key, p.x, p.y, p.z, DM.atan2(y - p.y, x - p.x), clamp(DM.atan2(ground(sim, x, y) - p.z, d), -1.45, -0.06), 1, ir ? IR : undefined);
  }

  BM.sources.push((sim     , lamp     ) => {
    if (!on()) return;
    for (const v of sim.vehicles || []) {
      const L = v.spotLamp; if (!L || !L.on || !(v.hp > 0)) continue;
      const o = LM.place(sim, v, HERE); if (o) lamp('s' + v.id, v, 'spot', o.x, o.y, o.z, L.a, L.e, 1, L.ir ? IR : undefined);
    }
    if (sim.rotors && sim.rotors.length) { const dark = !!(sim.isDark && sim.isDark()); for (const h of sim.rotors) air(sim, h, lamp, dark); }
  });
  function step(sim     , dt        )       {
    const dark = !!(sim.isDark && sim.isDark());
    for (const v of sim.vehicles || []) if (dark || v.lampSet || v.spotLamp && v.spotLamp.on) vehicle(sim, v, dt || 0, dark);
  }

  /* ---- the player's word ---------------------------------------------------------------------------------------------------- */
  P.playerVehicleLamp = function (           v     , which        )      {
    if (!on() || !v || !(v.hp > 0)) return { ok: false, words: 'No lamps here' };
    const q = v.lampSet || (v.lampSet = { head: !!v.lamps, spot: !!(v.spotLamp && v.spotLamp.on), a: null, e: 0 });
    if (which === 'spot') {
      if (!SPOT[v.vehicleClass]) return { ok: false, words: 'No spotlight on this one' };
      q.spot = !q.spot; return { ok: true, words: q.spot ? 'The spotlight: on, where he looks' : 'The spotlight: out' };
    }
    q.head = !q.head; return { ok: true, words: q.head ? 'Headlamps on' : 'Headlamps out' };
  };
  P.playerLampAim = function (v     , yaw        , pitch        )       { const q = v && v.lampSet; if (q && q.spot) { q.a = yaw; q.e = clamp(pitch, -0.9, 0.7); } };

  if (root.CinderEngine) root.CinderEngine.system({ name: 'mounted lamps', reads: ['units', 'vehicles', 'light'], writes: ['vehicles'], phase: 'end', after: ['vehicle lamps'], before: ['beams'], when: (sim     ) => on() && !!(sim.vehicles && sim.vehicles.length), run: step });
  root.CinderLampMounts = LM;
  if (typeof module !== 'undefined' && module.exports) module.exports = LM;
})(typeof globalThis !== 'undefined' ? globalThis : this);
