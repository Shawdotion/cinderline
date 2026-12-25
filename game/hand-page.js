/* GENERATED from src/hand-page.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Small things in the hand (the page's half) — the mouse, the keys and the eye given to his hands, and what is shown for them.

   hand-play.ts makes two hands of a pointer and two buttons, each count and each press at a moment of its own. Here is where the
   page's come from, and what comes back is shown.

     EACH COUNT AT ITS MOMENT   A mouse speaks 125 to 1000 times a second. The page hears of it once a picture, with everything it said since in
                      a list (getCoalescedEvents), each with its own time. A flick lasts a tenth of a second and a ball is let go within a few
                      hundredths of its best moment, so the list is gone through, and each count goes to the battle at
                          T = sim.time + acc + (t - last) v
                      t its time on the page's clock, last the clock of the last picture, acc what battle time that picture had left over, v how
                      fast the battle runs (game.ts frame). The next picture's steps go up to its own clock and no further, so every count is
                      there before the step it belongs to.
     TWO BUTTONS, OR TWO KEYS   Q is his left hand and E his right, as the left and right buttons are: a touchpad has one button at a time, and
                      two hands need two. CTRL is still the other hand (key-slots.ts). E stays what it was, use what is there, while neither his right
                      hand nor his eye has a small thing.
     HIS EYE          goes down with his trunk when he bends to a table and stays on what he looked at (hand-play.ts handPlayEye). While something of
                      his is in the air he takes in more of what is before him, as anyone does who follows a thing up and his hands at once: the
                      picture opens from 58 to 78 degrees and his look comes level, over half a second, and goes back after.
     WHAT IS MARKED   where his thumb and fingers would go on what he looks at, each a dot, and the corner or the edge itself: pale when that hold
                      bears the thing, amber when it only just does, red when it will slip. Two hands' palms when it needs both. Nothing else.

   CinderHandPage.on false: his hands go with his look, as before (pov-control.ts ownHands). EST unless a source is named. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const abs = Math.abs, min = Math.min, max = Math.max, clamp = (x        , a        , b        ) => x < a ? a : x > b ? b : x;
  const ease = (x        ) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

  const PG      = root.CinderHandPage = {
    on: true,
    wide: 1.36,       // rad: how much he sees, up and down, while something of his is in the air
    /* and from how far behind his eye (m), tipped up by how much (rad): from his hands at a catch, .33 m under his eye, to the top of a throw, .65 over it,
       is 90 degrees from where his eye is, and 66 from .3 m behind (still within his own body's round). A juggler reads the tops; they were out of the
       picture, and he saw a thing only for the last fifth of a second of its fall */
    draw: 0.3, tip: 0.12,
    open: 0.5,        // s: that coming, and going
    low: 2.35,        // rad: how far down what he sees may turn as he is bent (gl-world.ts povCamera): past straight down, 45 degrees back between his feet
    after: 1.5,       // s: how long it stays when nothing is up any more
    small: 0.3,       // m: a thing no bigger (its middle to its farthest) is a hand's; a bigger one E takes in his arms (handle.ts)
    kilos: 3.5,       // kg: and no heavier: an ammunition box or a jerrycan is carried, not handled
    lead: 2.5,        // deg: his look within this of a drone is on it, and he leads it himself
    aside: 25,        // deg: his look within this of one goes ahead of it or beside it on purpose: as far off as it is, and the lead is the player's
    far: 60,          // m: one further off than this is not thrown at
    log: null       , // a test's: every press and count as it was given
  };
  const SIDE                            = { KeyQ: 'L', KeyE: 'R' };
  const key      = { L: false, R: false }, btn = { l: false, r: false }, told      = { L: false, R: false };
  let U      = null, view = 0, airT = -1e9, raise      = null, held      = null;
  /* how his eye was off where it is upright when his hands were last his own ([x, y, z, yaw, pitch]): given back, it comes up from there */
  const bent = [0, 0, 0, 0, 0];

  const S = () => root.CinderSim && root.CinderSim.Simulation;
  const rate = ()         => (typeof speed === 'number' ? speed : 1) * (sim.timeScale > 0 && sim.timeScale < 1 ? sim.timeScale : 1);
  /* the battle's moment for one of the page's */
  function when(stamp        )         { return (sim.time || 0) + (typeof acc === 'number' ? acc : 0) + clamp((stamp - last) / 1000, -0.05, 0.08) * rate(); }
  const still = () => typeof paused !== 'undefined' && paused;

  /* his hands the player's own in this way now: not while they are a pattern's (juggle.ts) or his gun is in them as itself (V) */
  PG.live = function (u     )          {
    const M = S() && S().handPlayModel; if (!PG.on || !M || !M.on || typeof sim === 'undefined' || !sim || !sim.handPlay || !u || !u.alive || u.carry && !(u.throwing && u.throwing.own) || u.vehicle || S().handsTaken && S().handsTaken(u)) return false;
    return !(u.ownHands && u.ownHands.jug);
  };
  function play(u     )      {
    if (U !== u) { clear(); U = u; }
    const G = sim.handsOwn(u); if (G.lent === 'gun' || G.lent === 'page') sim.handPlayLend(u, null);
    return sim.handPlay(u);
  }
  function clear()       { key.L = key.R = btn.l = btn.r = told.L = told.R = false; held = null; }
  /* every key and button of his hands forgotten, while the battle has them for something big: one let go of meanwhile was never heard, and that hand was deaf afterwards */
  PG.drop = clear;
  /* his hands no longer the player's in this way: another thing in them, another man */
  PG.away = function (now          )       { clear(); U = null; airT = -1e9; if (now) { view = 0; bent.fill(0); } };
  /* the window left, or the mouse given back: every hand let go of, and what it holds kept */
  PG.lift = function (u     )       { if (mine && u) PG.throwNow(u, performance.now()); clear(); if (raise) { raise.lift(); raise.ctrl.cl.stay = raise.ctrl.cr.stay = false; } if (u && u.ownHands && sim.handPlayLift) sim.handPlayLift(u); };

  /* ---- the pointer ---------------------------------------------------------------------------------------------------------- */
  /* One word from the pointer: its counts to his hands, each at its moment; what they leave is his look's (into m.dx, m.dy) */
  PG.move = function (u     , e     , m     )       {
    const P = play(u), dx = e.movementX || 0, dy = e.movementY || 0;
    if (still() || P.G.lent) { m.dx += dx; m.dy += dy; return; }
    const give = (x        , y        , t        ) => { if (!x && !y) return; const T = when(t), r = sim.handPlayMove(u, x, y, T); m.dx += r[0]; m.dy += r[1]; if (PG.log) PG.log.push({ t: T, dx: x, dy: y, look: r }); };
    const A        = e.getCoalescedEvents ? e.getCoalescedEvents() : [], n = A.length; let sx = 0, sy = 0;
    for (const q of A) { sx += q.movementX || 0; sy += q.movementY || 0; }
    /* (some browsers give the list its places and times but not its own counts: the whole shared out over it) */
    if (n && abs(sx - dx) < 1.5 && abs(sy - dy) < 1.5) for (const q of A) give(q.movementX, q.movementY, q.timeStamp);
    else if (n > 1) for (const q of A) give(dx / n, dy / n, q.timeStamp);
    else give(dx, dy, e.timeStamp);
  };
  /* counts by hand, ms milliseconds ago (a check in the page) */
  PG.feed = function (u     , m     , dx        , dy        , ms         )       { const r = sim.handPlayMove(u, dx, dy, when(performance.now() - (ms || 0))); m.dx += r[0]; m.dy += r[1]; };

  /* ---- the buttons and the keys ----------------------------------------------------------------------------------------------- */
  /* which hands are pressed now, and what of that has changed */
  function tell(u     , stamp        )                {
    let say                = null; const gone = S().gripsModel.armGone;
    const P = play(u), r = raise ? raise.up(btn.l, btn.r) : { L: btn.l, R: btn.r };
    for (const s of ['L', 'R']) { const d = !!(r[s] || key[s]); if (d === told[s]) continue; told[s] = d; if (d && gone && gone(u, s)) say = 'His ' + (s === 'L' ? 'left' : 'right') + ' arm is no use to him.'; const T = when(stamp); if (!P.G.lent) sim.handPlayPress(u, s, d, T); if (PG.log) PG.log.push({ t: T, side: s, down: d }); }
    return say;
  }
  PG.buttons = function (u     , l         , r         , stamp         )                { if (l === btn.l && r === btn.r) return null; btn.l = l; btn.r = r; return tell(u, stamp || performance.now()); };
  /* CTRL, pressed or let go (key-slots.ts has told it): tapped it is a click here, and does not stay */
  PG.ctrl = function (u     , R     , stamp         )       { raise = R; if (R) { if (!R.ctrl.cl.down) R.ctrl.cl.stay = false; if (!R.ctrl.cr.down) R.ctrl.cr.stay = false; } tell(u, stamp || performance.now()); };
  PG.hands = function (R     )       { raise = R; };
  /* a key; true when it is his hands' */
  PG.key = function (u     , e     , down         )      {
    const c = e.code, s = SIDE[c];
    if (s) {
      if (!down) { if (!key[s]) return false; key[s] = false; tell(u, e.timeStamp || performance.now()); return true; }
      if (key[s]) return true; if (e.repeat) return false;
      const P = play(u), H = P[s], O = s === 'R' ? P.L : P.R, k = P.mark;
      /* E over something large (a table, a chair), with nothing in his hands, takes it in both arms as it always has; with something in the other hand it is this hand's */
      if (c === 'KeyE' && !H.X.t && !H.X.goal && !O.X.t && !O.X.goal && !P.air.length && !(k && PG.light(k.t)) && !PG.beside(u, root.CinderPOVControl.state().cam)) return false;
      key[s] = true; return tell(u, e.timeStamp || performance.now()) || true;
    }
    if (c === 'KeyR') { const P = play(u); if (!down) { const w = P.turn; P.turn = false; return w; } if (!e.repeat && !P.L.X.t && !P.R.X.t) return 'Nothing in his hands to turn.'; P.turn = true; return true; }
    if (c === 'KeyG' && !down) { if (again) { again.up = true; return true; } return PG.throwNow(u, e.timeStamp || performance.now()); }
    if (c === 'KeyG' && down) {
      if (e.repeat) return true; again = null;
      /* asked for again before he is upright from the last one: as soon as he is */
      if (u.throwing && u.throwing.own && u.throwing.own.freed != null && (play(u).L.X.t || play(u).R.X.t)) { again = { u, up: false }; return true; }
      return throwIt(u) || (e.shiftKey ? 'Nothing in his hands to throw.' : false);
    }
    return false;
  };
  PG.wheel = function (u     , e     )       { play(u); sim.handPlayWheel(u, e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY); };

  /* ---- a throw at something (throw-hands.ts) ------------------------------------------------------------------------------------ */
  /* What he throws at. A drone his look is on: that drone, wherever it goes, and he leads it himself, as a man does who keeps his eye on a thing that moves.
     A drone his look goes ahead of, or beside: the place on his look as far off as it is, going as it goes; which way is the player's, and only how high
     for how far is left to his arm ('loft'). No drone he can see there: where his look meets something, 30 m off at the most.
     mind: the throw is under way and was meant for this one so: it stays with it, on it or by it, as long as he looks anywhere near it.
     -> { at, lead, id } */
  PG.target = function (u     , mind      )      {
    const V = root.CinderPOVControl && root.CinderPOVControl.lookRay && root.CinderPOVControl.lookRay(); if (!V) return null;
    let best      = null, bd = PG.aside * Math.PI / 180, bl = 0; const e = V.eye;
    for (const d of sim.drones && sim.drones.list || []) {
      if (d.state === 'GONE' || d.state === 'DOWN' || d.struck || d.z == null || mind && mind.id != null && d.id !== mind.id) continue;
      const x = d.x - e.x, y = d.y - e.y, z = d.z - e.z, l = Math.hypot(x, y, z); if (l > PG.far || l < 0.3) continue;
      const a = max(0, Math.acos(clamp((x * V.dir.x + y * V.dir.y + z * V.dir.z) / l, -1, 1)) - 0.15 / l); if (a >= bd || !mind && !seen(e, d)) continue;
      bd = a; best = d; bl = l;
    }
    if (best) {
      const on = bd < PG.lead * Math.PI / 180, lead      = mind ? mind.lead : on ? true : 'loft'; if (on && lead === true) return { at: best, lead, id: best.id };
      return { at: { x: e.x + V.dir.x * bl, y: e.y + V.dir.y * bl, z: e.z + V.dir.z * bl, vx: best.vx || 0, vy: best.vy || 0, vz: best.vz || 0 }, lead, id: best.id };
    }
    const at = root.CinderPOVControl.aimAt ? root.CinderPOVControl.aimAt(30) : null; return at ? { at, lead: true, id: null } : null;
  };
  /* nothing solid between his eye and it */
  function seen(e     , d     )          { let h      = null; try { h = sim.ray(e, { x: d.x, y: d.y, z: d.z }, null); } catch (_) { h = null; } return !h || h.t > 0.97; }
  /* which hand: the one that has something; of two that have, the left with only the left pressed; both together if they have it together, or both are pressed */
  function throwIt(u     )      {
    const P = play(u), a = P.L.X.t, b = P.R.X.t; if (!a && !b) return false;
    if (!sim.throwFrom) return 'He cannot throw from here.';
    const side = a && a === b || !(a && b) && told.L && told.R ? 'both' : a && b ? (told.L && !told.R ? 'L' : 'R') : a ? 'L' : 'R';
    return PG.throwAt(u, side, side === 'L' ? a : b || a);
  }
  let mine      = null;   // the throw of his that is under way, and what it was meant for: { T, id, lead, item (his gun, out of his kit for it) }
  let again      = null;  // the next one, asked for before he is done with the last: { u, up (its key has been let go) }
  /* His arm let down again, and what he has kept: -> 'gun', it was his gun (in his own hands still: pov-control.ts gunBack makes it his again); true; 'soon', it is still on its way back, where nobody stops
     it (8 m/s): asked again when it is; false, he is throwing it */
  PG.down = function (u     )      {
    if (!mine || u.throwing !== mine.T || !sim.throwDown || !mine.T.own.wait || mine.T.released) return false; if (sim.time - mine.T.t0 < mine.T.W.tWind - 0.03) return 'soon';
    if (!sim.throwDown(u)) return false; const it = mine.item; mine = null; return it ? 'gun' : true;
  };
  /* -> true, or the words for why not */
  PG.throwAt = function (u     , side        , thing      )      {
    const T = PG.target(u); if (!T) return 'Nowhere to throw it.'; const G = u.ownHands, P = G && G.play;
    /* each hand as it was last drawn, so that the throw goes on from there */
    const r = sim.throwFrom(u, side, { thing, at: T.at, lead: T.lead, palm: P && P.drawn || null, wait: true }); if (!r || r.why) return (r && r.why || 'He cannot throw it from here') + '.';
    mine = { T: r, id: T.id, lead: T.lead, item: null }; return true;
  };
  /* The key let go: he throws. (Down, his arm goes back and waits; tapped, it goes straight through) */
  PG.throwNow = function (u     , stamp        )          { if (!mine || u.throwing !== mine.T || mine.T.released) return false; sim.throwHold(u, false, when(stamp)); return true; };
  /* The gun in his hands thrown: out of his kit into his own hands where it is drawn (pose: pov-control.ts), and from there as anything is. side: 'L', 'R',
     'both', or null: by its size, a pistol from his right and a long one from both. Not thrown after all, it is back in his kit. */
  PG.throwGun = function (u     , side               , pose     )      {
    if (!sim.handsTakeWeapon || !sim.throwFrom) return 'He cannot throw it from here.'; if (u.carry) return 'His hands are full.'; if (u.hands) return 'His hands are busy.';
    const t = sim.handsTakeWeapon(u, pose, side === 'L' ? { L: true } : side === 'R' ? { R: true } : { L: true, R: true }); if (!t) return 'Nothing in his hands to throw.';
    const G = u.ownHands, r = PG.throwAt(u, side || (G.L.t === t && G.R.t === t ? 'both' : G.L.t === t ? 'L' : 'R'), t);
    if (r === true && mine) mine.item = t.item || null;
    if (r !== true && t.item && sim.kitTakeNow) { sim.handsOwn(u, false); sim.kitTakeNow(u, t.item); } return r;
  };
  /* His look goes with it: what he sees until an eighth of a second before his hand opens still turns the throw (throw-hands.ts) */
  function follow(u     )       {
    if (!mine) return; const T = mine.T; if (u.throwing !== T) { mine = null; return; } if (T.released) return;
    const q = PG.target(u, mine); if (q && (mine.id == null || q.id === mine.id)) sim.throwAim(u, q.at);
  }
  /* How his body throws a thing like this one is worked out once for each kind, hand and way (a hundredth of a second each): while there is time for it, with
     the thing in his hand and nothing in the air, so that the key finds it done */
  const done = new Set        (); let waits = false;
  function ready(u     , P     )       {
    const a = P.L.X.t, b = P.R.X.t, t = b || a; if (waits || !t || P.air.length || u.throwing || !sim.throwReady) return;
    const side = a && a === b ? 'both' : b ? 'R' : 'L';
    for (const quick of [false, true]) {
      const k = [t.kind, Math.round(t.m * 100), Math.round(t.rad * 200), side, quick, u.id].join(); if (done.has(k)) continue; if (done.size > 300) done.clear();
      waits = true; const go = () => { waits = false; if (U !== u || t.held !== u || u.throwing || !sim.throwReady(u, side, quick, t)) done.add(k); };
      if (root.requestIdleCallback) root.requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 60); return;
    }
  }

  /* ---- his eye, each picture ------------------------------------------------------------------------------------------------------ */
  /* cam: his eye as he stands and where it looks (pov-control.ts); C.look his look itself. Sent to the battle, and given back as he is bent. */
  /* home: his hands are on their way back to his gun (pov-control.ts toGun): his eye comes up with him, and nothing else is theirs */
  PG.camera = function (u     , C     , cam     , sens        , dt        , home          )      {
    const P = home ? sim.handPlay(u) : play(u), TW = root.CinderTween, k = TW && TW.valid ? TW.alpha : 1; P.sens = sens; P.speed = rate();
    /* throwing, his eyes go where his head does (throw-hands.ts): a step on, and down over his front foot. His hands his own again before he is upright, they are where they
       are to that */
    if (again && (again.u !== u || !u.throwing)) { const q = again; again = null; if (q.u === u && throwIt(u) === true && q.up) PG.throwNow(u, performance.now()); }
    const TM = u.throwing && sim.throwAim && S().throwHandsModel, own = TM && TM.eyeAt && u.throwing.own, tv = own ? TM.eyeAt(u, TW && TW.valid ? TW.time : sim.time || 0) : null;
    const goes = () => { cam.x += (tv.p[0] - cam.x) * tv.w; cam.y += (tv.p[1] - cam.y) * tv.w; cam.z += (tv.p[2] - cam.z) * tv.w; }; if (tv && own.freed != null) goes();
    sim.handsView(u, { x: cam.x, y: cam.y, z: cam.z, yaw: cam.yaw, pitch: cam.pitch });
    const e = sim.handPlayEye(u, cam, k), now = sim.time || 0; let dy = e.yaw - cam.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    bent[0] = e.x - cam.x; bent[1] = e.y - cam.y; bent[2] = e.z - cam.z; bent[3] = dy; bent[4] = e.pitch - cam.pitch;
    cam.x = e.x; cam.y = e.y; cam.z = e.z; cam.yaw = e.yaw; cam.pitch = e.pitch; cam.low = PG.low;
    if (home) { held = null; widen(cam, dt, false); return cam; }
    follow(u); if (tv) { if (own.freed == null) goes(); } else ready(u, P);
    if (P.air.some((a     ) => a.F > 0)) airT = now;
    const w0 = view; widen(cam, dt, now - airT < PG.after && now >= airT);
    if (view > 0 && P.air.length && view > w0 - 1e-9) C.look.pitch += (0.02 - C.look.pitch) * (1 - Math.exp(-dt / 0.16));
    /* on his way to something a step or two off, his look goes with it */
    if (P.way && !P.way.off) { const t = P.way.mark.t, x = t.px - cam.x, y = t.py - cam.y, z = t.pz - cam.z, a = 1 - Math.exp(-dt / 0.09); let dY = Math.atan2(y, x) - cam.yaw; while (dY > Math.PI) dY -= 2 * Math.PI; while (dY < -Math.PI) dY += 2 * Math.PI; if (abs(dY) < 0.6) C.look.want += dY * a; C.look.pitch = clamp(C.look.pitch + (Math.atan2(z, Math.hypot(x, y)) - cam.pitch) * a, -1.35, 1.2); }
    if (!still()) { sim.handPlayLook(u, [cam.x, cam.y, cam.z], cam.yaw, cam.pitch); mark(u, P); }
    return cam;
  };
  /* what he takes in, opening while something of his is in the air and closing after */
  function widen(cam     , dt        , up         )       {
    view = clamp(view + (up ? dt : -dt) / PG.open, 0, 1); if (!(view > 0)) return; const w = PG.draw * ease(view);
    cam.fov += (PG.wide - cam.fov) * ease(view); cam.ox = Math.cos(cam.yaw) * w; cam.oy = Math.sin(cam.yaw) * w; cam.x -= cam.ox; cam.y -= cam.oy; cam.pitch += PG.tip * ease(view);
  }
  /* his hands no longer his own: what was left of his bend and of the wide view goes out of what he sees, and does not jump out of it */
  PG.settle = function (cam     , dt        )       {
    if (abs(bent[0]) + abs(bent[1]) + abs(bent[2]) + abs(bent[3]) + abs(bent[4]) > 1e-4) { const k = Math.exp(-dt / 0.07); for (let i = 0; i < 5; i++) bent[i] *= k; cam.x += bent[0]; cam.y += bent[1]; cam.z += bent[2]; cam.yaw += bent[3]; cam.pitch += bent[4]; cam.low = PG.low; } else bent.fill(0);
    widen(cam, dt, false);
  };
  /* what he looks at with his hands only now his own: before the picture that would have told them */
  PG.look = function (u     , C     )       { sim.handPlayLook(u, [C.cam.x, C.cam.y, C.cam.z], C.cam.yaw, C.cam.pitch); };
  /* small things within his reach about where he looks (some 9 degrees off, or a hand's breadth): E is for one of them, and not for the table they stand on */
  PG.light = function (t     )          { return !!t && t.rad <= PG.small && t.m <= PG.kilos; };
  PG.beside = function (u     , c     )          {
    if (!PG.on || !u || !c) return false; const cp = Math.cos(c.pitch), d = [Math.cos(c.yaw) * cp, Math.sin(c.yaw) * cp, Math.sin(c.pitch)];
    for (const t of sim.things || []) {
      if (!PG.light(t) || t.held) continue; const x = t.px - c.x, y = t.py - c.y, z = t.pz - c.z, s = x * d[0] + y * d[1] + z * d[2]; if (s < 0.1 || s > 2.5) continue;
      if (Math.sqrt(max(0, x * x + y * y + z * z - s * s)) < max(0.1, 0.16 * s) + t.rad) return true;
    }
    return false;
  };
  /* The small thing within his reach that his look is on, his gun in his hands: what E takes (fingers.ts pick's: the place on it, and how his right hand would hold it) */
  PG.near = function (u     , C     )      {
    const FM = S() && S().fingersModel, c = C && C.cam; if (!PG.on || !FM || !FM.on || !c || !PG.live(u)) return null;
    let any = false; for (const t of sim.things || []) if (PG.light(t) && !t.held && abs(t.px - c.x) < 2 && abs(t.py - c.y) < 2 && abs(t.pz - c.z) < 2.2) { any = true; break; } if (!any) return null;
    const cp = Math.cos(c.pitch), k = FM.pick(sim, u, [c.x, c.y, c.z], [Math.cos(c.yaw) * cp, Math.sin(c.yaw) * cp, Math.sin(c.pitch)], { far: S().handPlayModel.far, near: FM.snap.wide }); return k && PG.light(k.t) && Math.hypot(k.p[0] - u.x, k.p[1] - u.y) < 1.8 ? k : null;
  };

  /* ---- what is marked ---------------------------------------------------------------------------------------------------------------- */
  /* the hold the free hand would have of what he looks at: its touches, or both palms. With something in each, the hand that has room for a second small thing (looked at
     straight, that is: a little beside it, he may be about to put one down there) */
  function mark(u     , P     )       {
    const FM = S().fingersModel, PM = S().handPlayModel, k = P.mark, more = (X     ) => !!X.t && !X.tuck && !X.goal && !!k && k.miss <= FM.snap.near && !k.t.held && (X.t.rad <= PM.most || X.t.hilt) && (k.t.rad <= PM.most || k.t.hilt);
    const free = !P.R.X.t && !P.R.X.goal ? 1 : !P.L.X.t && !P.L.X.goal ? -1 : more(P.R.X) ? 1 : more(P.L.X) ? -1 : 0; held = null;
    const H = P.drive || P.on; if (!k || !free || P.air.length || H && H.X && H.X.t || P.L.down && P.L.mode === 'feel' || P.R.down && P.R.mode === 'feel') return;
    const one = FM.holdFor(sim, u, free, k, P.E1 ? P.E1.yaw : 0); let L = [one], good = one.good;
    if (good < 1 && !P.L.X.t && !P.R.X.t) { const B = FM.bothFor(sim, u, k.t, P.E1 ? P.E1.yaw : 0); if (B && B[0].good >= 0.4) { L = B; good = B[0].good; } }
    held = { k, L, good };
  }
  PG.mark = () => held;
  PG.hud = function (ctx     , u     )       {
    const POV = root.CinderGL && root.CinderGL.pov; if (!held || !POV || !POV.project) return;
    const FM = S().fingersModel, { k, L, good } = held, t = k.t, pr = (a          ) => { const p = FM.placeOf(t, a); return POV.project(p[0], p[1], p[2]); };
    const col = good >= 1 ? '214,238,198' : good >= 0.5 ? '242,196,107' : '255,138,112', line = (a          , b          , w        , al        ) => { const p = pr(a), q = pr(b); if (!p || !q) return; ctx.strokeStyle = 'rgba(16,22,26,' + (al * 0.55).toFixed(2) + ')'; ctx.lineWidth = w + 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.strokeStyle = 'rgba(' + col + ',' + al + ')'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); };
    ctx.save(); ctx.lineCap = 'round';
    const Z = FM.features(t), add = (a          , b          , s        ) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
    if (Z && L.length === 1) {
      const lit = (E     , from          , l        ) => { const d = [E.b[0] - E.a[0], E.b[1] - E.a[1], E.b[2] - E.a[2]], s = (E.len || 1); return [d[0] / s, d[1] / s, d[2] / s].map((c, i) => from[i] + c * l); };
      if (k.what === 'corner') { const v = Z.C[k.i].v; for (const E of Z.E) { const a = Math.hypot(E.a[0] - v[0], E.a[1] - v[1], E.a[2] - v[2]) < 1e-4, b = Math.hypot(E.b[0] - v[0], E.b[1] - v[1], E.b[2] - v[2]) < 1e-4; if (a || b) line(v, lit(E, v, (a ? 1 : -1) * min(0.02, 0.35 * E.len)), 1.6, 0.85); } }
      else if (k.what === 'edge') { const E = Z.E[k.i], h = min(0.022, 0.4 * E.len); line(lit(E, k.at, -h), lit(E, k.at, h), 1.6, 0.85); }
    }
    const dot = (p     , r        , ring         ) => { if (!p) return; ctx.beginPath(); ctx.arc(p.x, p.y, r + 1.2, 0, 6.2832); ctx.strokeStyle = 'rgba(16,22,26,.5)'; ctx.lineWidth = ring ? 3.4 : 1.4; ctx.stroke(); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); if (ring) { ctx.strokeStyle = 'rgba(' + col + ',.95)'; ctx.lineWidth = 1.6; ctx.stroke(); } else { ctx.fillStyle = 'rgba(' + col + ',.95)'; ctx.fill(); } };
    for (const H of L) {
      if (H.con && H.kind !== 'palm') for (const c of H.con) dot(pr(add(c.p, c.n, 0.002)), 2.6, false);
      else if (H.con) dot(pr(add(H.con[0].p, H.con[0].n, 0.002)), 6.5, true);
      else dot(pr(H.at), 6.5, true);
    }
    ctx.restore();
  };

  /* One of his hands as this picture has it, for the hand that is drawn (gl-world.ts ownHand, hand-mesh.ts); null when it goes the old way (a gun V took out) */
  if (root.CinderGL) root.CinderGL.handPose = function (u     , side        )      {
    const G = u && u.ownHands, FM = S() && S().fingersModel; if (!PG.on || !G || !G.play || G.jug || !FM || !FM.pose || G.lent === 'gun' || G.lent === 'page') return null;
    const TW = root.CinderTween, on = TW && TW.valid, p = FM.pose(sim, u, side, on ? TW.alpha : 1, on ? TW.time : sim.time || 0), D = G.play.drawn || (G.play.drawn = { L: null, R: null });
    D[side] = p ? { f: p.f, n: p.n } : null; return p;
  };

  /* What stands under the middle of his view, in place of what E would do with a gun in his hands: the way he would take what he looks at, until he has
     taken three things (he knows by then); null: nothing small before him, and the old words stand */
  const BY                         = { corner: 'by the corner', edge: 'by the edge', face: 'by its sides', hilt: 'by the handle', whole: 'whole' };
  const by = (k     )         => { const w = k.what === 'hilt' && !k.t.blade ? 'by the neck' : k.what === 'face' && k.t.blade ? 'by the flat of its blade' : BY[k.what]; return w ? ' ' + w : ''; };
  const kg = (t     ) => t.m < 0.995 ? Math.round(t.m * 1000 / 10) * 10 + ' g' : t.m.toFixed(1) + ' kg', name = (t     ) => String(t.label || t.kind);
  PG.hint = function (u     )                {
    const P = u && u.ownHands && u.ownHands.play; if (!P) return null;
    if (u.throwing && u.throwing.own) return u.throwing.own.wait && sim.time - u.throwing.t0 > u.throwing.W.tWind - 0.02 ? 'his arm is back · let go of {G}: he throws' : '';
    if (P.L.X.t || P.R.X.t || P.L.X.goal || P.R.X.goal || P.air.length) return '';
    if (!held) return null; const t = held.k.t; if (t.rad > PG.small && held.good < 0.4) return null; if (S().gripsModel.stats.holds >= 3) return '';
    return held.L.length > 1 ? '{Q} or {E} take it with both hands · ' + name(t) + ', ' + kg(t) : '{E} take it' + by(held.k) + ' · ' + name(t) + ', ' + kg(t) + ' · {Q} with his left';
  };
  /* and with his gun in his hands (near) */
  PG.hintNear = function (u     , k     )         { return '{E} take it' + by(k) + ' · ' + name(k.t) + ', ' + kg(k.t); };
  /* what his hands have, for the lines in the corner, where his gun's would be */
  const WITH                         = { pinch: 'in his fingertips', edge: 'by its edge', across: 'between thumb and fingers', wrap: 'in his hand', palm: 'on his palm' };
  PG.lines = function (u     )                  {
    const P = u && u.ownHands && u.ownHands.play; if (!P) return null; const a = P.L.X, b = P.R.X, T = u.throwing;
    if (T && T.own && !T.released && T.thing) return [name(T.thing) + ', ' + kg(T.thing) + ' · to throw'];
    if (a.t && a.t === b.t) return [name(a.t) + ', ' + kg(a.t) + ' · in both hands']; const L           = [];
    for (const [X, w] of [[a, 'Left'], [b, 'Right']]                   ) if (X.t) L.push(w + ': ' + name(X.t) + (X.tuck && X.tuck.t ? ' and ' + name(X.tuck.t).toLowerCase() : '') + ' · ' + (WITH[X.kind] || 'in his hand'));
    return L.length ? L : ['His hands are free'];
  };

  /* the keys of his hands, for the line at the foot (pov-control.ts), each row as keys.ts reads it */
  PG.busy = function ()          { return view > 0; };   // (something of his up: nothing written over his hands)
  PG.help = function (u     )           {
    const P = u && u.ownHands && u.ownHands.play, a = P && P.L.X.t, b = P && P.R.X.t;
    return ['{Q} or {LEFT} his left hand · {E} or {RIGHT} his right: click takes what he looks at and keeps it, again puts it down · held, the hand goes with the mouse · let go in a flick up, it is thrown · held again before it comes down, that hand catches it',
      (a || b ? '{R} held: turn it · {WHEEL} ' + (P && P.turn ? 'roll it' : 'lift it, nearer or further') + ' · {G} throw it at what he looks at: held, his arm waits, let go, he throws' : '{WHEEL} nearer or further') + (a && b ? ' · both hands on one thing: one held turns it about the other' : '')];
  };
})(window);
