/* Boats away: a landing's craft are boats of the battle, afloat on its sea by their own lines, pushed by their own screws
   and conned by their coxswains, where they were boxes slid along their lanes at a figure's speed.

   Shape and direction: that an assault boat's speed is what the world's resistance gives her power, about her rated
   speed laden and more light; that the reversed screw pushes less once she has way astern; that her coxswain brings her
   in onto the sand where her own bow takes the ground and her men go off over her ramp where her bow is; that, emptied,
   full astern brings her off again; that one lost on the way in goes down once; that with the model off the craft are as
   they were; and that the page's changed scripts compile. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const S = CinderSim.Simulation, SH = CinderShips, HU = S.hullModel, BM = S.boatsModel;
const KN = 1852 / 3600;
const run = (s, secs, until) => { for (let i = 0; i < Math.round(secs * 30) && !s.result; i++) { s.step(1 / 30); if (until && until()) return true; } return false; };
function landing(seed) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 6, mapSize: 240,
    armour: 'none', transport: 'none', fireSupport: 'mortars', mode: 'skirmish', scenario: 'landing', compactLayout: 'beach', fires: 'off', landingPrep: { recon: true } };
  const s = new S(seed); s.setAutoplay(true); return s;
}

test('An assault boat makes the speed the world\'s resistance gives her power: about her rating laden, more light', () => {
  const speed = (cargo) => { const h = SH.hull('lcvp', cargo); let lo = 0, hi = 12; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (SH.push(h, m, h.C.mcr) > SH.resist(h, m, null).R) lo = m; else hi = m; } return lo / KN; };
  const laden = speed(3.6), light = speed(0);
  assert.ok(laden > 8.5 && laden < 12, 'laden ' + laden.toFixed(1) + ' kn');
  assert.ok(light > laden + 0.5, 'light ' + light.toFixed(1) + ' kn, faster than laden');
});

test('The reversed screw pushes less once she has way astern, and its bollard pull braking her way ahead', () => {
  const h = SH.hull('lcvp', 0), P = h.C.mcr;
  const braking = -SH.push(h, 2, P, true), still = -SH.push(h, 0.05, P, true), astern = -SH.push(h, -6, P, true);
  assert.ok(Math.abs(braking - still) < 1, 'braking ' + braking.toFixed(0) + ' N, standing ' + still.toFixed(0) + ' N');
  assert.ok(astern < 0.7 * still, 'at 6 m/s astern ' + astern.toFixed(0) + ' N, under her bollard pull');
});

test('Her coxswain brings her onto the sand where her own bow takes the ground, and her men go off over the ramp at her bow', () => {
  const s = landing(46);
  run(s, 1);
  const c = s.landing.craft[0], v = c.hull;
  assert.ok(v && v.ship && v.shipClass === 'lcvp' && v._ch, 'the craft has a hull of the battle');
  const mine = c.men.map((id) => s.unitById(id));
  const touched = run(s, 40, () => c.state !== 'RUN_IN' && c.state !== 'WAITING');
  assert.ok(touched && c.state !== 'SUNK', 'she touched down: ' + c.state);
  const bow = s.craftBowAt(c, 0, 0), d = s.seaDepth(bow.x, bow.y);
  assert.ok(d < s.craftBowDraught(c) + 0.25 && d >= 0, 'with ' + d.toFixed(2) + ' m under her bow, as much as it draws');
  assert.ok(bow.x < s.shoreLine(c.y) + 1, 'her bow at the water\'s edge, not up the dry sand');
  /* her first man off, the moment he steps off */
  let off = null;
  run(s, 10, () => (off = mine.find((u) => u && u.landedAt != null)) != null);
  assert.ok(off, 'a man off her ramp');
  const at = s.craftBowAt(c, 0.9, 0);
  assert.ok(Math.hypot(off.x - at.x, off.y - at.y) < 2.5, 'he went off at her bow (' + Math.hypot(off.x - at.x, off.y - at.y).toFixed(1) + ' m from it)');
});

test('Emptied, full astern brings her off the beach again, and she turns about for the sea', () => {
  const s = landing(47);
  run(s, 1);
  const c = s.landing.craft[1];
  const gone = run(s, 90, () => c.state === 'GONE' || c.state === 'SUNK' || c.about);
  assert.ok(gone, 'she came off: ' + c.state);
  assert.ok(c.state === 'SUNK' || c.about || c.state === 'GONE', 'about and away');
  assert.ok(!c.stranded, 'not stranded');
});

test('A craft that is lost goes down once: one hole in her, one line in the log, and the sea does the rest', () => {
  const s = landing(46), said = [], log = s.log;
  run(s, 1);
  s.log = function (kind, text) { if (/going down|knocked out|undelivered/.test(text)) said.push(text); return log.apply(this, arguments); };
  const c = s.landing.craft[0], v = c.hull, z0 = v._ch.pz;
  c.hp = 0; run(s, 20);
  const holes = v.flood.holes.filter((h) => h.why === 'a shell').length, lost = s.landing.craft.filter((q) => q.state === 'SUNK').length;
  assert.equal(c.state, 'SUNK', 'her end is the landing\'s: ' + c.state);
  assert.equal(holes, 1, 'holed once, not ' + holes + ' times');
  assert.equal(said.length, lost, said.length + ' lines for ' + lost + ' lost');
  assert.ok(v.flood.water > 1 && v._ch.pz < z0 - 0.1, 'and she fills by it: ' + v.flood.water.toFixed(1) + ' m3 in her, ' + (z0 - v._ch.pz).toFixed(2) + ' m lower');
});

test('With the model off the craft are boxes slid along their lanes, as before', () => {
  BM.on = false;
  try {
    const s = landing(46);
    run(s, 8);
    const c = s.landing.craft[0];
    assert.ok(!c.hull, 'no hull');
    assert.equal(c.angle, 0, 'straight in');
  } finally { BM.on = true; }
});

test('The page\'s changed scripts compile', () => {
  for (const f of ['hull.js', 'ships.js', 'landing.js', 'seaborne.js', 'amphibians.js', 'landing-fx.js', 'reinforcements.js', 'vehicle-drive.js', 'gl-world.js'])
    new vm.Script(fs.readFileSync(GAME + '/' + f, 'utf8'), { filename: f });
});
console.log(n + ' passed');
