/* Flesh and bone 7.387: men and the infected are solid bodies when they go down, get up, fight on the ground and are
   hit in the head. Shape and direction, a few seconds:
   - a walker whose leg gives is still standing the step after, lying within three seconds, and its hips never jump;
     with the infected's bodies off (S.fleshModel.infected false) it is prone at once, as before
   - one with no body yet whose legs both go together is built standing, not already lying
   - a man in a vehicle, carried or on a mount has no body to fall with
   - a man put down on open ground, with nothing on him, gets up on his own legs, and nothing of him jumps
   - the head of the infected (skull.ts): a 9 mm through the forehead leaves it going, between the eyes ends it; a
     knife's point through the orbit reaches the hindbrain and into the cheek does not; a blow on the head stuns nothing
   node tests/test-fleshbone-7387.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation;
const tests = []; const test = (n, f) => tests.push([n, f]);

/* a quiet survival field, one man at its open middle and nobody else near; a walker raised d m to his west */
function field(seed) {
 S.settings = { mode: 'survival', mapSize: 180, environment: 'summer' };
 const s = new S(seed); s.setAutoplay(true); s.modeState.nextWave = 1e9; s.hordeTuning = { trickleAt: 1e9, startedAt: 0 };
 for (const u of s.units) if (!u.zombie) { u.think = 1e9; u.roe = 'hold'; u.roeOrder = 'hold'; u.path = []; }
 s.step(1 / 30);
 let O = null;
 for (let x = 20; x < 160 && !O; x += 3) for (let y = 20; y < 160 && !O; y += 3) {
  let ok = true; for (let dx = -4; dx <= 4 && ok; dx++) for (let dy = -4; dy <= 4 && ok; dy++) if (s.blocked(x + dx, y + dy, .4)) ok = false;
  if (ok) O = { x, y };
 }
 assert(O, 'no open ground');
 const men = s.units.filter(u => u.team === 0 && u.alive && !u.zombie);
 const put = (u, x, y, a) => { u.x = x; u.y = y; u.angle = a || 0; u.path = []; u.posture = 'stand'; u._vx = 0; u._vy = 0; delete u.mbal; u.downUntil = 0; if (s.menMoved) s.menMoved(u); };
 men.forEach((u, i) => put(u, O.x - 60 + i * .01, O.y - 60 + i * 1.5));
 const man = men[2]; put(man, O.x, O.y, Math.PI); man.civilian = true; man.cqcSkill = .05; man.suppression = 0; man.noFirearm = true;
 for (let i = 0; i < 20; i++) s.step(1 / 60);
 return { s, man, O };
}
function walker(F, d) { const z = F.s.zRaise({ x: F.man.x - d, y: F.man.y }, 'walker', 'HUNT'); z.angle = 0; F.s.zBody(z); return z; }

test('A walker whose leg gives goes over as a body, from where it stood; with the bodies off, prone at once', () => {
 for (const solid of [true, false]) {
  S.fleshModel.infected = solid ? undefined : false;
  const F = field(3), s = F.s, z = walker(F, 2.2);
  for (let i = 0; i < 72; i++) s.step(1 / 60);
  s.zBody(z).legs.l.cap = 0; s.zFall(z, null, 'leg');
  const h0 = z._ph; s.step(1 / 60);
  if (!solid) { assert.equal(z.posture, 'prone', 'the old clock: prone at once'); continue; }
  assert(z.posture !== 'prone' && z._ph > .6, 'still standing the step after (' + z.posture + ', ' + (+z._ph).toFixed(2) + ' of ' + (+h0).toFixed(2) + ')');
  let low = null, jump = 0, bx = z.x, by = z.y;
  for (let i = 0; i < 180 && low == null; i++) { s.step(1 / 60); jump = Math.max(jump, Math.hypot(z.x - bx, z.y - by)); bx = z.x; by = z.y; if (z._ph < .34) low = i / 60; }
  assert(low != null, 'lying within three seconds');
  assert(jump < .05, 'no jump: ' + (jump * 100).toFixed(1) + ' cm in one step');
  console.log('    lying ' + low.toFixed(2) + ' s after the leg gave; most moved in a step ' + (jump * 100).toFixed(1) + ' cm');
 }
 S.fleshModel.infected = undefined;
});

test('One with no body whose legs both go is built standing, not already lying', () => {
 const F = field(3), s = F.s, z = walker(F, 9);
 s.step(1 / 60);
 assert(!s.fleshOf(z), 'a body before the fall: the case proves nothing');
 const zb = s.zBody(z); zb.legs.l.cap = 0; zb.legs.r.cap = 0; s.zFall(z, null, 'leg');
 s.step(1 / 60);
 assert(s.fleshOf(z), 'a body when it went over');
 assert(z._ph > .6, 'built standing: ' + (+z._ph).toFixed(2));
});

test('A man in a vehicle, carried or on a mount has no body to fall with', () => {
 const F = field(5), s = F.s, u = F.man;
 for (const [k, v] of [['vehicle', {}], ['carried', 'fireman'], ['mounted', 0]]) {
  const was = u[k]; u[k] = v;
  assert.equal(s.fleshFall(u, { x: 1, y: 0 }, 'test'), false, k + ': a body made');
  s.step(1 / 60);
  assert(!s.fleshRec(u), k + ': a body kept');
  u[k] = was;
 }
});

test('A man tackled round the legs on open ground gets up on his own legs, and nothing of him jumps', () => {
 const F = field(5), s = F.s, u = F.man;
 /* the tackle of test-men-balance: his legs held (a grip on them), 300 N s at his hips */
 const go = s.gripsOn; s.gripsOn = v => v === u ? [{ holder: -1, held: u.id, part: 'lKn', by: 'hands' }] : go.call(s, v);
 s.manImpulse(u, { x: 300, y: 0 }, s.time, 'tackle'); s.step(1 / 60); s.gripsOn = go;
 assert.equal(u.mbal && u.mbal.mode, 'falling', 'his legs held: no step to take');
 const t0 = s.time;
 let rose = null, up = null, jump = 0, prev = null;
 for (let i = 0; i < 12 * 60 && up == null; i++) {
  s.step(1 / 60);
  const r = s.fleshRec(u);
  if (r && r.b && r.b.mode === 2) {
   const p = r.b.p;
   if (prev) for (let j = 0; j < 48; j += 3) jump = Math.max(jump, Math.hypot(p[j] - prev[j], p[j + 1] - prev[j + 1], p[j + 2] - prev[j + 2]));
   prev = Float64Array.from(p.subarray(0, 48));
  } else prev = null;
  if (rose == null && r && r.mode === 'rising') rose = s.time - t0;
  if (u.mbal && u.mbal.mode === 'steady' && u._ph >= .78) up = s.time - t0;
 }
 assert(rose != null, 'he never began to get up');
 assert(up != null, 'he was not on his feet twelve seconds after the tackle (began to rise at ' + rose.toFixed(2) + ' s)');
 /* a hand or a foot is swung at up to about 6 m/s, 10 cm in a 1/60 s step: twice that is a jump */
 assert(jump < .2, 'a joint moved ' + (jump * 100).toFixed(1) + ' cm in one step');
 console.log('    began to rise ' + rose.toFixed(2) + ' s after the tackle, on his feet ' + up.toFixed(2) + ' s; most a joint moved in a step ' + (jump * 100).toFixed(1) + ' cm');
});

/* the head of the infected, as structures (skull.ts), in its own frame: x the face, y its left, z the crown (m) */
const K = () => globalThis.CinderSkull;
const R9 = { E: 524, m: .00804, cal: .009, kind: 'bullet' };       // 9 mm Parabellum at its muzzle energy (the battle's g17)
const front = (y, z) => [.3, y, z], back = [-1, 0, 0];

test('The head: a 9 mm through the forehead leaves it going; the same round between the eyes ends it', () => {
 const k = K(); assert(k && S.skullModel && S.skullModel.on, 'the head as structures is not loaded');
 const fh = k.track(k.state(1), front(0, .06), back, R9), na = k.track(k.state(1), front(0, .005), back, R9);
 assert(fh.touched && !fh.ends, 'the forehead ended it: ' + fh.why);
 assert(na.ends, 'between the eyes did not end it: ' + na.why);
});

test('The head: a point through the orbit reaches the hindbrain; into the cheek it does not', () => {
 const k = K(), E = k.G.eye, d = [E.apex[0] - E.c[0], E.apex[1] - E.c[1], E.apex[2] - E.c[2]], a = k.state(1), b = k.state(1);
 const o = k.stab(a, [E.c[0] + .03, E.c[1], E.c[2]], d, .12, .008, { point: true });
 const c = k.stab(b, [.09, .045, -.04], [-1, 0, 0], .04, .008, { point: true });
 assert(o.ends || a.end, 'through the orbit: ' + o.why);
 assert(!(c.ends || b.end), 'into the cheek ended it');
});

test('The head: a blow on it stuns nothing', () => {
 const F = field(5), s = F.s, u = s.zRaise({ x: F.man.x - 20, y: F.man.y }, 'walker', 'IDLE'); s.zBody(u);
 const H = s.zHeadFrame(u, null, 'blow'), at = [H.o[0] + H.f[0] * .3, H.o[1] + H.f[1] * .3, H.o[2] + H.f[2] * .3 + .06], dir = [-H.f[0], -H.f[1], -H.f[2]];
 const was = u.stunUntil || 0;
 s.zHeadStrike(u, 'brain', { mech: 'blunt', En: 30, area: 20, at, dir }, null);
 s.addWound(u, 'brain', 1, 'blunt', 0, null);
 assert.equal(u.stunUntil || 0, was, 'stunned');
 assert(!u.dead, 'a 30 J blow on the forehead ended it');
});

let pass = 0; const t0 = Date.now();
for (const [n, f] of tests) { try { f(); pass++; console.log('ok   ' + n); } catch (e) { console.log('FAIL ' + n + '\n      ' + String(e && e.message || e).split('\n')[0]); } }
console.log(pass + ' of ' + tests.length + ' passed in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
process.exitCode = pass === tests.length ? 0 : 1;
