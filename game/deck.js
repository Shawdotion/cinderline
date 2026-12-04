/* GENERATED from src/deck.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* deck.ts (On deck 7.48): a carrier's flight deck as ground the battle's jets stand and roll on, her
   catapults, the wind over her deck.

   The naval road's sixth piece, first half (showcase/reading/naval-road.md). What the battle already had: its jets
   (flight.ts: on their wheels wingRoll, in the air wingStep; the airbase 7.23's records), the carrier from her lines
   (hull.ts: her flight deck 11.3 m over her hangar deck), her body (chassis.ts: its attitude, its way, its turning).

     THE DECK     her flight deck in her own frame: from her form's flight deck (its length, breadth and height over her
                  keel). A jet on it rolls in the deck's frame (flight.ts wingRoll's moving ground: her place, heading
                  and speed on the deck); where that is in the world, and how fast it goes there, come from the ship as
                  she lies: her centre's way and her turning about it (v + w x r), so a jet parked on a carrier steaming
                  at 20 knots and rolling goes with her. A jet that rolls off its edge is in the air, and falls.
     HER WEIGHT   each jet presses on the deck where she stands with her weight less her lift, and along her run with what
                  her wheels and brakes hold her by, less a catapult's push (the catapult's own machinery bears that).
                  The ship carries it all (CH.force).
     THE AIR      a jet's wing feels her airspeed (flight.ts: her way and the deck's less the battle's wind): the wind over
                  the deck is nothing written down, only the ship's own way into the wind.
     CATAPULTS    two at her bow (EST: 90 m strokes, game level), each with its catapult officer (one of her flight deck
                  men). A jet spotted on one, her engines run up to full, he sets the stroke's push for her weight and
                  the wind over the deck as his anemometer reads it, F = m v^2 / 2 s less her own thrust, for an airspeed
                  of 1.2 times her stall at the end (EST), and fires. At the stroke's end the shuttle lets her go; she
                  rotates and flies off with the deck's way and her own. Without his anemometer's wind she would not
                  get it right: a catapult set for a calm in a strong wind over the deck throws her too fast, set for a
                  wind she has not got, too slow.
     AFTER        she climbs ahead to 600 m and holds a circle 5 km round the ship (Recovery, the next piece, brings her
                  back aboard).

   S.deckModel.on is the switch. Every figure an estimate (EST) unless named; game level. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype;
  const DM = root.CinderDMath, FL = root.CinderFlight, HU = S.hullModel, CH = S.chassisModel, E = root.CinderEngine;
  if (!DM || !FL || !HU || !CH) return;
  const clamp                                              = CS.clamp;
  const DEG = Math.PI / 180, G = 9.81;
  const DK      = S.deckModel || (S.deckModel = { on: true });
  if (DK.on === undefined) DK.on = true;
  const on = () => DK.on === true;
  DK.stats = { launches: 0, onDeck: 0, traps: 0, bolters: 0, wires: [0, 0, 0, 0], waveoffs: 0, ramp: 0, td: []         , lso: {}       , lsoWhy: {}       , rampClr: []             };
  /* her catapults (EST, game level): where each runs on her deck (from, to along her, of L; across, of B), and the
     airspeed at its end a catapult officer sets it for (of her stall speed, flaps down) */
  const CAT      = DK.CAT = { carrier: [[0.16, 0.52, -0.05], [0.16, 0.52, 0.12]], endK: 1.2, spot: 45, runUp: 6 };
  /* the circle a jet holds after launch: its height (m) and radius (m) about the ship, its speed (m/s, EST) */
  const HOLD = { h: 600, r: 5000, V: 170 };

  const wrap = (a        )         => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  function shipById(sim     , id     )      { for (const v of sim._ships || []) if (v.id === id) return v; return null; }
  /* her flight deck in her frame, from her form: its ends and half-breadth (m), its height over her keel (m), and its
     plates: the deck over her hull and (Recovery) an angled deck's sponson out over her port side, level with it */
  const DECK                      = {};
  function deckOf(v     )      {
    if (!v || !v.ship || !v._ch) return null;
    const key = v.shipClass;
    if (DECK[key] !== undefined) return DECK[key];
    const F = HU.FORM[key], t = F && F.top ? F.top.find((e     ) => e[4] === 'flightdeck') : null, R0 = HU.drawRings(key);
    if (!t || !R0) return (DECK[key] = null);
    const plates = F.top.filter((e     ) => e[4] === 'flightdeck' || e[4] === 'angled').map((e     ) => {
      const yc = (e[5] || 0) * R0.B; return { x0: e[0] * R0.L, x1: e[1] * R0.L, y0: yc - e[2] * R0.B, y1: yc + e[2] * R0.B };
    });
    DECK[key] = { x0: t[0] * R0.L, x1: t[1] * R0.L, hw: t[2] * R0.B, z: R0.deckAt((t[0] + t[1]) / 2 * R0.L) - 0.05 + t[3], L: R0.L, B: R0.B, plates, spots: null, landEnd: 0 };
    return DECK[key];
  }
  /* is a point of her frame on her flight deck, or within m metres of a plate of it? */
  function onDeck(D     , x        , y        , m        )          {
    for (const q of D.plates) if (x >= q.x0 - m && x <= q.x1 + m && y >= q.y0 - m && y <= q.y1 + m) return true;
    return false;
  }
  /* a point of her frame in the world, and its velocity there (her centre's way and w x r, her rates in her own axes) */
  function pointOf(b     , x        , y        , z        , out     )      {
    const R = b.R, rx = x - b.cgx, ry = y - b.cgy, rz = z - b.cgz;
    out.x = b.px + R[0] * rx + R[1] * ry + R[2] * rz; out.y = b.py + R[3] * rx + R[4] * ry + R[5] * rz; out.z = b.pz + R[6] * rx + R[7] * ry + R[8] * rz;
    const cx = b.wy * rz - b.wz * ry, cy = b.wz * rx - b.wx * rz, cz = b.wx * ry - b.wy * rx;
    out.vx = b.vx + R[0] * cx + R[1] * cy + R[2] * cz; out.vy = b.vy + R[3] * cx + R[4] * cy + R[5] * cz; out.vz = b.vz + R[6] * cx + R[7] * cy + R[8] * cz;
    return out;
  }

  /* ---- the deck as ground (flight.ts asks) -------------------------------------------------------------------------- */

  /* The deck's frame where a jet stands on it: the world point and its velocity, her heading (her x axis's), and the
     deck's slope along and across any heading (its normal is her z axis) */
  const FR      = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, psi0: 0, nx: 0, ny: 0, nz: 1,
    pitchAlong(pw        )         { const u = FR.nx * DM.cos(pw) + FR.ny * DM.sin(pw); return -DM.atan2(u, FR.nz); },
    rollAcross(pw        )         { const u = -FR.nx * DM.sin(pw) + FR.ny * DM.cos(pw); return DM.atan2(u, FR.nz); } };
  FL.frameOf = function (sim     , dk     )      {
    if (!on()) return null;
    const v = shipById(sim, dk.ship), D = deckOf(v);
    if (!D) return null;
    if (!onDeck(D, dk.x, dk.y, 2)) return null;
    const b = v._ch, R = b.R;
    pointOf(b, dk.x, dk.y, D.z, FR);
    FR.psi0 = DM.atan2(R[3], R[0]); FR.nx = R[2]; FR.ny = R[5]; FR.nz = R[8];
    return FR;
  };
  /* The surface under a point, if it is a carrier's flight deck: its height there, its velocity, her heading, and a
     place on it for whoever comes down on it; null over anything else (the ground or the sea: flight.ts's own) */
  const SF      = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, psi0: 0, dk: null };
  FL.surfaceOf = function (sim     , x        , y        , z        )      {
    if (!on()) return null;
    for (const v of sim._ships || []) {
      const D = deckOf(v); if (!D || v.editorRemoved) continue;
      const b = v._ch, R = b.R, dx = x - b.px, dy = y - b.py;
      if (dx * dx + dy * dy > (D.L * 0.6) * (D.L * 0.6)) continue;
      /* (her frame's x and y of the point, from her heading's plane: the deck's roll and pitch move it by centimetres) */
      const det = R[0] * R[4] - R[1] * R[3];
      if (Math.abs(det) < 1e-6) continue;
      const hx = b.cgx + (dx * R[4] - dy * R[1]) / det, hy = b.cgy + (R[0] * dy - R[3] * dx) / det;
      if (!onDeck(D, hx, hy, 0)) continue;
      pointOf(b, hx, hy, D.z, SF);
      if (z < SF.z - 4) continue;
      SF.psi0 = DM.atan2(R[3], R[0]);
      SF.dk = { ship: v.id, x: hx, y: hy, psi: 0, N: 0, along: 0, ux: 0, uy: 0 };
      return SF;
    }
    return null;
  };

  /* ---- what the jets do to her ------------------------------------------------------------------------------------- */

  const PW      = {};
  CH.force('deck.jets', (sim     , b     , v     ) => {
    if (!on() || !v || !v.ship || !sim.aircraft) return;
    const D = deckOf(v); if (!D) return;
    for (const p of sim.aircraft) {
      const F = p.fm; if (!F || F.owner !== p || !F.gnd || !F.dk || F.dk.ship !== v.id) continue;
      pointOf(b, F.dk.x, F.dk.y, D.z, PW);
      CH.api.addAt(b, PW.x, PW.y, PW.z, (F.dk.along || 0) * (F.dk.ux || 0), (F.dk.along || 0) * (F.dk.uy || 0), -(F.dk.N || 0));
    }
  });

  /* ---- her jets -------------------------------------------------------------------------------------------------- */

  /* A jet parked on her deck (her frame's place and heading on it), cold and chained, her brakes on */
  P.parkOnDeck = function (           v     , model        , x        , y        , psi        , o      )      {
    const D = deckOf(v), GE = FL.GEAR && FL.GEAR[model]; if (!D || !GE) return null;
    o = o || {};
    const n = (this.aircraft || []).filter((q     ) => q.carrier === v.id).length + 1;
    const p      = { id: 'deck:' + v.id + ':' + n, kind: 'carrier', carrier: v.id, team: v.team || 0, model, callsign: o.callsign || ('Hornet ' + n), skill: o.skill != null ? o.skill : 0.7,
      massK: 1, gone: false, empty: false, len: GE.len, span: GE.span, hook: 0, deck: { phase: 'parked', cat: -1, at: 0, since: 0, end: 0, hdg: 0, push: 0, wod: 0, vEnd: 0, endAir: 0, endDeck: 0,
        spot: o.spot != null ? o.spot : -1, wire: 0, set: 0, out: 0, peakG: 0, v0: 0, bolters: 0, traps: 0,
        pre: -1e9, rampClr: 0, call: null, pw: 0, pwH: 0, lh: 0, lu: 0, luTill: 0, tx: 0, tix: 0, tiy: 0, k: 0, ini: false, callAt: 0, eh: 0, ee: 0, tdA: 0, sink: 0, waveoffs: 0, why: '' } };
    pointOf(v._ch, x, y, D.z, PW);
    FL.wingPark(this, p, PW.x, PW.y, psi + DM.atan2(v._ch.R[3], v._ch.R[0]));
    const F = p.fm;
    F.dk = { ship: v.id, x, y, psi, N: 0, along: 0, ux: 0, uy: 0 }; F.gnd = true; F.v = 0; F.wb = 1; F.eng = 0; F.thr = 0;
    (this.aircraft || (this.aircraft = [])).push(p);
    return p;
  };

  /* Launch the next jet: spotted on a free catapult by the deck crew (EST 45 s), her engines run up, the catapult fires */
  P.launchFromDeck = function (           v     )      {
    const cats = CAT[v.shipClass]; if (!cats) return null;
    const busy = (this.aircraft || []).filter((q     ) => q.carrier === v.id && q.deck && q.deck.cat >= 0 && /spot|run|cat/.test(q.deck.phase)).map((q     ) => q.deck.cat);
    const free = cats.findIndex((_     , i        ) => !busy.includes(i));
    const p = (this.aircraft || []).find((q     ) => q.carrier === v.id && q.deck && q.deck.phase === 'parked' && q.fm && q.fm.gnd);
    if (free < 0 || !p) return null;
    p.deck.phase = 'spot'; p.deck.cat = free; p.deck.since = this.time;
    if (this.log) this.log('AT SEA', (v.shipName || 'The carrier') + ': ' + p.callsign + ' to catapult ' + (free + 1) + '.');
    return p;
  };

  /* the wind over her deck as her anemometer has it: the air going over her along her deck (m/s) */
  function windOverDeck(sim     , v     )         {
    const b = v._ch, R = b.R, D = deckOf(v), A = root.CinderAir;
    const w = A && A.wind && sim.wind ? A.wind(sim, b.px, b.py, b.pz + (D ? D.z : 20), sim.time) : { x: 0, y: 0 };
    return (b.vx - (w.x || 0)) * R[0] + (b.vy - (w.y || 0)) * R[3];
  }
  DK.windOverDeck = windOverDeck;
  /* her stall speed at her weight, flaps down (m/s): flight.ts's own sum */
  function stallOf(sim     , p     )         { void sim; return FL.wingStall ? FL.wingStall(p, 1) : 65; }

  /* ---- (Recovery) her landing area, its wires and their engines ------------------------------------------------------ */

  /* Her landing area (EST, game level): a line from her ramp (her flight deck's after edge, 4 m to starboard of her keel)
     angled 9 degrees to port of her keel, out onto her angled deck; across it four wires (cross-deck pendants) 42, 54, 66
     and 78 m along it, each held 14 m either side of the line by its deck sheaves; her pilot's hook aimed between the
     second and the third, 60 m in, which down a 3.5 degree glide path brings her hook over her ramp with 2 m to spare.
     (Laid first 30 to 66 m in, the hook crossed the ramp with 1.7 m, and her landing signal officer waved off every
     other pass in a force 7 for the stern rising to meet it.) The area she lands in is 24 m wide: nothing may stand in it
     while she comes aboard. */
  const LAND      = DK.LAND = { carrier: { yr: 4, ang: 9 * DEG, wires: [42, 54, 66, 78], half: 14, width: 24, aim: 60 } };
  /* The arresting engine under each wire (EST, game level). The arresting gear officer sets them for each jet's weight
     as her pilot reports it, to the nearest 450 kg (a thousand pounds). Its control valve closes as the purchase cable
     pays out, on a cam cut so that a jet of the set weight m stops in the run-out L whatever her speed at the wire, at
     an even deceleration a = v0^2 / 2L: at every point of the run that takes the pull m v^2 / 2 (L - x), x the run so far
     and v her speed then. Its two purchase cables, one each side, bear Tmax each, and over the first metres pull nearly
     square across her run: along it at most 2 Tmax x / d, d = sqrt(x^2 + half^2) (the cable 7.24's triangle, the gear's
     own soft start). Under the valve's pull is the accumulator's, which the ram drives its oil against: a pull Fs that
     is there at any speed, and the only one once she has stopped, holding her against her engines at full power. (Her
     pilot is at full power from the moment her wheels meet the deck until she has stopped, in case her hook takes
     nothing. A valve's pull alone, all of it as her speed squared, fell behind her thrust over the run and ran out to
     the engine's stop at the cables' most, 4.6 g, every time.) The valve never shuts quite: at its least it is open as
     it is 2 m short of L (shut, a step that took her past L met a wall). Its ram's whole stroke is Lmax, and run out to
     that she meets its stop at the cables' most. It is ready for the next jet some seconds after her hook is off it
     (reset). */
  const ENGINE      = DK.ENGINE = { L: 85, Lmax: 100, least: 2, Tmax: 4.0e5, Fs: 1.3e5, step: 450, reset: 12 };
  /* where on her deck a point of her frame is: how far along her landing line from her ramp (m), how far to starboard of
     it (m) */
  function lineOf(D     , Ld     , x        , y        , out          )           {
    const dx = x - D.x0, dy = y - Ld.yr, c = DM.cos(Ld.ang), s = DM.sin(Ld.ang);
    out[0] = dx * c - dy * s; out[1] = dx * s + dy * c;
    return out;
  }
  /* her frame's point for a place along her landing line and across it */
  function onLine(D     , Ld     , a        , e        , out          )           {
    const c = DM.cos(Ld.ang), s = DM.sin(Ld.ang);
    out[0] = D.x0 + a * c + e * s; out[1] = Ld.yr - a * s + e * c;
    return out;
  }
  /* her wires, made when the first is asked for */
  function wiresOf(v     )               {
    const Ld = LAND[v.shipClass]; if (!Ld) return null;
    return v._wires || (v._wires = Ld.wires.map((s        , i        ) => ({ n: i + 1, s, state: 'ready', by: null, x: 0, v: 0, v0: 0, F: 0, peak: 0, E: 0, set: 0, since: 0, hx: 0, hy: 0, was: {} })));
  }
  /* where her hook's shoe is on her deck (her frame), when she is on it */
  const HK = [0, 0], LN = [0, 0];
  function hookOn(p     , out          )                  {
    const K = FL.GEAR[p.model], F = p.fm;
    if (!K || !K.hook || !F || !F.dk) return null;
    out[0] = F.dk.x - K.hook.aft * DM.cos(F.dk.psi); out[1] = F.dk.y - K.hook.aft * DM.sin(F.dk.psi);
    return out;
  }
  /* the arresting gear officer's setting for her: her weight as her pilot reports it, to his engine's step (kg) */
  function setFor(p     )         {
    const S0 = FL.WING[p.model], m = S0.mass * (p.massK ?? 1);
    return Math.max(ENGINE.step, Math.round(m / ENGINE.step) * ENGINE.step);
  }
  /* Does her hook take this wire on this step? True on the step her hook's shoe crosses it going forward, between its
     sheaves, with her wheels on the deck and the wire ready; the wire is hers from then. (Asked every step of every wire
     while her hook is down on the deck, so each knows where she was a step ago.) */
  function wireTake(sim     , v     , D     , Ld     , g     , p     )          {
    const F = p.fm;
    if (!p.hook || !F || !F.gnd || !F.dk || F.dk.ship !== v.id || !hookOn(p, HK)) return false;
    lineOf(D, Ld, HK[0], HK[1], LN);
    const s = LN[0] - g.s, e = LN[1], t = sim.time, was = g.was[p.id];
    g.was[p.id] = { s, t };
    if (!was || t - was.t > 0.5 || g.state !== 'ready' || Math.abs(e) > Ld.half || !(was.s < 0 && s >= 0)) return false;
    g.state = 'engaged'; g.by = p.id; g.x = 0; g.v = F.v || 0; g.v0 = F.v || 0; g.F = 0; g.peak = 0; g.E = 0; g.since = t;
    g.set = p.deck && p.deck.set > 0 ? p.deck.set : setFor(p);
    return true;
  }
  /* The wire's pull on her along her run (N), from where her hook is now (for wingRoll's pull); it keeps the wire's books */
  function wirePull(sim     , v     , D     , Ld     , g     , p     )         {
    const F = p.fm;
    if (g.by !== p.id || !(g.state === 'engaged' || g.state === 'out') || !hookOn(p, HK)) return 0;
    lineOf(D, Ld, HK[0], HK[1], LN);
    const x = Math.max(0, LN[0] - g.s), d = Math.hypot(x, Ld.half), k = x / d, vv = Math.max(0, F.v || 0);
    /* (the work it has done on her: the pull it gave, over the way she has come) */
    g.E += g.F * Math.max(0, x - g.x); g.x = x; g.v = vv; g.hx = HK[0]; g.hy = HK[1];
    if (g.state === 'engaged' && vv < 0.3) { g.state = 'out'; g.since = sim.time; }
    let f        ;
    if (g.state === 'out') f = ENGINE.Fs * k;
    else {
      const cam = x < ENGINE.Lmax ? ENGINE.Fs * k + g.set * vv * vv / (2 * Math.max(ENGINE.least, ENGINE.L - x)) : Infinity;
      f = Math.min(cam, 2 * ENGINE.Tmax * k);
    }
    g.F = f; if (f > g.peak) g.peak = f;
    return f;
  }
  /* her hook is off it: the wire is nobody's, and its engine winds it back and resets (ENGINE.reset) */
  function wireFree(sim     , g     )       { g.state = 'retract'; g.by = null; g.F = 0; g.since = sim.time; }
  /* where her jets are parked (her frame: along, across, heading): forward of her island along both edges of her bow,
     noses in, clear of her landing area and her catapults' strokes (EST) */
  function spotsOf(D     )             {
    if (D.spots) return D.spots;
    const S             = [];
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) S.push([D.x1 - 25 - k * 19, sd * (D.hw - 2.5), -sd * 0.5]);
    return (D.spots = S);
  }
  /* the first spot nobody has: no jet of hers standing on it or going to it */
  function freeSpot(sim     , v     , D     , p     )         {
    const S = spotsOf(D);
    for (let i = 0; i < S.length; i++) {
      let taken = false;
      for (const q of sim.aircraft || []) {
        if (q === p || q.carrier !== v.id || q.gone || !q.deck) continue;
        if (q.deck.spot === i) { taken = true; break; }
        const G2 = q.fm; if (G2 && G2.gnd && G2.dk && Math.hypot(G2.dk.x - S[i][0], G2.dk.y - S[i][1]) < 8) { taken = true; break; }
      }
      if (!taken) return i;
    }
    return -1;
  }
  const NUM = ['one', 'two', 'three', 'four', 'five', 'six'];
  /* On her deck from the air (wingTouch put her there): her pilot at full power as her wheels meet it, as he always is,
     in case her hook takes nothing; her hook takes a wire and its engine stops her, and once she is stopped he throttles
     back, her hook comes up at the deck crew's sign and she is taxied clear; or it takes none, and she goes on off her
     angled deck's end and round again (a bolter). */
  function recoverStep(sim     , v     , D     , p     , dt        )       {
    const F = p.fm, d = p.deck, Ld = LAND[v.shipClass], W = wiresOf(v);
    if (!Ld || !W) { FL.wingRoll(sim, p, { thr: 0, brake: 1 }, dt); return; }
    const psi0 = DM.atan2(v._ch.R[3], v._ch.R[0]), line = psi0 - Ld.ang;
    let g = d.wire ? W[d.wire - 1] : null;
    if (!g && d.phase === 'land' && p.hook) for (const w of W) if (wireTake(sim, v, D, Ld, w, p)) { g = w; d.wire = w.n; d.v0 = w.v0; break; }
    const pull = g ? wirePull(sim, v, D, Ld, g, p) : 0;
    if (g && g.state === 'out' && d.phase === 'land') {
      const S0 = FL.WING[p.model], m = S0.mass * (p.massK ?? 1);
      d.phase = 'trapped'; d.since = sim.time; d.out = g.x; d.peakG = g.peak / (m * G); d.traps++;
      DK.stats.traps++; DK.stats.wires[g.n - 1]++;
      if (sim.log) sim.log('AT SEA', (v.shipName || 'The carrier') + ': ' + p.callsign + ' has the ' + NUM[g.n - 1] + ' wire, stopped in ' + Math.round(g.x) + ' m from ' + Math.round(g.v0 / 0.5144) + ' knots over her deck, ' + d.peakG.toFixed(1) + ' g at the most.');
    }
    if (d.phase === 'trapped') {
      /* stopped: a second more at full power until he is sure he has a wire, then idle; her hook up at the yellow shirt's
         sign (EST 3 s), the wire free, and she is taxied clear */
      const t = sim.time - d.since;
      FL.wingRoll(sim, p, { thr: t < 1 ? 1 : 0, brake: t < 3 ? 0 : 1, pull: t < 3 ? pull : 0 }, dt);
      if (t >= 3 && g) { wireFree(sim, g); p.hook = 0; d.wire = 0; d.phase = 'taxi'; d.since = sim.time; d.spot = -1; d.tx = 0; d.tix = F.dk.x + 10; d.tiy = -6; }
      return;
    }
    FL.wingRoll(sim, p, { thr: 1, brake: 0, pull, heading: line, rotate: d.phase === 'bolter' && (F.va || 0) > 1.1 * stallOf(sim, p) }, dt);
    if (d.phase === 'land' && !g && hookOn(p, HK)) { lineOf(D, Ld, HK[0], HK[1], LN); if (LN[0] > Ld.wires[Ld.wires.length - 1] + 2) d.phase = 'bolter'; }
    /* off her angled deck's end, or lifted off it: flying again, round to come aboard again */
    if (!F.gnd || (d.phase === 'bolter' && FL.wingLift(sim, p))) {
      d.phase = 'away'; d.hdg = line; d.since = sim.time; d.bolters++; DK.stats.bolters++;
      if (sim.log) sim.log('AT SEA', (v.shipName || 'The carrier') + ': ' + p.callsign + ', bolter: her hook took no wire.');
    }
  }
  /* Taxied out of her landing area to a spot forward (the deck crew directing her, EST 4 m/s), and parked there */
  function taxiStep(sim     , v     , D     , p     , dt        )       {
    const F = p.fm, d = p.deck;
    if (d.spot < 0) d.spot = freeSpot(sim, v, D, p);
    if (d.spot < 0) { FL.wingRoll(sim, p, { thr: 0, brake: 1 }, dt); return; }
    /* first in to her flight deck's middle, then forward to her spot: straight for it from where a wire stopped her, out
       on the angled deck, ran a jet over the sponson's forward corner, where there is no deck, and into the sea */
    const sp = spotsOf(D)[d.spot], tx = d.tx === 0 ? d.tix : sp[0], ty = d.tx === 0 ? d.tiy : sp[1];
    const dx = tx - F.dk.x, dy = ty - F.dk.y, r = Math.hypot(dx, dy);
    const psi0 = DM.atan2(v._ch.R[3], v._ch.R[0]);
    if (d.tx === 0 && (r < 3 || F.dk.y > d.tiy - 1)) d.tx = 1;
    /* (on her spot the deck crew turn her into it with their tractor and chain her down) */
    if (d.tx === 1 && r < 1.5) { F.dk.psi = sp[2]; F.eng = 0; F.flap = 0; d.phase = 'parked'; d.since = sim.time; FL.wingRoll(sim, p, { thr: 0, brake: 1 }, dt); return; }
    FL.wingRoll(sim, p, { V: Math.min(4, 0.6 * r), heading: psi0 + DM.atan2(dy, dx) }, dt);
  }

  /* ---- (Recovery) bringing her jets aboard ------------------------------------------------------------------------ */

  /* The pattern (EST, game level: a day recovery in fair weather), drawn in her own frame so that it goes with her: from
     her circle each jet is sent down in turn (interval, s) to the initial, 5 km astern on her course at 250 m; up her
     wake and over her to the break 1 km ahead of her; a turn to port down to 185 m, her wheels, flaps and hook coming
     down, to the downwind leg 2.2 km abeam her port side; then the turn back in, round to her landing line's extension
     astern of her ramp (her landing area is angled to port, so its line runs out astern to starboard of her wake), and
     down the glide path along it (the groove, 3.5 degrees, 1.2 km) to her deck, her hook aimed between her second and
     third wires. Her pilot flies at a point some way ahead of himself on it (lead: the carrot), at her airspeed for
     each part (of her stall, flaps down: the break 1.4, downwind 1.3, the turn in 1.25, the groove 1.2). */
  const PAT      = DK.PATTERN = { interval: 50, initial: 5000, hIn: 250, breakAhead: 1000, abeam: 2200, hDown: 185, groove: 1200, glide: 3.5 * DEG,
    lead: 400, leadGroove: 160, vBreak: 1.4, vDown: 1.3, vTurn: 1.25, vApp: 1.2 };
  /* her pattern in her frame: points along it (x ahead, y to starboard, z: height over the sea, or in the groove over
     her deck's touchdown point), the distance along it to each, its parts' first points (the break, downwind, the turn
     in, the groove) and the touchdown point (her wheels', her hook's aim plus its trail) */
  function patternOf(v     , p     )      {
    const D = deckOf(v), Ld = LAND[v.shipClass]; if (!D || !Ld) return null;
    const key = v.shipClass + ':' + p.model;
    if (D.pat && D.pat[key]) return D.pat[key];
    const K = FL.GEAR[p.model], aim = Ld.aim + (K && K.hook ? K.hook.aft : 0), TD = onLine(D, Ld, aim, 0, [0, 0]);
    const ca = DM.cos(Ld.ang), sa = DM.sin(Ld.ang), G0 = [TD[0] - PAT.groove * ca, TD[1] + PAT.groove * sa];
    const Rb = PAT.abeam / 2, Rf = (G0[1] + PAT.abeam) / (1 + ca), Cf = [G0[0] - Rf * sa, G0[1] - Rf * ca], xb = PAT.breakAhead;
    const P             = [], add = (x        , y        , z        , g        ) => P.push([x, y, z, g]);
    add(-PAT.initial, 0, PAT.hIn, 0);
    const kBreak = P.length;
    for (let i = 0; i <= 24; i++) { const th = Math.PI * i / 24; add(xb + Rb * DM.sin(th), -Rb + Rb * DM.cos(th), PAT.hIn + (PAT.hDown - PAT.hIn) * i / 24, 0); }
    const kDown = P.length;
    const nD = 10; for (let i = 1; i <= nD; i++) add(xb + (Cf[0] - xb) * i / nD, -PAT.abeam, PAT.hDown + (PAT.hDown - 5 - PAT.hDown) * i / nD, 0);
    const kTurn = P.length, zG = PAT.groove * DM.tan(PAT.glide);
    for (let i = 1; i <= 28; i++) { const ps = -Ld.ang + (Math.PI + Ld.ang) * (1 - i / 28); add(Cf[0] - Rf * DM.sin(ps), Cf[1] + Rf * DM.cos(ps), 0, 0); }
    /* (the turn in comes down from the downwind leg's height to the glide path's at the groove's start, over the sea:
       her touchdown point's height over it as she lies now, near enough for the start of the groove) */
    const zDeck = pointOf(v._ch, TD[0], TD[1], D.z, {}).z;
    for (let i = kTurn; i < P.length; i++) P[i][2] = PAT.hDown - 5 + (zG + zDeck - (PAT.hDown - 5)) * (i - kTurn + 1) / (P.length - kTurn);
    const kGroove = P.length;
    for (let i = 1; i <= 24; i++) { const r = PAT.groove * (1 - i / 24); add(TD[0] - r * ca, TD[1] + r * sa, r * DM.tan(PAT.glide), 1); }
    /* (on past the touchdown point along her landing line the same slope on down, through her deck: a carrier pilot does
       not flare, he flies the glide path into the deck. Drawn level a metre and a half under it, the carrot 160 m ahead
       of him lay all but level, and he flattened out over the wires and floated 80 to 140 m down her deck to a bolter
       every time) */
    for (const r of [60, 200]) add(TD[0] + r * ca, TD[1] - r * sa, -r * DM.tan(PAT.glide), 1);
    const S           = [0];
    for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const out = { P, S, kBreak, kDown, kTurn, kGroove, TD };
    (D.pat || (D.pat = {}))[key] = out;
    return out;
  }
  /* a world point in her level frame (her heading's): ahead and to starboard of her centre */
  function toShip(v     , x        , y        , out          )           {
    const psi0 = DM.atan2(v._ch.R[3], v._ch.R[0]), c = DM.cos(psi0), s = DM.sin(psi0), dx = x - v._ch.px, dy = y - v._ch.py;
    out[0] = v._ch.cgx + dx * c + dy * s; out[1] = v._ch.cgy - dx * s + dy * c;
    return out;
  }
  const SH = [0, 0], TDW      = {}, RMP      = {};
  /* Her jets still in the air are called down to her deck, one each interval, the nearest to her initial first (called
     in the order they were launched, one from the far side of her circle came aboard after the one sent 50 s behind her) */
  P.recoverJets = function (           v     )         {
    const b = v._ch, psi0 = DM.atan2(b.R[3], b.R[0]), ix = b.px - PAT.initial * DM.cos(psi0), iy = b.py - PAT.initial * DM.sin(psi0);
    const up = (this.aircraft || []).filter((p     ) => p.carrier === v.id && !p.gone && p.fm && !p.fm.gnd && p.deck && (p.deck.phase === 'hold' || p.deck.phase === 'away'));
    up.sort((p     , q     ) => Math.hypot(p.x - ix, p.y - iy) - Math.hypot(q.x - ix, q.y - iy));
    /* (the marshal gives each a time to be at her initial, the interval apart, and each leaves her circle when what she
       has left to fly to it says she will be there on her time. Called the interval apart from wherever they were in her
       circle, they came to her deck anywhere from 20 to 70 s apart, and her landing signal officer waved off one in
       four for a deck still foul with the jet before) */
    let n = 0, eat = this.time;
    for (const p of up) {
      const t0 = this.time + Math.hypot(p.x - ix, p.y - iy) / (HOLD.V * 0.8);
      eat = n ? Math.max(t0, eat + PAT.interval) : t0 + 5;
      p.deck.phase = 'marshal'; p.deck.callAt = eat; p.deck.k = 0; p.deck.ini = false; n++;
    }
    if (n && this.log) this.log('AT SEA', (v.shipName || 'The carrier') + ': recovery, ' + n + ' jet' + (n > 1 ? 's' : '') + ' called down.');
    return n;
  };
  /* One step of a jet coming aboard: along her pattern to her carrot on it, at the part's airspeed, and down the groove
     to her deck; true when she has met it (or the sea, or the ramp) */
  function approachStep(sim     , v     , D     , p     , dt        )          {
    const F = p.fm, d = p.deck, Pt = patternOf(v, p), K = FL.GEAR[p.model], S0 = FL.WING[p.model], Ld = LAND[v.shipClass];
    if (!Pt || !K) return false;
    const b = v._ch, psi0 = DM.atan2(b.R[3], b.R[0]), c0 = DM.cos(psi0), s0 = DM.sin(psi0), vs = stallOf(sim, p);
    toShip(v, F.x, F.y, SH);
    /* where she is along it: from her circle she goes to its initial first; then past the end of the stretch she is on,
       the next, and her place along it by her own square to it. (By the nearest point alone, the carrot on the
       initial's six straight kilometres stood 400 m past its first point, and a jet circled that for ten minutes.) */
    const P = Pt.P;
    if (!d.ini && Math.hypot(P[0][0] - SH[0], P[0][1] - SH[1]) < 1200) d.ini = true;
    let k = d.k;
    while (d.ini && k < P.length - 2) {
      const ax = P[k + 1][0] - P[k][0], ay = P[k + 1][1] - P[k][1], t = ((SH[0] - P[k][0]) * ax + (SH[1] - P[k][1]) * ay) / Math.max(1e-6, ax * ax + ay * ay);
      if (t >= 1) k++; else break;
    }
    d.k = k;
    const kn = Math.min(P.length - 1, k + 1), ax0 = P[kn][0] - P[k][0], ay0 = P[kn][1] - P[k][1], L0 = Math.hypot(ax0, ay0) || 1;
    const sJ = Pt.S[k] + clamp(((SH[0] - P[k][0]) * ax0 + (SH[1] - P[k][1]) * ay0) / L0, 0, L0);
    /* her configuration: from the break her speed comes off and her wheels, flaps and hook come down */
    const part = k < Pt.kBreak ? 0 : k < Pt.kDown ? 1 : k < Pt.kTurn ? 2 : k < Pt.kGroove ? 3 : 4;
    if (part >= 1) { F.flap = Math.min(1, (F.flap ?? 0) + 0.25 * dt); p.gear = 1; }
    if (part >= 2) p.hook = 1;
    if (part >= 4 && !d.set) d.set = setFor(p);
    const Va = [HOLD.V * 0.8, PAT.vBreak * vs, PAT.vDown * vs, PAT.vTurn * vs, PAT.vApp * vs][part];
    /* the touchdown point as she lies now (her heave, roll and pitch move it), for the groove */
    pointOf(b, Pt.TD[0], Pt.TD[1], D.z, TDW);
    /* the carrot: lead metres on along the pattern from the nearest point (to the end of the line on her deck) */
    const lead = part >= 4 ? PAT.leadGroove : PAT.lead;
    let sC = d.ini ? sJ + lead : 0, j = k; while (j < P.length - 1 && Pt.S[j + 1] < sC) j++;
    const f = j < P.length - 1 ? Math.min(1, Math.max(0, (sC - Pt.S[j]) / Math.max(1e-6, Pt.S[j + 1] - Pt.S[j]))) : 0;
    const q = P[j], q1 = P[Math.min(P.length - 1, j + 1)];
    /* (heights over the sea; the groove's are over her touchdown point, which heaves) */
    const zq = q[3] ? TDW.z + q[2] : q[2], zq1 = q1[3] ? TDW.z + q1[2] : q1[2];
    let cx = q[0] + (q1[0] - q[0]) * f, cy = q[1] + (q1[1] - q[1]) * f, cz = zq + (zq1 - zq) * f;
    /* (her pilot answers what the landing signal officer said once he has heard it: a little power, the line-up, or round
       again) */
    if (d.call && sim.time >= d.call.at) {
      const c = d.call; d.call = null;
      if (c.what === 'waveoff') { waveOff(sim, v, p, 'the LSO waved her off: ' + c.why); return false; }
      /* (a little power, or a little less: his aim raised or lowered 1.5 m for two seconds. Answered with 2.5 m for three,
         a call close in put him high, and long, and a bolter) */
      if (c.what === 'power' || c.what === 'high') { d.pw = sim.time + 2; d.pwH = c.what === 'power' ? 1.5 : -1.5; }
      else { d.lu = c.what === 'left' ? -4 : 4; d.luTill = sim.time + 3; }
    }
    if (part >= 4) {
      if (sim.time < d.pw) cz += d.pwH;
      if (sim.time < d.luTill) { const ca2 = DM.cos(Ld.ang), sa2 = DM.sin(Ld.ang); cx += d.lu * sa2; cy += d.lu * ca2; }
      /* in the groove, her pilot's eye for the glide path and the line-up wanders, the more the less he flies (EST:
         some metres at a mile for the green, under one for the best) */
      const sk = clamp(p.skill ?? 0.7, 0, 1);
      d.eh = FL.wander(F, d.eh, dt, 4); d.ee = FL.wander(F, d.ee, dt, 5);
      const r = Math.max(0, Pt.S[P.length - 3] - sJ) / PAT.groove;
      cz += d.eh * (0.4 + 4.5 * (1 - sk)) * Math.min(1, 0.2 + r);
      const ca = DM.cos(Ld.ang), sa = DM.sin(Ld.ang);
      const e = d.ee * (0.4 + 4 * (1 - sk)) * Math.min(1, 0.2 + r); cx += e * sa; cy += e * ca;
    }
    /* the carrot in the world, and the velocity she wants over the ground: the deck's (or her centre's) and toward the
       carrot at whatever closing speed her airspeed gives with the wind (the triangle again: |vd + c u - w| = V) */
    const wx0 = cx - b.cgx, wy0 = cy - b.cgy;
    const X = b.px + wx0 * c0 - wy0 * s0, Y = b.py + wx0 * s0 + wy0 * c0, Z = cz;
    let ux = X - F.x, uy = Y - F.y, uz = Z - (F.z - K.h);
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    const AIRm = root.CinderAir, w = AIRm && AIRm.wind && sim.wind ? AIRm.wind(sim, F.x, F.y, F.z, sim.time) : { x: 0, y: 0 };
    const vdx = part >= 4 ? TDW.vx : b.vx, vdy = part >= 4 ? TDW.vy : b.vy, vdz = part >= 4 ? TDW.vz : 0;
    /* (her airspeed as it is: the triangle for the speed wanted put her off her path whenever a gust had her off it) */
    const Vn = Math.max(1, Math.hypot(F.vx - (w.x || 0), F.vy - (w.y || 0), F.vz));
    const Ax = vdx - (w.x || 0), Ay = vdy - (w.y || 0), Az = vdz, Au = Ax * ux + Ay * uy + Az * uz, disc = Au * Au - (Ax * Ax + Ay * Ay + Az * Az) + Vn * Vn;
    const cs = disc > 0 ? -Au + Math.sqrt(disc) : Vn;
    const gx = vdx + cs * ux, gy = vdy + cs * uy, gz = vdz + cs * uz, gl = Math.hypot(gx, gy, gz) || 1;
    FL.wingStep(sim, p, { dir: [gx / gl, gy / gl, gz / gl], V: Va, land: part >= 1, precise: part >= 3 }, dt);
    if (part < 4) return false;
    /* her wheels meet her deck (flight.ts wingTouch: onto it, the deck's heave counted in her sink) */
    const sink = FL.wingTouch(sim, p);
    if (sink != null) {
      if (!p.fm.dk) return true;   /* (not her deck: the sea's check has her) */
      const LN2 = [0, 0], h = hookOn(p, HK); if (h) lineOf(D, Ld, h[0], h[1], LN2);
      d.phase = 'land'; d.since = sim.time; d.tdA = LN2[0]; d.sink = sink; p.fm.thr = 1; p.fm.wb = 0;
      DK.stats.td.push({ a: +LN2[0].toFixed(1), sink: +sink.toFixed(2), skill: p.skill });
      return true;
    }
    /* a ramp strike: as her hook (hanging under her wheels, trailing them) crosses her ramp, her deck's after edge, it must
       clear the ramp as high as her pitching stern has it then. (Judged at first by her wheels against the touchdown point's
       height, 60 m up her deck, it never struck: in a force 7 her stern swings 8 m and the two are metres apart.) */
    toShip(v, F.x, F.y, SH);
    const xh = SH[0] - K.hook.aft;
    let struck = false;
    if (d.pre > -1e8 && d.pre < D.x0 && xh >= D.x0 && Math.abs(SH[1] - Ld.yr) < D.hw) {
      const RP = pointOf(b, D.x0, SH[1], D.z, RMP), clr = (F.z - K.h - K.hook.len * 0.7) - RP.z;
      d.rampClr = clr; DK.stats.rampClr.push(+clr.toFixed(2)); struck = clr < 0;
    }
    d.pre = xh;
    if (struck) {
      p.crashed = true; p.gone = true; d.phase = 'lost'; DK.stats.ramp++;
      if (sim.log) sim.log('AT SEA', (v.shipName || 'The carrier') + ': ' + p.callsign + ' has struck her round-down.');
      return true;
    }
    /* her pilot's own wave-off: well off the glide path or the line close in, he goes round (full power, up to the
       downwind leg's height and round again) */
    /* (how far she is short of her touchdown point along her landing line, and how far off it to starboard) */
    const LN3 = lineOf(D, Ld, SH[0], SH[1], [0, 0]), rTD = Ld.aim + K.hook.aft - LN3[0], hOff = (F.z - K.h - TDW.z) - rTD * DM.tan(PAT.glide);
    if (rTD < 500 && rTD > 60 && (Math.abs(hOff) > 12 || Math.abs(LN3[1]) > 20)) waveOff(sim, v, p, hOff > 12 ? 'high' : hOff < -12 ? 'low' : 'off the line');
    return false;
  }
  /* Round again (a wave-off or a bolter): full power, and back along her pattern from the start of the downwind leg */
  function waveOff(sim     , v     , p     , why        )       {
    const d = p.deck, Pt = patternOf(v, p);
    d.phase = 'pattern'; d.k = Pt ? Pt.kBreak + 12 : 0; d.ini = true; d.pre = -1e9; d.waveoffs++; d.why = why; d.eh = 0; d.ee = 0; DK.stats.waveoffs++;
    p.fm.thr = 1;
    if (sim.log) sim.log('AT SEA', (v.shipName || 'The carrier') + ': ' + p.callsign + ' waved off, ' + why + '.');
  }
  DK.waveOff = waveOff; DK.patternOf = patternOf; DK.toShip = toShip;

  /* ---- (Recovery) her landing signal officer ---------------------------------------------------------------------- */

  /* He is one of her crew (hull.ts: his station on her angled deck's edge, abeam where her jets touch down), and he
     watches each jet in the last of her turn in and down the groove with the battle's own eyes: within the day's
     visibility (gunnery.ts: 25 km clear, 200 m in fog; by the battle's light at night, her lights). Every LOOK seconds he
     judges her against the glide path and her landing line as he sees them (his eye's error, metres at a mile, the
     less the better he is), and against her deck, and talks her down on the paddles net (the battle's radio: a call is
     on the air for its words' time, and heard at its end):
       'power'              settling below the glide path inside CALL metres
       'you're high'        high over it and not coming down to it
       'right for line-up', 'come left'
                            drifting off her landing line inside CALL
       'wave off, wave off' her deck foul (a jet of hers still standing in the landing area) inside FOUL; low inside LOW,
                            where a little more puts her into the round-down; well off the line inside LINEIN; or her
                            stern rising to meet her so that her hook would cross her ramp with less than CLEAR to spare
     Her pilot answers each call once he has heard it, after his own moment (flight's wander, his skill). EST all of it,
     game level. With no LSO able to stand there, nobody talks her down; her pilot's own judgement is all she has. */
  const LSO      = DK.LSO = { look: 0.5, call: 900, power: -1.5, high: 2.5, low: -3.5, lowIn: 450, line: 5, lineWave: 9, lineIn: 350, foulIn: 700, deckT: 2.5, Tp: 8, clear: 1.0, skill: 0.85, every: 3 };
  const LE      = {}, LJ      = {}, LR = [0, 0];
  function lsoOf(sim     , v     )      {
    for (const c of v.crew || []) if ((c.station || c.role || c.name) === 'Landing signal officer' && (!sim.crewAble || sim.crewAble(c))) return c;
    return null;
  }
  function say(sim     , v     , lso     , p     , what        , text        , why         )       {
    const r = sim.transmit ? sim.transmit({ from: lso, to: null, net: 'paddles:' + v.id, type: 'AIR', priority: what === 'waveoff' ? 'flash' : 'priority', text, channel: 'aviation', quality: .9 }) : null;
    const heard = r ? r.time + r.seconds : sim.time + 1;
    p.deck.call = { what, why: why || '', at: heard + 0.3 + 0.7 * (1 - clamp(p.skill ?? 0.7, 0, 1)) };
    const L = v._lso || (v._lso = { last: -99, calls: 0, waves: 0 }); L.last = sim.time; L.calls++; if (what === 'waveoff') L.waves++;
    DK.stats.lso[what] = (DK.stats.lso[what] || 0) + 1;
    if (what === 'waveoff') DK.stats.lsoWhy[why || ''] = (DK.stats.lsoWhy[why || ''] || 0) + 1;
  }
  /* is anything of hers standing in her landing area (but the jet coming in)? */
  function foul(sim     , v     , D     , Ld     , p     )          {
    const end = landEnd(D, Ld);
    for (const q of sim.aircraft || []) {
      if (q === p || q.carrier !== v.id || q.gone || !q.fm || !q.fm.gnd || !q.fm.dk) continue;
      lineOf(D, Ld, q.fm.dk.x, q.fm.dk.y, LR);
      if (LR[0] > -5 && LR[0] < end && Math.abs(LR[1]) < Ld.width / 2 + (q.span || 10) / 2) return true;
    }
    return false;
  }
  function lsoStep(sim     , v     , dt        )       {
    /* (DK.LSO.on false: nobody on his platform, to measure what he is worth) */
    if (LSO.on === false) return;
    const D = deckOf(v), Ld = LAND[v.shipClass]; if (!D || !Ld) return;
    const L = v._lso || (v._lso = { last: -99, calls: 0, waves: 0, t: 0, eh: 0, ee: 0, rng: FL.seedOf(sim, 'lso:' + v.id) });
    if (L.rng == null) L.rng = FL.seedOf(sim, 'lso:' + v.id);
    L.t = (L.t || 0) + dt; if (L.t < LSO.look) return;
    const lookDt = L.t; L.t = 0;
    const lso = lsoOf(sim, v); if (!lso) return;
    /* the jet he watches: the nearest of hers on the last of her turn in or in the groove */
    let p      = null, best = Infinity;
    for (const q of sim.aircraft || []) {
      if (q.carrier !== v.id || q.gone || !q.deck || q.deck.phase !== 'pattern' || !q.fm || q.fm.gnd) continue;
      const Pt = patternOf(v, q); if (!Pt || q.deck.k < Pt.kTurn + 14) continue;
      const dd = Math.hypot(q.x - v.x, q.y - v.y); if (dd < best) { best = dd; p = q; }
    }
    if (!p || p.deck.call) return;
    const b = v._ch, F = HU.FORM[v.shipClass], st = (F.crew || []).find((c     ) => c[0] === 'Landing signal officer'), R0 = HU.drawRings(v.shipClass);
    if (!st || !R0) return;
    const ex = st[1] * R0.L, ey = st[2] * R0.B; pointOf(b, ex, ey, D.z + 1.62, LE);
    const d = Math.hypot(p.x - LE.x, p.y - LE.y, p.z - LE.z);
    const GN = S.gunneryModel; if (d > (GN && GN.visibility ? GN.visibility(sim) : 25000)) return;
    /* her against the glide path and her line as he sees them */
    const K = FL.GEAR[p.model], Pt = patternOf(v, p); pointOf(b, Pt.TD[0], Pt.TD[1], D.z, LJ);
    toShip(v, p.x, p.y, SH); lineOf(D, Ld, SH[0], SH[1], LR);
    const r = Ld.aim + K.hook.aft - LR[0];
    L.eh = FL.wander(L, L.eh || 0, lookDt, 3); L.ee = FL.wander(L, L.ee || 0, lookDt, 3);
    const err = (0.3 + 2 * (1 - LSO.skill)) * Math.max(0.15, r / 1852);
    const hOff = (p.z - K.h - LJ.z) - r * DM.tan(PAT.glide) + L.eh * err, e = LR[1] + L.ee * err;
    if (r < 0) return;
    /* the wave-offs first */
    if (r < LSO.foulIn && foul(sim, v, D, Ld, p)) return say(sim, v, lso, p, 'waveoff', 'WAVE OFF, WAVE OFF, FOUL DECK.', 'foul deck');
    if (r < LSO.lowIn && hOff < LSO.low) return say(sim, v, lso, p, 'waveoff', 'WAVE OFF, WAVE OFF.', 'low');
    if (r < LSO.lineIn && Math.abs(e) > LSO.lineWave) return say(sim, v, lso, p, 'waveoff', 'WAVE OFF, WAVE OFF.', 'off the line');
    /* her stern as it rises: her hook's clearance over her ramp when she gets there (her wheels' path over the ramp less
       the hook's hang, and what the ramp will have risen by then at the rate it rises now), judged in her last seconds: a
       pitching stern turns within four, and read five seconds out it waved off half the passes in a force 7; and as an
       oscillation's, which from its middle rises at most its rate over its frequency (Tp, her pitch's period, EST): run on
       as a straight line it waved off a third of a force 7's passes) */
    const tArr = (r - Ld.aim - K.hook.aft) / Math.max(20, PAT.vApp * stallOf(sim, p) - Math.max(0, windOverDeck(sim, v)));
    if (tArr > 0 && tArr < LSO.deckT) {
      pointOf(b, D.x0, Ld.yr, D.z, LE);
      const clearance = (Ld.aim + K.hook.aft) * DM.tan(PAT.glide) + hOff - K.hook.len * 0.7 - Math.min(Math.max(0, LE.vz) * tArr, Math.max(0, LE.vz) * LSO.Tp / (2 * Math.PI));
      if (clearance < LSO.clear) return say(sim, v, lso, p, 'waveoff', 'WAVE OFF, WAVE OFF, DECK MOVING.', 'deck moving');
    }
    /* (how she is moving against the glide path: settling, or holding it) */
    const rate = (hOff - (p.deck.lh || 0)) / lookDt; p.deck.lh = hOff;
    if (sim.time - L.last < LSO.every || r > LSO.call) return;
    if (hOff < LSO.power && rate < 0.2) return say(sim, v, lso, p, 'power', 'POWER.');
    if (hOff > LSO.high && rate > -0.2) return say(sim, v, lso, p, 'high', 'YOU\'RE HIGH.');
    if (e > LSO.line) return say(sim, v, lso, p, 'left', 'COME LEFT.');
    if (e < -LSO.line) return say(sim, v, lso, p, 'right', 'RIGHT FOR LINE-UP.');
  }
  DK.lsoStep = lsoStep; DK.lsoOf = lsoOf;

  /* each step: every jet that is hers, on her deck or flying off her */
  function jetStep(sim     , v     , p     , dt        )       {
    const F = p.fm, d = p.deck, cats = CAT[v.shipClass], D = deckOf(v);
    if (!F || F.owner !== p || !D) return;
    if (F.gnd && F.dk) {
      if (d.phase === 'land' || d.phase === 'trapped' || d.phase === 'bolter') { recoverStep(sim, v, D, p, dt); return; }
      if (d.phase === 'taxi') { taxiStep(sim, v, D, p, dt); return; }
      if (d.phase === 'parked' || !cats) { FL.wingRoll(sim, p, { thr: 0, brake: 1 }, dt); return; }
      const c = cats[d.cat], x0 = c[0] * D.L, x1 = c[1] * D.L, yc = c[2] * D.B;
      if (d.phase === 'spot') {
        /* the deck crew spot her on the catapult (EST 45 s): her place and heading on it, her bar on the shuttle */
        FL.wingRoll(sim, p, { thr: 0, brake: 1 }, dt);
        if (sim.time - d.since >= CAT.spot) { F.dk.x = x0; F.dk.y = yc; F.dk.psi = 0; F.eng = 1; F.flap = 1; d.phase = 'run'; d.since = sim.time; }
        return;
      }
      if (d.phase === 'run') {
        /* her engines run up against the hold-back (EST 6 s) */
        FL.wingRoll(sim, p, { thr: 1, brake: 1 }, dt);
        if (sim.time - d.since >= CAT.runUp) {
          /* the catapult officer's setting: the deck speed that makes 1.2 times her stall with the wind over the deck,
             over the stroke, less what her own thrust gives (her thrust at full, as wingRoll last had it) */
          /* he counts what the stroke loses as well: the air's drag (her airspeed squared rises evenly along the stroke
             from the wind over the deck to her end airspeed, so its mean is the two ends' average) and her rolling wheels */
          const S0 = FL.WING[p.model], K = FL.GEAR[p.model], m = S0.mass * (p.massK ?? 1), wod = windOverDeck(sim, v);
          const vEnd = Math.max(5, CAT.endK * stallOf(sim, p) - wod), s = x1 - x0, vaE = vEnd + wod;
          const CL = K.flap + S0.CLa * K.a0, cd = S0.CD0 + K.flapD + K.gearD + S0.k * CL * CL;
          const dMean = 0.5 * 1.225 * S0.S * cd * (vaE * vaE + wod * Math.abs(wod)) / 2, roll = 0.02 * m * G;
          d.push = Math.max(0, m * vEnd * vEnd / (2 * s) - (F.T || 0) + dMean + roll); d.wod = wod; d.vEnd = vEnd;
          d.phase = 'cat'; d.since = sim.time;
        }
        return;
      }
      if (d.phase === 'cat') {
        const along = F.dk.x < x1;
        FL.wingRoll(sim, p, { thr: 1, brake: 0, cat: along ? d.push : 0, heading: DM.atan2(v._ch.R[3], v._ch.R[0]), rotate: !along }, dt);
        if (!along && !d.end) { d.end = sim.time; d.endAir = F.va; d.endDeck = F.v; }
        /* off: her wing has taken her weight, or she has run off her bow at the stroke's end (a catapult throws her off
           the bow; she settles a little and climbs away, as a real launch does) */
        const off = FL.wingLift(sim, p) || !F.gnd;
        if (off) { d.phase = 'away'; d.since = sim.time; d.hdg = DM.atan2(v._ch.R[3], v._ch.R[0]); DK.stats.launches++; if (sim.log) sim.log('AT SEA', (v.shipName || 'The carrier') + ': ' + p.callsign + ' launched, ' + Math.round((d.endAir || 0) / 0.5144) + ' kn of air at the end of the stroke.'); }
        return;
      }
      FL.wingRoll(sim, p, { thr: 0, brake: 1 }, dt);
      return;
    }
    if (F.gnd) return;
    /* in the sea, not on her deck: she has gone in */
    /* (where the sea has no waves, a calm, its surface is its still level: the ground under it, which is the bed, and the
       water standing on it, as the battle's air has it; an aircraft's ground is the bed) */
    const cx = Math.min(Math.max(p.x, 0), sim.map.w), cy = Math.min(Math.max(p.y, 0), sim.map.h);
    const sea = sim.seaSurfaceAt ? sim.seaSurfaceAt(p.x, p.y, SEA) : null;
    const top = sea ? sea.z : FL.ground(sim, p.x, p.y) + (sim.waterDepth ? sim.waterDepth(cx, cy) || 0 : 0);
    if (p.z - (FL.GEAR[p.model] ? FL.GEAR[p.model].h : 2) < top) {
      p.gone = true; p.crashed = true; d.phase = 'lost'; if (sim.log) sim.log('AT SEA', p.callsign + ' has gone into the sea.');
      return;
    }
    /* (Recovery) called down: in her circle until her turn, then round her pattern and down to her deck; a bolter
       comes round again from the start of the downwind leg */
    if (d.phase === 'marshal') {
      const b0 = v._ch, ps0 = DM.atan2(b0.R[3], b0.R[0]), ix0 = b0.px - PAT.initial * DM.cos(ps0), iy0 = b0.py - PAT.initial * DM.sin(ps0);
      if (sim.time + Math.hypot(p.x - ix0, p.y - iy0) / (HOLD.V * 0.8) >= d.callAt) { d.phase = 'pattern'; d.k = 0; }
    }
    if (d.phase === 'away' && d.bolters > 0 && d.k > 0) { d.phase = 'pattern'; const Pt = patternOf(v, p); d.k = Pt ? Pt.kBreak + 12 : 0; d.ini = true; }
    if (d.phase === 'pattern') { approachStep(sim, v, D, p, dt); return; }
    /* in the air: climb ahead to the circle's height, then hold the circle about her (Recovery brings her home) */
    const dx = p.x - v.x, dy = p.y - v.y, r = Math.hypot(dx, dy) || 1, zt = HOLD.h;
    let hx        , hy        ;
    /* (straight ahead is the heading the catapult threw her on, held as it was: her nose's own heading, which a bank
       turns off her path, would steer her round and round into the sea) */
    if (d.phase === 'away' && r < HOLD.r * 0.8) { hx = DM.cos(d.hdg || 0); hy = DM.sin(d.hdg || 0); }
    else {
      /* round her, and in or out toward the circle by how far off it she is */
      if (d.phase !== 'marshal') d.phase = 'hold';
      const tx = -dy / r, ty = dx / r, k = clamp((HOLD.r - r) / 1500, -1, 1);
      hx = tx + k * dx / r; hy = ty + k * dy / r; const l = Math.hypot(hx, hy) || 1; hx /= l; hy /= l;
    }
    /* the fly-away: her flaps and wheels come up once she is 30 m/s past her clean wing's least speed (flight.ts will not
       raise a slow clean jet's path: her pilot does not stretch her into a stall), then the climb by how far she is below
       the circle's height */
    const S0 = FL.WING[p.model], sp = p.speed || 0;
    if (sp > S0.vMin + 30) { F.flap = Math.max(0, (F.flap ?? 1) - 0.25 * dt); p.gear = Math.max(0, (p.gear ?? 1) - 0.2 * dt); }
    /* (until she is clean and fast she holds her height with the least climb, 1 in 50, and lets her speed build) */
    const climb = sp < S0.vMin + 30 || (F.flap ?? 0) > 0.05 ? 0.02 : clamp((zt - p.z) / 400, -0.25, 0.3), cl = Math.sqrt(1 - climb * climb);
    FL.wingStep(sim, p, { dir: [hx * cl, hy * cl, climb], V: HOLD.V }, dt);
  }
  const SEA      = {};
  DK.jetStep = jetStep; DK.deckOf = deckOf; DK.pointOf = pointOf;
  /* how far along her landing line her deck runs (m): where the line leaves her last plate */
  function landEnd(D     , Ld     )         {
    if (D.landEnd) return D.landEnd;
    const P = [0, 0]; let a = 0;
    while (a < 400 && onDeck(D, onLine(D, Ld, a + 1, 0, P)[0], P[1], 0)) a += 1;
    return (D.landEnd = a);
  }
  DK.landEnd = landEnd;
  DK.onDeck = onDeck; DK.lineOf = lineOf; DK.onLine = onLine; DK.wiresOf = wiresOf; DK.setFor = setFor; DK.spotsOf = spotsOf;
  /* The battle's own pass machinery (fire-support.js, passes.ts) flies every aircraft it finds as a strike: a carrier's
     jet is not one, and is kept out of its hands (as the airbase 7.23 keeps its own) */
  const baseUpdateAircraft = P.updateAircraft;
  if (baseUpdateAircraft) P.updateAircraft = function (         ) {
    const A = this.aircraft;
    if (!A || !A.length || !A.some((p     ) => p.carrier != null)) return baseUpdateAircraft.apply(this, arguments       );
    const mine = A.filter((p     ) => p.carrier != null);
    this.aircraft = A.filter((p     ) => p.carrier == null);
    try { return baseUpdateAircraft.apply(this, arguments       ); }
    finally { this.aircraft = mine.concat(this.aircraft || []); }
  };

  if (E && E.system) E.system({
    name: 'deck.jets', reads: ['vehicles.ships', 'chassis.bodies', 'aircraft'], writes: ['aircraft'],
    when: (sim     ) => on() && !!((sim.aircraft && sim.aircraft.some((p     ) => p.carrier != null)) || (sim._ships && sim._ships.some((v     ) => v.wantJets > 0))),
    run(sim     , dt        ) {
      /* her jets, parked on her spots forward, clear of her landing area (Recovery; On deck 7.48 parked them aft, where she
         lands) */
      for (const v of sim._ships || []) if (v.wantJets > 0 && v._ch && deckOf(v)) {
        const D = deckOf(v), S = spotsOf(D);
        for (let i = 0; i < v.wantJets && i < S.length; i++) { const k = freeSpot(sim, v, D, null); if (k < 0) break; sim.parkOnDeck(v, 'hornet', S[k][0], S[k][1], S[k][2], { spot: k }); }
        v.wantJets = 0;
      }
      /* her landing signal officer, watching the groove */
      for (const v of sim._ships || []) if (v._ch && LAND[v.shipClass] && sim.aircraft && sim.aircraft.some((q     ) => q.carrier === v.id && q.deck && q.deck.phase === 'pattern')) lsoStep(sim, v, dt);
      /* her wires' engines, wound back and reset once a hook is off them */
      for (const v of sim._ships || []) if (v._wires) for (const g of v._wires) if (g.state === 'retract' && sim.time - g.since >= ENGINE.reset) { g.state = 'ready'; g.x = 0; g.v = 0; g.F = 0; }
      if (!sim.aircraft) return;
      let n = 0;
      for (const p of sim.aircraft) {
        if (p.carrier == null || p.gone) continue;
        const v = shipById(sim, p.carrier); if (!v || !v._ch) continue;
        jetStep(sim, v, p, dt);
        if (p.fm && p.fm.gnd && p.fm.dk) n++;
      }
      DK.stats.onDeck = n;
    }
  });
  root.CinderDeck = DK;
})(typeof globalThis !== 'undefined' ? globalThis : this);
