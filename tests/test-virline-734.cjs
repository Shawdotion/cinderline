/* The Vir line 7.34: the world's railway, its trains and their papers.

   Shape and direction, not golden numbers: that the railway is the atlas's (the Vir line from the sea to the Low Valley,
   held to its ruling grade); that the forces go the right way (a hill slows a train, frost lowers what its engines can
   start); that the signalmen keep their rules (never two trains in a section of single line, never one closer than a
   kilometre behind another on the double line); that every load has papers that run forward in time and name the
   battle's own things; and that a world is the same world whoever builds it. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
/* the battle as the proofs load it, then the atlas and the world's railway (the page loads them after the battle) */
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
for (const f of ['atlas-vir-data', 'atlas-planet-data', 'atlas', 'atlas-time', 'rail', 'freight']) require('../game/' + f + '.js');
const T = CinderTrains, F = CinderFreight, AT = CinderAtlasTime, S = CinderSim.Simulation;
const net = CinderRail.net('vir');
const W = F.world(); W.ensure(AT.WAR.now + 86400);

test('The railway is the atlas\'s: the Vir line climbs from the sea to the Low Valley, never steeper than its ruling grade', () => {
  const L = net.lines[0];
  assert.equal(L.name, 'the Vir line');
  assert.ok(L.len > 900e3 && L.len < 1050e3, 'length ' + L.len);
  assert.ok(L.z[0] < 10 && L.z[L.n - 1] > 700, 'from ' + L.z[0] + ' to ' + L.z[L.n - 1]);
  for (let i = 1; i < L.n; i++) assert.ok(Math.abs(L.z[i] - L.z[i - 1]) <= 0.012 * 50 + 1e-6, 'grade at ' + i);
  const r = net.route('Kurgansk', 'Chornobalka');
  assert.ok(r && r.len < 300e3, 'Kurgansk to Chornobalka by its own branch');
});

test('The forces go the right way: a hill slows a train, frost lowers what its engines can start', () => {
  const cars = [{ loco: 'bison' }, { loco: 'bison' }]; for (let i = 0; i < 24; i++) cars.push({ wagon: 'flat', load: 62 });
  const b = T.body(cars);
  const run = grade => { const st = { v: 15, thr: 1, brk: 0, brkOn: 0 }; for (let k = 0; k < 900; k++) T.step(st, b, { grade, radius: 1e6, mu: 0.3 }, 2); return st.v; };
  assert.ok(run(0) > run(0.006) && run(0.006) > run(0.012), 'balancing speeds ' + [run(0), run(0.006), run(0.012)].map(v => (v * 3.6).toFixed(0)).join(', ') + ' km/h');
  assert.ok(T.loadTable('bison', 2, 0.012, 0.30) > T.loadTable('bison', 2, 0.012, 0.16), 'frost');
  assert.ok(T.loadTable('bison', 2, 0.006, 0.22) > T.loadTable('bison', 2, 0.012, 0.22), 'grade');
  assert.equal(T.railGrip({ kind: 'SNOWFALL', snowCm: 5, precipMm: 2, frost: true }).mu, 0.16);
});

test('The signalmen keep their rules: one train in a section of single line, a kilometre clear on the double line', () => {
  let books = 0;
  for (const [id, book] of W.sections) {
    const done = book.filter(e => e.tr.run);
    for (let i = 0; i < done.length; i++) for (let j = i + 1; j < done.length; j++) {
      const a = done[i], c = done[j];
      assert.ok(!(a.a < c.b && c.a < a.b), id + ': trains ' + a.tr.no + ' and ' + c.tr.no + ' at once');
    }
    books++;
  }
  assert.ok(books > 40, 'sections worked: ' + books);
  /* on the double main line, every minute of a day, each train against the tail of the one in front of it */
  let closest = Infinity;
  for (let t = AT.WAR.now - 86400; t < AT.WAR.now; t += 60) {
    const on = W.at(t).filter(p => net.lines[p.line].track === 2 && p.tailS != null);
    for (const p of on) for (const q of on) {
      if (p === q) continue;
      const dp = Math.sign(p.s - p.tailS), dq = Math.sign(q.s - q.tailS); if (!dp || dp !== dq) continue;
      const gap = (q.tailS - p.s) * dp; if (gap > 0 && gap < closest) closest = gap;
    }
  }
  assert.ok(closest > 900, 'closest following ' + Math.round(closest) + ' m');
  assert.ok(W.trains.filter(tr => tr.tDep < AT.WAR.now).every(tr => tr.run.arrived), 'every train that left arrived');
});

test('Every load has papers that run forward in time, and is the battle\'s own thing', () => {
  let n2 = 0;
  for (const tr of W.trains) for (const ld of tr.loads) {
    n2++;
    const ts = ld.before.map(e => e.t);
    for (let i = 1; i < ts.length; i++) assert.ok(ts[i] >= ts[i - 1], ld.id + ' runs backwards');
    assert.ok(ts[ts.length - 1] <= tr.tDep, ld.id + ' loaded after it left');
    if (ld.battle && ld.battle.vehicle) assert.ok(S.vehicleClasses[ld.battle.vehicle], ld.battle.vehicle + ' is not a battle vehicle');
    assert.ok(ld.dest && ld.why);
  }
  assert.ok(n2 > 1000, n2 + ' loads');
});

test('A world is the same world whoever builds it, and another seed is another day in the yards', () => {
  const a = F.world(), b = F.world(), c = F.world(99);
  a.ensure(AT.WAR.now); b.ensure(AT.WAR.now); c.ensure(AT.WAR.now);
  const sig = w => w.trains.map(tr => tr.no + '@' + Math.round(tr.tDep) + '>' + Math.round(tr.run.tEnd) + ':' + tr.loads.map(l => l.id).join(',')).join('|');
  assert.equal(sig(a), sig(b));
  assert.notEqual(sig(a), sig(c));
});

console.log(n + ' passed');
