/* GENERATED from src/halter-audio.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What the player hears of a halter (Its voice 7.333). Browser only; it plays, and never writes the battle.

   halter-sound.ts has the models and what the battle's men hear. This gives the same to the player's speakers:

   IN THE AIR   each halter that can be heard has its own rotors (HalterRotors, run by an AudioWorklet from the class's
                own text), told its shaft speed and its airspeed as the battle has them every frame (d.rpm, its velocity).
                What comes out goes through a delay of its range over the speed of sound, so what is heard is what it
                did that long ago, and its pitch bends as the range changes: the Doppler shift is the delay's own, not
                a figure applied to it. Then the air's dulling with range, the ear's side, and the place's own sound.
                How loud: its level at a metre (S.halterLevel: the law the men hear it by) through the same ear as every
                other sound (soundscape.ts heard). The model's own output already rises as the cube of its speed; most
                of that is taken out again, since the ear's placing has the level in it, and a share is left (`dyn`) so
                that stopping itself is louder at the speakers than hovering, as it is.
   ON A HEAD    the renders, each from the battle's event that caused it (engine.ts events: halter.latched, halter.phase,
                halter.helmet, halter.done, halter.torn) at the moment drawn. The seating is the battle's timetable
                (S.halterSeatPlan): a burr at each place on bone, a screw at each that is not. A sound that goes on is
                kept placed as the listener moves, and is cut off when what makes it is (torn off him, shot, gone).

   All through the player's bus, as the rest. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const SIM = root.CinderSim && root.CinderSim.Simulation, AM = root.CinderAmbience, E = root.CinderEngine;
  if (!SIM || !SIM.halterVoices || !SIM.halterModel || !AM || !AM.add || !AM.buffer) return;
  const V = SIM.halterVoices, HL = SIM.halterModel, HV = HL.voice, K = SIM.droneModel.kinds.halter;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const A = HV.page = {
    volume: .55,          // at the hover, heard clearly (the other drones' loops play at 0.5)
    dyn: .3,              // the share of the rotors' own loudness left in what is played (above)
    wet: .2,              // into the place's own sound
    variants: 2, stats: { voices: 0, shots: 0, cut: 0 },
  };
  function player()      { try { return typeof audio !== 'undefined' && audio && audio.player && (typeof audioOn === 'undefined' || audioOn) ? audio : null; } catch (e) { return null; } }

  /* ---- the worklet: the rotors' own class, and a processor round it ------------------------------------------------- */
  let URL_      = null, failed = false; const loading = new WeakSet();
  if (typeof Blob === 'function' && typeof URL !== 'undefined' && URL.createObjectURL && typeof AudioWorkletNode !== 'undefined') {
    try {
      URL_ = URL.createObjectURL(new Blob([V.Rotors.toString() +
        '\nclass CinderHalter extends AudioWorkletProcessor{static get parameterDescriptors(){return [{name:"rpm",defaultValue:0,minValue:0,maxValue:40000,automationRate:"k-rate"},{name:"air",defaultValue:0,minValue:0,maxValue:90,automationRate:"k-rate"}];}' +
        'constructor(o){super();this.K=new HalterRotors(sampleRate,(o.processorOptions&&o.processorOptions.seed)||1);this.dead=false;this.port.onmessage=e=>{if(e.data==="stop")this.dead=true;};}' +
        'process(inp,out,P){const O=out[0];if(O&&O[0])this.K.run(O[0],O[0].length,P.rpm[0],P.air[0]);return !this.dead;}}' +
        '\nregisterProcessor("cinder-halter",CinderHalter);'], { type: 'text/javascript' }));
      if (root.CinderTap && root.CinderTap.worklet) root.CinderTap.worklet(URL_);      // the gallery's microphone loads it into its own context
    } catch (e) { URL_ = null; }
  }

  /* ---- in the air ---------------------------------------------------------------------------------------------------- */
  const VO = new Map();                               // a halter's id -> its voice
  function make(au     , d     ) {
    const ac = au.ac, pl = au.player;
    if (!URL_ || failed || !ac.audioWorklet) return null;
    let node     ;
    try { node = new AudioWorkletNode(ac, 'cinder-halter', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1], processorOptions: { seed: 977 + (d.id | 0) * 131 } }); }
    catch (e) { if (!loading.has(ac)) { loading.add(ac); ac.audioWorklet.addModule(URL_).then(() => { }, () => { failed = true; }); } return null; }
    const delay = ac.createDelay(4), lp = ac.createBiquadFilter(), g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(), send = ac.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 9000; g.gain.value = 0; send.gain.value = A.wet;
    node.connect(delay); delay.connect(lp); lp.connect(g); g.connect(pan); pan.connect(pl.bus);
    try { if (pl.envBus) { g.connect(send); send.connect(pl.envBus(pl.environment)); } } catch (e) { }
    A.stats.voices++;
    return { ctx: ac, node, delay, lp, g, pan, send, fresh: true, quietAt: null };
  }
  function drop(v     ) { try { v.node.port.postMessage('stop'); v.node.disconnect(); v.delay.disconnect(); v.lp.disconnect(); v.g.disconnect(); v.pan.disconnect(); v.send.disconnect(); } catch (e) { } }
  function air(au     , sim     , SS     ) {
    const D = sim.drones, ac = au.ac, t = ac.currentTime, seen = new Set();
    if (D && D.list) for (const d of D.list) {
      if (d.kind !== 'halter' || d.state === 'GONE' || d.state === 'DOWN') continue;
      const rpm = d.quiet ? 0 : d.rpm || 0, v = Math.hypot(d.vx || 0, d.vy || 0, d.vz || 0);
      let vo = VO.get(d.id);
      const pl = HV.on && (rpm > 200 || v > 4) ? SS.heard({ x: d.x, y: d.y, z: d.z }, SIM.halterLevel(d), .004, d.z) : null;
      if (!pl && !vo) continue;
      if (vo && vo.ctx !== ac) { drop(vo); VO.delete(d.id); vo = null; }
      if (!vo) { if (!pl) continue; vo = make(au, d); if (!vo) continue; VO.set(d.id, vo); }
      seen.add(d.id);
      vo.node.parameters.get('rpm').setTargetAtTime(rpm, t, .008);
      vo.node.parameters.get('air').setTargetAtTime(v, t, .03);
      if (!pl) { vo.g.gain.setTargetAtTime(0, t, .05); continue; }
      const rel = Math.max(.02, V.Rotors.rel(rpm, v)), far = Math.min(3.9, pl.distance / 343);
      vo.g.gain.setTargetAtTime(clamp(A.volume * pl.audible * Math.pow(rel, A.dyn) / rel, 0, 40), t, .03);
      if (vo.fresh) { vo.delay.delayTime.setValueAtTime(far, t); vo.fresh = false; } else vo.delay.delayTime.setTargetAtTime(far, t, .08);
      vo.lp.frequency.setTargetAtTime(clamp(16000 / (1 + pl.distance / 60), 900, 16000), t, .1);
      if (vo.pan.pan) vo.pan.pan.setTargetAtTime(clamp(pl.pan, -1, 1) * .8, t, .1);
    }
    for (const [id, vo] of VO) {
      if (seen.has(id)) { vo.quietAt = null; continue; }
      if (vo.quietAt == null) { vo.quietAt = t; try { vo.g.gain.setTargetAtTime(0, t, .05); vo.node.parameters.get('rpm').setTargetAtTime(0, t, .05); } catch (e) { } }
      else if (t - vo.quietAt > 1 || vo.ctx !== ac) { drop(vo); VO.delete(id); }
    }
  }

  /* ---- on a head ----------------------------------------------------------------------------------------------------- */
  const ST      = { sim: null, seq: 0, due: [], live: [], was: new Map(), torn: new Map() };
  /* One render, placed: at {x, y, z}, dB at a metre, o the render's own options. Returns what is playing, to be kept
     placed and cut off (of: the halter it belongs to). */
  function shot(au     , SS     , kind        , seed        , o     , at     , dB        , of     , vol         ) {
    const pl = SS.heard(at, dB, .005, at.z);
    const variant = (seed >>> 0) % A.variants, key = 'halter-' + kind + '-' + variant + (o ? '-' + Object.keys(o).sort().map((k) => k + ':' + (typeof o[k] === 'number' ? Math.round(o[k] * 10) / 10 : o[k] ? 1 : 0)).join(',') : '');
    const b = AM.buffer(key, (sr        ) => V.MAKE[kind](sr, 11 + variant * 7919, o || {}));
    /* a long one is started even unheard: the listener may come to it */
    if (!pl && b.duration < 2) return null;
    const ac = au.ac, P = au.player, src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(), send = ac.createGain();
    src.buffer = b; lp.type = 'lowpass'; send.gain.value = A.wet;
    src.connect(lp); lp.connect(g); g.connect(pan); pan.connect(P.bus);
    try { if (P.envBus) { g.connect(send); send.connect(P.envBus(P.environment)); } } catch (e) { }
    const s      = { src, lp, g, pan, send, at, dB, of, vol: vol != null ? vol : .9, ctx: ac, end: ac.currentTime + b.duration + 4, kind };
    place(s, pl, ac.currentTime, true);
    src.start(ac.currentTime + (pl ? Math.min(3.9, pl.distance / 343) : 0));
    src.onended = () => { s.done = true; };
    ST.live.push(s); A.stats.shots++;
    return s;
  }
  function place(s     , pl     , t        , now          ) {
    const gv = pl ? clamp(s.vol * pl.audible, 0, 1) : 0, f = pl ? clamp(16000 / (1 + pl.distance / 45), 900, 16000) : 2000, pv = pl ? clamp(pl.pan, -1, 1) * .8 : 0;
    if (now) { s.g.gain.value = gv; s.lp.frequency.value = f; if (s.pan.pan) s.pan.pan.value = pv; return; }
    s.g.gain.setTargetAtTime(gv, t, .08); s.lp.frequency.setTargetAtTime(f, t, .15); if (s.pan.pan) s.pan.pan.setTargetAtTime(pv, t, .12);
  }
  function cut(of     , t        ) {
    for (const s of ST.live) if (s.of === of && !s.done && !s.cut) { s.cut = true; A.stats.cut++; try { s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, .012); s.src.stop(t + .08); } catch (e) { } }
    ST.due = ST.due.filter((q     ) => q.of !== of);
  }
  const headOf = (sim     , u     ) => { const h = SIM.halterHead ? SIM.halterHead(sim, u, {}) : null; return h ? { x: h.x, y: h.y, z: h.z } : { x: u.x, y: u.y, z: (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + 1.6 }; };
  const manOf = (sim     , id     ) => id == null ? null : sim.unitById ? sim.unitById(id) : sim.units[id];
  const later = (t        , of     , fn            ) => { ST.due.push({ t, of, fn }); };
  function events(au     , sim     , SS     , now        ) {
    const D = sim.drones, L = HV.level, N = HL.install;
    if (ST.sim !== sim) {
      ST.sim = sim; ST.due = []; ST.was = new Map(); ST.torn = new Map();
      const all = E.since(sim, 0); ST.seq = all.length ? all[all.length - 1].seq : 0;
      for (const s of ST.live) { try { s.src.stop(); } catch (e) { } } ST.live = [];
    }
    for (const ev of E.since(sim, ST.seq)) {
      if (ev.t > now) break;
      ST.seq = ev.seq;
      if (ev.type.slice(0, 7) !== 'halter.' || now - ev.t > .4 || !ev.data) continue;
      const q = ev.data, d = D && D.list ? D.list.find((x     ) => x.id === q.drone) : null, u = manOf(sim, q.man);
      if (!d || !u) continue;
      const at = headOf(sim, u), seed = (d.id | 0) * 7 + (u.id | 0), bare = !!(u.headgear === 'none' || (u.helm && u.helm.off)), I = d.inst;
      const under = I && I.helmet && !bare ? HV.under : 0;
      if (ev.type === 'halter.latched') {
        shot(au, SS, 'touch', seed, { bare, v: d.touch && d.touch.v != null ? Math.round(d.touch.v * 2) / 2 : 1.5 }, at, bare ? L.touchBare : L.touch, d.id);
        later(ev.t + .06, d.id, () => shot(au, SS, 'legs', seed, { dur: N.grip }, at, L.legs, d.id));
      } else if (ev.type === 'halter.phase') {
        if (q.phase === 'LIFT') later(ev.t + N.lift - .55, d.id, () => shot(au, SS, 'strap', seed, { dur: .5 }, at, L.strap, d.id));
        else if (q.phase === 'STILL') shot(au, SS, 'still', seed, null, at, L.still - under, d.id);
        else if (q.phase === 'REACH' && I && I.sites) {
          const n = Math.max(1, I.sites.length), all = N.reach * Math.sqrt(n), each = all * (n > 1 ? .6 : .9);
          for (let k = 0; k < n; k++) later(ev.t + (n > 1 ? k * (all - each) / (n - 1) : 0), d.id, () => shot(au, SS, 'arm', seed + k, { dur: Math.round(each * 10) / 10 }, at, L.arm - under, d.id));
        } else if (q.phase === 'SEAT' && I && I.sites) {
          for (const p of SIM.halterSeatPlan(I.sites)) later(ev.t + p.t0, d.id, () => shot(au, SS, p.bone ? 'drill' : 'drive', seed + p.site.length, { dur: Math.round((p.dur - .35) * 10) / 10, under: under > 0 }, at, (p.bone ? L.drill : L.drive), d.id));
        }
      } else if (ev.type === 'halter.helmet') {
        const h = u.helmetLost, soft = SS.surfaceAt ? !/hard|floor|rubble|gravel/.test(String(SS.surfaceAt(h ? h.x : u.x, h ? h.y : u.y))) : true;
        later(ev.t + .5, null, () => shot(au, SS, 'helmetDrop', seed, { soft }, { x: h ? h.x : u.x, y: h ? h.y : u.y, z: (sim.heightAt ? sim.heightAt(u.x, u.y) : 0) + .1 }, L.helmetDrop, null));
      } else if (ev.type === 'halter.torn') {
        cut(d.id, au.ac.currentTime); ST.torn.set(d.id, ev.t);
        const by = manOf(sim, q.by) || u;
        shot(au, SS, 'tear', seed, { helmet: !!(u.helmetLost && Math.abs(u.helmetLost.at - ev.t) < .2) }, at, L.tear, null);
        if (q.smashed) later(ev.t + .55, null, () => shot(au, SS, 'smash', seed, null, { x: by.x + .6, y: by.y, z: (sim.heightAt ? sim.heightAt(by.x, by.y) : 0) + .1 }, L.smash, null));
      }
    }
    /* it lets go of a man it was on (he is dead, broken, or it has done with him): seen as its state changing */
    if (D && D.list) for (const d of D.list) {
      if (d.kind !== 'halter') continue;
      const was = ST.was.get(d.id), on = d.state === 'ON' ? d.on : null;
      if (was != null && on == null) {
        const u = manOf(sim, was), torn = now - (ST.torn.get(d.id) ?? -9) < 1;
        cut(d.id, au.ac.currentTime);
        if (u && !torn && d.state !== 'GONE') shot(au, SS, 'release', (d.id | 0) * 7, null, headOf(sim, u), L.release, null);
      }
      ST.was.set(d.id, on);
    }
    /* what was set for later, now */
    if (ST.due.length) { const run = ST.due.filter((q     ) => q.t <= now); if (run.length) { ST.due = ST.due.filter((q     ) => q.t > now); for (const q of run) { try { q.fn(); } catch (e) { } } } }
    /* what is still playing, kept where it is from where the listener is now */
    const t = au.ac.currentTime;
    for (const s of ST.live) { if (s.done || s.cut || s.ctx !== au.ac) continue; if (t > s.end) { s.done = true; continue; } if (s.src.buffer.duration > 1.5) place(s, SS.heard(s.at, s.dB, .005, s.at.z), t); }
    if (ST.live.length > 24 || ST.live.some((s     ) => s.done)) ST.live = ST.live.filter((s     ) => !s.done && s.ctx === au.ac);
  }

  AM.add(function () {
    const au = player(), sim = root.sim, SS = root.CinderSoundscape;
    if (!au || !sim || !SS || !SS.heard || !E) return;
    if (!sim.drones || !(sim.drones.halters || VO.size || ST.live.length)) return;
    try {
      const TW = root.CinderTween, now = TW && TW.valid ? TW.time : sim.time;
      air(au, sim, SS);
      if (HV.on) events(au, sim, SS, now);
    } catch (e) { if (!ST.warned) { ST.warned = true; console.warn('halter-audio:', e); } }
  });
  root.CinderHalterAudio = { A, ST, VO, on: () => !!(HV.on && URL_ && !failed) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
