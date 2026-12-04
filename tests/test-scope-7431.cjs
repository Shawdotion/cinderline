/* On the scope 7.43.1: the field's radar (src/radar.ts) and the tower's screens that read it (src/tower-cab.ts).

   Shape and direction, not golden numbers.

   THE SET: the range at which a set sees an echo half the time grows as the echo's fourth root (the radar equation);
   a low jet behind a ridge is masked and one higher over it is seen; a jet crossing square to the beam over land falls
   into the moving-target filter's notch and is lost, and the same jet closing is seen.
   THE AIR: a battle placed on a humid summer day bends the beam by its own air (k from the sky's refractivity, not 4/3),
   and a battle with no place keeps the standard 4/3 earth exactly.
   THE RAIN: a jet in the rain of a placed wet day is hidden more from the X-band precision approach radar than from the
   S-band surveillance radar (the rain's echo and the path's loss both grow steeply with frequency).
   BIRDS AND THE GROUND: a battle's own flocks make plots on a set placed some kilometres off (a marked test bed: a real
   battle, a set placed in it), and the sensitivity time control takes the field's ground movers down near the set.
   EMERGENCIES: a field jet coming home with no brakes (the field's own emergency) squawks 7700, its plots and track carry it, the tower is given it, and the
   tower's radar screen draws EMERG on its tag and the strip SQ 7700 (the screens drawn on a recording canvas). */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
const base = GAME + '/';
for (const [, f] of fs.readFileSync(base + 'index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(base + f); }
require(base + 'portraits.js');
/* (atlas-place.js loads after portraits.js in the page: taken for its record() alone, the battle's setup as the proofs have it) */
{ const P0 = CinderSim.Simulation.prototype, su = P0.setup; require(base + 'atlas-place.js'); P0.setup = su; }
const S = CinderSim.Simulation, RD = CinderRadar, RM = S.radarModel, AF = S.airframeModel, AT = CinderAtlasTime, SKY = CinderSky, C = globalThis.CinderCampaign;
if (C && C.exerciseModel) C.exerciseModel.simulate = false;
if (C && C.wingModel) C.wingModel.simulate = false;
const DEG = Math.PI / 180, FIELD = [52.7962, 27.2737];
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const say = (...a) => console.log('     ' + a.join(' '));
const f2 = (x) => x.toFixed(2);
const skirmish = (seed, extra) => { S.settings = Object.assign({ aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: ['coalition', 'federation'], environment: 'woodland', mode: 'skirmish', mapSize: 400, squads: 2, fireSupport: 'none' }, extra || {}); const s = new S(seed); s.setAutoplay(true); for (let i = 0; i < 3; i++) s.step(1 / 30); return s; };
const placedAt = (t) => ({ atlas: S.atlasPlace.record({ lat: FIELD[0], lon: FIELD[1], elev: SKY.site(FIELD[0], FIELD[1]).elev, land: 'vir' }, t, null, 'test') });
let serial = 0;
const iso = (sg) => ({ nose: sg, beam: sg, tail: sg, below: sg, above: sg });
const tgt = (x, y, z, hd, sp, E) => ({ id: 'bed:' + (++serial), kind: 'jet', x, y, z, yaw: hd, pitch: 0, roll: 0, v: [Math.cos(hd) * sp, Math.sin(hd) * sp, 0], echo: E, hub: 0, squawk: null, em: false });
/* a copy of a set for looks by hand, with a zero-channel map of its own (the real set's is not touched) */
const bedOf = (q) => Object.assign(Object.create(Object.getPrototypeOf(q)), q, { zmap: new Map(), id: q.id + 'Bed', log: { looks: 0, det: 0, plots: 0, ssr: 0, fa: 0, tracks: 0, dropped: 0, lost: {} } });

/* ---- the set: a marked test bed (the sets off a small skirmish's map, west of it, over the datum) ---- */
test('the set: range grows as the echo\'s fourth root; a low jet behind a ridge is masked; a jet square to the beam over land is lost in the notch', () => {
  const s = skirmish(1), X0 = -40000, Y0 = 120;
  s.groundKindAt = () => 'loam';
  for (const k of ['asr', 'par']) {
    const K = { ...RD.KINDS[k], range: 1e7 }; delete K._d;
    RD.KINDS[k + 'Bed'] = K;
    const set = s.radarPlace(k + 'Bed', X0, Y0, { id: k + 'Bed', axis: 270 * DEG });
    /* targets held 2.5 deg up (the flat of each fan, the same gain at every range), closing at 200 m/s */
    const at = (D) => [X0 - D, Y0, set.z + D * Math.tan(2.5 * DEG) + D * D / (2 * RD.KE)];
    const r50 = (sg) => { let lo = 100, hi = 2e6; for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi), p = at(m), r = RD.look(s, s.radar, set, tgt(p[0], p[1], p[2], 0, 200, iso(sg)), s.time, []); if (r && r.pd >= .5) lo = m; else hi = m; } return lo; };
    const a = r50(1), b = r50(16), c = r50(81);
    say(k + ': R50 ' + (a / 1000).toFixed(1) + ' km on 1 m^2, ' + (b / 1000).toFixed(1) + ' on 16, ' + (c / 1000).toFixed(1) + ' on 81 (ratios ' + f2(b / a) + ', ' + f2(c / a) + '; the fourth roots 2 and 3)');
    assert.ok(Math.abs(b / a - 2) < .04 && Math.abs(c / a - 3) < .06, k + ': R50 grows as sigma^(1/4)');
    delete RD.KINDS[k + 'Bed'];
  }
  const asr = s.radarPlace('asr', X0, Y0, { id: 'asrBed' }), E = AF.echo.viper;
  /* a ridge 60 m high and 400 m wide 5 km west of the set, across the line (forced on the bed) */
  const H0 = s.heightAt;
  s.heightAt = (x) => { const d = x - (X0 - 5000); return 60 * Math.exp(-(d * d) / (2 * 200 * 200)); };
  const low = RD.look(s, s.radar, asr, tgt(X0 - 8000, Y0, 30, 0, 200, E), s.time, []), high = RD.look(s, s.radar, asr, tgt(X0 - 8000, Y0, 300, 0, 200, E), s.time, []);
  say('behind the ridge 8 km out: at 30 m ' + (low.cause || 'seen') + ' (Pd ' + f2(low.pd) + '), at 300 m ' + (high.cause || 'seen') + ' (Pd ' + f2(high.pd) + ')');
  assert.equal(low.cause, 'masking', 'the low jet is behind the ridge'); assert.equal(low.pd, 0);
  assert.ok(high.pd > .9, 'the high one is seen over it');
  s.heightAt = H0;
  /* 15 km out at 300 m over farmland: closing, then square across the line (radial speed nil) */
  asr.zmap.clear(); const close = RD.look(s, s.radar, asr, tgt(X0 - 15000, Y0, 300, 0, 200, E), s.time, []);
  asr.zmap.clear(); const cross = RD.look(s, s.radar, asr, tgt(X0 - 15000, Y0, 300, 90 * DEG, 200, E), s.time, []);
  say('15 km out over farmland: closing Pd ' + f2(close.pd) + '; crossing square (vr ' + cross.vr.toFixed(1) + ' m/s' + (cross.inNotch ? ', the zero channel' : '') + ') Pd ' + f2(cross.pd) + ', the ground there ' + (10 * Math.log10(cross.cnr)).toFixed(1) + ' dB');
  assert.ok(close.pd > .9 && cross.inNotch && cross.pd < .05, 'closing seen, crossing lost in the notch');
});

/* ---- the air ---- */
test('the air: a placed humid summer day bends the beam by its own k; an unplaced battle keeps 4/3 exactly', () => {
  const p = skirmish(7, placedAt(AT.t(2028, 8, 15, 11, 0, 0)));
  assert.ok(p.atlas, 'the battle is placed');
  const a = p.radarPlace('asr', p.map.w / 2, p.map.h / 2, { id: 'asr' }); RD.airOf(p, a, p.time);
  const u = skirmish(7), b = u.radarPlace('asr', 200, 200, { id: 'asr' }); RD.airOf(u, b, u.time);
  say('placed (the field, 15 Aug 2028, 13:00): k ' + a.ref.k.toFixed(3) + ' (dN/dh ' + a.ref.dNdh.toFixed(1) + ' N/km); unplaced: k ' + b.ref.k.toFixed(4) + ', kE ' + b.ref.kE + ' m (radar.ts KE ' + RD.KE + ')');
  assert.ok(Math.abs(a.ref.k - 4 / 3) > .02, 'the placed day\'s k is its own');
  assert.equal(b.ref.k, 4 / 3); assert.equal(b.ref.kE, RD.KE);
});

/* ---- the rain ---- */
test('the rain: a jet in a placed wet day\'s rain is hidden more at X band (the PAR) than at S band (the ASR)', () => {
  const s = skirmish(7, placedAt(AT.t(2028, 6, 17, 15, 0, 0)));
  const asr = s.radarPlace('asr', s.map.w / 2, s.map.h / 2, { id: 'asr' }), par = s.radarPlace('par', s.map.w / 2 + 50, s.map.h / 2, { id: 'par' });
  RD.airOf(s, asr, s.time); RD.airOf(s, par, s.time);
  const G = RD.rainOf(s, s.radar, s.time);
  assert.ok(G && G.any, 'the day has rain on the radar');
  let best = -1, cx = 0, cy = 0;
  for (let j = 0; j < G.n; j++) for (let i = 0; i < G.n; i++) { const x = G.x0 + (i + .5) * G.dx, y = G.y0 + (j + .5) * G.dx, d = Math.hypot(x - asr.x, y - asr.y); if (d < 5e3 || d > 25e3) continue; if (G.rate[j * G.n + i] > best) { best = G.rate[j * G.n + i]; cx = x; cy = y; } }
  assert.ok(best > 1, 'a raining cell within 25 km');
  const toward = Math.atan2(asr.y - cy, asr.x - cx), z = s.heightAt(cx, cy) + 1500, row = {};
  for (const set0 of [asr, par]) {
    const set = bedOf(set0); if (set.kind === 'par') set.axis = Math.atan2(cx - set.x, -(cy - set.y));
    RM.weather.on = false; set.zmap = new Map(); const clear = RD.look(s, s.radar, set, tgt(cx, cy, z, toward, 150, AF.echo.viper), s.time, []);
    RM.weather.on = true; set.zmap = new Map(); const wet = RD.look(s, s.radar, set, tgt(cx, cy, z, toward, 150, AF.echo.viper), s.time, []);
    row[set0.id] = { drop: 10 * Math.log10(clear.sinr / wet.sinr), att: wet.att || 0, pd0: clear.pd, pd: wet.pd };
    say(set0.id + ' (' + (set.K.f / 1e9).toFixed(1) + ' GHz): an F-16 closing at 1.5 km in ' + best.toFixed(1) + ' mm/h ' + (Math.hypot(cx - set.x, cy - set.y) / 1000).toFixed(1) + ' km out: SINR down ' + row[set0.id].drop.toFixed(1) + ' dB (the path ' + f2(row[set0.id].att) + ' dB two-way); Pd ' + f2(clear.pd) + ' clear, ' + f2(wet.pd) + ' in the rain');
  }
  RM.weather.on = true;
  assert.ok(row.par.att > 5 * row.asr.att && row.par.drop > row.asr.drop + 6, 'the rain costs X band far more than S band');
  assert.ok(row.par.pd0 - row.par.pd > row.asr.pd0 - row.asr.pd, 'and hides the jet from it more');
});

/* ---- birds and the ground ---- */
test('birds make plots on a set some kilometres off; the sensitivity time control takes the field\'s ground movers down', () => {
  /* the battle's flocks go up at the first shots; MARKED TEST BED: the surveillance set placed 10 and 15 km west of it */
  const s = skirmish(3, { squads: 4, fireSupport: 'full' });
  const sets = [10000, 15000].map((d) => s.radarPlace('asr', -d, s.map.h / 2, { id: 'asr' + d }));
  let plots = 0; const last = {}, firm = new Set();
  for (let i = 0; i < 30 * 120; i++) {
    s.step(1 / 30); if (i % 15) continue;
    for (const set of sets) { for (const p of set.plots) if (p.t > (last[set.id] ?? -1) && p._of && p._of.startsWith('b:')) plots++; if (set.plots.length) last[set.id] = set.plots[set.plots.length - 1].t; for (const T of set.tracks) if (T.state === 'firm' && T._of && T._of.startsWith('b:')) firm.add(set.id + T.n); }
  }
  say('flocks ' + s.birds.map((f) => f.n + ' ' + f.kind).join(', ') + '; in two minutes the two sets made ' + plots + ' plots of birds and ' + firm.size + ' firm tracks on them');
  assert.ok(plots > 0, 'birds make plots');

  /* the field: its own surveillance set and what is moving on the ground near it, looked at with the control and without */
  const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour: 8 });
  const b = new S(4949); b.setAutoplay(true);
  for (let i = 0; i < 30 * 20; i++) b.step(1 / 30);
  const R = b.radar, asr = R.sets.find((x) => x.id === 'asr');
  const near = R.targets.filter((o) => (o.kind === 'vehicle' || o.kind === 'jet' && o.z - b.heightAt(o.x, o.y) < 6) && Math.hypot(o.x - asr.x, o.y - asr.y) < RD.derived(asr.K).stcR).map((o) => ({ ...o, v: [8 * (o.x - asr.x) / Math.hypot(o.x - asr.x, o.y - asr.y), 8 * (o.y - asr.y) / Math.hypot(o.x - asr.x, o.y - asr.y), 0] }));
  assert.ok(near.length >= 5, 'the field has vehicles and aircraft on the ground near its set');
  let pOn = 0, pOff = 0, law = 0, heard = 0;
  for (const o of near) {
    RM.near.stc = false; const off = RD.look(b, R, bedOf(asr), o, b.time, []);
    RM.near.stc = true; const on = RD.look(b, R, bedOf(asr), o, b.time, []);
    pOn += on.pd; pOff += off.pd;
    if (!(off.snr > 0)) continue;          // (a mover the line does not reach: nothing heard either way)
    heard++;
    const want = 40 * Math.log10(Math.max(1, off.R) / RD.derived(asr.K).stcR), got = 10 * Math.log10(on.snr / off.snr);
    if (Math.abs(got - want) < .5) law++;
  }
  RM.near.stc = true;
  say(near.length + ' ground movers (8 m/s from the set, at their own places and echoes) within ' + (RD.derived(asr.K).stcR / 1000).toFixed(1) + ' km: mean Pd ' + f2(pOff / near.length) + ' without the control, ' + f2(pOn / near.length) + ' with it; of the ' + heard + ' the line reaches, the gain held down by (R / R_stc)^4 for ' + law);
  assert.ok(pOn < pOff - .05 * near.length, 'the control takes them down');
  assert.ok(heard >= 3 && law >= heard - 1, 'by the fourth power of range');
});

/* ---- emergencies ---- */
test('a field jet in an emergency squawks 7700, and the tower\'s radar screen and strips show it', () => {
  const c = C.newCampaign({ seed: 11, strength: 64, vehicles: 3 }); S.settings = C.placeSettings(c, 'base', { hour: 8 });
  const b = new S(4949); b.setAutoplay(true);
  const asr = () => b.radar && b.radar.sets.find((x) => x.id === 'asr'), AIR = b.airbase;
  /* the field's own: at eight in the morning VIPER 1-2 comes home from the dawn sortie with no brakes and declares */
  let p = null, plot = null, t0 = null, held = null;
  for (let i = 0; i < 30 * 300 && !(p && plot && held); i++) {
    b.step(1 / 30);
    if (!p && AIR.crash && AIR.crash.kind !== 'practice') { p = AIR.crash.p; t0 = AIR.crash.declared; }
    if (p && !plot) plot = asr().plots.find((q) => q.sq === '7700' && q._of === 'a:' + p.id) || null;
    if (p && !held && asr().tracks.some((T) => T.state !== 'new' && T._of === 'a:' + p.id && T.sq === '7700')) held = b.time;
  }
  assert.ok(p && p.fm && !p.fm.gnd, 'the field declares an emergency for a jet in the air');
  while ((Math.floor(b.time * 2) & 1) !== 0) b.step(1 / 30);          // the tag's word is lit on the first half of each second
  const D = b.airbaseTowerData(), mine = D.radar.asr.tracks.find((T) => T.sq === '7700');
  say(p.callsign + ' (' + AIR.crash.kind + ', declared at ' + t0.toFixed(1) + ' s): transponder ' + JSON.stringify(RD.transponder(b, p)) + '; first plot with 7700 ' + (plot ? (plot.t - t0).toFixed(1) + ' s after' : 'never') + ', her track with it ' + (held == null ? 'never' : (held - t0).toFixed(1) + ' s after') + '; the screen\'s track ' + JSON.stringify(mine && { code: mine.code, sq: mine.sq, ssr: mine.ssr }));
  assert.equal(RD.transponder(b, p).sq, '7700');
  assert.ok(plot && plot.t - t0 < 2 * asr().K.period + 1, 'a plot carries 7700 within two turns of the aerial');
  assert.ok(held != null && mine && mine.code === p.callsign, 'her track carries 7700, and the tower\'s picture of the radar has it');
  assert.ok(D.tracks.find((t) => t.id === p.id).emergency && D.strips.some((s) => s.sq === '7700'), 'the tower\'s record and a strip have it');
  /* the screens drawn on a recording canvas: what is written on them */
  const rec = () => { const texts = []; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? (s) => ({ width: String(s).length * 12 }) : k === 'fillText' || k === 'strokeText' ? (s) => texts.push(String(s)) : k.startsWith && k.startsWith('create') ? () => ({ addColorStop() {} }) : () => {}, set: (o, k, v) => { o[k] = v; return true; } }); return { texts, getContext: () => g, width: 0, height: 0, style: {} }; };
  const el = () => ({ style: {}, appendChild() {}, getClientRects: () => [], classList: { add() {}, remove() {} } });
  globalThis.document = { createElement: (t) => t === 'canvas' ? rec() : el(), querySelector: () => null, getElementById: () => null, body: el() };
  globalThis.sim = b;
  require(base + 'tower-cab.js');
  const TC = globalThis.CinderTowerCab;
  assert.equal(TC.redraw(), 12, 'the twelve screens drawn');
  const said = (id) => TC.canvas(id).canvas.texts;
  const tag = said('radar').find((x) => x.includes(p.callsign)), app = said('approach').find((x) => x.includes(p.callsign)), strip = said('strips').find((x) => x.startsWith('SQ 7700'));
  say('the tower radar\'s tag "' + tag + '", the approach radar\'s "' + app + '", the strip "' + strip + '"');
  assert.ok(tag && /EMERG/.test(tag) || app && /EMERG/.test(app), 'the radar screen\'s tag says EMERG');
  assert.ok(strip && /EMERG/.test(strip), 'the strip says SQ 7700 EMERG');
  delete globalThis.document; delete globalThis.sim;
});

console.log(n + ' passed');
