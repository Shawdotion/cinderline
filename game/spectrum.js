/* GENERATED from src/spectrum.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* spectrum.ts (The G90 7.191): what is on the air in a battle, and what a receiver there hears of it. One list of every
   emission the battle already makes, recorded where it happens, each heard by radio.ts's link from where it is sent to
   where it is heard: the numbers the net, the drones and the 172 already read (one model). Nothing here sends a word or
   decides a link; the net, the drones, the jammers and the aeroplanes do that, and this keeps the record.

     WHAT IS ON THE AIR
       THE NETS      each transmission comms.ts puts on the air (its radioLog: a contact report, a SITREP, an order and
                     its acknowledgement, a casualty called in), from the man where he speaks (mounted, his vehicle's
                     Harrier), on the set the net carried it on (radio-net.ts keeps which: a section's PRR or the VHF net),
                     for as long as its words take (comms.ts's own seconds); a relayed one also from each station that puts
                     it on again (an analogue rebroadcast, keyed with it). Said face to face it is not on the air, nor is
                     the traffic of a station off the map (a gun position kilometres back has no place here).
       THE DRONES    a drone's control link from its crew's mast (or its home at the edge) while its pilot flies it, and
                     its video from the drone while it is up: the drone's transmitter keeps sending when its pilot is gone.
                     A fibre-optic FPV sends nothing.
       JAMMERS       a trench jammer while its man lives, a vehicle's while it is in action, a drone gun while it is held
                     on a drone (radio-net.ts's own list): a barrage in each of its bands, the gun's out of its yagi.
       THE 172       an aeroplane's COM while its pilot keys it (planes-radios.ts), on the frequency he keyed.
       THE SEA       where a world is attached (CinderSpectrum.world, or the war map's own in the page) and the battle is
                     placed on the planet: each ship's position report to her coast station (coast-radio.ts), from where
                     she was, on her radio officer's frequency, and the station's receipt where it read her (EST: the
                     report 40 s by voice in its fixed form, its figures said twice; the receipt 10 s); its words are its
                     content (who calls whom, her position digit by digit, said twice). Read from the world's own record
                     when asked, and only for days the world has already run.
     An emission: {id, set, row, f (MHz), mode, bw (Hz it occupies), W, from {kind, id, x, y, antH | alt | lat, lon}, t0,
     t1 (Infinity while it is on), what, text, team, net, hop (MHz it hops over), spread (MHz it is spread over), aim,
     beam}. A ring of the last model.keep seconds (300), at most model.cap (600) of them.

     WHAT A RECEIVER HEARS  The link from the emission's end to the receiver's (radio.ts link, cache off: a reader must
                     not decide what a link cache holds), on the emission's frequency, the emitter's set as it was keyed (a
                     jammer at its band's power), a pointed antenna by its beam toward the receiver (radio-net.ts's beam).
                     Its SNR is in the receiver's own channel: where the two sets match it is the link's own; an emission
                     wider than the channel puts only its share into it, 10 log10(channel / occupied), as radio.ts weighs
                     a jammer; a hopping set's own net (its side, its kind of set) follows its hops, anyone else's channel
                     is crossed a share of the time (the window over the hop band); a direct-sequence set's own side
                     despreads it, anyone else sees it spread over its chips (a PRR's 22 MHz: 30 dB under its despread SNR).
                     A barrage over its frequency adds to the noise by radio.ts jamToSignal, as the net reads it: SINR and
                     readability.
     THE FLOOR      radio.ts's noise at the receiver (P.372's man-made and galactic noise, the world's thunderstorms the
                     night sky brings, a storm near by its flashes, the receiver's own noise figure): dBm/Hz and in its
                     bandwidth, with and without the storm near.
     THE SCREEN     What waterfall-ui.ts draws, worked here so a test can read it: a set's window either side of its dial
                     (its own display's span where radio.ts's row gives one, kHz across; else an HF set's the Xiegu G90's,
                     +-24 kHz, 48 kHz across, as its manual gives it; a hopping VHF set its own 25 kHz channel as
                     recalled, which its receiver dehops into; a direct-sequence set its chip band), and each mode's
                     envelope in time: voice by its own words (each a
                     burst of syllables at comms.ts's pace; a syllable with a hiss in it, s, sh, f, z, x, reaches higher up
                     the band than an open vowel), CW by Morse at its speed (PARIS: a dot 1.2 / wpm s), FT8 in its 15 s
                     slots (12.64 s of eight tones 6.25 Hz apart, 50 Hz in all, as recalled), a barrage, a picture and a
                     spread set steady while keyed.

     CinderSpectrum.on(sim, t?)                         the emissions on the air at t (battle seconds; now if left out)
     CinderSpectrum.heard(sim, rx, f0, span, t?, opts?) [{id, f, snr, sinr, cn0, readable, quality, signal, noise, jam,
                                                        duty, follows, mode, bw, occ, what, team, set, e, link}] inside
                                                        f0 (MHz) +- span (Hz) that rx's set tunes: rx a man (opts.set his
                                                        set, else his first) or an end as radio.ts takes it
     CinderSpectrum.floor(sim, rx, f, t?, opts?)        {n0 (dBm/Hz), N (dBm in the set's bandwidth), nq0 and NQ (without
                                                        a storm near), bw, storm, rate (flashes a minute), parts, why}
     CinderSpectrum.receivers(sim, u)                   his sets: [{key, name, net, mode, band, bw, span, end}]
     CinderSpectrum.dial(sim, u, key, t?)               where his set is tuned (MHz): an HF plan's frequency by the
                                                        operator's rule (radio.ts choose), else the set's own
     CinderSpectrum.span(set)                           Hz either side its screen shows
     CinderSpectrum.envelope(e, t0, t1, tw0?)           over [t0, t1): {on (share keyed), level (0..1), hi (0..1 up the
                                                        voice band)}; tw0 the world's second at t0 (FT8's slots)
     CinderSpectrum.put(sim, e) / close(sim, id, t)     a transmitter of its own puts itself on the air, and ends
     CinderSpectrum.world(W)                            a world whose sea is on the air (undefined: the page's own)
     CinderSpectrum.model                               the switch (S.spectrumModel, in Simulation.livingSwitches) and
                                                        its figures

   The recorder is an engine system every 0.25 s (spectrum.record): it reads the battle and writes only its own ring, kept
   beside the battle (not on it), so a battle is fought to the bit as before, and a reader in the page changes nothing in
   it. Figures marked EST are ours. */
(function (root     ) {
  'use strict';
  const DM = root.CinderDMath;
  if (!DM) return;
  const Sim = root.CinderSim, S = Sim ? Sim.Simulation : null;
  /* (radio.ts read where it also puts itself: in the page comms-ui.js gives the name CinderRadio to the radio voice) */
  const R = ()      => (S && S.radio) || root.CinderRadio;
  const NP = ()      => S && S.radioNetParts;
  const lg = (x        )         => DM.log10(x);
  const toDb = (x        )         => 10 * DM.log10(x);
  const fromDb = (x        )         => DM.exp(x * 0.23025850929940458);
  const psum = (a        , b        )         => a === -Infinity ? b : b === -Infinity ? a : a > b ? a + toDb(1 + fromDb(b - a)) : b + toDb(1 + fromDb(a - b));
  const clamp = (v        , a        , b        )         => v < a ? a : v > b ? b : v;
  const r1 = (x        )         => Math.round(x * 10) / 10;

  const SP      = (S && S.spectrumModel) || {};
  Object.assign(SP, Object.assign({
    on: true,
    every: 0.25,      /* s between the recorder's looks: a transmission's own times are kept exactly, a drone's links' start
                         and end to the quarter second */
    jamEvery: 1,      /* s between its looks at the jammers */
    keep: 300,        /* s of the past the ring keeps */
    cap: 600,         /* emissions kept at most */
    call: 40, ack: 10, /* s of a ship's position report and of her station's receipt (EST) */
    skill: 0.45,      /* the operator's skill a man's HF set is tuned by where nobody has said (EST: trained, by the sun) */
    wpm: 18,          /* a CW operator's speed where the emission does not say (EST: a trained hand) */
    ft8: { slot: 15, lead: 0.5, len: 12.64, width: 50 },   /* as recalled: FT8's 15 s slots, 0.5 s in, 79 symbols of 0.16 s */
    span: { hf: 24000, channel: 12500 },                    /* Hz either side (the G90's display; a 25 kHz channel) */
  }, SP));
  if (S) {
    S.spectrumModel = SP;
    const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('spectrumModel')) L.push('spectrumModel');
  }

  /* ---- the ring, kept beside each battle ---------------------------------------------------------------------- */
  const KEEP = new WeakMap          ();
  function stateOf(sim     )      {
    let k = KEEP.get(sim);
    if (!k) { k = { list: []         , serial: 0, run: 0, track: new WeakMap          (), low: 0, open: new Map             (), jams: new Map             (), jamAt: -Infinity,
      live: []         , coms: new Map             (), trimAt: 0, rows: new Map             () }; KEEP.set(sim, k); }
    return k;
  }
  /* the battle's place on the planet (as radio.ts reads it): its world second is when.t plus its own */
  function place(sim     )      {
    const A = sim && sim.atlas;
    return A && A.when && typeof A.when.t === 'number' && A.where && typeof A.where.lat === 'number' ? { t0: A.when.t, lat: A.where.lat, lon: A.where.lon } : null;
  }
  const worldT = (sim     , t        )                     => { const P = place(sim); return P ? P.t0 + t : undefined; };

  /* An emission put on the air: given its id, kept in time order of its putting, the oldest let go */
  function put(sim     , e     )      {
    const k = stateOf(sim);
    if (!e.id) e.id = 'e' + (++k.serial);
    if (e.t0 == null) e.t0 = sim.time || 0;
    if (e.t1 == null) e.t1 = Infinity;
    if (e.hop == null) e.hop = 0;
    if (e.spread == null) e.spread = 0;
    k.list.push(e);
    if (k.list.length > SP.cap) trim(sim, k, true);
    return e;
  }
  function close(sim     , id        , t         )       {
    const k = KEEP.get(sim); if (!k) return;
    for (const e of k.list) if (e.id === id && e.t1 === Infinity) e.t1 = t ?? (sim.time || 0);
  }
  function trim(sim     , k     , hard         )       {
    const old = (sim.time || 0) - SP.keep;
    k.list = k.list.filter((e     ) => e.t1 >= old);
    /* (still too many: the ended ones go first, oldest first) */
    if (hard && k.list.length > SP.cap) {
      let over = k.list.length - SP.cap;
      k.list = k.list.filter((e     ) => { if (over > 0 && e.t1 !== Infinity) { over--; return false; } return true; });
    }
    k.trimAt = sim.time || 0;
  }
  /* a set's row at the power it was keyed with (a jammer's band, a command post's), kept per battle */
  function rowAt(k     , row     , W        )      {
    if (row.W === W) return row;
    const key = row.key + '@' + W;
    let r = k.rows.get(key);
    if (!r) { r = { ...row, W, key }; k.rows.set(key, r); }
    return r;
  }

  /* ---- the recorder ---------------------------------------------------------------------------------------- */
  const LAND = new Set(['GONE', 'DOWN', 'RELOAD']);
  function record(sim     )       {
    const X = R(); if (!X || !X.set) return;
    const k = stateOf(sim), now = sim.time || 0, run = ++k.run;
    nets(sim, k, X, now);
    planes(sim, k, X, now);
    /* the emitters that are on while a state holds: put on when it starts, kept in place while it holds, ended when it
       stops; the jammers looked at once a second (EST: a jammer's start and end to the second, its man's place within a
       couple of metres) */
    drones(sim, k, run);
    for (const [key, e] of k.open) if (e._run !== run) { e.t1 = now; k.open.delete(key); }
    if (now - k.jamAt >= SP.jamEvery || now < k.jamAt) {
      k.jamAt = now;
      jammers(sim, k, run);
      for (const [key, e] of k.jams) if (e._run !== run) { e.t1 = now; k.jams.delete(key); }
    }
    /* who moves while he speaks: the man (or his vehicle), the aeroplane; the transmissions over are let go */
    let w = 0;
    for (const e of k.live) { if (!(e.t1 > now)) continue; if (e.t0 <= now) follow(sim, e); k.live[w++] = e; }
    k.live.length = w;
    if (now - k.trimAt > 5) trim(sim, k, false);
  }
  /* an emission kept on while its state holds: the one already on, or a new one */
  function keep(sim     , map                  , key        , run        , make           )      {
    let e = map.get(key);
    if (!e) { e = put(sim, make()); map.set(key, e); }
    e._run = run;
    return e;
  }
  function follow(sim     , e     )       {
    const s = e.src;
    if (s.unit) {
      const u = s.unit, v = u.mounted != null && u.mounted !== false && !u.vehicle && sim.vehicles ? sim.vehicles.find((q     ) => q.id === u.mounted) : null, p = v || u;
      e.from.x = p.x; e.from.y = p.y;
    } else if (s.plane && s.plane.p) {
      const p = s.plane.p; e.from.x = p.x; e.from.y = p.y; e.from.alt = Math.max(1.5, p.agl || 0);
    }
  }
  /* The net's traffic: each record of comms.ts's radioLog, on the set radio-net.ts says the pair spoke on when the words
     were put on the net (else by the net's name: a section's net on the PRR, the command net on VHF). A record's time is
     its own and can change after it is made (hands.ts: the words wait for his handset to come up, or for his hands to be
     free; put down for something more pressing, what he had not said is not said, and he says it again later; a man hit
     says no more), so each is followed until its words are over: what was said stays on the record, a start put off
     moves, the rest of a call broken off leaves the air, and a call made again is on the air again. */
  function nets(sim     , k     , X     , now        )       {
    const log = sim.radioLog; if (!log || !log.length) return;
    const P = NP(); if (!P) return;
    /* (the records before the oldest still followed are done: the log is in the order it was made; a log begun again, a
       battle set up afresh, is read from its start) */
    if (log[log.length - 1].id + 1 < k.low) k.low = 0;
    let i = log.length, low = Infinity;
    while (i > 0 && log[i - 1].id >= k.low) i--;
    for (; i < log.length; i++) if (track(sim, k, X, P, log[i], now) && log[i].id < low) low = log[i].id;
    k.low = low === Infinity ? log[log.length - 1].id + 1 : low;
  }
  /* one record followed: true while its words may still move */
  function track(sim     , k     , X     , P     , r     , now        )          {
    let st = k.track.get(r);
    if (st && st.done) return false;
    if (!st) {
      st = { done: true, e: null       , relays: []          };
      k.track.set(r, st);
      if (r.kind !== 'radio' && r.kind !== 'relay') return false;
      const u = sim.unitById ? sim.unitById(r.from) : null;
      if (!u) return false;
      const made = r._made != null ? r._made : r.time, how = r.to != null ? P.spoke(sim, r.from, r.to) : null;
      const fresh = !!how && how.at <= made + 1e-9 && made - how.at <= 2;
      let tx = fresh ? how.tx : null, net = fresh ? how.net : null;
      if (!tx) {
        const first = /^SQUAD:/.test(String(r.net)) ? 'prr' : 'vhf';
        tx = P.endOf(sim, u, first) || P.endOf(sim, u, first === 'prr' ? 'vhf' : 'prr');
        net = tx ? P.netOf(typeof tx.set === 'string' ? tx.set : tx.set.key) : null;
      }
      if (!tx) return false;
      st.done = false; st.u = u; st.tx = tx; st.net = net; st.f = fresh && how.f ? how.f : null; st.via = fresh && how.via ? how.via : null;
    }
    /* (Cut off 7.347) a line stopped as its man went down is on the air until his key is up (comms.ts radioCutLine) */
    const t0 = r.time, t1 = r.time + (r.stop ? Math.min(r.seconds || 1, r.stop.at + r.stop.hold) : (r.seconds || 1)), e = st.e;
    if (e && e.t0 === t0 && e.t1 === t1) { if (t1 < now) st.done = true; return !st.done; }
    if (e && e.t0 === t0 && r.stop) { for (const x of [e, ...st.relays]) x.t1 = Math.min(x.t1, t1); if (t1 < now) st.done = true; return !st.done; }
    if (e) {
      /* its time has moved: begun, what was said stays and the rest leaves the air (at the moment he put it down, where
         the hands say it); not begun, it never went on the air */
      const stop = e.t0 <= now ? Math.max(e.t0, Math.min(now, r._wait != null && r._wait >= e.t0 ? r._wait : now)) : e.t0;
      for (const x of [e, ...st.relays]) x.t1 = Math.min(x.t1, stop);
      st.e = null; st.relays = [];
    }
    if (!isFinite(t0)) { if (r.cut || r.dropped) st.done = true; return !st.done; }
    const row = typeof st.tx.set === 'string' ? X.set(st.tx.set) : st.tx.set, f = st.f || row.f0, tx = st.tx;
    const what = String(r.type || 'TRAFFIC') + ', ' + r.fromCall + (r.toCall ? ' to ' + r.toCall : '');
    const base = { mode: row.mode, f, t0, t1, text: r.text || null, team: r.team, net: st.net, log: r.id };
    st.e = put(sim, { ...base, set: row.key, row, bw: row.bw, W: row.W, hop: row.hop || 0, spread: row.spread || 0, what,
      from: { kind: String(tx.id)[0] === 'v' ? 'vehicle' : 'man', id: tx.id, x: st.u.x, y: st.u.y, antH: tx.antH }, src: { unit: st.u } });
    if (st.via) for (const v of st.via) {
      const vr = typeof v.set === 'string' ? X.set(v.set) : v.set;
      st.relays.push(put(sim, { ...base, set: vr.key, row: vr, bw: vr.bw, W: vr.W, hop: vr.hop || 0, spread: vr.spread || 0, what: what + ', put on again by ' + v.id,
        /* (a station aloft, a helicopter that passes the traffic on, keyed from its height: txEndOf reads alt first) */
        from: { kind: 'station', id: v.id, x: v.x, y: v.y, antH: v.antH, alt: v.alt }, src: null }));
    }
    follow(sim, st.e);
    k.live.push(st.e);
    return true;
  }
  /* The 172's COM: a call keyed is on the air from its start to its last word */
  function planes(sim     , k     , X     , now        )       {
    const L = sim.planes; if (!L || !L.length) return;
    for (const rec of L) {
      const r = rec.radio; if (!r || !r.tx || !rec.p) continue;
      const key = rec.id + ':' + r.tx.at;
      if (k.coms.has(key)) continue;
      const row = X.set('airCom');
      const e = put(sim, { set: row.key, row, f: r.tx.f, mode: row.mode, bw: row.bw, W: row.W, t0: r.tx.at, t1: r.tx.until, what: 'the COM of ' + rec.id, text: r.tx.words, team: null,
        from: { kind: 'plane', id: rec.id, x: rec.p.x, y: rec.p.y, alt: Math.max(1.5, rec.p.agl || 0) }, src: { plane: rec } });
      k.coms.set(key, e); k.live.push(e);
    }
    if (k.coms.size > 256) for (const [kk, e] of k.coms) if (e.t1 < now - SP.keep) k.coms.delete(kk);
  }
  /* A drone's two links: its picture while it is up, its pilot's control while he flies it (radio-net.ts's rows, masts and
     the fixed-wing's tracking ground station) */
  function drones(sim     , k     , run        )       {
    const D = sim.drones, P = NP(); if (!D || !D.list || !D.list.length || !P) return;
    let rows      = null;
    const NR = S.radioLinkModel, K = S.droneModel && S.droneModel.kinds;
    for (const d of D.list) {
      if (d.fiber || d.dark || LAND.has(d.state)) continue;   // (Small things in the hand) d.dark: its battery torn off or its wires cut (drone-body.ts), it sends nothing
      const mx = sim.map ? clamp(d.x, 0, sim.map.w) : d.x, my = sim.map ? clamp(d.y, 0, sim.map.h) : d.y;
      const alt = Math.max(0.3, (d.z || 0) - (sim.heightAt ? sim.heightAt(mx, my) : 0));
      rows = rows || P.rows();
      const label = (d.team ? 'their ' : 'our ') + ((K && K[d.kind] && K[d.kind].label) || 'drone'), vid = rows.vid;
      const v = keep(sim, k.open, 'vid:' + d.id, run, () => ({ set: vid.key, row: vid, f: vid.f0, mode: vid.mode, bw: vid.bw, W: vid.W, team: d.team, what: 'the picture from ' + label,
        from: { kind: 'drone', id: d.id, x: mx, y: my, alt } }));
      v.from.x = mx; v.from.y = my; v.from.alt = alt;
      if (d.state === 'LOST' || d.failsafe || d.pilotLost) continue;
      /* (the mast does not move while its pilot flies: a crew packing up has lost its link) */
      const wing = d.kind === 'wing';
      const c = keep(sim, k.open, 'ctl:' + d.id, run, () => {
        const m = P.mastOf(sim, d), row = wing ? rowAt(k, { ...rows.ctl, key: 'wingCtl' }, NR.wing.W) : rows.ctl;
        return { set: row.key, row, f: row.f0, mode: row.mode, bw: row.bw, W: row.W, hop: row.hop || 0, team: d.team, what: 'the control link of ' + label,
          from: { kind: 'mast', id: m.id, x: m.x, y: m.y, antH: m.antH }, aim: wing ? { x: mx, y: my, alt } : null, beam: wing ? 'patch' : null,
          ant: wing ? { kind: 'patch', g0: NR.wing.g0, eff: 0.9, h: m.antH, pol: 'V' } : null };
      });
      if (c.aim) { c.aim.x = mx; c.aim.y = my; c.aim.alt = alt; }
    }
  }
  /* The jammers as radio-net.ts lists them: a barrage in each band */
  function jammers(sim     , k     , run        )       {
    const P = NP(); if (!P || !sim.units) return;
    const js = P.jammers(sim); if (!js.length) return;
    const rows = P.rows();
    for (const j of js) {
      const row = rows[j.kind]; if (!row || !row.jam) continue;
      for (let i = 0; i < row.jam.length; i++) {
        const b = row.jam[i];
        const e = keep(sim, k.jams, 'jam:' + j.id + ':' + i, run, () => ({ set: row.key, row, jamRow: row, f: (b[0] + b[1]) / 2, mode: 'jam', bw: (b[1] - b[0]) * 1e6, W: b[2], team: j.team,
          what: (j.team ? 'their ' : 'our ') + (row.name || row.key) + ', a barrage ' + b[0] + ' to ' + b[1] + ' MHz',
          from: { kind: j.kind === 'vehicle' ? 'vehicle' : 'man', id: j.id, x: j.x, y: j.y, antH: j.antH }, beam: j.kind === 'gun' ? 'yagi' : null }));
        e.from.x = j.x; e.from.y = j.y; e.from.antH = j.antH; e.aim = j.aim || null;
      }
    }
  }

  /* ---- the sea (a world's, where one is attached) ------------------------------------------------------------- */
  /* a position's figures as a voice says them, digit by digit to the hundredth of a degree */
  const DIGIT = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINER'];
  const figures = (v        )         => v.toFixed(2).split('').map((c) => c === '.' ? 'DECIMAL' : DIGIT[+c]).join(' ');
  let attached      = undefined;
  function worldOf()      {
    if (attached !== undefined) return attached;
    const CW = root.CinderWorld; return CW && typeof CW.world === 'function' ? CW.world() : null;
  }
  const SEA = new WeakMap          ();
  function seaOn(sim     , t        )        {
    const W = worldOf(), P = place(sim), CR = root.CinderCoastRadio, X = R();
    if (!W || !W.sea || !W.sea.radio || !P || !CR || !CR.stations || !X) return [];
    const tw = P.t0 + t, m = Math.floor(tw / 60);
    /* (only days the world has run: asking past them would run its trains and ships for days; the look reads to the end of
       its minute, which in a day's last minute is the next day's first) */
    if (W.days && W.dayOf && !W.days.has(W.dayOf(m * 60 + 60))) return [];
    let c = SEA.get(sim);
    if (!c || c.m !== m || c.W !== W) {
      const list        = [], st = CR.stations(), ship = X.set('petrel'), coast = X.set('coast'), span = SP.call + SP.ack;
      for (const r of W.sea.radio.between(m * 60 - span - 60, m * 60 + 60)) {
        const res = r.res; if (!res) continue;
        const name = r.ship.name, s = st && st.by[res.station], sn = (s ? s.name : res.station).toUpperCase(), sh = name.toUpperCase();
        /* (her words are her report: who calls whom, her position, its figures said twice, as the voice procedure has it) */
        const pos = figures(Math.abs(res.lat)) + (res.lat >= 0 ? ' NORTH ' : ' SOUTH ') + figures(Math.abs(res.lon)) + (res.lon >= 0 ? ' EAST' : ' WEST');
        list.push({ id: 'sea:' + name + ':' + r.t, set: ship.key, row: ship, f: res.f, mode: ship.mode, bw: ship.bw, W: ship.W, hop: 0, spread: 0, team: null,
          t0: r.t - P.t0, t1: r.t + SP.call - P.t0, what: name + '\'s ' + r.kind + ' report to ' + (s ? s.name : res.station),
          text: sn + ' THIS IS ' + sh + ' ' + sh + ' ' + String(r.kind).toUpperCase() + ' REPORT POSITION ' + pos + ' I SAY AGAIN ' + pos + ' OVER',
          from: { kind: 'place', id: 'ship:' + name, lat: res.lat, lon: res.lon } });
        if (res.ok && s) list.push({ id: 'sea:' + s.key + ':' + r.t, set: coast.key, row: coast, f: res.f, mode: coast.mode, bw: coast.bw, W: coast.W, hop: 0, spread: 0, team: null,
          t0: r.t + SP.call - P.t0, t1: r.t + SP.call + SP.ack - P.t0, what: s.name + '\'s receipt to ' + name, text: sh + ' THIS IS ' + sn + ' RECEIVED OUT',
          from: { kind: 'place', id: 'st:' + s.key, lat: s.lat, lon: s.lon, noise: 'rural' } });
      }
      c = { m, W, list };
      SEA.set(sim, c);
    }
    return c.list.filter((e     ) => e.t0 <= t && t < e.t1);
  }

  /* ---- what is on the air, and what is heard of it ------------------------------------------------------------ */
  function on(sim     , t         )        {
    const at = t ?? (sim.time || 0), k = KEEP.get(sim), out        = [];
    if (k) for (const e of k.list) if (e.t0 <= at && at < e.t1) out.push(e);
    for (const e of seaOn(sim, at)) out.push(e);
    return out;
  }
  /* the receiver's end: an end as radio.ts takes it, or a man's set on its net where he stands (radio-net.ts's own end,
     his kit peeked, not issued) */
  function rxEndOf(sim     , rx     , opts     )      {
    if (!rx) return null;
    if (rx.set && (rx.x != null || rx.lat != null) && rx.alive === undefined) return rx;
    const P = NP(); if (!P || !carries(rx)) return null;
    const keys = P.setsOf(rx, sim);
    const key = opts && opts.set && keys.includes(opts.set) ? opts.set : keys[0];
    if (!key) return null;
    /* (on his set's net he is the net's own end: a man mounted hears his VHF net on his vehicle's Harrier) */
    const net = P.netOf(key);
    return (net && P.endOf(sim, rx, net)) || { id: rx.id, x: rx.x, y: rx.y, set: key, antH: 1.5 };
  }
  /* a man with a set at all (ai-net.js's radio: an army that issues only its leaders one), a vehicle, a mode's own issue */
  const carries = (u     )          => !!u && (!!u.vehicle || !!u.radio || Array.isArray(u.radioSets));
  /* the emission's end as radio.ts takes it: its set at the power it was keyed with, a pointed antenna by its beam toward
     the receiver */
  function txEndOf(sim     , e     , rxEnd     , k     )      {
    const row = rowAt(k, e.row || R().set(e.set), e.W), F = e.from;
    const end      = F.lat != null && F.x == null ? { id: F.id, lat: F.lat, lon: F.lon, set: row } : { id: F.id, x: F.x, y: F.y, set: row };
    if (F.alt != null) end.alt = F.alt; else if (F.antH != null) end.antH = F.antH;
    if (F.noise) end.noise = F.noise;
    if (e.beam && e.aim && NP() && rxEnd.x != null) {
      const P = NP(), base = e.ant || row.ant, b = S.radioLinkModel.beam[e.beam];
      end.ant = { ...base, g0: P.beamGain(base.g0 || 0, b, P.cosBetween(sim, end, e.aim, rxEnd)), h: F.antH };
    } else if (e.ant) end.ant = e.ant;
    return end;
  }
  const occOf = (e     )         => e.spread > 0 ? e.spread * 1e6 : e.bw;
  /* Every emission on the air at t inside f0 +- span (Hz) that the receiver's set tunes, heard by the link */
  function heard(sim     , rx     , f0        , span        , t         , opts      )        {
    opts = opts || {};
    const X = R(), P = NP(); if (!X || !X.link) return [];
    const at = t ?? (sim.time || 0), k = stateOf(sim), rxEnd = rxEndOf(sim, rx, opts);
    if (!rxEnd) return [];
    const RS = typeof rxEnd.set === 'string' ? X.set(rxEnd.set) : rxEnd.set, rxNet = P ? P.netOf(RS.key) : null;
    const team = opts.team ?? (rx && rx.team != null ? rx.team : null), tw = worldT(sim, at);
    const lo = f0 - span / 1e6, hi = f0 + span / 1e6;
    const out        = [];
    for (const e of on(sim, at)) {
      const half = occOf(e) / 2e6;
      if (e.f + half < lo || e.f - half > hi) continue;                 /* not in the window */
      if (e.f < RS.band[0] || e.f > RS.band[1]) continue;               /* not a frequency his set tunes */
      if (e.from.id != null && e.from.id === rxEnd.id) continue;        /* his own: a set keyed hears nothing */
      /* (a set that works by modes, radio.ts's, reads the emission in its own mode's band and against its need) */
      const lo2      = { sim, f: e.f, cache: false, t: tw };
      if (RS.modes && RS.modes.includes(e.mode)) lo2.mode = e.mode;
      const L = X.link(txEndOf(sim, e, rxEnd, k), rxEnd, lo2), B = L.bw || RS.bw;
      /* his own net follows its hops and despreads its chips; anyone else's he sees as the air carries it (the net an
         emission was put on by, where it says: the command post's set at its own power is a row of its own, harrier50) */
      const follows = (e.hop > 0 || e.spread > 0) && team != null && e.team === team && !!rxNet && (e.net || P.netOf(e.set)) === rxNet;
      const share = follows ? 1 : Math.min(1, B / Math.max(1, occOf(e)));
      const duty = follows || !(e.hop > 0) ? 1 : Math.min(1, (2 * span + e.bw) / (e.hop * 1e6));
      const n0 = L.noise - toDb(B), snr = L.snr + toDb(share), rd = share === 1 ? L : X.readOf(L.margin + toDb(share), RS.mode);
      out.push({ id: e.id, f: e.f, snr, sinr: snr, cn0: L.signal - n0, readable: rd.readable, quality: rd.quality, signal: L.signal, noise: L.noise, n0, jam: null, share, duty, follows,
        mode: e.mode, bw: e.bw, occ: occOf(e), what: e.what, team: e.team, set: e.set, e, link: L });
    }
    /* a barrage over a wanted signal's frequency: its power in his channel against the wanted, by radio.ts's own rule */
    const jams = out.filter((h) => h.mode === 'jam');
    if (jams.length) for (const h of out) {
      if (h.mode === 'jam') continue;
      let J = -Infinity;
      for (const j of jams) {
        const row = j.e.jamRow || j.e.row; if (!row.jam) continue;
        const r = X.jamToSignal({ ...txEndOf(sim, j.e, rxEnd, k), set: row }, rxEnd, txEndOf(sim, h.e, rxEnd, k), { sim, f: h.f, cache: false, want: h.link, t: tw });
        if (r.frac >= 0.33 && r.jamming != null) J = psum(J, r.jamming);
      }
      if (J === -Infinity) continue;
      h.jam = J;
      h.sinr = h.signal + toDb(h.share) - psum(h.noise, J);
      const rd = X.readOf(h.sinr - (h.snr - h.link.margin - toDb(h.share)), RS.mode); h.readable = rd.readable; h.quality = rd.quality;
    }
    out.sort((a, b) => a.f - b.f);
    return out;
  }
  /* The noise at the receiver, radio.ts's */
  function floor(sim     , rx     , f        , t         , opts      )      {
    const X = R(); if (!X || !X.noise) return null;
    const at = t ?? (sim.time || 0), rxEnd = rxEndOf(sim, rx, opts || {});
    if (!rxEnd) return null;
    const RS = typeof rxEnd.set === 'string' ? X.set(rxEnd.set) : rxEnd.set, tw = worldT(sim, at);
    const nz = X.noise(rxEnd, f, tw          , RS, { sim });
    const b = toDb(RS.bw), lt = nz.lightning || null;
    return { n0: nz.N - b, N: nz.N, nq0: nz.NQ - b, NQ: nz.NQ, bw: RS.bw, storm: !!nz.storm, rate: lt ? lt.rate : 0, parts: nz.parts, fsys: nz.fsys, why: nz.why, set: RS.key, f, tw: tw ?? null };
  }

  /* ---- a man's receivers, his dial and the screen's span ----------------------------------------------------------- */
  function span(set     )         {
    const X = R(), row = typeof set === 'string' ? X.set(set) : set;
    if (row.scope) return row.scope * 1000 / 2;                       /* a set that says its own display's span (kHz across) */
    if (row.band[1] <= 30.001) return SP.span.hf;                     /* an HF set: the G90's +-24 kHz */
    if (row.spread > 0) return row.spread * 1e6 / 2;                  /* a spread set: its chips */
    return Math.max(SP.span.channel, row.bw / 2);                     /* a channel */
  }
  function receivers(sim     , u     )        {
    const X = R(), P = NP(); if (!X || !P || !carries(u)) return [];
    const out        = [];
    for (const key of P.setsOf(u, sim)) {
      const end = rxEndOf(sim, u, { set: key }); if (!end) continue;
      /* (the set he hears it on: his own, or the vehicle's he rides in) */
      const on = typeof end.set === 'string' ? end.set : end.set.key, row = X.set(on);
      if (!row || row.key !== on || !(row.bw > 0) || out.some((o) => o.key === on)) continue;
      out.push({ key: on, name: row.name, net: P.netOf(on), mode: row.mode, band: row.band, bw: row.bw, span: span(row), end });
    }
    return out;
  }
  /* (his own training stands for his skill at the set, EST; with nobody on HF to call, the elite can only read the
     hour's prediction, as the skilled man does: working each frequency needs someone at the other end) */
  function dial(sim     , u     , key        , t         )         {
    const X = R(), row = X.set(key);
    if (!row.plan || !X.choose) return row.f0;
    const end = rxEndOf(sim, u, { set: key }), tw = worldT(sim, t ?? (sim.time || 0));
    const tr = u && u.person && typeof u.person.training === 'number' ? u.person.training : null;
    return X.choose({ skill: tr != null ? Math.min(tr, 0.84) : SP.skill }, end, end, { sim, t: tw }).f;
  }

  /* ---- each mode's envelope in time --------------------------------------------------------------------------- */
  const MORSE                         = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--',
    N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', '0': '-----', '1': '.----',
    '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..', '/': '-..-.', '=': '-...-' };
  /* a text keyed in Morse at wpm: the times (s from its start) its carrier is on, in pairs; a dot 1.2 / wpm s, a dash three,
     a dot's space inside a letter, three between letters, seven between words (the PARIS standard) */
  const KEYS = new WeakMap          ();
  function morse(e     )      {
    let m = KEYS.get(e); if (m) return m;
    const u = 1.2 / (e.wpm || SP.wpm), on           = [];
    let t = 0;
    for (const w of String(e.text || '').toUpperCase().split(/\s+/)) {
      if (!w) continue;
      for (const ch of w) { const c = MORSE[ch]; if (!c) continue; for (const s of c) { const d = s === '.' ? u : 3 * u; on.push(t, t + d); t += d + u; } t += 2 * u; }
      t += 4 * u;
    }
    m = { on, len: t }; KEYS.set(e, m);
    return m;
  }
  /* the words of a voice transmission in time: each word its share of the time by its letters, a burst of its syllables
     (a vowel group each); a syllable's level by its vowel (EST: an open a or o loudest), how far up the band it reaches by
     its consonants (a hiss, s, sh, f, z, x, c, to the band's top; a vowel's formants to a third of it, EST) */
  const SYL = new WeakMap          ();
  function syllables(e     )        {
    let L = SYL.get(e); if (L) return L;
    L = [];
    const ws = String(e.text || '').toUpperCase().split(/\s+/).filter((w) => /[A-Z0-9]/.test(w));
    const lead = 0.15, tail = 0.1, T = Math.max(0.2, (e.t1 === Infinity ? 2 : e.t1 - e.t0) - lead - tail);
    let n = 0; for (const w of ws) n += w.length + 2;
    let at = lead;
    for (const w of ws) {
      const d = T * (w.length + 2) / Math.max(1, n), body = d * 0.82;
      const parts = w.match(/[^AEIOUY]*[AEIOUY]+[^AEIOUY]*|[^AEIOUY]+$/g) || [w];
      const one = body / parts.length;
      parts.forEach((p, i) => {
        const v = /[AO]/.test(p) ? 1 : /[EIUY]/.test(p) ? 0.8 : 0.55;
        const hiss = /S|Z|F|X|SH|TH|CH|CE|CI/.test(p) ? 1 : 0.35 + 0.08 * p.replace(/[AEIOUY]/g, '').length;
        L.push({ a: at + i * one, b: at + (i + 1) * one * 0.94, lvl: v, hi: Math.min(1, hiss) });
      });
      at += d;
    }
    SYL.set(e, L);
    return L;
  }
  /* over [t0, t1): the share its carrier is keyed, the voice's level (0..1) and how far up its band the voice reaches */
  function envelope(e     , t0        , t1        , tw0         )      {
    const a = Math.max(t0, e.t0), b = Math.min(t1, e.t1), dt = t1 - t0;
    if (!(b > a) || !(dt > 0)) return { on: 0, level: 0, hi: 0 };
    const share = (b - a) / dt;
    if (e.mode === 'cw') {
      const m = morse(e); let s = 0;
      for (let i = 0; i < m.on.length; i += 2) { const x = Math.max(a, e.t0 + m.on[i]), y = Math.min(b, e.t0 + m.on[i + 1]); if (y > x) s += y - x; }
      return { on: s / dt, level: s > 0 ? 1 : 0, hi: 0 };
    }
    if (e.mode === 'ft8') {
      const F = SP.ft8, w0 = tw0 != null ? tw0 - t0 : 0;   /* the world's second at battle second 0 */
      let s = 0;
      for (let q = Math.floor((a + w0) / F.slot) - 1; q * F.slot - w0 <= b; q++) {
        if (e.slots === 'even' && q % 2 !== 0) continue;
        if (e.slots === 'odd' && q % 2 === 0) continue;
        const x = Math.max(a, q * F.slot + F.lead - w0), y = Math.min(b, q * F.slot + F.lead + F.len - w0);
        if (y > x) s += y - x;
      }
      return { on: s / dt, level: s > 0 ? 1 : 0, hi: 0 };
    }
    if (e.mode !== 'ssb' && e.mode !== 'am' && e.mode !== 'fm') return { on: share, level: share > 0 ? 1 : 0, hi: 1 };
    /* a voice whose words are not known: speech's mean power, steady (radio.ts's duty of its mode, else a quarter, EST) */
    if (!e.text) { const M = R() && R().mode ? R().mode(e.mode) : null; return { on: share, level: share * ((M && M.duty) || 0.25), hi: 0.7 }; }
    /* voice: sampled at five points of the interval; a syllable rises and falls (sin^2 over its length) */
    const L = syllables(e); let lv = 0, hi = 0;
    for (let i = 0; i < 5; i++) {
      const t = a + (b - a) * (i + 0.5) / 5 - e.t0;
      for (const s of L) if (t >= s.a && t < s.b) { const x = DM.sin(Math.PI * (t - s.a) / (s.b - s.a)); lv += s.lvl * x * x; if (s.hi > hi) hi = s.hi; break; }
    }
    return { on: share, level: lv / 5 * share, hi };
  }

  /* ---- into the step ------------------------------------------------------------------------------------------ */
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'spectrum.record', reads: ['comms.radioLog', 'radioNet.spoke', 'drones', 'units.jammer', 'vehicles.droneEW', 'planes.radio'], writes: ['spectrum'],
    /* (after what writes what it reads: the 172's radios, and the headquarters' drones) */
    phase: 'end', every: SP.every, after: ['planes.radios', 'life.hq'],
    when: () => SP.on === true,
    run(sim     ) { record(sim); },
  });

  const api = {
    model: SP, on, heard, floor, receivers, dial, span, envelope, put, close, record,
    world: (W     )       => { attached = W; },
    morse: (text        , wpm         )      => morse({ text, wpm }),
    list: (sim     )        => { const k = KEEP.get(sim); return k ? k.list.slice() : []; },
  };
  root.CinderSpectrum = api;
  if (S) S.spectrum = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
