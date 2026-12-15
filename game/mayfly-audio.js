/* GENERATED from src/mayfly-audio.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The mayfly 7.348 — the hover vehicle, heard. It plays, and never writes the battle.

   WHAT MAKES THE SOUND. A rocket's noise is its jet tearing at the still air round it: broadband, loudest where the
   Strouhal number f D / v is about 0.02 for a rocket (the loud part of the jet is well downstream, where it has
   slowed and widened; the figure the launch-noise handbooks use, as recalled), so
       f_peak = 0.02 v_e / D_e          v_e the exhaust's speed (Isp g0), D_e the nozzle's exit diameter
   which is 670 Hz for the 950 N engine (2,276 m/s through 68 mm), 1.3 kHz for a 190 N side thruster, 2.6 kHz for the
   small ones, and lower for a larger vehicle (the exit grows as its size to the 1.5), higher for a smaller. Its power
   goes as the thrust, so its pressure as the root of it.

   These engines do not burn steadily: a valve opens and shuts some thirty times a second and the chamber fills and
   empties behind it (thrusters.ts). So the roar is not a hiss but a rasp, cut at the valve's own rate, with the knock
   of each lighting (the chamber's first breath overshoots) on its front. That is taken from the battle itself: each
   step's record carries every valve's history a substep a bit (mayfly.ts mirror), and the model here is driven by
   those bits, through the same chamber lag the battle's thrust has. Nothing is looped and nothing is scheduled by a
   clock of its own: an engine that stutters in the battle stutters at the speakers.

   THE MODEL (MayflyJets, one per vehicle heard, run by an AudioWorklet from the class's own text):
     three groups of thrusters (main, divert, attitude), each a noise source through a band at its own f_peak with a
     second, weaker band above it (the shock cells' hiss), its level the root of its chamber pressure;
     the pressure's own roughness (combustion is not smooth: a few per cent, slow);
     steepening: loud jet noise travels as shocks, so its positive peaks are sharper than its negative (crackle);
     and the pulsing itself, as pressure: the thrust's ripple, felt more than heard beside it.
   Then, as every source here: a delay of its range over the speed of sound (so its pitch bends as it moves: the
   Doppler shift is the delay's own), the air's dulling with range, the ear's side, the place's own sound. How loud:
   its level a metre off at the hover (mayfly.ts: 145 dB for the ring) through the same ear as every other sound.

     CinderMayflyJets              the model's class (rendered offline by the test: `new J(sr, seed, groups).run(out, n)`)
     CinderMayflyAudio.A           the page's numbers (volume, most voices at once, the wet share)
     CinderMayflyAudio.groups(D)   a design's three groups: { f, up, down } */
(function (root     ) {
  'use strict';
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  /* ---- the model: self-contained (its text is what the worklet runs) ------------------------------------------------- */
  class MayflyJets {
                                                                                                                                        
                                                                                                                                    
    constructor(sr        , seed        , groups       , thump         ) {
      this.sr = sr; this.s = (seed >>> 0) || 1;
      this.q = []; this.cur = null; this.last = null; this.t = 0; this.rep = 0; this.coast = 0;
      this.dc = 0; this.kdc = 1 - Math.exp(-1 / (sr * 0.06)); this.rough = 0;
      this.thump = thump == null ? 0.35 : thump;
      this.G = groups.map((g     ) => {
        const band = (f        , Q        ) => {
          /* a band-pass of constant peak gain (the audio cookbook's) */
          const w = 2 * Math.PI * Math.min(f, sr * 0.45) / sr, al = Math.sin(w) / (2 * Q), a0 = 1 + al;
          return { b0: al / a0, b2: -al / a0, a1: -2 * Math.cos(w) / a0, a2: (1 - al) / a0, z1: 0, z2: 0 };
        };
        return {
          lo: band(g.f, 0.55), hi: band(g.f * 3.6, 0.8), pc: 0, spike: 0, was: 0,
          kup: 1 - Math.exp(-1 / (sr * g.up)), kdn: 1 - Math.exp(-1 / (sr * g.down)), ksp: Math.exp(-1 / (sr * 0.0016)),
        };
      });
    }
    /* A step's valves: { dur (s, by the wall's clock), n (substeps), a (n times the groups: the share of the hover's
       push open in each), rep (how many times over) }. */
    push(step     )       { if (this.q.length > 3) this.q.shift(); this.q.push(step); }
    quiet()       { this.q.length = 0; this.cur = null; this.last = null; }
    run(out              , n        )       {
      const G = this.G, NG = G.length, sr = this.sr;
      let s = this.s, cur = this.cur, t = this.t;
      for (let i = 0; i < n; i++) {
        if (!cur || t >= cur.dur) {
          if (cur && this.rep > 1) { this.rep--; t = 0; }
          else {
            const nx = this.q.shift();
            if (nx) { cur = nx; this.last = nx; this.rep = nx.rep || 1; this.coast = 3; t = 0; }
            /* a late picture: the last step's valves again, for a few steps, before it is taken as stopped */
            else if (this.last && this.coast > 0) { cur = this.last; this.coast--; this.rep = 1; t = 0; }
            else { cur = null; this.last = null; }
          }
        }
        const sub = cur ? Math.min(cur.n - 1, Math.floor(t / cur.dur * cur.n)) : 0;
        /* the pressure's own roughness: slow noise, a few per cent */
        s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
        this.rough += ((s / 2147483648 - 1) - this.rough) * 0.02;
        let sum = 0, push = 0;
        for (let k = 0; k < NG; k++) {
          const g = G[k], open = cur ? cur.a[sub * NG + k] : 0;
          g.pc += (open - g.pc) * (open > g.pc ? g.kup : g.kdn);
          if (open > g.was + 0.02) g.spike = 0.9 * (open - g.was);
          g.was = open; g.spike *= g.ksp;
          const lvl = g.pc + g.spike;
          if (lvl < 1e-5) { g.lo.z1 *= 0.5; g.lo.z2 *= 0.5; g.hi.z1 *= 0.5; g.hi.z2 *= 0.5; continue; }
          s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
          const w = s / 2147483648 - 1, a = Math.sqrt(lvl) * (1 + 0.35 * this.rough);
          const L = g.lo, H = g.hi;
          const y1 = L.b0 * w + L.z1; L.z1 = -L.a1 * y1 + L.z2; L.z2 = L.b2 * w - L.a2 * y1;
          const y2 = H.b0 * w + H.z1; H.z1 = -H.a1 * y2 + H.z2; H.z2 = H.b2 * w - H.a2 * y2;
          let v = (y1 * 2.4 + y2 * 0.4) * a;
          /* steepened: the positive half sharper */
          if (v > 0) v *= 1 + 0.55 * v;
          sum += v; push += g.pc;
        }
        this.dc += (push - this.dc) * this.kdc;
        /* (0.3: the hover's roar at a sixth of full scale, its knocks within it) */
        out[i] = (sum + (push - this.dc) * this.thump) * 0.3;
        t += 1 / sr;
      }
      this.s = s; this.cur = cur; this.t = t;
    }
  }
  root.CinderMayflyJets = MayflyJets;

  const SIMc = root.CinderSim && root.CinderSim.Simulation;
  const TR = SIMc && SIMc.thrusterModel, MF = SIMc && SIMc.mayflyModel;
  const G0 = 9.80665;
  /* A design's three groups: the peak of each from its largest nozzle, its chamber's lags. */
  function groups(D     )        {
    const out        = [];
    for (let g = 0; g < 3; g++) {
      let best = -1;
      for (let k = 0; k < D.n; k++) if (D.g[k] === g && (best < 0 || D.F[k] > D.F[best])) best = k;
      if (best < 0) { out.push({ f: 1500, up: 0.005, down: 0.006 }); continue; }
      out.push({ f: 0.02 * D.isp[best] * G0 / (2 * D.exit[best]), up: D.up[best], down: D.down[best] });
    }
    return out;
  }
  /* Its level a metre off at the hover, full (the law the battle tells its men by: mayfly.ts soundOf). */
  function levelOf(D     )         {
    const W = 0.5 * (D.dry + D.prop) * 9.81 * (D.main >= 0 ? D.isp[D.main] : 225) * G0;
    return 10 * Math.log10(MF.sound.eff * W / 1e-12) - 11;
  }
  root.CinderMayflyAudio = { groups, levelOf, A: null        };
  if (typeof module !== 'undefined') module.exports = root.CinderMayflyAudio;

  if (typeof document === 'undefined') return;
  const AM = root.CinderAmbience;
  if (!SIMc || !TR || !MF || !AM || !AM.add) return;
  const A      = root.CinderMayflyAudio.A = {
    on: true,
    volume: 0.85,         // beside it at the hover: all the speakers have
    most: 6,              // voices at once: the nearest
    wet: 0.3,             // into the place's own sound (a hall rings with it)
    thump: 0.35,          // the pulsing as pressure, against the roar
    stats: { voices: 0, steps: 0 },
  };
  function player()      { try { return typeof audio !== 'undefined' && audio && audio.player && (typeof audioOn === 'undefined' || audioOn) ? audio : null; } catch (e) { return null; } }

  /* ---- the worklet: the model's own class, and a processor round it ---------------------------------------------------- */
  let URL_      = null, failed = false; const loading = new WeakSet();
  if (typeof Blob === 'function' && typeof URL !== 'undefined' && URL.createObjectURL && typeof AudioWorkletNode !== 'undefined') {
    try {
      URL_ = URL.createObjectURL(new Blob([MayflyJets.toString() +
        '\nclass CinderMayfly extends AudioWorkletProcessor{' +
        'constructor(o){super();const p=o.processorOptions||{};this.K=new MayflyJets(sampleRate,p.seed||1,p.groups||[],p.thump);this.dead=false;' +
        'this.port.onmessage=e=>{const m=e.data;if(m==="stop")this.dead=true;else if(m==="quiet")this.K.quiet();else if(m&&m.a)this.K.push(m);};}' +
        'process(inp,out){const O=out[0];if(O&&O[0])this.K.run(O[0],O[0].length);return !this.dead;}}' +
        '\nregisterProcessor("cinder-mayfly",CinderMayfly);'], { type: 'text/javascript' }));
      if (root.CinderTap && root.CinderTap.worklet) root.CinderTap.worklet(URL_);      // the gallery's microphone loads it into its own context
    } catch (e) { URL_ = null; }
  }

  const VO = new Map          ();                    // a record's id -> its voice
  function make(au     , d     , D     )      {
    const ac = au.ac, pl = au.player;
    if (!URL_ || failed || !ac.audioWorklet) return null;
    let node     ;
    try { node = new AudioWorkletNode(ac, 'cinder-mayfly', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1], processorOptions: { seed: 4409 + (parseInt(String(d.id).replace(/\D/g, ''), 10) || 1) * 977, groups: groups(D), thump: A.thump } }); }
    catch (e) { if (!loading.has(ac)) { loading.add(ac); ac.audioWorklet.addModule(URL_).then(() => { }, () => { failed = true; }); } return null; }
    const delay = ac.createDelay(4), lp = ac.createBiquadFilter(), g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(), send = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 12000; g.gain.value = 0; send.gain.value = A.wet;
    node.connect(delay); delay.connect(lp); lp.connect(g); g.connect(pan); pan.connect(pl.bus);
    try { if (pl.envBus) { g.connect(send); send.connect(pl.envBus(pl.environment)); } } catch (e) { }
    A.stats.voices++;
    return { ctx: ac, node, delay, lp, g, pan, send, fresh: true, quietAt: null, time: -1, D, level: levelOf(D), hover: (D.dry + D.prop) * 9.81 };
  }
  function drop(v     )       { try { v.node.port.postMessage('stop'); v.node.disconnect(); v.delay.disconnect(); v.lp.disconnect(); v.g.disconnect(); v.pan.disconnect(); v.send.disconnect(); } catch (e) { } }

  /* The last step's valves, for the model: the share of the hover's push open in each group, each substep. */
  function stepOf(d     , vo     , wallDur        , rep        )      {
    const D = vo.D, ns = Math.max(1, d.nsub || 1), a = new Float32Array(ns * 3), bits = d.bits || [], feed = d.pM > 0 && TR.feed ? clamp(d.pM / (TR.feed.reg - TR.feed.line), 0, 1.15) : 1;
    for (let k = 0; k < D.n; k++) {
      const b = bits[k] | 0;
      if (!b) continue;
      const share = D.F[k] * feed / vo.hover, g = D.g[k];
      for (let sub = 0; sub < ns; sub++) if ((b >> sub) & 1) a[sub * 3 + g] += share;
    }
    return { dur: wallDur, n: ns, a, rep };
  }

  const NEAR        = [];
  AM.add(function () {
    const au = player(), sim = root.sim, SS = root.CinderSoundscape;
    if (!au || !sim || !SS || !SS.heard) return;
    const Dr = sim.drones;
    if (!Dr || !(Dr.mayflies || VO.size)) return;
    try {
      const ac = au.ac, t = ac.currentTime, seen = new Set(), L = SS.listener ? SS.listener() : null;
      const fast = Math.max(1, typeof speed === 'number' ? speed : 1), stopped = typeof paused !== 'undefined' && paused;
      /* the nearest lit ones */
      NEAR.length = 0;
      if (A.on && Dr.list) for (const d of Dr.list) {
        if (d.kind !== 'mayfly' || d.dead || d.state === 'GONE' || !(d.thrust > 0.5)) continue;
        NEAR.push([L ? Math.hypot(d.x - L.x, d.y - L.y, d.z - (L.z || 0)) : 0, d]);
      }
      NEAR.sort((p, q) => p[0] - q[0]);
      for (let i = 0; i < NEAR.length && i < A.most; i++) {
        const d = NEAR[i][1];
        let vo = VO.get(d.id);
        if (vo && vo.ctx !== ac) { drop(vo); VO.delete(d.id); vo = null; }
        const D = vo ? vo.D : TR.sized(d.design || 'ring', d.scale || 1);
        if (!D) continue;
        const pl = SS.heard({ x: d.x, y: d.y, z: d.z }, vo ? vo.level : levelOf(D), 0.004, d.z);
        if (!pl && !vo) continue;
        if (!vo) { vo = make(au, d, D); if (!vo) continue; VO.set(d.id, vo); }
        seen.add(d.id);
        /* a new step of the battle: its valves to the model, to be played over the time that step takes on the wall */
        if (sim.time !== vo.time && !stopped) {
          const dtB = vo.time < 0 ? 0 : sim.time - vo.time, one = (d.nsub || 1) / 240;
          vo.time = sim.time;
          if (dtB > 0 && dtB < 0.5) { const rep = Math.max(1, Math.round(dtB / one)); vo.node.port.postMessage(stepOf(d, vo, dtB / rep / fast, rep)); A.stats.steps++; }
        } else if (stopped && vo.time >= 0) { vo.node.port.postMessage('quiet'); vo.time = -1; }
        if (!pl) { vo.g.gain.setTargetAtTime(0, t, 0.05); continue; }
        const far = Math.min(3.9, pl.distance / 343);
        vo.g.gain.setTargetAtTime(clamp(A.volume * pl.audible, 0, 1.2), t, 0.03);
        if (vo.fresh) { vo.delay.delayTime.setValueAtTime(far, t); vo.fresh = false; } else vo.delay.delayTime.setTargetAtTime(far, t, 0.08);
        vo.lp.frequency.setTargetAtTime(clamp(18000 / (1 + pl.distance / 80), 700, 18000), t, 0.1);
        if (vo.pan.pan) vo.pan.pan.setTargetAtTime(clamp(pl.pan, -1, 1) * 0.8, t, 0.1);
      }
      for (const [id, vo] of VO) {
        if (seen.has(id)) { vo.quietAt = null; continue; }
        if (vo.quietAt == null) { vo.quietAt = t; try { vo.g.gain.setTargetAtTime(0, t, 0.05); vo.node.port.postMessage('quiet'); } catch (e) { } }
        else if (t - vo.quietAt > 1 || vo.ctx !== ac) { drop(vo); VO.delete(id); }
      }
    } catch (e) { if (!A.warned) { A.warned = true; console.warn('mayfly-audio:', e); } }
  });
  root.CinderMayflyAudio.VO = VO;
  root.CinderMayflyAudio.on = () => !!(A.on && URL_ && !failed);
})(typeof globalThis !== 'undefined' ? globalThis : this);
