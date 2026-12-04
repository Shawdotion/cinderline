/* Aboard 7.37.13: the men in a hull ride it with their bodies, gunners hold their guns, the hurt go limp. Shape and
   direction, headless, a cleared field, the battle's own steps. node tests/test-aboard-73713.cjs [tree] */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.argv[2] || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, AB = S.aboardModel, GL = S.gunLayModel, dt = 1 / 30;
let pass = 0, fail = 0;
const check = (ok, what, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + what + (detail ? ' (' + detail + ')' : '')); ok ? pass++ : fail++; };
const deg = (r) => (r * 180 / Math.PI).toFixed(1);
function field() {
  S.settings = { squads: 2, mapSize: 600, mode: 'economy' };
  const s = new S(741);
  s.objects = []; s.buildings = []; s.zones = []; s.relief = []; s._reliefIdx = null; s.rebuildSpatial();
  for (const u of s.units) { u.alive = false; u.dead = true; }
  s.vehicles = []; s.transports = [];
  s.biome = S.biomes.summer; s.roads = [{ points: [[-100, 300], [700, 300]], width: 800, surface: 'asphalt' }]; s._roadIx = null;
  if (S.chassisGround) S.chassisGround.forget(s);
  return s;
}
function put(s, key, x, y) { const v = s.makeVehicle(0, key, { x, y, angle: 0 }, key); v.path = []; v.systems = null; s.ensureVehicle(v); s.ensureOccupants?.(v); s.ensureMounts?.(v); return v; }
const run = (s, t, each) => { for (let i = 0, k = Math.round(t / dt); i < k; i++) { s.time += dt; s.chassisStep(dt); s.stepHullCrew?.(dt); s.stepAboard(dt); if (each) each(); } };

/* 1. the exact step: one step of 2h is two steps of h (a damped spring solved, not stepped) */
{
  const a = AB.osc(0.2, -1, 9, 3000, 40, 2 / 30), b0 = AB.osc(0.2, -1, 9, 3000, 40, 1 / 30), b = AB.osc(b0.x, b0.v, 9, 3000, 40, 1 / 30);
  const u = AB.osc(0.1, 0, 0.5, -20, 0, 2 / 30), w0 = AB.osc(0.1, 0, 0.5, -20, 0, 1 / 30), w = AB.osc(w0.x, w0.v, 0.5, -20, 0, 1 / 30);
  check(Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.v - b.v) < 1e-9 && Math.abs(u.x - w.x) < 1e-9 && u.x > 0.1,
    'The ride is solved exactly over a step: one step of 1/15 s is two of 1/30, ringing or falling', `${a.x.toFixed(6)} = ${b.x.toFixed(6)}; ${u.x.toFixed(6)} = ${w.x.toFixed(6)}`);
}
/* 2. a Jackal driven and braked: the men in front pitch forward, the passengers facing out lean along their side; and
      when it stands again they come back to the lean they hold */
{
  const s = field(), v = put(s, 'guntruck', 60, 300);
  v.ctl = { throttle: 1, brake: 0, steer: 0, dir: 1 }; run(s, 5);
  const kmh = v.chd.kmh, ext = new Map();
  v.ctl = { throttle: 0, brake: 1, steer: 0, dir: 0 };
  run(s, 2, () => { for (const c of v.crew) { const R = c.ride; if (!R) continue; const e = ext.get(c) || { th: -9, ph: 0 }; e.th = Math.max(e.th, R.th - (R.ref || 0)); e.ph = Math.max(e.ph, Math.abs(R.ph)); ext.set(c, e); } });
  run(s, 4);
  const drv = v.crew.find((c) => c.station === 'Driver'), pas = v.crew.find((c) => c.passenger), back = v.crew.every((c) => !c.ride || Math.abs(c.ride.th - (c.ride.ref || 0)) < 0.035 && Math.abs(c.ride.ph) < 0.035);
  check(kmh > 30 && ext.get(drv).th > 0.07 && ext.get(pas).ph > 0.07 && back,
    'A Jackal stopped hard from speed: the driver pitches forward, a passenger facing out leans along his side, and both come back once it stands', `${kmh.toFixed(0)} km/h; driver ${deg(ext.get(drv).th)} deg forward, passenger ${deg(ext.get(pas).ph)} deg to his side`);
}
/* 3. the gunner at his gun: every ring, roof and post gun's grips 0.3 m before its gunner's chest along its bearing,
      the receiver nowhere behind him, his hands on them */
{
  const s = field(), rows = [];
  for (const key of ['utility', 'guntruck', 'tank', 'carrier', 'saker']) {
    const v = put(s, key, 60, 300); run(s, 0.2);
    for (const m of v.mounts || []) {
      if (m.kind === 'coax') continue;
      /* (a gun on a fixed post measured pointed ahead: swung round, its grips circle its pivot and he turns to them) */
      if (m.arc) m.bearing = v.angle;
      const o = s.mountGrips(v, m, s.time), cls = s.vehicleClass(v);
      let cx, cy;
      if (GL.ring(cls, m)) { cx = GL.ringChest * Math.cos(o.rb); cy = GL.ringChest * Math.sin(o.rb); }
      else if ((cls.guns || []).length) { const H = s.hatchPoint(v, m.station, {}); cx = H.x; cy = H.y; }
      else { const sa = S.boardingModel.seatAt(cls, m.station, v.w || cls.w, v.d || cls.d); cx = sa[0] - 0.1; cy = sa[1]; }
      const gx = (o.lx + o.hx) / 2, gy = (o.ly + o.hy) / 2, along = (gx - cx) * Math.cos(o.rb) + (gy - cy) * Math.sin(o.rb);
      rows.push([key + ':' + m.station, along]);
    }
    s.vehicles = [];
  }
  check(rows.length >= 6 && rows.every(([, a]) => a > 0.25 && a < 0.42),
    'Every manned gun on a ring, a roof or a post has its grips before its gunner, the receiver ahead of him', rows.map(([k, a]) => k + ' ' + a.toFixed(2) + ' m').join(', '));
}
/* 4. the Jackal's commander's gun on its post: it comes round to a target ahead and to his left, and not to one behind */
{
  const s = field(), v = put(s, 'guntruck', 60, 300), m = v.mounts.find((x) => x.station === 'Commander');
  s.stepMounts?.(dt);
  const ahead = { x: 120, y: 260, alive: true }, behind = { x: 10, y: 300, alive: true };
  let laidA = false, laidB = false;
  for (let i = 0; i < 90; i++) laidA = s.layMount(v, m, ahead, dt);
  for (let i = 0; i < 90; i++) laidB = s.layMount(v, m, behind, dt);
  const rel = m.bearing - v.angle;
  check(laidA && !laidB && rel >= m.arc[0] - 1e-9 && rel <= m.arc[1] + 1e-9,
    "The Jackal's commander's gun comes round to its arc's edge and no further: ahead and left yes, behind no", `arc ${deg(m.arc[0])}..${deg(m.arc[1])} deg, held at ${deg(rel)}`);
}
/* 5. the kick: a .50 round puts the gun back on its cradle 1 to 3 cm within 15 to 35 ms, home before the next round, and
      the gunner's trunk takes his arms' share */
{
  const s = field(), v = put(s, 'utility', 60, 300), m = v.mounts[0];
  run(s, 0.5);
  const tgt = s.newInfantry ? null : null; void tgt;
  m.gunKick = null;
  const W = S.weaponProfiles.m2hb, J = (W.mass + GL.beta * W.charge) * W.speed, K = GL.MG.m2hb;
  m.gunKick = { t: s.time, J, v0: J / GL.mgKg('m2hb'), w: 2 * Math.PI * K.hz, z: K.zeta, n: 1 };
  let peak = 0, at = 0;
  for (let ms = 0; ms <= 115; ms++) { const x = GL.cradleAt(m.gunKick, ms / 1000); if (x > peak) { peak = x; at = ms; } }
  const home = Math.abs(GL.cradleAt(m.gunKick, 0.115)) < 0.002;
  const c = v.crew.find((x) => x.station === 'Gunner'), k0 = AB.stats.kicks;
  run(s, dt);
  check(peak > 0.01 && peak < 0.03 && at >= 15 && at <= 35 && home && AB.stats.kicks > k0 && c.ride && c.ride.thv < 0,
    'A .50 round sends the gun back on its cradle and home before the next, and rocks its gunner back a little', `${(peak * 100).toFixed(2)} cm at ${at} ms; J ${J.toFixed(0)} N s`);
}
/* 6. the hurt: a passenger killed on a parked Jackal goes limp in his seat and stays in it; a loader knocked out at his
      roof gun goes down into his hatch as his legs give */
{
  const s = field(), v = put(s, 'guntruck', 60, 300), t = put(s, 'tank', 90, 300);
  v.ctl = t.ctl = { throttle: 0, brake: 1, steer: 0, dir: 0 };
  run(s, 3);
  const p = v.crew.find((c) => c.passenger), ld = t.crew.find((c) => c.station === 'Loader');
  const outB = s.crewOutside(t, []).some((m) => m.c === ld);
  p.condition = 'Dead'; ld.condition = 'Unconscious';
  run(s, 0.2);
  const dropping = s.crewOutside(t, []).find((m) => m.c === ld);
  run(s, 2);
  const seated = s.crewOutside(v, []).find((m) => m.c === p), gone = !s.crewOutside(t, []).some((m) => m.c === ld);
  check(outB && dropping && dropping.limp && dropping.down > 0 && gone && seated && seated.limp && p.ride.tone < 0.05 && (p.ride.th > 0.4 || Math.abs(p.ride.ph) > 0.3),
    'A man killed in his open seat stays in it, limp; a loader knocked out up in his hatch sinks into it and is gone',
    `passenger ${deg(p.ride.th)} deg forward, ${deg(p.ride.ph)} to his side; loader down ${dropping ? dropping.down.toFixed(2) : '-'} at 0.2 s`);
}
console.log(pass + ' passed, ' + fail + ' failed');
process.exitCode = fail ? 1 : 0;
