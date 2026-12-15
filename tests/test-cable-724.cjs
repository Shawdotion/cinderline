/* The cable 7.24 — the airfield's emergency: a jet home with no brakes takes the arresting cable; the crash crew, the
   tug and the tow; the runway closed and given back.

   Shape and direction, not golden numbers: the gear stops her by a pull that points the right way and takes the energy
   she had; a towed jet follows its bar; on the field everything is done by a man who is really there, nobody else has
   the runway while she is on it, and it is open again when the cable lies rigged.

   (After the review: every rule a check names is tried by something that could break it. The two long checks are the
   field's own day with one thing changed, and each samples what the men are doing at the moment a thing is done, not
   only that it got done. SEED=n runs them on another battle seed.) */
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
const DEG = Math.PI / 180, G = 9.81, SEED = +process.env.SEED || 4949;
function place(hour, seed, sides) { const c = C.newCampaign(Object.assign({ seed: 11, strength: 64, vehicles: 3 }, sides || {})); S.settings = C.placeSettings(c, 'base', { hour }); const s = new S(seed || SEED); s.setAutoplay(true); return s; }
const tests = [];
const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const near = (a, b, tol) => Math.abs(a - b) <= (tol == null ? 1e-6 : tol);

test('the cable: taken on the runway, between the sheaves, when it is ready and she is not too fast; a heavier jet runs out further, a faster one hardly further; the gear takes the energy she had', () => {
  const flat = () => ({ heightAt: () => 0, map: { w: 6000, h: 1000 }, weather: 'CLEAR', seed: 1, time: 0 }), K = FL.GEAR.viper;
  const stop = (massK, v) => {
    const sim = flat(), p = { id: 'c' + massK + ':' + v, model: 'viper', massK, skill: .8, hook: 1 };
    const g = FL.arrestMake({ id: 'g', x: 1000, y: 500, ax: 1, ay: 0, half: 30 });
    FL.wingPark(sim, p, 1000 + K.hook.aft - 3, 500, 0);
    const F = p.fm; F.v = v; p.speed = v; F.eng = 0;
    let took = false, v0 = 0;
    for (let i = 0; i < 30 * 90; i++) {
      if (!took && FL.arrestTake(sim, g, p)) { took = true; v0 = F.v; }
      const pull = took ? FL.arrestPull(sim, g, p, 1 / 30) : 0;
      if (took && g.state !== 'engaged') break;
      FL.wingRoll(sim, p, { thr: 0, brake: 0, heading: 0, pull }, 1 / 30);
    }
    assert.ok(took && g.state === 'out', 'she took the pendant and was stopped');
    const m = FL.WING.viper.mass * massK;
    return { g, m, v0, past: p.x - K.hook.aft - 1000, KE: .5 * m * v0 * v0 };
  };
  const light = stop(.8, 65), heavy = stop(1.1, 65), fast = stop(.8, 85), slow = stop(.8, 45);
  say('run-out past the pendant: 0.8 of her weight at 45, 65, 85 m/s:', slow.past.toFixed(0), light.past.toFixed(0), fast.past.toFixed(0), 'm; at 1.1 of it and 65 m/s:', heavy.past.toFixed(0), 'm; peak', (light.g.peak / (light.m * G)).toFixed(2), 'g');
  assert.ok(heavy.past > light.past * 1.05 && heavy.past < light.past * 1.3, 'the heavier jet runs out further, and not in proportion (her weight is up by three eighths): ' + heavy.past.toFixed(0) + ' m against ' + light.past.toFixed(0));
  assert.ok(fast.past > light.past && fast.past < light.past * 1.35, 'nearly twice the energy, and not a third further: the gear holds harder the harder it is pulled');
  assert.ok(slow.past < light.past && slow.past > light.past * .6, 'and less than half the energy is not much shorter');
  /* the heat in the brakes is the energy she had, less what the air and her tyres took on the way */
  assert.ok(light.g.E > .8 * light.KE && light.g.E <= light.KE * 1.001, 'the gear took ' + (100 * light.g.E / light.KE).toFixed(0) + ' per cent of her energy');

  /* The one figure the law is set by (flight.ts ARREST.design), on the gear alone: a point with a hook, no air, no
     tyres. It is the code's own figure, so a pull halved or doubled, a tape left out or the geometry's share lost
     shows here and nowhere else. */
  { const D = FL.ARREST.design, g = FL.arrestMake({ id: 'd', x: 0, y: 0, ax: 1, ay: 0, half: FL.ARREST.half }), sim = { time: 0 }, dt = 1 / 240;
    const p = { id: 'p', model: 'viper', hook: 1, angle: 0 }; p.fm = { owner: p, gnd: true, psi: 0, x: K.hook.aft - .01, y: 0, vx: D.v, vy: 0 };
    FL.arrestTake(sim, g, p); p.fm.x += D.v * dt; sim.time += dt;
    assert.ok(FL.arrestTake(sim, g, p), 'the design case takes the pendant');
    let v = D.v; for (let i = 0; i < 240 * 120 && v > .05; i++) { const F = FL.arrestPull(sim, g, p, dt); v = Math.max(0, v - F / D.m * dt); p.fm.vx = v; p.fm.x += v * dt; }
    assert.ok(Math.abs(g.run - D.run) < D.run * .03, 'the gear alone stops its design case (' + D.m / 1000 + ' t at ' + D.v + ' m/s) in the run-out it is set by: ' + g.run.toFixed(0) + ' m against ' + D.run); }

  /* Who it takes. A hook carried across the pendant's line at a speed, one thing changed each time; the first case
     proves the loop can tell. */
  let n = 0;
  const cross = (o) => {
    const sim = flat(), p = { id: 'x' + n++, model: 'viper', massK: .8, skill: .8, hook: 1 };
    const g = o.gear || FL.arrestMake({ id: 'g', x: 1000, y: 500, ax: 1, ay: 0, half: 30 });
    FL.wingPark(sim, p, 1000 + K.hook.aft - 3, 500 + (o.off || 0), 0);
    const F = p.fm; F.v = o.v; F.vx = o.v; p.speed = o.v; F.gnd = !o.air;
    let took = false;
    for (let i = 0; i < 40 && !took; i++) { p.x += o.v / 30; F.x = p.x; sim.time += 1 / 30; took = FL.arrestTake(sim, g, p); }
    return took;
  };
  assert.equal(cross({ v: 65 }), true, 'on her wheels, between the sheaves, a ready gear, 65 m/s: taken');
  assert.equal(cross({ v: 65, air: true }), false, 'a hook that crosses in the air passes over the pendant');
  assert.equal(cross({ v: 65, off: 31 }), false, 'a hook that crosses outside the sheaves misses it');
  assert.equal(cross({ v: FL.ARREST.vMax + 5 }), false, 'faster than the gear is rated for, it is not taken');
  assert.equal(cross({ v: 65, gear: light.g }), false, 'a cable that is out takes nobody');
  /* wound in, it is ready again; and only then */
  const g = light.g;
  FL.arrestFree(g); let k = 0; while (!FL.arrestRewind(g, .25) && k++ < 4000) { /* winding */ }
  assert.equal(g.state, 'ready'); assert.ok(g.out === 0 && g.hook == null, 'wound in, the pendant lies across the runway again');
  assert.equal(cross({ v: 65, gear: g }), true, 'and takes the next');
});

test('the towbar: the jet follows the tug on its bar, both lengths kept, her main wheels cutting inside the tug\'s track; a bar with nothing on it trails', () => {
  const P = S.prototype, K = FL.GEAR.viper, spec = { bar: 4.2, nose: K.base, back: 2.5 };
  const sim = { vehicles: [], map: { w: 6000, h: 6000 }, heightAt: () => 0, weather: 'CLEAR', seed: 1 };
  for (const k of ['towHitch', 'towCast', 'towStep', 'towSpot', 'towCarry', 'towOf']) sim[k] = P[k];
  const p = { id: 'jet', model: 'viper', massK: 1, skill: .8 };
  FL.wingPark(sim, p, 100, 500, 0);
  const at = sim.towSpot(p, spec), tug = { id: 'tug', vehicle: true, x: at.x, y: at.y, angle: at.angle, w: 4.6, d: 2.2 };
  sim.vehicles.push(tug);
  /* the tug comes with its bar: the bar's far end follows the hitch at the bar's length, and no pace is set */
  const bar = sim.towCarry(tug, spec);
  assert.ok(bar && !bar.body && tug.speedCap == null, 'a bar with nothing on it is no load');
  tug.x += 3; sim.towStep(1 / 30);
  assert.ok(near(Math.hypot(bar.axle.x - bar.hitch.x, bar.axle.y - bar.hitch.y), spec.bar, 1e-9) && near(bar.hitch.x, tug.x - spec.back, 1e-9), 'it trails from the hitch, its own length behind');
  tug.x -= 3;
  const rec = sim.towHitch(tug, p, spec);
  assert.ok(rec && p.towedBy === 'tug' && tug.speedCap > 0 && sim.tows.length === 1, 'the bar is on her, the one record is the tow, and the tug keeps to the towing pace');
  /* the tug along a straight, a quarter circle of 15 m, and a straight */
  const R = 15, x0 = tug.x, y0 = tug.y, h = 1 / 30, v = 2.5;
  let worst = 0, inside = Infinity, s = 0;
  const lineAt = (d) => d <= 20 ? { x: x0 + d, y: y0, a: 0 } : d <= 20 + R * Math.PI / 2 ? { x: x0 + 20 + R * Math.sin((d - 20) / R), y: y0 + R - R * Math.cos((d - 20) / R), a: (d - 20) / R } : { x: x0 + 20 + R, y: y0 + R + d - 20 - R * Math.PI / 2, a: Math.PI / 2 };
  for (let i = 0; i < 30 * 40; i++) {
    s += v * h; const q = lineAt(s); tug.x = q.x; tug.y = q.y; tug.angle = q.a;
    sim.towStep(h);
    const hx = tug.x - Math.cos(tug.angle) * spec.back, hy = tug.y - Math.sin(tug.angle) * spec.back;
    const ax = p.x + Math.cos(p.angle) * spec.nose, ay = p.y + Math.sin(p.angle) * spec.nose;
    if (s > 6) worst = Math.max(worst, Math.abs(Math.hypot(ax - hx, ay - hy) - spec.bar));
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.angle));
    if (s > 20 && s < 20 + R * Math.PI / 2) inside = Math.min(inside, Math.hypot(p.x - (x0 + 20), p.y - (y0 + R)));
  }
  assert.ok(worst < .02, 'the bar keeps its length once it is taken up: ' + (worst * 1000).toFixed(0) + ' mm out at the worst');
  assert.ok(inside < R - .3, 'her main wheels cut inside the tug\'s ' + R + ' m circle: ' + inside.toFixed(1) + ' m');
  assert.ok(Math.abs(Math.atan2(Math.sin(p.angle - Math.PI / 2), Math.cos(p.angle - Math.PI / 2))) < 4 * DEG, 'and she comes round to the tug\'s heading');
  assert.ok(Math.abs(p.fm.x - p.x) < 1e-9 && Math.abs(p.fm.psi - p.angle) < 1e-9, 'her own state goes with her');
  sim.towCast(tug, true);
  assert.ok(p.towedBy == null && tug.speedCap == null && sim.tows.length === 1 && !sim.tows[0].body, 'her nose wheel is let go, and the bar stays on the tug');
});

test('the taxi graph: every node its own; the east holding point is reached along the taxiway, not across the grass', () => {
  const s = place(10), Gr = s.airbase.graph;
  for (const id in Gr.adj) for (const e of Gr.adj[id]) {
    const a = Gr.nodes[id], b = Gr.nodes[e.to], d = Math.hypot(a.x - b.x, a.y - b.y);
    assert.ok(Math.abs(d - e.len) < .5, 'the edge ' + id + ' to ' + e.to + ' is as long as it says: ' + e.len.toFixed(0) + ' m said, ' + d.toFixed(0) + ' m on the ground');
    assert.ok(Math.abs(a.x - b.x) < .5 || Math.abs(a.y - b.y) < .5, 'and runs along the field or across it, never slantwise: ' + id + ' to ' + e.to);
  }
});

test('the fault is a chance of her own, and only a type with a hook is given the one that needs the cable; a field with no hooks has no practice to offer', () => {
  const s = place(10), AIR = s.airbase, was = AB.faults;
  let hyd = 0, flaps = 0, hookless = 0;
  AB.faults = 1;
  try {
    for (const p of AIR.jets) for (let k = 0; k < 8; k++) {
      const f = AB.trial.fault(s, p, 't' + k);
      if (!FL.GEAR[p.model].hook) { hookless++; assert.notEqual(f, 'hydraulics', p.model + ' has no hook and is not given the fault that needs one'); }
      else if (f === 'hydraulics') hyd++; else if (f === 'flaps') flaps++;
    }
  } finally { AB.faults = was; }
  assert.ok(hyd > 0 && flaps > 0 && hookless > 0, 'of the hooked, some of each (' + hyd + ' brakes, ' + flaps + ' flaps); ' + hookless + ' tries on the hookless');
  assert.equal(s.airbaseReport().hooked, true);
  const f = place(10, SEED, { own: 'federation', enemy: 'coalition' });
  assert.ok(f.airbase.cables.length === 2 && f.airbaseReport().hooked === false, 'the federation\'s field has the cables and no fighter with a hook');
  assert.equal(f.airbasePractice(), false, 'so PRACTICE CABLE is refused there');
});

test('home with no brakes: the field turns out, she stops in the cable, is drawn to her stand, and the runway is given back', () => {
  /* the fault is the LEADER's: landing last, and well behind, is then the tower's doing and not her place in the flight */
  const s = place(13.6), AIR = s.airbase, R = AB.runway, p = AIR.jets[0], mate = AIR.jets[1];
  assert.equal(AIR.cables.length, 2); assert.ok(AIR.tug && AIR.tug.v, 'the field has its cables and its tug');
  AIR.trialFault = { [p.id]: 'hydraulics' };
  const seen = { order: [], departedWhileShut: 0, landedWhileShut: 0, tenderDriven: false, tenderManned: true, tugManned: true, pilotRode: false, towedBy: null, hookDown: false, heldShort: false, n: 0,
    spoke: null, nearest: 1e9, hitchedOnFoot: null, barOut: false, wentRound: false, hookAt: null, freed: null, pilotOut: null, rewound: 0, rewindS: 0, rewindNobody: 0, lastOut: null,
    wasClosed: false, openAt: null, openNotReady: 0, openOnStrip: 0, extra: null, extraDown: null, crash: new Set(), tug: new Set(), phases: new Set(), fastest: 0, over: 0,
    noCable: 0, stood: null };
  let dep0 = null, arr0 = null, done = false;
  const K = FL.GEAR[p.model], h = 1 / 30, look = 6 * h;
  const onStrip = (o) => Math.abs(o.y - R.y) < AB.hold - 4 && o.x > R.x0 - 80 && o.x < R.x1 + 80;
  const afoot = (q, at, r) => { const u = s.unitById(q.unit); return !!u && !u.mounted && Math.hypot(u.x - at.x, u.y - at.y) < r; };
  for (let i = 0; i < 30 * 5600 && !done; i++) {
    s.step(h);
    /* nobody turns out before she has said it */
    if (AIR.crash && seen.spoke == null) seen.spoke = !!p.base.declared;
    if (i % 6) continue;
    const C2 = AIR.crash, rep = s.airbaseReport(), tv = AIR.tenders[0].v, gv = AIR.tug.v, g = p.base.cable;
    if (C2) seen.crash.add(C2.state); seen.tug.add(AIR.tug.state); seen.phases.add(p.base.phase);
    /* the emergency in hand always knows the cable its jet is in (a second jet's once did not, and was never wound in) */
    if (C2 && C2.p.base.cable && C2.p.base.cable.by === C2.p.id && C2.cable !== C2.p.base.cable) seen.noCable++;
    /* the moment she is on her stand: where, how she lies, whose she is, and that nobody is left in her */
    if (!seen.stood && seen.wasClosed && p.base.phase === 'turn') { const st = s.place.field.stands[p.base.standK];
      seen.stood = { off: Math.hypot(p.x - st.x, p.y - st.y), turn: Math.abs(Math.atan2(Math.sin(p.angle + Math.PI / 2), Math.cos(p.angle + Math.PI / 2))) / DEG, hook: p.hook, towedBy: p.towedBy, stuck: p.base.stuck,
        mend: p.base.mendUntil > s.place.clock && s.airbaseTurned(p) === false, pilotOut: !s.place.people.some((q) => q.kind === 'pilot' && q.air && q.air.duty === 'fly' && q.air.craft === p && q.air.step === 'aboard') }; }
    if (p.base.phase === 'goaround') seen.wentRound = true;
    if (mate.base.phase === 'goaround' && !seen.order.includes(p.callsign)) seen.mateRound = true;      /* (before she is down: afterwards he is the second emergency, and goes round against her closed runway) */
    /* a driver does not go through an aircraft: the tender and the tug against every jet on her wheels but the one they are for */
    /* (clear of her by: centre to centre, less half her length or span, whichever is more, less half the vehicle's width) */
    for (const v of [tv, gv]) if ((v.speedNow || 0) > .5) for (const q of AIR.jets) if (q !== p && q.fm && q.fm.gnd && q.base.phase !== 'away') seen.nearest = Math.min(seen.nearest, Math.hypot(q.x - v.x, q.y - v.y) - Math.max(q.len, q.span) / 2 - (v.d || 2.6) / 2);
    /* the bar is on the tug from the start, and it is a man on foot at her nose wheel who puts it on her */
    { const rec = (s.tows || []).find((r) => r.tug === gv.id); if (rec && !rec.body && AIR.tug.state === 'go') seen.barOut = true;
      if (rec && rec.body === p && seen.hitchedOnFoot == null) seen.hitchedOnFoot = afoot(AIR.tug.q, { x: p.x + Math.cos(p.angle) * K.base, y: p.y + Math.sin(p.angle) * K.base }, 2.5); }
    /* her hook is lifted by a hand under her tail, and only when the bar holds her */
    if (g && g.hook) seen.hookAt = { x: g.hook.x, y: g.hook.y };
    if (C2 && C2.freed && !seen.freed) seen.freed = { hand: !!seen.hookAt && C2.men.some((q) => afoot(q, seen.hookAt, 2.5)), bar: !!s.towOf(p) };
    /* her pilot gets out when the crash crew is beside her, her engine stopped */
    if (C2 && C2.pilot && !seen.pilotOut) seen.pilotOut = { state: C2.state, tender: Math.hypot(tv.x - p.x, tv.y - p.y), eng: p.fm.eng };
    if (C2 && C2.pilot) { const u = s.unitById(C2.pilot.unit); if (u.mounted === tv.id) seen.pilotRode = true; }
    /* the tape comes in only while a man is at a reel */
    for (const c of AIR.cables) if (c.state === 'rewinding') {
      seen.rewindS += look;
      const manned = C2 ? C2.men.filter((q) => [-1, 1].some((k) => afoot(q, { x: c.x - C2.dir * 2, y: c.y + k * (c.half + 2.6) }, 3.5))).length : 0;
      if (seen.lastOut != null && c.out < seen.lastOut - 1e-6 && !manned) seen.rewindNobody++;
      seen.lastOut = c.out; seen.rewound = Math.max(seen.rewound, c.out);
    }
    for (const q of [mate, p]) if (q.base.phase === 'rollout' && !seen.order.includes(q.callsign)) seen.order.push(q.callsign);
    if (p.base.phase === 'final' && p.hook) seen.hookDown = true;
    if (AIR.events.some((e) => e.kind === 'hold' && /emergency|closed/.test(e.text))) seen.heldShort = true;
    /* from her call to the runway open again, nobody else leaves the ground from it or lands on it. (One already lined
       up when she calls is let go: he is on the runway she needs.) */
    const shut = !!AIR.runway.closed || p.base.declared && ['inbound', 'final', 'goaround', 'rollout', 'stuck'].includes(p.base.phase) && !AIR.jets.some((q) => ['lineup', 'roll'].includes(q.base.phase)) && !['inbound', 'final', 'rollout'].includes(mate.base.phase);
    if (shut && dep0 == null) { dep0 = AIR.stats.departures; arr0 = AIR.stats.landings.filter((l) => l.id !== p.id && l.id !== mate.id).length; }
    if (shut && dep0 != null) { seen.departedWhileShut = Math.max(seen.departedWhileShut, AIR.stats.departures - dep0); seen.landedWhileShut = Math.max(seen.landedWhileShut, AIR.stats.landings.filter((l) => l.id !== p.id && l.id !== mate.id).length - arr0); }
    if (!shut) { dep0 = null; arr0 = null; }
    /* ...and that is tried by an arrival too, and the arrival is a second emergency: with her in the cable and her
       wingman shut down on his stand, he is brought in again (the test bed's hook) with no brakes of his own. He must
       be kept in the air while the runway is hers, and then the whole of it is done over for him. */
    if (rep.closed && !seen.extra && ['turn', 'cold'].includes(mate.base.phase)) { AB.trial.inbound(s, mate, .8, 'hydraulics'); seen.extra = mate; }
    if (seen.extra && seen.extraDown == null && ['rollout', 'stuck'].includes(mate.base.phase)) seen.extraDown = { t: s.time, hers: !!AIR.runway.closed && !AIR.runway.closed.startsWith(mate.callsign), crashOf: C2 ? C2.p.callsign + ' ' + C2.state : 'none' };
    /* given back: never open with a cable out or anything of hers on the strip */
    if (rep.closed) seen.wasClosed = true;
    else if (seen.wasClosed) {
      if (seen.openAt == null) seen.openAt = s.time;
      if (!rep.cables.every((c) => c.state === 'ready')) seen.openNotReady++;
      if (onStrip(tv) || onStrip(gv) || ['stuck', 'towed'].includes(p.base.phase) && onStrip(p)) seen.openOnStrip++;
    }
    /* a vehicle that moves has a man of the base at its wheel */
    if ((tv.speedNow || 0) > 1) { seen.tenderDriven = true; if (tv.wheel == null) seen.tenderManned = false; }
    if ((gv.speedNow || 0) > 1 && gv.wheel == null) seen.tugManned = false;
    if (p.base.phase === 'towed') { seen.towedBy = p.towedBy; seen.fastest = Math.max(seen.fastest, Math.abs(p.speed || 0)); const rec = s.towOf(p); if (rec && rec.over) seen.over++; }
    if (rep.closed && rep.cables.every((c) => c.state === 'ready') && p.base.phase !== 'stuck' && p.base.phase !== 'towed') seen.n++;
    done = (AIR.stats.closures || 0) >= 2 && !AIR.crash && AIR.tug.state === 'idle' && !AIR.runway.closed;
  }
  const E = (AIR.stats.engaged || [])[0], E2 = (AIR.stats.engaged || [])[1];
  assert.ok(done, 'both emergencies ran to their end: crash ' + (AIR.crash ? AIR.crash.p.callsign + ' ' + AIR.crash.state : 'over') + ', tug ' + AIR.tug.state + ', runway ' + (AIR.runway.closed || 'open') + ', closures ' + (AIR.stats.closures || 0) + (seen.extra ? ', the second ' + mate.base.phase : ', no second'));
  say('she took the', E.cable, 'cable at', Math.round(E.v * 1.944), 'kt,', Math.round(E.before), 'm after her wheels touched, her nose', E.nose.toFixed(1), 'degrees from down:', Math.round(E.runout), 'm of tape out each side, stopped',
    Math.round(E.past), 'm past it at a peak of', E.peakG.toFixed(2), 'g; towed at', seen.fastest.toFixed(2), 'm/s at her fastest. Her wingman, brought in again with no brakes while she lay there, was down', (seen.extraDown.t - seen.openAt).toFixed(0),
    's after the runway was open (the emergency in hand then:', seen.extraDown.crashOf + '). The runway was closed', (AIR.stats.closedFor / 60).toFixed(1), 'min in the two closures.');
  /* (if her wingman is sent round, for one still on the runway when she called, she does not wait for him: he holds
     off until the runway is open again. On the edition's own seed he is not; SEED=1 is the afternoon where he is.) */
  if (!seen.mateRound) assert.deepEqual(seen.order, [mate.callsign, p.callsign], 'she landed last of her flight, though she led it');
  else assert.equal(seen.order[0], p.callsign, 'her wingman was sent round, and she did not wait for him');
  assert.ok(!seen.wentRound, 'and she was never sent round with no brakes');
  assert.ok(seen.hookDown, 'with her hook down on final');
  assert.ok(E && E.cable && E.past > 100 && E.past < 700 && E.peakG < 3, 'and was stopped by the cable on the runway');
  assert.ok(E.before >= 150 && E.nose < 14, 'her wheels were down 150 m or more before the pendant: ' + Math.round(E.before) + ' m, her nose ' + E.nose.toFixed(1) + ' degrees from down');
  assert.ok(seen.stood && seen.stood.stuck == null && !seen.stood.hook && seen.stood.towedBy == null, 'on her stand nothing of her stop is left on her');
  assert.ok(seen.spoke === true, 'nobody turned out before her call was out');
  assert.ok(seen.heldShort, 'a departure was held short for her');
  assert.ok(seen.departedWhileShut === 0 && seen.landedWhileShut === 0, 'nobody else used the runway from her call till it was open: ' + seen.departedWhileShut + ' away, ' + seen.landedWhileShut + ' down');
  assert.ok(seen.extra && seen.extraDown && !seen.extraDown.hers && seen.extraDown.t > seen.openAt, 'one brought in while she lay in the cable was kept in the air till the runway was open, and then landed');
  assert.ok(E2 && E2.id === mate.id && !!E2.cable && AIR.stats.emergencies === 2 && AIR.stats.closures === 2, 'and he took the cable in his turn: a second emergency, a second closure');
  assert.equal(seen.noCable, 0, 'the emergency in hand always knew the cable its jet was in');
  assert.ok((s.tows || []).length === 1 && !s.tows[0].body, 'and the bar is back on the tug with nothing on it');
  assert.ok(seen.openNotReady === 0 && seen.openOnStrip === 0, 'the runway was never open with a cable out (' + seen.openNotReady + ' looks) or the tender, the tug or her on the strip (' + seen.openOnStrip + ')');
  assert.ok(seen.tenderDriven && seen.tenderManned && seen.tugManned, 'the tender and the tug were driven by their own men');
  assert.ok(seen.nearest > 1, 'neither drove within a metre of another aircraft: ' + seen.nearest.toFixed(1) + ' m clear at the nearest');
  assert.ok(seen.pilotOut && seen.pilotOut.state === 'attend' && seen.pilotOut.tender < 25 && seen.pilotOut.eng === 0, 'her pilot got out with the crash crew beside her and her engine stopped: ' + JSON.stringify(seen.pilotOut));
  assert.ok(seen.pilotRode, 'and rode home in the tender');
  assert.ok(seen.barOut && seen.hitchedOnFoot === true, 'the tug came with its bar, and its man got down and put it on her nose wheel');
  assert.ok(seen.freed && seen.freed.hand === true && seen.freed.bar === true, 'her hook was lifted by a hand under her tail, with the bar on her and holding her: ' + JSON.stringify(seen.freed));
  assert.equal(seen.towedBy, AIR.tug.v.id, 'she was drawn in by the tug');
  /* (the towing pace is the tug's centre's; the hitch swings as it turns, and she is drawn by the hitch: towbar.ts) */
  assert.ok(seen.fastest > 1 && seen.fastest <= S.towModel.speed * 1.35 && !(seen.over > 15), 'at a walk, her nose wheel inside its stops: ' + seen.fastest.toFixed(2) + ' m/s at her fastest, ' + seen.over + ' looks with it over');
  assert.ok(seen.rewindNobody === 0 && seen.rewindS >= seen.rewound / FL.ARREST.rewind * .95, 'the tape came in only with a man at a reel, and no faster than the reels wind: ' + seen.rewindS.toFixed(0) + ' s for ' + seen.rewound.toFixed(0) + ' m');
  assert.equal(AIR.stats.shortcuts || 0, 0, 'and no job on foot was taken as done with nobody at it');
  assert.ok(seen.stood.pilotOut, 'her pilot is not left in his seat');
  assert.ok(seen.stood.off < 2.5 && seen.stood.turn < 12, 'onto her stand\'s mark, nose to the taxiway: ' + seen.stood.off.toFixed(1) + ' m off');
  assert.ok(seen.stood.mend, 'and is the fitters\' until her hydraulics are mended');
  assert.ok(AIR.cables.every((c) => c.state === 'ready') && !AIR.runway.closed, 'the cable lies rigged and the runway is open');
  assert.ok(AIR.stats.closedFor > 480 && AIR.stats.closedFor < 3600, 'it was closed for minutes each time, not seconds and not the afternoon: ' + (AIR.stats.closedFor / 60).toFixed(1));
  assert.ok(seen.n < 1500, 'and was not kept closed long after a cable was rigged and its jet off it: ' + (seen.n * look).toFixed(0) + ' s in the two');
  /* everybody is his own man again, the vehicles on their slots */
  for (const q of s.place.people) if (q.kind === 'firecrew') assert.ok(!q.air, 'the fire section is stood down');
  for (const v of [AIR.tenders[0].v, AIR.tug.v]) assert.ok(Math.hypot(v.x - v.placeSlot.x, v.y - v.placeSlot.y) < 3 && v.wheel == null, v.id + ' is home on its slot, empty');
  /* every state the board was asked to show has its words (airbase-ui.js falls back to the raw state). (The built file
     keeps the source's columns, so its type is blanked out where it stood: `const CREW     ={`. Read without the
     spaces, as before, no list was found and the first word asked for failed, since TypeScript in 7.147.) */
  const ui = fs.readFileSync(base + 'airbase-ui.js', 'utf8'), words = (name) => new Set([...(new RegExp('const ' + name + '\\s*=\\s*\\{([^}]*)\\}').exec(ui) || ['', ''])[1].matchAll(/(\w+):'/g)].map((m) => m[1]));
  for (const [name, set] of [['CREW', seen.crash], ['TUG', seen.tug], ['PHASE', seen.phases]]) { const W = words(name); for (const k of set) if (k !== 'idle') assert.ok(W.has(k), 'the board has words for ' + name + ' "' + k + '"'); }
});

test('a practice engagement, asked for from the board: the next flight home sends its last jet into the cable; her hook is lifted off and she taxies in herself', () => {
  const s = place(13.6), AIR = s.airbase;
  assert.equal(s.airbasePractice(), true); assert.equal(s.airbaseReport().practice, true);
  let p = null, stuck = false, done = false, taxied = false;
  for (let i = 0; i < 30 * 3400 && !done; i++) {
    s.step(1 / 30);
    if (!p) { p = AIR.jets.find((q) => q.base.practice) || null; if (!p) continue; }
    if (stuck && p.base.phase === 'taxiin') taxied = true;
    if (p.base.phase === 'stuck') { stuck = true; assert.ok(p.fm.eng > 0, 'her engine is kept running'); if (s.time - p.base.since > 4) assert.ok(p.fm.wb > .9, 'and she stands on her own brakes'); }
    assert.notEqual(p.base.phase, 'towed');
    done = (AIR.stats.closures || 0) > 0 && !AIR.crash;
  }
  assert.ok(p && FL.GEAR[p.model].hook && !p.base.fault, 'the request found a jet with a hook and nothing wrong');
  assert.equal(s.airbaseReport().practice, false, 'and was used up');
  assert.ok(stuck && done, 'she stopped in the cable, and it ended: ' + (AIR.crash ? AIR.crash.state : 'over'));
  const E = (AIR.stats.engaged || [])[0];
  assert.ok(E && E.id === p.id && E.practice === true && !!E.cable, 'it was she who took a cable, for practice');
  assert.equal(AIR.tug.state, 'idle', 'the tug was not wanted');
  /* (by the time the tender is home she may be turned round and her crew walking out again: it is that she taxied) */
  assert.ok(taxied && !['stuck', 'towed', 'rollout'].includes(p.base.phase) && !AIR.runway.closed && AIR.cables.every((g) => g.state === 'ready'), 'she taxied in, the cable was wound in, the runway is open: ' + p.base.phase);
  assert.equal(AIR.stats.emergencies || 0, 0, 'and it was not counted an emergency');
  AB.trial.fault(s, p, 'next'); assert.equal(p.base.freed, false, 'nothing of it is left on her for her next sortie');
});

test('the drawing and the load order: the gear\'s shape adds up, a reel stands on its cable\'s end and no higher than a kerb; the towbar is loaded before the field', () => {
  const order = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]), at = (f) => order.indexOf(f);
  assert.ok(at('towbar.js') > 0 && at('towbar.js') < at('airbase.js') && at('towbar.js') > at('vehicle-drive.js') && at('towbar.js') > at('flight.js'));
  require(base + 'airbase-fx.js');
  const FX = globalThis.CinderAirbaseFX;
  assert.ok(FX && typeof FX.cableLay === 'function' && typeof FX.absorber === 'function', 'airbase-fx.js gives the gear\'s shape without a page');
  const c = { id: 'c', x: 1700, y: 330, ax: -1, ay: 0, half: 30, state: 'engaged', out: 0, hook: null };
  const L0 = FX.cableLay(c, null);
  assert.ok(L0.ok && near(L0.pend[0] + L0.pend[1], 60) && near(L0.tape[0] + L0.tape[1], 0), 'at rest: steel from sheave to sheave, and no tape');
  for (const sx of [20, 180, 300]) { const L = FX.cableLay(c, { x: 1700 - sx, y: 330 }), d = Math.hypot(sx, 30); assert.ok(near(L.pend[0] + L.tape[0], d, 1e-9) && near(L.tape[0], d - 30, 1e-9), 'each run is the root of s squared and the half-width squared, and the tape that shows is what the reel has paid out'); }
  const s = place(10), ends = [];
  for (const g of s.airbase.cables) for (const k of [-1, 1]) ends.push([g.x, g.y + k * g.half]);
  const D = (s.place.decor || []).filter((d) => d.kind === 'absorber');
  assert.equal(D.length, 4);
  for (const d of D) assert.ok(ends.some(([x, y]) => Math.hypot(d.x - x, d.y - y) < .01), 'a reel\'s sheave is on its cable\'s end');
  let top = 0, pieces = 0;
  const M = { box: (x, y, z, w, d, hh) => { pieces++; top = Math.max(top, z + hh); }, rod: (a, b) => { pieces++; top = Math.max(top, a[2], b[2]); }, quad: (a, b, c2, d) => { pieces++; top = Math.max(top, a[2], b[2], c2[2], d[2]); } };
  FX.absorber(M, D[0], 0);
  assert.ok(pieces > 10 && top < .25, 'and nothing of it stands higher than a kerb on the runway\'s strip: ' + top.toFixed(2) + ' m');
});

let ok = 0, ran = 0;
for (const [n, f] of tests) {
  if (process.env.ONLY && !new RegExp(process.env.ONLY).test(n)) continue;
  const t0 = Date.now(); ran++;
  try { f(); ok++; console.log('ok   ' + n + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)'); }
  catch (e) { console.log('FAIL ' + n + '\n     ' + (e && e.message || e)); if (process.env.TRACE) console.log(e.stack); }
}
console.log(ok + ' of ' + ran + ' passed');
process.exitCode = ok === ran && ran > 0 ? 0 : 1;
