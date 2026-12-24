/* gun-clearance.cjs: does any part of a gun pass through another where it can be seen?

     node tests/gun-clearance.cjs m4a1 ak74          (no names: every gun; FAR=1 the coarse models; MIN=mm to print from, 3)
     node tests/gun-clearance.cjs m4a1+laser+light   (and with what hangs on it: laser, light, grip, bipod, or a torch taped on)

   Every moving part is stepped through its stroke, a change of magazine, its legs and its handle, by the game's own action
   (actions.ts place). Wherever a triangle of it cuts a triangle of another part the length of the cut is added up, and a cut
   counts only if it can be seen: of 48 ways out from it, clear of both surfaces, at least two leave the gun without meeting
   anything. What is hidden (a bolt's tail in its spring's housing) is nobody's business; what shows is a fault.

   Some cuts are how the thing is made and are there at rest: a link round a cartridge, a leg on its pin. So the figure that
   counts is how much longer the cut gets than it was at rest. A magazine passing the rim of its well is one of those too.
   Used by test-openings-*.cjs. */
'use strict';
const path = require('node:path'), GAME = path.join(__dirname, '..', 'game');
/* the guns and what moves them, without the battle: its table of pistols is stood in for by how each is opened */
const OPENS = { sw10: 'swing', sw686: 'swing', webley6: 'break', enfield2: 'break' };
const PISTOLS = ['g17', 'g19', 'm17', 'm18', 'mp9', 'beretta92', 'm1911a1', 'hipower', 'tt33', 'makarov', 'p38', 'p08', 'p365', 'g2c', 'lcp', 'mk4', 'sw10', 'sw686', 'webley6', 'enfield2'];
const LONG = ['m4a1', 'ar15p', 'm4sd', 'blk300', 'gl40', 'm110', 'ak74', 'ak103', 'akm', 'm249', 'm240b', 'pkm', 'rpd', 'dmr762', 'sniper338', 'amr127', 'svd', 'hunting308', 'g3', 'mp5', 'shotgun', 'r870', 'launcher', 'rpg7'];
function load() {
  const R = globalThis; if (R.CinderActions && R.CinderViewmodels) return R;
  R.window = R;
  if (!R.CinderSim) {
    const single = ['m1911a1', 'colt1911', 'hipower', 'tt33'], both = ['beretta92', 'm9', 'p38', 'makarov'];
    R.CinderSim = { Simulation: { weaponProfiles: { pkm: { magazine: 100 }, rpd: { magazine: 100 }, m249: { magazine: 200 }, m240b: { magazine: 100 } },
      pistolCatalogue: Object.fromEntries(PISTOLS.map((i) => [i, { release: OPENS[i] || 'button', action: i === 'p08' ? 'toggle' : 'slide', trig: { kind: OPENS[i] || both.includes(i) ? 'DA/SA' : single.includes(i) ? 'SA' : 'striker' }, sight: 150, kg: .9, cap: OPENS[i] ? 6 : 15 }])) } };
  }
  for (const f of ['pov-optics.js', 'pov-weapons.js', 'rounds.js', 'kick.js', 'actions.js']) require(path.join(GAME, f));
  return R;
}
/* What the action has at so many ms after a shot (o: ms, rounds, reload 0..1, deployed, legs m; a pistol's pull, mag, swing, brk) */
function stateAt(id, s, o = {}) {
  const A = globalThis.CinderActions, y = A.systemOf(id, s.fam === 'pistolX' ? 'PISTOL' : null), u = { weaponId: id, rounds: (o.rounds ?? 60) + 1, shotAt: -9, burstRemaining: o.on ? 3 : 0 };
  let now = 10, P = A.partsOf(u, now, { time: now });
  if (o.ms != null) { u.shotAt = 10.1; u.rounds--; for (now = 10.1; now < 10.1 + o.ms / 1000; now += .0005) P = A.partsOf(u, now, { time: now }); now = 10.1 + o.ms / 1000; P = A.partsOf(u, now, { time: now }); }
  const C = { ap: P, u, near: true, deployed: !!o.deployed, reload: o.reload || 0, legs: o.legs ?? null, noMag: false };
  if (o.reload) u.reloadUntil = now + 1;
  if (s.fam === 'pistolX') { const t = id === 'p08', pull = o.pull || 0; C.pv = { slide: t ? 0 : P.stroke, toggle: t ? P.stroke : 0, hammer: Math.max(P.hammer, pull), trig: (pull || P.trigger) * (y.trig || 0), mag: o.mag || 0, magHide: false, swing: o.swing || 0, brk: o.brk || 0, rims: o.rims || 0, cyl: 0 }; }
  return C;
}
/* where to look: every moment of its stroke and of the hands at it */
function moments(id, s, k = 1) {
  const A = globalThis.CinderActions, y = A.systemOf(id, s.fam === 'pistolX' ? 'PISTOL' : null), L = [['at rest', {}]], add = (n, f) => { const m = Math.max(2, Math.round(n * k)); for (let i = 1; i <= m; i++) L.push(f(i / m)); };
  if (s.fam === 'pistolX') {
    if (OPENS[id]) { add(6, (t) => ['pull ' + t.toFixed(2), { pull: t }]); add(8, (t) => [OPENS[id] + ' ' + t.toFixed(2), OPENS[id] === 'swing' ? { swing: t, rims: 6 } : { brk: t, rims: 6 }]); }
    else { add(12, (t) => ['stroke ' + t.toFixed(2), { ms: y.cycle * 960 * t }]); L.push(['locked back', { ms: 60, rounds: 0 }]); }
    return L;
  }
  if (y.kind === 'bolt' || y.kind === 'pump') add(26, (t) => ['by hand ' + t.toFixed(2), { ms: 1000 * (A.SETTLE[y.kind] + y.cycle) * t }]);
  else if (y.v0 > 0) { add(14, (t) => ['stroke ' + t.toFixed(2), { ms: y.cycle * 966 * t, on: y.kind === 'belt' }]); L.push(['empty', { ms: 200, rounds: 0 }]); }
  add(24, (t) => ['reload ' + (t * .96).toFixed(2), { reload: t * .96, ms: 400 }]);
  if (s.at && s.at.legs) for (const h of [.16, .22, .3]) L.push(['legs at ' + h, { legs: h, deployed: true }]);
  if (s.at && s.at.handle) L.push(['handle over', { deployed: true }]);
  return L;
}
/* ---- two triangles: where one cuts the other: {len, at, deep, n1, n2} in mm, or null ---- */
function plane(t) {
  const ax = t[3] - t[0], ay = t[4] - t[1], az = t[5] - t[2], bx = t[6] - t[0], by = t[7] - t[1], bz = t[8] - t[2];
  const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z);
  return l < 1e-6 ? null : [x / l, y / l, z / l, -(x * t[0] + y * t[1] + z * t[2]) / l];
}
const off = (n, t) => [0, 3, 6].map((i) => n[0] * t[i] + n[1] * t[i + 1] + n[2] * t[i + 2] + n[3]);
const across = (t, d) => { const o = []; for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; if (d[i] > 0 !== d[j] > 0) { const f = d[i] / (d[i] - d[j]); o.push([0, 1, 2].map((c) => t[i * 3 + c] + (t[j * 3 + c] - t[i * 3 + c]) * f)); } } return o; };
const TOL = .03;   // mm: faces laid against each other are not a cut
function cut(p, q) {
  const n2 = plane(q); if (!n2) return null; const D = off(n2, p), hi = Math.max(...D), lo = Math.min(...D); if (hi < TOL || lo > -TOL) return null;
  const n1 = plane(p); if (!n1) return null; const E = off(n1, q), h2 = Math.max(...E), l2 = Math.min(...E); if (h2 < TOL || l2 > -TOL) return null;
  const a = across(p, D), b = across(q, E); if (a.length < 2 || b.length < 2) return null;
  const u = [n1[1] * n2[2] - n1[2] * n2[1], n1[2] * n2[0] - n1[0] * n2[2], n1[0] * n2[1] - n1[1] * n2[0]], l = Math.hypot(...u); if (l < .02) return null;
  const k = (v) => (v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / l, [a0, a1] = [k(a[0]), k(a[1])].sort((x, y) => x - y), [b0, b1] = [k(b[0]), k(b[1])].sort((x, y) => x - y), s = Math.max(a0, b0), e = Math.min(a1, b1); if (e - s < .02) return null;
  const A = k(a[0]) <= k(a[1]) ? a[0] : a[1], m = (s + e) / 2 - a0;
  return { len: e - s, at: [0, 1, 2].map((c) => A[c] + u[c] / l * m), deep: Math.min(hi, -lo, h2, -l2), n1, n2 };
}
/* ---- triangles in a grid of cubes, and whether a line from a point meets any ---- */
const WAYS = Array.from({ length: 48 }, (_, i) => { const z = 1 - 2 * (i + .5) / 48, r = Math.sqrt(1 - z * z), a = i * 2.399963; return [r * Math.cos(a), r * Math.sin(a), z]; });
const boxOf = (t) => [0, 1, 2].map((c) => Math.min(t[c], t[c + 3], t[c + 6])).concat([0, 1, 2].map((c) => Math.max(t[c], t[c + 3], t[c + 6])));
function grid(T, H = 8) {
  if (!T.length) return null;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const t of T) for (let i = 0; i < 9; i++) { const c = i % 3; if (t[i] < lo[c]) lo[c] = t[i]; if (t[i] > hi[c]) hi[c] = t[i]; }
  const n = [0, 1, 2].map((c) => Math.floor((hi[c] - lo[c]) / H) + 1), C = new Map();
  T.forEach((t, i) => { const b = boxOf(t).map((v, k) => Math.floor((v - lo[k % 3]) / H)); for (let x = b[0]; x <= b[3]; x++) for (let y = b[1]; y <= b[4]; y++) for (let z = b[2]; z <= b[5]; z++) { const k = (x * n[1] + y) * n[2] + z, g = C.get(k); if (g) g.push(i); else C.set(k, [i]); } });
  return { T, lo, hi, n, C, H };
}
function crosses(o, d, q) {
  const ax = q[3] - q[0], ay = q[4] - q[1], az = q[5] - q[2], bx = q[6] - q[0], by = q[7] - q[1], bz = q[8] - q[2], px = d[1] * bz - d[2] * by, py = d[2] * bx - d[0] * bz, pz = d[0] * by - d[1] * bx, det = ax * px + ay * py + az * pz;
  if (Math.abs(det) < 1e-9) return Infinity;
  const f = 1 / det, tx = o[0] - q[0], ty = o[1] - q[1], tz = o[2] - q[2], u = (tx * px + ty * py + tz * pz) * f; if (u < 0 || u > 1) return Infinity;
  const rx = ty * az - tz * ay, ry = tz * ax - tx * az, rz = tx * ay - ty * ax, v = (d[0] * rx + d[1] * ry + d[2] * rz) * f; if (v < 0 || u + v > 1) return Infinity;
  const t = (bx * rx + by * ry + bz * rz) * f; return t > 1e-6 ? t : Infinity;
}
/* how far a line from o along d goes before it meets metal (Infinity: it leaves) */
function reach(G, o, d) {
  if (!G) return Infinity;
  let t0 = 0, t1 = 1e9; for (let c = 0; c < 3; c++) { if (Math.abs(d[c]) < 1e-9) { if (o[c] < G.lo[c] || o[c] > G.hi[c]) return Infinity; continue; } const a = (G.lo[c] - o[c]) / d[c], b = (G.hi[c] - o[c]) / d[c]; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } if (t0 > t1) return Infinity;
  const H = G.H, i = [0, 1, 2].map((c) => Math.min(G.n[c] - 1, Math.max(0, Math.floor((o[c] + d[c] * (t0 + 1e-6) - G.lo[c]) / H)))), s = d.map((v) => v > 0 ? 1 : -1), dt = d.map((v) => Math.abs(v) < 1e-9 ? 1e9 : H / Math.abs(v)), nx = [0, 1, 2].map((c) => Math.abs(d[c]) < 1e-9 ? 1e9 : (G.lo[c] + (i[c] + (d[c] > 0 ? 1 : 0)) * H - o[c]) / d[c]);
  for (;;) {
    const g = G.C.get((i[0] * G.n[1] + i[1]) * G.n[2] + i[2]), c = nx[0] < nx[1] ? nx[0] < nx[2] ? 0 : 2 : nx[1] < nx[2] ? 1 : 2;
    if (g) { let best = Infinity; for (const t of g) best = Math.min(best, crosses(o, d, G.T[t])); if (best <= nx[c] + 1e-6) return best; }
    if (nx[c] > t1) return Infinity; i[c] += s[c]; if (i[c] < 0 || i[c] >= G.n[c]) return Infinity; nx[c] += dt[c];
  }
}
/* a gun's triangles, by the part they belong to, mm from its sight line; and only those that lie in the open */
function trianglesOf(m, open = 38) {
  const F = new Float32Array(m.buf), B = new Uint8Array(m.buf), I = m.idx, all = m.parts.map(() => []), out = m.parts.map(() => []);
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i], I[i + 1], I[i + 2]], t = [a, b, c].flatMap((v) => [F[v * 5] * 1000, F[v * 5 + 1] * 1000, F[v * 5 + 2] * 1000]), k = B[a * 20 + 19]; all[k].push(t); if ((B[a * 20 + 17] + B[b * 20 + 17] + B[c * 20 + 17]) / 3 >= open) out[k].push(t); }
  return { all, out };
}
const by = (M, t) => { if (!M) return t; const r = new Array(9); for (let v = 0; v < 9; v += 3) for (let c = 0; c < 3; c++) r[v + c] = M[c * 4] * t[v] + M[c * 4 + 1] * t[v + 1] + M[c * 4 + 2] * t[v + 2] + M[c * 4 + 3] * 1000; return r; };
/* what hangs on a gun where its seats and its tape have it (gun-kit.ts), each a part that stays where it is: {parts, all, out} */
function hungOn(s, what, far) {
  const { CinderViewmodels: V, CinderGunKit: K } = globalThis, L = { parts: [], all: [], out: [] };
  const put = (name, key, M) => { const T = trianglesOf(V.mesh(key, far)); T.all.forEach((q, i) => { L.parts.push({ hung: name }); L.all.push(q.map((t) => by(M, t))); L.out.push(T.out[i].map((t) => by(M, t))); }); };
  for (const w of what) {
    if (w === 'torch') { put('torch', s.tapeKey, null); continue; }
    const q = s.seats[w], fr = K.seated({ O: [0, 0, 0], F: [1, 0, 0], R: [0, 1, 0], U: [0, 0, 1] }, q.at, q.roll, { O: [0, 0, 0], F: [0, 0, 0], R: [0, 0, 0], U: [0, 0, 0] });
    const M = [0, 1, 2].flatMap((c) => [fr.F[c], fr.R[c], fr.U[c], fr.O[c]]); put(w, 'kit:' + w, M); if (q.on) put(q.on, 'kit:' + q.on, M);
  }
  return L;
}
/* {gun, rows: [{pair, rest, most, at, where, deep}], moments}; k: the share of the moments looked at; far: the coarse model;
   hung: what hangs on it */
function check(id, { k = 1, far = 0, hung = [] } = {}) {
  const { CinderActions: A, CinderViewmodels: V } = load(), key = V.key(id, PISTOLS.includes(id) ? 'PISTOL' : null); V.parts(key);
  const s = V.SPECS[key], m = V.mesh(key, far), { all, out } = trianglesOf(m), L = moments(id, s, k), seenOf = new Map(), H = 6, X = hungOn(s, hung, far);
  const parts = m.parts.concat(X.parts); all.push(...X.all); out.push(...X.out);
  const name = (p) => p.hung || (p.tag ? p.tag.replace(/^tip$/, 'belt') : 'body'), piece = parts.map((p) => p.tag ? { k: 'mesh', tag: p.tag, j: p.j, c: p.lo.map((v, i) => (v + p.hi[i]) / 2), s: p.lo.map((v, i) => p.hi[i] - v) } : null), M12 = new Float32Array(12);
  let first = null;
  for (const [label, o] of L) {
    const C = stateAt(id, s, o), at = piece.map((q) => { if (!q) return null; const l = A.place(q, C, s); if (l === A.HIDE) return false; if (!l) return null; A.matrix(l, M12, 0); return Array.from(M12); });
    const sign = at.map((x) => x ? x.map((v) => v.toFixed(5)).join() : String(x)); if (first && sign.every((x, i) => x === first[i])) continue;
    const moved = sign.map((x, i) => !first || x !== first[i]); first ||= sign;
    /* what has moved, in a grid; everything looked up in it */
    const G = new Map(), movers = [], U = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    parts.forEach((p, i) => { if (moved[i] && at[i] !== false) for (const q of out[i]) { const t = by(at[i], q), b = boxOf(t); for (let c = 0; c < 3; c++) { U[c] = Math.min(U[c], b[c]); U[c + 3] = Math.max(U[c + 3], b[c + 3]); } movers.push({ i, b, t, seen: 0 }); } });
    const cells = (b, f) => { for (let x = Math.floor(b[0] / H); x <= Math.floor(b[3] / H); x++) for (let y = Math.floor(b[1] / H); y <= Math.floor(b[4] / H); y++) for (let z = Math.floor(b[2] / H); z <= Math.floor(b[5] / H); z++) f((x + 512) * 1048576 + (y + 512) * 1024 + z + 512); };
    movers.forEach((e) => cells(e.b, (c) => { const g = G.get(c); if (g) g.push(e); else G.set(c, [e]); }));
    let whole = null, stamp = 0;
    const shows = (R) => { whole ||= grid(parts.flatMap((p, i) => at[i] === false ? [] : all[i].map((q) => by(at[i], q)))); const from = R.at.map((v, c) => v + (R.n1[c] + R.n2[c]) * .06); let n = 0; for (const d of WAYS) if (d[0] * R.n1[0] + d[1] * R.n1[1] + d[2] * R.n1[2] > .06 && d[0] * R.n2[0] + d[1] * R.n2[1] + d[2] * R.n2[2] > .06 && reach(whole, from, d) === Infinity && ++n > 1) return true; return false; };
    const look = (i, b, t) => {
      if ([0, 1, 2].some((c) => b[c] > U[c + 3] || b[c + 3] < U[c])) return; stamp++;
      cells(b.map((v, c) => c < 3 ? Math.max(v, U[c]) : Math.min(v, U[c])), (c) => { for (const e of G.get(c) || []) {
        if (e.seen === stamp) continue; e.seen = stamp; if (e.i === i || moved[i] && e.i < i || [0, 1, 2].some((k2) => e.b[k2] > b[k2 + 3] || e.b[k2 + 3] < b[k2])) continue;
        const R = cut(e.t, t); if (!R || !shows(R)) continue;
        const pair = [name(parts[e.i]), name(parts[i])].sort().join(' and '), w = seenOf.get(pair) || seenOf.set(pair, {}).get(pair), q = w[label] ||= { len: 0, at: [0, 0, 0], deep: 0 }; q.len += R.len; R.at.forEach((v, n) => q.at[n] += v * R.len); q.deep = Math.max(q.deep, R.deep); } });
    };
    parts.forEach((p, i) => { if (!moved[i] && at[i] !== false) for (const q of out[i]) { const t = by(at[i], q); look(i, boxOf(t), t); } });
    for (const e of movers) look(e.i, e.b, e.t);
  }
  const rows = []; for (const [pair, w] of seenOf) { const rest = w['at rest'] ? w['at rest'].len : 0; let best = null, at = ''; for (const l in w) if (!best || w[l].len > best.len) { best = w[l]; at = l; } rows.push({ pair, rest, most: best.len, at, where: best.at.map((v) => Math.round(v / best.len)), deep: best.deep }); }
  return { gun: id, moments: L.length, rows: rows.sort((a, b) => (b.most - b.rest) - (a.most - a.rest)) };
}
module.exports = { load, check, grid, reach, trianglesOf, LONG, PISTOLS };
if (require.main === module) {
  const ids = process.argv.slice(2), MIN = +(process.env.MIN || 3);
  for (const id of ids.length ? ids : [...LONG, ...PISTOLS]) { const t = Date.now(), [gun, ...hung] = id.split('+'), r = check(gun, { far: +(process.env.FAR || 0), hung }), L = r.rows.filter((q) => q.most >= MIN); console.log('\n' + id + ': ' + r.moments + ' moments, ' + ((Date.now() - t) / 1000).toFixed(1) + ' s' + (L.length ? '' : ', clear')); for (const q of L) console.log('  ' + q.pair.padEnd(24) + 'at rest ' + q.rest.toFixed(0).padStart(4) + '   most ' + q.most.toFixed(0).padStart(4) + ' mm, ' + q.at + ', about ' + q.where.join(' ') + ', ' + q.deep.toFixed(1) + ' deep'); }
}
