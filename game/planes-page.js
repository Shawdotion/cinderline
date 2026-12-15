/* GENERATED from src/planes-page.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-page.ts (The 172, 7.148, piece 3): the aeroplanes of Wings in the page. Each is drawn where its body is between
   the battle's steps (battle-air.ts asks drawn()). This module also holds the camera that follows one, and the player's
   hands on its controls from its left seat.

     THE OPERATION  FLY THE 172 (play-hub.ts, IN THE AIR) launches the field's battle (airstrip.ts) through
                    launchOperation, in autoplay as every battle starts. The camera then follows its 172 from behind
                    as its pilot walks out and flies it.
     THE CAMERA     C between the chase (behind and above, lagging as a camera operator would) and the left seat, the
                    pilot's own eye (the mouse looks about; click the battle to hold the pointer). ESC lets the camera
                    go.
     THE HANDS      F takes the controls from its pilot: he lets go, and the battle's man stays in his seat. F again, or
                    ESC, gives them back, and he flies on: on the ground he stops, in the air he goes round and rejoins
                    the circuit. The keys are Fly the Spitfire's (wings-range.ts):
                      W S          the stick forward and back
                      A D          the stick left and right
                      Q E          the rudder bar
                      SHIFT Z      the throttle
                      , .  B       the left and right toe brakes, both (held); / the parking brake
                      G H          the flaps down and up a notch (10 deg)
                      L            the gear lever
                      T Y          the trim, nose up and down
                      M  SHIFT M   the key a step on (OFF R L BOTH) or back; K held: START, let go: BOTH
                      [ ]          the mixture leaner and richer (held); ; ' the propeller lever back and forward
                      J            carb heat; N the master switch; V the avionics; U the fuel selector (BOTH LEFT RIGHT
                                   OFF); O held: the gear's hand pump
                    The stick and the bar centre when let go; the throttle, flaps, trim and gear stay where they are put.
                    (Hands 7.159) A yoke, rudder pedals with toe brakes and a throttle quadrant, the mouse as the hand on
                    the yoke, and the cockpit worked by hand in the seat: planes-hands.ts, after the keys here.
     THE STRIP      the readings a pilot has (indicated airspeed, height, climb, heading, rpm, flaps, gear, trim) until
                    the panel's own instruments are drawn. While its pilot flies, it shows what he is doing.

   Page only. The hands it writes are the record's (planes.ts), which the battle's step reads. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const GL = root.CinderGL, PL = root.CinderPlanes, W = root.CinderWings;
  if (!GL || !GL.pov || !PL || !W) return;
  const POV = GL.pov, F = POV.free, PI = Math.PI, DEG = PI / 180, KT = 0.514444, FT = 0.3048;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const wrapA = (a        ) => Math.atan2(Math.sin(a), Math.cos(a));

  /* ---- the drawn pose: the pose at each of the last two steps, the draw tween's clock between them ---- */
  const SNAP = new WeakMap          ();
  function drawn(sim     , rec     )      {
    /* (Lessons) a landing replayed: the aeroplane where its trail has it (planes-lesson.ts), the battle paused */
    const RPy = root.CinderPlanesReplay;
    if (RPy && RPy.on && RPy.rec === rec) { const q = RPy.pose(sim, rec); if (q) return q; }
    const t = sim.time || 0;
    let r = SNAP.get(rec);
    if (!r) { const q = PL.poseOf(rec, {}); q.t = t; r = { p: q, c: q, ang: 0, last: performance.now() }; SNAP.set(rec, r); }
    else if (r.c.t !== t) { r.p = r.c; const q = PL.poseOf(rec, {}); q.t = t; r.c = q; }
    const TW = root.CinderTween, td = TW && TW.valid ? TW.time : t, span = r.c.t - r.p.t;
    const a = span > 1e-6 ? clamp((td - r.p.t) / span, 0, 1) : 1;
    const L = (k        ) => r.p[k] + (r.c[k] - r.p[k]) * a, LA = (k        ) => r.p[k] + wrapA(r.c[k] - r.p[k]) * a;
    /* (the blades turned by the shaft's speed over the frame's own time) */
    const now = performance.now(), dtf = Math.min(0.1, (now - r.last) / 1000);
    r.last = now; r.ang = (r.ang + (r.c.w || 0) * dtf) % (2 * PI);
    return { x: L('x'), y: L('y'), z: L('z'), angle: LA('angle'), pitch: L('pitch'), roll: LA('roll'), rpm: r.c.rpm, gear: r.c.gear, prop: r.ang };
  }
  /* its axes in the world as battle-air.ts frame() draws it: forward, starboard, up (aew-cabin.ts's, for any pose) */
  function axesOf(Q     )           {
    const cy = Math.cos(Q.angle), sy = Math.sin(Q.angle), cp = Math.cos(Q.pitch), sp = Math.sin(Q.pitch);
    const f = [cy * cp, sy * cp, sp], r0 = [sy, -cy, 0];
    const u0 = [r0[1] * f[2] - r0[2] * f[1], r0[2] * f[0] - r0[0] * f[2], r0[0] * f[1] - r0[1] * f[0]];
    const cr = Math.cos(Q.roll || 0), sr = Math.sin(Q.roll || 0);
    const r = [r0[0] * cr - u0[0] * sr, r0[1] * cr - u0[1] * sr, r0[2] * cr - u0[2] * sr];
    const u = [u0[0] * cr + r0[0] * sr, u0[1] * cr + r0[1] * sr, u0[2] * cr + r0[2] * sr];
    return [f[0], f[1], f[2], -r[0], -r[1], -r[2], u[0], u[1], u[2]];
  }
  const inWorld = (A          , v          ) => [A[0] * v[0] + A[3] * v[1] + A[6] * v[2], A[1] * v[0] + A[4] * v[1] + A[7] * v[2], A[2] * v[0] + A[5] * v[1] + A[8] * v[2]];
  function worldLook(A          , yaw        , pitch        )      {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const Fw = inWorld(A, [cy * cp, sy * cp, sp]), Rw = inWorld(A, [-sy, cy, 0]);
    const Y = Math.atan2(Fw[1], Fw[0]), Pp = Math.asin(clamp(Fw[2], -1, 1)), cY = Math.cos(Y), sY = Math.sin(Y), cP = Math.cos(Pp), sP = Math.sin(Pp);
    const rc = -Rw[0] * sY + Rw[1] * cY, ru = -Rw[0] * sP * cY - Rw[1] * sP * sY + Rw[2] * cP;
    return { yaw: Y, pitch: Pp, roll: Math.atan2(-ru, rc) };
  }
  /* the left seat's eye (m from the model's datum: forward, up, starboard; a man of middling height, EST) */
  const EYE = [-1.02, 0.47, -0.26];

  /* ---- the man in the left seat, as the battle draws its men (gl-world.ts api.figure: his own dress, his kit on him):
     his joints posed on the seat's cushion, his feet on the rudder pedals, his left hand on the yoke's horn and his right
     on the throttle, his head at the seat's eye; carried in the aeroplane's frame as it is drawn. Not drawn while the eye
     is in his seat (his own eye). The model's own seated figure is never drawn in the battle (battle-air.ts noPilot). ---- */
  const JN = { pelvis: 0, chest: 1, head: 2, lSh: 3, lEl: 4, lHa: 5, rSh: 6, rEl: 7, rHa: 8, lHi: 9, lKn: 10, lFo: 11, rHi: 12, rKn: 13, rFo: 14, butt: 15, muzzle: 16 };
  /* (m in the model's frame: forward, up, starboard; the left seat's middle 0.26 to port; EST for a man of 1.75 m) */
  const SEATED                           = {
    pelvis: [-1.10, -0.13, 0], lHi: [-1.07, -0.17, -0.10], rHi: [-1.07, -0.17, 0.10], lKn: [-0.66, -0.12, -0.13], rKn: [-0.66, -0.12, 0.13],
    lFo: [-0.36, -0.47, -0.15], rFo: [-0.36, -0.47, 0.15], chest: [-1.08, 0.27, 0], lSh: [-1.08, 0.25, -0.19], rSh: [-1.08, 0.25, 0.19],
    head: [-1.03, 0.45, 0], lHa: [-0.46, 0.01, -0.15], rHa: [-0.34, -0.04, 0.21], butt: [-1.07, -0.17, 0], muzzle: [-1.07, -0.17, 0],
  };
  const WP = new Float64Array(51);
  function seatPose(Q     , A          , zs        , dx         , rider          )               {
    for (const k in SEATED) {
      /* (Checklists and loading) a passenger's hands on his knees, not on the yoke and the throttle */
      const j = (JN       )[k], v0 = SEATED[k], v = rider && (k === 'lHa' || k === 'rHa') ? [SEATED[k === 'lHa' ? 'lKn' : 'rKn'][0] - 0.12, SEATED[k === 'lHa' ? 'lKn' : 'rKn'][1] + 0.06, SEATED[k === 'lHa' ? 'lKn' : 'rKn'][2]] : v0;
      const w = inWorld(A, [v[0] + (dx || 0), v[2] + zs, v[1]]);
      WP[j * 3] = Q.x + w[0]; WP[j * 3 + 1] = Q.y + w[1]; WP[j * 3 + 2] = Q.z + w[2];
    }
    /* the elbows: half way from shoulder to hand, dropped and out */
    for (const [sh, el, ha, sd] of [[JN.lSh, JN.lEl, JN.lHa, -1], [JN.rSh, JN.rEl, JN.rHa, 1]]) {
      const o = inWorld(A, [0, sd * 0.07, -0.10]);
      for (let c = 0; c < 3; c++) WP[el * 3 + c] = (WP[sh * 3 + c] + WP[ha * 3 + c]) / 2 + o[c];
    }
    return WP;
  }
  function drawSeated()       {
    const sim = root.sim, A = GL.active && GL.api ? GL.api : null;
    if (!A || !sim || !sim.planes || !sim.planes.length || !(POV && POV.on)) return;
    for (const r of sim.planes) {
      if (r.gone || String(r.mark).indexOf('c172') !== 0) continue;
      const Q = drawn(sim, r);
      if (Math.hypot(Q.x - POV.eye.x, Q.y - POV.eye.y) > 400) continue;
      const Ax = axesOf(Q);
      /* (Checklists and loading) every seat's man: the left and right front 0.26 m either side of the middle, the rear two
         36 in further aft (the handbook's arms, 73 against 37); not the one whose eye this is */
      for (let k = 0; k < r.seats.length; k++) {
        if (r.seats[k] == null || (k === 0 && rec === r && mode === 'seat')) continue;
        const u = sim.unitById ? sim.unitById(r.seats[k]) : null;
        if (!u) continue;
        try { A.figure(u, seatPose(Q, Ax, k % 2 ? 0.26 : -0.26, k >= 2 ? -0.914 : 0, k > 0), { facing: Q.angle, headYaw: Q.angle, onHim: false }); } catch (e) { console.warn("Cinderline: the 172's people", e); }
      }
    }
  }
  if (typeof (root       ).appendTacticalEntries === 'function') {
    const before = (root       ).appendTacticalEntries;
    (root       ).appendTacticalEntries = function (entries     ) {
      before(entries);
      const sim = root.sim;
      if (sim && sim.planes && sim.planes.length) entries.push({ depth: 1e9, draw: drawSeated });
      if (sim && sim.airRace) entries.push({ depth: 1e9, draw: drawGates });
    };
  }

  /* ---- (The race 7.152) the gates: each two pylons, chequered red and white every 20 m to the top of its band, a pennant
     on top; and the Spitfire drawn on its range's own model, turned the right way for the battle's frame ---- */
  function drawGates()       {
    const sim = root.sim, A = GL.active && GL.api ? GL.api : null, R = sim && sim.airRace;
    if (!A || !R || !(POV && POV.on)) return;
    const red = A.col('#c8322c'), white = A.col('#f2f0ea'), q = [0, 0, 0, 1];
    for (const g of R.course.gates) for (const P of [g.A, g.B]) {
      const top = g.zhi, n = Math.max(1, Math.round((top - g.g) / 20));
      for (let i = 0; i < n; i++) A.boxI(P.x, P.y, g.g + i * (top - g.g) / n, 3, 3, (top - g.g) / n, q, i % 2 ? white : red, 1);
      A.boxI(P.x, P.y, top, 6, 0.4, 3, A.quatYaw(Math.atan2(g.ty, g.tx)), red, 1);
    }
  }
  const AMs = root.CinderAirModels;
  if (AMs && AMs.MODELS && AMs.MODELS.spitfire && !AMs.MODELS.spitfireBattle) AMs.MODELS.spitfireBattle = () => Object.assign(AMs.MODELS.spitfire(), { handed: true });

  /* ---- the camera ---- */
  let rec      = null, simAt      = null, mode = 'chase', prevStep      = null, mine      = null, giving = false;
  const look = { yaw: 0, pitch: -0.08 }, cam = { x: 0, y: 0, z: 0, ok: false };
  /* (The panel 7.149) the seat's field of view: the wheel narrows it to read the panel, as a pilot leans in to look */
  let seatFov = 1.15;
  const keys = new Set        ();
  function follow(sim     , r     , how         )          {
    const FC = root.CinderFreeCam; if (!FC || !r) return false;
    if (rec && rec !== r) letGo(true);
    if (FC.active()) FC.exit();
    F.held = true; FC.enter();
    if (!FC.active()) { F.held = false; return false; }
    rec = r; simAt = sim; mode = how || 'chase'; cam.ok = false;
    prevStep = F.step;
    mine = function (           tm        ) { if (prevStep) prevStep.call(this, tm); try { place(); } catch (e) { console.warn('Cinderline: the 172\'s camera', e); } };
    F.step = mine; F.fovY = mode === 'seat' ? seatFov : 0.9;
    guard(); mount(); bar.style.display = 'block';
    return true;
  }
  function letGo(quiet          )       {
    if (!rec) return;
    if (rec.player) give(true);
    giving = true;
    if (F.step === mine) F.step = prevStep;
    if (root.CinderC172Cockpit) root.CinderC172Cockpit.tick(null);
    if (root.CinderPlanesSound && root.CinderPlanesSound.frame) root.CinderPlanesSound.frame(null, 'chase');
    prevStep = null; mine = null; F.held = false; F.roll = 0; F.inside = false;
    const FC = root.CinderFreeCam; if (FC && FC.active()) FC.exit();
    if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) { }
    rec = null; keys.clear(); giving = false;
    post = -1; watchPaint = lastStrip = -Infinity;
    if (watchCard) watchCard.hidden = true;
    if (bar) bar.style.display = 'none';
    if (!quiet) say('The camera let go of the aeroplane.');
  }
  function guard()       {
    const FC = root.CinderFreeCam; if (!FC || FC.exit.planes) return;
    const ex = FC.exit; FC.exit = function (         ) { if (rec && !giving) letGo(true); return ex.apply(this, arguments); }; FC.exit.planes = true;
  }
  /* (Race day) a helicopter in a race is followed by the same chase camera: the battle's own rotor, where it is */
  const isRot = (sim     , r     ) => !!(sim && sim.rotors && r && sim.rotors.includes(r));
  /* Watch on wheels. C visits the parties in course order. Keep the helicopter
     selected through the cut so N and the return to the air still know the field. */
  let post = -1, watchCard                     = null, watchPaint = -Infinity;
  function watchView(sim     )          {
    const R = sim.airRace, posts = R?.threat === 'watch' ? R.course.posts : null;
    if (!posts) {
      if (watchCard) watchCard.hidden = true;
      return false;
    }
    const here = posts[post], v = here && sim.vehicles.find((t     ) => t.id === here.vehicle && !t.editorRemoved);
    if (v) {
      const a = v.angle + 0.85;
      F.x = v.x + 9 * Math.cos(a); F.y = v.y + 9 * Math.sin(a);
      F.z = Math.max(sim.heightAt(F.x, F.y) + 2.5, sim.heightAt(v.x, v.y) + 3.6);
      F.vx = F.vy = F.vz = F.roll = 0; F.inside = false; F.fovY = 0.82;
      F.yaw = Math.atan2(v.y - F.y, v.x - F.x);
      F.pitch = Math.atan2(sim.heightAt(v.x, v.y) + 1.15 - F.z, 9);
    } else if (here) { post = -1; cam.ok = false; }
    const now = performance.now();
    if (now - watchPaint < 160) return !!v;
    watchPaint = now;
    if (!watchCard) {
      const card = watchCard = document.createElement('aside');
      card.id = 'watchRecord';
      card.style.cssText = 'position:fixed;right:14px;top:16%;z-index:59;width:min(280px,40vw);padding:12px 14px;background:#101d21e8;color:#dbe3df;border-top:2px solid #d2ae6e;border-radius:3px;pointer-events:none;font:12px/1.5 ui-monospace,Consolas,monospace;font-variant-numeric:tabular-nums;max-height:52vh;overflow:hidden';
      document.body.append(card);
    }
    const book = root.CinderSim.Simulation.airDefence.record(sim);
    const rows                = [];
    function row(text        , style = '') {
      const e = document.createElement('div'); e.style.cssText = style; e.textContent = text; rows.push(e);
    }
    row('WATCH ON WHEELS   /   ' + (R.over ? 'FINISH' : Math.floor(sim.time) + ' s'), 'letter-spacing:.09em;color:#e6c38a;font-weight:bold');
    row(book.finished + ' finished    ' + book.out + ' out    ' + (R.racers.length - book.finished - book.out) + ' racing', 'white-space:pre-wrap');
    for (const p of posts) {
      const b = book.sections.find((q     ) => q.id === p.vehicle);
      if (!b) continue;
      row((p === here ? '▸ ' : '') + b.name + '  /  ' + b.hull + (b.lost ? ' lost' : '') + '  ·  Gate ' + (p.gate + 1),
        'margin-top:7px;padding-top:5px;border-top:1px solid #ffffff2b;font-weight:bold;color:' + (p === here ? '#f6ce89' : '#fff'));
      const tally = [b.onFoot + ' on foot'];
      if (b.moving) tally.push(b.moving + ' in doors');
      if (b.aboard) tally.push(b.aboard + ' aboard');
      if (b.unavailable) tally.push(b.unavailable + ' unavailable');
      if (b.kind === 'bell') tally.push(b.left + ' missiles available');
      row(tally.join(' · '), 'color:#b9ccc9');
    }
    row(book.launched + ' launched · ' + book.flying + ' flying · ' + book.ended + ' ended', 'margin-top:8px;padding-top:7px;border-top:1px solid #ffffff45');
    row(book.flares + ' flares released');
    if (book.last) row(book.last.t.toFixed(1) + ' s  /  ' + book.last.end, 'color:#e6c38a');
    watchCard.hidden = false;
    watchCard.replaceChildren(...rows);
    if (v && bar) bar.textContent = v.airSection.name.toUpperCase() + '   GROUND VIEW   ·   C cycle views   N next racer   ESC leave';
    return !!v;
  }
  function place()       {
    const sim = root.sim;
    if (!rec || !sim || sim !== simAt || !((sim.planes || []).includes(rec) || isRot(sim, rec))) { letGo(true); return; }
    if (isRot(sim, rec)) { if (!watchView(sim)) chaseRotor(sim, rec); return; }
    const Q = drawn(sim, rec), A = axesOf(Q);
    if (mode === 'seat') {
      /* (the seat's eye, the model's forward, up and starboard, into the world as forward, starboard, up) */
      const e = inWorld(A, [EYE[0], EYE[2], EYE[1]]), L = worldLook(A, look.yaw, look.pitch);
      F.x = Q.x + e[0]; F.y = Q.y + e[1]; F.z = Q.z + e[2]; F.vx = F.vy = F.vz = 0;
      F.yaw = L.yaw; F.pitch = L.pitch; F.roll = L.roll; F.inside = true; F.fovY = seatFov;
      /* (The panel 7.149) the aeroplane round the eye drawn in its own frame, its panel and controls as they stand
         (c172-cockpit.ts): the frame's axes forward, starboard, up; the eye in it */
      const CK = root.CinderC172Cockpit;
      if (CK) CK.tick(rec, Q, A, [EYE[0], EYE[2], EYE[1]], look);
    } else if (mode === 'side' && root.CinderPlanesReplay && root.CinderPlanesReplay.side) {
      /* (Lessons) the replay's camera beside the runway at the touchdown, a man's eye high, turned and narrowed to keep the
         aeroplane some twenty metres across the picture */
      const CK = root.CinderC172Cockpit;
      if (CK) CK.tick(null);
      const s0 = root.CinderPlanesReplay.side, dx = Q.x - s0.x, dy = Q.y - s0.y, dz = Q.z - s0.z, d = Math.hypot(dx, dy);
      F.x = s0.x; F.y = s0.y; F.z = s0.z; F.vx = F.vy = F.vz = 0;
      F.yaw = Math.atan2(dy, dx); F.pitch = Math.atan2(dz, d); F.roll = 0; F.inside = false; F.fovY = clamp(2 * Math.atan(10 / Math.max(1, Math.hypot(d, dz))), 0.10, 0.9);
    } else {
      const CK = root.CinderC172Cockpit;
      if (CK) CK.tick(null);
      /* behind it along its way over the ground (or its heading, standing), 16 m back and 4.5 m up, eased toward */
      const v = Math.hypot(rec.p.vx, rec.p.vy), hx = v > 3 ? rec.p.vx / v : Math.cos(Q.angle), hy = v > 3 ? rec.p.vy / v : Math.sin(Q.angle);
      const tx = Q.x - hx * 16, ty = Q.y - hy * 16, gz = sim.heightAt ? sim.heightAt(clamp(tx, 0, sim.map.w), clamp(ty, 0, sim.map.h)) : 0, tz = Math.max(Q.z + 4.5, gz + 2);
      const k = cam.ok ? 0.12 : 1;
      cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.z += (tz - cam.z) * k; cam.ok = true;
      const dx = Q.x - cam.x, dy = Q.y - cam.y, dz = Q.z + 1 - cam.z;
      F.x = cam.x; F.y = cam.y; F.z = cam.z; F.vx = F.vy = F.vz = 0;
      F.yaw = Math.atan2(dy, dx); F.pitch = Math.atan2(dz, Math.hypot(dx, dy)); F.roll = 0; F.inside = false; F.fovY = 0.9;
    }
    hands(1 / 60);
    strip(sim);
    /* (Ears 7.161) the cabin's own sounds: the warning unit, the motors, the tyres, the squelch (planes-sound.ts) */
    const PS = root.CinderPlanesSound; if (PS && PS.frame) PS.frame(rec, mode);
  }

  /* (Race day) behind a helicopter along its heading, farther back and higher than behind the 172 (a rotor disc is
     some 16 m across, not a 172's 11 m span), eased toward; its race line on the strip */
  function chaseRotor(sim     , h     )       {
    const CK = root.CinderC172Cockpit; if (CK) CK.tick(null);
    const PS = root.CinderPlanesSound; if (PS && PS.frame) PS.frame(null, 'chase');
    const z = sim.rotorBase(h) + 2, hx = Math.cos(h.angle), hy = Math.sin(h.angle);
    const tx = h.x - hx * 34, ty = h.y - hy * 34, gz = sim.heightAt ? sim.heightAt(clamp(tx, 0, sim.map.w), clamp(ty, 0, sim.map.h)) : 0, tz = Math.max(z + 9, gz + 3);
    const k = cam.ok ? 0.1 : 1;
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.z += (tz - cam.z) * k; cam.ok = true;
    const dx = h.x - cam.x, dy = h.y - cam.y, dz = z - cam.z;
    F.x = cam.x; F.y = cam.y; F.z = cam.z; F.vx = F.vy = F.vz = 0;
    F.yaw = Math.atan2(dy, dx); F.pitch = Math.atan2(dz, Math.hypot(dx, dy)); F.roll = 0; F.inside = false; F.fovY = 0.9;
    const now = performance.now(); if (now - lastStrip < 120 || !bar) return; lastStrip = now;
    const RR = sim.airRace, me = RR && RR.racers.find((q     ) => q.id === h.id);
    const T = h.type || {}, v = h.speed || 0, agl = z - 2 - (sim.heightAt ? sim.heightAt(h.x, h.y) : 0);
    bar.textContent = (me ? 'RACE  place ' + me.place + '/' + RR.racers.length + '   lap ' + Math.min(me.lap + 1, RR.course.laps) + '/' + RR.course.laps + '   gate ' + ((me.gate % RR.course.gates.length) + 1) + '/' + RR.course.gates.length + '   ' + (me.out ? 'OUT: ' + me.out : me.finished != null ? 'finished ' + me.finished.toFixed(1) + ' s' : me.start != null ? (sim.time - me.start).toFixed(1) + ' s' : 'to the start') + (me.misses ? '   missed ' + me.misses : '') + '\n' : '') +
      (h.callsign || h.id) + (T.label && String(h.callsign || '').indexOf(T.label) < 0 ? ' (' + T.label + ')' : '') + '   ' + String(Math.round(v / 0.5144)).padStart(3) + ' kt   AGL ' + String(Math.round(Math.max(0, agl) / 0.3048)).padStart(5) + ' ft   ' + (h.state || '') + '\n' +
      (RR?.threat === 'watch' ? 'C ground teams   ' : 'Its crew flies it   ') + 'N next racer   ESC lets go';
  }
  /* (Race day) N: the camera to the next racer in the race, aeroplane or helicopter, in the order they started */
  function nextRacer()          {
    const sim = root.sim, RR = sim && sim.airRace; if (!RR || !RR.racers || !RR.racers.length) return false;
    const at = RR.racers.findIndex((q     ) => q.id === rec.id);
    for (let k = 1; k <= RR.racers.length; k++) {
      const q = RR.racers[(at + k) % RR.racers.length];
      const o = q.kind === 'rotor' ? (sim.rotorById && sim.rotorById(q.id)) : sim.planes.find((p     ) => p.id === q.id);
      if (o && o !== rec && !q.out) { if (rec.player) give(true); return follow(sim, o, 'chase'); }
    }
    return false;
  }

  /* (Ears 7.161) the dual warning unit's tones were a square-wave beeper here (7.151); they are the cabin's own sounds
     now, on the battle's player under the headset's cups (planes-sound.ts) */

  /* ---- the hands ---- */
  let lastT = 0;
  function take()       {
    if (!rec || isRot(root.sim, rec)) return;
    rec.player = true;
    const PH = root.CinderPlanesHands; if (PH && PH.takeOver) PH.takeOver(rec);
    say(rec.id + ": you have control. W S stick, A D roll, Q E rudder, SHIFT Z throttle, , . toe brakes (B both, / parking brake), G H flaps, L gear, T Y trim; M key, K start, [ ] mixture, ; ' propeller, J carb heat, N master, U fuel. In the seat the cockpit works by hand, X puts the mouse on the yoke; ` binds a yoke, pedals, a quadrant. F gives it back.", 9000);
  }
  function give(quiet          )       {
    if (!rec || !rec.player) return;
    rec.player = false;
    const PH = root.CinderPlanesHands; if (PH && PH.giveBack) PH.giveBack(rec);
    const st = rec.pilot;
    /* (he takes it back where it is: on the ground to a stop, in the air round again into the circuit) */
    if (st) { st.phase = rec.p.onGround ? 'rollout' : 'goaround'; st.since = root.sim ? root.sim.time : 0; st.tgo = false; st.leg = 0; }
    if (!quiet) say(rec.id + ': back to its pilot.');
  }
  const has = (...c          ) => c.some((k) => keys.has(k));
  function hands(dt0        )       {
    if (!rec || !rec.player) return;
    const now = performance.now(), dt = lastT ? clamp((now - lastT) / 1000, 0, 0.1) : dt0; lastT = now;
    const h = rec.hands, to = (v        , t        , r        ) => (v < t ? Math.min(t, v + r * dt) : Math.max(t, v - r * dt));
    const ax = (neg          , pos          ) => (has(...pos) ? 1 : 0) - (has(...neg) ? 1 : 0);
    /* (the stick and the bar sprung to the middle: held, they go over at three quarters of their travel a second) */
    h.pitch = to(h.pitch, ax(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']), 1.5);
    h.roll = to(h.roll, ax(['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight']), 2);
    h.yaw = to(h.yaw, ax(['KeyQ'], ['KeyE']), 2);
    h.throttle = clamp(h.throttle + ax(['KeyZ', 'ControlLeft'], ['ShiftLeft', 'ShiftRight']) * 0.4 * dt, 0, 1);
    h.trim = clamp(h.trim + ax(['KeyY'], ['KeyT']) * 0.5 * DEG * dt, -15 * DEG, 15 * DEG);
    /* (Hands 7.159) the devices, the mouse's hand on the yoke, the toe brakes and the parking brake's valve
       (planes-hands.ts), over what the keys did */
    const PH = root.CinderPlanesHands;
    if (PH && PH.frame) PH.frame(rec, dt, keys);
    else h.brake = has('KeyB') ? 1 : 0;
    /* (Operation 7.151) the mixture and propeller knobs, held: across their travel in two seconds; the hand pump */
    h.mix = clamp((h.mix == null ? 1 : h.mix) + ax(['BracketLeft'], ['BracketRight']) * 0.5 * dt, 0, 1);
    h.prop = clamp((h.prop == null ? 1 : h.prop) + ax(['Semicolon'], ['Quote']) * 0.5 * dt, 0, 1);
    h.handPump = has('KeyO') ? 1 : 0;
  }
  function onKey(e               , down         )       {
    if (!rec) return;
    const tag = (e.target       ) && (e.target       ).tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    /* (Hands 7.159) the CONTROLS page's keys are its own; an ESC that lets the mouse go from the yoke or the look is
       not a hand given back */
    const PH = root.CinderPlanesHands;
    if (PH && PH.pageOpen && PH.pageOpen()) return;
    if (down && e.code === 'Escape' && (document.pointerLockElement || (PH && PH.justUnlocked && PH.justUnlocked()))) return;
    /* (Lessons) ESC ends a replay before it lets anything go */
    const RPy = root.CinderPlanesReplay;
    if (down && e.code === 'Escape' && RPy && RPy.on) { RPy.stop(); e.preventDefault(); return; }
    if (down) {
      if (e.code === 'KeyC' && !e.repeat && isRot(root.sim, rec) && root.sim.airRace?.threat === 'watch') {
        if (++post >= root.sim.airRace.course.posts.length) post = -1;
        cam.ok = false; watchPaint = lastStrip = -Infinity;
        e.preventDefault(); e.stopImmediatePropagation(); return;
      }
      if (e.code === 'KeyN' && !e.repeat && !rec.player && root.sim && root.sim.airRace) { nextRacer(); e.preventDefault(); return; }
      if (isRot(root.sim, rec) && (e.code === 'KeyF' || e.code === 'KeyC')) { e.preventDefault(); return; }
      if (e.code === 'KeyF' && !e.repeat) { rec.player ? give() : take(); e.preventDefault(); return; }
      if (e.code === 'KeyC' && !e.repeat) { mode = mode === 'seat' ? 'chase' : 'seat'; cam.ok = false; e.preventDefault(); return; }
      if (e.code === 'Escape') { if (rec.player) give(); else letGo(); e.preventDefault(); return; }
      if (rec.player && !e.repeat) {
        const h = rec.hands;
        if (e.code === 'KeyG') h.flap = clamp(Math.round(h.flap * 3 + 1) / 3, 0, 1);
        if (e.code === 'KeyH') h.flap = clamp(Math.round(h.flap * 3 - 1) / 3, 0, 1);
        if (e.code === 'KeyL') h.gear = h.gear > 0.5 ? 0 : 1;
        /* (Operation 7.151) the key, the switches, the selector */
        const k0 = h.key != null ? h.key : h.mags ? 3 : 0;
        if (e.code === 'KeyM') { h.key = clamp(k0 + (e.shiftKey ? -1 : 1), 0, 3); h.mags = h.key ? 1 : 0; }
        if (e.code === 'KeyK') { h.key = 4; h.mags = 1; }
        if (e.code === 'KeyJ') h.carb = h.carb ? 0 : 1;
        /* (The instructor) N the master, both sides; SHIFT N its ALT side alone (the road's hands.alt); I the alternate
           static valve under the throttle (hands.altStatic) */
        if (e.code === 'KeyN' && !e.shiftKey) h.master = h.master ? 0 : 1;
        if (e.code === 'KeyN' && e.shiftKey) h.alt = (h.alt == null ? h.master : h.alt) ? 0 : 1;
        if (e.code === 'KeyI') h.altStatic = h.altStatic ? 0 : 1;
        if (e.code === 'KeyV') h.avionics = h.avionics ? 0 : 1;
        if (e.code === 'KeyU') h.fuel = [3, 1, 2, 0][([3, 1, 2, 0].indexOf(h.fuel == null ? 3 : h.fuel) + 1) % 4];
      }
    }
    /* (the key springs back from START to BOTH when let go) */
    if (!down && e.code === 'KeyK' && rec.player && rec.hands.key === 4) rec.hands.key = 3;
    if (rec.player || mode === 'seat') { down ? keys.add(e.code) : keys.delete(e.code); if (/^(Key[WASDQEBTYZO]|Arrow|Shift|Control|Bracket|Semicolon|Quote|Comma|Period)/.test(e.code)) e.preventDefault(); }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', (e) => onKey(e, true), true);
    window.addEventListener('keyup', (e) => onKey(e, false), true);
    /* (Hands 7.159) the look in the seat is a drag (planes-hands.ts, which has the mouse there); the wheel narrows the view
       unless it is over a knob, which it turns */
    window.addEventListener('wheel', (e) => { if (!rec || mode !== 'seat') return; const PH = root.CinderPlanesHands; if (PH && PH.overKnob && PH.overKnob()) return; seatFov = clamp(seatFov * Math.exp(e.deltaY * 0.0012), 0.40, 1.30); e.preventDefault(); }, { passive: false, capture: true });
  }

  /* ---- the strip and the word ---- */
  let bar      = null, hint      = null, hintUntil = 0;
  function mount()       {
    if (bar) return;
    bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:60;font:12px/1.35 ui-monospace,Consolas,monospace;color:#e8ece6;background:rgba(18,22,24,.78);border:1px solid rgba(255,255,255,.14);border-radius:6px;padding:6px 10px;white-space:pre;pointer-events:none;display:none';
    hint = document.createElement('div');
    hint.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:61;font:13px/1.4 system-ui,sans-serif;color:#f1f3ee;background:rgba(18,22,24,.82);border-radius:6px;padding:6px 12px;max-width:760px;text-align:center;pointer-events:none;display:none';
    document.body.appendChild(bar); document.body.appendChild(hint);
    setInterval(() => { if (hint.style.display === 'block' && performance.now() > hintUntil) hint.style.display = 'none'; }, 250);
  }
  function say(t        , ms         )       { mount(); hint.textContent = t; hint.style.display = 'block'; hintUntil = performance.now() + (ms || 3500); }
  const PHASE                         = { start: 'starting the engine', taxi: 'taxiing out', runup: 'running up at the hold', lineup: 'lining up', takeoff: 'taking off',
    circuit: 'in the circuit', goaround: 'going round', flare: 'flaring', rollout: 'on the landing run', stopped: 'stopped' };
  let lastStrip = 0;
  function strip(sim     )       {
    const now = performance.now(); if (now - lastStrip < 120 || !bar) return; lastStrip = now;
    const p = rec.p, b = rec.b, E = W.eulerOf(b), st = rec.pilot, C = sim.airstripCrew;
    const hdg = Math.round(((E.psi / DEG) % 360 + 360) % 360), flap = Math.round((b.ctl[W.CH.flap] || 0) / DEG), g = b.ctl[W.CH.gear];
    const who = rec.player ? 'YOU HAVE CONTROL  (F gives it back)' : st && st.phase ? 'Its pilot: ' + (PHASE[st.phase] || st.phase) + (st.phase === 'circuit' && st.legName ? ', ' + st.legName : '') + '   (F takes control)'
      : C && C.phase !== 'seated' ? 'Its pilot is walking out to it' : '';
    const RR = sim.airRace, me = RR && RR.racers.find((q     ) => q.id === rec.id);
    const race = me ? 'RACE  place ' + me.place + '/' + RR.racers.length + '   lap ' + Math.min(me.lap + 1, RR.course.laps) + '/' + RR.course.laps + '   gate ' + ((me.gate % RR.course.gates.length) + 1) + '/' + RR.course.gates.length + '   ' + (me.finished != null ? 'finished ' + me.finished.toFixed(1) + ' s' : me.start != null ? (sim.time - me.start).toFixed(1) + ' s' : 'to the start') + (me.misses ? '   missed ' + me.misses : '') + '\n' : '';
    /* (Hands 7.159) the hand on the yoke, the brakes */
    const PH = root.CinderPlanesHands, hl = PH && PH.stripLine ? PH.stripLine(rec) : '';
    if (mode === 'seat' && root.CinderC172Cockpit) { bar.textContent = race + (hl ? hl + '\n' : '') + who + '   C camera (seat)   ESC lets go'; return; }
    bar.textContent = race + rec.id + '   IAS ' + String(Math.round(p.ias / KT)).padStart(3) + ' kt   ALT ' + String(Math.round((p.z + (sim.datumASL || 0)) / FT)).padStart(5) + ' ft   AGL ' + String(Math.round(Math.max(0, p.agl) / FT)).padStart(5) +
      ' ft   VS ' + String(Math.round(p.vz / 0.00508)).padStart(5) + ' fpm   HDG ' + String(hdg).padStart(3) + '   RPM ' + String(Math.round(p.rpm)).padStart(4) + '\n' +
      'THR ' + Math.round(rec.hands.throttle * 100) + '%   FLAPS ' + flap + '   GEAR ' + (g > 0.95 ? 'DOWN' : g < 0.05 ? 'UP' : 'IN TRANSIT') + '   TRIM ' + (rec.hands.trim / DEG).toFixed(1) +
      '   ' + (rec.hands.alt === 0 ? 'ALT OFF   ' : '') + (rec.hands.altStatic ? 'ALT STATIC   ' : '') + 'BRAKES ' + (rec.hands.brake > 0.5 || (rec.hands.brakeL || 0) > 0.5 || (rec.hands.brakeR || 0) > 0.5 ? 'ON' : 'off') + (rec.hands.park ? ' (PARK)' : '') + '   KEY ' + ['OFF', 'R', 'L', 'BOTH', 'START'][rec.hands.key != null ? rec.hands.key : rec.hands.mags ? 3 : 0] + (rec.crashed ? '   ' + rec.crashed.toUpperCase() : '') + '\n' + (hl ? hl + '\n' : '') + who + '   C camera (' + mode + ')   ESC lets go';
  }

  /* ---- the way in: FLY THE 172 ---- */
  /* (The race) RACE THE 172: the field's battle with the race (airrace.ts), the camera on the 172 */
  /* (Race day) the race's own spec (a course, a field, a threat: airrace.ts) as the second argument */
  async function openRace(extra      , spec      )                   {
    const S = root.CinderSim && root.CinderSim.Simulation;
    if (!S || !S.airRaceSettings) return false;
    return open(Object.assign(S.airRaceSettings(spec || {}), extra || {}), true);
  }
  async function open(extra      , race          , seed         )                   {
    const S = root.CinderSim && root.CinderSim.Simulation;
    if (!S || !S.c172Settings || typeof root.launchOperation !== 'function') return false;
    const old = root.sim;
    /* (the setup's own day and weather unless a caller asks for others: the gallery's films ask for a clear day) */
    /* (Lessons) a seed of the caller's: the same battle again, its day, its wind and its light */
    root.launchOperation(seed, true, race ? extra : Object.assign(S.c172Settings({}), extra || {}));
    for (let k = 0; k < 900 && root.sim === old; k++) await new Promise((r) => setTimeout(r, 50));
    const sim = root.sim, AR0 = sim && sim.airRace;
    let r = sim && sim.planes && sim.planes[0];
    /* (Race day) a laid course's camera on its first racer: a helicopter when the field is all helicopters */
    if (race && AR0 && AR0.scratch && AR0.racers.length) { const q = AR0.racers[0]; r = q.kind === 'rotor' ? sim.rotorById(q.id) : sim.planes.find((p     ) => p.id === q.id); }
    if (!r) return false;
    follow(sim, r, 'chase');
    if (race && AR0?.threat === 'watch') {
      say('WATCH ON WHEELS   ·   C visits the ground teams   ·   N follows the next helicopter', 6000);
      return true;
    }
    /* (Race day) a laid course says its own name and field */
    if (race && AR0 && AR0.scratch) { say((AR0.course.name || 'The air race').toUpperCase() + ': ' + AR0.racers.length + ' racers, ' + AR0.course.gates.length + ' gates, ' + AR0.course.laps + ' laps, the lights in ' + Math.max(0, Math.round(AR0.go - sim.time)) + ' s' + (AR0.threat ? ', through the guns' : '') + '.' + (AR0.racers.some((q     ) => q.id === r.id) ? ' F takes the controls, C the camera.' : '') + ' N the next racer.', 8000); return true; }
    say(race ? 'RACE THE 172: ' + r.id + ' against ' + (sim.planes.length - 1) + ' others, six gates, two laps. F takes the controls, C the camera.' : 'FLY THE 172: ' + r.id + ' on the ramp, its pilot walking out to it. F takes the controls, C the camera.', 7000);
    return true;
  }

  /* (the camera set by a hand other than the keys: the gallery's scenes; look in the seat: yaw right +, pitch up +) */
  function view(m        , lookYaw         , lookPitch         , fov         )       { mode = m === 'seat' ? 'seat' : m === 'side' ? 'side' : 'chase'; cam.ok = false; if (lookYaw != null) look.yaw = lookYaw; if (lookPitch != null) look.pitch = lookPitch; if (fov != null) seatFov = clamp(fov, 0.3, 1.4); }
  /* (Ears 7.161) the camera, the cockpit and the cabin's sounds put where the aeroplane is now, by whoever needs it before
     the next picture (the sound's update, which a microphone's offline take runs without pictures) */
  function refresh()       {
    if (!rec || !mine) return;
    try { place(); } catch (e) { }
    /* (the eye the battle's sound hears from is the view's: the free camera's place, as the next picture will put it) */
    if (mode !== 'seat' && POV && POV.eye && POV.on) { POV.eye.x = F.x; POV.eye.y = F.y; POV.eye.z = F.z; POV.yaw = F.yaw; POV.pitch = F.pitch; }
  }
  root.CinderPlanesPage = { drawn, axesOf, follow, letGo, take, give, open, openRace, view, say, refresh, get rec() { return rec; }, get mode() { return mode; }, seatOf: () => (rec && mode === 'seat' ? rec : null), EYE, look };
})(typeof globalThis !== 'undefined' ? globalThis : this);
