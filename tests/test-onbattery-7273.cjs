/* On battery 7.273: what beeps in a building when its supply goes (mains-beeps.ts on power.ts's network and Beeps' model).
   Shape and direction, on the night town (seed 7):
   - a blink of the mains (the feeder reclosing on a fault that has cleared): every UPS on that feeder beeps its four, and
     they are silent again once it is back
   - the mains gone for good: the UPS units beep four every 30 s, a fire panel's fault sounds 60 s after, and nothing in a
     building with neither; a building dark from the battle's start is silent
   - a UPS's last 2 minutes on its battery it beeps without a pause, then shuts down; back on the mains it recharges
   - none in 1944
   node tests/test-onbattery-7273.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, B = S.beepModel, OB = S.onBatteryModel;
const tests = []; const test = (n, f) => tests.push([n, f]);
function town(era) {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural', environment: 'urban', squads: 1, mapSize: 480, armour: 'full', transport: 'full', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, power: 2, grid: 'intact', era: era || undefined };
  const s = new S(7);
  s.step(.25); s.step(.25);
  return s;
}
const run = (s, t) => { const n = Math.round(t / .25); for (let i = 0; i < n; i++) s.step(.25); };
const sounding = (s, kind) => s.beeps.list.filter((q) => q.kind === kind && q.on);
const linePole = (s) => s.power.nodes.find((n) => n.kind === 'pole' && !n.dead);

test('a blink of the mains: every UPS on the feeder beeps its four, then is silent', () => {
  const s = town(), recs = [...s.onBattery.byB.values()], n = recs.reduce((a, r) => a + r.ups.length, 0);
  B.trace = [];
  s.powerFault(linePole(s).id, 'test: a branch on the line', false);
  run(s, 1);
  const during = sounding(s, 'ups').length;
  run(s, 4);
  const after = sounding(s, 'ups').length, heard = B.trace.filter((q) => q[1] === 'ups').length;
  console.log('  ' + n + ' UPS units in ' + recs.filter((r) => r.ups.length).length + ' buildings: ' + during + ' on battery in the blink, ' + after + ' after; heard ' + heard + ' times');
  assert(n > 0 && during === n && after === 0, 'all on battery in the blink, none after');
});

test('the mains gone: four beeps every 30 s, a panel\'s fault 60 s after; a building dark from the start is silent', () => {
  const s = town(), recs = [...s.onBattery.byB.values()];
  const dark = s.buildings.find((b) => b.service != null && s.power.nodes[b.service].dead);
  s.powerFault(linePole(s).id, 'test: a span down', true);
  run(s, 50);
  const panels50 = sounding(s, 'panelFault').length;
  run(s, 20);
  const ups = sounding(s, 'ups'), panels = sounding(s, 'panelFault'), want = recs.filter((r) => r.panel).length;
  const segs = ups.length ? s.beepSegs(ups[0], s.time - 30, s.time) : [];
  console.log('  after 70 s: ' + ups.length + ' UPS on battery, ' + panels.length + ' of ' + want + ' panels at fault (' + panels50 + ' at 50 s); one UPS\'s last 30 s: ' + segs.length + ' beeps of ' + (segs[0] ? segs[0][1] : '-') + ' s');
  assert(ups.length > 0 && segs.length === 4, 'four beeps every 30 s');
  assert(want > 0 && panels50 === 0 && panels.length === want, 'the panels\' fault from 60 s');
  assert(recs.every((r) => r.ups.length + (r.panel ? 1 : 0) > 0 || !s.beeps.list.some((q) => q.host && q.host.id === r.b.id && q.on)), 'nothing in a building with neither');
  if (dark) { const r = s.onBatteryOf(dark); assert(r.ups.every((u) => u.state === 'off'), 'dark from the start: silent'); }
});

test('its last 2 minutes without a pause, then it shuts down; back on the mains it recharges', () => {
  const s = town(), rec = [...s.onBattery.byB.values()].find((r) => r.ups.length), u = rec.ups[0];
  s.powerFault(linePole(s).id, 'test: a span down', true);
  run(s, 2);
  u.left = OB.low + 10;                                        // a test bed: its battery near its end
  run(s, 12);
  const low = u.state, pat = u.s.pat, segs = s.beepSegs(u.s, s.time - 2, s.time).length;
  run(s, OB.low);
  const end = u.state, on = u.s.on;
  console.log('  10 s before its low signal it went ' + low + ' (' + pat + ', ' + segs + ' beeps in 2 s), then ' + end);
  assert(low === 'low' && pat === 'upsLow' && segs >= 4 && segs <= 5, 'without a pause: a beep every half second');
  assert(end === 'off' && !on, 'shut down');
  /* the mains back: it recharges (a test bed: the feeder put back) */
  const br = s.breakerOf(s.power.feeds[0]); br.lockout = false; br.persistent = false; br.outageUntil = 0; s.power.lockout = false; s.power.dirty = true;
  run(s, 60);
  console.log('  back on the mains for 60 s: ' + u.state + ', ' + u.left.toFixed(1) + ' s of battery');
  assert(u.state === 'line' && u.left > 0 && !sounding(s, 'ups').length, 'recharging, silent');
});

test('none in 1944', () => {
  const s = town('1944');
  s.powerFault(linePole(s).id, 'test: a span down', true);
  run(s, 70);
  const n = [...(s.onBattery ? s.onBattery.byB.values() : [])].reduce((a, r) => a + r.ups.length + (r.panel ? 1 : 0), 0);
  console.log('  1944: ' + n + ' devices');
  assert.equal(n, 0);
});

let pass = 0; const t0 = Date.now();
for (const [n, f] of tests) { try { f(); console.log('ok   ' + n); pass++; } catch (e) { console.log('FAIL ' + n + '\n     ' + (e && e.stack || e).split('\n').slice(0, 4).join('\n     ')); } }
console.log(pass + ' of ' + tests.length + ' passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
process.exitCode = pass === tests.length ? 0 : 1;
