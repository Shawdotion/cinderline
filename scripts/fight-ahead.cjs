/* Already fought 7.402: fight a battle beforehand and keep it in a file the game can play (src/fought.ts).

     node scripts/fight-ahead.cjs --list                       the battles the game ships, and whether each still fits this edition
     node scripts/fight-ahead.cjs <id> [<id> ...]              fight those of scripts/battles.json and write game/battles/<id>.fought
     node scripts/fight-ahead.cjs --all                        every one of them, one after another
       --seconds <n>   fight only the first n seconds          --out <file>   write it there and leave the catalogue alone
       --stale         only those that no longer fit           --every <s>    a line of progress every s seconds (20)

   The battle is loaded as every test loads it, index.html's scripts up to portraits.js, and fought as fast as this machine
   can, slower than it happens where it is large: what a player's machine need not do. It fights under its own commanders
   (autoplay). game/battles/index.json is the catalogue the page's library reads. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const ROOT = path.join(__dirname, '..'), GAME = process.env.TREE ? path.resolve(process.env.TREE) : path.join(ROOT, 'game'), OUT = path.join(GAME, 'battles');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; }, has = (n) => args.includes('--' + n);

const LIST = JSON.parse(fs.readFileSync(path.join(__dirname, 'battles.json'), 'utf8')).battles;
const valued = new Set(['seconds', 'out', 'every']), names = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && valued.has(args[i - 1].slice(2))));

/* The game, headless. */
global.window = global;
const quiet = console.warn; console.warn = () => {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
console.warn = quiet;
const S = global.CinderSim.Simulation, FO = global.CinderFought; FO.zlib = zlib;
/* the edition as the page shows it: the last one edition.ts names */
const EDITION = (() => { const m = [...fs.readFileSync(path.join(GAME, 'edition.js'), 'utf8').matchAll(/const EDITION\s*=\s*'([^']+)'/g)].pop(); return m ? m[1] : null; })();
FO.edition = EDITION;

const setUp = (b) => { S.settings = JSON.parse(JSON.stringify(b.settings)); const s = new S(b.seed); s.setAutoplay(b.autoplay !== false); return s; };
/* does a file still fit this edition: the same battle, set up again, is the one it was fought from */
async function fits(b) {
  const f = path.join(OUT, b.id + '.fought'); if (!fs.existsSync(f)) return 'not fought yet';
  const h = (await FO.readHead(new Uint8Array(fs.readFileSync(f)))).head, s = setUp(b); FO.begin(s); const d = FO.digest(s), off = Object.keys(d).filter((k) => d[k] !== h.digest[k]);
  return off.length ? 'fought by edition ' + h.edition + ', and since then its ' + off.join(', ') + ' changed' : 'fits';
}

async function fight(b) {
  const secs = +opt('seconds', b.seconds), every = +opt('every', 20) * 1000, t0 = Date.now();
  const s = setUp(b), B = new FO.Binder(), jobs = [];
  const R = new FO.Recorder(s, (p) => { jobs.push(p); }, { origin: true });
  await B.add('z', FO.bound(R.origin, R.smoke.whole())); R.origin = null;
  let said = Date.now(), end = secs + R.zero.t, extra = 0; const slow = [];
  while (s.time < end) {
    const h = s.stepSeconds, a = performance.now(); s.step(h); R.take(h); slow.push(performance.now() - a);
    while (jobs.length) await B.part(jobs.shift());
    /* the end is watched for a little while: men stop, and look about them */
    if (R.result && !extra) { extra = 1; end = Math.min(end, s.time + (b.after ?? 12)); }
    if (Date.now() - said > every) { said = Date.now(); const done = (s.time - R.zero.t) / (end - R.zero.t); console.log(`  ${b.id}  ${s.time.toFixed(0)} s of ${(end - R.zero.t).toFixed(0)}  ${(slow.reduce((x, y) => x + y, 0) / slow.length).toFixed(0)} ms a step, where one lasts ${(h * 1000).toFixed(0)}  about ${Math.ceil((said - t0) / done * (1 - done) / 60000)} min left  ${(process.memoryUsage().rss / 1e6).toFixed(0)} MB`); }
  }
  R.finish(); while (jobs.length) await B.part(jobs.shift());
  await B.add('o', FO.outline(R.over));
  const meta = FO.describe(R, { id: b.id, title: b.title, line: b.line, about: b.about, settings: b.settings, seed: b.seed, autoplay: b.autoplay !== false }), file = Buffer.from(await B.bytes(meta));
  const kb = (c) => B.list.filter((x) => c.includes(x.name[0])).reduce((x, y) => x + y.z.length, 0), min = meta.seconds / 60, step = slow.reduce((x, y) => x + y, 0) / slow.length;
  console.log(`${b.id}: ${meta.men} men, ${meta.seconds.toFixed(0)} s, fought in ${((Date.now() - t0) / 60000).toFixed(1)} min (${step.toFixed(0)} ms a step where one lasts ${(1000 * meta.seconds / meta.steps).toFixed(0)}). ${(file.length / 1e6).toFixed(1)} MB: picture ${(kb('pk') / 1e6).toFixed(1)} (${(kb('pk') / 1e6 / min).toFixed(2)} a minute), minds ${(kb('mn') / 1e6).toFixed(1)}, the beginning ${(kb('z') / 1e6).toFixed(1)}. ${meta.result ? meta.result.result + ' at ' + meta.result.t.toFixed(0) + ' s' : 'no result'}; left ${meta.left.join(' and ')} of ${meta.sides.join(' and ')}.`);
  meta.fought = { step: +step.toFixed(1), take: +(R.per.take / R.per.n).toFixed(1) };
  return { file: Buffer.from(await B.bytes(meta)), head: B.head(meta) };
}

/* The catalogue: what the library shows before anything is fetched. */
function catalogue() {
  const out = [];
  for (const b of LIST) { const f = path.join(OUT, b.id + '.json'); if (fs.existsSync(f) && fs.existsSync(path.join(OUT, b.id + '.fought'))) out.push(JSON.parse(fs.readFileSync(f, 'utf8'))); }
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ v: 1, battles: out }) + '\n');
}
const card = (h, bytes) => { const size = (c) => h.sections.filter((s) => c.includes(s[0][0])).reduce((a, s) => a + s[2], 0); return { id: h.id, title: h.title, line: h.line, about: h.about, file: h.id + '.fought', bytes, picture: size('opk'), minds: size('mn'), whole: size('z'), seconds: h.seconds, men: h.men, sides: h.sides, left: h.left, vehicles: h.vehicles, map: h.map, environment: h.settings.environment, mode: h.settings.mode, timeOfDay: h.settings.timeOfDay, weather: h.settings.weather, factions: h.settings.factions, result: h.result, shots: h.shots, edition: h.edition, digest: h.digest, fought: h.fought }; };

(async () => {
  if (has('list') || (!names.length && !has('all'))) { for (const b of LIST) console.log(b.id.padEnd(14), await fits(b), '·', b.title); return; }
  const want = has('all') ? LIST : names.map((n) => { const b = LIST.find((x) => x.id === n) || (n.endsWith('.json') && fs.existsSync(n) ? { id: path.basename(n, '.json'), title: path.basename(n, '.json'), line: '', about: '', ...JSON.parse(fs.readFileSync(n, 'utf8')) } : null); if (!b) throw new Error('no battle is called ' + n + ': see scripts/battles.json'); return b; });
  for (const b of want) {
    if (has('stale') && await fits(b) === 'fits') { console.log(b.id, 'fits: left as it is'); continue; }
    const { file, head } = await fight(b), to = opt('out');
    if (to) { fs.writeFileSync(to, file); continue; }
    fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, b.id + '.fought'), file); fs.writeFileSync(path.join(OUT, b.id + '.json'), JSON.stringify(card(head, file.length)) + '\n'); catalogue();
  }
})().catch((e) => { console.error(e); process.exit(1); });
