/* GENERATED from src/shot-timer.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* shot-timer.ts (The timer): a shot timer, a range's. A box on the bench that gives the start signal after a random wait,
   then times each shot it hears from that signal by its own microphone: a string of times, the first and the splits, as
   practical shooting and police and forces' close-quarter training time a man.

   WHAT THE BATTLE ALREADY HAD, used as it stands:
     the beep       its one model of a beeper (beeps.ts, S.beepModel): a device is a transducer, a drive, a level at a metre
                    and a pattern; an event pattern's beeps are set down at their own times; the battle's men hear each by
                    the tone's own law and the page voices it (soundscape.js beepsHeard, gunaudio.js renderBeep)
     the report     every shot and burst through the battle's one sound hook (P.sound, P.blast), its peak at a metre by the
                    gun (sound-level.ts SND.peaks: a carbine 157 dB, a pistol 154) and its energy (the battle's own: the
                    report's level over a tenth of a second is its peak less 13 dB)
     the room       a lined building's acoustics (sound-level.ts P.roomAcoustics: its box, each surface's share of the
                    pressure it sends back, the room's absorption and its reverberation time by Eyring): the range house
     the surfaces   the battle's things, boxes of a material (sim.objects): a berm, a wall, a shed
     the range      its benches (firing-range.ts), first person's look and keys there (range-ui.ts)
   WHAT IS ADDED: the timer (a thing on a bench, sim.shotTimers), its start beep (a device of the beep model) and its ear
   (what each report gives its microphone, and when).

   THE TIMER
     pressed        by a man within reach (P.shotTimerPress). Standing by, it waits a random 1 to 4 s (as range officers
                    give the start: NROI), drawn from the timer and the string, never the battle's stream; then it beeps,
                    and its clock runs from the beep's start. Pressed while it waits, it stands down; while it runs, the
                    string ends; at rest, a new string.
     its beep       a piezo in its top at 2.5 kHz (a common timer's), EST 100 dB at a metre (makers give 105 to 110 dB at a
                    distance they do not give), 0.4 s (EST; makers let it be set). It is deaf through its own beep.
     its ear        a microphone and a threshold. The first sound over the threshold is a shot; then it is deaf for its
                    echo time, so that the shot's own echoes are not shots, and listens again. Eight settings of the
                    threshold, from 136 dB peak at the first to 108 at the eighth, the fourth the factory's (EST: 4 dB a
                    step; makers give eight to sixteen settings and no levels). The echo time 0.02 to 0.13 s, the
                    factory's 0.10 (makers: 0.10 a good start outdoors, 0.13 at an indoor range).
     what it hears  of each report, its peak:
                      the direct sound, falling as the distance (20 log r) and the air's 0.005 dB a metre, at r / c;
                      each surface's echo, as from the report mirrored in that surface (an image source), over the longer
                      path, less what the surface takes (20 log of its pressure reflection, sqrt(1 - a)), at path / c;
                      in a room, the room's tail, the diffuse sound the report leaves, by its mean (EST: a detector's
                      envelope smooths the tail's dense peaks):
                        L(t) = SEL + 10 log10(16 pi / A') + 10 log10(13.82 / T) - 60 t / T
                      SEL the report's energy at a metre (its level over a tenth of a second, less 10 dB), A' = -S ln(1 - a)
                      the room's absorption by Eyring (m2), T its reverberation time (s).
                    A room's surfaces are its own box (roomAcoustics). Outside, the faces of the battle's things big enough
                    to send a shot's sound back (each side at least a metre: a smaller face the sound goes round, EST), the
                    first reflection only. Through a building's shell, the battle's 10 dB (sound-level.ts shellLoss). Whose
                    shot it was the timer cannot tell: a neighbour's report is a shot to it. Between the bays of the range
                    house the booths' partitions are not walls to the battle's sound (one room, the hall), and are not to
                    the timer either (EST: a partition takes some 20 dB off the direct path at 2 kHz, but the floor's and
                    the ceiling's echoes go round it).
     what it keeps  the string: each shot's time from the beep, to the hundredth below (as its display cuts it); at most
                    99 shots (EST) and 99.99 s (its display). Each count keeps what made it (src: 'direct', a surface's
                    name, 'tail') and whose report (by), for the measures: the timer itself knows only the time.

   THE CONTRACT
     S.shotTimerModel                       the figures (TM below)
     sim.shotTimers                         [{id, key, o, x, y, z, b, sens, echo, state: 'idle'|'wait'|'run'|'done', tb,
                                              shots: [{t, L, src, by}], n, by}]
     sim.shotTimerLay(x, y, z, opts?)       a timer standing at (x, y), its foot z over the ground there -> the timer
     sim.shotTimerPress(u, T)               the button -> {ok, words, state, delay?}
     sim.shotTimerSet(T, {sens?, echo?})    its settings -> the timer
     sim.shotTimerRead(T)                   -> {state, sens, echo, threshold, n, first, last, splits, shots, wait, running}
     sim.shotTimerAt(x, y, r)               the nearest timer within r, or null
     sim.shotTimerHear(rep)                 a report to every listening timer: rep {x, y, z, t, pk, sel, by?, b?}
   Deterministic: nothing is drawn from the battle's stream; a timer is processed in time order whatever reads it. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM || !SIM.Simulation || !SIM.Simulation.beepModel) return;
  const S = SIM.Simulation, P = S.prototype, BEEP = S.beepModel, M = BEEP.math, DM = root.CinderDMath || Math;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const log10 = (x        ) => DM.log10(x);

  const TM      = S.shotTimerModel = {
    on: true,
    delay: [1, 4],              // s: the random wait after "standby" (NROI)
    beep: .4,                   // s: the start signal (EST)
    sens: { top: 140, step: 4, n: 8, factory: 4 },          // threshold (dB peak) = top - step x setting (EST)
    echo: { factory: .10, min: .02, max: .13, step: .01 },  // s
    limit: 99.99, most: 99,     // s, shots: its display and its memory (EST)
    reach: 1.5,                 // m: a man presses it from where he stands
    c: 343,                     // m/s
    air: .005,                  // dB/m: the air at 1 kHz, the battle's law's
    mic: .03,                   // m: its microphone over its foot
    /* a report's mouth over a man's feet, by how he stands (m, EST: a shouldered muzzle) */
    muzzle: { standing: 1.45, crouched: 1.0, kneeling: 1.0, prone: .3 },
    face: 1,                    // m: a face of a thing smaller than this either way sends nothing back (EST)
    within: 150,                // m: things farther than this send back nothing over the eighth setting (EST)
    hears: 400,                 // m: a report from farther reaches no setting (EST: 160 dB less 52 dB of distance and 2 of air)
    absorb: { sand: .4, earth: .4 },   // a berm's loose earth at 500 Hz to 1 kHz (EST); the rest is sound-level.ts's
    stats: { reports: 0, counts: 0, echoes: 0, tails: 0, strings: 0 },
  };

  /* ---- the start signal, a device of the beep model: a small bender behind the box's grille, driven from its logic at
     the tone its maker set (EST) ---- */
  BEEP.transducers.timer = { kind: 'piezo', f0: 2500, Q: 6, fH: 2900, QH: 1.5, nl: [-18, -15], modes: [[3.89, -16]] };
  BEEP.devices.shottimer = { tr: 'timer', drive: 'square', f: 2500, L1: 100, tol: [.02, 0, 1], pat: 'start', out: 'air', era: 'modern', tells: null };
  BEEP.patterns.start = { event: true, segs: [[0, TM.beep]] };

  const listOf = (sim     )        => sim.shotTimers || (sim.shotTimers = []);
  const thrOf = (T     ) => TM.sens.top - TM.sens.step * T.sens;
  /* a timer is one of the range's own, by its place in the list or as itself: anything else (a man handed in by
     mistake) is no timer, and pressing it must not write a timer's state over him (his `seen` became a number) */
  const timerOf = (sim     , T     ) => { const L = listOf(sim); return typeof T === 'number' ? L[T] : L.includes(T) ? T : null; };
  const groundAt = (sim     , x        , y        ) => (sim.heightAt ? sim.heightAt(x, y) || 0 : 0);
  const SND = () => S.soundLevelModel || {};
  const absorbOf = (m     ) => { const A = SND().absorb || {}; return TM.absorb[m] != null ? TM.absorb[m] : A[m] != null ? A[m] : .05; };
  function listening(sim     )       { sim._timersOn = listOf(sim).filter((T     ) => T.state === 'wait' || T.state === 'run').length; }
  function sounderOf(sim     , T     )      {
    const s = M.sounder(sim, T.key, 'shottimer', { t: 'o', id: T.id });
    s.x = T.x; s.y = T.y; s.z = T.z; s.indoor = T.b != null;
    return s;
  }

  P.shotTimerLay = function (           x        , y        , z        , opts      )      {
    if (!TM.on || !M.fits(this, BEEP.devices.shottimer)) return null;
    const L = listOf(this), id = L.length;
    const o = this.object(x, y, .07, .12, .03, 'wood', 40, z || 0);
    o.drawnBy = (opts && opts.drawnBy) || 'range'; o.rangeLook = 'timer'; o.label = (opts && opts.label) || 'Shot timer'; o.shotTimer = id;
    const b = this.buildingAt ? this.buildingAt(x, y) : null;
    const T      = { id, key: 'timer:' + id, o, x, y, z: groundAt(this, x, y) + (z || 0) + TM.mic, b: b ? b.id : null, bo: b || null,
      sens: TM.sens.factory, echo: TM.echo.factory, state: 'idle', t0: 0, tb: 0, shots: []         , q: []         , tails: []         ,
      lock: -1e9, seen: -1e9, n: 0, by: null };
    L.push(T);
    return T;
  };
  P.shotTimerAt = function (           x        , y        , r        )      {
    let best      = null, bd = r;
    for (const T of listOf(this)) { const d = Math.hypot(T.x - x, T.y - y); if (d <= bd) { bd = d; best = T; } }
    return best;
  };
  P.shotTimerSet = function (           T     , o     )      {
    T = timerOf(this, T);
    if (!T || !o) return T;
    if (o.sens != null) T.sens = clamp(Math.round(o.sens), 1, TM.sens.n);
    if (o.echo != null) T.echo = +clamp(Math.round(o.echo / TM.echo.step) * TM.echo.step, TM.echo.min, TM.echo.max).toFixed(2);
    return T;
  };
  P.shotTimerPress = function (           u     , T     )      {
    T = timerOf(this, T);
    if (!T) return { ok: false, words: 'there is no timer there' };
    if (u && Math.hypot(u.x - T.x, u.y - T.y) > TM.reach) return { ok: false, words: 'the timer is out of his reach' };
    const now = this.time;
    if (T.state === 'wait') {
      T.state = 'idle';
      const s = sounderOf(this, T); s.ev = s.ev.filter((g     ) => g[0] < now);
      listening(this);
      return { ok: true, words: 'the timer stood down', state: T.state };
    }
    if (T.state === 'run') { finish(this, T, now); return { ok: true, words: summary(T), state: T.state }; }
    /* a new string: its wait drawn from the timer and the string's number; the building it stands in, as the ground is now
       (a range lays its benches before the house round them) */
    T.n++; TM.stats.strings++;
    const b = this.buildingAt ? this.buildingAt(T.x, T.y) : null; T.b = b ? b.id : null; T.bo = b || null;
    const d = TM.delay[0] + (TM.delay[1] - TM.delay[0]) * M.hh(M.idn(T.key), 7919 + T.n);
    T.t0 = now; T.tb = now + d; T.state = 'wait'; T.shots = []; T.q = []; T.tails = []; T.lock = -1e9; T.seen = -1e9; T.by = u ? u.id : null;
    const s = sounderOf(this, T); s.ev.push([T.tb, TM.beep, s.f, s.f, null, 0]);
    listening(this);
    return { ok: true, words: 'standby', state: T.state, delay: d };
  };
  P.shotTimerRead = function (           T     )      {
    T = timerOf(this, T);
    if (!T) return null;
    const t = T.shots.map((q     ) => q.t), splits = t.slice(1).map((v        , i        ) => +(v - t[i]).toFixed(2));
    return { state: T.state, sens: T.sens, echo: T.echo, threshold: thrOf(T), n: t.length, first: t.length ? t[0] : null, last: t.length ? t[t.length - 1] : null,
      splits, shots: T.shots.slice(), wait: T.state === 'wait' ? Math.max(0, T.tb - this.time) : 0, running: T.state === 'run' ? Math.max(0, this.time - T.tb) : null };
  };
  function summary(T     )         {
    const n = T.shots.length;
    if (!n) return 'no shots on the timer';
    const last = T.shots[n - 1].t, first = T.shots[0].t;
    return n + (n === 1 ? ' shot' : ' shots') + ', first ' + first.toFixed(2) + ' s' + (n > 1 ? ', last ' + last.toFixed(2) + ' s, split ' + (last - T.shots[n - 2].t).toFixed(2) : '');
  }

  /* ---- its ear ---------------------------------------------------------------------------------------------------- */
  /* What a report gives one timer's microphone: [time, peak dB, what, whose], and in a room its tail [t, L0, dB/s]. */
  function arrivals(sim     , T     , rep     )       {
    const c = TM.c, open = T.tb + TM.beep, close = T.tb + TM.limit;
    const put = (path        , L        , src        ) => {
      const t = rep.t + path / c;
      if (t >= open && t <= close) T.q.push([t, L, src, rep.by]);
    };
    const r = Math.max(.05, Math.hypot(T.x - rep.x, T.y - rep.y, T.z - rep.z));
    /* through a shell: out of the building it was made in, into the one the timer is in (the battle's 10 dB each) */
    const shellLoss = (SND().shellLoss && SND().shellLoss.windowsOpen) || 10;
    const shells = rep.b === T.b ? 0 : (rep.b != null ? 1 : 0) + (T.b != null ? 1 : 0);
    const Ld = r < 50 || !sim.soundLevelAt ? rep.pk - 20 * log10(r) - TM.air * r : sim.soundLevelAt(rep.pk, rep.x, rep.y, T.x, T.y);
    put(r, Ld - shells * shellLoss, 'direct');
    if (T.b != null && rep.b === T.b) {
      /* in its room: the box's six faces, mirrored, and the room's tail */
      const A = T.bo && sim.roomAcoustics ? sim.roomAcoustics(T.bo) : null;
      if (!A) return;
      const g = groundAt(sim, T.x, T.y);
      const faces        = [['floor', 2, g, A.refl.floor], ['ceiling', 2, g + A.h, A.refl.ceiling],
        ['wall', 0, A.x0, A.refl.walls], ['wall', 0, A.x1, A.refl.walls], ['wall', 1, A.y0, A.refl.walls], ['wall', 1, A.y1, A.refl.walls]];
      const src = [rep.x, rep.y, rep.z], mic = [T.x, T.y, T.z];
      for (const [name, k, at, rho] of faces) {
        const im = src.slice(); im[k] = 2 * at - src[k];
        const path = Math.hypot(mic[0] - im[0], mic[1] - im[1], mic[2] - im[2]);
        put(path, rep.pk - 20 * log10(path) + 20 * log10(rho) - TM.air * path, name);
      }
      const Ae = -A.S * DM.ln(1 - A.alpha);
      T.tails.push([rep.t, rep.sel + 10 * log10(16 * Math.PI / Ae) + 10 * log10(13.82 / A.rt), 60 / A.rt]);
      return;
    }
    if (T.b != null || rep.b != null) return;
    /* outside: the faces of the battle's things, upright and square to the map (a turned thing is passed over), each
       echo's two legs clear of every other thing (a wall's far side is behind its near one) */
    const near        = [];
    for (const o of sim.objects || []) {
      if (!o || !(o.hp > 0) || o.angle || o.rangeLook === 'timer') continue;
      const hw = (o.w || 0) / 2, hd = (o.d || 0) / 2;
      if (Math.abs(o.x - T.x) > TM.within + hw || Math.abs(o.y - T.y) > TM.within + hd || !((o.h || 0) >= .3)) continue;
      near.push(o);
    }
    for (const o of near) {
      const hw = (o.w || 0) / 2, hd = (o.d || 0) / 2;
      if (!((o.h || 0) >= TM.face)) continue;
      const z0 = groundAt(sim, o.x, o.y) + (o.z || 0), z1 = z0 + o.h, rho = Math.sqrt(1 - absorbOf(o.material));
      for (const k of [0, 1]) {
        const span = k === 0 ? 2 * hd : 2 * hw;
        if (span < TM.face) continue;
        for (const sgn of [-1, 1]) {
          const at = (k === 0 ? o.x : o.y) + sgn * (k === 0 ? hw : hd);
          const sv = k === 0 ? rep.x : rep.y, mv = k === 0 ? T.x : T.y;
          if ((sv - at) * sgn <= 0 || (mv - at) * sgn <= 0) continue;          // both before the face
          const ix = k === 0 ? 2 * at - rep.x : rep.x, iy = k === 1 ? 2 * at - rep.y : rep.y, iz = rep.z;
          const f = ((k === 0 ? at - ix : at - iy)) / ((k === 0 ? T.x - ix : T.y - iy) || 1e-9);
          const along = k === 0 ? iy + f * (T.y - iy) : ix + f * (T.x - ix), hz = iz + f * (T.z - iz);
          const lo = k === 0 ? o.y - hd : o.x - hw, hi = k === 0 ? o.y + hd : o.x + hw;
          if (along < lo || along > hi || hz < z0 || hz > z1) continue;       // the mirror point is off the face
          const path = Math.hypot(T.x - ix, T.y - iy, T.z - iz);
          if (path > 2 * TM.within) continue;
          const px = k === 0 ? at : along, py = k === 0 ? along : at;
          if (blocked(sim, near, o, rep.x, rep.y, rep.z, px, py, hz) || blocked(sim, near, o, px, py, hz, T.x, T.y, T.z)) continue;
          put(path, rep.pk - 20 * log10(path) + 20 * log10(rho) - TM.air * path, o.label || o.rangeLook || o.material || 'thing');
        }
      }
    }
  }
  /* Does the segment from a to b pass through a thing other than `skip` (its box: the slabs of its three axes)? */
  function blocked(sim     , near       , skip     , ax        , ay        , az        , bx        , by        , bz        )          {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    for (const o of near) {
      if (o === skip) continue;
      const hw = (o.w || 0) / 2, hd = (o.d || 0) / 2, z0 = groundAt(sim, o.x, o.y) + (o.z || 0);
      let t0 = 0, t1 = 1, out = false;
      const slab = (p        , d        , lo        , hi        ) => {
        if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) out = true; return; }
        let u0 = (lo - p) / d, u1 = (hi - p) / d;
        if (u0 > u1) { const w = u0; u0 = u1; u1 = w; }
        if (u0 > t0) t0 = u0; if (u1 < t1) t1 = u1;
        if (t0 > t1) out = true;
      };
      slab(ax, dx, o.x - hw, o.x + hw); if (out) continue;
      slab(ay, dy, o.y - hd, o.y + hd); if (out) continue;
      slab(az, dz, z0, z0 + (o.h || 0)); if (out) continue;
      if (t1 > 1e-6 && t0 < 1 - 1e-6) return true;
    }
    return false;
  }
  P.shotTimerHear = function (           rep     )       {
    if (!TM.on || !(this._timersOn > 0)) return;
    TM.stats.reports++;
    for (const T of listOf(this)) {
      if (T.state !== 'wait' && T.state !== 'run') continue;
      if (Math.abs(T.x - rep.x) > TM.hears || Math.abs(T.y - rep.y) > TM.hears) continue;
      arrivals(this, T, rep);
    }
  };
  /* The room's tail at t, every report's together (their energies add) */
  function tailAt(T     , t        )         {
    let e = 0;
    for (const q of T.tails) if (t > q[0]) e += DM.pow(10, (q[1] - q[2] * (t - q[0])) / 10);
    return e > 0 ? 10 * log10(e) : -1e9;
  }
  function count(T     , h     )       {
    if (T.shots.length >= TM.most) return;
    T.shots.push({ t: Math.floor((h[0] - T.tb) * 100 + 1e-6) / 100, L: Math.round(h[1] * 10) / 10, src: h[2], by: h[3] });
    TM.stats.counts++;
    if (h[2] === 'tail') TM.stats.tails++; else if (h[2] !== 'direct') TM.stats.echoes++;
  }
  /* What it counts, up to `upTo`, in time order: when it wakes from its deafness the tail may still be over the threshold
     (counted then); else the first arrival over the threshold after it woke. */
  function listen(sim     , T     , upTo        )       {
    const thr = thrOf(T), q = T.q;
    if (q.length > 1) q.sort((a     , b     ) => a[0] - b[0]);
    for (let guard = 0; guard < 500; guard++) {
      let h      = null;
      if (T.lock > T.seen && T.lock <= upTo) {
        T.seen = T.lock;
        const L = tailAt(T, T.lock);
        if (L >= thr) h = [T.lock, L, 'tail', null];
      }
      if (!h) {
        while (q.length && (q[0][0] < T.lock || (q[0][0] <= upTo && q[0][1] < thr))) q.shift();
        if (q.length && q[0][0] <= upTo) h = q.shift();
      }
      if (!h) break;
      count(T, h);
      T.lock = h[0] + T.echo;
    }
    if (T.tails.length) T.tails = T.tails.filter((x     ) => x[1] - x[2] * (upTo - x[0]) > 60);
  }
  function finish(sim     , T     , t        )       {
    listen(sim, T, t);
    T.state = 'done'; T.q = []; T.tails = [];
    listening(sim);
  }

  /* ---- the battle's reports, at its one sound hook (as the meadow's insects and the calls hear them): asked of a point
     and the gun's own record, never of the man (asking with him ensures his gun, which re-arms a man whose role has
     changed: test-engine-60-parity) ---- */
  function peakOf(type        , p     )         {
    const L = SND(), W = S.weaponProfiles || {}, id = p && ((p.gun && p.gun.weaponId) || p.weaponId);
    const w = id ? W[id] : null;
    let pk = w && w.sound && L.peaks && L.peaks[w.sound] != null ? L.peaks[w.sound] : null;
    if (pk == null) { const B = L.peakByType || {}; pk = B[(w && w.pistol) || (p && (p.activeSlot === 'secondary' || p.weapon === 'PISTOL')) ? 'pistol' : type] || B.rifle || 157; }
    return pk - (p && p.suppressor ? (L.suppressor || 24) : 0);
  }
  function mouthOf(sim     , p     )         {
    const H = TM.muzzle, k = p && (p.posture || p.stance);
    return groundAt(sim, p.x, p.y) + (k && H[k] != null ? H[k] : H.standing);
  }
  function report(sim     , p     , pk        )       {
    const b = sim.buildingAt ? sim.buildingAt(p.x, p.y) : null, short = SND().shortReport || 13;
    sim.shotTimerHear({ x: p.x, y: p.y, z: mouthOf(sim, p), t: sim.time, pk, sel: pk - short - 10, by: typeof p.id === 'number' ? p.id : null, b: b ? b.id : null });
  }
  const baseSound = P.sound;
  if (baseSound) P.sound = function (           type     , p     ) {
    const r = baseSound.apply(this, arguments       );
    if (TM.on && p && this._timersOn > 0 && (type === 'rifle' || type === 'mg' || type === 'cannon' || type === 'rocket')) {
      const L = SND(), pk = type === 'rifle' || type === 'mg' ? peakOf(type, p) : ((L.levels && L.levels[type]) || 160) + (L.shortReport || 13);
      report(this, p, pk);
    }
    return r;
  };
  const baseBlast = P.blast;
  if (baseBlast) P.blast = function (           p     ) {
    const r = baseBlast.apply(this, arguments       );
    if (TM.on && p && this._timersOn > 0 && this.soundSourceLevel) {
      const s = this.soundSourceLevel('blast', { x: p.x, y: p.y, indoor: false, blastScale: p.blastScale });
      if (s) report(this, { x: p.x, y: p.y, posture: 'prone' }, s.L1 + (SND().shortReport || 13));
    }
    return r;
  };

  /* ---- the system: each running timer's ear, in time order, and its wait run out ---- */
  function step(sim     )       {
    const now = sim.time;
    for (const T of sim.shotTimers) {
      if (T.state === 'wait' && now >= T.tb) T.state = 'run';
      if (T.state !== 'run') continue;
      listen(sim, T, now);
      if (now >= T.tb + TM.limit || T.shots.length >= TM.most) finish(sim, T, now);
    }
  }
  if (root.CinderEngine) root.CinderEngine.system({
    name: 'shotTimers', reads: ['sound', 'objects', 'buildings'], writes: ['shotTimers'], every: .05,
    when: (sim     ) => TM.on && sim._timersOn > 0,
    run(sim     ) { step(sim); },
  });

  S.shotTimerMath = { thrOf, tailAt, listen, arrivals, peakOf, summary };
})(typeof globalThis !== 'undefined' ? globalThis : this);
