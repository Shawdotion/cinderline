/* GENERATED from src/halter-sound.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What a halter sounds like (Its voice 7.333): the battle's side, and the models themselves.

   Until this edition a halter in the air was the other drones' loop (drones-fx.ts: a sum of steady sines, pitched by
   playing it faster), and what it did on a man's head made no sound at all. Both are now made from the thing that
   makes them. Nothing here is recorded and nothing is a tone chosen by ear: each sound is a source (what is struck,
   what turns, what cuts), what that source rings (a duct, a case, a shell, a skull) at frequencies that stay where
   they are whatever the source does, and the unevenness the real thing has (blades that are not alike, a speed that
   wanders, teeth with their own errors).

   IN THE AIR (HalterRotors, one class: the page's AudioWorklet runs its own text, a test runs it in node).
     THE BLADES   four rotors of three blades in ducts. A blade makes sound where its load changes: as it crosses the arm
                  that holds its duct, and the two struts that hold its motor. Its load dips for as long as it is over
                  the obstacle (the obstacle's width over the blade's speed there) and the air hears the rate of change
                  of that force, a pulse down and up. So each rotor is a train of such pulses, nine a turn, not a note:
                  blade passing (584 Hz in the hover) and every multiple of it up to where the pulse's own length cuts
                  them off, which is higher the faster it turns. The dip is a share of the blade's load, which goes as
                  the square of its speed, and its rate as the speed again: the pressure goes as the cube of the speed,
                  18 dB for a doubling, or 30 dB for ten times the thrust. That is the law the men's ears use too (below).
                  The three blades are not quite alike nor quite evenly spaced (a line at the shaft's own rate between
                  the blade-pass lines), each crossing differs a little with the air it meets, and the four rotors
                  are each trimmed a little apart and wander as the controller works, so they beat.
     THE AIR OFF THEM  noise from the blades' trailing edges, a broad band whose middle rises with the tip's speed and
                  whose strength goes as its fifth power, louder as each blade comes round (the buzz).
     THE MOTORS   fourteen poles: a whine at fourteen and at forty-two times the shaft, faint.
     THE DUCTS    a short wide pipe open at both ends rings at about c / 2(L + 1.2 a): 975 Hz for these, and at twice
                  that; the spine and arms have their own (EST). These do not move with the rotors' speed.
     FALLING      with its rotors all but stopped what is left is the air over its legs and duct lips: a band about
                  0.2 v / d (Strouhal), 430 Hz at 26 m/s, its pressure as the cube of the speed (EST 52 dB at a metre
                  at 26 m/s: 28 under the hover).
   ON HIS HEAD (the renders below; halter-audio.ts plays them from the battle's own events).
     touch        1.4 kg on a helmet (a damped shell on its pads) or on a skull, and the four hooks finding the rim.
     legs         four geared servos closing against the load: teeth striking at the mesh's rate, slowing to a stall.
     strap        a chin strap dragged through its buckle and let go; the helmet on the ground a moment after.
     still        a spring-driven arm to his neck, and the charge that goes with it.
     arm          a lighter servo, an arm unfolding to its place.
     drill        at a place on bone: a burr at 40 000 turns free, its pitch sagging as it bites and wavering with the
                  feed, harder in the skull's two tables than in what is between them, running free for an instant as
                  it comes through, and stopped by its clutch. Then what it came to put there is driven in and locked.
     drive        at the nape or the neck there is no bone: a screw drives it in.
     release, tear, smash   its hooks let go; forced off him, its gears driven backwards; broken on the ground.

   WHAT THE BATTLE HEARS OF IT (one world: the page plays what the men hear).
     - A halter's level at a metre is the hover's (drones.ts noise) and 30 dB for each tenfold of thrust, with the air's
       noise under it. The men hear a drone inside a range (air-guard.ts droneHeard); for a kind that gives its own
       (DR.kinds.halter.range) that range is the level's, and the halter keeps its thrust under what the nearest man
       would hear by the same law (halter.ts). Until this edition both took loudness as the thrust itself (20 dB a
       tenfold), which had it 13 dB too loud as it fell and 6 dB too quiet as it stopped itself.
     - What it does on a head is heard by the men near enough (the same threshold, the same din and deafness): the
       first time, it takes a man's eyes there (senses.ts startle), and from there his own sight and the hands of 7.330
       do the rest. While the drill is in a man it wears on those who hear it, more on his own section and on a man
       who knows what it is (people.ts stress). The town and the infected are given it as any other sound
       (sound-level.ts soundEvent).

   The levels (dB at a metre) are EST throughout. No Math.random: a seed makes each take, so a replay sounds the same. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim, S = SIM && SIM.Simulation;
  if (!S || !S.halterModel) return;
  const HL = S.halterModel, P = S.prototype, DR = S.droneModel, FM = S.droneFlightModel, E = root.CinderEngine;
  const clamp = (v        , a        , b        ) => v < a ? a : v > b ? b : v;
  const TAU = Math.PI * 2;

  /* ---- in the air -------------------------------------------------------------------------------------------------- */
  /* One halter's four rotors and the air over it, sample by sample. Its own text is the page's worklet (halter-audio.ts),
     so it uses nothing outside itself. run(out, n, rpm, air): rpm the shaft speed its flight has it at (drone-flight.ts
     d.rpm), air its speed through the air (m/s). Out: the hover is an RMS of about 0.1; everything else by the laws above. */
  class HalterRotors {
                                                                                                                                      
                                                                                                                                        
                                                                                                                                                   
    constructor(sr     , seed     ) {
      this.sr = sr; this.s = (seed >>> 0) || 1;
      this.f0 = 11690 / 60;                                  // the shaft's rate in the hover, Hz
      /* what a blade crosses in a turn: where (a share of the turn), its half width (m), how much of the load it takes */
      this.ob = [[0, .007, 1], [.37, .0025, .34], [.71, .0025, .28]];
      this.rot = [];
      for (let k = 0; k < 4; k++) {
        const bo = [], ba = [], ev = [];
        for (let b = 0; b < 3; b++) { bo.push(b / 3 + (this.rnd() - .5) * .006); ba.push(1 + (this.rnd() - .5) * .12); }
        for (let b = 0; b < 3; b++) for (let o = 0; o < 3; o++) { let p = (this.ob[o][0] + k * .13 - bo[b]) % 1; if (p < 0) p += 1; ev.push([p, o, ba[b]]); }
        ev.sort((x, y) => x[0] - y[0]);
        this.rot.push({ ph: this.rnd(), f: 0, trim: (this.rnd() - .5) * .03, w: 0, ev, i: 0 });
        const r = this.rot[k]; while (r.i < ev.length && ev[r.i][0] < r.ph) r.i++;
      }
      this.acc = new Float32Array(256); this.pos = 0;
      /* what rings: the duct's two, the frame's two (Hz, Q, share); these stay where they are */
      const res = [[975, 3.5, .9], [1950, 5, .35], [420, 9, .22], [1310, 12, .18]];
      this.bz = []; this.st = new Float64Array(res.length * 4);
      for (const [f, q, g] of res) { const w = 2 * Math.PI * Math.min(f, sr * .45) / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al; this.bz.push(al / a0, -2 * Math.cos(w) / a0, (1 - al) / a0, g); }
      this.bb = [0, 0]; this.fl = [0, 0]; this.rum = 0;
      this.ks = 1 - Math.exp(-1 / (sr * .012));              // the rotors' speed follows what is asked in 12 ms
      this.kw = 1 - Math.exp(-16 * 2 * Math.PI * 4 / sr);    // the wander's corner, 4 Hz (worked every 16 samples)
      this.wd = .006 / (Math.sqrt(this.kw / (2 - this.kw)) * .577);   // so that it wanders by 0.6 % (one sd)
      this.tick = 0; this.idle = 0; this.fm = 0; this.av = 0;
    }
    rnd() { let s = this.s; s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; this.s = s; return s / 4294967296; }
    /* How loud it is against the hover (a ratio of pressures), by the laws above: what the men's ears and the page's
       placing both go by, and what run() gives (a test holds the two together). */
    static rel(rpm        , air        ) { const a = Math.max(0, rpm) / 11690, v = Math.max(0, air) / 26; return Math.sqrt(a * a * a * a * a * a + .0016 * v * v * v * v * v * v); }
    run(out     , n        , rpm        , air        ) {
      const sr = this.sr, acc = this.acc, rot = this.rot, f0 = this.f0, bz = this.bz, st = this.st, nb = bz.length >> 2;
      if (!(rpm > 60) && !(air > 1.5) && this.fm < 1 && this.av < .5) { if (this.idle > 300) { for (let i = 0; i < n; i++) out[i] = 0; return; } this.idle += n; } else this.idle = 0;
      const want = Math.max(0, rpm || 0) / 60, CAL = .2125, LA = 52, TAU = 6.283185307179586;   // (its own: this text runs alone in the worklet)
      for (let i = 0; i < n; i++) {
        if ((this.tick++ & 15) === 0) for (let k = 0; k < 4; k++) { const r = rot[k]; r.w += this.kw * ((this.rnd() * 2 - 1) * this.wd - r.w); }
        this.av += (Math.max(0, air || 0) - this.av) * this.ks;
        let fsum = 0, whine = 0;
        for (let k = 0; k < 4; k++) {
          const r = rot[k];
          r.f += (want * (1 + r.trim + r.w) - r.f) * this.ks;
          const f = r.f; fsum += f;
          if (f < 3) continue;
          const d = f / sr; let a = r.ph, b = a + d;
          for (;;) {
            while (r.i < 9 && r.ev[r.i][0] < b) {
              const e = r.ev[r.i++], o = this.ob[e[1]];
              /* the pulse: as long as the blade is over the obstacle, at three quarters of the radius */
              const sg = Math.min(12, Math.max(1, o[1] / (TAU * f * .064) / 1.2 * sr)), c = LA + (e[0] - a) / d + (this.rnd() - .5) * .004 / d;
              const A = o[2] * e[2] * (1 + (this.rnd() - .5) * .16) * (f / f0) * (f / f0) / (sg * sg), j0 = Math.ceil(c - 4 * sg), j1 = Math.floor(c + 4 * sg), q = -.5 / (sg * sg);
              for (let j = j0 > 0 ? j0 : 0; j <= j1; j++) { const x = j - c; acc[(this.pos + j) & 255] -= A * x * Math.exp(q * x * x) * 3.6; }
            }
            if (b >= 1) { a -= 1; b -= 1; r.i = 0; continue; }
            break;
          }
          r.ph = b;
          const m = (f / f0) * (f / f0) * (1 + .3 * Math.cos(TAU * b));
          whine += m * (.6 * Math.sin(TAU * 14 * b) + (42 * f < .45 * sr ? Math.sin(TAU * 42 * b) : 0));
        }
        const fm = this.fm = fsum / 4, g = fm / f0;
        /* the air off the blades: a band about the tip's speed, as its 2.5th power in pressure, louder as a blade comes round */
        const nz = this.rnd() * 2 - 1, F = 2 * Math.sin(Math.PI * Math.min(2800 * g, sr / 6.5) / sr);
        let lo = this.bb[0], bd = this.bb[1]; lo += F * bd; bd += F * (nz - lo - 1.1 * bd); this.bb[0] = lo; this.bb[1] = bd;
        const air1 = bd * g * g * Math.sqrt(g) * (1 + .5 * Math.cos(TAU * 3 * rot[0].ph)) * 1.9;
        /* the air over the thing itself as it falls */
        const v = this.av / 26, nz2 = this.rnd() * 2 - 1, F2 = 2 * Math.sin(Math.PI * Math.min(sr / 7, Math.max(60, .2 * this.av / .012)) / sr);
        let lo2 = this.fl[0], bd2 = this.fl[1]; lo2 += F2 * bd2; bd2 += F2 * (nz2 - lo2 - 1.4 * bd2); this.fl[0] = lo2; this.fl[1] = bd2;
        this.rum += .02 * (nz2 - this.rum);
        const flow = (bd2 * .55 + this.rum * 2.2) * v * v * v * .185;
        const x = acc[this.pos] + air1 + whine * .05 + flow; acc[this.pos] = 0; this.pos = (this.pos + 1) & 255;
        let y = x * .55;
        for (let q = 0; q < nb; q++) {
          const c = q << 2, o = q << 2, b0 = bz[c], a1 = bz[c + 1], a2 = bz[c + 2];
          const yy = b0 * (x - st[o + 1]) - a1 * st[o + 2] - a2 * st[o + 3];
          st[o + 1] = st[o]; st[o] = x; st[o + 3] = st[o + 2]; st[o + 2] = yy; y += yy * bz[c + 3];
        }
        out[i] = y * CAL;
      }
    }
  }

  /* ---- on his head: the renders ------------------------------------------------------------------------------------- */
  function rngOf(seed     ) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  /* a pulse of force as the air hears it (down and up), laid in at a fraction of a sample: nothing above what the rate carries */
  function pulse(out              , c        , sg        , A        ) {
    if (sg < 1) sg = 1;
    const j0 = Math.max(0, Math.ceil(c - 4 * sg)), j1 = Math.min(out.length - 1, Math.floor(c + 4 * sg)), q = -.5 / (sg * sg), k = A / sg * 1.65;
    for (let j = j0; j <= j1; j++) { const x = j - c; out[j] -= k * x / sg * Math.exp(q * x * x); }
  }
  /* Teeth striking: one mesh of a gear train from t0 for dur, at the rate f(t) (Hz) and the load a(t). Each tooth has
     its own error, the same every turn of its wheel, and no two strikes are quite alike. */
  function mesh(out              , sr        , r              , t0        , dur        , f                       , a                       , teeth        , sharp        ) {
    const err = []; for (let k = 0; k < teeth; k++) err.push(1 + (r() - .5) * .7);
    let ph = r(), k = 0; const i0 = Math.round(t0 * sr), n = Math.round(dur * sr);
    for (let i = 0; i < n; i++) {
      const t = i / sr, fi = f(t); if (!(fi > 6)) continue;
      const d = fi / sr; ph += d;
      if (ph >= 1) { ph -= 1; k = (k + 1) % teeth; pulse(out, i0 + i - ph / d + (r() - .5) * .08 / d, sharp * sr / fi, a(t) * err[k] * (1 + (r() - .5) * .3)); }
    }
  }
  /* What a struck thing does after: each of its modes dying at its own rate, from i0 */
  function struck(out              , sr        , r              , t0        , modes            , amp        ) {
    const i0 = Math.round(t0 * sr);
    for (const [f, tau, a] of modes) {
      const ff = f * (1 + (r() - .5) * .04), n = Math.min(out.length - i0, Math.round(tau * 7 * sr)), ph = r() * .6, w = TAU * ff / sr, on = Math.max(2, Math.round(sr * .25 / ff));
      for (let i = 0; i < n; i++) out[i0 + i] += amp * a * Math.sin(w * i + ph) * Math.exp(-i / (tau * sr)) * (i < on ? i / on : 1);
    }
  }
  /* a short rush of noise from t0: a contact's own texture */
  function burst(out              , sr        , r              , t0        , tau        , amp        , lpHz        ) {
    const i0 = Math.round(t0 * sr), n = Math.min(out.length - i0, Math.round(tau * 6 * sr)), k = 1 - Math.exp(-TAU * lpHz / sr); let y = 0;
    for (let i = 0; i < n; i++) { y += k * ((r() * 2 - 1) - y); out[i0 + i] += amp * y * Math.exp(-i / (tau * sr)); }
  }
  /* What it is in: a body's own resonances (Hz, Q, share), which stay where they are; `dry` of the sound as it was */
  function rings(x              , sr        , res            , dry        ) {
    const out = new Float32Array(x.length); for (let i = 0; i < x.length; i++) out[i] = x[i] * dry;
    for (const [f, q, g] of res) {
      const w = TAU * Math.min(f, sr * .45) / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0;
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < x.length; i++) { const xi = x[i], y = b0 * (xi - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = xi; y2 = y1; y1 = y; out[i] += y * g; }
    }
    return out;
  }
  function lowpass(x              , sr        , hz        , poles         ) {
    const k = 1 - Math.exp(-TAU * hz / sr);
    for (let p = 0; p < (poles || 1); p++) { let y = 0; for (let i = 0; i < x.length; i++) { y += k * (x[i] - y); x[i] = y; } }
    return x;
  }
  function peak(x              , to        ) { let m = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > m) m = a; } const k = m > 0 ? to / m : 0; for (let i = 0; i < x.length; i++) x[i] *= k; return x; }
  const buf = (sr        , secs        ) => new Float32Array(Math.round(sr * secs));
  /* a servo's case (nylon, a few centimetres): what its gears ring */
  const CASE = [[1700, 6, .8], [2900, 8, .7], [4600, 7, .5]], ARMCASE = [[2600, 7, .7], [4100, 9, .7], [6300, 8, .45]];
  /* a helmet's shell on its pads, a bare skull under its scalp, a burr's handpiece: [Hz, the time it dies in (s), share] */
  const SHELL = [[140, .03, .9], [620, .018, 1], [1150, .014, .7], [1870, .01, .5], [2900, .007, .3]], SKULL = [[110, .04, 1], [900, .006, .5], [1500, .005, .3]];
  const HOOK = [[3200, .004, 1], [5100, .003, .7], [7400, .002, .4]];
  /* a servo closing against a load, from t0: free in 40 ms, slowing as the load comes on, stalled at the end. Three
     meshes, each a quarter of the last one's rate. `free` its first mesh's rate with nothing on it (Hz). */
  function servo(out              , sr        , r              , t0        , dur        , free        , amp        ) {
    const f1 = free * (1 + (r() - .5) * .08);
    /* its speed is never quite steady under a load: a slow wander of a couple of per cent, worked out 200 times a second */
    const wn = Math.ceil(dur * 200) + 2, wand = new Float32Array(wn); { let a = 0, b = 0; for (let i = 0; i < wn; i++) { a += .12 * ((r() * 2 - 1) - a); b += .12 * (a - b); wand[i] = b * .22; } }
    const sp = (t        ) => { const u = t / dur, w = t * 200, wi = w | 0; return Math.min(1, t / .04) * (1 - .62 * u * u) * (u > .93 ? Math.max(0, (1 - u) / .07) : 1) * (1 + wand[wi] + (wand[wi + 1] - wand[wi]) * (w - wi)); };
    const ld = (t        ) => { const u = t / dur; return amp * (.35 + .65 * u) * (u > .93 ? Math.max(0, (1 - u) / .07) : 1); };
    mesh(out, sr, r, t0, dur, (t) => f1 * sp(t), (t) => ld(t) * .55, 9, .1);
    mesh(out, sr, r, t0, dur, (t) => f1 / 4.2 * sp(t), ld, 11, .09);
    mesh(out, sr, r, t0, dur, (t) => f1 / 17.6 * sp(t), (t) => ld(t) * 1.3, 13, .07);
  }

  const MAKE      = {
    /* it lands: o.bare (no helmet), o.v its speed against his head (m/s) */
    touch(sr        , seed        , o     ) {
      const r = rngOf(seed), x = buf(sr, .42), v = clamp((o && o.v != null ? o.v : 1.5) / 2.5, .25, 1.2), bare = !!(o && o.bare);
      struck(x, sr, r, .004, bare ? SKULL : SHELL, v);
      burst(x, sr, r, .004, .004, v * (bare ? .5 : .9), bare ? 900 : 2600);
      for (let k = 0; k < 4; k++) { const t = .03 + k * .016 + r() * .02; struck(x, sr, r, t, HOOK, .28 + r() * .12); burst(x, sr, r, t, .0012, .3, 6000); }
      return peak(x, .9);
    },
    /* its legs close: o.dur (s) */
    legs(sr        , seed        , o     ) {
      const r = rngOf(seed), dur = o && o.dur || 1.2, x = buf(sr, dur + .25);
      for (let k = 0; k < 4; k++) servo(x, sr, r, .01 + r() * .05, dur - .08 - r() * .06, 3900, 1);
      const y = rings(x, sr, CASE, .35);
      /* the hooks bite as each stalls */
      for (let k = 0; k < 4; k++) { const t = dur - .1 + r() * .12; struck(y, sr, r, t, HOOK, .5 + r() * .3); burst(y, sr, r, t, .0015, .5, 5000); }
      return peak(y, .9);
    },
    /* a chin strap dragged through its buckle until it lets go, as its rotors pull: o.dur (s) */
    strap(sr        , seed        , o     ) {
      const r = rngOf(seed), dur = o && o.dur || .5, x = buf(sr, dur + .2);
      /* webbing through a buckle sticks and slips: bursts that come faster as it goes, then the tail whips free */
      let t = .02, gap = .03;
      while (t < dur - .06) { burst(x, sr, r, t, .003 + r() * .003, .35 + r() * .4, 5200); t += gap * (.7 + r() * .6); gap = Math.max(.004, gap * .9); }
      burst(x, sr, r, dur - .05, .02, 1, 7000);
      struck(x, sr, r, dur - .045, [[2100, .005, 1], [3900, .004, .7], [6200, .003, .5]], .8);
      const y = rings(x, sr, [[2400, 2, .8], [4300, 2.5, .6]], .5);
      return peak(y, .9);
    },
    /* his helmet on the ground: o.soft (earth, grass, snow) */
    helmetDrop(sr        , seed        , o     ) {
      const r = rngOf(seed), x = buf(sr, .9), soft = !!(o && o.soft);
      let t = .005, a = 1;
      for (let k = 0; k < (soft ? 2 : 3); k++) {
        struck(x, sr, r, t, [[95, .03, soft ? 1.2 : .6], [540, .02, 1], [1020, .016, .8], [1760, .011, .6], [2650, .008, soft ? .15 : .45]], a);
        burst(x, sr, r, t, .006, a * (soft ? .35 : .8), soft ? 1200 : 4200);
        t += (soft ? .16 : .22) * a + .05; a *= soft ? .25 : .42;
      }
      return peak(x, .9);
    },
    /* an arm to his neck, sprung, and the charge that goes with it */
    still(sr        , seed        ) {
      const r = rngOf(seed), x = buf(sr, 1.15);
      /* the converter charging: its transformer sings as the voltage comes up, a little rough */
      const n = Math.round(.52 * sr); let ph = 0, lf = 0;
      for (let i = 0; i < n; i++) { const u = i / n; lf += .002 * ((r() * 2 - 1) - lf); ph += (3600 + 5200 * u * u) * (1 + lf * 1.5) / sr; const s = Math.sin(TAU * ph); x[Math.round(.02 * sr) + i] += .07 * u * (s + .3 * s * s * s); }
      /* the arm let go: its plunger on its stop */
      struck(x, sr, r, .56, [[1250, .008, 1], [2600, .006, .8], [4400, .004, .5], [320, .02, .6]], .9);
      burst(x, sr, r, .56, .002, .8, 5000);
      /* the charge going: the output stage ticking */
      let t = .6; while (t < 1.02) { struck(x, sr, r, t, [[2900, .0015, 1], [5200, .001, .6]], .16 + r() * .05); t += .0108 * (1 + (r() - .5) * .08); }
      return peak(x, .9);
    },
    /* an arm unfolds to its place: o.dur (s) */
    arm(sr        , seed        , o     ) {
      const r = rngOf(seed), dur = o && o.dur || 1.1, x = buf(sr, dur + .15);
      servo(x, sr, r, .01, dur - .05, 5200, 1);
      const y = rings(x, sr, ARMCASE, .3);
      struck(y, sr, r, dur - .03, [[2300, .004, 1], [3800, .003, .6]], .35);
      return peak(y, .9);
    },
    /* A burr through bone, then what it came to put there driven in and locked. o.dur the whole of it (s); o.under: under
       a helmet's shell. What the burr's speed does is the sound: free at 40 000 turns (667 Hz, its six flutes passing at
       4 kHz), down to about seven tenths of that in the hard bone and wavering with the feed, easier in the middle
       layer, free for an instant as it comes through, then its clutch lets go and it runs down. */
    drill(sr        , seed        , o     ) {
      const r = rngOf(seed), dur = clamp(o && o.dur || 8, 4, 30), x = buf(sr, dur + .3), n = Math.round(dur * sr);
      const tArm = .9, tCut = dur * .62, tDown = .3, tIn = dur - tArm - tCut - tDown - .15;
      /* the load on it through the cut (0 none, 1 the hard bone): outer table, the layer between, inner table, through */
      const a1 = tArm + .12, e1 = a1 + tCut * .42, e2 = e1 + tCut * .2, e3 = tArm + tCut;
      let feed = 0, ff = 0, sp = 0, ph = 0, k6 = 0, chat = 0;
      const flute = []; for (let k = 0; k < 6; k++) flute.push(1 + (r() - .5) * .5);
      const kf = 1 - Math.exp(-TAU * 1.7 / sr), kg = 1 - Math.exp(-TAU * 9 / sr), ksp = 1 - Math.exp(-1 / (sr * .035)); let grab = 0;
      const cut = new Float32Array(x.length), mot = new Float32Array(x.length);
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const w0 = r() * 2 - 1;
        ff += kf * (w0 - ff); feed += kf * (ff - feed); grab += kg * (w0 - grab);     // the feed's pressure, drifting; and the burr catching, quicker
        let load = 0;
        if (t > a1 && t < e3) load = (t < e1 ? 1 : t < e2 ? .45 : 1) * clamp(1 + feed * 30 + grab * 2.2, .4, 1.45) * Math.min(1, (t - a1) / .08);
        const on = t > tArm && t < e3 + .09 ? 1 : 0;
        if (on) sp += ksp * (1 - .3 * Math.min(1.3, load) - sp); else if (t > e3) sp *= 1 - 1 / (sr * tDown * .35);
        const f = 667 * sp; if (f < 8) continue;
        ph += f / sr;
        /* each flute's bite into the bone, and the grit of it */
        const fph = ph * 6, kk = Math.floor(fph);
        if (kk !== k6) { k6 = kk; if (load > 0) pulse(cut, i - (fph - kk) / (6 * f / sr), .07 * sr / (6 * f), load * flute[kk % 6] * (1 + (r() - .5) * .7)); }
        chat += .35 * ((r() * 2 - 1) - chat);
        cut[i] += chat * load * (t > e1 && t < e2 ? .9 : .5) * (.6 + .4 * Math.sin(TAU * fph));
        /* the motor: once a turn, and its own high whine */
        if (ph >= 1) { ph -= 1; k6 = -1; pulse(mot, i - ph / (f / sr), .14 * sr / f, .5 + load * .3); }
        mot[i] += .035 * sp * Math.sin(TAU * 9 * ph) + .02 * sp * Math.sin(TAU * 27 * ph);
      }
      /* the handpiece rings what the motor does; the skull rings what the burr does to it */
      const a = rings(mot, sr, [[2400, 7, .9], [3700, 9, .8], [6100, 8, .5]], .5), b = rings(cut, sr, [[760, 2.2, 1.1], [1240, 3, .9], [2700, 4, .5], [4100, 5, .35]], .35);
      for (let i = 0; i < x.length; i++) x[i] = a[i] * .8 + b[i];
      /* before it: the arm brought onto the place; after: driven in on its screw, and locked */
      const pre = new Float32Array(x.length); servo(pre, sr, r, .02, tArm - .1, 5200, .5);
      const post = new Float32Array(x.length); const t0 = e3 + tDown + .1; servo(post, sr, r, t0, Math.max(.4, tIn), 2400, .6);
      const p2 = rings(pre, sr, ARMCASE, .3), p3 = rings(post, sr, CASE, .3);
      let mx = 0; for (let i = 0; i < x.length; i++) mx = Math.max(mx, Math.abs(x[i]));
      let mp = 0; for (let i = 0; i < x.length; i++) mp = Math.max(mp, Math.abs(p2[i]), Math.abs(p3[i]));
      for (let i = 0; i < x.length; i++) x[i] = x[i] / (mx || 1) + (p2[i] + p3[i]) / (mp || 1) * .3;
      struck(x, sr, r, t0 + Math.max(.4, tIn) + .04, [[1900, .005, 1], [3300, .004, .8], [5600, .003, .5]], .4);
      if (o && o.under) lowpass(x, sr, 2600, 2);
      return peak(x, .9);
    },
    /* no bone there (the nape, the neck): driven in on its screw, and locked. o.dur (s) */
    drive(sr        , seed        , o     ) {
      const r = rngOf(seed), dur = clamp(o && o.dur || 6, 2, 30), x = buf(sr, dur + .2);
      servo(x, sr, r, .02, .8, 5200, .5);
      servo(x, sr, r, 1, dur - 1.3, 2400, 1);
      const y = rings(x, sr, CASE, .3);
      struck(y, sr, r, dur - .2, [[1900, .005, 1], [3300, .004, .8], [5600, .003, .5]], .7);
      if (o && o.under) lowpass(y, sr, 2600, 2);
      return peak(y, .9);
    },
    /* it lets go of him: four hooks sprung open */
    release(sr        , seed        ) {
      const r = rngOf(seed), x = buf(sr, .4);
      for (let k = 0; k < 4; k++) { const t = .01 + k * .02 + r() * .03; struck(x, sr, r, t, HOOK, .6 + r() * .3); struck(x, sr, r, t, [[410, .03, .5], [830, .02, .3]], .5); burst(x, sr, r, t, .002, .4, 5000); }
      return peak(x, .9);
    },
    /* forced off him: its hooks dragged over the shell or the scalp, its gears driven backwards. o.helmet: off with his helmet */
    tear(sr        , seed        , o     ) {
      const r = rngOf(seed), x = buf(sr, .6);
      for (let k = 0; k < 4; k++) { const t0 = .01 + r() * .05, d = .16 + r() * .08; mesh(x, sr, r, t0, d, (t) => 300 + 1500 * (t / d), (t) => 1 - .5 * t / d, 11, .1); }
      const y = rings(x, sr, CASE, .4);
      for (let k = 0; k < 4; k++) { const t = .2 + r() * .12; struck(y, sr, r, t, HOOK, .8); burst(y, sr, r, t, .004, .7, o && o.helmet ? 2500 : 5000); }
      return peak(y, .9);
    },
    /* broken on the ground: the body down, carbon cracking, a duct ring loose */
    smash(sr        , seed        ) {
      const r = rngOf(seed), x = buf(sr, .9);
      struck(x, sr, r, .005, [[85, .05, 1.2], [230, .03, .8]], 1); burst(x, sr, r, .005, .012, 1, 1800);
      for (let k = 0; k < 3; k++) { const t = .012 + r() * .05; burst(x, sr, r, t, .0025, .9, 9000); struck(x, sr, r, t, [[3100, .004, 1], [4700, .003, .8], [7900, .002, .6]], .6); }
      struck(x, sr, r, .09, [[1420, .09, .5], [2260, .06, .35], [3550, .04, .2]], .5);
      let t = .16; for (let k = 0; k < 6; k++) { struck(x, sr, r, t, HOOK, .25 * Math.pow(.7, k)); t += .05 + r() * .08; }
      return peak(x, .9);
    },
  };

  /* ---- the model's own numbers ---------------------------------------------------------------------------------------- */
  const V = HL.voice = {
    on: true,
    slope: 30,                                       // dB for ten times the thrust (the cube of the rotors' speed)
    flow: { level: 52, at: 26 },                     // dB at a metre of the air over it at so many m/s (EST), as the sixth power
    /* dB at a metre (EST) */
    level: { touch: 78, touchBare: 70, legs: 62, strap: 66, helmetDrop: 74, still: 64, arm: 55, drill: 72, drive: 56, release: 60, tear: 70, smash: 80 },
    under: 6,                                        // dB a helmet's shell takes from what is done beneath it
    /* the seating at one place: the shares of its time in bringing the arm on, working, and driving in and locking */
    seat: { bone: ['crown', 'templeL', 'templeR', 'mastoidL', 'mastoidR', 'occiput'] },
    /* what hearing the drill in a man does to those who hear it: stress a second at its nearest, the more for his own
       section and for a man who knows what it is */
    dread: { rate: .004, section: 1.6, knows: 1.5 },
    every: .5, stats: { heard: 0, events: 0 },
  }       ;
  const KH = DR.kinds.halter, ROT = FM.FLY.halter.rotor;
  /* (above) how far a halter is heard: the hover's range, by its level against the hover's */
  KH.range = function (d     ) {
    if (!V.on) return KH.hear * (d.loud != null ? d.loud : 1);
    const a = Math.pow(Math.max(0, d.loud || 0), V.slope / 20), v = Math.hypot(d.vx || 0, d.vy || 0, d.vz || 0) / V.flow.at, f = Math.pow(10, (V.flow.level - KH.noise) / 20) * v * v * v;
    return KH.hear * Math.sqrt(a * a + f * f);
  };
  /* its level at a metre (dB), for the page to place it by */
  S.halterLevel = function (d     ) { return KH.noise + 20 * Math.log10(Math.max(1e-4, KH.range(d) / KH.hear)); };
  /* the most thrust (in weights) that is not heard at `up` metres, by the same law: what its hush keeps under */
  HL.hushThrust = function (up        ) { return V.on ? Math.pow(Math.max(0, up) / KH.hear, 20 / V.slope) : up / KH.hear; };

  /* THE SEATING'S TIMETABLE. The whole of it is the install's (HL.install.seat and seatMore, by how many places); each
     place has an equal share, in the order it reaches them. [{site, bone, t0, dur}], t from the phase's start. */
  S.halterSeatPlan = function (sites          ) {
    const N = HL.install, n = Math.max(1, sites.length), all = N.seat * (1 + N.seatMore * (n - 1)), each = all / n;
    return sites.map((k, i) => ({ site: k, bone: V.seat.bone.includes(k), t0: i * each, dur: each }));
  };
  /* What is sounding on a head now, for the men's ears: {kind, level} or null. */
  function sounding(d     )      {
    const I = d.inst; if (!I || d.state !== 'ON') return null;
    const under = I.helmet && !d.bare ? V.under : 0;
    if (I.phase === 'GRIP') return { kind: 'legs', level: V.level.legs };
    if (I.phase === 'REACH') return { kind: 'arm', level: V.level.arm - under };
    if (I.phase === 'SEAT' && I.sites) {
      for (const p of S.halterSeatPlan(I.sites)) if (I.t >= p.t0 && I.t < p.t0 + p.dur) return { kind: p.bone ? 'drill' : 'drive', level: (p.bone ? V.level.drill : V.level.drive) - under, site: p.site };
    }
    return null;
  }
  S.halterSounding = sounding;

  /* WHO HEARS IT. Every half second: what each halter on a head is doing is asked of the men within its range (the
     drones' own threshold: the hover's level at the hover's range; the same din, the same ears). */
  P.halterHeardStep = function () {
    const dt = V.every;
    const D = this.drones; if (!V.on || !D || !D.list) return;
    const thr = KH.noise - 20 * Math.log10(KH.hear), din = this.battleNoise ? Math.max(.35, 1 - this.battleNoise() * .12) : 1;
    for (const d of D.list) {
      if (d.kind !== 'halter' || d.on == null) continue;
      const s = sounding(d); if (!s) continue;
      const T = this.unitById ? this.unitById(d.on) : this.units[d.on]; if (!T) continue;
      const far = Math.pow(10, (s.level - thr) / 20) * din;
      /* the town and the infected, once a second */
      if (this.soundEvent && !(this.time - (d._sndAt || -9) < 1)) { d._sndAt = this.time; V.stats.events++; this.soundEvent('halter-' + s.kind, T.x, T.y, { L1: s.level, by: null }); }
      for (const u of this.units) {
        if (u === T || !u.alive || u.incapacitated || u.zombie || u.vehicle || u.turned) continue;
        if (this.factionKey && this.factionKey(u.team) === 'machines') continue;
        const h = Math.hypot(u.x - T.x, u.y - T.y); if (h > far) continue;
        const deaf = (this.time < (u.deafUntil || 0) ? .35 : 1) * (this.hearQuiet ? this.hearQuiet(u, 2500) : 1);
        if (h > far * deaf) continue;
        const first = !u.halterHeard || u.halterHeard.of !== d.id;
        if (first) { u.halterHeard = { at: this.time, of: d.id, man: T.id, kind: s.kind }; V.stats.heard++; this.startle?.(u, { x: T.x, y: T.y }, 'halter'); if (E) E.emit(this, 'halter.heard', { man: u.id, of: T.id, kind: s.kind, far: h }); }
        if (s.kind === 'drill') {
          const p = this.ensurePerson ? this.ensurePerson(u) : null;
          if (p) p.stress = clamp((p.stress || 0) + V.dread.rate * dt * (1 - h / (far * deaf)) * (T.squad === u.squad && u.team === T.team ? V.dread.section : 1) * (u.knowsTurned ? V.dread.knows : 1), 0, 1);
        }
      }
    }
  };
  if (S.soldierShape && S.soldierShape.fields) S.soldierShape.fields.push('halterHeard');
  if (E) E.system({ name: 'halter.heard', reads: ['drones', 'units'], writes: ['units', 'people', 'soundEvents'], every: V.every, when: (sim     ) => !!(sim.drones && sim.drones.halters), run(sim     ) { sim.halterHeardStep(); } });

  S.halterVoices = { Rotors: HalterRotors, MAKE, rngOf };
})(typeof globalThis !== 'undefined' ? globalThis : this);
