/* Stars (7.326): the sky over a battle, and what it does to the equipment under it. Shapes and directions: the Pole
   Star stands at the place's latitude; the eclipses fall on their days; meteors are the world's own (more on a shower's
   night and before dawn, the same one for two watchers); the radio's noise takes the Galaxy overhead and the Sun's
   bursts; an eclipse takes its share of the Sun from the layers; sporadic E carries the low VHF far on a summer
   afternoon and not at night; a storm swings a compass, fades a satellite's signal the same for every receiver under
   it, and far enough north puts the grid out beyond the map; the lamps' glow stands toward a town, takes stars from a
   lit one, more under snow, and a dark district or a storm gives them back.
   node tests/test-stars-7326.cjs */
'use strict';
const path = require('node:path'), fs = require('node:fs'), assert = require('node:assert/strict');
const GAME = process.env.TREE || path.join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const quiet = console.log; console.log = () => {};
const SPECS = {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) {
  if (f === 'portraits.js') break;
  require(path.join(GAME, f));
  /* (the engine's systems as they register, to run one on a stand-in below) */
  if (f === 'engine.js') { const E = globalThis.CinderEngine, sys = E.system; E.system = (s) => { SPECS[s.name] = s; return sys(s); }; }
}
console.log = quiet;
const tests = []; const test = (n, f) => tests.push([n, f]);
const say = (...a) => console.log('     ' + a.join(' '));
const ST = CinderStars, ME = CinderMeteors, I = CinderIono, R = CinderRadio, MAG = CinderMagnetic, T = CinderAtlasTime, DEG = Math.PI / 180;
const VIR = { lat: 50.5, lon: 24 }, PERSEIDS = T.t(2027, 8, 13, 0, 0), SOLAR = 32427420841, LUNAR = 32472118320, STORM = 32493564000;
const f1 = (x) => (+x).toFixed(1), f2 = (x) => (+x).toFixed(2);

test('the stars stand where the place and the hour put them: the Pole Star at the latitude, in the north', () => {
  assert.ok(ST.count > 40000, 'the catalogue: ' + ST.count);
  const a = ST.polaris(VIR.lat, VIR.lon, PERSEIDS), b = ST.polaris(30, -100, PERSEIDS + 40000);
  say('Polaris at 50.5 N:', f2(a.el), 'up, bearing', f2(((a.az + 180) % 360) - 180), '| at 30 N:', f2(b.el));
  assert.ok(Math.abs(a.el - 50.5) < 1 && Math.abs(b.el - 30) < 1, 'its height is the latitude to its 0.7 degrees');
  assert.ok(Math.abs(((a.az + 180) % 360) - 180) < 2, 'and it is north');
});

test('the eclipses fall on their days: the Sun whole behind the Moon on 2 August 2027, the Moon in the Earth\'s shadow', () => {
  const e = ST.eclipse(35.5, -0.5, SOLAR), before = ST.eclipse(35.5, -0.5, SOLAR - 1200), m = ST.moonAt(45, 60, LUNAR);
  say('the Sun:', e.kind, 'cover', f2(e.cover), '| twenty minutes before', f2(before.cover), '| left two days on', ST.sunShare(35.5, -0.5, SOLAR + 2 * 86400), '| the eclipsed Moon keeps', m.lit.toExponential(1), 'of its sunlight,', m.shade.toExponential(1), 'with the air\'s');
  assert.equal(e.kind, 'total'); assert.ok(e.cover > 0.999);
  assert.ok(before.cover > 0.3 && before.cover < 0.95, 'partial on the way in');
  assert.equal(ST.sunShare(35.5, -0.5, SOLAR), 0); assert.equal(ST.sunShare(35.5, -0.5, SOLAR + 2 * 86400), 1);
  assert.ok(m.lit < 0.01 && m.shade > m.lit, 'the Moon whole in the shadow, lit only round the Earth\'s edge');
  /* and the battle's own reading of its light follows (airmen.ts light: the lamps', the towers' and the eye's reading) */
  const lit = (la, lo, t) => CinderAirMen.light({ sky: { lat: la, lon: lo, t0: t, cloud: 0 }, t: 0 }).lux;
  const full = lit(50.5, 24, 32459169600), dark = lit(50.5, 24, 32458572000), inShadow = lit(45, 60, LUNAR), clear = lit(45, 60, LUNAR - 3 * 3600), tot = lit(35.5, -0.5, SOLAR), day = lit(35.5, -0.5, SOLAR - 2 * 3600);
  say('the light on the ground, lux: a nearly full moon', full.toFixed(4), 'against a moonless night', dark.toFixed(5), '| the full moon', clear.toFixed(3), 'and in the Earth\'s shadow', inShadow.toFixed(5), '| the morning', Math.round(day), 'and at totality', tot.toFixed(1));
  assert.ok(full > 10 * dark, 'a moon lights the ground');
  assert.ok(inShadow < clear / 20, 'the Earth\'s shadow takes the full moon\'s light');
  assert.ok(tot < day / 1000, 'and the Moon the Sun\'s');
});

test('meteors are the world\'s own: a shower\'s night, dawn over evening, one meteor for two watchers, a trail\'s echo', () => {
  const per = ME.rate(VIR.lat, VIR.lon, PERSEIDS), oct = T.t(2027, 10, 1, 0, 0), dawn = ME.rate(VIR.lat, VIR.lon, oct + 3 * 3600).all, eve = ME.rate(VIR.lat, VIR.lon, oct + 17 * 3600).all;
  const top = per.list.slice().sort((a, b) => b.hr - a.hr)[0];
  say('the Perseids\' night', f1(per.all), 'an hour (' + top.name + ' ' + f1(top.hr) + ') | an October dawn', f1(dawn), 'against its evening', f1(eve));
  assert.ok(per.all > 40 && top.name === 'Perseids', 'the shower on its night');
  assert.ok(dawn > 2 * eve, 'the Earth\'s leading side meets more');
  const nx = ME.next(VIR.lat, VIR.lon, PERSEIDS, 0, 3600);
  assert.ok(nx && nx.m, 'a bright one within the hour');
  const there = ME.near(VIR.lat + 0.4, VIR.lon + 0.3, nx.t, 0).some((m) => m.id === nx.m.id), again = ME.next(VIR.lat, VIR.lon, PERSEIDS, 0, 3600);
  assert.ok(there, 'a watcher 50 km off has the same meteor'); assert.equal(again.m.id, nx.m.id);
  const thin = ME.echo(1e14, 50, 460, 460, 76 * DEG, 95, 0), thick = ME.echo(1e16, 50, 460, 460, 76 * DEG, 95, 0), high = ME.echo(1e14, 144, 460, 460, 76 * DEG, 95, 0);
  say('a trail of 1e14 electrons a metre at 50 MHz:', f1(10 * Math.log10(thin.gain)), 'dB, gone by e in', f2(thin.tau), 's | 1e16:', f1(10 * Math.log10(thick.gain)), 'dB held', f1(thick.last), 's | at 144 MHz', f1(10 * Math.log10(high.gain)), 'dB');
  assert.ok(!thin.over && thick.over && thick.gain > thin.gain && thick.last > 1, 'a thick trail mirrors, and for longer');
  assert.ok(high.gain < thin.gain && high.tau < thin.tau, 'weaker and shorter up the band');
});

test('the radio\'s noise takes the sky: the Galaxy overhead by the sidereal day, the Sun\'s burst on the sunlit side', () => {
  let lo = 9, hi = -9;
  for (let t = PERSEIDS; t < PERSEIDS + 86164; t += 1800) { const g = ST.radioSky(VIR.lat, VIR.lon, t).dB; if (g < lo) lo = g; if (g > hi) hi = g; }
  assert.ok(hi - lo > 1 && hi - lo < 6, 'the Galaxy rises and falls: ' + f2(lo) + ' to ' + f2(hi));
  /* the greatest burst at 50 MHz in forty days of this Sun */
  let top = 0, at = 0;
  for (let t = T.t(2027, 8, 1, 0, 0), e = t + 40 * 86400; t < e; t += 60) { const s = I.sunRadio(50, t).burst; if (s > top) { top = s; at = t; } }
  const q = I.sunRadio(50, at - 6 * 3600);
  assert.ok(top > 1000 && I.sunRadio(50, at).quiet < 3, 'a flare\'s burst stands far over the quiet Sun: ' + Math.round(top) + ' sfu');
  /* a set under a high Sun at that minute, and one on the night side */
  const lonNoon = ((12 - ((at % 86400) / 3600)) * 15 + 540) % 360 - 180;
  const noise = (lon, sky) => { R.model.skyNoise = sky; const a = { lat: 30, lon, set: 'kestrel', noise: 'quiet' }, L = R.link(a, { ...a, lat: 30.02 }, { t: at, f: 45, cache: false }); R.model.skyNoise = true; return L.noise; };
  const day = noise(lonNoon, true), day0 = noise(lonNoon, false), night = noise(lonNoon + 180, true), night0 = noise(lonNoon + 180, false);
  say('the Galaxy over Vir', f2(lo), 'to', f2(hi), 'dB | a burst of', Math.round(top), 'sfu (quiet', f2(q.quiet) + '): a Kestrel\'s noise', f1(day), 'dBm under the Sun against', f1(day0), '; on the night side', f1(night), 'against', f1(night0));
  assert.ok(day > day0 + 3, 'the burst is in the noise where the Sun is up');
  assert.ok(Math.abs(night - night0) < 2, 'and not where it is down');
});

test('an eclipse takes its share of the Sun from the layers, and sporadic E carries the low VHF far by day', () => {
  const p = I.at(35.5, -0.5, SOLAR), keep = ST.sunShare;
  ST.sunShare = () => 1; const p0 = I.at(35.5, -0.5, SOLAR); ST.sunShare = keep;
  say('totality: foE', f2(p.foE), 'for', f2(p0.foE), 'MHz | the D layer\'s absorption', f2(p.absI), 'for', f2(p0.absI), '| foF2', f2(p.foF2), 'for', f2(p0.foF2));
  assert.ok(p.sunLeft < 0.05 && p0.sunLeft === 1, 'the layers have the light of three minutes ago: ' + p.sunLeft);
  assert.ok(p.foE < 0.7 * p0.foE && p.foE > 0.4 * p0.foE, 'the E layer by the quarter power of the light left');
  assert.ok(p.absI < 0.4 * p0.absI, 'the D layer lets the low bands through');
  assert.ok(p.foF2 < p0.foF2 && p.foF2 > 0.6 * p0.foF2, 'the F2 layer follows, less');
  /* the best sporadic E of a July fortnight over 48 N 16 E, and a 1500 km path under it */
  let best = 0, bt = 0;
  for (let t = T.t(2027, 7, 5, 0, 0), e = t + 14 * 86400; t < e; t += 900) { const m = I.mufEs(I.at(48, 16, t), 1500); if (m > best) { best = m; bt = t; } }
  const dl = 750 / (111.19 * Math.cos(48 * DEG)), a = { lat: 48, lon: 16 - dl, set: 'harrier' }, b = { lat: 48, lon: 16 + dl, set: 'harrier' };
  const L = R.link(a, b, { t: bt, f: 45, cache: false }), Ln = R.link(a, b, { t: bt + 12 * 3600, f: 45, cache: false });
  const es = L.paths.find((q) => q.kind === 'sky' && q.layer === 'Es'), esN = Ln.paths.find((q) => q.kind === 'sky');
  say('sporadic E\'s best MUF over 1500 km:', f1(best), 'MHz at', T.label(bt), '| 45 MHz:', es ? f1(es.signal) + ' dBm, readable ' + L.readable : 'no path', '| twelve hours on', esN ? f1(esN.signal) : 'no sky path');
  assert.ok(best > 45, 'a July fortnight has an opening past 45 MHz');
  assert.ok(es && es.signal > -115 && L.readable >= 3, 'the far set is heard by the patch');
  assert.ok(!esN || esN.signal < es.signal - 40, 'and not when the patch is gone');
});

test('a magnetic storm: the compass swings, the satellite fades for every receiver alike, the grid goes far north', () => {
  const yr = ST.yearOf(STORM), swing = (la, t0) => {
    const f = MAG.at(la, 24, 0, yr), o = {}; let lo = 9, hi = -9;
    for (let s = 0; s <= 3600; s += 10) { const d = MAG.storm(la, 24, t0 + s, o, f.D), D = Math.atan2(f.Y + d.de, f.X + d.dn) - f.D; if (D < lo) lo = D; if (D > hi) hi = D; }
    return (hi - lo) / DEG;
  };
  const eMax = (la) => { let m = 0; for (let t = STORM - 7200; t <= STORM + 7200; t += 30) m = Math.max(m, MAG.geoE(la, 24, t).e); return m; };
  const s60 = swing(60, STORM - 1800), sV = swing(50.5, STORM - 1800), sQ = swing(50.5, PERSEIDS), e60 = eMax(60), eV = eMax(50.5);
  say('Kp', f1(I.space(STORM).kp) + ': a compass swings', f2(s60), 'degrees at 60 N,', f2(sV), 'at Vir,', f2(sQ), 'on a quiet night | the ground\'s field', f2(e60), 'V/km at 60 N,', f2(eV), 'at Vir');
  assert.ok(s60 > 1.5 && sV > 0.5 && sV < s60 && sQ < 0.5, 'by degrees under the oval, tenths away from it');
  assert.ok(e60 >= 1.5 && eV < e60, 'the long lines\' field is the north\'s');
  /* the grid's system on a stand-in battle (a test bed: only what the system reads) */
  const spec = SPECS['grid.storm']; assert.ok(spec && CinderEngine.order().includes('grid.storm'), 'the grid\'s system hangs on the engine');
  const dark = (la, t0) => {
    const sim = { power: { feeds: [1], feedDead: false, events: [], dirty: false }, atlas: { where: { lat: la, lon: 24 }, when: { t: t0 } }, time: 0, map: { w: 1000, h: 1000 }, log() {} };
    let n = 0; for (sim.time = 0; sim.time <= 6 * 3600; sim.time += 10) { spec.run(sim, 10); if (sim.power.feedDead) n++; }
    return n;
  };
  const d60 = dark(60, STORM - 3 * 3600), dV = dark(50.5, STORM - 3 * 3600), dQ = dark(60, PERSEIDS);
  assert.ok(d60 > 0 && dV === 0 && dQ === 0, 'the feed goes at 60 N in the storm, not at Vir, not on a quiet night: ' + [d60, dV, dQ]);
  /* an equatorial evening's plume: found over ten evenings at the crest near 100 E */
  let pk = 0, pt = 0;
  for (let d = 0; d < 10; d++) for (let s = 11 * 3600; s < 20 * 3600; s += 300) { const t = T.t(2027, 3, 15, 0, 0) + d * 86400 + s, c = I.scint(24.5, 100, t, Math.PI / 2, 0, 3); if (c.s4 > pk) { pk = c.s4; pt = t; } }
  let deep = 0; for (let s = 0; s < 120; s++) deep = Math.min(deep, I.scint(24.5, 100, pt + s, Math.PI / 2, 0, 3).fade);
  const here = I.scint(24.5, 100, pt + 5, Math.PI / 2, 0, 3).fade, east = I.scint(24.5, 100 + 1 / (111.2 * Math.cos(24.5 * DEG)), pt + 15, Math.PI / 2, 0, 3).fade;
  say('a plume at the crest: S4', f2(pk) + ', the deepest fade in two minutes', f1(deep), 'dB; the same fade a kilometre east ten seconds on:', f2(here), f2(east), '| over Vir on a quiet night S4', I.scint(50.5, 24, PERSEIDS, Math.PI / 2, 0, 3).s4);
  assert.ok(pk > 0.3 && deep < -6, 'the plume fades the signal deep');
  assert.ok(Math.abs(here - east) < 0.05, 'the pattern is the world\'s, drifting east');
  assert.equal(I.scint(50.5, 24, PERSEIDS, Math.PI / 2, 0, 3).s4, 0);
  assert.ok(I.scint(58, 24, STORM, Math.PI / 2, 0, 3).sigPhi > 0.3, 'and the oval wanders its phase');
});

test('the lamps\' glow: a town\'s dome stands on its bearing, a lit town loses stars, snow sends more up, a dark district and a storm give them back', () => {
  const S = CinderSim.Simulation, SG = CinderSkyGlow, AM = CinderAirMen, AUG = 32427725400, POR = [51.975, 24.425];
  const battle = (extra) => {
    S.settings = { aiProfile: 'tactical', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', environment: 'summer', biome: 'summer', squads: 2, mapSize: 900,
      armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, ...extra };
    const s = new S(7); s.step(1 / 20); return s;
  };
  const at = (s, lat, lon, t) => { s.atlas = { where: { lat, lon, elev: 200 }, when: { t } }; s._skyLight = null; return SG.map(s, { x: s.map.w / 2, y: s.map.h / 2, z: (s.heightAt(s.map.w / 2, s.map.h / 2) || 0) + 1.7 }); };
  /* the faintest star overhead by the eye's own law, against the battle's own reading of its light and through its air */
  const limit = (s, M) => { const BL = AM.battleLight(s), B = Math.max(0, BL.lux - (BL.glow || 0)) / Math.PI; return ST.skyAt({ lat: POR[0], lon: POR[1], h: 200 }, AUG, { mag: -9, B, air: SG.airOf(s).A, glow: (el, az) => SG.lumAt(M, el, az) }).limit; };
  /* a town from a map with no lamp of its own, six kilometres off on a clear moonless night */
  const none = battle({ power: 0 }), far = at(none, 51.92, 24.40, AUG), tw = far.towns[0];
  const toward = SG.lumAt(far, 10, tw.az), away = SG.lumAt(far, 10, tw.az + 180), high = SG.lumAt(far, 60, tw.az);
  say(tw.name, f1(tw.km), 'km off on', Math.round(tw.az) + ': ten degrees up toward it', toward.toExponential(2), 'cd/m2, away from it', away.toExponential(2) + ', sixty up', high.toExponential(2), '(a dark sky is 2.2e-4)');
  assert.equal(tw.name, 'Porechensk');
  assert.ok(toward > 3 * away && toward > 3 * high, 'the dome stands toward the town and falls with height');
  /* in the town: its network whole, its network down, and whole under snow */
  const lit = battle({ power: 2, grid: 'intact' }), down = battle({ power: 2, grid: 'down' }), snow = battle({ power: 2, grid: 'intact', biome: 'winter' });
  const mL = at(lit, POR[0], POR[1], AUG), mD = at(down, POR[0], POR[1], AUG), mS = at(snow, POR[0], POR[1], AUG);
  const a = limit(lit, mL), b = limit(down, mD), c = limit(snow, mS), BL = AM.battleLight(lit);
  say('in the town, the faintest star overhead: its lamps lit', f2(a) + ', its network down', f2(b) + ', lit under snow', f2(c), '| the glow overhead', mL.zenL.toExponential(2), mD.zenL.toExponential(2), mS.zenL.toExponential(2), 'cd/m2 | on the ground', BL.glow.toExponential(2), 'of the battle\'s', BL.lux.toExponential(2), 'lux');
  assert.ok(mL.zenL > 5 * mD.zenL && b - a > 0.3, 'a dark district gives the stars back');
  assert.ok(mS.zenL > 3 * mL.zenL && a - c > 0.5, 'snow sends more of the lamps\' light up');
  assert.ok(BL.glow > 0 && BL.lux > BL.glow, 'the battle\'s own reading of its light carries the glow');
  /* the figures a town is given are the battle's own streets': still so */
  const m = SG.streets(lit), G = SG.model;
  say('the battle\'s own street: ' + Math.round(m.lampsKm2), 'street lamps a square kilometre (a town is given', G.lamps[1] + '),', f1(m.F * 100) + '% of its light up directly (' + f1(G.F * 100) + '),', 'the rest', f1(m.rest * 100) + '% of its street lamps\' (' + f1(G.rest * 100) + ')');
  assert.ok(m.lampsKm2 > G.lamps[1] / 2 && m.lampsKm2 < G.lamps[1] * 2 && m.F > G.F / 3 && m.F < G.F * 3, 'a town\'s lamps are the battle\'s');
  /* the great storm: half an hour after the field passes the mark the north is dark, the south is not */
  const who = (t) => { none.atlas = { where: { lat: 52.8, lon: 24.3, elev: 200 }, when: { t } }; const o = {}; for (const w of SG.sources(none).towns) o[w.name] = w.out; return o; };
  const before = who(STORM - 3600), after = who(STORM + 1800);
  say('the storm, from 52.8 N: Starograd', before.Starograd ? 'out' : 'lit', 'an hour before,', after.Starograd ? 'out' : 'lit', 'half an hour after; Porechensk', after.Porechensk ? 'out' : 'lit');
  assert.ok(before.Starograd === false && after.Starograd === true && after.Porechensk === false, 'the storm darkens the northern towns and not the southern');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { failed++; console.log('FAIL ' + n + '\n  ' + (e && e.stack || e)); } }
console.log(failed ? failed + ' FAILED' : 'all ' + tests.length + ' passed');
process.exitCode = failed ? 1 : 0;
