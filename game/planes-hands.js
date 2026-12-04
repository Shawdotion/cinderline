/* GENERATED from src/planes-hands.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-hands.ts (Hands 7.159): the 172 in a pilot's own hands. Its controls worked by a yoke, rudder pedals with toe
   brakes and a throttle quadrant, by the mouse as the hand on the yoke, and its cockpit worked by hand.

     THE DEVICES   a yoke, rudder pedals with their toe brakes, a throttle quadrant (throttle, propeller, mixture), a trim
                   wheel and their buttons, read through the browser's Gamepad API every picture. Each control is bound on
                   the CONTROLS page (the button by the strip, or the ` key): BIND, then move the thing meant. CALIBRATE,
                   then move every control through its whole travel, let the yoke and the pedals go, and press DONE: the
                   page learns each axis's ends and where it rests. A centred axis (the yoke, the pedals) reads -1 to 1
                   about its rest, nothing within its dead band and the rest of its travel spread over what is left, so its
                   stops still reach the surfaces' stops; a lever (a throttle, a toe brake) 0 to 1 between its ends. The
                   bindings are kept in this browser, each device under the name it gives itself.
                   Whatever moved last has a control: a lever moved takes the throttle from the keys, a key pressed takes it
                   back, as a second hand on the quadrant does.
     THE MOUSE     the hand on the yoke, never an aim the aeroplane is flown to. Hold the left button on the yoke, or the
                   middle button anywhere, or press X to leave the hand there: the mouse's travel moves the yoke itself,
                   away from you forward, toward you back, sideways turning it, up to its stops (the surfaces' own, as the
                   yoke is drawn). Let go and the yoke goes back where the trim holds it. So the elevator stands where the
                   hand holds it and the trim takes the load off the hand, as in the aeroplane: trim while holding and the
                   yoke stays put, only the hand's push or pull goes (the strip shows it); let go once trimmed and nothing
                   moves.
     THE COCKPIT   in the left seat the cursor is free. Over a control it names it and what it is set to; a click works a
                   switch, steps the key or the fuel selector (the right button steps back), sets the gear lever; a drag
                   pushes or pulls a knob (the throttle, the propeller, the mixture, carb heat, the parking brake), moves
                   the flap lever to a notch or rolls the trim wheel; the mouse wheel turns a knob (the altimeter's setting,
                   the directional gyro's card, the radios' frequencies, the transponder's figures) or fine-sets a
                   push-pull knob as its vernier does. Held on the key at BOTH: START, until let go. A drag anywhere else,
                   or with the right button, looks about; the wheel elsewhere narrows the view to read the panel.
     THE BRAKES    the toe brakes, one each side: the pedals' toe axes, or the keys (, the left, . the right, B both). The
                   parking brake (its handle under the panel's left, or /): pulled, its valve keeps the pressure the toes
                   put in, as the 172's does; so set it with the toes pressed. Until the battle's wheels take a brake each
                   (planes.ts, wings.ts: brakeL, brakeR, park), the page puts the harder of the two on both wheels and
                   holds the valve itself.

   Page only, but for the arithmetic, which the edition's test reads without one. Everything it does is what a hand does
   to rec.hands (planes.ts), the record the battle's step reads, and to the knobs of the instruments and radios. */
(function (root     ) {
  'use strict';
  const PI = Math.PI, DEG = PI / 180;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);

  /* =============================== the arithmetic, page or no page =============================== */

  /* An axis's reading from its raw value and its calibration: c.lo, c.hi its ends, c.mid its rest, c.dead its band (a
     fraction of each half), c.inv turned round. Centred: -1 to 1 about the rest, nothing inside the band, the rest of
     each half spread over what is left. A lever: 0 to 1 between its ends, a hair (c.end) kept at each so a worn pot
     still reaches them. The Gamepad API hands axes in -1 to 1 already, so an axis never calibrated reads as that. */
  function axisOf(raw        , c     , centred         )         {
    const lo = c && c.hi > c.lo ? c.lo : -1, hi = c && c.hi > c.lo ? c.hi : 1;
    if (!(raw === raw)) return 0;
    if (centred) {
      const mid = c && c.mid != null && c.mid > lo && c.mid < hi ? c.mid : (lo + hi) / 2;
      let v = raw >= mid ? (raw - mid) / (hi - mid) : (raw - mid) / (mid - lo);
      const d = c && c.dead != null ? c.dead : 0.03, a = Math.abs(v);
      v = a <= d ? 0 : Math.sign(v) * (a - d) / (1 - d);
      v = clamp(v, -1, 1);
      return c && c.inv ? -v : v;
    }
    const e = c && c.end != null ? c.end : 0.01;
    const v = clamp(((raw - lo) / (hi - lo) - e) / (1 - 2 * e), 0, 1);
    return c && c.inv ? 1 - v : v;
  }

  /* the elevator's and ailerons' travel each way (rad, wings-fly.ts commands reads the same figures) */
  function travelOf(rec     )      {
    const f = rec && rec.b && rec.b.af && rec.b.af.ctl ? rec.b.af.ctl.e.fig : null;
    return { eLo: f ? -f.eLo : 0.4, eHi: f ? f.eHi : 0.4, aLo: f ? -f.aLo : 0.3, aHi: f ? f.aHi : 0.3 };
  }
  /* the elevator a hand on the yoke and the trim give, as wings-fly.ts commands gives it: the hand's share of the travel
     each way, the trim's added, kept within the stops; and the hand that gives an elevator with a trim */
  const elevOf = (pitch        , trim        , t     ) => clamp((pitch > 0 ? pitch * t.eHi : pitch * t.eLo) + trim, -t.eLo, t.eHi);
  const handFor = (E        , trim        , t     ) => { const d = E - trim; return clamp(d >= 0 ? d / t.eHi : d / t.eLo, -1, 1); };

  /* The mouse's hand on the yoke (MH): the elevator it holds (rad) and the wheel's turn (the aileron's hand, -1 to 1).
     grab: the hand closes on the yoke where it stands; move: the mouse's travel (px) carries it, px of travel (set.px)
     for the elevator's whole travel and half that for the wheel's each way; hold: the hands the battle reads, so that the
     elevator stays where the hand is whatever the trim does. */
  function handGrab(MH     , rec     )       {
    const t = travelOf(rec), h = rec.hands;
    MH.E = elevOf(h.pitch || 0, h.trim || 0, t); MH.A = h.roll || 0; MH.on = true;
  }
  function handMove(MH     , rec     , dx        , dy        , set     )       {
    const t = travelOf(rec), px = Math.max(100, (set && set.px) || 600);
    MH.E = clamp(MH.E + (set && set.invY ? -dy : dy) * (t.eLo + t.eHi) / px, -t.eLo, t.eHi);
    MH.A = clamp(MH.A + dx * 2 / px, -1, 1);
  }
  function handHold(MH     , rec     )       {
    const t = travelOf(rec), h = rec.hands;
    h.pitch = handFor(MH.E, h.trim || 0, t); h.roll = MH.A;
  }
  /* the hand's push or pull: how far from the trim's rest it holds the elevator (rad, + aft) */
  function handLoad(MH     , rec     )         { const t = travelOf(rec); return MH.E - elevOf(0, rec.hands.trim || 0, t); }

  /* The parking brake's valve, as the 172's: pulled (park 1), it shuts the lines between the toes' cylinders and the
     brakes, so the pressure the toes put in stays, whether they pressed before it was pulled or after (the handbook's
     way: the toes first, then the handle); pushed in, it lets the pressure go. V.held is what it keeps, each side. */
  function valve(V     , park        , L        , R        )           {
    if (!park) { V.held = [0, 0]; return [L, R]; }
    V.held = [Math.max(V.held[0] || 0, L), Math.max(V.held[1] || 0, R)];
    return [V.held[0], V.held[1]];
  }

  /* A point of the cockpit (the drawing's frame: forward from the firewall, up, to starboard; m) on the screen of the
     seat's camera, as gl-world.ts craftPass makes it: the eye in the cockpit's frame (forward, starboard, up), the look's
     yaw to starboard and pitch up, the picture's height over its field of view. [x, y (px from the top left), depth (m),
     px per metre at that depth], or null behind the eye. */
  function onScreen(q          , eye          , yaw        , pitch        , fovY        , Wpx        , Hpx        )                  {
    const p = [q[0] - eye[0], q[2] - eye[1], q[1] - eye[2]];
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const z = p[0] * cy * cp + p[1] * sy * cp + p[2] * sp;
    if (!(z > 0.03)) return null;
    const x = -p[0] * sy + p[1] * cy, y = -p[0] * sp * cy - p[1] * sp * sy + p[2] * cp;
    const f = (Hpx / 2) / Math.tan(fovY / 2);
    return [Wpx / 2 + f * x / z, Hpx / 2 - f * y / z, z, f / z];
  }

  /* the radios' steps: a COM in 25 kHz (118.000 to 136.975), a NAV in 50 kHz (108.00 to 117.95); the knob's inner part
     the kHz (wrapping within the MHz, as the sets' own do), its outer the MHz */
  function tune(f        , nav         , d        , mhz         )         {
    const lo = nav ? 108 : 118, hi = nav ? 117 : 136, st = nav ? 0.05 : 0.025;
    let M = Math.floor(f + 1e-6), k = Math.round((f - M) / st);
    const n = Math.round(1 / st);
    if (mhz) M = lo + (((M - lo + d) % (hi - lo + 1)) + (hi - lo + 1)) % (hi - lo + 1);
    else k = ((k + d) % n + n) % n;
    return +(M + k * st).toFixed(3);
  }
  /* a transponder's figure turned: each 0 to 7 */
  function squawk(code        , digit        , d        )         {
    const s = String(code).padStart(4, '0').split('').map(Number);
    s[digit] = ((s[digit] + d) % 8 + 8) % 8;
    return +s.join('');
  }

  const MATH = { axisOf, travelOf, elevOf, handFor, handGrab, handMove, handHold, handLoad, valve, onScreen, tune, squawk };
  const PH      = root.CinderPlanesHands = { MATH };
  if (typeof module !== 'undefined') module.exports = PH;
  if (typeof document === 'undefined' || typeof navigator === 'undefined') return;

  /* =============================== the page =============================== */
  const PG = () => root.CinderPlanesPage, CK = () => root.CinderC172Cockpit;
  const recOf = () => { const P = PG(); return P ? P.rec : null; };
  const inSeat = () => { const P = PG(); return !!(P && P.rec && P.mode === 'seat'); };
  const control = () => { const r = recOf(); return !!(r && r.player); };
  const surface = () => (typeof root.canvas !== 'undefined' && root.canvas ? root.canvas : document.querySelector('#battlefield'));
  const glCanvas = () => { const I = root.CinderGL && root.CinderGL.internal; return I && I.gl ? I.gl.canvas : surface(); };
  function say(t        , ms         )       { const P = PG(); if (P && P.say) P.say(t, ms); }

  /* ---- what is kept: the bindings, each device's axes' ends and rests, the mouse's travel ---- */
  const STORE = 'cinderline.c172.hands.v1';
  const fresh = () => ({ binds: {}       , cal: {}       , mouse: { px: 600, invY: false } });
  let SET      = fresh();
  try { const s = JSON.parse(localStorage.getItem(STORE) || 'null'); if (s && s.binds) SET = Object.assign(fresh(), s); } catch (e) { }
  function keep()       { try { localStorage.setItem(STORE, JSON.stringify(SET)); } catch (e) { } }

  /* ---- the controls a device can work ---- */
                                                                                                
  const CH         = [
    { k: 'pitch', name: 'Yoke, fore and aft (back: nose up)', axis: true, centred: true, keys: ['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown'] },
    { k: 'roll', name: 'Yoke, turned (right: right wing down)', axis: true, centred: true, keys: ['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'] },
    { k: 'yaw', name: 'Rudder pedals (right pedal in: nose right)', axis: true, centred: true, keys: ['KeyQ', 'KeyE'] },
    { k: 'toeL', name: 'Left toe brake', axis: true, keys: ['Comma', 'KeyB'] },
    { k: 'toeR', name: 'Right toe brake', axis: true, keys: ['Period', 'KeyB'] },
    { k: 'throttle', name: 'Throttle (black)', axis: true, keys: ['ShiftLeft', 'ShiftRight', 'KeyZ', 'ControlLeft'] },
    { k: 'prop', name: 'Propeller (blue)', axis: true, keys: ['Semicolon', 'Quote'] },
    { k: 'mix', name: 'Mixture (red)', axis: true, keys: ['BracketLeft', 'BracketRight'] },
    { k: 'trimAx', name: 'Trim wheel (its whole travel: the trim\'s)', axis: true, keys: ['KeyT', 'KeyY'] },
    { k: 'brakes', name: 'Both toe brakes, held' },
    { k: 'park', name: 'Parking brake, each press pulls or pushes it' },
    { k: 'trimUp', name: 'Trim nose up, held' }, { k: 'trimDn', name: 'Trim nose down, held' },
    { k: 'thrUp', name: 'Throttle open, held' }, { k: 'thrDn', name: 'Throttle closed, held' },
    { k: 'flapDn', name: 'Flaps down a notch' }, { k: 'flapUp', name: 'Flaps up a notch' },
    { k: 'gearDn', name: 'Gear lever down' }, { k: 'gearUp', name: 'Gear lever up' }, { k: 'gearT', name: 'Gear lever, each press' },
    { k: 'carbT', name: 'Carb heat, each press' },
    { k: 'ptt', name: 'Push to talk (the mic key), held' },
    { k: 'yokeT', name: 'Mouse hand on the yoke, each press' },
    { k: 'takeT', name: 'Take or give control, each press' },
    { k: 'viewT', name: 'Seat or chase camera, each press' },
  ];
  const CHK                       = {}; for (const c of CH) CHK[c.k] = c;
  /* a pad on the browser's standard mapping (a games controller), when nothing is bound for it: the left stick the yoke,
     the right stick's x the pedals, the triggers the toe brakes, the bumpers the throttle, the pad's arrows the trim and
     the flaps, A the parking brake, X carb heat, Y the gear, START take control, BACK the camera */
  const STD                      = {
    pitch: { kind: 'axis', i: 1 }, roll: { kind: 'axis', i: 0 }, yaw: { kind: 'axis', i: 2 }, toeL: { kind: 'button', i: 6 }, toeR: { kind: 'button', i: 7 },
    thrDn: { kind: 'button', i: 4 }, thrUp: { kind: 'button', i: 5 }, trimDn: { kind: 'button', i: 12 }, trimUp: { kind: 'button', i: 13 },
    flapUp: { kind: 'button', i: 14 }, flapDn: { kind: 'button', i: 15 }, park: { kind: 'button', i: 0 }, carbT: { kind: 'button', i: 2 }, gearT: { kind: 'button', i: 3 },
    takeT: { kind: 'button', i: 9 }, viewT: { kind: 'button', i: 8 },
  };

  /* ---- the devices: each connected gamepad by the name it gives itself (a second of the same name numbered) ---- */
  function pads()        {
    let list        = [];
    try { list = Array.from(navigator.getGamepads ? navigator.getGamepads() : []).filter((p     ) => p && p.connected); } catch (e) { list = []; }
    const seen                         = {};
    return list.map((p     ) => { const n = seen[p.id] = (seen[p.id] || 0) + 1; return { p, key: n > 1 ? p.id + ' #' + n : p.id }; });
  }
  const rawOf = (p     , kind        , i        ) => {
    if (kind === 'axis') { const v = p.axes[i]; return v == null ? NaN : v; }
    const b = p.buttons[i]; return b ? (typeof b.value === 'number' && b.value > 0 ? b.value : b.pressed ? 1 : 0) : NaN;
  };
  /* the binding in force for a control: the kept one, or the standard pad's when nothing at all is bound */
  function bindOf(k        , P       )      {
    const B = SET.binds[k]; if (B) return B;
    if (Object.keys(SET.binds).length) return null;
    const s = P.find((d) => d.p.mapping === 'standard');
    return s && STD[k] ? Object.assign({ dev: s.key }, STD[k]) : null;
  }
  /* a control's reading from its device: an axis bound to an axis or an analogue button (a trigger); a button bound to a
     button or an axis past its middle */
  function readOf(c      , B     , d     )         {
    const raw = rawOf(d.p, B.kind, B.i);
    if (!(raw === raw)) return NaN;
    if (c.axis) {
      if (B.kind === 'button') return B.inv ? 1 - raw : raw;
      const cal = Object.assign({}, (SET.cal[d.key] || {})[B.i] || {}, { dead: B.dead, inv: B.inv });
      return axisOf(raw, cal, !!c.centred);
    }
    return B.kind === 'axis' ? ((B.inv ? -raw : raw) > 0.5 ? 1 : 0) : raw > 0.5 ? 1 : 0;
  }

  /* ---- each picture's hands: the devices, the mouse's hand, the toes and the valve, after the keys (planes-page.ts) ---- */
  const OWN                         = {}, REF                         = {}, BTN                         = {}, HELD                         = {};
  const MH      = { on: false, E: 0, A: 0, how: '' };
  const V      = { held: [0, 0] };
  let padNow                         = {};
  /* keys: the keys held (planes-page.ts's own set); dt in s */
  function frame(rec     , dt        , keys             )       {
    const h = rec.hands, P = pads(), byKey                      = {};
    for (const d of P) byKey[d.key] = d;
    padNow = {};
    for (const c of CH) {
      const B = bindOf(c.k, P), d = B ? byKey[B.dev] : null;
      if (!B || !d) continue;
      const v = readOf(c, B, d);
      if (v === v) padNow[c.k] = v;
    }
    /* who has each axis: a key held for it takes it; the device takes it once it has moved from where it was when it
       lost it (a twentieth of its travel) */
    for (const c of CH) {
      if (!c.axis) continue;
      const v = padNow[c.k];
      if (c.keys && c.keys.some((k) => keys.has(k))) { OWN[c.k] = 'keys'; if (v != null) REF[c.k] = v; continue; }
      if (v == null) { if (OWN[c.k] === 'pad') OWN[c.k] = ''; continue; }
      if (OWN[c.k] !== 'pad') { if (REF[c.k] == null) REF[c.k] = v; if (Math.abs(v - REF[c.k]) > 0.05) OWN[c.k] = 'pad'; }
    }
    const own = (k        ) => OWN[k] === 'pad' && padNow[k] != null;
    if (own('pitch')) h.pitch = padNow.pitch;
    if (own('roll')) h.roll = padNow.roll;
    if (own('yaw')) h.yaw = padNow.yaw;
    if (own('throttle')) h.throttle = padNow.throttle;
    if (own('prop')) h.prop = padNow.prop;
    if (own('mix')) h.mix = padNow.mix;
    if (own('trimAx')) h.trim = (padNow.trimAx - 0.5) * 30 * DEG;
    /* the buttons: an edge does a thing once; a held one goes on doing it (the trim: a press a tenth of a degree, held on
       past a third of a second at the keys' rate) */
    const now = performance.now() / 1000, edge = (k        ) => { const v = padNow[k] || 0, was = BTN[k] || 0; BTN[k] = v; if (v && !was) HELD[k] = now; return v && !was; };
    const held = (k        ) => !!padNow[k];
    if (edge('trimUp')) h.trim = clamp(h.trim + 0.1 * DEG, -15 * DEG, 15 * DEG);
    if (edge('trimDn')) h.trim = clamp(h.trim - 0.1 * DEG, -15 * DEG, 15 * DEG);
    if (held('trimUp') && now - HELD.trimUp > 0.33) h.trim = clamp(h.trim + 0.5 * DEG * dt, -15 * DEG, 15 * DEG);
    if (held('trimDn') && now - HELD.trimDn > 0.33) h.trim = clamp(h.trim - 0.5 * DEG * dt, -15 * DEG, 15 * DEG);
    if (held('thrUp')) h.throttle = clamp(h.throttle + 0.4 * dt, 0, 1);
    if (held('thrDn')) h.throttle = clamp(h.throttle - 0.4 * dt, 0, 1);
    if (edge('flapDn')) h.flap = clamp(Math.round(h.flap * 3 + 1) / 3, 0, 1);
    if (edge('flapUp')) h.flap = clamp(Math.round(h.flap * 3 - 1) / 3, 0, 1);
    if (edge('gearDn')) h.gear = 1;
    if (edge('gearUp')) h.gear = 0;
    if (edge('gearT')) h.gear = h.gear > 0.5 ? 0 : 1;
    if (edge('carbT')) h.carb = h.carb ? 0 : 1;
    if (edge('park')) setPark(rec, !h.park);
    if (edge('yokeT')) yokeHand(!MH.on, 'kept');
    if (edge('takeT')) { const G = PG(); if (G) rec.player ? G.give() : G.take(); }
    if (edge('viewT')) { const G = PG(); if (G) G.view(G.mode === 'seat' ? 'chase' : 'seat'); }
    /* the mouse's hand on the yoke holds it where it is, whatever the trim or the keys did */
    if (MH.on) handHold(MH, rec);
    /* the toes: the keys (, the left, . the right, B both), the pedals' toe axes, the device's both-brakes button */
    const both = keys.has('KeyB') || held('brakes') ? 1 : 0;
    const L = Math.max(keys.has('Comma') ? 1 : 0, both, padNow.toeL || 0), R = Math.max(keys.has('Period') ? 1 : 0, both, padNow.toeR || 0);
    brakes(rec, L, R);
    /* (The field 7.164) the mic key on the yoke: held, R or its button; the field counts its clicks on its frequency
       (airstrip.ts: three, five or seven light the runway) */
    h.ptt = keys.has('KeyR') || held('ptt') ? 1 : 0;
  }
  /* the toes and the parking brake to the battle: each wheel's own (b.toe, its valve planes.ts's: Toe brakes 7.166), else
     the harder of the two on both through the lever, the valve held here */
  function brakes(rec     , L        , R        )       {
    const h = rec.hands;
    h.brakeL = L; h.brakeR = R;
    if (rec.b && rec.b.toe) { h.brake = 0; return; }
    const w = valve(V, h.park ? 1 : 0, L, R);
    h.brake = Math.max(w[0], w[1]);
  }
  function setPark(rec     , on         , quiet          )       {
    const h = rec.hands; h.park = on ? 1 : 0;
    if (!quiet) say(on ? 'Parking brake set' + ((h.brakeL || 0) + (h.brakeR || 0) > 0.5 ? ': the toes\' pressure held.' : ': it holds what the toes press in (, . or B).') : 'Parking brake off.', 2600);
  }
  /* taking the controls from its pilot: on the ground with his brakes on, he leaves the parking brake set and held */
  function takeOver(rec     )       {
    const h = rec.hands; MH.on = false; MH.how = '';
    for (const k in OWN) OWN[k] = '';
    for (const k in REF) delete REF[k];
    if (rec.p && rec.p.onGround && (h.brake || 0) > 0.5) { h.park = 1; V.held = [1, 1]; if (rec.parkHeld) { rec.parkHeld[0] = 1; rec.parkHeld[1] = 1; } }
  }
  /* giving them back: his own feet on the brakes */
  function giveBack(rec     )       { const h = rec.hands; h.park = 0; h.brakeL = 0; h.brakeR = 0; V.held = [0, 0]; MH.on = false; MH.how = ''; if (document.pointerLockElement) unlock(); }

  /* ---- the mouse's hand on the yoke ---- */
  let lockedAt = 0;
  function yokeHand(on         , how        )       {
    const r = recOf();
    if (!r || !r.player) { if (on) say('F takes the controls first.'); MH.on = false; return; }
    if (on) { handGrab(MH, r); MH.how = how; lock(); }
    else { MH.on = false; MH.how = ''; if (document.pointerLockElement) unlock(); }
  }
  function lock()       { const s = surface(); if (s && s.requestPointerLock && document.pointerLockElement !== s) try { const q = s.requestPointerLock(); if (q && q.catch) q.catch(() => { }); } catch (e) { } }
  function unlock()       { if (document.pointerLockElement) try { lockedAt = performance.now(); document.exitPointerLock(); } catch (e) { } }
  document.addEventListener('pointerlockchange', () => {
    if (!document.pointerLockElement) { lockedAt = performance.now(); if (MH.on && MH.how === 'kept') { MH.on = false; MH.how = ''; } if (act && (act.kind === 'yoke' || act.kind === 'look')) endAct(); }
  });

  /* ---- the cockpit's controls, each where the drawing has it (c172-cockpit.ts: the drawing's frame, m) ---- */
  const XP = -0.262, XB = XP - 0.004, Y0P = -0.112;
  const SPf = (y        ) => XP - (Y0P - y) * 0.30, sxf = (y        ) => SPf(y) - 0.0015;
  const PX0 = SPf(-0.205), PZ = 0.055, FSX = PX0 + 0.02, FSY = -0.490;
  const ROCKH = ['beacon', 'land', 'taxi', 'nav', 'strobe', 'pitotHeat'], ROCKN = ['BEACON', 'LANDING LIGHT', 'TAXI LIGHT', 'NAV LIGHTS', 'STROBES', 'PITOT HEAT'];
  const KEYN = ['OFF', 'R', 'L', 'BOTH', 'START'], FUELN                         = { 3: 'BOTH', 1: 'LEFT', 2: 'RIGHT', 0: 'OFF' };
  /* the parking brake's handle: under the panel's left, by the pilot's left knee (EST, where the 172 series has it) */
  const PARK = [sxf(-0.200) - 0.004, -0.200, -0.470];
  const pct = (v        ) => Math.round(clamp(v, 0, 1) * 100) + ' %';
  const insOf = (k        ) => { const C = CK(); return C && C.INS ? C.INS[k] : null; };
                                                                                                                                                    
                                                                                                                                                                                  
  const AREAS         = [];
  const toggle = (k        , at          , name        , rr         ) => AREAS.push({ k, at: () => at, r: rr || 0.010, label: (r) => name + '  ' + (r.hands[k] ? 'ON' : 'OFF'), click: (r, b) => { if (b === 0) r.hands[k] = r.hands[k] ? 0 : 1; } });
  ROCKH.forEach((k, i) => toggle(k, [sxf(-0.150) - 0.006, -0.150, -0.315 + i * 0.022], ROCKN[i]));
  toggle('avionics', [sxf(-0.150) - 0.006, -0.150, -0.518], 'AVIONICS POWER');
  /* (The field 7.164) the PANEL LT dimmer, the inner of the two knobs by the carb heat: the wheel turns it */
  AREAS.push({ k: 'panelLt', at: () => [sxf(-0.150) - 0.012, -0.150, -0.123], r: 0.009, label: (r) => 'PANEL LIGHTS  ' + Math.round(clamp(r.hands.panelLt || 0, 0, 1) * 100) + ' %   (wheel)',
    wheel: (r, d) => { r.hands.panelLt = clamp((r.hands.panelLt || 0) + d * 0.1, 0, 1); }, drag: (r, dx) => { r.hands.panelLt = clamp((r.hands.panelLt || 0) + dx / 120, 0, 1); } });
  AREAS.push({ k: 'master', at: () => [sxf(-0.150) - 0.006, -0.150, -0.425], r: 0.013, label: (r) => 'MASTER (ALT and BAT)  ' + (r.hands.master ? 'ON' : 'OFF'), click: (r, b) => { if (b === 0) r.hands.master = r.hands.master ? 0 : 1; } });
  /* the key: a click a step on, the right button a step back; held at BOTH, START until let go */
  AREAS.push({ k: 'key', at: () => [sxf(-0.150) - 0.012, -0.150, -0.375], r: 0.013, label: (r) => 'IGNITION  ' + KEYN[keyOf(r)] + (keyOf(r) === 3 ? '   (hold for START)' : ''),
    press: (r) => { if (keyOf(r) === 3) { r.hands.key = 4; r.hands.mags = 1; return true; } return false; },
    release: (r) => { if (r.hands.key === 4) r.hands.key = 3; },
    click: (r, b) => { const k = clamp(keyOf(r) + (b === 2 ? -1 : 1), 0, 3); r.hands.key = k; r.hands.mags = k ? 1 : 0; } });
  /* the push-pull knobs: dragged up (away) pushes in; the wheel is the vernier, a fiftieth a notch */
  const pull = (k        , z        , travel        , name        , out                    , set                             , show                    ) => AREAS.push({
    k, at: (r) => [sxf(-0.150) - 0.046 - out(r) * travel, -0.150, z], r: 0.016, label: (r) => name + '  ' + show(r),
    drag: (r, dx, dy) => set(r, clamp(out(r) + dy / 90, 0, 1)), wheel: (r, d) => set(r, clamp(out(r) + d * 0.02, 0, 1)) });
  pull('throttle', -0.040, 0.062, 'THROTTLE', (r) => 1 - clamp(r.hands.throttle, 0, 1), (r, v) => { r.hands.throttle = 1 - v; }, (r) => pct(r.hands.throttle) + ' open');
  pull('prop', 0.012, 0.055, 'PROPELLER', (r) => 1 - (r.hands.prop == null ? 1 : r.hands.prop), (r, v) => { r.hands.prop = 1 - v; }, (r) => 'governs ' + Math.round(1500 + 1200 * (r.hands.prop == null ? 1 : r.hands.prop)) + ' rpm');
  pull('mix', 0.064, 0.055, 'MIXTURE', (r) => 1 - (r.hands.mix == null ? 1 : r.hands.mix), (r, v) => { r.hands.mix = 1 - v; }, (r) => { const m = r.hands.mix == null ? 1 : r.hands.mix; return m > 0.995 ? 'FULL RICH' : m < 0.02 ? 'IDLE CUT-OFF' : pct(m); });
  AREAS.push({ k: 'carb', at: (r) => [sxf(-0.150) - 0.046 - (r.hands.carb ? 1 : 0) * 0.055, -0.150, -0.098], r: 0.013, label: (r) => 'CARB HEAT  ' + (r.hands.carb ? 'ON (pulled)' : 'COLD'),
    click: (r, b) => { if (b === 0) r.hands.carb = r.hands.carb ? 0 : 1; }, drag: (r, dx, dy) => { if (Math.abs(dy) > 2) r.hands.carb = dy > 0 ? 1 : 0; } });
  /* the parking brake: pulled out by the drag toward you, or a click */
  AREAS.push({ k: 'park', at: (r) => [PARK[0] - (r.hands.park ? 0.055 : 0), PARK[1], PARK[2]], r: 0.014, label: (r) => 'PARKING BRAKE  ' + (r.hands.park ? 'SET' : 'OFF'),
    click: (r, b) => { if (b === 0) setPark(r, !r.hands.park); }, drag: (r, dx, dy) => { if (Math.abs(dy) > 3 && (dy > 0) !== !!r.hands.park) setPark(r, dy > 0); } });
  /* the flap lever: its notches 0, 10, 20, 30 down its slot; a click above it up a notch, below it down; dragged to the
     notch nearest */
  AREAS.push({ k: 'flaps', at: (r) => [sxf(-0.128) - 0.019, -0.128 - clamp(r.hands.flap, 0, 1) * 0.039, 0.141], r: 0.012, label: (r) => 'FLAP LEVER  ' + Math.round(clamp(r.hands.flap, 0, 1) * 30) + ' deg   (click above or below it)',
    click: (r, b) => { if (b === 0) r.hands.flap = clamp(Math.round(r.hands.flap * 3 + (hoverDy > 0 ? 1 : -1)) / 3, 0, 1); },
    drag: (r, dx, dy) => { const f = (flapAcc == null ? r.hands.flap : flapAcc) + dy / 120; flapAcc = f; r.hands.flap = clamp(Math.round(clamp(f, 0, 1) * 3) / 3, 0, 1); } });
  AREAS.push({ k: 'gear', at: (r) => [sxf(-0.150) - 0.036, -0.150 + (r.hands.gear > 0.5 ? -0.022 : 0.008), -0.160], r: 0.013, label: (r) => 'GEAR LEVER  ' + (r.hands.gear > 0.5 ? 'DOWN' : 'UP'),
    click: (r, b) => { if (b === 0) r.hands.gear = r.hands.gear > 0.5 ? 0 : 1; }, drag: (r, dx, dy) => { if (Math.abs(dy) > 4) r.hands.gear = dy > 0 ? 1 : 0; } });
  /* the fuel selector on the floor: a click a quarter turn on (clockwise from the seat), the right button back */
  const FUELO = [3, 2, 0, 1];
  AREAS.push({ k: 'fuel', at: () => [FSX, FSY + 0.02, 0], r: 0.035, label: (r) => 'FUEL SELECTOR  ' + FUELN[r.hands.fuel == null ? 3 : r.hands.fuel],
    click: (r, b) => { const i = FUELO.indexOf(r.hands.fuel == null ? 3 : r.hands.fuel); r.hands.fuel = FUELO[(i + (b === 2 ? 3 : 1)) % 4]; } });
  /* the trim wheel: rolled by the drag (toward you: its top back, nose up), a quarter of a degree a notch of the wheel */
  AREAS.push({ k: 'trim', at: () => [PX0 - 0.004, -0.300, 0], r: 0.030, label: (r) => 'ELEVATOR TRIM  ' + Math.abs(r.hands.trim / DEG).toFixed(1) + ' deg ' + (r.hands.trim >= 0 ? 'nose up' : 'nose down'),
    drag: (r, dx, dy) => { r.hands.trim = clamp(r.hands.trim + dy * 0.03 * DEG, -15 * DEG, 15 * DEG); }, wheel: (r, d) => { r.hands.trim = clamp(r.hands.trim + d * 0.25 * DEG, -15 * DEG, 15 * DEG); } });
  AREAS.push({ k: 'cowl', at: () => [PX0 + 0.02, -0.388, PZ + 0.008], r: 0.012, label: (r) => 'COWL FLAPS  ' + ((r.hands.cowl == null ? 1 : r.hands.cowl) > 0.5 ? 'OPEN' : 'CLOSED'),
    click: (r, b) => { if (b === 0) r.hands.cowl = (r.hands.cowl == null ? 1 : r.hands.cowl) > 0.5 ? 0 : 1; } });
  /* the altimeter's setting knob (the Kollsman window's), at its case's lower left: a notch a hundredth of an inch */
  AREAS.push({ k: 'baro', at: () => { const I = insOf('alt') || { y: 0.150, z: -0.180, B: 0.0415 }; return [XB - 0.006, I.y - I.B * 0.82, I.z - I.B * 0.82]; }, r: 0.009,
    label: (r) => 'ALTIMETER SETTING  ' + (r.ins ? (r.ins.set / 3386.389).toFixed(2) : '29.92') + ' inHg   (wheel; SHIFT a tenth)',
    wheel: (r, d, e) => { if (r.ins) r.ins.set = clamp(r.ins.set + d * (e && e.shiftKey ? 0.1 : 0.01) * 3386.389, 28.0 * 3386.389, 31.0 * 3386.389); },
    drag: (r, dx) => { if (r.ins) r.ins.set = clamp(r.ins.set + dx * 0.0025 * 3386.389, 28.0 * 3386.389, 31.0 * 3386.389); } });
  /* the directional gyro's knob, pushed in and turned, sets its card: a degree a notch */
  AREAS.push({ k: 'dgSet', at: () => { const I = insOf('dg') || { y: 0.060, z: -0.270, B: 0.0415 }; return [XB - 0.006, I.y - I.B * 0.82, I.z - I.B * 0.82]; }, r: 0.009,
    label: (r) => 'DIRECTIONAL GYRO, PUSH TO SET  ' + (r.ins ? String(Math.round(((r.ins.dgHdg / DEG) % 360 + 360) % 360)).padStart(3, '0') : '---') + '   (wheel)',
    wheel: (r, d) => { if (r.ins && r.ins.dg) { r.ins.dg.off += d * DEG; r.ins.dgHdg += d * DEG; } }, drag: (r, dx) => { if (r.ins && r.ins.dg) { r.ins.dg.off += dx * 0.25 * DEG; r.ins.dgHdg += dx * 0.25 * DEG; } } });
  /* the radios: each NAV/COM's frequency knobs under its windows (the wheel the kHz, SHIFT the MHz); the transponder's four
     figures, each its knob. These are the 1980 stack's (the windows read the active frequency); a drawn set of its own
     (the GPS session's) may hand its own knobs as CinderC172Cockpit.knobs */
  for (const [set, y] of [[0, 0.149], [1, 0.097]]       ) {
    for (const nav of [false, true]) AREAS.push({ k: (nav ? 'nav' : 'com') + (set + 1), at: () => [XP - 0.024, y, nav ? 0.069 : -0.012], r: 0.009,
      label: (r) => (nav ? 'NAV ' : 'COM ') + (set + 1) + '  ' + (r.radio ? (nav ? r.radio.nav[set].act : r.radio.com[set].act).toFixed(nav ? 2 : 3) : '---') + '   (wheel; SHIFT the MHz)',
      wheel: (r, d, e) => { if (!r.radio) return; const S = nav ? r.radio.nav[set] : r.radio.com[set]; S.act = tune(S.act, nav, d > 0 ? 1 : -1, !!(e && e.shiftKey)); },
      /* (On the beam) the NAV's volume knob pulled is its ident: the station's Morse in the headset (navaids.ts) */
      click: nav ? (r, b) => { if (b === 0 && r.radio) { const I = r.radio.ident || (r.radio.ident = [0, 0, 0]); I[set] = I[set] ? 0 : 1; } } : undefined });
  }
  /* (On the beam) the VOR head's OBS knob at its case's lower left: a degree a notch, ten with SHIFT; the ADF's tuning at its
     head's (a kHz a notch, a hundred with SHIFT; a click its ident), its receiver's own face waits for the stack drawn */
  AREAS.push({ k: 'obs', at: () => { const I = insOf('vor') || { y: 0.150, z: -0.090, B: 0.0415 }; return [XB - 0.006, I.y - I.B * 0.82, I.z - I.B * 0.82]; }, r: 0.009,
    label: (r) => 'OBS (NAV 1)  ' + (r.radio && r.radio.nav[0].obs != null ? String(Math.round(((r.radio.nav[0].obs % 360) + 360) % 360)).padStart(3, '0') : '---') + '   (wheel; SHIFT ten)',
    wheel: (r, d, e) => { if (r.radio) { const N = r.radio.nav[0]; N.obs = (((N.obs || 0) + d * (e && e.shiftKey ? 10 : 1)) % 360 + 360) % 360; } },
    drag: (r, dx) => { if (r.radio) { const N = r.radio.nav[0]; N.obs = (((N.obs || 0) + dx * 0.25) % 360 + 360) % 360; } } });
  AREAS.push({ k: 'adf', at: () => { const I = insOf('adf') || { y: 0.060, z: -0.090, B: 0.0415 }; return [XB - 0.006, I.y - I.B * 0.82, I.z - I.B * 0.82]; }, r: 0.009,
    label: (r) => 'ADF  ' + (r.radio && r.radio.adf ? r.radio.adf.act.toFixed(0) + ' kHz' + (r.radio.ident && r.radio.ident[2] ? '  IDENT' : '') : '---') + '   (wheel; SHIFT a hundred; click the ident)',
    wheel: (r, d, e) => { if (r.radio && r.radio.adf) r.radio.adf.act = clamp(Math.round(r.radio.adf.act + d * (e && e.shiftKey ? 100 : 1)), 190, 1750); },
    click: (r, b) => { if (b === 0 && r.radio) { const I = r.radio.ident || (r.radio.ident = [0, 0, 0]); I[2] = I[2] ? 0 : 1; } } });
  for (let i = 0; i < 4; i++) AREAS.push({ k: 'xpdr' + i, at: () => [XP - 0.020, 0.048, -0.036 + 0.040 + i * 0.017], r: 0.007,
    label: (r) => 'TRANSPONDER  ' + (r.radio ? String(r.radio.xpdr.code).padStart(4, '0') : '----') + '   figure ' + (i + 1) + ' (wheel)',
    wheel: (r, d) => { if (r.radio) r.radio.xpdr.code = squawk(r.radio.xpdr.code, i, d > 0 ? 1 : -1); } });
  /* the yoke: its hub and horns, where it stands (the surfaces' own places) */
  AREAS.push({ k: 'yoke', at: (r, S) => [XP - 0.215 + (S ? S.yokeX : 0), -0.050, -0.270], r: 0.060, grab: true, label: () => 'YOKE  (hold the left button to fly it with the mouse; X keeps the hand on)' });
  let flapAcc                = null, hoverDy = 0;
  const keyOf = (r     ) => (r.hands.key != null ? r.hands.key : r.hands.mags ? 3 : 0);

  /* ---- picking: the control under the cursor, the nearest in the eye's way of those whose disc it is over ---- */
  let hover              = null, hoverXY = [0, 0];
  function camOf()      {
    const P = PG(), r = recOf(); if (!P || !r) return null;
    const c = glCanvas(); if (!c) return null;
    const R = c.getBoundingClientRect(), F = root.CinderGL && root.CinderGL.pov && root.CinderGL.pov.free;
    const E = P.EYE; return { R, eye: [E[0], E[2], E[1]], yaw: P.look.yaw, pitch: P.look.pitch, fov: F && F.fovY ? F.fovY : 1.15 };
  }
  function pickAt(cx        , cy        )              {
    const r = recOf(), cam = camOf(); if (!r || !cam) return null;
    const C = CK(), S = C && C.readingsOf ? safe(() => C.readingsOf(r)) : null;
    let best              = null, bz = 1e9;
    const x = cx - cam.R.left, y = cy - cam.R.top;
    for (const a of AREAS) {
      const s = onScreen(a.at(r, S), cam.eye, cam.yaw, cam.pitch, cam.fov, cam.R.width, cam.R.height);
      if (!s) continue;
      const rad = Math.max(7, a.r * s[3]), d = Math.hypot(x - s[0], y - s[1]);
      if (d <= rad && s[2] < bz) { best = a; bz = s[2]; hoverXY = [s[0] + cam.R.left, s[1] + cam.R.top, rad]; hoverDy = y - s[1]; }
    }
    return best;
  }
  function safe(f           )      { try { return f(); } catch (e) { return null; } }
  /* where a control is on the screen now (client px), for a hand other than the mouse: the gallery's scenes */
  function screenOf(k        )                  {
    const r = recOf(), cam = camOf(), a = AREAS.find((q) => q.k === k); if (!r || !cam || !a) return null;
    const C = CK(), S = C && C.readingsOf ? safe(() => C.readingsOf(r)) : null;
    const s = onScreen(a.at(r, S), cam.eye, cam.yaw, cam.pitch, cam.fov, cam.R.width, cam.R.height);
    return s ? [s[0] + cam.R.left, s[1] + cam.R.top, Math.max(7, a.r * s[3])] : null;
  }

  /* ---- the mouse in the seat ---- */
  let act      = null;
  function endAct()       {
    const r = recOf();
    if (act && act.kind === 'yoke' && MH.how === 'held') { MH.on = false; MH.how = ''; }
    if (act && act.kind === 'area' && act.a.release && r) act.a.release(r);
    if (act && (act.kind === 'yoke' || act.kind === 'look') && document.pointerLockElement) unlock();
    act = null; flapAcc = null;
  }
  root.addEventListener('pointerdown', (e              ) => {
    if (!inSeat() || e.target !== surface()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const r = recOf(); if (!r) return;
    /* (the hand kept on the yoke: the cursor is the yoke's, nothing else is pointed at) */
    if (MH.on && MH.how === 'kept') return;
    const a = pickAt(e.clientX, e.clientY);
    if (e.button === 1 || (e.button === 0 && a && a.grab)) {
      if (!r.player) { say('F takes the controls first.'); return; }
      if (!MH.on) yokeHand(true, 'held'); else lock();
      act = { kind: 'yoke' }; return;
    }
    if (a && (e.button === 0 || (e.button === 2 && a.click))) {
      if (!r.player) { say('F takes the controls first: the cockpit is its pilot\'s while he flies.'); return; }
      act = { kind: 'area', a, x: e.clientX, y: e.clientY, moved: 0, btn: e.button, pressed: a.press ? a.press(r) : false };
      try { (e.target       ).setPointerCapture(e.pointerId); } catch (er) { }
      return;
    }
    act = { kind: 'look', x: e.clientX, y: e.clientY }; lock();
  }, true);
  root.addEventListener('pointermove', (e              ) => {
    if (!inSeat()) { if (ring && ring.style.display !== 'none') ring.style.display = tip.style.display = 'none'; return; }
    const r = recOf(), P = PG();
    const locked = !!document.pointerLockElement;
    const dx = locked ? e.movementX : act && act.x != null ? e.clientX - act.x : e.movementX, dy = locked ? e.movementY : act && act.y != null ? e.clientY - act.y : e.movementY;
    if (act && act.x != null) { act.x = e.clientX; act.y = e.clientY; }
    if (MH.on && r && (MH.how === 'kept' || (act && act.kind === 'yoke'))) { handMove(MH, r, dx, dy, SET.mouse); e.stopImmediatePropagation(); paint(); return; }
    if (act && act.kind === 'look' && P) { P.look.yaw = clamp(P.look.yaw + dx * 0.003, -2.4, 2.4); P.look.pitch = clamp(P.look.pitch - dy * 0.003, -1.1, 1.0); e.stopImmediatePropagation(); return; }
    if (act && act.kind === 'area' && r) { act.moved += Math.abs(dx) + Math.abs(dy); if (act.a.drag && act.moved > 3) act.a.drag(r, dx, dy); e.stopImmediatePropagation(); paint(); return; }
    if (e.target === surface()) { hover = pickAt(e.clientX, e.clientY); paint(); }
  }, true);
  root.addEventListener('pointerup', (e              ) => {
    if (!act) return;
    e.stopImmediatePropagation();
    const r = recOf();
    if (act.kind === 'area' && r && act.moved <= 3 && !act.pressed && act.a.click) act.a.click(r, act.btn);
    endAct(); paint();
  }, true);
  root.addEventListener('contextmenu', (e       ) => { if (inSeat() && e.target === surface()) e.preventDefault(); }, true);
  /* the wheel: a knob's under the cursor, else the view's narrowing (planes-page.ts) */
  root.addEventListener('wheel', (e            ) => {
    if (!inSeat() || !hover || !hover.wheel) return;
    const r = recOf(); if (!r) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!r.player) { say('F takes the controls first.'); return; }
    hover.wheel(r, e.deltaY < 0 ? 1 : -1, e); paint();
  }, { capture: true, passive: false });

  /* ---- the ring round the control under the cursor and its name, the hand on the yoke ---- */
  let ring      = null, tip      = null, btn      = null, lastPaint = 0;
  function mount()       {
    if (ring) return;
    ring = document.createElement('div');
    ring.style.cssText = 'position:fixed;z-index:62;border:1.5px solid rgba(255,214,120,.9);border-radius:50%;pointer-events:none;display:none;box-shadow:0 0 6px rgba(0,0,0,.6)';
    tip = document.createElement('div');
    tip.style.cssText = 'position:fixed;z-index:62;font:12px/1.3 ui-monospace,Consolas,monospace;color:#f3eee0;background:rgba(18,22,24,.85);border:1px solid rgba(255,214,120,.5);border-radius:4px;padding:3px 7px;pointer-events:none;display:none;white-space:nowrap';
    btn = document.createElement('button');
    btn.textContent = 'CONTROLS';
    btn.title = 'Bind and calibrate a yoke, pedals and a throttle quadrant (`)';
    btn.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:61;font:600 11px/1 ui-monospace,Consolas,monospace;color:#e8ece6;background:rgba(18,22,24,.82);border:1px solid rgba(255,255,255,.22);border-radius:5px;padding:6px 9px;cursor:pointer;display:none';
    btn.onclick = () => openPage();
    document.body.append(ring, tip, btn);
  }
  function paint()       {
    mount();
    const r = recOf(), seat = inSeat();
    btn.style.display = r ? 'block' : 'none';
    if (!seat || !r || !hover || (act && act.kind !== 'area')) { ring.style.display = tip.style.display = 'none'; }
    else {
      const C = CK(), S = C && C.readingsOf ? safe(() => C.readingsOf(r)) : null, a = act && act.kind === 'area' ? act.a : hover;
      const cam = camOf(), s = cam ? onScreen(a.at(r, S), cam.eye, cam.yaw, cam.pitch, cam.fov, cam.R.width, cam.R.height) : null;
      if (!s || !cam) { ring.style.display = tip.style.display = 'none'; }
      else {
        const rad = Math.max(7, a.r * s[3]), x = s[0] + cam.R.left, y = s[1] + cam.R.top;
        Object.assign(ring.style, { display: 'block', left: (x - rad) + 'px', top: (y - rad) + 'px', width: 2 * rad + 'px', height: 2 * rad + 'px' });
        tip.textContent = a.label(r, S) + (r.player ? '' : '   (F takes the controls)');
        Object.assign(tip.style, { display: 'block', left: Math.min(innerWidth - 360, x + rad + 8) + 'px', top: (y - 10) + 'px' });
      }
    }
    const s = surface(); if (s && s.style) s.style.cursor = seat ? (act && act.kind === 'area' ? 'grabbing' : hover && hover.grab ? 'grab' : hover ? 'pointer' : 'default') : '';
  }
  setInterval(() => { if (performance.now() - lastPaint > 200) { lastPaint = performance.now(); if (recOf() || (btn && btn.style.display !== 'none')) paint(); } }, 250);

  /* ---- a line for the strip: the hand on the yoke and what it holds, the brakes ---- */
  function stripLine(r     )         {
    if (!r) return '';
    const bits           = [];
    if (MH.on) {
      const ld = handLoad(MH, r) / DEG;
      bits.push('HAND ON THE YOKE (mouse' + (MH.how === 'kept' ? ', X lets go' : '') + ')  ' + (Math.abs(ld) < 0.3 ? 'no load: trimmed' : (ld > 0 ? 'pulling ' : 'pushing ') + Math.abs(ld).toFixed(1) + ' deg of elevator off the trim'));
    }
    const h = r.hands, L = h.brakeL || 0, R = h.brakeR || 0;
    if (h.park) bits.push('PARKING BRAKE SET');
    if (L > 0.05 || R > 0.05) bits.push('TOE BRAKES  L ' + Math.round(L * 100) + '  R ' + Math.round(R * 100));
    const nPads = pads().length;
    if (nPads && !document.getElementById('c172Controls')) bits.push(nPads + ' controller' + (nPads > 1 ? 's' : ''));
    return bits.join('   ');
  }

  /* ---- the keys of its own: X the mouse's hand stays on the yoke, ` the CONTROLS page, / the parking brake ---- */
  root.addEventListener('keydown', (e               ) => {
    const t = e.target       ; if (t && t.matches && t.matches('input,select,textarea')) return;
    if (page && e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (binding) { binding = null; render(); } else closePage(); return; }
    const r = recOf(); if (!r || e.repeat) return;
    if (e.code === 'Backquote') { e.preventDefault(); e.stopImmediatePropagation(); page ? closePage() : openPage(); return; }
    if (e.code === 'KeyX') { e.preventDefault(); e.stopImmediatePropagation(); yokeHand(!MH.on, 'kept'); return; }
    if (e.code === 'Slash' && r.player) { e.preventDefault(); e.stopImmediatePropagation(); setPark(r, !r.hands.park); return; }
  }, true);
  root.addEventListener('gamepadconnected', (e     ) => { if (recOf()) say('A controller: ' + String(e.gamepad && e.gamepad.id).slice(0, 60) + '. CONTROLS (`) binds and calibrates it.', 5000); });

  /* =============================== the CONTROLS page =============================== */
  let page      = null, binding      = null, calib      = null, rows      = {}, raf = 0, shown = -1;
  const css = 'font:12px/1.45 ui-monospace,Consolas,monospace;color:#e9ece6';
  function openPage()       {
    if (page) return;
    page = document.createElement('div'); page.id = 'c172Controls';
    page.style.cssText = 'position:fixed;inset:6vh 8vw;z-index:2147480100;background:rgba(16,19,21,.96);border:1px solid rgba(255,214,120,.45);border-radius:8px;padding:14px 18px;overflow:auto;' + css;
    document.body.append(page);
    if (document.pointerLockElement) unlock();
    render(); tick();
  }
  function closePage()       { if (!page) return; page.remove(); page = null; binding = null; calib = null; cancelAnimationFrame(raf); }
  const el = (tag        , st         , txt         ) => { const d = document.createElement(tag); if (st) d.style.cssText = st; if (txt != null) d.textContent = txt; return d; };
  const button = (txt        , fn            , hot          ) => { const b = el('button', 'font:600 11px/1 ui-monospace,Consolas,monospace;margin:0 4px 0 0;padding:4px 7px;border-radius:4px;cursor:pointer;border:1px solid ' + (hot ? '#e0b45a' : 'rgba(255,255,255,.25)') + ';background:' + (hot ? '#5a4318' : 'rgba(255,255,255,.06)') + ';color:#eee', txt); (b       ).onclick = fn; return b; };
  function devName(key        )         { return key.length > 46 ? key.slice(0, 44) + '…' : key; }
  function render()       {
    if (!page) return;
    page.textContent = '';
    rows = {};
    const P = pads();
    const head = el('div', 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px');
    head.append(el('div', 'font:700 15px/1.2 system-ui,sans-serif;letter-spacing:.04em;color:#ffd678', 'CONTROLS: your hands on ' + ((recOf() || {}).id || 'the 172')), button('CLOSE  (ESC)', closePage));
    page.append(head);
    page.append(el('div', 'color:#aab;margin-bottom:10px', 'A yoke, rudder pedals with toe brakes, a throttle quadrant and a trim wheel, through the browser\'s Gamepad API. A device shows here once a button on it has been pressed with this page in front. BIND a control and move the thing meant; CALIBRATE and move every control through its whole travel, let the yoke and the pedals go, then DONE. Kept in this browser.'));
    /* the devices and their axes, live */
    const devBox = el('div', 'margin-bottom:12px');
    if (!P.length) devBox.append(el('div', 'color:#e0b45a', 'No controller seen yet. Plug it in and press any of its buttons.'));
    for (const d of P) {
      const box = el('div', 'margin:4px 0 8px;padding:6px 8px;border:1px solid rgba(255,255,255,.12);border-radius:5px');
      box.append(el('div', 'color:#cfe;margin-bottom:3px', devName(d.key) + '   ' + d.p.axes.length + ' axes, ' + d.p.buttons.length + ' buttons' + (d.p.mapping === 'standard' ? ', a standard pad' : '')));
      const ax = el('div', 'display:flex;flex-wrap:wrap;gap:6px');
      d.p.axes.forEach((v        , i        ) => { const cell = el('div', 'width:118px', ''); const lab = el('div', 'color:#99a', 'axis ' + i); const bar = el('div', 'height:8px;background:rgba(255,255,255,.08);border-radius:2px;position:relative'); const fill = el('div', 'position:absolute;top:0;bottom:0;background:#7fb4ff;border-radius:2px'); bar.append(fill); cell.append(lab, bar); ax.append(cell); rows['dev:' + d.key + ':' + i] = { fill, lab, i, key: d.key }; });
      box.append(ax);
      const bt = el('div', 'margin-top:4px;color:#99a', ''); rows['btn:' + d.key] = { el: bt }; box.append(bt);
      devBox.append(box);
    }
    page.append(devBox);
    /* the calibration */
    const cb = el('div', 'margin:6px 0 12px');
    if (!calib) cb.append(button('CALIBRATE', () => { calib = {}; for (const d of pads()) { calib[d.key] = d.p.axes.map((v        ) => ({ lo: v, hi: v })); } render(); }), button('FORGET THE CALIBRATION', () => { SET.cal = {}; keep(); render(); }));
    else cb.append(el('span', 'color:#ffd678;margin-right:8px', 'Move every control through its whole travel; let the yoke and pedals go to rest; then'), button('DONE', () => { finishCal(); render(); }, true), button('CANCEL', () => { calib = null; render(); }));
    page.append(cb);
    /* the controls and their bindings */
    const tbl = el('div', 'display:grid;grid-template-columns:minmax(240px,1.2fr) minmax(200px,1.3fr) 130px auto;gap:4px 10px;align-items:center');
    for (const c of CH) {
      const B = SET.binds[c.k], Bd = bindOf(c.k, P);
      tbl.append(el('div', 'color:#e9ece6', c.name));
      tbl.append(el('div', 'color:' + (binding === c.k ? '#ffd678' : Bd ? '#bfe' : '#667'), binding === c.k ? (c.axis ? 'move it now (ESC: stop)' : 'press it now (ESC: stop)') : Bd ? devName(Bd.dev).split(' (')[0] + ' · ' + Bd.kind + ' ' + Bd.i + (B ? '' : ' (pad default)') + (Bd.inv ? ' · turned round' : '') : 'keys only'));
      const bar = el('div', 'height:9px;background:rgba(255,255,255,.08);border-radius:2px;position:relative'); const fill = el('div', 'position:absolute;top:0;bottom:0;background:#ffd678;border-radius:2px'); bar.append(fill);
      tbl.append(bar); rows['ch:' + c.k] = { fill, c };
      const acts = el('div', 'white-space:nowrap');
      acts.append(button('BIND', () => { materialise(); binding = c.k; bindFrom = snapshot(); render(); }, binding === c.k));
      if (B) { acts.append(button(B.inv ? 'TURNED ROUND' : 'TURN ROUND', () => { B.inv = !B.inv; keep(); render(); }, !!B.inv)); acts.append(button('CLEAR', () => { delete SET.binds[c.k]; keep(); render(); })); }
      if (B && c.axis && c.centred) { const dz = el('select', 'width:auto;display:inline-block;background:#222;color:#ddd;border:1px solid #555;font:11px ui-monospace,monospace');for (const v of [0, 0.01, 0.02, 0.03, 0.05, 0.08, 0.12]) { const o = el('option', '', 'band ' + Math.round(v * 100) + ' %')       ; o.value = String(v); if ((B.dead != null ? B.dead : 0.03) === v) o.selected = true; dz.append(o); } (dz       ).onchange = () => { B.dead = +(dz       ).value; keep(); }; acts.append(dz); }
      tbl.append(acts);
    }
    page.append(tbl);
    /* the mouse on the yoke */
    const ms = el('div', 'margin-top:14px;padding-top:10px;border-top:1px solid rgba(255,255,255,.1)');
    ms.append(el('div', 'color:#ffd678;margin-bottom:4px', 'THE MOUSE ON THE YOKE'));
    const row = el('div', '');
    const inp = el('input', 'width:70px;background:#222;color:#eee;border:1px solid #555;font:12px ui-monospace,monospace;margin:0 6px')       ; inp.type = 'number'; inp.min = '150'; inp.max = '3000'; inp.step = '50'; inp.value = String(SET.mouse.px);
    inp.onchange = () => { SET.mouse.px = clamp(+inp.value || 600, 150, 3000); keep(); };
    const inv = el('input', 'margin:0 6px 0 16px')       ; inv.type = 'checkbox'; inv.checked = !!SET.mouse.invY; inv.onchange = () => { SET.mouse.invY = !!inv.checked; keep(); };
    row.append(document.createTextNode('pixels of mouse travel for the yoke\'s whole travel fore and aft (half that each way for the wheel):'), inp, inv, document.createTextNode('mouse toward you pushes (turned round)'));
    ms.append(row);
    ms.append(el('div', 'color:#aab;margin-top:6px', 'Hold the left button on the yoke, or the middle button anywhere, or press X: the mouse moves the yoke itself, up to its stops. Let go and it goes back where the trim holds it; trim and it stays where your hand is, the load off your hand.'));
    page.append(ms);
    /* the keys */
    const ky = el('div', 'margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.1);color:#aab;white-space:pre-wrap');
    ky.textContent = 'KEYS   W S yoke fore/aft   A D turned   Q E rudder   SHIFT Z throttle   , . left/right toe brake   B both   / parking brake\n' +
      '       G H flaps   L gear   T Y trim   M SHIFT-M key   K start   [ ] mixture   ; \' propeller   J carb heat   N master   V avionics   U fuel\n' +
      '       R the mic key (push to talk: click it 3, 5 or 7 times on the field\'s frequency to light the runway)\n' +
      '       X mouse hand on the yoke   F take/give control   C seat/chase   ` this page   In the seat: click, drag and wheel the cockpit; drag elsewhere to look.';
    page.append(ky);
  }
  let bindFrom      = null;
  function snapshot()      { const s      = {}; for (const d of pads()) s[d.key] = { a: d.p.axes.slice(), b: d.p.buttons.map((b     ) => (b.pressed ? 1 : 0) || b.value || 0) }; return s; }
  function finishCal()       {
    if (!calib) return;
    for (const d of pads()) {
      const C = calib[d.key]; if (!C) continue;
      const out = SET.cal[d.key] = SET.cal[d.key] || {};
      d.p.axes.forEach((v        , i        ) => {
        const c = C[i]; if (!c || !(c.hi - c.lo > 0.2)) return;
        out[i] = { lo: c.lo, hi: c.hi, mid: v };
      });
    }
    calib = null; keep(); say('Calibrated: each axis\'s ends as you moved it, its rest where it stood.', 3500);
  }
  function tick()       {
    if (!page) return;
    raf = requestAnimationFrame(tick);
    const P = pads();
    for (const d of P) {
      d.p.axes.forEach((v        , i        ) => {
        const R = rows['dev:' + d.key + ':' + i]; if (!R) return;
        const x = (v + 1) / 2; R.fill.style.left = Math.min(50, x * 100) + '%'; R.fill.style.right = Math.min(50, 100 - x * 100) + '%'; R.lab.textContent = 'axis ' + i + '  ' + (v >= 0 ? '+' : '') + v.toFixed(2);
        if (calib && calib[d.key] && calib[d.key][i]) { const c = calib[d.key][i]; c.lo = Math.min(c.lo, v); c.hi = Math.max(c.hi, v); }
      });
      const B = rows['btn:' + d.key]; if (B) B.el.textContent = 'pressed: ' + (d.p.buttons.map((b     , i        ) => (b.pressed ? i : -1)).filter((i        ) => i >= 0).join(' ') || 'none');
    }
    if (P.length !== shown) { shown = P.length; render(); }
    /* binding: the axis moved furthest from where it stood when BIND was pressed, or the first button pressed */
    if (binding && bindFrom) {
      const c = CHK[binding]; let best      = null;
      for (const d of P) {
        const s = bindFrom[d.key]; if (!s) { bindFrom[d.key] = { a: d.p.axes.slice(), b: d.p.buttons.map((b     ) => (b.pressed ? 1 : 0)) }; continue; }
        d.p.axes.forEach((v        , i        ) => { const m = Math.abs(v - s.a[i]); if (m > 0.45 && (!best || m > best.m)) best = { dev: d.key, kind: 'axis', i, m }; });
        d.p.buttons.forEach((b     , i        ) => { const v = b.value || (b.pressed ? 1 : 0); if (v > 0.6 && !(s.b[i] > 0.6) && !best) best = { dev: d.key, kind: 'button', i, m: 1 }; });
      }
      if (best) {
        SET.binds[binding] = { dev: best.dev, kind: best.kind, i: best.i };
        OWN[binding] = ''; delete REF[binding];
        keep(); say('Bound: ' + c.name + '.', 2000); binding = null; bindFrom = null; render();
      }
    }
    /* each control's reading after its calibration */
    const r = recOf();
    for (const c of CH) {
      const R = rows['ch:' + c.k]; if (!R) continue;
      const v = padNow[c.k];
      if (v == null) { R.fill.style.left = '0%'; R.fill.style.right = '100%'; continue; }
      if (c.axis && c.centred) { const x = (v + 1) / 2; R.fill.style.left = Math.min(50, x * 100) + '%'; R.fill.style.right = Math.min(50, 100 - x * 100) + '%'; }
      else { R.fill.style.left = '0%'; R.fill.style.right = (100 - clamp(v, 0, 1) * 100) + '%'; }
    }
    /* (with nobody's hands taken: the devices read here too, so the bars move) */
    if (!r || !r.player) readAll(P);
  }
  function readAll(P       )       {
    const byKey                      = {}; for (const d of P) byKey[d.key] = d;
    padNow = {};
    for (const c of CH) { const B = bindOf(c.k, P), d = B ? byKey[B.dev] : null; if (B && d) { const v = readOf(c, B, d); if (v === v) padNow[c.k] = v; } }
  }
  /* the standard pad's defaults written into the kept bindings before the first binding of one's own changes them, so
     binding one control keeps the rest */
  function materialise()       {
    if (Object.keys(SET.binds).length) return;
    const P = pads(), s = P.find((d) => d.p.mapping === 'standard');
    if (s) for (const k in STD) SET.binds[k] = Object.assign({ dev: s.key }, STD[k]);
  }

  /* ---- what the drawing has not: the parking brake's T-handle under the panel's left, out as far as it is pulled, and the
     two instruments' knobs at their cases' lower left (the altimeter's setting, the directional gyro's), drawn in the
     cabin's own pass after the panel (c172-cockpit.ts CRAFT.submit) in its light ---- */
  const B2C = (v          ) => [v[0], v[2], v[1]];
  function drawMine(api     , c     )       {
    const r = recOf(); if (!r || !api || !api.seg) return;
    const F = api.SEG_ROUND | api.SEG_SHADED, dark = api.col('#151617'), steel = api.col('#9a9ea2');
    const sg = (a          , b          , w        , col     ) => { const A = B2C(a), B = B2C(b); api.seg(A[0], A[1], A[2], B[0], B[1], B[2], w, 1, col, F); };
    const out = r.hands.park ? 0.055 : 0, P0 = PARK;
    sg([P0[0] + 0.010, P0[1], P0[2]], [P0[0] - out - 0.004, P0[1], P0[2]], 0.006, steel);
    sg([P0[0] - out - 0.008, P0[1], P0[2] - 0.034], [P0[0] - out - 0.008, P0[1], P0[2] + 0.034], 0.016, dark);
    /* its plate's words over it, in the panel's own lettering (c172-cockpit.ts strokes), white on the lip */
    const C = CK();
    if (C && C.strokes) {
      const white = api.col('#e8e6df'), y = P0[1] + 0.022, x = sxf(y) - 0.0012;
      for (const [a, b] of C.strokes('PARK BRAKE', [x, y, P0[2]], [0, 0, 1], [0, 1, 0], 0.0060, 'c')) sg(a, b, 0.0009, white);
    }
    /* ((On the beam) and the VOR head's OBS knob, the ADF's) */
    for (const k of ['alt', 'dg', 'vor', 'adf']) {
      const I = insOf(k); if (!I) continue;
      const p = [XB - 0.001, I.y - I.B * 0.82, I.z - I.B * 0.82];
      sg(p, [p[0] - 0.011, p[1], p[2]], 0.0105, dark);
    }
    void c;
  }
  {
    const C0 = root.CinderC172Cockpit;
    if (C0 && C0.CRAFT && !C0.CRAFT.handsDrawn) {
      const sub = C0.CRAFT.submit;
      C0.CRAFT.submit = function (           api     , c     ) { sub.call(this, api, c); try { drawMine(api, c); } catch (e) { console.warn('Cinderline: the 172\'s hands drawn', e); } };
      C0.CRAFT.handsDrawn = true;
    }
  }

  Object.assign(PH, {
    frame, brakes, stripLine, openPage, closePage, AREAS, CH, pickAt, screenOf, setPark, yokeHand, takeOver, giveBack, drawMine,
    get mh() { return MH; }, get set() { return SET; }, get hover() { return hover; }, get valveHeld() { return V.held; },
    overKnob: () => !!(inSeat() && hover && hover.wheel),
    pageOpen: () => !!page,
    busy: () => !!act || MH.on,
    justUnlocked: () => performance.now() - lockedAt < 400,
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
