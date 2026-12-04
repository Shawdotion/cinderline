/* GENERATED from src/planes-radios.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The stack (7.156): an aeroplane's radios as sets of the battle's own radio (radio.ts), never a range of their own. Each
   nav/com's COM is radio.ts's airCom set (118 to 136.975 MHz AM, 10 W, a roof whip); it works while its master and
   avionics switches are on and the bus has the volts (planes-instruments.ts). Its pilot keys it for the calls a pilot
   makes at an airfield with no tower, on the frequency his COM 1 is tuned to (the audio panel's microphone): taxiing,
   departing, and on each leg of the circuit, as long as his words take to say (EST two and a half words a second). Every
   other aeroplane whose COM is tuned to that frequency and powered hears him if radio.ts's link between their two sets
   over the battle's ground, through the air, reads at the set's own threshold or better: its receiver shows the call
   (RX), its pilot's book keeps it, as the caller's keeps what he sent (TX). Battle only; the page draws it. */
(function (root     ) {
  'use strict';
  const Sim = root.CinderSim && root.CinderSim.Simulation; if (!Sim) return;
  const RM = Sim.planeRadioModel || (Sim.planeRadioModel = {});
  if (RM.on === undefined) RM.on = true;
  Object.assign(RM, Object.assign({ volts: 20, wps: 2.5, chan: 0.0125, ttl: 1, calls: { taxi: 'taxiing to the runway', takeoff: 'departing', downwind: 'downwind', base: 'base', final: 'final', race: 'on the course' } }, RM));
  const powered = (rec     ) => !!(rec.hands && rec.hands.master && rec.hands.avionics && (!rec.ins || !(rec.ins.volts < RM.volts)));
  const endOf = (rec     ) => ({ id: rec.id, x: rec.p.x, y: rec.p.y, alt: Math.max(1.5, rec.p.agl || 0), set: 'airCom' });
  /* the call his pilot makes now, if any: a phase (or a circuit's leg) newly reached */
  function callOf(rec     )                {
    const st = rec.pilot; if (!st) return null;
    const k = st.phase === 'circuit' && st.legName ? st.legName : st.phase;
    if (k === rec.radio.lastCall) return null;
    rec.radio.lastCall = k;
    const w = RM.calls[k]; return w ? 'Traffic, ' + rec.id + ', ' + w : null;
  }
  function step(sim     )       {
    /* (the radio model by S.radio: in the page the comms panel holds the global name CinderRadio for its listening switch,
       so read by that name the page had no link and no call was ever heard; The constellation 7.160 found it) */
    const t = sim.time || 0, RD = Sim.radio || root.CinderRadio, planes = sim.planes;
    /* (every set powered or not before any call goes out, so the first step's calls are heard as any other's) */
    for (const rec of planes) if (rec.radio) rec.radio.on = !!rec.p && powered(rec);
    for (const rec of planes) {
      const r = rec.radio; if (!r || !rec.p) continue;
      if (r.rx && t > r.rx.until) r.rx = null;
      if (r.tx && t > r.tx.until) r.tx = null;
      if (!r.on) { r.tx = null; r.rx = null; continue; }
      const said = callOf(rec);
      if (said && !r.tx) {
        const f = r.com[r.mic || 0].act, dur = said.split(' ').length / RM.wps;
        /* (a set keyed hears nothing: half-duplex, its own transmitter in its ear) */
        r.tx = { f, words: said, until: t + dur, at: t }; r.rx = null;
        rec.book.push({ t, what: 'radio', sent: said, f });
        /* who hears it: every other aeroplane powered and tuned to it, where the link reads */
        for (const o of planes) {
          if (o === rec || !o.radio || !o.radio.on || !o.p) continue;
          const tuned = o.radio.com.findIndex((c     ) => Math.abs(c.act - f) < RM.chan);
          if (tuned < 0 || !o.radio.hear[tuned]) continue;
          if (o.radio.tx && o.radio.tx.until > t) { o.book.push({ t, what: 'radio', keyedOver: rec.id }); continue; }
          const L = RD && RD.link ? RD.link(endOf(rec), endOf(o), { sim, f, cache: false }) : null;
          const snr = L ? L.snr : -99, req = 9;
          /* (two calls at once on one frequency: AM does not take the stronger, the two beat together and neither is read,
             a blocked call) */
          if (snr >= req && o.radio.rx && o.radio.rx.f === f && o.radio.rx.until > t) { o.book.push({ t, what: 'radio', blocked: [o.radio.rx.from, rec.id] }); o.radio.rx = { from: null, words: null, f, snr, until: Math.max(o.radio.rx.until, t + dur), blocked: true }; }
          else if (snr >= req) { o.radio.rx = { from: rec.id, words: said, f, snr, until: t + dur }; o.book.push({ t, what: 'radio', heard: said, from: rec.id, snr: +snr.toFixed(1) }); }
          else o.book.push({ t, what: 'radio', missed: rec.id, snr: +snr.toFixed(1) });
        }
      }
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'planes.radios', reads: ['planes', 'planes.ins'], writes: ['planes.radio'], phase: 'end', after: ['planes.instruments'],
    when: (sim     ) => RM.on === true && !!(sim.planes && sim.planes.length > 0),
    run(sim     ) { step(sim); },
  });
  root.CinderPlaneRadios = { model: RM, step, powered };
  if (typeof module !== 'undefined') module.exports = root.CinderPlaneRadios;
})(typeof globalThis !== 'undefined' ? globalThis : this);
