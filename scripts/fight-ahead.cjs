/* Already fought 7.407: fight a battle beforehand and keep it in a file the game can play (src/fought.ts).

     node scripts/fight-ahead.cjs --list                       the battles the game ships, and whether each still fits this edition
     node scripts/fight-ahead.cjs <id> [<id> ...]              fight those of scripts/battles.json and write game/battles/<id>.fought
     node scripts/fight-ahead.cjs --all                        every one of them, one after another
       --seconds <n>   fight only the first n seconds          --out <file>   write it there and leave the catalogue alone
       --stale         only those that no longer fit           --every <s>    a line of progress every s seconds (20)
       --minutes <n>   fight for no longer than n minutes of this machine's time, and keep what was fought by then
       --cut           fight nothing: keep what was fought of one that was cut short (written every other minute as it goes)
       --words         fight nothing: put the title, line and about of battles.json into files already fought (what a battle
                       was is best said once it has been watched), and this edition's number into those that still fit it

   The battle is loaded as every test loads it, index.html's scripts up to portraits.js, and fought as fast as this machine
   can, slower than it happens where it is large: what a player's machine need not do. It fights under its own commanders
   (autoplay). game/battles/index.json is the catalogue the page's library reads. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const ROOT = path.join(__dirname, '..'), GAME = process.env.TREE ? path.resolve(process.env.TREE) : path.join(ROOT, 'game'), OUT = path.join(GAME, 'battles');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; }, has = (n) => args.includes('--' + n);

const LIST = JSON.parse(fs.readFileSync(path.join(__dirname, 'battles.json'), 'utf8')).battles;
const valued = new Set(['seconds', 'out', 'every', 'minutes']), names = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && valued.has(args[i - 1].slice(2))));

/* The game, headless. */
global.window = global;
const quiet = console.warn; console.warn = () => {};
for (const [, f] of fs.readFileSync(path.join(GAME, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require(path.join(GAME, f)); }
console.warn = quiet;
const S = global.CinderSim.Simulation, FO = global.CinderFought; FO.zlib = zlib;
/* the edition as the page shows it: the last one edition.ts names */
const EDITION = (() => { const m = [...fs.readFileSync(path.join(GAME, 'edition.js'), 'utf8').matchAll(/const EDITION\s*=\s*'([^']+)'/g)].pop(); return m ? m[1] : null; })();
FO.edition = EDITION;
require(path.join(GAME, 'fought-store.js'));   // for a card's shape (ST.cardOf)

const setUp = (b) => { S.settings = JSON.parse(JSON.stringify(b.settings)); const s = new S(b.seed); s.setAutoplay(b.autoplay !== false); return s; };
/* does a file still fit this edition: the same battle, set up again, is the one it was fought from. (A name that a man's record has come
   to hold since is no difference: the page lays the file's own first moment on the men then, fought-play.ts.) */
async function fits(b) {
  const f = path.join(OUT, b.id + '.fought'); if (!fs.existsSync(f)) return 'not fought yet';
  const h = (await FO.readHead(new Uint8Array(fs.readFileSync(f)))).head, s = setUp(b); FO.begin(s); const d = FO.digest(s), off = Object.keys(d).filter((k) => k !== 'shape' && d[k] !== h.digest[k]);
  return off.length ? 'fought by edition ' + h.edition + ', and since then its ' + off.join(', ') + ' changed' : 'fits';
}

/* A long fight can be cut short: the machine is turned off, or has no memory left and ends the largest thing on it (one of 300 s went that
   way at 275). So what has been fought is written every other minute as a battle of its own, whole up to its last part, a section at a
   time so that it asks for no memory. It goes when the fight is done; --cut keeps one that was left as the battle itself. With no room on
   the disk for another the last one stands, and the fight goes on: the copy is there to save the fight, not to end it. */
const cutFile = (b) => (opt('out') ? opt('out').replace(/\.fought$/, '') : path.join(OUT, b.id)) + '.so-far.fought';
async function soFar(b, R, B, spec) {
  const C = new FO.Binder(); C.list = B.list.slice(); C.parts = B.parts; C.keys = B.keys; await C.add('o', FO.outline(R.over));
  const h = Buffer.from(await FO.pack(new Uint8Array(Buffer.from(JSON.stringify(C.head(FO.describe(R, spec))))))), lead = Buffer.alloc(8); lead.write(FO.magic, 0, 'latin1'); lead.writeUInt32LE(h.length, 4);
  fs.mkdirSync(OUT, { recursive: true }); const f = cutFile(b), fd = fs.openSync(f + '~', 'w');
  try { for (const x of [lead, h, ...C.order().map((q) => q.z)]) fs.writeSync(fd, x); fs.closeSync(fd); fs.renameSync(f + '~', f); }
  catch (e) { try { fs.closeSync(fd); } catch (_) { /* closed already */ } fs.rmSync(f + '~', { force: true }); throw e; }
}

async function fight(b) {
  const secs = +opt('seconds', b.seconds), every = +opt('every', 20) * 1000, t0 = Date.now();
  const s = setUp(b), B = new FO.Binder(), jobs = [];
  const R = new FO.Recorder(s, (p) => { jobs.push(p); }, { origin: true });
  await B.add('z', FO.bound(R.origin, R.smoke.whole())); R.origin = null;
  const spec = { id: b.id, title: b.title, line: b.line, about: b.about, settings: b.settings, seed: b.seed, autoplay: b.autoplay !== false };
  let said = Date.now(), kept = said, end = secs + R.zero.t, extra = 0; const slow = [], until = t0 + 60000 * +opt('minutes', 1e6);
  while (s.time < end && Date.now() < until) {
    const h = s.stepSeconds, a = performance.now(); s.step(h); R.take(h); slow.push(performance.now() - a);
    if (jobs.length) {
      while (jobs.length) await B.part(jobs.shift());
      if (Date.now() - kept > 120000) { try { await soFar(b, R, B, spec); } catch (e) { console.log('  ' + b.id + '  ' + s.time.toFixed(0) + ' s: no copy kept this time (' + e.message + ')'); } kept = Date.now(); }   // (as a part ends, what the recorder says of the battle is what the parts hold)
    }
    /* the end is watched for a little while: men stop, and look about them */
    if (R.result && !extra) { extra = 1; end = Math.min(end, s.time + (b.after ?? 12)); }
    if (Date.now() - said > every) { said = Date.now(); const done = (s.time - R.zero.t) / (end - R.zero.t); console.log(`  ${b.id}  ${s.time.toFixed(0)} s of ${(end - R.zero.t).toFixed(0)}  ${(slow.reduce((x, y) => x + y, 0) / slow.length).toFixed(0)} ms a step, where one lasts ${(h * 1000).toFixed(0)}  about ${Math.ceil((said - t0) / done * (1 - done) / 60000)} min left  ${(process.memoryUsage().rss / 1e6).toFixed(0)} MB`); }
  }
  R.finish(); while (jobs.length) await B.part(jobs.shift());
  await B.add('o', FO.outline(R.over));
  const meta = FO.describe(R, spec), file = Buffer.from(await B.bytes(meta));
  const kb = (c) => B.list.filter((x) => c.includes(x.name[0])).reduce((x, y) => x + y.z.length, 0), min = meta.seconds / 60, step = slow.reduce((x, y) => x + y, 0) / slow.length;
  console.log(`${b.id}: ${meta.men} men, ${meta.seconds.toFixed(0)} s, fought in ${((Date.now() - t0) / 60000).toFixed(1)} min (${step.toFixed(0)} ms a step where one lasts ${(1000 * meta.seconds / meta.steps).toFixed(0)}). ${(file.length / 1e6).toFixed(1)} MB: picture ${(kb('pk') / 1e6).toFixed(1)} (${(kb('pk') / 1e6 / min).toFixed(2)} a minute), minds ${(kb('mn') / 1e6).toFixed(1)}, the beginning ${(kb('z') / 1e6).toFixed(1)}. ${meta.result ? meta.result.result + ' at ' + meta.result.t.toFixed(0) + ' s' : 'no result'}; left ${meta.left.join(' and ')} of ${meta.sides.join(' and ')}.`);
  meta.fought = { step: +step.toFixed(1), take: +(R.per.take / R.per.n).toFixed(1) };
  return { file: Buffer.from(await B.bytes(meta)), head: B.head(meta) };
}

/* The catalogue: what the library shows before anything is fetched. */
async function words(b) {
  const f = path.join(OUT, b.id + '.fought'); if (!fs.existsSync(f)) return 'not fought yet';
  const bytes = new Uint8Array(fs.readFileSync(f)), { head, at } = await FO.readHead(bytes), how = await fits(b);
  Object.assign(head, { title: b.title, line: b.line, about: b.about }, how === 'fits' ? { edition: EDITION } : {});
  const h = Buffer.from(await FO.pack(new Uint8Array(Buffer.from(JSON.stringify(head))))), lead = Buffer.alloc(8); lead.write(FO.magic, 0, 'latin1'); lead.writeUInt32LE(h.length, 4);
  const file = Buffer.concat([lead, h, Buffer.from(bytes.buffer, bytes.byteOffset + at)]); fs.writeFileSync(f, file); fs.writeFileSync(path.join(OUT, b.id + '.json'), JSON.stringify(card(head, file.length)) + '\n'); catalogue();
  return how + ', and called "' + b.title + '"';
}
function catalogue() {
  const out = [];
  for (const b of LIST) { const f = path.join(OUT, b.id + '.json'); if (fs.existsSync(f) && fs.existsSync(path.join(OUT, b.id + '.fought'))) out.push(JSON.parse(fs.readFileSync(f, 'utf8'))); }
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ v: 1, battles: out }) + '\n');
}
const card = (h, bytes) => ({ ...FO.store.cardOf(h, h.id), bytes, file: h.id + '.fought' });

(async () => {
  if (has('list') || (!names.length && !has('all'))) { for (const b of LIST) console.log(b.id.padEnd(14), await fits(b), '·', b.title); return; }
  const want = has('all') ? LIST : names.map((n) => { const b = LIST.find((x) => x.id === n) || (n.endsWith('.json') && fs.existsSync(n) ? { id: path.basename(n, '.json'), title: path.basename(n, '.json'), line: '', about: '', ...JSON.parse(fs.readFileSync(n, 'utf8')) } : null); if (!b) throw new Error('no battle is called ' + n + ': see scripts/battles.json'); return b; });
  for (const b of want) {
    if (has('cut')) { const f = cutFile(b); if (!fs.existsSync(f)) { console.log(b.id, 'has none that was cut short'); continue; } fs.renameSync(f, path.join(OUT, b.id + '.fought')); console.log(b.id.padEnd(16), 'kept as far as it was fought;', await words(b)); continue; }
    if (has('words')) { console.log(b.id.padEnd(16), await words(b)); continue; }
    if (has('stale') && await fits(b) === 'fits') { console.log(b.id, 'fits: left as it is'); continue; }
    const { file, head } = await fight(b), to = opt('out'), rid = () => { if (fs.existsSync(cutFile(b))) fs.unlinkSync(cutFile(b)); };
    if (to) { fs.writeFileSync(to, file); rid(); continue; }
    fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, b.id + '.fought'), file); fs.writeFileSync(path.join(OUT, b.id + '.json'), JSON.stringify(card(head, file.length)) + '\n'); catalogue(); rid();
  }
})().catch((e) => { console.error(e); process.exit(1); });
