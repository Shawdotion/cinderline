/* The towns' light (Town lights 7.332): build game/town-light-data.js, what a town of the atlas lays on its own ground
   and sends up, for each of its street lamps, hour by hour of its day (src/sky-glow.ts reads it for the towns beyond the
   battle's map).

   Playing never needs this step: the built file is kept in the project, as the stars' and the atlas's data are. Run it
   again when the battle's streets gain or lose a kind of light, and its far towns gain or lose it with them:

     node scripts/make-townlight.cjs            (fifteen battles raised, four or five minutes)

   WHAT IS MEASURED. A grown town (town-grow's plan; town-raise raises a 900 m window of it) at each of its three sizes,
   each with the network density power.ts gives a place of that kind:
     a village   the small plan (8,000 people by the living town's own figure), density 1
     a town      the standard plan (25,000), density 2
     a city      the large plan (60,000), density 3
   A plan is several kilometres across and far too big to raise whole, so five windows of it are raised: its core
   (nearly all of its shops stand there), and four more on what town-raise can find for a mission's object (a
   dwelling, open ground among the houses, a works by the railway, a school). What they hold is scaled up to the plan
   by what each kind of light goes with. Street lamps hang on the poles along the streets, and the five windows agree
   on how many a kilometre of street (9, 20 and 25 at the three densities, within a tenth): the plan has the lamps of
   its whole length of street at the windows' pooled rate. Everything else (rooms, shops, yards) goes with the
   buildings: the core counts once, and the other four stand for the rest of the town by the buildings the plan
   holds outside the core's window against the buildings the four hold.
   Each window is raised dark with its network intact. Its shops' lamps are then set as at each hour of the day
   (power.ts shopsAt) and every lit lamp of it is summed by where its light goes (sky-glow.ts streets: power.ts's own law
   for each lamp, the roofs and trees round it taking its low light): the lumens that land, and the lumens that go up
   clear of the roofs in each of the sky sum's bands of height.

   WHAT IS KEPT, by class: the lit street lamps a square kilometre of the windows' ground, the plan's length of
   street and its lit street lamps, the people a lit street lamp, and for each hour (0 to 23, taken at the half hour) the lumens that land and the lumens up by band, both for
   each lit street lamp of the town. A town of the atlas is then so many street lamps (its people over the people a
   lamp), each sending that.

   WHAT IS NOT IN IT: a house's lamps do not follow the hour (as many are lit at three in the morning as at seven in the
   evening), and a town has no traffic on its streets, so no machine's lamps. */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), GAME = process.env.TREE || path.join(ROOT, 'game'), OUT = path.join(GAME, 'town-light-data.js');
const say = console.log;
console.log = () => {}; console.info = () => {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
console.log = say;
const S = CinderSim.Simulation, SG = CinderSkyGlow, KB = SG.bands, RAISE = S.townRaiseModel;
const SEED = +process.env.TOWN_SEED || 19, MAP = 900;
const CLASSES = [{ name: 'village', size: 'small', density: 1 }, { name: 'town', size: 'standard', density: 2 }, { name: 'city', size: 'large', density: 3 }];
const WINDOWS = ['core', 'dwelling', 'open', 'works', 'highschool'];
const people = (size) => { const t = S.livingParams && S.livingParams.townSize ? S.livingParam('townSize') : { small: 8000, standard: 25000, large: 60000 }; return +t[size] || 25000; };

function raise(cls, find) {
  /* the window on what town-raise finds for a mission's object; with nothing to find, on the plan's core */
  RAISE.obj.none = RAISE.obj.skirmish = { find: find === 'core' ? 'nothing-so-the-core' : find, fx: 0.5 };
  S.settings = { mode: 'skirmish', scenario: 'none', mapSize: MAP, squads: 2, environment: 'temperate', timeOfDay: 'night', weather: 'CLEAR', lighting: 'natural',
    fires: 'off', drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', aiProfile: 'tactical', districtStyle: 'GROWN', power: cls.density, grid: 'intact',
    town: { size: cls.size } };
  const sim = new S(SEED);
  sim.step(1 / 30);
  return sim;
}
/* a window's lit lamps at each hour: the street lamps' light and the rest's, each as what lands and what goes up by band */
function census(sim) {
  const hours = [];
  for (let h = 0; h < 24; h++) {
    sim.shopsAt(h * 3600 + 1800);
    const st = { n: 0, down: 0, up: new Array(KB).fill(0) }, ot = { n: 0, down: 0, up: new Array(KB).fill(0) }, kinds = {};
    for (const l of sim.power.lights) {
      const o = SG.lampOut(sim, l);
      if (!o) continue;
      const T = l.kind === 'street' ? st : ot, k = l.shop ? 'shop' : l.kind, K = kinds[k] || (kinds[k] = { n: 0, down: 0, up: 0 });
      let u = 0;
      for (let j = 0; j < KB; j++) { T.up[j] += o.up[j]; u += o.up[j]; }
      T.n++; T.down += o.down; K.n++; K.down += o.down; K.up += u;
    }
    hours.push({ st, ot, kinds });
  }
  return hours;
}
/* the length of a street (a to b) that lies in a window */
function inWindow(a, b, R) {
  let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] - R.x], [dx, R.x + R.w - a[0]], [-dy, a[1] - R.y], [dy, R.y + R.h - a[1]]]) {
    if (p === 0) { if (q < 0) return 0; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return 0; if (r > t0) t0 = r; } else { if (r < t0) return 0; if (r < t1) t1 = r; }
  }
  return Math.hypot(dx, dy) * Math.max(0, t1 - t0);
}
const round = (x, n) => +x.toPrecision(n || 4);
const keepObj = { none: RAISE.obj.none, skirmish: RAISE.obj.skirmish }, keepSet = S.settings;
const classes = [];
for (const cls of CLASSES) {
  const wins = [];
  for (const find of WINDOWS) {
    const t0 = Date.now(), sim = raise(cls, find), W = sim._townWindow, plan = W && W.plan;
    if (!plan || !sim.power) throw new Error(cls.name + ' ' + find + ': no grown town or no network');
    const R = W.rect, inside = plan.buildings.filter((b) => b.x >= R.x && b.x < R.x + R.w && b.y >= R.y && b.y < R.y + R.h).length;
    let km = 0, all = 0; for (const st of plan.streets) { km += inWindow(st.a, st.b, R) / 1000; all += Math.hypot(st.b[0] - st.a[0], st.b[1] - st.a[1]) / 1000; }
    wins.push({ find, at: [R.x, R.y], inside, plan: plan.buildings.length, km, all, hours: census(sim) });
    const w = wins[wins.length - 1];
    say(cls.name + ' ' + find.padEnd(10) + ' window at ' + R.x + ',' + R.y + ': ' + inside + ' of the plan\'s ' + plan.buildings.length + ' buildings, ' + km.toFixed(1) + ' of its ' + all.toFixed(0) + ' km of street, ' +
      w.hours[19].st.n + ' lit street lamps (' + (w.hours[19].st.n / km).toFixed(1) + ' a km; ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s)');
  }
  /* street lamps by the plan's length of street; the rest by its buildings, the core once */
  const core = wins[0], rest = wins.slice(1), nRest = rest.reduce((a, w) => a + w.inside, 0), wB = nRest > 0 ? Math.max(0, core.plan - core.inside) / nRest : 0;
  const wS = core.all / wins.reduce((a, w) => a + w.km, 0);
  const at = (h) => {
    let down = 0, street = 0; const up = new Array(KB).fill(0), kinds = {};
    const addK = (K, mS, mB) => { for (const k of Object.keys(K)) { const m = k === 'street' ? mS : mB, o = kinds[k] || (kinds[k] = { n: 0, down: 0, up: 0 }); o.n += K[k].n * m; o.down += K[k].down * m; o.up += K[k].up * m; } };
    wins.forEach((w, i) => {
      const H = w.hours[h], mB = i ? wB : 1;
      street += H.st.n * wS; down += H.st.down * wS + H.ot.down * mB;
      for (let j = 0; j < KB; j++) up[j] += H.st.up[j] * wS + H.ot.up[j] * mB;
      addK(H.kinds, wS, mB);
    });
    return { down, up, street, kinds };
  };
  const T = []; for (let h = 0; h < 24; h++) T.push(at(h));
  const street = T[19].street, pop = people(cls.size), seen = wins.reduce((a, w) => a + w.hours[19].st.n, 0);
  const kinds = {}; for (const h of [3, 12, 17, 19, 22]) { kinds[h] = {}; for (const k of Object.keys(T[h].kinds)) kinds[h][k] = { n: Math.round(T[h].kinds[k].n), down: Math.round(T[h].kinds[k].down), up: Math.round(T[h].kinds[k].up) }; }
  classes.push({ name: cls.name, size: cls.size, density: cls.density, people: pop, streetKm: round(core.all, 4), streetLamps: Math.round(street), perKm: round(street / core.all, 3),
    perLamp: round(pop / street, 3), lamps: round(seen / (wins.length * MAP * MAP / 1e6), 4),
    weights: { street: round(wS, 4), buildings: round(wB, 4) }, windows: wins.map((w) => ({ find: w.find, at: w.at, buildings: w.inside, km: round(w.km, 3), lamps: w.hours[19].st.n })),
    down: T.map((t) => round(t.down / t.street, 5)), up: T.map((t) => t.up.map((u) => round(u / t.street, 4))), kinds });
  const c = classes[classes.length - 1], upAt = (h) => c.up[h].reduce((a, b) => a + b, 0);
  say('  ' + cls.name + ': ' + c.streetLamps + ' lit street lamps on ' + c.streetKm + ' km of street (' + c.perKm + ' a km) for ' + pop + ' people (' + c.perLamp + ' a lamp), ' + c.lamps + ' a km2 of the windows | for each, lm down + up: 03:30 ' +
    Math.round(c.down[3]) + ' + ' + Math.round(upAt(3)) + ', 17:30 ' + Math.round(c.down[17]) + ' + ' + Math.round(upAt(17)) + ', 19:30 ' + Math.round(c.down[19]) + ' + ' + Math.round(upAt(19)) + ', 22:30 ' + Math.round(c.down[22]) + ' + ' + Math.round(upAt(22)));
}
RAISE.obj.none = keepObj.none; RAISE.obj.skirmish = keepObj.skirmish; S.settings = keepSet;
const data = { seed: SEED, map: MAP, bands: KB, hours: 24,
  note: 'for each lit street lamp of a grown town: lumens that land (down) and lumens up clear of the roofs by band of height (up), by hour 0-23; lamps = lit street lamps a km2; perLamp = people a lit street lamp',
  classes };
const text = '/* GENERATED by scripts/make-townlight.cjs from the battle\'s own grown town (five windows of it at each of three sizes, every lit\n' +
  '   lamp summed by sky-glow.ts lampOut, hour by hour): what a town of the atlas lays on its ground and sends up for each of\n' +
  '   its street lamps (src/sky-glow.ts reads it). Not written by hand. */\n' +
  '(function(root){root.CinderTownLight=' + JSON.stringify(data) + ';})(typeof globalThis!==\'undefined\'?globalThis:this);\n';
fs.writeFileSync(OUT, text);
say('wrote ' + path.relative(ROOT, OUT) + ' (' + text.length + ' bytes)');
