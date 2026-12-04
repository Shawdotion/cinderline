/* The conversion 7.196: the tilt-rotor's nacelles tilt, its thrust turning with them, and its wing lifts. Shape and
   direction, not numbers.
   - its discs' axis and hubs turn with the nacelles about their pivot: up in the hover, along the nose as an aeroplane;
     a round through a tilted disc meets a blade by its distance from its own hub, as often as the blades' share of the
     ring, and a part in a nacelle is met where the nacelle now is
   - its wing: in the hover it sits in the discs' wash and pushes back on it (the download, a share of the thrust, out
     of the wing's own drag in that air); forward, with the nacelles down, it carries nearly all the weight and the
     discs only meet the drag; its drag area falls as the nacelles go forward
   - its corridor: a band of speeds at every nacelle angle, the least rising as the nacelles go forward and the most
     falling as they come up (to the 57 m/s it flies at with them up); its crew's way runs from up in the hover to
     forward at its cruise, inside the band, never back
   - a landing of the present day: its lift comes in fast with its nacelles forward, converts on the way in, and lands
     with them up; its wash comes down to the ground only once its discs face it
   node tests/test-conversion-7196.cjs   (TREE=<dir> for another tree) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, RS = globalThis.CinderRotors, FL = globalThis.CinderFlight, TAU = Math.PI * 2, DEG = Math.PI / 180;
const V = RS.TYPES.v22, SP = FL.ROTOR.v22, g = FL.tiltGeo(V);
const tests = []; const test = (n, f) => tests.push([n, f]);

test('its discs turn with its nacelles, and a round meets a tilted blade where the disc now is', () => {
  const up = RS.hubOf(V, 1, Math.PI / 2), fw = RS.hubOf(V, 1, 0), au = RS.axisOf(V, 1, Math.PI / 2), af = RS.axisOf(V, 1, 0);
  assert.deepEqual(up, RS.hubOf(V, 1), 'up, the hub of 7.194');
  assert(au[2] === 1 && Math.abs(af[0] - 1) < 1e-12, 'its axis up in the hover, along the nose forward');
  const arm = (p) => Math.hypot(p[0] - V.nacelle.pivot[0], p[2] - V.nacelle.pivot[1]);
  assert(Math.abs(arm(up) - arm(fw)) < 1e-9 && fw[0] > up[0] + 2 && fw[2] < up[2] - 2, 'the hub swings forward and down on its arm: ' + fw.map(v => v.toFixed(2)));
  for (const k of ['h60', 'mi8', 'ka52']) assert.deepEqual(RS.axisOf(RS.TYPES[k], 0, 0), [0, 0, 1], k + ' has no nacelle: its axis stays up');
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', fires: 'off', squads: 0,
    scenario: 'none', compactLayout: '', mapSize: 140, armour: 'none', fireSupport: 'none' };
  const s = new S(71960);
  const h = s.rotorMake('v22', 0, { x: 70, y: 70, h: 40, angle: 0, speed: 0, state: 'ENROUTE' });
  h.nacelle = 0;
  const gz = s.rotorBase(h), hb = RS.hubOf(V, 1, 0);
  /* a run along the nose through the disc's plane, r out from the hub across it */
  const share = (dy) => {
    let hit = 0;
    for (let i = 0; i < 720; i++) {
      h.rotorPhase = i / 720 * TAU;
      const a = { x: h.x + hb[0] + 2, y: h.y + hb[1] + dy, z: gz + hb[2] }, b = { x: h.x + hb[0] - 2, y: h.y + hb[1] + dy, z: gz + hb[2] };
      if (RS.strikes(s, h, a, b).some(q => q.part === 'blade')) hit++;
    }
    return hit / 720;
  };
  const r = 3, got = share(r), want = V.blades * V.chord / (TAU * r);
  console.log('  nacelles forward, 3 m from the hub in the disc\'s plane: a blade ' + (got * 100).toFixed(1) + ' % of the time (the ring ' + (want * 100).toFixed(1) + ' %)');
  assert(Math.abs(got - want) < .02, 'as often as the blades\' share of the ring');
  /* the nacelle's engine where the nacelle now lies: ahead of the wing, no longer above it */
  const down = RS.strikes(s, h, { x: h.x + 1.6, y: h.y + 7.1, z: gz + 9 }, { x: h.x + 1.6, y: h.y + 7.1, z: gz - 1 }).map(q => q.part);
  const across = RS.strikes(s, h, { x: h.x + .15, y: h.y + 5.5, z: gz + 5 }, { x: h.x + .15, y: h.y + 8.5, z: gz + 5 }).map(q => q.part);
  assert(down.includes('engineR'), 'a round down through the nacelle lying forward meets its engine');
  assert(!across.includes('engineR'), 'across where the engine stood up, 5 m up, there is nothing now');
});

test('its wing: the download in the hover, nearly all the weight forward, less drag with the nacelles down', () => {
  const W = SP.mass * 9.81;
  /* (trimLevel answers in one object it keeps: copy each answer) */
  const H = { ...FL.trimLevel(SP, g, Math.PI / 2, 0, 0) };
  console.log('  hover: thrust ' + (H.T / 1e3).toFixed(0) + ' kN for ' + (W / 1e3).toFixed(0) + ' kN of weight, the download ' + (H.down * 100).toFixed(1) + ' % of it, the wing all in the wash (' + H.cover.toFixed(2) + ')');
  assert(H.T > W && H.down > .04 && H.down < .16 && H.cover > .99, 'its wing pushes back on the wash: more thrust than weight');
  const A = { ...FL.trimLevel(SP, g, 0, 120, 0) }, U = { ...FL.trimLevel(SP, g, Math.PI / 2, 120, 0) };
  console.log('  120 m/s, nacelles forward: the wing ' + (A.wing / W * 100).toFixed(0) + ' % of the weight, thrust ' + (A.T / 1e3).toFixed(0) + ' kN, ' + (A.P / 1e6).toFixed(2) + ' MW; with them up ' + (U.P / 1e6).toFixed(2) + ' MW');
  assert(A.ok && A.wing > .9 * W && A.T < .25 * W, 'as an aeroplane its wing carries it and its thrust meets the drag');
  assert(A.P < U.P, 'and it costs less power than flying that fast as a helicopter');
  assert(FL.fOf(SP, 0) < FL.fOf(SP, Math.PI / 4) && FL.fOf(SP, Math.PI / 4) < FL.fOf(SP, Math.PI / 2), 'its drag area falls as the nacelles go forward');
});

test('its corridor: a band of speeds at every tilt, and its crew\'s way through it from up to forward', () => {
  const C = FL.corridorOf(SP, V), n = C.lo.length;
  console.log('  least / most m/s: ' + [0, 6, 12, 15, 18].map(i => (i * 5) + ' deg ' + C.lo[i] + '-' + C.hi[i]).join(', '));
  for (let i = 0; i < n; i++) assert(C.lo[i] === C.lo[i] && C.hi[i] >= C.lo[i], 'a band at ' + i * 5 + ' degrees');
  for (let i = 1; i < n; i++) { assert(C.lo[i] <= C.lo[i - 1], 'the least speed falls as they come up'); assert(C.hi[i] <= C.hi[i - 1], 'the most falls as they come up'); }
  assert(Math.abs(C.hi[n - 1] - SP.tilt.vUp) <= 1, 'up, no faster than the 57 m/s it flies at with them up');
  let prev = Math.PI / 2;
  for (let v = 0; v <= 130; v += 5) {
    const b = FL.convertAt(SP, C, v), i = Math.round(b / C.step);
    assert(b <= prev + 1e-9, 'never back up as it goes faster (' + v + ' m/s)');
    assert(v >= C.lo[i] - 3 && v <= C.hi[i] + 3, 'inside the band at ' + v + ' m/s: ' + (b / DEG).toFixed(0) + ' degrees');
    prev = b;
  }
  assert(FL.convertAt(SP, C, 0) > 89.9 * DEG && FL.convertAt(SP, C, 120) < .1 * DEG, 'up in the hover, forward at its cruise');
});

test('a landing of the present day: its lift comes in fast as an aeroplane, converts on the way and lands with its nacelles up', () => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'barren', mode: 'skirmish', scenario: 'landing', compactLayout: 'beach',
    mapSize: 240, armour: 'none', transport: 'none', fireSupport: 'mortars', fires: 'off', drones: 1, factions: ['coalition', 'federation'], squads: 6, landingScale: 'company',
    landingPrep: { recon: true }, coast: 'marsh', landingDoctrine: 'horizon', landingDefence: 'period', landingWeight: 'followon' };
  const s = new S(4); s.setAutoplay(true);
  let R = null, fast = 0, fastNac = 9, down = null, washFwd = 0, washUp = 0, nacDown = NaN; const seen = new Set();
  for (let i = 0; i < 30 * 240 && !s.result; i++) {
    s.step(1 / 30);
    const Lg = s.landing;
    if (!R && Lg.helis && Lg.helis.length) R = s.rotorById(Lg.helis[0].rotor);
    if (!R) continue;
    const F = R.fm && R.fm.owner === R ? R.fm : null, b = F && F.nac >= 0 ? F.nac : NaN;
    if (b === b) seen.add(Math.round(b / DEG / 10));
    if (R.speed > fast) { fast = R.speed; fastNac = b; }
    for (const w of (s.rotorWash && s.rotorWash.list || [])) if (w.id === R.id) { if (b < 30 * DEG) washFwd = Math.max(washFwd, w.M); else if (b > 85 * DEG) washUp = Math.max(washUp, w.M); }
    if (down == null && (R.state === 'LANDED' || R.state === 'UNLOADING')) { down = s.time; nacDown = b; }
    if (down != null && s.time > down + 8) break;
  }
  assert(R && R.kind === 'v22', 'a tilt-rotor');
  console.log('  fastest ' + fast.toFixed(0) + ' m/s with its nacelles at ' + (fastNac / DEG).toFixed(0) + ' degrees; through ' + seen.size + ' tens of degrees; down at ' + (down || NaN).toFixed(1) + ' s, nacelles ' + (nacDown / DEG).toFixed(0) + '; the most of its wash meeting the ground with them under 30 degrees ' + washFwd.toFixed(0) + ' N, over 85 ' + (washUp / 1e3).toFixed(0) + ' kN');
  assert(fast > 100 && fastNac < 10 * DEG, 'in fast as an aeroplane');
  assert(seen.size >= 9, 'converting through the corridor on the way in');
  assert(down != null && nacDown > 85 * DEG, 'down, its nacelles up');
  assert(washUp > 0 && washFwd < .01 * washUp, 'next to nothing of its wash meets the ground while its discs face forward');
});

let failed = 0;
for (const [n, f] of tests) { try { f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n     ', e.message); } }
console.log(failed ? failed + ' of ' + tests.length + ' failed' : 'all ' + tests.length + ' passed');
process.exit(failed ? 1 : 0);
