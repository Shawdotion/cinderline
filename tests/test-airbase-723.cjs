/* The airbase 7.23 — the field the headquarters stands beside, and its life.

   Shape and direction, not golden numbers: the plan obeys the rules it was drawn to; a jet on its wheels is held, runs,
   lifts and stops by forces that point the right way; a helicopter has a cold start; the runway is held by one
   aircraft at a time; nothing moves without the man it needs. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
const html = fs.readFileSync(base + 'index.html', 'utf8');
for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
const S = CinderSim.Simulation, C = globalThis.CinderCampaign, FL = globalThis.CinderFlight, AB = S.airbaseModel;
if (C && C.exerciseModel) C.exerciseModel.simulate = false;
if (C && C.wingModel) C.wingModel.simulate = false;
const DEG = Math.PI / 180;
const run = (s, sec) => { const h = 1 / 30; for (let t = 0; t < sec - 1e-9; t += h) s.step(h); };
function place(hour, seed) { const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour }); const s = new S(seed || 4949); s.setAutoplay(true); return s; }
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('the plan: the compound where it was inside its wall, the field drawn to its rules', () => {
  const s = place(10), PL = s.place, O = PL.origin, F = PL.field, R = AB.runway;
  assert.ok(s.map.w >= 2400 && O.x > 200 && O.y > 200, 'the compound stands inside a map with its field on it');
  /* the compound is the old one, moved: its operations room's table, its ward, its park */
  const table = s.objects.find((o) => o.placeProp === 'maptable');
  assert.ok(Math.hypot(table.x - O.x - 16, table.y - O.y - 10) < .01, 'the map table is 16, 10 from the compound\'s corner');
  assert.ok(PL.rooms.ward.x0 === O.x + 72 && PL.slots.lorry[0].x === O.x + 92, 'the ward and the park are where they were');
  /* nothing solid stands on the strip, and nothing beyond it is taller than the 1 in 7 slope allows */
  let tall = null;
  for (const o of s.objects) {
    if (!(o.hp > 0) || o.x < R.x0 - 60 || o.x > R.x1 + 60) continue;
    const d = Math.abs(o.y - R.y) - o.d / 2, top = (o.z || 0) + o.h;
    if (d < AB.strip && top > .5) tall = tall || ['on the strip', o.placeProp || o.fixture, o.x, o.y];
    else if (top > AB.heightAllowed(o.y - Math.sign(o.y - R.y) * o.d / 2) + .01) tall = tall || ['above the slope', o.placeProp || o.fixture, top];
  }
  assert.equal(tall, null, 'the strip and the slope beside it are clear: ' + JSON.stringify(tall));
  const cab = AB.tower.cab;
  assert.ok(cab.z + cab.h <= AB.heightAllowed(cab.y), 'the tower is no taller than the slope allows where it stands');
  /* the bomb bays are an inhabited building distance from every room a man works or sleeps in */
  const need = AB.inhabitedDistance(AB.dump.bayQ);
  let near = Infinity;
  for (const r of Object.values(PL.rooms)) if (r.inside) for (const [x, y] of AB.dump.bays) near = Math.min(near, Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.y0 - y, 0, y - r.y1)));
  assert.ok(near >= need, 'the nearest room is ' + near.toFixed(0) + ' m from a bomb bay; the rule asks ' + need.toFixed(0));
  /* the casualty pad is a carry from the ward, not a drive */
  assert.ok(Math.hypot(F.medPad.x - PL.rooms.ward.x1, F.medPad.y - PL.rooms.ward.cy) < 160);
  /* the people walk about in precincts, not on one grid of the whole map */
  assert.ok(PL.precincts.length >= 2 && PL.links.length >= 1);
  const far = s.placePath({ x: O.x + 80, y: O.y + 110 }, { x: 1089, y: 626 });
  assert.ok(far.length > 2, 'a man in the compound can walk to the crew room on the flight line');
});

test('a jet on its wheels: held by its brakes, lifted when the wing carries it, stopped sooner dry than wet', () => {
  const flat = (weather) => ({ heightAt: () => 0, map: { w: 6000, h: 1000 }, weather, seed: 1 });
  const takeoff = (massK) => {
    const sim = flat('CLEAR'), p = { id: 't' + massK, model: 'viper', massK, skill: .8 };
    FL.wingPark(sim, p, 100, 500, 0); p.fm.eng = 1;
    const vr = 1.05 * FL.wingStall(p, 1);
    /* standing on her brakes at idle she does not move; her whole weight is on her wheels */
    for (let i = 0; i < 120; i++) FL.wingRoll(sim, p, { V: 0, brake: 1 }, 1 / 60);
    assert.ok(Math.abs(p.x - 100) < .01, 'held by her brakes');
    assert.ok(Math.abs(p.fm.N - FL.WING.viper.mass * massK * 9.81) < 50, 'standing, the wheels carry all of her');
    let t = 0, half = null;
    while (t < 90) {
      const vz0 = p.fm.vz;
      FL.wingRoll(sim, p, { thr: 1, heading: 0, rotate: p.fm.v >= vr }, 1 / 60); t += 1 / 60;
      /* (Jet legs 7.122: she rides on her legs, so what they and her wing hold beyond her weight is what lifts her, m a) */
      if (!half && p.fm.v > 45) half = { N: p.fm.N, L: p.fm.L, ma: FL.WING.viper.mass * massK * (p.fm.vz - vz0) * 60 };
      if (FL.wingLift(sim, p)) return { run: p.x - 100, v: p.speed, half, W: FL.WING.viper.mass * massK * 9.81 };
    }
    assert.fail('she never left the ground');
  };
  const heavy = takeoff(1), light = takeoff(.8);
  assert.ok(Math.abs(heavy.half.N + heavy.half.L - heavy.W - heavy.half.ma) < 1, 'on the run, what the wing lifts and what the wheels carry are her weight, and what lifts her');
  assert.ok(heavy.half.L > 0 && heavy.half.N < heavy.W, 'the wing takes weight off the wheels as she gathers speed');
  assert.ok(heavy.run > light.run * 1.15 && heavy.v > light.v, 'heavier, she needs more runway and more speed: ' + heavy.run.toFixed(0) + ' m against ' + light.run.toFixed(0));
  assert.ok(heavy.run > 400 && heavy.run < 1500, 'and a run a fighter\'s runway holds: ' + heavy.run.toFixed(0) + ' m');
  const landing = (weather) => {
    const sim = flat(weather), q = { id: 'l', model: 'hog', massK: .8, skill: .8, x: 0, y: 500, z: FL.GEAR.hog.h + .2, angle: 0, speed: 55 };
    FL.wingState(sim, q); q.fm.flap = 1; q.fm.vz = -.5;
    let n = 0; while (FL.wingTouch(sim, q) == null && n++ < 600) FL.wingStep(sim, q, { dir: [1, 0, -.01], V: 52, land: true, idle: true }, 1 / 60);
    const x0 = q.x; n = 0;
    while (q.speed > .1 && n++ < 9000) FL.wingRoll(sim, q, { thr: 0, brake: 1, heading: 0, air: true }, 1 / 60);
    return q.x - x0;
  };
  const dry = landing('CLEAR'), wet = landing('RAIN');
  assert.ok(wet > dry * 1.2, 'a wet runway lengthens the landing run: ' + dry.toFixed(0) + ' m dry, ' + wet.toFixed(0) + ' wet');
});

test('a helicopter cold on its pad: its rotor still, run up before it can lift, silent until then', () => {
  const s = place(3.4), AIR = s.airbase, h = AIR.helos.find((x) => x.state === 'PARKED');
  assert.ok(h, 'a helicopter stands cold on its pad');
  assert.equal(s.rotorSpin(h), 0);
  const phase = h.rotorPhase;
  run(s, 2);
  assert.equal(h.rotorPhase, phase, 'a parked rotor does not turn');
  assert.ok(!s.rotorSoundSources().some((q) => q.id === h.id), 'and makes no sound');
  assert.ok(s.rotorStart(h) && h.state === 'STARTING');
  run(s, S.rotorModel.startS * .5);
  const mid = s.rotorSpin(h);
  assert.ok(mid > .3 && mid < .7 && h.state === 'STARTING', 'half way through its start the rotor is at about half its speed: ' + mid.toFixed(2));
  run(s, S.rotorModel.startS * .6);
  assert.ok(h.state === 'LANDED' && s.rotorSpin(h) === 1, 'run up, it is a helicopter on the ground with its rotor turning, as the battle has always had them');
  assert.ok(s.rotorShut(h)); run(s, S.rotorModel.stopS + 1);
  assert.equal(h.state, 'PARKED');
});

test('the field through an afternoon: aircraft go and come, one at a time on the runway, by men who are really there', () => {
  const s = place(12.4), AIR = s.airbase, PL = s.place, R = AB.runway;
  assert.ok(!AIR.crewless && !AIR.towerless, 'the field has its own aircrew and controllers');
  assert.equal(AIR.jets.length, 6); assert.equal(AIR.helos.length, 4);
  /* a parked bowser has nobody at its wheel and cannot move */
  const b = AIR.bowsers[0];
  assert.equal(s.vehicleMobility(b.v), 0, 'an empty vehicle on the park goes nowhere');
  let worst = null, started = null, drove = false, off = false, land = false;
  /* the casualty by air, watched as it goes: when his helicopter was down, when his two bearers were due at her door by
     their own reckoning of their way (the later of the two: he is taken off when both are there), how far the lead still
     had to go, and when he died if he did */
  const evac = [];
  const wayTime = (u) => {
    const r = S.snowKitReckon ? S.snowKitReckon(s, u) : null;            // his reckoning over the snow, as he decides by it
    if (r) return u.snowKit.worn ? Math.min(r.planOn, r.off + r.boot) : Math.min(r.boot, r.planOff);
    let L = 0, x = u.x, y = u.y;
    for (const p of u.path) { L += Math.hypot(p.x - x, p.y - y); x = p.x; y = p.y; }
    return L / 1.7;                                                      // no snow kit: his way at a walk on the level
  };
  const h = 1 / 30;
  for (let t = 0; t < 1400; t += h) {
    s.step(h);
    const cv = AIR.casevac;
    if (cv) {
      let c = evac.find((e) => e.unit === cv.cas.unit);
      if (!c) evac.push(c = { unit: cv.cas.unit, name: cv.name, down: null, due: null, got: [false, false], off: false, died: null, far: null });
      if (cv.state === 'carry') c.off = true;
      if (cv.state === 'door') {
        if (c.down == null) c.down = cv.since;
        cv.bearers.forEach((q, i) => {
          const u = s.unitById(q.unit);
          if (!u || q.wantKey !== 'bear:door' || !q.want || !q.want.at) return;
          if (!i) c.far = Math.hypot(u.x - q.want.at.x, u.y - q.want.at.y);
          if (!c.got[i] && u.path && u.path.length) { c.got[i] = true; c.due = Math.max(c.due || 0, s.time + wayTime(u)); }
        });
      }
    }
    for (const c of evac) if (c.died == null && !c.off) { const u = s.unitById(c.unit); if (u && u.dead) c.died = s.time; }
    if (Math.round(t * 30) % 15) continue;
    /* who is on the runway: on their wheels, or within a few metres of it, between its ends */
    const on = AIR.jets.filter((p) => s.aircraft.includes(p) && Math.abs(p.y - R.y) < R.w / 2 && p.x > R.x0 - 20 && p.x < R.x1 + 20 && p.z - FL.GEAR[p.model].h < 4);
    /* two of different flights on it together: never with one that is landing, and never both on their take-off run.
       (One may be lined up behind another that is departing: the tower's "behind the departing, line up and wait".
       He is cleared to go only when the one ahead is in the air.) */
    const lands = (p) => ['final', 'rollout', 'taxiin', 'goaround'].includes(p.base.phase);
    for (const a of on) for (const c of on) if (a !== c && a.base.flight !== c.base.flight && (lands(a) || lands(c) || a.base.phase === 'roll' && c.base.phase === 'roll'))
      worst = worst || on.map((p) => p.callsign + ':' + p.base.phase).join(' + ') + ' at ' + s.time.toFixed(0);
    /* an aircraft whose engine is running has its pilot in it */
    for (const p of AIR.jets) if (p.base.phase === 'start' && !started) { const u = s.unitById(p.base.crew[0].unit); started = { mounted: !!u.mounted, host: u.aboardHost === p }; }
    if (b.v.wheel != null && s.vehicleMobility(b.v) > 0 && (b.v.speedNow || 0) > 1) drove = true;
    /* the radio is the battle's own, on the tower's net (heard as it goes: the log keeps its last 240 calls) */
    for (const m of s.radioLog.slice(-6)) if (m.net === 'TOWER') { if (/CLEARED FOR TAKE-OFF/.test(m.text)) off = true; if (/CLEARED TO LAND/.test(m.text)) land = true; }
  }
  assert.equal(worst, null, 'two aircraft that were not a pair were on the runway together: ' + worst);
  const st = AIR.stats;
  assert.ok(st.departures >= 2 && st.arrivals >= 2, 'jets took off and landed: ' + st.departures + ' away, ' + st.arrivals + ' home');
  assert.ok(st.padLandings >= 1 && st.calls > 30, 'helicopters came in; the tower\'s net carried the day\'s talk');
  assert.ok(started && started.mounted && started.host, 'the pilot was in his aircraft when it started');
  assert.ok(drove && (st.fuelKg || 0) > 500, 'a bowser was driven to an aircraft by its own man and pumped fuel into it: ' + Math.round(st.fuelKg || 0) + ' kg');
  for (const r of st.runs) assert.ok(r.run > 300 && r.run < 1500, r.model + ' left the ground after ' + r.run.toFixed(0) + ' m');
  for (const l of st.landings) assert.ok(l.sink < 3.5 && l.along > 0 && l.along < 900, l.model + ' touched down ' + l.along.toFixed(0) + ' m in, sinking ' + l.sink.toFixed(1) + ' m/s');
  /* the casualty came off the helicopter between two bearers and is on the ward */
  /* (decided 2026-12-13, Wide ground 7.359) or died of his wound aboard before he could be: his wound is the battle's
     to roll when he is put aboard. (The tourniquet 7.362: he is flown dressed by a medic's care, so what can still
     kill him aboard is what that does not hold: an artery open in his chest or belly behind packing, or a tourniquet
     that slipped three times.)
     (decided 2026-12-13) A death aboard counts only when nobody could have got to him: before she was down, or sooner
     after it than his bearers' own reckoning of their way to her door (a second's grace while they are told and find
     their way). One who dies later than that, with his bearers still not at the door, died of their not coming, and
     that is the fault this check is here to catch. */
  const lost = evac.filter((c) => c.died != null);
  const fair = lost.filter((c) => c.down == null || c.died < (c.due != null ? c.due : c.down + 1));
  const tale = (c) => c.name + ' died ' + (c.down == null ? 'before she was down' : (c.died - c.down).toFixed(0) + ' s after she was down; his bearers reckoned '
    + (c.due != null ? (c.due - c.down).toFixed(0) + ' s' : 'no way') + ' to her door' + (c.far != null ? ', and the lead was ' + c.far.toFixed(0) + ' m from it' : ''));
  for (const c of lost) console.log('  ' + tale(c));
  assert.ok((st.casualties || 0) + fair.length >= 1, 'a casualty was taken off the helicopter, or died aboard before his bearers could have reached him'
    + (lost.length > fair.length ? ': ' + lost.filter((c) => !fair.includes(c)).map(tale).join('; ') : ''));
  /* and each is where his wound and his bearers have brought him: a patient on the ward, or dead of it on the way */
  const cas = PL.people.filter((q) => /^cas:/.test(q.pid));
  assert.ok(cas.length >= 1 || st.lostAboard >= 1, 'he is one of the people of the place (unless he died aboard)');
  for (const q of cas) {
    const u = s.unitById(q.unit), W = PL.rooms.ward;
    assert.ok(!u.alive || q.kind === 'patient' && u.x > W.x0 && u.x < W.x1 && u.y > W.y0 && u.y < W.y1 || AIR.casevac, 'a casualty is on the ward, or died on the way: ' + q.name);
  }
  assert.ok(off && land, 'the tower cleared a take-off and a landing over its net');
});

test('with nobody in the cab nothing is cleared; with the tower in your hands, your word is the clearance', () => {
  const s = place(13.9), AIR = s.airbase;
  for (const q of s.place.people) if (q.kind === 'atc') s.unitById(q.unit).possessed = true;      // held by a hand, as a player holds a man
  run(s, 330);
  const waiting = AIR.jets.filter((p) => p.base.phase === 'waittaxi');
  assert.ok(waiting.length >= 1 && !AIR.tower.manned, 'the jets that started are waiting, and the cab is empty');
  assert.equal(AIR.stats.departures, 0);
  assert.ok(s.radioLog.filter((m) => m.net === 'TOWER' && /REQUEST TAXI/.test(m.text)).length > waiting.length, 'they ask again when nobody answers');
  /* take the tower: now they ask you */
  assert.ok(s.airbaseTower(true));
  run(s, 2);
  const ask = s.airbaseReport().asking.find((a) => a.req === 'taxi');
  assert.ok(ask, 'the request is yours to answer');
  assert.ok(s.airbaseClear(ask.id, true));
  run(s, 40);
  assert.ok(['taxiout', 'hold', 'waittaxi'].includes(AIR.craft.find((p) => p.id === ask.id).base.phase));
  assert.ok(s.radioLog.some((m) => m.net === 'TOWER' && /TAXI HOLDING POINT/.test(m.text)), 'and your clearance went out on the net in the tower\'s words');
});

test('the reaction force\'s drill: into a lorry, out to the pads, into the helicopter, round the field and home', () => {
  const s = place(14.2), AIR = s.airbase;
  let seated = 0, flew = 0, lorry = null;
  const h = 1 / 30;
  for (let t = 0; t < 900; t += h) {
    s.step(h);
    const D = AIR.drill; if (!D) continue;
    lorry = D.v;
    if (D.state === 'drive') seated = Math.max(seated, D.men.filter((q) => s.unitById(q.unit).mounted === D.v.id).length);
    if (D.state === 'flight') flew = Math.max(flew, D.heli.men.length);
  }
  assert.ok(seated >= 3, 'the men rode to the pads in the lorry\'s seats: ' + seated);
  assert.ok(flew >= 3, 'and were flown round the field in the helicopter\'s: ' + flew);
  assert.equal(AIR.stats.drills, 1, 'the drill ran to its end');
  assert.equal(AIR.drill, null);
  /* home on her own slot and square to it, where she can pull out again (left a length short and askew across the next
     bay, as she first was, she could not) */
  const sl = lorry.placeSlot, off = Math.hypot(lorry.x - sl.x, lorry.y - sl.y), skew = Math.abs(Math.atan2(Math.sin(lorry.angle - sl.angle), Math.cos(lorry.angle - sl.angle)));
  assert.ok(off < 1.5 && skew < 12 * DEG, 'the lorry stands on its slot, square: ' + off.toFixed(1) + ' m off, ' + (skew / DEG).toFixed(0) + ' degrees');
});

test('home without her flaps: faster over the fence, and still off the runway by a link, not by its end', () => {
  const s = place(10), AIR = s.airbase, p = AIR.jets.find((q) => q.model === 'viper'), R = AB.runway;
  const land = (fault) => {
    const n0 = AIR.stats.landings.length; AB.trial.inbound(s, p, .8, fault);
    let left = null;
    for (let i = 0; i < 30 * 400 && p.base.phase !== 'turn'; i++) {
      s.step(1 / 30); AIR.sorties = AIR.sorties.filter((q) => q.state !== 'due');
      if (p.base.phase === 'rollout') left = p.x;
    }
    const L = AIR.stats.landings[n0];
    assert.ok(L, 'she landed');
    assert.ok(left > R.x0 - 12 && left < R.x1 + 12, 'she left the runway by a link, on the concrete: x ' + left.toFixed(0));
    p.base.phase = 'cold'; p.base.ready = true;
    return L;
  };
  const flaps = land(null), clean = land('flaps');
  assert.ok(clean.v > flaps.v + 4, 'the clean wing lands faster: ' + clean.v.toFixed(1) + ' m/s against ' + flaps.v.toFixed(1));
});

test('index.html loads the field with the battle, after the places and the aircraft it stands on', () => {
  const order = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  const at = (f) => order.indexOf(f);
  assert.ok(at('airbase.js') > at('places.js') && at('airbase.js') > at('rotors.js') && at('airbase.js') > at('flight.js') && at('airbase.js') < at('portraits.js'));
  assert.ok(at('airbase-fx.js') > at('places-fx.js') && at('airbase-ui.js') > at('places-ui.js'));
});

let ok = 0;
for (const [n, f] of tests) {
  if (process.env.ONLY && !new RegExp(process.env.ONLY).test(n)) continue;
  const t0 = Date.now();
  try { f(); ok++; console.log('ok   ' + n + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)'); }
  catch (e) { console.log('FAIL ' + n + '\n     ' + String(e && e.message || e).split('\n')[0]); process.exitCode = 1; }
}
console.log(ok + ' of ' + tests.length + ' passed');
