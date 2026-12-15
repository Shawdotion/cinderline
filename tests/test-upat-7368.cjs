/* Up at the transports 7.368: shape and direction. A drop's transport is in a heat seeker's sky: its running turboprops'
   tailpipes are light to it (more from behind than ahead), an engine shut down cools out of it; a man under the drop
   with a launcher sights it, fires, and the missile's fuze and warhead meet the transport's own shapes, so what it does
   is what the burst does.  node tests/test-upat-7368.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, HT = globalThis.CinderHeat, HM = S.heatModel, WL = globalThis.CinderWingsLift;
let n = 0; const t0 = Date.now(); const test = (name, f) => { f(); console.log('ok   ' + name); n++; };

/* A stick of ten over the other side's men (seed 23, 1,200 m), the three of them nearest its middle each given a newer
   launcher with two missiles, the alarm up; the last transport's first engine shut down by its crew at 20 s. */
S.settings = { squads: 4, mapSize: 1200, airborneHeld: 10 };
const s = new S(23); s.setAutoplay(true);
const red = s.units.filter((u) => u.team === 1 && u.alive && !u.editorRemoved);
const cx = red.reduce((a, u) => a + u.x, 0) / red.length, cy = red.reduce((a, u) => a + u.y, 0) / red.length;
assert.equal(s.requestDrop(0, { x: cx, y: cy }, 10), null);
const gun = red.slice().sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)).slice(0, 3);
for (const u of gun) s.manpadsArm(u, 'new', 2, null);
s.heat.alert = true;
const last = s.airborne.aircraft[s.airborne.aircraft.length - 1];
let shut = false, at21 = null, at30 = null;
while (s.time < 60 && !((HM.trStats || {}).hits > 0)) {
  s.step(1 / 30);
  if (!shut && s.time >= 20) { WL.shutDown(last.w.b, 'eng1'); shut = true; }
  if (!at21 && s.time >= 21) at21 = HT.scene(s).filter((x) => x.owner === last.id).map((x) => ({ ...x }));
  if (!at30 && s.time >= 30) at30 = HT.scene(s).filter((x) => /^para-/.test(String(x.owner))).map((x) => ({ ...x }));
}

test('Each running engine of a transport is a light to the seeker, brighter seen from behind than from ahead', () => {
  const noz = at30.filter((x) => /:noz/.test(x.key) && x.owner === s.airborne.aircraft[0].id);
  assert.equal(noz.length, 4, 'four tailpipes: ' + noz.map((x) => x.key).join(', '));
  const q = noz[0], F = q.F, rear = HT.shows(q, -F[0], -F[1], -F[2]), front = HT.shows(q, F[0], F[1], F[2]);
  assert.ok(q.I > .02 && q.I < 1, 'one tailpipe ' + q.I.toFixed(3) + ' of a Mi-8 engine');
  assert.ok(rear > 10 * front, 'from behind ' + rear + ', from ahead ' + front);
});

test('An engine shut down by its crew cools out of the seeker\'s sky: its plume gone at once, its pipe fading', () => {
  const k = (L, w) => L.find((x) => x.key === last.id + w);
  const a1 = k(at21, ':nozeng1'), a2 = k(at30, ':nozeng1'), b = k(at30, ':nozeng2');
  assert.ok(b && b.I > 0 && k(at30, ':plumeeng2'), 'its running engine shows, pipe and plume');
  assert.ok(!k(at21, ':plumeeng1') && !k(at30, ':plumeeng1'), 'the shut one\'s plume gone within a second');
  assert.ok(a1 && a2 && a2.I < a1.I && a2.I < .25 * b.I, 'the shut one\'s pipe ' + (a1 ? a1.I.toFixed(4) : '-') + ' a second after, ' + (a2 ? a2.I.toFixed(4) : '-') + ' ten after, against ' + b.I.toFixed(4) + ' running');
});

test('A man under the drop fires at a transport, and the missile\'s fuze and warhead meet its own shapes', () => {
  const shots = gun.flatMap((u) => u.aa.shots);
  assert.ok(shots.length > 0 && shots.every((x) => /^para-/.test(x.target)), 'fired at the transports: ' + JSON.stringify(shots.map((x) => x.target)));
  const m = s.heat.done.find((x) => x.transports && x.transports.some((t) => t.struck));
  assert.ok(m, 'a burst struck one: ' + JSON.stringify(s.heat.done.map((x) => x.end)));
  const t = m.transports.find((x) => x.struck), ac = s.airborne.aircraft.find((x) => x.id === t.id);
  assert.ok(m.fuze === 'proximity' || m.fuze === 'contact', 'fuzed by ' + m.fuze);
  assert.ok(t.flown > 0 && t.strikes > 0 && ac && ac.w.hit > 0, t.flown + ' fragments into ' + t.id + ', ' + t.strikes + ' strikes');
});

console.log(n + ' passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
