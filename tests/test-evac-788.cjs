/* Every man out 7.88: the evacuation taken further. Shape and direction, on scenes set up in the overrun base of seed 7:
   a driver's nerve, a passenger to a dead driver's wheel, a vehicle stopping for a man on foot, a casualty carried to a
   vehicle and lifted in. node tests/test-evac-788.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('path'), fs = require('fs');
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
const S = CinderSim.Simulation, X = S.evacuate;
/* (The base 7.92) THE BASE lays a camp now (camp.ts); these check the evacuation itself, from its own base, which is still the
   base where no ground will take a camp */
if (S.campModel) S.campModel.on = false;
let pass = 0, fail = 0;
const ok = (name, c, why) => { if (c) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name + (why ? ': ' + why : '')); } };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/* the base of seed 7, the call made at once; the men stopped where they stand, so only the scene set up moves */
function base() {
  S.settings = { aiProfile: 'tactical', mode: 'skirmish', scenario: 'none', compactLayout: '', mapSize: 480, timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural',
    environment: 'woodland', fires: 'off', drones: 0, factions: ['coalition', 'machines'], foundryYear: 'four', squadsBlue: 4, squadsRed: 12, armour: 'none',
    transport: 'none', fireSupport: 'none', sides: { 1: { transport: 'none' } }, evacuation: true, evacuateAt: 1 };
  const s = new S(7); s.setAutoplay(true);
  for (const m of s.units) if (m.team === 1) { m.alive = false; m.editorRemoved = true; }
  s.resolveObjectives = function () { }; s.checkBreakOff = function () { };
  for (let i = 0; i < 45; i++) s.step(1 / 30);
  return s;
}
const parkOf = (s, kind) => s.evac.park.map((id) => s.vehicles.find((v) => v.id === id)).filter((v) => v && s.vehicleClass(v).key === kind);
const driverRec = (v) => v.crew.find((c) => c.station === 'Driver' && !c.passenger);
/* put a man at a vehicle's wheel, out of the evacuation's plan */
function seat(s, v, u) { s.evac.men.delete(u.id); u.mountTarget = null; s.placeMount(u, v, true); v.placeEmpty = false; s.evac.men.set(u.id, { v: v.id, driver: true, at: s.time }); }

/* 1. the nerve */
{
  const s = base(), [a, b] = parkOf(s, 'truck').concat(parkOf(s, 'saloon')).slice(0, 2);
  const men = s.units.filter((u) => u.alive && u.team === 0 && !u.mounted).slice(0, 2);
  seat(s, a, men[0]); seat(s, b, men[1]);
  const pa = s.ensurePerson(men[0]), pb = s.ensurePerson(men[1]);
  pa.traits.composure = 0.2; pa.traits.caution = 0.85; pb.traits.composure = 0.85; pb.traits.caution = 0.2;
  pa.stress = pb.stress = 0.3; pa.training = pb.training = 0.6; pa.traits.discipline = pb.traits.discipline = 0.5;
  let ta = null, tb = null;
  for (let k = 0; k < 600 && (ta == null || tb == null); k++) {
    a.suppression = b.suppression = 0.5;
    X.strain(s, a, 0.05); X.strain(s, b, 0.05);
    if (ta == null && X.nerveGone(s, a, 0, 0)) ta = k * 0.05;
    if (tb == null && X.nerveGone(s, b, 0, 0)) tb = k * 0.05;
  }
  ok('Under the same fire a nervous driver\'s nerve goes before a composed one\'s (his stress by the battle\'s own law, his own breaking point)',
    ta != null && tb != null && ta < tb && ta > 2 && tb < 30, JSON.stringify({ nervous: ta, composed: tb }));
}

/* 2. a passenger to a dead driver's wheel */
{
  const s = base(), v = parkOf(s, 'truck')[0];
  const men = s.units.filter((u) => u.alive && u.team === 0 && !u.mounted).sort((p, q) => dist(p, v) - dist(q, v));
  const drv = men[0], pas = men[1];
  seat(s, v, drv); s.evac.men.delete(pas.id); pas.mountTarget = null; s.takeSeat(v, pas);
  X.go(s, v, 'test');
  driverRec(v).condition = 'Dead';
  X.wheelDown(s, v);
  const out = !pas.mounted && pas.alive, body = drv.dead && !drv.mounted && dist(drv, s.placeDoor(v, 'driver')) < 1;
  let took = false;
  for (let i = 0; i < 30 * 25 && !took; i++) { s.step(1 / 30); took = driverRec(v).unitId === pas.id; }
  ok('His driver killed at the wheel, a passenger climbs out and takes it; the dead man is left beside the cab',
    out && body && took && v.evac === 'waiting' || out && body && took && v.evac === 'going', JSON.stringify({ out, body, took, evac: v.evac }));
}

/* 3. a vehicle on its way stops for a man on foot */
{
  const s = base(), v = parkOf(s, 'truck')[0];
  const men = s.units.filter((u) => u.alive && u.team === 0 && !u.mounted).sort((p, q) => dist(p, v) - dist(q, v));
  seat(s, v, men[0]);
  X.go(s, v, 'test');
  for (let i = 0; i < 30 * 4; i++) s.step(1 / 30);
  const w = men[men.length - 1], a = v.angle || 0;
  s.evac.men.set(w.id, { v: null, foot: true }); w.mountTarget = null;
  w.x = v.x + Math.cos(a) * 12 + Math.sin(a) * 4; w.y = v.y + Math.sin(a) * 12 - Math.cos(a) * 4; w.path = []; w._lx = w.x; w._ly = w.y; CinderSim.menMoved && CinderSim.menMoved();
  let stopped = false, in_ = false;
  for (let i = 0; i < 30 * 25 && !in_; i++) { s.step(1 / 30); const g = s.evac.going.get(v.id); if (g && g.pick === w.id) stopped = true; in_ = w.mounted === v.id; }
  ok('On its way with room, a vehicle stops for a man of ours on the road ahead, and goes on with him in it', stopped && in_, JSON.stringify({ stopped, in: in_ }));
}

/* 4. a casualty carried to a waiting vehicle and lifted in */
{
  const s = base(), v = parkOf(s, 'truck')[0];
  const men = s.units.filter((u) => u.alive && u.team === 0 && !u.mounted).sort((p, q) => dist(p, v) - dist(q, v));
  seat(s, v, men[0]);
  const c = men[men.length - 1], bearer = men[men.length - 2];
  for (const u of [c, bearer]) { s.evac.men.delete(u.id); u.mountTarget = null; }
  const a = v.angle || 0;
  c.x = v.x - Math.cos(a) * 18; c.y = v.y - Math.sin(a) * 18; bearer.x = c.x + 1; bearer.y = c.y; CinderSim.menMoved && CinderSim.menMoved();
  s.incapacitate(c, false, 'test: hit');
  const started = s.beginDrag(bearer, c);
  const to = bearer.dragTo;
  let lifted = false, o = null;
  const V = s.vehicles.find((x) => x.id === (to && to.evac)) || v;
  for (let i = 0; i < 30 * 60 && !lifted; i++) { s.step(1 / 30); lifted = c.mounted === V.id; }
  if (lifted) o = V.occupants.find((x) => x.unitId === c.id);
  ok('A man carrying a casualty takes him to the nearest vehicle waiting with room, and he is lifted in at its door',
    started && to && to.evac && lifted && o && o.stretcher && o.condition === 'Wounded', JSON.stringify({ started, to: to && to.evac, lifted, stretcher: o && o.stretcher }));
}

console.log(pass + ' passed' + (fail ? ', ' + fail + ' FAILED' : ''));
process.exit(fail ? 1 : 0);
