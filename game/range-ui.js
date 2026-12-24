/* GENERATED from src/range-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* range-ui.ts (The range): the range in the page. Input and drawing only: every act is the battle's (guns.ts), started
   through sim.playerGun as a player's E starts a lift (handle.ts).

   THE WAY IN       the play hub's THE RANGE: the range launched as every battle is (launchOperation: running at once),
                    and you put into the shooter at the tables in first person.
   THE KEYS         (first person, on the range; anything not named here is the first person's own)
     E              a gun you look at on a bench: take it up. With a gun in your hands: a magazine you look at on the
                    bench, into its well; a bench or table top you look at, lay the gun down there (on its side, muzzle
                    down the range). At the ammunition point: ask the NCO for magazines.
     R              load: a magazine in (from the bench you look at, else from your pouch), the bolt sent home on it, or
                    the action worked to chamber a round
     T              the magazine off: onto the bench you look at, else into your pouch
     Y              make it safe: magazine off, the action locked back, shown clear
     U              press check: a look into the chamber
     X              the safety: safe, semi, automatic
     I              hold it up and look it over: the mouse turns it; I, E or ESC lowers it
     ARROWS         the sight's turrets, a click a press (SHIFT: five): up and down, left and right
   THE VIEW         the gun's model comes up off the bench into your hands and goes down onto it again over the act's own
                    steps (pov-control.ts's frame, lent here); your support hand where the act has it (a magazine off
                    the bench, into the well, the bolt catch, the charging handle); the magazine out of the well when
                    there is none in, the bolt back when it is held; the card of the gun while you look it over. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  const Wn      = window       ;
  const SIM = () => Wn.CinderSim && Wn.CinderSim.Simulation;
  const PC = () => Wn.CinderPOVControl;
  const GLx = () => Wn.CinderGL;
  const sim = () => Wn.sim;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const smooth = (k        ) => { const c = clamp(k, 0, 1); return c * c * (3 - 2 * c); };

  /* ---- the way in ------------------------------------------------------------------------------------------------- */
  function go(spec      ) {
    const S = SIM(); if (!S || !S.firingRangeSettings || typeof Wn.launchOperation !== 'function') return;
    const seed = typeof Wn.freshSeed === 'function' ? Wn.freshSeed() : (Math.random() * 1e9) >>> 0;
    tookFor = null;
    Wn.launchOperation(seed, true, S.firingRangeSettings(spec || {}));
  }
  /* the shooter taken in first person once the range is up (and again if it is launched again) */
  let tookFor      = null;
  setInterval(() => {
    const s = sim();
    if (!s || !s.firingRange || tookFor === s) return;
    const u = s.firingRange.shooter;
    if (!u || !u.alive || !Wn.CinderPOV || !PC()) return;
    Wn.CinderPOV.enter(u);
    if (PC().take(u)) { tookFor = s; PC().note('The range. Walk to the tables (W A S D) and look at a gun: E takes it up.', 6000); }
  }, 400);

  /* ---- what he looks at ------------------------------------------------------------------------------------------- */
  function looked(u     )      {
    const s = sim(), r = PC() && PC().lookRay ? PC().lookRay() : null;
    if (!s || !r) return null;
    const L = s.lookHit ? s.lookHit(r.eye, r.dir, 2.6) : null;
    const it = s.rangeItemLookedAt ? s.rangeItemLookedAt(u, r.eye, r.dir) : null;
    const top = L && L.o && L.axis === 'z' && L.down && (L.o.rangeLook === 'bench' || L.o.rangeLook === 'table' || L.o.rangeLook === 'counter') ? L.o : null;
    return { r, L, it, top };
  }
  const W = () => { const S = SIM(); return S ? S.weaponProfiles : {}; };
  const nameOf = (id        ) => (W()[id] ? W()[id].name : id);
  const gunWords = (g     ) => nameOf(g.weaponId) + ' (' + (W()[g.weaponId] ? W()[g.weaponId].caliber : '') + ')';
  const S_ = (u     ) => u && u.gun;
  /* a sight or piece of kit by its name, and what E would do with it */
  const KIT_NAMES                         = { light: 'weapon light', torch: 'torch', laser: 'aiming laser', grip: 'fore-grip', bipod: 'bipod' };
  function sightName(id        )         { const M = SIM() && SIM().attachModel; return M && M.optics && M.optics[id] ? M.optics[id].name : KIT_NAMES[id] || id; }
  function sightWords(rec     , g     )         {
    const M = SIM() && SIM().attachModel, o = M && M.optics ? M.optics[rec.id] : null;
    const what = sightName(rec.id) + (o ? ' (' + (o.mag[0] === o.mag[1] ? o.mag[0] + '×' : o.mag[0] + '-' + o.mag[1] + '×') + ')' : '');
    if (!g) return what;
    const slot = o ? (o.kind === 'magnifier' ? 'magnifier' : 'optic') : rec.id;
    const ok = M && M.fits ? M.fits(g.weaponId, rec.id, slot === 'magnifier' ? (g.fit || {}).optic : null) : false;
    const G = Wn.CinderGuns && Wn.CinderGuns.model;
    return ok ? '{E} fit the ' + what + ' to the ' + nameOf(g.weaponId) + (G && G.holdOf ? ' (' + G.holdOf(g.weaponId, rec.id) + ')' : '') : 'The ' + what + ' does not go on the ' + nameOf(g.weaponId);
  }
  const MINE                          = { gunTake: true, gunPut: true, magOut: true, magIn: true, charge: true, lock: true, check: true };
  let checkSaid      = null;

  /* ---- (The timer) a shot timer on a bench: the one his look falls on within reach, its button and its settings ---- */
  function timerLooked(s     , u     )      {
    if (!s.shotTimers || !s.shotTimers.length) return null;
    const lk = looked(u), o = lk && lk.L && lk.L.o;
    return o && o.rangeLook === 'timer' && o.shotTimer != null ? s.shotTimers[o.shotTimer] : null;
  }
  function timerKey(s     , u     , T     , e     )      {
    const M = s.constructor.shotTimerModel;
    if (e.code === 'KeyE') {
      if (e.repeat) return true;
      if (u.hands) return 'His hands are busy.';
      const r = s.shotTimerPress(u, T);
      return r && r.words ? r.words.charAt(0).toUpperCase() + r.words.slice(1) + '.' : true;
    }
    if (T.state === 'wait' || T.state === 'run') return 'Not while it runs.';
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { s.shotTimerSet(T, { sens: T.sens + (e.code === 'ArrowUp' ? 1 : -1) }); return 'Sensitivity ' + T.sens + ' of ' + M.sens.n + ': a shot is ' + (M.sens.top - M.sens.step * T.sens) + ' dB at its microphone.'; }
    s.shotTimerSet(T, { echo: T.echo + (e.code === 'ArrowRight' ? 1 : -1) * M.echo.step });
    return 'Echo ' + T.echo.toFixed(2) + ' s: deaf that long after each shot it counts.';
  }
  /* what its display shows: standing by, running (the shots so far), or the string, its first and its splits */
  function timerWords(s     , T     )         {
    const r = s.shotTimerRead(T); if (!r) return '';
    const set = 'sens ' + r.sens + ' · echo ' + r.echo.toFixed(2) + ' s';
    if (r.state === 'idle') return 'ready · ' + set + '\nE start · ↑↓ sensitivity · ←→ echo';
    if (r.state === 'wait') return 'STANDBY…\n' + set;
    const head = (r.state === 'run' ? 'running ' + r.running.toFixed(1) + ' s · ' : '') + r.n + (r.n === 1 ? ' shot' : ' shots');
    if (!r.n) return head + '\n' + set;
    return head + ' · last ' + r.last.toFixed(2) + (r.splits.length ? ' · split ' + r.splits[r.splits.length - 1].toFixed(2) : '')
      + '\nfirst ' + r.first.toFixed(2) + (r.splits.length ? ' · splits ' + r.splits.slice(-6).map((v        ) => v.toFixed(2)).join(' ') : '') + '\n' + set;
  }

  /* ---- the keys --------------------------------------------------------------------------------------------------- */
  function onKey(u     , e     , C     )      {
    const s = sim();
    if (!s || !s.firingRange || !s.playerGun) return null;
    const code = e.code, g = S_(u);
    const ours = /^(KeyE|KeyR|KeyT|KeyY|KeyU|KeyX|KeyI|ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(code);
    if (!ours) return null;
    /* (The timer) a shot timer he looks at: E its button, the arrows its settings (shot-timer.ts) */
    if (code === 'KeyE' || /^Arrow/.test(code)) { const T = timerLooked(s, u); if (T) return timerKey(s, u, T, e); }
    if (code === 'KeyX' && !g) return null;
    if (/^Arrow/.test(code)) {
      if (!g) return null;
      const n = e.shiftKey ? 5 : 1;
      return s.gunDial(u, code === 'ArrowUp' ? n : code === 'ArrowDown' ? -n : 0, code === 'ArrowRight' ? n : code === 'ArrowLeft' ? -n : 0) + '.';
    }
    if (e.repeat) return true;
    if (u.hands && code !== 'KeyX') return 'His hands are busy.';
    const say = (r     ) => (r && r.words ? r.words.charAt(0).toUpperCase() + r.words.slice(1) + '.' : true);
    const lk = looked(u);
    switch (code) {
      case 'KeyE': {
        if (!g) {
          if (lk && lk.it && lk.it.gun) return say(s.playerGun(u, 'take', { item: lk.it }));
          if (lk && lk.it && lk.it.mag) return 'A magazine of the ' + nameOf(lk.it.mag.weaponId) + ', ' + lk.it.mag.n + ' rounds: take a gun up first.';
          if (lk && lk.it && lk.it.sight) return 'The ' + sightName(lk.it.sight.id) + ': take a gun up to fit it to.';
          if (s.rangeAsk && lk && lk.L && lk.L.o && lk.L.o === s.firingRange.counter) return say(s.rangeAsk(u, null));
          return null;
        }
        if (lk && lk.it && lk.it.sight) return say(s.playerGun(u, 'fit', { item: lk.it }));
        if (lk && lk.it && lk.it.mag && !g.mag) return say(s.playerGun(u, 'magIn', { item: lk.it }));
        if (s.rangeAsk && lk && lk.L && lk.L.o && lk.L.o === s.firingRange.counter) return say(s.rangeAsk(u, g));
        if (s.rangeFitLooked && lk) { const f = s.rangeFitLooked(u, lk); if (f) return say(f); }
        if (lk && lk.top) {
          const at = s.rangeSpot(u, lk.L, W()[g.weaponId] && W()[g.weaponId].pistol ? 'pistol' : 'long');
          if (at) return say(s.playerGun(u, 'put', { at }));
          /* (Same keys 7.295) a top he looks at beyond his reach: said, where E had done nothing at all */
          return 'Out of his reach: a step closer to lay it down.';
        }
        return null;
      }
      case 'KeyR': {
        if (!g) return null;
        if (!g.mag) {
          if (lk && lk.it && lk.it.mag) return say(s.playerGun(u, 'magIn', { item: lk.it }));
          const k = (u.magazines || []).findIndex((q     ) => q && q.rounds > 0);
          if (k >= 0) return say(s.playerGun(u, 'magIn', { pouch: k }));
          return 'No magazine to hand: E on one on the bench, or ask at the ammunition point.';
        }
        if (!g.chamber && (g.mag.n > 0 || g.open)) return say(s.playerGun(u, 'charge', {}));
        if (!g.chamber) return 'The magazine is empty: T takes it off.';
        return 'Loaded: ' + g.mag.n + ' and one in the chamber.';
      }
      case 'KeyT': {
        if (!g) return null;
        if (!g.mag) return 'No magazine in it.';
        const at = lk && lk.top ? s.rangeSpot(u, lk.L, 'mag') : null;
        return say(s.playerGun(u, 'magOut', at ? { at } : {}));
      }
      case 'KeyY': {
        if (!g) return null;
        const at = lk && lk.top ? s.rangeSpot(u, lk.L, 'mag') : null;
        return say(s.playerGun(u, 'lock', at ? { at } : {}));
      }
      case 'KeyU': {
        if (!g) return null;
        const r = s.playerGun(u, 'check', {});
        if (r.ok) checkSaid = { u, at: s.time + (u.hands ? u.hands.T1 - s.time : 1) };
        return say(r);
      }
      case 'KeyX': return s.gunSafe(u) + '.';
      case 'KeyI': {
        if (!g) return 'Nothing in his hands to look over.';
        inspect(true); return 'Looking it over: the mouse turns it; I, E or ESC lowers it.';
      }
    }
    return null;
  }

  /* ---- the line over the view ---------------------------------------------------------------------------------------- */
  function onHint(u     )      {
    const s = sim();
    if (!s || !s.firingRange) return null;
    const g = S_(u);
    if (u.hands && MINE[u.hands.act]) return (u.intent || 'Working the gun') + '…';
    const lk = looked(u);
    /* (The timer) */
    const TL = timerLooked(s, u);
    /* (Same keys 7.295) keys.ts's words: what E does first, the state, the other keys */
    if (TL) return (TL.state === 'run' ? '{E} stop' : TL.state === 'wait' ? '{E} stand down' : '{E} start') + ' · Shot timer · ' + timerWords(s, TL).split('\n')[0] + (TL.state === 'run' || TL.state === 'wait' ? '' : ' · {↑↓} sensitivity ' + TL.sens + ' · {←→} echo ' + TL.echo.toFixed(2) + ' s');
    if (!g) {
      if (lk && lk.it && lk.it.gun) {
        const G = lk.it.gun;
        return '{E} take up the ' + gunWords(G) + ' · ' + (G.mag ? 'a magazine in' : 'no magazine') + (G.open ? ', its bolt held open' : '');
      }
      if (lk && lk.it && lk.it.mag) return 'A magazine of the ' + nameOf(lk.it.mag.weaponId) + ': ' + lk.it.mag.n + ' rounds';
      if (lk && lk.it && lk.it.sight) return sightWords(lk.it.sight, null);
      if (lk && lk.L && lk.L.o && lk.L.o === s.firingRange.counter && s.rangeAsk) return '{E} ask for magazines · the ammunition point';
      return null;
    }
    const state = (g.mag ? g.mag.n + (g.chamber ? '+1' : '') : g.chamber ? '0+1' : 'no magazine') + (g.open ? ' · bolt back' : '') + ' · ' + (g.safe ? 'SAFE' : g.auto ? 'AUTO' : 'SEMI');
    let first = '';
    if (lk && lk.it && lk.it.sight) first = sightWords(lk.it.sight, g) + ' · ';
    else if (lk && lk.it && lk.it.mag && !g.mag) first = '{E} load this magazine (' + lk.it.mag.n + ') · ';
    else if (lk && lk.L && lk.L.o && lk.L.o === s.firingRange.counter && s.rangeAsk) first = '{E} ask for magazines for it · ';
    /* (Same keys 7.295) a top where E lays it (rangeSpot: within his reach), or one beyond it, its E greyed: the line had
       said E lays it on any top his look met within 2.6 m, and E did nothing past 1.15 */
    else if (lk && lk.top) first = s.rangeSpot(u, lk.L, W()[g.weaponId] && W()[g.weaponId].pistol ? 'pistol' : 'long') ? '{E} lay it down here · ' : '{E~} lay it down here · a step closer · ';
    return first + nameOf(g.weaponId) + ' · ' + state + ' · {R} load · {T} mag off · {Y} make safe · {U} check · {X} safety · {I} look it over · {↑↓←→} turrets';
  }

  /* ---- the support hand where the act has it, and the frame of a gun between a bench and his hands --------------------- */
  const V = () => Wn.CinderViewmodels || null;
  function frameP(fr     , p          )           {
    return [fr.O[0] + fr.F[0] * p[0] + fr.R[0] * p[1] + fr.U[0] * p[2], fr.O[1] + fr.F[1] * p[0] + fr.R[1] * p[1] + fr.U[1] * p[2], fr.O[2] + fr.F[2] * p[0] + fr.R[2] * p[1] + fr.U[2] * p[2]];
  }
  const lerp3 = (a          , b          , k        ) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const nrm = (v          ) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const crs = (a          , b          ) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* a frame between two (k from 0 to 1): the origin along the line between, the axes turned between and kept square */
  function blend(A     , B     , k        )      {
    if (k <= 0) return A; if (k >= 1) return B;
    const O = lerp3(A.O, B.O, k), F = nrm(lerp3(A.F, B.F, k)), U0 = lerp3(A.U, B.U, k);
    const d = U0[0] * F[0] + U0[1] * F[1] + U0[2] * F[2], U = nrm([U0[0] - F[0] * d, U0[1] - F[1] * d, U0[2] - F[2] * d]);
    return { O, F, R: crs(U, F), U };
  }
  /* (Openings) a model from end to end, its magazine left out (model metres) */
  function lengthOf(parts       )           {
    let x0 = 1e9, x1 = -1e9;
    for (const q of parts || []) if (q.k === 'mesh' && q.tag !== 'mag') { x0 = Math.min(x0, q.c[0] - q.s[0] / 2); x1 = Math.max(x1, q.c[0] + q.s[0] / 2); }
    return [x0, x1];
  }
  /* where a gun laid at a spot {x, y, z, yaw, roll} will lie: its body's axes from the yaw and the roll (things.ts's order),
     its model centred there as gl-range.ts draws it */
  function spotFrame(at     , key        )      {
    const cy = Math.cos(at.yaw || 0), sy = Math.sin(at.yaw || 0), cr = Math.cos(at.roll || 0), sr = Math.sin(at.roll || 0);
    const F = [cy, sy, 0], R = [-sy * cr, cy * cr, sr], U = [sy * sr, -cy * sr, cr];
    const v = V(), S = v ? v.spec(key) : null, parts = v ? v.parts(key) : [];
    const [x0, x1] = lengthOf(parts);
    const cx = x1 > x0 ? (x0 + x1) / 2 : 0, bz = -((S && S.sightH) || 0.068);
    return { O: [at.x - F[0] * cx - U[0] * bz, at.y - F[1] * cx - U[1] * bz, at.z - F[2] * cx - U[2] * bz], F, R, U };
  }
  function supportHand(s     , u     , C     , fr     )                  {
    const h = u.hands; if (!h || !h.steps || !MINE[h.act]) return null;
    const t = s.time, st = h.steps.find((x     ) => t >= x.t0 && t < x.t1);
    if (!st || !Array.isArray(st.L)) return null;
    const [a0, b0] = st.L;
    if (a0 === 'guard' && b0 === 'guard') return null;
    const v = V(), S = v && C.key ? v.spec(C.key) : null, sh = (S && S.sightH) || 0.068, fore = (S && S.fore) || [0.2, 0, -0.1];
    /* (Openings) this gun's own magazine and handle (pov-weapons.ts site), the hand under the one and at the end of the other */
    const Q = (S && S.site) || {}, mg = Q.mag, ch = Q.charge, back = C.chargeBack || 0;
    const cam = C.cam, cp = Math.cos(cam.pitch);
    const cF = [Math.cos(cam.yaw) * cp, Math.sin(cam.yaw) * cp, Math.sin(cam.pitch)], cR = [-Math.sin(cam.yaw), Math.cos(cam.yaw), 0];
    const site = (n        )                  => {
      if (n === 'guard') return frameP(fr, fore);
      if (n === 'well' || n === 'pistolWell') return frameP(fr, mg ? [mg[0], mg[1], mg[2] - 0.027] : [0.065, 0, -sh - 0.1]);
      if (n === 'ground' || n === 'benchL') {
        const it = h.arg && h.arg.item, at = h.arg && h.arg.at;
        if (it && it.x != null) return [it.x, it.y, (it.z || 0) + 0.02];
        if (at) return [at.x, at.y, at.z];
        return null;
      }
      if (/^magPouch/.test(n)) return [cam.x + cF[0] * 0.16 - cR[0] * 0.12, cam.y + cF[1] * 0.16 - cR[1] * 0.12, cam.z - 0.46];
      if (n === 'catchL') return frameP(fr, [0.0, -0.03, -sh - 0.015]);
      if (n === 'charge') return frameP(fr, ch ? [ch[0] - back, ch[1], ch[2] - 0.027] : [-0.085, -0.02, -sh + 0.03]);
      if (n === 'hkTube') return frameP(fr, ch ? [ch[0] - back, ch[1], ch[2] - 0.027] : [0.3, -0.03, -0.015]);
      if (n === 'slide') return frameP(fr, [(S && S.s0 || -0.02) + 0.012 - back, 0, -0.03]);
      return null;
    };
    const A = site(a0), B = site(b0);
    if (!A || !B) return null;
    return lerp3(A, B, smooth((t - st.t0) / Math.max(0.02, st.t1 - st.t0)));
  }
  /* the charging handle or bolt drawn back over the step that works it (a pulse: back and home) */
  function workBack(s     , u     )         {
    const h = u.hands; if (!h || !h.steps || (h.act !== 'charge' && h.act !== 'lock')) return 0;
    const st = h.steps.find((x     ) => s.time >= x.t0 && s.time < x.t1);
    if (!st || (st.ph !== 'work' && st.ph !== 'back')) return 0;
    const k = clamp((s.time - st.t0) / Math.max(0.05, st.t1 - st.t0), 0, 1);
    return h.act === 'lock' && st.ph === 'back' ? 0.07 * smooth(k * 2) : 0.07 * Math.sin(Math.PI * k);
  }

  /* ---- looking it over ------------------------------------------------------------------------------------------------- */
  const INS      = { on: false, k: 0, yaw: 0.5, pitch: 0.12, roll: 0.75 };
  const device = {
    key(e     ) { if (e.code === 'KeyI' && !e.repeat) { PC().lend(null); return true; } return false; },
    look(dx        , dy        ) { INS.yaw += dx * 0.006; INS.roll = clamp(INS.roll + dy * 0.006, -1.6, 1.6); },
    hint() { return 'Looking it over · the mouse turns it · I, E or ESC lowers it'; },
    help() { return ['the mouse turns the gun in your hands · I, E or ESC lowers it']; },
    end() { INS.on = false; card(null); },
  };
  function inspect(on         ) {
    const pc = PC(); if (!pc) return;
    if (on) { INS.on = true; INS.yaw = 0.5; INS.pitch = 0.12; INS.roll = 0.75; pc.lend(device); }
    else pc.lend(null);
  }
  /* the gun held up before him, turned by the mouse: its middle half a metre out and a hand's span below his eye */
  function inspectFrame(C     , eye     , fr     )      {
    const v = V(), S = v && C.key ? v.spec(C.key) : null, parts = v && C.key ? v.parts(C.key) : [];
    const [x0, x1] = lengthOf(parts);
    const cx = x1 > x0 ? (x0 + x1) / 2 : 0.1, bz = -((S && S.sightH) || 0.068), len = x1 > x0 ? x1 - x0 : 0.8;
    /* turned from his eye's own frame: about his up by `yaw` (the muzzle to his left), then about its own length by `roll`
       (its side to him), then its muzzle down a little */
    const rot = (v0          , ax          , a        ) => { const c = Math.cos(a), s = Math.sin(a), d = v0[0] * ax[0] + v0[1] * ax[1] + v0[2] * ax[2], x = crs(ax, v0);
      return [v0[0] * c + x[0] * s + ax[0] * d * (1 - c), v0[1] * c + x[1] * s + ax[1] * d * (1 - c), v0[2] * c + x[2] * s + ax[2] * d * (1 - c)]; };
    let F = eye.F.slice(), U = eye.U.slice();
    F = rot(F, eye.U, INS.yaw); U = rot(U, eye.U, INS.yaw);
    U = rot(U, F, INS.roll);
    const Rr = crs(U, F); F = rot(F, Rr, -INS.pitch); U = rot(U, Rr, -INS.pitch);
    const R = crs(U, F);
    /* held at his chest, out in front, so his arms come up to it from below (EST: as a man holds a rifle to look it over) */
    const dist = 0.4 + len * 0.2, mid = [eye.x + eye.F[0] * dist - eye.U[0] * 0.2, eye.y + eye.F[1] * dist - eye.U[1] * 0.2, eye.z + eye.F[2] * dist - eye.U[2] * 0.2];
    return { O: [mid[0] - F[0] * cx - U[0] * bz, mid[1] - F[1] * cx - U[1] * bz, mid[2] - F[2] * cx - U[2] * bz], F, R, U };
  }

  /* ---- the gun tilted to the hand that works it ---------------------------------------------------------------------------
     While his support hand works the gun (a magazine out or in, the handle, the catch, a look into the chamber) the gun is
     brought in a little, its muzzle up and its top canted over so its well and its port face the working hand, as first
     person tilts it for the battle's own magazine change (pov-control.ts: 0.16 rad up, 0.55 canted at the change's middle).
     In and out over a quarter of a second at the act's two ends. */
  const WORK                          = { magOut: true, magIn: true, charge: true, lock: true, check: true };
  const rot = (v0          , ax          , a        ) => { const c = Math.cos(a), s = Math.sin(a), d = v0[0] * ax[0] + v0[1] * ax[1] + v0[2] * ax[2], x = crs(ax, v0);
    return [v0[0] * c + x[0] * s + ax[0] * d * (1 - c), v0[1] * c + x[1] * s + ax[1] * d * (1 - c), v0[2] * c + x[2] * s + ax[2] * d * (1 - c)]; };
  function workTilt(s     , u     , fr     )      {
    const h = u.hands; if (!h || !WORK[h.act]) return null;
    const e = Math.min(1, (s.time - h.T0) / 0.25, (h.T1 - s.time) / 0.25);
    if (!(e > 0)) return null;
    const k = smooth(e), piv = frameP(fr, [0.06, 0, -0.08]);
    let F = rot(fr.F, fr.R, -0.16 * k), U = rot(fr.U, fr.R, -0.16 * k);
    U = rot(U, F, -0.5 * k);
    const R = crs(U, F);
    /* the pivot (the well) kept where it was, and the whole a little in toward him and down */
    const lo = frameP({ O: [0, 0, 0], F, R, U }, [0.06, 0, -0.08]);
    const O = [piv[0] - lo[0] - fr.F[0] * 0.04 * k, piv[1] - lo[1] - fr.F[1] * 0.04 * k, piv[2] - lo[2] - 0.03 * k];
    return { O, F, R, U };
  }

  /* ---- the frame each frame --------------------------------------------------------------------------------------------- */
  const FR0 = new WeakMap          ();
  function onFrame(u     , C     , fr     , eye     , dt        )      {
    const s = sim();
    if (!s || !s.firingRange) { C.noMag = false; C.boltOpen = 0; C.chargeBack = 0; C.supW = null; C.armIK = false; return null; }
    const g = S_(u);
    C.noMag = !!(g && !g.mag);
    const wb = workBack(s, u);
    C.boltOpen = g && g.open ? 0.07 : wb;
    C.chargeBack = wb;
    C.armIK = false;
    /* the move between a bench and his hands, over the act's own step */
    const M = u.gunMove;
    if (M && g && C.key) {
      const k = smooth((s.time - M.t0) / Math.max(0.05, M.t1 - M.t0));
      C.armIK = true; C.supW = null;
      if (M.kind === 'up') {
        let A = FR0.get(M);
        if (!A && M.item && GLx() && GLx().rangeGunFrame) { A = GLx().rangeGunFrame(M.item, C.key); if (A) FR0.set(M, A); }
        if (A) return blend(A, fr, k);
      }
      if (M.kind === 'down' && M.to) return blend(fr, spotFrame(M.to, C.key), k);
    }
    /* held up to be looked over: brought up and down on its own ease */
    INS.k += ((INS.on && g ? 1 : 0) - INS.k) * Math.min(1, dt * 7);
    if (INS.k > 0.002 && g && C.key) {
      const T = inspectFrame(C, eye, fr);
      if (INS.on) card(s.gunCard(u));
      C.armIK = true; C.supW = null;
      return blend(fr, T, smooth(INS.k));
    }
    /* worked in front of him: tilted to the support hand, which goes where the act has it */
    const wt = g ? workTilt(s, u, fr) : null;
    C.supW = g ? supportHand(s, u, C, wt || fr) : null;
    if (wt) { C.armIK = true; return wt; }
    /* what the press check showed: brass or none */
    if (checkSaid && checkSaid.u === u && s.time >= checkSaid.at && !u.hands) {
      const seen = s.gunChamberSeen ? s.gunChamberSeen(u) : null;
      PC().note(seen ? 'Brass in the chamber: it is loaded.' : 'The chamber is empty.', 2600);
      checkSaid = null;
    }
    return null;
  }

  /* ---- the card ------------------------------------------------------------------------------------------------------- */
  let el      = null;
  function card(lines                 ) {
    if (!lines) { if (el) el.style.display = 'none'; return; }
    if (!el) {
      el = document.createElement('div');
      el.className = 'range-card';
      el.style.cssText = 'position:fixed;right:18px;top:96px;max-width:330px;padding:10px 12px;background:rgba(16,22,26,.74);color:#e9e6da;font:12px/1.45 Arial,sans-serif;border-left:3px solid #c9a45c;z-index:40;pointer-events:none;white-space:pre-line';
      document.body.appendChild(el);
    }
    el.style.display = 'block';
    el.textContent = lines.join('\n');
  }

  /* ---- the range's panel: the target camera, the strikes, the range's control -----------------------------------------------
     A range's lanes have cameras on their targets (as an electronic target does): the sheet you last struck, or any you pick,
     drawn as the battle has it (its face and every hole where the round went), the group's centre (the mean point of
     impact) and its spread, and what the centre asks of the sight on the gun in your hands: offset over click times range,
     in its own clicks (a click of c milliradians moves the strike c mm a metre of range). Then what you struck, and when the
     steel's ring came back. And the range's control: the pop-ups' program, the mover, the frames, your bay's carrier. */
  let panel      = null, camT      = null, camPick = 0;
  const btn = (label        , f            ) => { const b = document.createElement('button'); b.textContent = label; b.style.cssText = 'margin:2px 3px 2px 0;padding:2px 7px;font:11px Arial,sans-serif;background:#2c3438;color:#e9e6da;border:1px solid #556066;border-radius:3px;cursor:pointer'; b.onclick = (e     ) => { e.stopPropagation(); f(); }; return b; };
  function buildPanel() {
    panel = document.createElement('div');
    panel.id = 'rangePanel';
    panel.style.cssText = 'position:fixed;right:14px;bottom:86px;width:262px;padding:8px 10px;background:rgba(16,22,26,.8);color:#e9e6da;font:11px/1.4 Arial,sans-serif;z-index:39;border-left:3px solid #c9a45c';
    panel.innerHTML = '<div style="font-weight:bold;letter-spacing:.08em;color:#c9a45c">THE RANGE</div>'
      + '<canvas width="240" height="240" style="display:block;margin:5px 0;background:#3b4346"></canvas>'
      + '<div class="rp-cam" style="min-height:44px;white-space:pre-line"></div>'
      + '<div class="rp-camb"></div>'
      + '<div class="rp-hits" style="margin-top:5px;white-space:pre-line;color:#cfd6d2"></div>'
      + '<div style="margin-top:6px;font-weight:bold;color:#c9a45c">TIMER</div><div class="rp-timer" style="white-space:pre-line;font-family:Consolas,monospace"></div>'
      + '<div style="margin-top:6px;font-weight:bold;color:#c9a45c">CONTROL</div><div class="rp-ctl"></div>';
    document.body.appendChild(panel);
    const camb = panel.querySelector('.rp-camb');
    camb.append(btn('◀ target', () => { camPick--; camT = null; }), btn('target ▶', () => { camPick++; camT = null; }), btn('fresh sheet', () => { const s = sim(); if (s && camT) s.rangeProgram('patch', { id: camT.id }); }));
    const ctl = panel.querySelector('.rp-ctl');
    ctl.append(
      btn('pop-ups on/off', () => { const s = sim(); if (!s) return; const P0 = s.firingRange.popups || {}; s.rangeProgram('popups', { on: !P0.on }); }),
      btn('mover walk', () => { const s = sim(); if (s) s.rangeProgram('mover', { on: true, speed: 1.4 }); }),
      btn('mover run', () => { const s = sim(); if (s) s.rangeProgram('mover', { on: true, speed: 3.5 }); }),
      btn('mover stop', () => { const s = sim(); if (s) s.rangeProgram('mover', { on: false }); }),
      btn('send a frame', () => { const s = sim(); if (s && s.rangeFrameSend) { s.firingRange.framesAuto = true; s.rangeFrameSend(); } }),
      btn('frames off', () => { const s = sim(); if (s && s.rangeFramesClear) s.rangeFramesClear(); }),
      ...[3, 7, 10, 15, 25].map((d) => btn('bay ' + d + ' m', () => { const s = sim(); const u = s && s.firingRange.shooter, T = u && s.rangeCarrierFor ? s.rangeCarrierFor(u) : null; if (T) s.rangeProgram('carrier', { bay: T.bay, dist: d }); else if (PC()) PC().note('Your bay\'s carrier: from the range house\'s firing line.'); })));
    if (Wn.CinderPanels && Wn.CinderPanels.register) Wn.CinderPanels.register({ id: 'rangePanel', el: panel, label: 'The range' });
  }
  /* the target on the camera: the one picked with the arrows, else the sheet last struck, else the 25 m card */
  function camTarget(s     )      {
    const L = (s.rangeTargets || []).filter((T     ) => T.kind !== 'steel' || true);
    if (!L.length) return null;
    if (camPick) { const i = ((camPick % L.length) + L.length) % L.length; return L[i]; }
    const last = (s.rangeStrikes || []).slice(-1)[0];
    return (last && L.find((T     ) => T.id === last.id)) || L[0];
  }
  function drawCam(s     , cv     , T     )         {
    const ctx = cv.getContext('2d'), W0 = cv.width, H0 = cv.height;
    ctx.fillStyle = '#3b4346'; ctx.fillRect(0, 0, W0, H0);
    if (!T) return 'No target.';
    const f = T.face, span = Math.max(f.w, f.h) * 1.12, k = W0 / span, cx = W0 / 2, cy = H0 / 2;
    const X = (x        ) => cx + x * k, Y = (y        ) => cy - y * k;
    if (T.kind === 'steel') {
      ctx.fillStyle = '#d8d2c0';
      if (f.shape === 'circle') { ctx.beginPath(); ctx.arc(cx, cy, f.w / 2 * k, 0, Math.PI * 2); ctx.fill(); } else ctx.fillRect(X(-f.w / 2), Y(f.h / 2), f.w * k, f.h * k);
      ctx.fillStyle = '#8c8f8f'; for (const m of T.marks) { ctx.beginPath(); ctx.arc(X(m.x), Y(m.y), Math.max(2, 0.015 * k), 0, Math.PI * 2); ctx.fill(); }
    } else {
      ctx.fillStyle = f.shape === 'fig11' ? '#d6c9a4' : '#e9e4d2'; ctx.fillRect(X(-f.w / 2), Y(f.h / 2), f.w * k, f.h * k);
      if (f.shape === 'fig11') { ctx.fillStyle = '#4f5a3a'; ctx.fillRect(X(-0.2225), Y(-0.5725 + 0.72), 0.445 * k, 0.72 * k); ctx.fillRect(X(-0.18), Y(-0.5725 + 0.85), 0.36 * k, 0.14 * k); ctx.fillRect(X(-0.1), Y(0.5725), 0.2 * k, 0.24 * k); }
      if (f.shape === 'grid') { ctx.strokeStyle = '#9aa0a6'; ctx.lineWidth = 1; const g = f.grid || 0.025; for (let x = -f.w / 2; x <= f.w / 2 + 1e-6; x += g) { ctx.beginPath(); ctx.moveTo(X(x), Y(f.h / 2)); ctx.lineTo(X(x), Y(-f.h / 2)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(-f.w / 2), Y(x)); ctx.lineTo(X(f.w / 2), Y(x)); ctx.stroke(); }
        ctx.fillStyle = '#1d1f22'; ctx.fillRect(X(-f.w * 0.06), Y(f.w * 0.06), f.w * 0.12 * k, f.w * 0.12 * k); }
      if (f.shape === 'bull') { for (const [r, c] of [[0.2, '#3c4046'], [0.13, '#1d1f22'], [0.05, '#e9e4d2'], [0.02, '#1d1f22']]       ) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, Y(0.05), r * k, 0, Math.PI * 2); ctx.fill(); } }
      ctx.fillStyle = '#c0392b';
      for (const h of T.holes) { ctx.beginPath(); ctx.arc(X(h.x), Y(h.y), Math.max(1.8, (h.mk ? h.mk.r : 0.00285) * k), 0, Math.PI * 2); ctx.fill(); }
    }
    /* the group: its centre and its spread, over the last ten holes on the sheet */
    const G = (T.kind === 'steel' ? T.marks : T.holes).slice(-10);
    let words = T.label + ' · ' + T.hits + ' struck';
    if (G.length >= 2) {
      const mx = G.reduce((a        , q     ) => a + q.x, 0) / G.length, my = G.reduce((a        , q     ) => a + q.y, 0) / G.length;
      let es = 0; for (const a of G) for (const b of G) es = Math.max(es, Math.hypot(a.x - b.x, a.y - b.y));
      ctx.strokeStyle = '#2f8fd6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(mx) - 7, Y(my)); ctx.lineTo(X(mx) + 7, Y(my)); ctx.moveTo(X(mx), Y(my) - 7); ctx.lineTo(X(mx), Y(my) + 7); ctx.stroke();
      const u = s.firingRange && s.firingRange.shooter, g = u && u.gun, aimY = f.shape === 'bull' ? 0.05 : 0;
      const d = u ? Math.hypot(T.x - u.x, T.y - u.y) : T.dist;
      words += '\ngroup of ' + G.length + ': ' + Math.round(es * 1000) + ' mm across (' + (es / d * 1000 / 0.2909).toFixed(1) + ' MOA)'
        + '\ncentre ' + Math.round(Math.abs(mx) * 1000) + ' mm ' + (mx >= 0 ? 'right' : 'left') + ', ' + Math.round(Math.abs(my - aimY) * 1000) + ' mm ' + (my - aimY >= 0 ? 'high' : 'low') + ' at ' + Math.round(d) + ' m';
      if (g && s.gunTrim && T.kind !== 'steel') {
        const tr = s.gunTrim(g), c = tr.click;
        if (c[0] > 0) {
          const de = Math.round(-(my - aimY) / (c[0] * d)), dw = Math.round(-mx / (c[1] * d));
          words += '\nyour sight: a click is ' + (c[0] * d * 1000).toFixed(1) + ' mm at ' + Math.round(d) + ' m → ' + (de >= 0 ? 'up ' : 'down ') + Math.abs(de) + ', ' + (dw >= 0 ? 'right ' : 'left ') + Math.abs(dw) + ' (ARROWS)';
        }
      }
    }
    return words;
  }
  function tickPanel() {
    const s = sim();
    if (!s || !s.firingRange) { if (panel) panel.style.display = 'none'; return; }
    if (!panel) buildPanel();
    panel.style.display = 'block';
    if (!camT || !s.rangeTargets || s.rangeTargets.indexOf(camT) < 0 || !camPick) camT = camTarget(s);
    const cv = panel.querySelector('canvas');
    panel.querySelector('.rp-cam').textContent = drawCam(s, cv, camT);
    const last = (s.rangeStrikes || []).slice(-4).reverse();
    /* (The timer) the one at his bench: the nearest within 3 m, else the last he pressed */
    { const u = s.firingRange.shooter, el2 = panel.querySelector('.rp-timer');
      let T = u && s.shotTimerAt ? s.shotTimerAt(u.x, u.y, 3) : null;
      if (!T && u && s.shotTimers) T = s.shotTimers.filter((q     ) => q.by === u.id).sort((a     , b     ) => b.t0 - a.t0)[0] || null;
      if (el2) el2.textContent = T ? T.o.label + '\n' + timerWords(s, T) : 'Walk to a bench: its timer lies by your right hand.'; }
    panel.querySelector('.rp-hits').textContent = last.map((q     ) => (q.kind === 'steel' ? 'DING ' : q.down ? 'DOWN ' : 'HIT ') + q.label + (q.heardAt ? ' · heard ' + (q.heardAt - q.t).toFixed(2) + ' s after' : '') + ' · ' + (s.time - q.t).toFixed(0) + ' s ago').join('\n')
      + (s.firingRange.issue && s.time < s.firingRange.issue.done ? '\nThe NCO is filling magazines: ' + Math.ceil(s.firingRange.issue.done - s.time) + ' s' : '');
  }
  setInterval(tickPanel, 250);

  /* ---- hooked in --------------------------------------------------------------------------------------------------------- */
  function hook() {
    const pc = PC();
    if (!pc || !pc.onKey) { setTimeout(hook, 500); return; }
    pc.onKey(onKey); pc.onHint(onHint); pc.onFrame(onFrame);
  }
  hook();
  Wn.CinderRangeUI = { go, inspect, looked, state: () => INS };
})();
