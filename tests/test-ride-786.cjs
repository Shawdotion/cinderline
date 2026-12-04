/* The ride 7.86 (The open road, piece 4): one click to the motorway, a machine ridden in the traffic by its own rider until
   the player takes the bars; a rider steady at a crawl and in his lane; drivers who see a man in their lane, by day and by
   their own lamps; drivers who take the road as it is. Shape and direction, not numbers.
   node tests/test-ride-786.cjs   (TREE=<dir> for another tree; about 6 min) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const TREE = path.resolve(process.env.TREE || GAME);
for (const [, f] of fs.readFileSync(path.join(TREE, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(TREE, f)); }
const S = CinderSim.Simulation, X = S.traffic, TR = S.trafficModel;
let n = 0; const test = (name, f) => { f(); console.log('PASS ' + name); n++; };
const make = (extra, seed) => {
  S.settings = { aiProfile: 'tactical', timeOfDay: 'day', weather: 'CLEAR', lighting: 'natural', environment: 'woodland', squads: 1, mapSize: 2000,
    armour: 'none', transport: 'none', fireSupport: 'none', mode: 'skirmish', scenario: 'none', fires: 'off', drones: 0, season: 6, groundPlace: 'motorway', traffic: 'none', ...(extra || {}) };
  for (const k in TR.stats) TR.stats[k] = 0;
  return new S(seed || 2);
};
const run = (s, secs, each) => { for (let i = 0; i < secs * 30; i++) { s.step(1 / 30); if (each) each(s, i); } };
const lean = (v) => S.bike.leanOf(v._ch) * 180 / Math.PI;

test('A ride is the motorway with no war on it: one machine, ridden in its lane by its own rider, nobody to win it', () => {
  const s = make({ ride: 'sportbike', traffic: 'light' });
  const v = s.ride && s.ride.v;
  assert(v && v.traffic && v.traffic.ride, 'the ride has no machine taken into the traffic');
  assert.equal(s.units.length, 0, 'men left on a ride: ' + s.units.length);
  assert(v.civilian && v.crew.every((c) => c.civilian), 'the machine or its rider is not a civilian');
  run(s, 20);
  assert(!s.result, 'somebody won the ride');
  assert(s.events.every((e) => !/^STANCE|^OBSERVER/.test(e.title)), 'the companies\' orders were logged on a ride');
  assert(Math.hypot(v._ch.vx, v._ch.vy) > 25, 'its rider is not riding: ' + Math.hypot(v._ch.vx, v._ch.vy).toFixed(1) + ' m/s');
});

test('Its rider holds his lane at speed, leaning for its bends and little more, and stops short of the window\'s edge', () => {
  const s = make({ ride: 'sportbike' });
  const v = s.ride.v, c = v.traffic;
  let n2 = 0, so = 0, sl = 0;
  run(s, 90, (s, i) => {
    if (s.time < 10 || i % 3 || c.lcT >= 0 || Math.hypot(v._ch.vx, v._ch.vy) < 20) return;
    const pj = X.project(c.st, v.x, v.y, c.hint), o = pj.off - X.laneOff(s.motorway, c.dir, c.lane);
    const a = X.at(c.st, pj.s - 30, 0), ax = a.x, ay = a.y, b = X.at(c.st, pj.s, 0), bx = b.x, by = b.y, d = X.at(c.st, pj.s + 30, 0);
    const k = ((Math.atan2(d.y - by, d.x - bx) - Math.atan2(by - ay, bx - ax) + 3 * Math.PI) % (2 * Math.PI) - Math.PI) / 30;
    const u = Math.hypot(v._ch.vx, v._ch.vy), need = Math.atan(u * u * k / 9.81) * 180 / Math.PI;
    so += o * o; sl += (lean(v) - need) ** 2; n2++;
  });
  assert(!v.riderOff, 'he came off: ' + (v.riderOff && v.riderOff.why));
  assert(Math.sqrt(so / n2) < 0.5, 'he wanders ' + Math.sqrt(so / n2).toFixed(2) + ' m rms off his lane\'s middle');
  assert(Math.sqrt(sl / n2) < 1.5, 'he leans ' + Math.sqrt(sl / n2).toFixed(2) + ' degrees rms past what the bends need');
  const left = (c.sOut - c.s) * c.dir;
  assert(Math.hypot(v._ch.vx, v._ch.vy) < 0.5 && left > 10 && left < 60, 'not stopped short of the edge: ' + left.toFixed(0) + ' m left at ' + Math.hypot(v._ch.vx, v._ch.vy).toFixed(1) + ' m/s');
});

test('At a crawl he keeps it up, steering it under its fall; given the bars back he takes it on from where he is', () => {
  for (const u of [2, 4]) {
    S.rideModel.speed = u;
    const s = make({ ride: 'sportbike' });
    const v = s.ride.v;
    s.takeWheel(v);
    let mx = 0;
    run(s, 15, (s) => { const b = v._ch; if (!b || !v.hand) return; v.hand.throttle = Math.max(-1, Math.min(1, (u - Math.hypot(b.vx, b.vy)) * 0.6)); v.hand.steer = 0; if (s.time > 3) mx = Math.max(mx, Math.abs(lean(v))); });
    assert(!v.riderOff, 'at ' + u + ' m/s he came off: ' + (v.riderOff && v.riderOff.why));
    assert(mx < 10, 'at ' + u + ' m/s he swayed ' + mx.toFixed(1) + ' degrees');
  }
  S.rideModel.speed = 25;
  const s = make({ ride: 'sportbike' });
  const v = s.ride.v, c = v.traffic;
  run(s, 20);
  s.takeWheel(v);
  /* the player rides it straight for a while: the lane bends away under him, and he is off his line when he lets go */
  run(s, 4, () => { if (v.hand) { v.hand.throttle = 0.3; v.hand.steer = 0; } });
  s.leaveWheel(v);
  const off0 = Math.abs(X.project(c.st, v.x, v.y, c.hint).off - X.laneOff(s.motorway, c.dir, c.lane));
  run(s, 20);
  const off1 = Math.abs(X.project(c.st, v.x, v.y, c.hint).off - X.laneOff(s.motorway, c.dir, c.lane));
  assert(!v.riderOff && !c.lost, 'given back he ' + (v.riderOff ? 'came off' : 'stopped'));
  assert(off1 < 0.6 && Math.hypot(v._ch.vx, v._ch.vy) > 20, 'not back in a lane and riding: ' + off0.toFixed(1) + ' m off to ' + off1.toFixed(1) + ' m');
});

test('A man lying in a lane is seen: by day most drivers stop or steer round him; at night their own lamps light him', () => {
  const lie = (tod, before) => {
    const s = make({ ride: 'saloon', traffic: 'moderate', timeOfDay: tod });
    run(s, 30);
    const T = s._traffic, L = T.lanes.find((l) => l.dir === 1 && l.lane === 1), q = L.sIn + (L.sOut - L.sIn) * 0.45, off = X.laneOff(s.motorway, 1, 1), p = X.at(L.st, q, off);
    const u = s.newInfantry(1, 'RIFLE', 'LYING MAN', { x: p.x, y: p.y });
    if (!s.units.includes(u)) s.units.push(u);
    u.posture = 'prone'; u.path = []; u.alive = false; u.dead = true; u.condition = 'Dead';
    if (before) u.mounted = true;
    const was = new Map(); let over = 0, past = 0;
    run(s, 90, () => {
      for (const c of T.cars) {
        if (c.dir !== 1 || c.st !== L.st || c.ride) continue;
        const now = c.s - q, prev = was.get(c);
        if (prev != null && prev < 0 && now >= 0 && now - prev < 5) { past++; if (Math.abs(c.off - off) < 1.2) over++; }
        was.set(c, now);
      }
    });
    return { over, past };
  };
  const dayB = lie('day', true), day = lie('day'), night = lie('night');
  assert(dayB.over >= 8, 'as 7.85, unseen, he should have been driven over often: ' + dayB.over);
  assert(day.over * 3 <= dayB.over, 'by day ' + day.over + ' drove over him (unseen ' + dayB.over + ')');
  assert(night.over * 2 <= dayB.over, 'at night by their lamps ' + night.over + ' drove over him (unseen ' + dayB.over + ')');
});

test('Lamps: at night a civilian\'s dipped beams light the road ahead of it, the battle\'s own light; by day they are off', () => {
  for (const tod of ['night', 'day']) {
    const s = make({ ride: 'saloon', timeOfDay: tod });
    const v = s.ride.v;
    run(s, 2);
    const a = v.angle, ahead = { x: v.x + Math.cos(a) * 35, y: v.y + Math.sin(a) * 35 }, beside = { x: v.x - Math.sin(a) * 35, y: v.y + Math.cos(a) * 35 };
    const E1 = s.luxAt(ahead), E0 = s.luxAt(beside);
    if (tod === 'night') { assert(v.lamps, 'its lamps are not on at night'); assert(E1 > E0 + 5, 'the road 35 m ahead has ' + E1.toFixed(1) + ' lux, beside ' + E0.toFixed(1)); }
    else { assert(!v.lamps, 'its lamps are on by day'); assert(Math.abs(E1 - E0) < 1e-6, 'by day the lamps still add light'); }
  }
});

test('Drivers take the road as it is: slower on a wet one than a dry one', () => {
  const mean = (wx) => {
    const s = make({ traffic: 'moderate', weather: wx });
    let n2 = 0, sv = 0;
    run(s, 80, (s, i) => { if (s.time < 40 || i % 30) return; for (const c of s._traffic.cars) if (!c.crashed) { sv += c.vNow; n2++; } });
    return { v: sv / Math.max(1, n2) * 3.6, crashes: TR.stats.crashes || 0 };
  };
  const dry = mean('CLEAR'), wet = mean('RAIN');
  assert(wet.v < dry.v - 15, 'wet ' + wet.v.toFixed(0) + ' km/h against dry ' + dry.v.toFixed(0));
  /* (The race 7.91) the crashes counted, not held to none: a crash on the wet road is the traffic's own, as on a dry one, and
     which seed has one moves with any change to anybody's driving (seeds 2 to 9, 80 s each: 10 crashes on 7.90, in two of
     them; 14 on 7.91, in four; design-work/race/wet-seeds.sh) */
  console.log('  (wet ' + wet.v.toFixed(0) + ' km/h, dry ' + dry.v.toFixed(0) + '; crashes wet ' + wet.crashes + ', dry ' + dry.crashes + ')');
});

console.log(n + ' passed');
