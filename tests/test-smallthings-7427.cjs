/* Small things in the hand 7.427, a man's two hands and his gun: quick from the one to the other, and nothing lost on the way.
   Shape and direction, on a skirmish (one section a side, 480 m, seed 7):
   - his rifle let go is out of his hands in a moment and up again in half a second, in half the time it took by way of his back; the
     last key wins; his freed hands know at once which way he faces
   - small things lying round his feet are picked up standing, one hand full already; he leans for one as far as his feet will bear
   - a knife is taken by its handle with the whole hand and by its flats elsewhere, and never by the edge; a bottle put down stands
   - one hand asked for two things as quickly as he can look has both, a little beside them or not; one set down with a tap stays where it was put, whatever his look does next
   - lifting a crate he comes up with it, not before it; the lift is left off for a gun, and the crate falls
   - a pistol is put away before a lift and drawn again after, his rifle left on its sling; one he has thrown away is not drawn
   - between his two guns, neither of them in his hands, he changes his mind at once, and has the first one back
   - three things in the air and he walks on
   - his hands do not hop as he changes his gun, nor when another thing moves them than did, nor when a throw gives them back to him
   node tests/test-smallthings-7427.cjs   (TREE=<dir> for another tree) */
'use strict';
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || path.join(__dirname, '..', 'game'));
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, GM = S.gripsModel, PM = S.handPlayModel, { Player } = require('./hand-player.cjs');
let pass = 0, fail = 0;
const check = (name, fn) => { try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); } };
S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', mapSize: 480, timeOfDay: 'day', weather: 'CLEAR', environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', 'legion'], squadsBlue: 1, squadsRed: 1, armour: 'none', transport: 'none', fireSupport: 'none' };
function battle() {
  const sim = new S(7); sim.setAutoplay(false); for (let i = 0; i < 20; i++) sim.step(1 / 30);
  const u = sim.units.find((q) => q.team === 0 && q.alive && !q.vehicle); sim.possess(u);
  for (const q of sim.units) if (q.team !== u.team) q.incapacitated = q.alive = false;
  const x0 = u.x, y0 = u.y, hold = () => { u.path = []; sim.playerMove(u, 0, 0, 'walk'); u.posture = 'stand'; u.stanceOrder = 'stand'; };
  const eye = () => { const a = u.facing || 0; return { x: u.x + Math.cos(a) * 0.14, y: u.y + Math.sin(a) * 0.14, z: sim.heightAt(u.x, u.y) + 1.6, yaw: a, pitch: -0.5 }; };
  const run = (s, each) => { for (let i = 0; i < s * 60; i++) { if (u.ownHands) sim.handsView(u, eye()); hold(); sim.step(1 / 60); if (each && each() === false) return i / 60; } return s; };
  /* his hands off his gun, as the page's key has them (pov-control.ts handsFrom) -> how long that takes */
  const free = () => { const T = sim.handsFree(u), e = eye(), c = Math.cos(e.yaw), s = Math.sin(e.yaw), at = (q) => [e.x + c * q[0] - s * q[1], e.y + s * q[0] + c * q[1], e.z + q[2]];
    if (T < 0) return T; sim.handsOwn(u); sim.handsView(u, e); sim.handPlayFree(u, { R: at([0.09, 0.08, -0.21]), L: at([0.33, 0.08, -0.19]) }, T); return T; };
  return { sim, u, hold, run, free, eye, x0, y0 };
}

check('off his rifle in a moment, and up with it again in half a second', () => {
  const { sim, u, run, free } = battle(), over = sim.handsPlanT(u, 'sling') + sim.handsPlanT(u, 'unsling'); u.facing = u.angle = 2;
  const off = free(); assert.ok(Math.abs(u.ownHands.yaw - u.facing) < 1e-6, 'his hands face ' + u.ownHands.yaw + ', he ' + u.facing); run(0.8);
  assert.equal(S.handsHeld(u).long, 'hang'); assert.ok(u.ownHands.play && !u.hands, 'his hands are his own');
  let t0 = sim.time; sim.handPlayHome(u, 'primary'); const m = PM.meets(u.hands), up = m.up - t0;
  console.log('  off ' + off.toFixed(2) + ' s, up again ' + up.toFixed(2) + ' s; by way of his back ' + over.toFixed(2));
  assert.ok(off > 0 && off < 0.2 && up > 0.3 && up < 0.8 && off + up < over / 2);
  /* and at once back to his hands, and the rifle after all */
  run(1.2, () => !!u.hands); assert.equal(S.handsHeld(u).long, 'hand'); assert.ok(free() >= 0, 'his hands again'); run(0.3); assert.equal(S.handsHeld(u).long, 'hang');
  sim.handPlayHome(u, 'primary'); run(1.2); assert.equal(S.handsHeld(u).long, 'hand'); assert.ok(!u.hands);
});

check('small things round his feet, picked up standing, one hand full', () => {
  const { sim, u, hold, x0, y0 } = battle(), g = sim.heightAt(x0, y0), took = [];
  for (const [d, y] of [[0.05, 0], [0.3, 0.2], [0.5, -0.1], [0.9, 0.1]]) {
    sim.handsOwn(u, false); for (const t of (sim.things || []).slice()) sim.thingRemove(t); u.x = x0; u.y = y0;
    const P = new Player({ S, sim, u, hold, hand: 'sure', seed: 3 }), L = P.L, b = sim.propAdd('ball', { x: L.L.X.p ? L.L.X.p[0] : x0, y: y0 - 0.2, z: g + 1.1 }); P.look(u.angle || 0, -0.6); P.run(0.3);
    { const X = L.L.X; b.px = X.p[0]; b.py = X.p[1]; b.pz = X.p[2]; X.want = true; GM.take(sim, u, X, b, { at: [0, 0, 0], kind: 'wrap', N: 440, axis: null, r: b.rad * 0.7, con: null, twist: 17, mu: 0.85 }); L.L.kept = true; L.L.mode = 'hold'; } P.run(0.3);
    const a = P.yaw, c = Math.cos(a), s = Math.sin(a), t = sim.propAdd('cube', { x: x0 + c * d - s * y, y: y0 + s * d + c * y, z: g + 0.03 }); P.run(0.2);
    P.lookAt([t.px, t.py, t.pz]); P.run(0.1); const t0 = sim.time; P.click('R'); const ok = P.run(2.2, () => L.R.X.t === t); took.push(ok ? sim.time - t0 : null); P.run(0.3);
    assert.ok(L.R.X.t === t && L.L.X.t === b, d + ' ahead, ' + y + ' to his right: right ' + (L.R.X.t && L.R.X.t.label) + ', left ' + (L.L.X.t && L.L.X.t.label));
  }
  console.log('  taken in ' + took.map((v) => v.toFixed(2)).join(', ') + ' s');
  assert.ok(Math.max(...took) < 1.6 && took[0] > 0.3);
});

check('he leans for a thing as far as his feet will bear', () => {
  const { sim, u, eye, run } = battle(); sim.handsOwn(u); run(0.2); const G = u.ownHands, V = eye(), F = { lf: [Math.cos(V.yaw), Math.sin(V.yaw)], r: [-Math.sin(V.yaw), Math.cos(V.yaw)] }, g = sim.heightAt(u.x, u.y);
  const reach = (still) => { let far = 0; for (let d = 0.3; d < 1.6; d += 0.01) { const T = [V.x + F.lf[0] * d + F.r[0] * 0.2, V.y + F.lf[1] * d + F.r[1] * 0.2, g + 1.4], q = still ? [0, 0, 0, 0] : GM.bendFor(sim, G, V, F, 1, T); if (GM.shortOf(G, V, F, 1, T, q) < 0.01) far = d; } return far; };
  const upright = reach(true), bent = reach(false); console.log('  at 1.4 m: upright ' + upright.toFixed(2) + ' m, leaning ' + bent.toFixed(2) + ' (people gain 0.42: Duncan 1990)');
  assert.ok(bent - upright > 0.2 && bent - upright < 0.45);
  const h = GM.hipsOf(G, [1, 0, 0, 0]); assert.ok(h[0] < -0.1, 'his hips go back as he bends: ' + h[0]);
});

check('a knife by its handle or its flats, never the edge; a bottle put down stands', () => {
  const { sim, u, hold, x0, y0 } = battle(), kinds = new Set();
  for (const k of [0.1, 0.3, 0.6, 0.9]) {
    sim.handsOwn(u, false); for (const t of (sim.things || []).slice()) sim.thingRemove(t);
    const B = sim.propTable({ x: x0 + 1.2, y: y0, yaw: 0 }, 'knives'), at = B.stand; for (const t of B.things) sim.thingRemove(t);
    const t = sim.propAdd('knife', { x: B.table.px - 0.1, y: B.table.py + 0.1, z: B.table.pz + 0.2, yaw: 0.6 }), still = () => { hold(); u.x = at.x; u.y = at.y; u.angle = at.angle; }; still();
    const P = new Player({ S, sim, u, hold: still, hand: 'good', seed: 7919 }), L = P.L; P.look(at.angle, -0.7); P.run(1);
    const a = t.hilt.a, e = [0, 1, 2].map((i) => (t.blade.tip ? t.blade.b : t.blade.a)[i] - a[i]), o = [0, 1, 2].map((i) => a[i] + e[i] * k), R = t.R;
    P.lookAt([0, 1, 2].map((i) => [t.px, t.py, t.pz][i] + R[i * 3] * o[0] + R[i * 3 + 1] * o[1] + R[i * 3 + 2] * o[2])); P.run(0.1); P.click('R'); P.run(1.6);
    assert.equal(L.R.X.t, t, 'taken ' + k + ' of the way to its point'); kinds.add((k < 0.4 ? 'handle ' : 'blade ') + (L.R.X.kind === 'wrap' ? 'wrap' : 'by its flats'));
  }
  assert.equal((u.wounds || []).length, 0, 'no cut'); assert.deepEqual([...kinds].sort(), ['blade by its flats', 'handle wrap']);
  for (const t of (sim.things || []).slice()) sim.thingRemove(t); sim.handsOwn(u, false);
  const B = sim.propTable({ x: x0 + 1.2, y: y0, yaw: 0 }, 'bottles'), at = B.stand, still = () => { hold(); u.x = at.x; u.y = at.y; u.angle = at.angle; }, t = B.things[0]; still();
  const P = new Player({ S, sim, u, hold: still, hand: 'good', seed: 7 }), L = P.L; P.look(at.angle, -0.7); P.run(1); P.lookAt([t.px, t.py, t.pz]); P.run(0.1); P.click('R'); P.run(1.4); assert.equal(L.R.X.t, t);
  P.lookAt([B.table.px - 0.05, B.table.py, B.table.pz + B.table.box[5] + B.table.box[2]]); P.run(0.2); P.click('R'); P.run(1.8);
  const h = t.hilt, up = [0, 1, 2].map((i) => h.a[i] - h.b[i]), l = Math.hypot(...up); assert.ok(!t.held && (t.R[6] * up[0] + t.R[7] * up[1] + t.R[8] * up[2]) / l > 0.95, 'the bottle stands on its foot');
});

check('as quick as he can look: two things in one hand, and one set down', () => {
  /* his look goes over in one stroke of the pointer, a short one puts it right, and the button comes with the end of that (it was read as a flick: he threw away what he
     had, two times in three) */
  const { sim, u, hold, x0, y0 } = battle(); let both = 0, n = 0, put = 0;
  for (const side of ['R', 'L']) for (const [gap, off] of [[0, 0], [0.1, 0.03], [0.25, -0.03]]) {
    sim.handsOwn(u, false); for (const t of (sim.things || []).slice()) sim.thingRemove(t);
    const B = sim.propTable({ x: x0 + 1.2, y: y0, yaw: 0 }, 'juggle'), at = B.stand, still = () => { hold(); u.x = at.x; u.y = at.y; u.angle = at.angle; }; still();
    const P = new Player({ S, sim, u, hold: still, hand: 'sure', seed: 1 }), H = P.L[side], has = (t) => H.X.t === t || !!H.X.tuck && H.X.tuck.t === t; P.look(at.angle, -0.7); P.run(1);
    const glance = (p, by, T) => { const V = P.view(), a = Math.atan2(p[1] - V.y, p[0] - V.x) - V.yaw + (by || 0), b = Math.atan2(p[2] - V.z, Math.hypot(p[0] - V.x, p[1] - V.y)) - V.pitch; P.stroke(P.t + T / 2, Math.atan2(Math.sin(a), Math.cos(a)) / 0.0021, -b / 0.0021, T, true); P.run(T); };
    const go = (p, by, then) => { glance(p, by + 0.09, 0.19); glance(p, by, 0.07); P.press(side, true, P.t); P.press(side, false, P.t + 0.03); P.run(0.04 + then); }, mid = (t) => [t.px, t.py, t.pz], [a, b] = B.things;
    go(mid(a), off, gap); go(mid(b), off, 1.2); n++; if (has(a) && has(b)) both++;
    const t = H.X.t; if (!t) continue; for (const q of B.things) if (!q.held) sim.thingRemove(q);
    const top = B.table.pz + B.table.box[5] + B.table.box[2], spot = [B.table.px, B.table.py, top]; go(spot, 0, 0.02); glance([u.x + 5 * Math.cos(at.angle), u.y + 5 * Math.sin(at.angle), top + 1.2], 0, 0.19); P.run(1.2);
    if (!t.held && Math.hypot(t.px - spot[0], t.py - spot[1]) < 0.1 && t.pz > top && t.pz < top + 0.2) put++;
  }
  console.log('  both had ' + both + ' of ' + n + ', set down where he looked ' + put + ' of ' + n); assert.ok(both === n && put >= n - 1);
});

/* a crate of 6 kg before his feet */
const crate = (sim, u) => { const a = u.facing || 0, x = u.x + Math.cos(a) * 0.62, y = u.y + Math.sin(a) * 0.62; return sim.thingAdd('crate', { x, y, z: sim.heightAt(x, y) + 0.16, yaw: a + 1.57, pitch: 0, roll: 0 }, { l: 0.4, w: 0.3, h: 0.3, m: 6, label: 'Crate' }); };

check('he comes up with the crate, and leaves the lift off for a gun', () => {
  const { sim, u, run } = battle(), t = crate(sim, u); run(0.6); const g = sim.heightAt(u.x, u.y), z0 = t.pz - g, bend = [];
  assert.ok(sim.handsStart(u, 'lift', { thing: t }) > 0); run(4, () => { const p = S.handsPoseAt(sim, u, sim.time); if (u.carry && p) bend.push([t.pz - g, p.stoop]); return !!u.hands || bend.length && bend[bend.length - 1][1] > 0.001; });
  const top = bend[bend.length - 1][0], mid = bend.find((q) => q[0] > (z0 + top) / 2), last = bend.find((q) => q[1] < 0.02);
  console.log('  the crate ' + z0.toFixed(2) + ' m up on the ground, ' + top.toFixed(2) + ' carried; half way he is bent ' + mid[1].toFixed(2) + ', upright with it at ' + last[0].toFixed(2));
  assert.ok(mid[1] > 0.3 && mid[1] < 0.8 && last[0] > z0 + 0.8 * (top - z0));
  sim.playerLetFall(u); run(1.2); assert.ok(!u.carry && t.pz - g < 0.3);
  if (u._handsHeld.long !== 'hand') { sim.handsGun(u); run(1.5); }
  const t2 = crate(sim, u); run(0.5); assert.ok(sim.handsStart(u, 'lift', { thing: t2 }) > 0); run(4, () => !(u.carry && t2.pz - g > 0.35));
  const k = sim.handsLeave(u); if (u.carry) sim.playerLetFall(u); const T = sim.handsGun(u); assert.ok(k > 0 && !u.carry && T > 0 && T < 1.3, 'left off, bent ' + k + ', the rifle in ' + T); sim.handsRise(u, k); run(T + 0.4);
  assert.ok(S.handsHeld(u).long === 'hand' && !u.hands && t2.pz - g < 0.3 && !t2.held);
});

check('his pistol put away for a lift and drawn again, his rifle left on its sling', () => {
  const { sim, u, run } = battle(); sim.switchWeapon(u, 'secondary'); run(2.5); assert.equal(S.handsHeld(u).pistol, 'hand'); const t = crate(sim, u); run(0.5);
  let both = 0; const see = () => { const H = S.handsHeld(u); if (u.carry && H.pistol === 'hand') both++; return !!u.hands || !u.carry; };
  assert.ok(sim.handsStart(u, 'lift', { thing: t }) > 0); run(5, see); assert.ok(u.carry && !both, 'a crate in his arms and a pistol in his hand');
  const a = u.facing || 0; assert.ok(sim.handsStart(u, 'put', { at: u.carry.to = { x: u.x + Math.cos(a) * 0.6, y: u.y + Math.sin(a) * 0.6, z: sim.heightAt(u.x, u.y) + 0.16 } }) > 0); run(5);
  assert.deepEqual([S.handsHeld(u).long, S.handsHeld(u).pistol, u.activeSlot, !!u.carry], ['hang', 'hand', 'secondary', false]);
  const p = sim.handsTakeWeapon(u, null, { R: true }); assert.ok(p && p.kind === 'pistol', 'the pistol a thing in his hand'); sim.handsOwn(u); u.ownHands.R.want = false; GM.letGo(sim, u.ownHands.R); run(0.8);
  sim.handsOwn(u, false); sim.switchWeapon(u, 'primary'); run(2.5); assert.equal(sim.switchWeapon(u, 'secondary'), false, 'thrown away, it is not drawn');
});

check('he changes his mind between his guns, and has the first one back', () => {
  const { sim, u, run } = battle(); sim.switchWeapon(u, 'secondary'); let n = 0; run(2, () => !(u.hands && ++n > 6 && sim.handsBetween(u)));
  assert.ok(u.hands && u.activeSlot !== 'secondary', 'neither gun in his hands'); assert.ok(sim.handsLeave(u) >= 0 && !u.hands, 'the change left off at once');
  sim.handsGate(u); const T = run(3, () => u.hands || S.handsHeld(u).long !== 'hand'); console.log('  the rifle back in his hands in ' + T.toFixed(2) + ' s');
  assert.ok(T < 0.9 && S.handsHeld(u).pistol === 'holster'); assert.ok(!sim.handsBetween(u), 'and that is that');
});

check('three things in the air, and he walks on', () => {
  const { sim, u } = battle(), x = u.x, y = u.y; let go = 0; const hold = () => { u.path = []; sim.playerMove(u, 0.8 * go, 0, 'walk'); u.posture = 'stand'; u.stanceOrder = 'stand'; };
  const P = new Player({ S, sim, u, hold, hand: 'good', seed: 11 }), L = P.L; P.look(u.angle || 0, 0.1); P.run(0.3);
  const give = (w, H) => { const X = H.X; if (X.t) GM.tuckAway(sim, X); const t = sim.propAdd(w, { x: X.p[0], y: X.p[1], z: X.p[2] }); t.asleep = false; X.want = true; GM.take(sim, u, X, t, { at: [0, 0, 0], kind: 'wrap', N: 440, axis: null, r: t.rad * 0.7, con: null, twist: 17, mu: 0.85 }); H.kept = true; H.mode = 'hold'; P.run(0.2); };
  give('ball', L.L); give('cube', L.R); give('tetra', L.R); P.run(0.5); go = 1; P.juggle(7); const thrown = L.log.filter((e) => e.what === 'thrown').length, caught = L.log.filter((e) => e.what === 'caught').length;
  console.log('  ' + thrown + ' thrown, ' + caught + ' caught, ' + Math.hypot(u.x - x, u.y - y).toFixed(1) + ' m walked');
  assert.ok(thrown >= 6 && caught >= thrown - 2 && Math.hypot(u.x - x, u.y - y) > 2);
});

check('his hands do not hop: a change of gun, and a hand another thing moves than did', () => {
  globalThis.window = globalThis; for (const f of ['ragdoll.js', 'kit-draw.js', 'hand-mesh.js']) require(path.join(TREE, f));
  const RD = globalThis.CinderRagdoll, J = RD.J, { sim, u, run } = battle(), out = new Float32Array(RD.JOINTS * 3); let w = 0;
  for (const slot of ['secondary', 'primary']) {
    const rec = []; let n = 0; sim.switchWeapon(u, slot);
    run(4, () => { if (!u.hands) n++; const H = S.handsPoseAt(sim, u, sim.time), hc = S.carryOf(sim, u, sim.time); RD.livingPose(out, { x: 0, y: 0, g: 0, facing: 0, legs: null, posture: 'stand', moving: false, strideScale: 0, pace: 'walk', phase: 0, weapon: u.weapon, weaponId: u.weaponId, hands: H, hc: H ? hc : hc === 'high' || hc === 'aim' ? 'patrol' : hc, aiming: false }); rec.push(['rHa', 'lHa'].map((k) => [0, 1, 2].map((j) => out[J[k] * 3 + j]))); return n < 12; });
    for (let i = 2; i < rec.length; i++) for (const k of [0, 1]) w = Math.max(w, Math.hypot(...[0, 1, 2].map((j) => rec[i][k][j] - 2 * rec[i - 1][k][j] + rec[i - 2][k][j])));
  }
  /* the drawn hand: going at 1 m/s by the one, and then 40 cm away by the other */
  const who = {}, HM = globalThis.CinderHandMesh, at = []; const pose = (src, p) => ({ src, side: 1, p, f: [1, 0, 0], n: [0, 0, 1], grip: 'open', close: 0.3 }), to = [0.73, 0.05, 1.1];
  for (let i = 0; i < 70; i++) { const t = i / 60, own = i < 20; at.push(HM.hand(pose(own ? 'own' : 'act', own ? [t, 0, 1] : to), who, 10 + t).p.slice()); }
  let v = 0; for (let i = 5; i < at.length; i++) v = Math.max(v, Math.hypot(...[0, 1, 2].map((j) => at[i][j] - 2 * at[i - 1][j] + at[i - 2][j])));
  const end = at[at.length - 1], there = HM.hand(pose('act', to), {}, 10).p, off = Math.hypot(...[0, 1, 2].map((j) => end[j] - there[j])); console.log('  a change of gun ' + (w * 100).toFixed(1) + ' cm a picture, off its way (50 before); a hand sent elsewhere ' + (v * 100).toFixed(1) + ', and there within ' + (off * 1000).toFixed(0) + ' mm');
  assert.ok(w < 0.08 && v < 0.035 && off < 0.01);
});

check('nor when a throw gives them back to him, bent after it as he is', () => {
  const { sim, u, hold } = battle(), P = new Player({ S, sim, u, hold, hand: 'sure', seed: 3 }); P.look(u.angle || 0, -0.8); P.run(0.5);
  const X = u.ownHands.R, a = u.facing || 0, t = sim.propAdd('ball', { x: X.p[0], y: X.p[1], z: X.p[2] }); t.asleep = false; X.want = true; GM.take(sim, u, X, t, { at: [0, 0, 0], kind: 'wrap', N: 200, axis: null, r: 0.03, con: null, twist: 10, mu: 0.8 }); P.run(0.3);
  const T = sim.throwFrom(u, 'R', { at: { x: u.x + 2 * Math.cos(a), y: u.y + 2 * Math.sin(a), z: sim.heightAt(u.x, u.y) }, exact: true }), rec = []; let last = -1, h = 0; assert.ok(T && !T.why, T && T.why);
  P.run(2, () => { if (sim.time > last && T.released && u.ownHands) { rec.push(X.p.slice()); last = sim.time; if (T.own.freed == null && rec.length > 2) rec.shift(); } return false; });
  for (let i = 2; i < rec.length; i++) h = Math.max(h, Math.hypot(...[0, 1, 2].map((j) => rec[i][j] - 2 * rec[i - 1][j] + rec[i - 2][j])));
  console.log('  ' + (h * 100).toFixed(1) + ' cm a step, off its way (67 before)'); assert.ok(T.own.freed != null && rec.length > 30 && h < 0.1);
});

console.log(pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
