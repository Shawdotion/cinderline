/* As it stands 7.97: a round meets a hull on the chassis as it stands (battlefield.js S.boxYaw, S.turnedHullModel; armor.js
   vehicleFace) and breaks what lies where it struck (hull-plan.ts, S.hullPlanModel; armor.js vehicleImpact). Shape and
   direction, not numbers.
   node tests/test-hulls-797.cjs   (TREE=<dir> for another tree; about a minute) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, TH = S.turnedHullModel, HP = S.hullPlanModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
/* a Basilisk standing on bare ground at about 2.3 rad, held still */
const make = (seed) => {
  S.settings = { mode: 'sandbox', mapSize: 240, environment: 'barren', fires: 'off', drones: 0 };
  const s = new S(seed), v = s.makeVehicle(1, 'tank', { x: 120, y: 120, angle: 2.3 }, 'tgt'); v.path = []; v.fireHold = 1e9;
  for (let i = 0; i < 24; i++) s.step(1 / 30);
  s.ensureVehicle(v);
  return { s, v };
};
/* a 7.62 round at the hull point (f forward, r right, z over its datum), coming along (df, dr) in the hull's frame */
const fire = (s, v, f, r, z, df, dr) => {
  const c = Math.cos(v.angle), sn = Math.sin(v.angle), ux = df * c - dr * sn, uy = df * sn + dr * c, k = Math.hypot(ux, uy), z0 = s.worldBox(v).z;
  const tx = v.x + c * f - sn * r, ty = v.y + sn * f + c * r, sp = 850;
  const p = { x: tx - ux / k * 30, y: ty - uy / k * 30, z: z0 + z, vx: ux / k * sp, vy: uy / k * sp, vz: 0, kind: 'bullet', owner: -1, team: 0, ignored: new Set(), bodyIgnored: new Set(), bounces: 0, life: 2, energy: 3351, mass: .0095, drag: 0 };
  const before = v.lastHit; s.projectiles.push(p);
  for (let i = 0; i < 4 && s.projectiles.includes(p); i++) s.updateProjectiles(.05);
  return v.lastHit !== before ? v.lastHit : null;
};

test('A round square to a turned hull\'s side meets its side, square; one beside it flies on; switched off, both meet the box square to the map', () => {
  /* (switched off: both, since the hull's solids are met in its own frame whatever its box) */
  const run = (on) => {
    TH.on = on; HP.on = on;
    try {
      const { s, v } = make(7);
      const side = [], beside = [];
      for (const f of [-3, -1.5, 0, 1.5, 3]) side.push(fire(s, v, f, 0, 1.4, 0, -1));
      for (const r of [2.3, 2.8, 3.3]) beside.push(fire(s, v, 0, r, 1.4, -1, 0));
      return { side, beside };
    } finally { TH.on = true; HP.on = true; }
  };
  const on = run(true), off = run(false);
  assert(on.side.every((h) => h && h.face === 'side' && h.cos > .99 && Math.abs(h.at.r - 1.8) < .05), 'on: ' + JSON.stringify(on.side.map((h) => h && [h.face, +h.cos.toFixed(2), h.at.r])));
  assert(on.beside.every((h) => h === null), 'a round beside the turned hull struck it');
  assert(off.side.some((h) => h && (h.face !== 'side' || h.cos < .9 || Math.abs(h.at.r) > 2)), 'switched off, the box already turned');
  assert(off.beside.some((h) => h !== null), 'switched off, no round beside the hull met its box');
});

test('What breaks is what lies where it struck: fuel beside the engine, rounds beside the driver, a road wheel or the track low on its own side; no dice', () => {
  const { s, v } = make(3);
  const at = (f, z, dr) => { const h = fire(s, v, f, 0, z, 0, dr); return h && h.location; };
  assert.equal(at(-2.2, 1.4, 1), 'fuel', 'behind the turret on the left at hull height');
  assert.equal(at(2.2, 1.4, 1), 'ammunition', 'ahead of the turret on the left (the hull\'s rounds beside the driver)');
  const low = [-2.4, -1.2, 0, 1.2, 2.4].map((f) => fire(s, v, f, 0, .45, 0, -1));
  assert(low.every((h) => h && (h.location === 'suspension' || h.location === 'track') && h.side > 0), 'low on the right: ' + JSON.stringify(low.map((h) => h && [h.location, h.side])));
  assert(low.some((h) => h.location === 'suspension') && low.some((h) => h.location === 'track'), 'the run is road wheels and the track between them');
  /* the same strike with the dice drawn on: the same part */
  const a = make(11), b = make(11); for (let i = 0; i < 37; i++) b.s.random();
  for (const f of [-2.8, -1.4, 0, 1.4, 2.8]) assert.equal(fire(a.s, a.v, f, 0, 1.2, 0, 1).location, fire(b.s, b.v, f, 0, 1.2, 0, 1).location, 'the dice chose the part at f ' + f);
  /* switched off, the table of chances as before */
  HP.on = false;
  try { const c = make(3), h = fire(c.s, c.v, -2.2, 0, 1.4, 0, 1); assert(h && !h.struck && !h.path); } finally { HP.on = true; }
});

test('The card draws what lies inside the hull and the chosen hit\'s line to the part it broke', () => {
  const { s, v } = make(5);
  const h = fire(s, v, -2.2, 0, 1.4, 0, 1);
  const sh = S.vehicleSheet(s, v);
  assert(sh.bays.some((b) => b.part === 'engine') && sh.bays.some((b) => b.part === 'fuel' && !b.turret) && sh.bays.some((b) => b.turret), 'the bays: ' + sh.bays.map((b) => b.part));
  const last = sh.hits[sh.hits.length - 1];
  assert(h && last.location === 'fuel' && last.reach && last.path && last.path[0] === 'Fuel cell', JSON.stringify(last));
  const html = S.logbookHTML(sh, { sel: sh.hits.length - 1 });
  assert(/lb-bay lb-fuel lb-reached/.test(html) && /lb-path/.test(html) && /its line in: Fuel cell/.test(html), 'the card does not draw the line in');
});

console.log(n + ' As it stands checks passed');
