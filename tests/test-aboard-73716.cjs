/* Aboard 7.37.16: a gun's sway in its rounds, the crew as the battle's soldiers (their kit, their wounds bleeding aboard,
   their care aboard, their bodies), men inside cabs, the eye riding. Shape and direction, headless, a cleared field.
   node tests/test-aboard-73716.cjs [tree] */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.argv[2] || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, AB = S.aboardModel, CM = S.crewMenModel, dt = 1 / 30;
let pass = 0, fail = 0;
const check = (ok, what, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + what + (detail ? ' (' + detail + ')' : '')); ok ? pass++ : fail++; };
function field(rough) {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; u.editorRemoved = true; }
  s.vehicles = []; s.transports = []; s.biome = S.biomes.summer;
  if (rough) { s.roads = []; s.heightAt = (x, y) => 0.18 * Math.sin(x / 2.3) * Math.sin(y / 1.9) + 0.12 * Math.sin(x / 5.1 + 1); }
  else s.roads = [{ points: [[-100, 300], [700, 300]], width: 800, surface: 'asphalt' }];
  s._roadIx = null; if (S.chassisGround) S.chassisGround.forget(s);
  return s;
}
function put(s, team, key, x, y) { const v = s.makeVehicle(team, key, { x, y, angle: 0 }, key + team); v.path = []; s.ensureVehicle(v); s.ensureOccupants?.(v); s.ensureMounts?.(v); v.handDriven = true; v.hand = { throttle: 0, steer: 0, brake: 0, handbrake: 1 }; return v; }
const run = (s, t, each) => { for (let i = 0, k = Math.round(t / dt); i < k; i++) { s.step(dt); if (each) each(); } };
const soldier = (s, c) => c.unitId != null ? s.unitById(c.unitId) : null;

/* 1. the sway: e = omega tau. A hull turning at 0.4 rad/s carries a gun laid ahead 0.4 tau to the side; standing, nothing;
      on bumpy ground at speed a Mule's .50 leaves its rounds degrees off */
{
  const s = field(false), v = put(s, 0, 'utility', 60, 300), m = v.mounts[0];
  run(s, 0.5); s.mountMuzzle(v, m);
  const b = v._ch, c = s.stationCrew(v, 'Gunner');
  b.asleep = false; b.wx = 0; b.wy = 0; b.wz = 0.4; if (c.ride) { c.ride.phv = 0; c.ride.sv = 0; }
  const turning = { ...AB.swayOf(s, v, m) };
  b.wz = 0; const still = { ...AB.swayOf(s, v, m) };
  const r = field(true), w = put(r, 0, 'utility', 60, 300), wm = w.mounts[0];
  let n = 0, sum = 0, n0 = 0;
  w.handDriven = true;
  run(r, 8, () => { w.hand = { throttle: 0.55, steer: 0, brake: 0, handbrake: 0 }; if (r.time > 2 && !(n0++ % 6)) { r.mountMuzzle(w, wm); const e = AB.swayOf(r, w, wm); n++; sum += Math.hypot(e.az, e.el); } });
  check(Math.abs(turning.az - 0.4 * turning.tau) < 1e-6 && Math.abs(turning.el) < 1e-6 && still.az === 0 && still.el === 0 && sum / n > 0.01,
    'A gun on the move leaves its rounds off by how far it swings in its gunner\'s reaction; a standing one not at all',
    `0.4 rad/s turn: ${(turning.az * 57.3).toFixed(2)} deg in ${turning.tau.toFixed(2)} s; bumpy ground at ${w.chd.kmh.toFixed(0)} km/h: ${(sum / n * 57.3).toFixed(2)} deg mean`);
}
/* 2. the crew are soldiers in their army's crew kit, the passengers soldiers in field kit */
{
  const s = field(false), bt = put(s, 0, 'tank', 60, 300), rt = put(s, 1, 'tank', 80, 300), jk = put(s, 0, 'guntruck', 100, 300);
  run(s, 0.3);
  const crew = (v) => v.crew.filter((c) => !c.passenger).map((c) => soldier(s, c));
  const blue = crew(bt), red = crew(rt), jkc = crew(jk), pas = jk.crew.filter((c) => c.passenger).map((c) => soldier(s, c));
  const ok = blue.every((u) => u && !u.alive && u.mounted === bt.id && u.headgear === 'crewhelm' && u.armour && u.armour.helmet && !u.armour.plate && u.crewDress) &&
    red.every((u) => u && u.headgear === 'padded' && !(u.armour && u.armour.helmet)) &&
    jkc.every((u) => u && !u.crewDress) && pas.every((u) => u && u.mounted === jk.id);
  check(ok && blue[0].person === bt.crew[0],
    'Each crewman is a soldier seated at his station, in his army\'s crew kit (the padded helmet stops nothing); a gun truck\'s crew and the passengers in field kit',
    `blue ${blue[0].headgear} ${blue[0].armour.helmet.limit} J, red ${red[0].headgear}, Jackal ${jkc[0].headgear}; ${pas.length} passengers`);
}
/* 3. a hit aboard is one wound on his soldier, counted once, and he or a mate dresses it out of a fight */
{
  const s = field(false), v = put(s, 0, 'tank', 60, 300);
  run(s, 0.5);
  const cm = v.crew.find((c) => c.station === 'Commander'), U = soldier(s, cm), w0 = s.casualtyStats.wounded;
  s.injureCrew(v, v.crew.indexOf(cm), 0.45, 'spall', null);
  run(s, 40);
  check(U.wounds.length === 1 && s.casualtyStats.wounded - w0 === 1 && U.wounds[0].control > 0 && CM.stats.aid + CM.stats.selfAid > 0,
    'A man hit in his vehicle has one wound on his soldier, counted once, and it is dressed aboard',
    `${U.wounds.length} wound (${U.wounds[0].region}, ${U.wounds[0].vessel}), control ${U.wounds[0].control.toFixed(2)}`);
}
/* 4. bleeding out in his seat in a fight (nobody free to tend him): out, then dead, there and not on the ground; and a
      knocked-out hull's able men climb out as the same soldiers, its dead stay in it */
{
  const s = field(false), v = put(s, 0, 'guntruck', 60, 300);
  run(s, 0.5);
  const p = v.crew.find((c) => c.passenger), U = soldier(s, p);
  s.injureCrew(v, v.crew.indexOf(p), 0.3, 'a round through the side', null);
  s._woundCtx = { vessel: 'arterial' }; s.addWound(U, 'legs', 1.2, 'arterial bleed', 0, null); s._woundCtx = null;
  let outAt = null;
  run(s, 240, () => { v.seen = [1]; v.mountFiredAt = s.time; if (outAt == null && p.condition === 'Unconscious') outAt = s.time; });
  const dead = p.condition === 'Dead' && U.dead && !U.alive && U.mounted === v.id;
  const drv = v.crew.find((c) => c.station === 'Driver'), D = soldier(s, drv);
  s.knockOutVehicle(v, 'test');
  run(s, 6);
  check(outAt != null && dead && D.alive && D.mounted == null && !U.alive && U.dead,
    'Bleeding with nobody free to tend him he loses consciousness and dies in his seat; knocked out, the driver gets out as himself and the dead man stays',
    `out at ${outAt && outAt.toFixed(0)} s, ${p.condition}; driver ${D.id} ${D.alive ? 'out' : 'in'}`);
}
console.log(pass + ' passed, ' + fail + ' failed');
process.exitCode = fail ? 1 : 0;
