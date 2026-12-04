/* GENERATED from src/mains-beeps.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* mains-beeps.ts (On battery): what beeps in a building when its supply goes. The battle's power fails as a tree fails
   (power.ts: a house's own fuse, a transformer and everything on it, the feeder tripping at the substation, reclosing
   a second or two later and locking out after its third try on a fault that stays), and the buildings on it go dark. In a
   real town that is not silent: every UPS in an office goes onto its battery and says so, and every fire alarm panel
   signals the loss of its mains.

   WHAT THE BATTLE ALREADY HAD, used as it stands:
     the supply     each building on the network stands on its own service (power.ts: b.service, a node of the tree, live
                    or not as the tree is, a fire in the building taking its wiring)
     the beep       its one model of a beeper (beeps.ts: devices, patterns, sounders, heard by the battle's men by the
                    tone's own law and voiced by the page), and its rule for which buildings have a fire alarm system
                    (beeps.ts fireSystemOf: a public building's or a works' panel, a block of flats')
   WHAT IS ADDED: the UPS units in a building and its panel's mains fault, as sounders of the beep model, set going by its
   service's state.

   THE UPS        an uninterruptible supply under a desk or in a cabinet: an office's three, a school's, a bank's, a
                  station's two, a shop's till's one, a works' two, a warehouse's one, one house in six's (a home office)
                  (EST). On its battery it beeps four times every 30 seconds until the mains comes back (APC's alarm, the
                  common one); its battery lasts 10 to 40 minutes at a night's load (EST, each unit its own); its last 2
                  minutes it beeps without a pause (the maker's low-battery signal time); then it shuts down and is
                  silent. Back on the mains it is silent and recharges, flat to full in 8 hours (EST). A blink of the
                  mains (the feeder reclosing in a second or two on a fault that has cleared) gives its four beeps.
   THE PANEL      a fire alarm panel by the way in, on its standby battery (EN 54-4: 24 hours and more), signals the loss
                  of its mains as a fault: its buzzer, pulsed (EST: a second's period, half on), 60 s after the mains goes
                  (EST; the standard allows 30 minutes), until the mains comes back.
   Only in a building the battle began with on the mains: one dark from the start had its batteries run down long before.
   Gone with the building: ruined, or alight long enough to take its rooms (beeps.ts smoke.melt, 150 s).
   Quiet devices (EST 62 dB at a metre for a UPS's buzzer, 72 for a panel's): heard in the building and faintly in the
   street through its shell; they tell a hearer nothing of men and drown no voice.

   THE CONTRACT
     S.onBatteryModel                     the figures (OB below)
     sim.onBattery                        { byB: Map(building id -> {b, live, since, ups: [{key, s, run, left, state}],
                                            panel: {key, s, at, on}}), at }
     sim.onBatteryOf(b)                   the building's record (made when first wanted), or null off the network
   Deterministic: nothing is drawn from the battle's stream; each unit is its own by a hash of its key. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation || !SIM.Simulation.beepModel) return;
  const S = SIM.Simulation, P = S.prototype, BEEP = S.beepModel, M = BEEP.math;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  const OB      = S.onBatteryModel = {
    on: true,
    every: .25,
    /* UPS units by the building's use (EST); a house's chance of one */
    ups: { office: 3, bank: 2, school: 2, station: 2, hospital: 3, hotel: 1, shop: 1, store: 1, factory: 2, warehouse: 1, garage: 1, pub: 1, apartment: 1, flat: 1, block: 1 },
    house: 1 / 6,
    run: [600, 2400],         // s: a UPS on its battery at a night's load (EST)
    low: 120,                 // s: its low-battery signal before it shuts down (the maker's default)
    recharge: 8 * 3600,       // s: flat to full on the mains (EST)
    panel: 60,                // s: a fire panel's loss-of-mains fault after the mains goes (EST; EN 54-4 within 30 min)
    burn: 150,                // s alight before a building's sounders are gone (beeps.ts smoke.melt)
    stats: { onBattery: 0, low: 0, shutdowns: 0, panels: 0, blinks: 0 },
  };
  /* the devices: a UPS's buzzer on its board (a magnetic buzzer, beeps.ts's own) and a panel's fault buzzer (a small
     bender behind its fascia, as an alarm keypad's) */
  BEEP.devices.ups = { tr: 'magnetic', drive: 'square', f: 2400, L1: 62, tol: [.05, .04, 2], pat: 'upsBattery', out: 'air', era: 'modern', tells: null };
  BEEP.devices.panelFault = { tr: 'keypad', drive: 'square', f: 2700, L1: 72, tol: [.03, .02, 1], pat: 'panelFault', out: 'air', era: 'modern', tells: null };
  BEEP.patterns.upsBattery = { period: 30, segs: [[0, .15], [.3, .15], [.6, .15], [.9, .15]] };   // four beeps every 30 s (APC)
  BEEP.patterns.upsLow = { period: .5, segs: [[0, .25]] };                                      // its last 2 min, without a pause (EST)
  BEEP.patterns.panelFault = { period: 1, segs: [[0, .5]] };                                    // a panel's fault tone, pulsed (EST)

  const stateOf = (sim     ) => sim.onBattery || (sim.onBattery = { byB: new Map(), at: null });
  /* each unit its own: a share in [0, 1) by its key, mixed to the last bit (FNV-1a, then an avalanche): beeps.ts's hh gave two
     factories' first UPS the same battery to three figures, their keys a character apart */
  function share(key        , salt        )         {
    let h = (2166136261 ^ salt) >>> 0;
    for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15; h = Math.imul(h, 0x846ca68b); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  const useOf = (b     ) => String(b.kind || b.use || '');
  function upsCount(b     )         {
    const use = useOf(b);
    for (const k of Object.keys(OB.ups)) if (use.indexOf(k) >= 0) return OB.ups[k];
    return /house|cottage|villa|farm/.test(use) && share('ups:' + b.id, 409) < OB.house ? 1 : 0;
  }
  const supplyOf = (sim     , b     ) => { const Pw = sim.power, n = Pw && b.service != null ? Pw.nodes[b.service] : null; return n ? !!n.live && !n.dead : null; };
  /* where a thing stands in the building: a UPS under a desk in a room (by its key), the panel inside its way in */
  function roomPoint(sim     , b     , key        )      {
    const R = (b.rooms || []).filter((r     ) => r.kind !== 'stairs' && r.kind !== 'courtyard');
    const r = R.length ? R[Math.floor(share(key, 419) * R.length) % R.length] : null;
    const x = r ? r.x0 + (r.x1 - r.x0) * (.2 + .6 * share(key, 421)) : b.x, y = r ? r.y0 + (r.y1 - r.y0) * (.2 + .6 * share(key, 431)) : b.y;
    return { x, y, z: (sim.heightAt ? sim.heightAt(x, y) || 0 : 0) + .3 };
  }
  function doorPoint(sim     , b     )      {
    const d = (b.doors || []).find((q     ) => q.exterior);
    let x = b.x, y = b.y;
    if (d) { const k = .8 / (Math.hypot(b.x - d.x, b.y - d.y) || 1); x = d.x + (b.x - d.x) * k; y = d.y + (b.y - d.y) * k; }
    return { x, y, z: (sim.heightAt ? sim.heightAt(x, y) || 0 : 0) + 1.5 };
  }
  function place(s     , p     )       { s.x = p.x; s.y = p.y; s.z = p.z; s.indoor = true; }

  P.onBatteryOf = function (           b     )      {
    if (!b || b.service == null || !this.power) return null;
    const st = stateOf(this);
    let rec = st.byB.get(b.id);
    if (!rec) {
      const live = supplyOf(this, b);
      rec = { b, live, since: this.time, ups: []         , panel: null       , gone: false };
      if (M.fits(this, BEEP.devices.ups)) {
        const n = upsCount(b);
        for (let i = 0; i < n; i++) {
          const key = 'ups:b' + b.id + ':' + i, run = OB.run[0] + (OB.run[1] - OB.run[0]) * share(key, 433);
          /* dark from the battle's start: its battery ran down long ago */
          /* its place is found when it first sounds: the ground under a building is asked only then (a big map's far
             ground is made when it is first asked, and an air race's whole county was being made at its first step) */
          rec.ups.push({ key, run, left: live ? run : 0, state: live ? 'line' : 'off', at: rec.since, p: null });
        }
        if (M.fireSystemOf && M.fireSystemOf(b)) rec.panel = { key: 'panelfault:b' + b.id, at: Infinity, on: false, p: null };
      }
      st.byB.set(b.id, rec);
    }
    return rec;
  };

  /* ---- the system ---- */
  function burning(sim     , b     , dt        , rec     )          {
    if (b.ruined || b.roofless) return true;
    let hot = false;
    for (const f of sim.fires || []) if (f && f.object && f.object.building === b.id && (f.intensity || 0) > .4) { hot = true; break; }
    rec.alight = hot ? (rec.alight || 0) + dt : 0;
    return rec.alight >= OB.burn;
  }
  function step(sim     )       {
    const st = stateOf(sim), now = sim.time, dt = st.at == null ? 0 : clamp(now - st.at, 0, 2);
    st.at = now;
    for (const b of sim.buildings || []) {
      if (b.service == null) continue;
      const rec = sim.onBatteryOf(b);
      if (!rec || rec.gone) continue;
      if (burning(sim, b, dt, rec)) {
        rec.gone = true;
        for (const u of rec.ups) { if (u.s) { M.stop(u.s); u.s.dead = true; } u.state = 'off'; }
        if (rec.panel && rec.panel.s) { M.stop(rec.panel.s); rec.panel.s.dead = true; }
        continue;
      }
      const live = supplyOf(sim, b);
      if (live !== rec.live) {
        rec.live = live; rec.since = now;
        if (!live) {
          if (rec.ups.some((u     ) => u.left > 0)) OB.stats.onBattery++;
          if (rec.panel) rec.panel.at = now + OB.panel;
        } else {
          if (rec.panel) { rec.panel.at = Infinity; if (rec.panel.on) { rec.panel.on = false; M.stop(rec.panel.s); } }
        }
      }
      for (const u of rec.ups) {
        if (live) {
          if (u.state !== 'line') { if (u.state === 'battery' || u.state === 'low') { if (now - u.at < 3) OB.stats.blinks++; M.stop(u.s); } u.state = 'line'; }
          u.left = Math.min(u.run, u.left + dt * u.run / OB.recharge);
          continue;
        }
        if (u.state === 'off') continue;
        if (u.state === 'line') {
          if (!(u.left > 0)) { u.state = 'off'; continue; }
          u.state = 'battery'; u.at = now;
          if (!u.s) { u.p = u.p || roomPoint(sim, b, u.key); u.s = M.sounder(sim, u.key, 'ups', { t: 'b', id: b.id }); place(u.s, u.p); }
          u.s.pat = 'upsBattery'; M.stop(u.s); M.start(sim, u.s, now);
          continue;
        }
        u.left -= dt;
        if (u.state === 'battery' && u.left <= OB.low) { u.state = 'low'; OB.stats.low++; u.s.pat = 'upsLow'; M.stop(u.s); M.start(sim, u.s, now); }
        if (u.left <= 0) { u.left = 0; u.state = 'off'; M.stop(u.s); OB.stats.shutdowns++; }
      }
      const pn = rec.panel;
      if (pn && !live && !pn.on && now >= pn.at) {
        pn.on = true; OB.stats.panels++;
        if (!pn.s) { pn.p = pn.p || doorPoint(sim, b); pn.s = M.sounder(sim, pn.key, 'panelFault', { t: 'b', id: b.id }); place(pn.s, pn.p); }
        M.start(sim, pn.s, now);
      }
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'onBattery', reads: ['power', 'buildings', 'fires'], writes: ['beeps'], every: OB.every,
    when: (sim     ) => OB.on && BEEP.on && !!sim.power && !!sim.buildings,
    run(sim     ) { step(sim); },
  });
  S.onBatteryMath = { upsCount, supplyOf, roomPoint, doorPoint, step };
})(typeof globalThis !== 'undefined' ? globalThis : this);
