/* Wings 7.17, the guns: shapes and directions, each check printing what it measured.

   A round's drag against a measured Mk VII; a gun's recoil paid in full; a round meeting each surface it crosses once;
   a gas cell's scattered holes leaking harmlessly where holes bunched in one place burn when struck again; a radiator
   holed by one bullet seizing its engine in minutes, not seconds; the best pilot hitting a turning target the trained one
   cannot.
   node tests/test-combat-717.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs');
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const W = CinderWings, R = CinderAirRounds, AF = CinderAirFight, FT = 0.3048, YD = 0.9144, DEG = Math.PI / 180;
let n = 0; const test = (name, f) => { const t0 = Date.now(); f(); console.log('ok   ' + name + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)'); n++; };
const shape = (b, name) => W.shapesOf(b.af).find((s) => s.name === name);
const off = (b, id, name) => { for (const P of b.af.parts) if (P.id === id) for (const e of P.fx) if (e.def.name === name) return e.off; return -1; };

test('A Mk VII round loses its speed as G1\'s shape and its own coefficient say: within 10 ft/s of Kynoch\'s at 50 and 100 yd', () => {
  const t = R.table({ cal: 0.0079, m: 0.011275, ff: R.formFactor(0.011275, 0.0079, 0.467), v0: 2450 * FT }, [50 * YD, 100 * YD]);
  const v = t.map((r) => r.v / FT);
  console.log('     ' + v.map((x) => x.toFixed(0)).join(' and ') + ' ft/s, against 2,356 and 2,260');
  assert(Math.abs(v[0] - 2356) < 10 && Math.abs(v[1] - 2260) < 10);
});

test('A burst\'s recoil is paid in full: what is owed falls to nothing, and the guns fire no faster than their bolts when tapped', () => {
  const b = W.body('spitfire-lf9-guns', { n: 0, e: 0, d: -2000, psi: 0, theta: 0, phi: 0, vn: 95, ve: 0, vd: 0, seed: 1 }), list = [];
  b.cmd[W.CH.gear] = b.ctl[W.CH.gear] = 0;
  const w = { datum: 0, controls: { throttle: 0.7, gear: 0, trigger: 0 } };
  for (let i = 0; i < 120; i++) { w.controls.trigger = i % 2 ? 0 : 1; W.step(b, w, 1 / 60); R.take(b, list); }
  for (let i = 0; i < 60; i++) { w.controls.trigger = 0; W.step(b, w, 1 / 60); }
  const can = list.filter((r) => r.gun === 'cannonL').length, owed = b.s[off(b, 'cannonL', 'gun') + 7];
  console.log('     tapped for 2 s: ' + can + ' rounds from a cannon of 21.7 a second; owed after: ' + owed);
  assert(can <= 22 && owed === 0);
});

test('A round meets each surface once, going in or coming out: a .303 broadside through a ship, hull and cell', () => {
  const b = W.body('airship-steam-armed', { n: 0, e: 0, d: -400, psi: 0, theta: 0, phi: 0 });
  const r = { n: 0, e: -200, d: -400, vn: 0, ve: 744, vd: 0, t: 0, t0: 0, cal: 0.0079, m: 0.011275, ff: 0.55, nat: 0, heKg: 0, life: 8, gun: 'x', k: 1, from: null, pen: 4, vref: 744 };
  const list = [r], hits = [];
  for (let i = 0; i < 60 && list.length; i++) R.fly(list, (i + 1) / 60, { datum: 0 }, [b], hits);
  const seq = hits.map((h) => h.s.name + ' ' + h.dir).join(', ');
  console.log('     ' + seq);
  assert.equal(seq, 'hull in, gasM in, gasM out, hull out');
});

test('Holes scattered over a cell leak harmlessly; forty in one place are lit by the next incendiary', () => {
  const lit = (bunched) => {
    const b = W.body('airship-steam-armed', { n: 0, e: 0, d: -400, psi: 0, theta: 0, phi: 0 }), o = off(b, 'gasM', 'cellhit'), S = shape(b, 'gasM');
    W.step(b, { datum: 0 }, 1 / 60);
    const hit = (p, nat, dir) => W.strike(b, { R: { cal: 0.0079, heKg: 0, nat, m: 0.01, pen: 0, vref: 1 }, b, s: S, t: 0, p, q: p, dir, v: [0, 0, 0], speed: 700, stopped: null });
    for (let k = 0; k < 40; k++) {
      const a = (k * 137.5 % 360) * DEG;
      if (bunched) hit([0.3 * (k % 5), 0.3 * (k % 3), -8.6], 0, 'in');
      else { hit([-11 + (k * 7.3 % 22), 8.4 * Math.sin(a), -Math.abs(8.4 * Math.cos(a))], 0, 'in'); hit([-10 + (k * 7.3 % 22), -8.4 * Math.sin(a), Math.abs(8.4 * Math.cos(a))], 0, 'out'); }
    }
    for (let i = 0; i < 60 * 60; i++) W.step(b, { datum: 0 }, 1 / 60);
    hit(bunched ? [0, 0, -8.6] : [-11, 0, -8.4], W.NAT.inc, 'in');
    return b.s[o + 12 * 6] >= 0;
  };
  const a = lit(false), c = lit(true);
  console.log('     scattered: ' + (a ? 'alight' : 'not alight') + '; bunched: ' + (c ? 'alight' : 'not alight'));
  assert(!a && c);
});

test('A radiator holed by one bullet going in: the coolant gone in a minute or two, the engine seized in minutes, not seconds', () => {
  const b = W.body('spitfire-lf9-guns', { n: 0, e: 0, d: -3000, psi: 0, theta: 2 * DEG, phi: 0, vn: 95, ve: 0, vd: 0 }), co = off(b, 'merlin', 'cooling');
  b.cmd[W.CH.gear] = b.ctl[W.CH.gear] = 0;
  const w = { datum: 0, controls: { throttle: 0.7, gear: 0, elevator: 0 } };
  const hold = () => { const E = W.eulerOf(b), want = Math.max(-0.1, Math.min(0.15, (-3000 - b.d) * -0.004 + 0.02)); w.controls.elevator = Math.max(-0.35, Math.min(0.35, -((want - E.theta) * 2 - b.q * 0.6))); w.controls.aileron = Math.max(-0.3, Math.min(0.3, E.phi * 1.5 + b.p * 0.3)); };
  for (let i = 0; i < 300; i++) { hold(); W.step(b, w, 1 / 60); }
  W.strike(b, { R: { cal: 0.0079, heKg: 0, nat: 0, m: 0.01, pen: 0, vref: 1 }, b, s: shape(b, 'radR'), t: 0, p: [-0.2, 1.9, 0.62], q: [-0.2, 1.9, 0.62], dir: 'in', v: [0, 0, 0], speed: 700, stopped: null });
  let gone = null, seized = null;
  for (let i = 0; i < 60 * 600 && seized == null; i++) { hold(); W.step(b, w, 1 / 60); if (gone == null && b.s[co] < 0.5) gone = i / 60; if (b.s[co + 4]) seized = i / 60; }
  console.log('     coolant gone at ' + (gone == null ? '-' : gone.toFixed(0)) + ' s, seized at ' + (seized == null ? 'never' : seized.toFixed(0)) + ' s');
  assert(gone > 30 && gone < 240 && seized > 90 && seized < 480);
});

test('Against a target turning at 3 g, the best pilot strikes it and the trained one hardly does', () => {
  const run = (skill) => {
    const f = AF.make({ ground: () => 0, datum: 0, units: [
      { id: 'a', key: 'spitfire9c', side: 0, skill, e: 0, n: -250, psi: 0, h: 2000, V: 330 / 3.6, throttle: 0.9 },
      { id: 't', key: 'spitfire9c', side: 1, skill: 0, e: 0, n: 0, psi: 0, h: 2000, V: 300 / 3.6, throttle: 0.7 }] });
    f.units[1].script = (f, u) => { const b = u.F.b, h = u.F.hands, E = W.eulerOf(b); h.roll = Math.max(-1, Math.min(1, (70 * DEG - E.phi) * 2 - b.p * 0.4)); h.pitch = Math.max(-1, Math.min(1, 0.25 + (-2000 - b.d) * -0.002 + b.vd * 0.02 - b.q * 0.5)); h.yaw = Math.max(-1, Math.min(1, b.beta * 4)); h.throttle = 0.8; h.fire = 0; };
    AF.run(f, 20);
    return f.hits.filter((h) => h.on === 't' && h.dir === 'in').length;
  };
  const best = run(3), trained = run(1);
  console.log('     strikes in 20 s: the best ' + best + ', the trained ' + trained);
  assert(best > 3 * Math.max(1, trained));
});

console.log(n + ' of 6');
