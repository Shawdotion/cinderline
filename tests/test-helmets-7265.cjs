/* Helmets 7.265: a man's helmet as a thing (helmets.ts), drawn as it is (helmet-mesh.ts) on a head of a man's size with his
   ears (head-style-toynose.ts). Shape and direction:
   - his army's helmet: the type its card names (a high-cut on the Compact and Meridian, the Fifth's low helmet with its valley
     band, Zarechye's round one, the Establishment's full cut, the Whistle's found ones), and what is on it by its issue
   - its shell cut where its type is cut: a high-cut leaves his ear open, a full cut, a steel pot's bowl and a Stahlhelm's skirt
     come over it; every brim over his brow; every shell clear of his head by its pads
   - a round meets it where it strikes over the rim (body-armour.ts helmetAt): in front, his face is open and his crown is
     not; from the side at his temple a high-cut is open where a full cut is not; lying, his crown is toward the round
   - his load and his head room are his own helmet's: a high-cut with its rails and battery case heavier than a bare steel
     pot; its crown over his head what a car's roof leaves room for
   - drawn: his head a man's size with ears, the shell over it, the head under it hidden, goggles down before his eyes
   - switched off: the share, the cup and 1.4 kg, as 7.261
   node tests/test-helmets-7265.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, HM = S.helmetModel, HEAD = S.headShape;
let pass = 0, fail = 0;
const test = (name, fn) => { try { fn(); pass++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + '\n     ' + (e && e.stack || e)); } };
const battle = (a, b, seed = 3) => { S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', fires: 'off', drones: 0, factions: [a, b], mode: 'skirmish', mapSize: 240, squads: 4, armour: 'none', transport: 'none', fireSupport: 'none' }; return new S(seed); };
const helmeted = (s, team) => s.units.filter((u) => u.team === team && !u.vehicle && u.headgear === 'helmet' && u.armour && u.armour.helmet);

test('his army\'s helmet: the type its card names, and what is on it by its issue', () => {
  const want = { coalition: 'highcut', federation: 'round', legion: 'midcut', meridian: 'highcut', baseline: 'fullcut' };
  for (const [a, b] of [['coalition', 'federation'], ['legion', 'meridian'], ['baseline', 'militia']]) {
    const s = battle(a, b);
    for (const [k, team] of [[a, 0], [b, 1]]) {
      const men = helmeted(s, team); assert.ok(men.length >= 4, k + ': men in helmets');
      const D = men.map((u) => S.helmetOf(u, s));
      if (want[k]) assert.ok(D.every((d) => d.type === want[k]), k + ' wears ' + want[k]);
      else { const t = new Set(D.map((d) => d.type)); assert.ok([...t].every((x) => ['ssh68', 'round', 'fullcut'].includes(x)), 'the Whistle wears what it found'); }
      if (k === 'coalition') assert.ok(D.every((d) => d.att.shroud && d.att.rails && d.finish === 'cover'), 'a goggles mount on every one, rails, a cover');
      if (k === 'meridian') assert.ok(D.every((d) => d.att.bungee), 'Meridian\'s retention');
      if (k === 'legion') assert.ok(D.every((d) => d.att.valley), 'the valley band round the Fifth\'s');
      if (k === 'militia') assert.ok(D.every((d) => d.finish === 'paint'), 'no covers on found helmets');
      for (const d of D) { assert.ok(['S', 'M', 'L', 'XL'].includes(d.size) && d.k > .9 && d.k < 1.15, 'a size that fits his head'); assert.equal(!!d.device, !!(d.att.shroud && men[D.indexOf(d)].nightSight)); }
    }
  }
});

test('its shell cut where its type is cut: over or above his ear, over his brow, clear of his head', () => {
  const earTop = HEAD.ear.z + HEAD.ear.h / 2, earFoot = HEAD.ear.z - HEAD.ear.h / 2, side = Math.PI / 2;
  const G = (t) => HM.shellOf(t, 1);
  assert.ok(G('highcut').rim(side) > earTop + .03, 'a high-cut is cut away well over his ear');
  assert.ok(G('midcut').rim(side) > earTop - .005 && G('midcut').rim(side) < earTop + .015, 'a mid-cut over the top of it');
  for (const t of ['fullcut', 'stahlhelm']) assert.ok(G(t).rim(side) < (earTop + earFoot) / 2, t + ' comes down over it');
  for (const t of Object.keys(HM.types)) {
    const g = G(t); assert.ok(g.rim(0) > HEAD.brow, t + ': its brim over his brow');
    assert.ok(g.rim(Math.PI) < g.rim(0), t + ': lower behind than in front');
    /* his head inside it by its pads: the shell's inside over his head everywhere it covers */
    const RA = HEAD.RA, B0 = HEAD.B0;
    for (let i = 0; i < 24; i++) { const phi = i / 24 * 2 * Math.PI; for (let z = g.rim(phi) + .01; z < g.top - .02; z += .01) {
      const q = 1 - ((z - B0[2]) / RA[2]) ** 2; if (q <= 0) continue;
      const rh = 1 / Math.sqrt((Math.cos(phi) / RA[0]) ** 2 + (Math.sin(phi) / RA[1]) ** 2) * Math.sqrt(q);
      assert.ok(g.r(phi, z) - g.t > rh + .008, t + ' clear of his head at ' + (phi * 57.3).toFixed(0) + ' deg, ' + (z * 100).toFixed(0) + ' cm'); } }
  }
});

test('a round meets it where it strikes over the rim: his face open, his crown not; a high-cut open at his temple', () => {
  const s = battle('coalition', 'baseline');
  const hc = helmeted(s, 0)[0], fc = helmeted(s, 1)[0];
  for (const u of [hc, fc]) { u.posture = 'stand'; u.angle = 0; u.facing = 0; u.head = 0; }
  const box = (u) => s.bodyVolumes(u).find((b) => b.region === 'brain');
  const at = (u, f, l, zf, from) => { const b = box(u); return { kind: 'bullet', x: b.x + f * b.w / 2, y: b.y + l * b.d / 2, z: b.z + b.h * zf, vx: -Math.cos(from) * 800, vy: -Math.sin(from) * 800, vz: 0 }; };
  const L = S.helmetLayerAt;
  assert.equal(L(s, hc, at(hc, 1, 0, .4, 0), S.helmetOf(hc, s)), false, 'his face, in front, under the brim');
  assert.equal(L(s, hc, at(hc, 1, 0, .93, 0), S.helmetOf(hc, s)), true, 'his crown, in front');
  assert.equal(L(s, hc, at(hc, 0, 1, .62, Math.PI / 2), S.helmetOf(hc, s)), false, 'his temple under a high-cut');
  assert.equal(L(s, fc, at(fc, 0, 1, .62, Math.PI / 2), S.helmetOf(fc, s)), true, 'his temple under a full cut');
  assert.equal(L(s, fc, at(fc, -1, 0, .5, Math.PI), S.helmetOf(fc, s)), true, 'the back of his head under a full cut\'s skirt');
  hc.posture = 'prone'; const bp = box(hc);
  assert.equal(L(s, hc, { kind: 'bullet', x: bp.x + bp.w / 2, y: bp.y, z: bp.z + bp.h * .5, vx: -800, vy: 0, vz: 0 }, S.helmetOf(hc, s)), true, 'lying, his crown toward a round from in front');
});

test('his load and his head room are his own helmet\'s', () => {
  const s = battle('coalition', 'militia');
  const hc = helmeted(s, 0)[0], pot = helmeted(s, 1).find((u) => S.helmetOf(u, s).type === 'ssh68') || helmeted(s, 1)[0];
  const a = S.helmetOf(hc, s), b = S.helmetOf(pot, s);
  assert.ok(a.kg > b.kg && a.kg > 1.4 && a.kg < 2.6, 'a high-cut with its rails and fittings heavier than a bare steel pot (' + a.kg + ' against ' + b.kg + ' kg)');
  assert.equal(S.helmetKg(hc, s), a.kg); assert.ok(Math.abs(S.armourKg(hc, s) - (S.carrierOf(hc, s).kg + a.kg)) < 1e-9, 'in his armour\'s weight');
  for (const u of [hc, pot]) { const c = S.helmetCrown(u, s); assert.ok(c > .015 && c < .07, 'a crown of a helmet\'s height over his head'); }
  /* seated under a saloon's roof, his helmet's top under it */
  const AB = S.aboardModel, v = s.makeVehicle(0, 'saloon', { x: 60, y: 60, angle: 0 }, 'test-saloon'); s.ensureVehicle(v);
  const B = s.bodyOf(hc), c = { passenger: true, seat: 1, side: 1, row: 0, station: '', unitId: hc.id, _rideB: { stature: B.stature, hip: B.seg && B.seg.hipH || .53 * B.stature } };
  v.occupants = [c]; const o = s.aboardSite(v, c, null, {}), cab = s.vehicleClass(v).cab;
  const top = o.z + AB.crownOf(c._rideB, hc) * Math.cos(Math.max(o.recline || 0, o.stoop || 0));
  assert.ok(top <= cab.roof - .015, 'his helmet under the roof (' + (100 * (cab.roof - top)).toFixed(1) + ' cm)');
});

test('drawn: a head of a man\'s size with his ears, the shell over it, goggles down before his eyes', () => {
  globalThis.window = globalThis;
  for (const f of ['head-mesh.js', 'head-style-toynose.js', 'helmet-mesh.js']) require(path.join(TREE, f));
  const HMs = globalThis.CinderHeadMesh, s = battle('coalition', 'federation', 4);
  const u = helmeted(s, 0)[0]; u.nightSight = true; delete u._helmetC;
  const draw = (o) => { const T = []; const K = { col: (h) => h, shade: (c) => c, MAT_CLOTH: 0, tri: (a, b, c, col) => T.push([a, b, c, col]) }; HMs.styles.toynose.draw(K, Object.assign({ c: [0, 0, 0], up: [0, 0, 1], fwd: [1, 0, 0], r: .11, skin: '#d4a985', hair: '#333', gearCol: '#665', gearCol2: '#443', face: { at: [.2, 0, -.04], r: .075, col: '#e0b898' } }, o)); return T; };
  const bare = draw({ gear: 'bare' }), w = (T) => { let lo = 9, hi = -9; for (const t of T) for (const p of t.slice(0, 3)) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); } return hi - lo; };
  assert.ok(w(bare) > .19 && w(bare) < .24, 'his head and ears ' + (w(bare) * 100).toFixed(1) + ' cm across (the ball was 21.4 without ears)');
  const H = S.helmetOf(u, s), down = draw({ gear: 'helmet', helmet: H, nvg: 'down', lod: 'near' });
  for (const t of down) for (const p of t.slice(0, 3)) assert.ok(p.every(Number.isFinite), 'every corner finite');
  assert.ok(w(down) > .21 && w(down) < .30, 'the helmet wider than his head by its pads and shell');
  const ahead = down.filter((t) => t.slice(0, 3).every((p) => p[0] > .16 && Math.abs(p[2] + .012) < .04)).length;
  assert.ok(ahead > 20, 'his goggles before his eyes (' + ahead + ' triangles)');
  const mid = draw({ gear: 'helmet', helmet: H, nvg: '-', lod: 'mid' }), near = draw({ gear: 'helmet', helmet: H, nvg: '-', lod: 'near' });
  assert.ok(mid.length < near.length * .75, 'a man a few pixels across in fewer triangles');
});

test('switched off: the share of hits, the cup and 1.4 kg, as 7.261', () => {
  const s = battle('coalition', 'federation'), u = helmeted(s, 0)[0];
  HM.on = false;
  try { assert.equal(S.helmetOf(u, s), null); assert.equal(S.helmetKg(u, s), 1.4); }
  finally { HM.on = true; }
});

console.log(pass + ' passed, ' + fail + ' failed');
if (fail) process.exit(1);
