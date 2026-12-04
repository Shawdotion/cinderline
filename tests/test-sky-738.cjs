/* The air aloft 7.38: the globe's sky (sky.ts) and the battle's air aloft (air.ts).

   Shape and direction, not golden numbers: that the circulation goes the right way (easterly trades in the tropics,
   westerlies in mid-latitudes, westerly jets growing with height to the tropopause and stronger in each hemisphere's
   winter); that the thermal wind holds (the wind's change with height is the one its temperature gradient asks for,
   d(u/T)/dz = -(g / f T^2) dT/dy); that a summer afternoon's sea breeze blows onshore at a Vir coast and the night's land
   breeze offshore before dawn; that a mountain wave's wavelength is 2 pi U / N of the column's own wind and stability;
   that the battle's air is unchanged without an atlas place and continuous through 100 to 150 m with one; that the
   sky is one sky (the sea's wind is the sky's) and the same sky whoever asks; and that THE WORLD's AIR layer (world-ui.ts,
   on a stub page and canvases that write down their calls) draws the sky's wind on the planet and on the sheet, its jets
   and its named winds, keeps its drawing while nothing moves, and opens a sounding where the map is clicked. Round two:
   cloud from its causes and in sight, one air for what flies, sound through the air; and (its fixer) that a battle's own
   dry day stands under no rain the sky knows, and that sound bent down by the wind or an inversion carries, never steps.
   Round three: the cloud's shape, that a cumulus's extinction falls smoothly to nothing at its eroded edge, that its top
   grows through its early life, that the sight's walk through an eroded edge is a fine walk's, and that the ground under
   a cell has less of the sun than the ground in the open; and the cloud's shadow, that the sun's beam at a point is the
   sight's own walk toward the sun, that more of the ground is in shadow as the sun goes down, and that a shadow takes the
   sun's share of the daylight, most of it by day, little and most of the red at dusk, none at night. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
const K = CinderSky, AT = CinderAtlasTime, AIR = CinderAir, A = CinderAtlas;
const G = 9.80665, RAD = Math.PI / 180;
const tOf = (m, d, hh) => AT.t(2028, m, d, hh, 0, 0);
/* a zonal mean: of f(column) over longitudes every 20 degrees and two days */
function zonal(lat, m, f) {
  let a = 0, k = 0;
  for (const d of [8, 22]) for (let lon = -180; lon < 180; lon += 20) { const c = K.build(lat, lon, tOf(m, d, 12), false); a += f(c, lat, lon, tOf(m, d, 12)); k++; }
  return a / k;
}
const u10 = (c) => K.read(c, c.site.elev + 10).u;
const uAt = (h) => (c) => K.freeWind(c, h).u;
const uP = (p) => (c, lat, lon, t) => K.freeWind(c, K.heightOfP(lat, lon, t, p)).u;

test('The circulation goes the right way: easterly trades, mid-latitude westerlies, westerly jets growing to the tropopause and stronger in winter', () => {
  for (const m of [1, 7]) for (const lat of [-15, 15]) assert.ok(zonal(lat, m, u10) < -1, 'the trades at ' + lat + ' in month ' + m);
  for (const m of [1, 7]) for (const lat of [-50, 50]) assert.ok(zonal(lat, m, u10) > 1, 'the westerlies at ' + lat + ' in month ' + m);
  for (const [lat, m] of [[30, 1], [45, 1], [-30, 7], [-45, 7]]) {
    const a = zonal(lat, m, uP(85000)), b = zonal(lat, m, uP(50000)), c = zonal(lat, m, uP(25000));
    assert.ok(a < b && b < c && c > 15, 'westerlies growing with height at ' + lat + ': ' + [a, b, c].map((x) => x.toFixed(1)).join(' < ') + ' m/s');
  }
  /* the strongest zonal-mean wind at 250 hPa between 20 and 70 degrees, in each hemisphere's winter and summer */
  const jet = (s, m) => { let best = -1e9; for (let a = 20; a <= 70; a += 5) best = Math.max(best, zonal(s * a, m, uP(25000))); return best; };
  const nJ = jet(1, 1), nS = jet(1, 7), sJ = jet(-1, 7), sS = jet(-1, 1);
  assert.ok(nJ > nS + 5 && sJ > sS + 3, 'jets stronger in winter: north ' + nJ.toFixed(1) + ' in January against ' + nS.toFixed(1) + ' in July; south ' + sJ.toFixed(1) + ' in July against ' + sS.toFixed(1) + ' in January');
  /* and easing above the tropopause in mid-latitudes' summer (the stratosphere warmer towards the pole) */
  const c = K.build(45, -150, tOf(7, 15, 12), false);
  assert.ok(K.freeWind(c, c.H + 5000).u < K.freeWind(c, c.H).u, 'the westerly eases above the tropopause');
});

test('The thermal wind holds: the wind\'s change with height is the one its temperature gradient asks for', () => {
  let checked = 0;
  /* columns away from the moving lows and highs (whose wind is their gradient wind, not the geostrophic), in both
     hemispheres and seasons */
  const cands = [];
  for (const m of [1, 7]) for (const lat of [25, 30, 35, 40, 45, -30, -35, -40]) for (let lon = -170; lon < 180; lon += 40) cands.push([lat, lon, m]);
  for (const [lat, lon, m] of cands) {
    if (checked >= 6) break;
    const t = tOf(m, 15, 12), z1 = 4000, z2 = 6000, d = 0.25;
    const c = K.build(lat, lon, t, false);
    if (Math.abs(c.pSys) > 30) continue;
    const a1 = K.read(c, z1), a2 = K.read(c, z2), f = 2 * 7.2921e-5 * Math.sin(lat * RAD);
    /* the temperature gradient northward at each height, from the sky's own temperatures either side */
    const dTdy = (z) => (K.at(lat + d, lon, z, t, undefined, { local: false }).T - K.at(lat - d, lon, z, t, undefined, { local: false }).T) / (2 * d * RAD * K.RE);
    const lhs = (a2.u / a2.T - a1.u / a1.T) / (z2 - z1);
    const mid = K.read(c, (z1 + z2) / 2), rhs = -G / (f * mid.T * mid.T) * dTdy((z1 + z2) / 2);
    assert.ok(Math.abs(lhs - rhs) < 0.15 * Math.abs(rhs) + 2e-7, 'thermal wind at ' + lat + ', ' + lon + ': d(u/T)/dz ' + lhs.toExponential(3) + ' against ' + rhs.toExponential(3));
    checked++;
  }
  assert.ok(checked >= 3, 'columns checked ' + checked);
});

test('A summer afternoon\'s sea breeze blows onshore at the Grey Sea\'s coast, and the land breeze offshore before dawn', () => {
  const ll = A.toLatLon('vir', 150, 432), st = K.site(ll.lat, ll.lon);
  assert.ok(st.fine && st.coast > 3 && st.coast < 20, 'a point 3 to 20 km inland of the Vir\'s sea coast (' + st.coast.toFixed(1) + ' km)');
  /* the land breeze is the shore's: read it 2 km out from the coast, along the same line */
  const sh = A.toLatLon('vir', 150 - st.onE * (st.coast + 2), 432 - st.onN * (st.coast + 2)), ss = K.site(sh.lat, sh.lon);
  assert.ok(ss.water && ss.coast > -5, 'a point just off the shore (' + ss.coast.toFixed(1) + ' km)');
  let on = 0, off = 0, days = 0, clear = 0;
  for (let d = 1; d <= 28; d += 3) {
    days++;
    /* (a land breeze needs the land colder than the sea: a clear night; under cloud the land hardly cools) */
    const night = K.build(sh.lat, sh.lon, AT.t(2027, 7, d, 4, 0, AT.ZONE_VIR), true), isClear = night.day && night.day.kind === 'CLEAR';
    /* the breeze's own share: the 10 m wind with the local winds less the large-scale sky's, onto the onshore direction */
    const part = (p, s, hh) => { const t = AT.t(2027, 7, d, hh, 0, AT.ZONE_VIR), a = K.read(K.build(p.lat, p.lon, t, true), s.elev + 10), b = K.read(K.build(p.lat, p.lon, t, false), s.elev + 10); return (a.u - b.u) * st.onE + (a.v - b.v) * st.onN; };
    if (part(ll, st, 15) > 0.5) on++;
    if (isClear) { clear++; if (part(sh, ss, 4) < -0.2) off++; }
  }
  assert.ok(on >= 0.7 * days && clear >= 3 && off >= 0.7 * clear, 'onshore at 15:00 on ' + on + ' of ' + days + ' July days, offshore at 04:00 on ' + off + ' of ' + clear + ' clear nights');
});

test('A mountain wave\'s wavelength is 2 pi U / N of the column\'s own cross-ridge wind and stability', () => {
  let found = 0;
  for (let k = 0; k < 90 && found < 3; k++) {
    const t = tOf(1, 1, 12) + k * 86400;
    for (const [x, y] of [[0, -560], [40, -600], [20, -320]]) {
      const ll = A.toLatLon('vir', x, y), c = K.build(ll.lat, ll.lon, t, true);
      if (!c.wave) continue;
      const w = c.wave, hC = w.crest + 500, e = 50;
      /* N from the column's own temperatures, N^2 = (g / T)(dT/dz + g / cp); U the large-scale wind across the ridge */
      const lo = K.read(c, hC - e), hi = K.read(c, hC + e), T = (lo.T + hi.T) / 2;
      const N = Math.sqrt(G / T * ((hi.T - lo.T) / (2 * e) + G / 1004.7)), W0 = K.freeWind(c, hC), U = W0.u * w.dx + W0.v * w.dy;
      const lam = 2 * Math.PI * U / N;
      assert.ok(Math.abs(w.lam - lam) < 0.1 * lam, 'wave at ' + x + ', ' + y + ': ' + (w.lam / 1000).toFixed(2) + ' km against 2 pi U / N = ' + (lam / 1000).toFixed(2) + ' km');
      assert.ok(w.lam > 2000 && w.lam < 40000, 'a mountain wave\'s length: ' + (w.lam / 1000).toFixed(1) + ' km');
      found++;
    }
  }
  assert.ok(found >= 1, 'mountain waves over the Vir\'s southern range in a winter');
});

test('The battle\'s air: unchanged without an atlas place, continuous through 100 to 150 m with one, and the sky above', () => {
  const S = CinderSim.Simulation;
  const mk = (atlas) => ({ wind: { x: 6, y: -2.5, gust: 1.4 }, map: { w: 3000, h: 3000 }, heightAt: () => 0, operationSeed: 4242, atlas,
    windAt(x, y, z, t) { return S.windAt ? S.windAt(this, x, y, z, t) : { x: this.wind.x, y: this.wind.y, z: 0 }; }, time: 0 });
  const place = { where: { lat: 50.6, lon: 24.1 }, when: { t: tOf(1, 20, 9) } };
  const bare = mk(null), placed = mk(place);
  /* no place: exactly the old air (the sky never read), as with the sky switched off */
  const M = S.skyAloftModel;
  for (const z of [5, 60, 120, 400, 3000, 9000]) {
    const a = AIR.wind(bare, 1200, 800, z, 30); M.on = false; const b = AIR.wind(placed, 1200, 800, z, 30); M.on = true;
    assert.deepEqual([a.x, a.y, a.z], [b.x, b.y, b.z], 'no place, no sky, at ' + z + ' m');
  }
  /* placed: the ground's own air as before up to 100 m, its mean (the met's, no gusts) as before to 150 m, and nothing
     jumps through the blend or the sky's boundary layer */
  for (const z of [5, 60, 100]) { const a = AIR.wind(bare, 1200, 800, z, 30), b = AIR.wind(placed, 1200, 800, z, 30); assert.ok(Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9, 'unchanged at ' + z + ' m'); }
  for (const z of [120, 150]) { const a = AIR.met(bare, 1200, 800, z, 30), b = AIR.met(placed, 1200, 800, z, 30); assert.ok(Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9, 'the mean unchanged at ' + z + ' m'); }
  let prev = null, worst = 0;
  for (let z = 90; z <= 2500; z += 1) { const w = AIR.wind(placed, 1200, 800, z, 30); if (prev) worst = Math.max(worst, Math.hypot(w.x - prev.x, w.y - prev.y, w.z - prev.z)); prev = w; }
  assert.ok(worst < 0.25, 'the largest change between heights a metre apart from 90 m to 2.5 km: ' + worst.toFixed(3) + ' m/s');
  /* aloft it is the sky's: the met message (the mean, no gusts) at 8 km is the sky's column at the met's hour */
  const met = AIR.met(placed, 1500, 1500, 8000, 30), tMet = Math.floor((place.when.t + 30) / AIR.MET_EVERY) * AIR.MET_EVERY;
  const c = K.build(place.where.lat, place.where.lon, tMet, true), sk = K.read(c, c.site.elev + 8000);
  assert.ok(Math.abs(met.x - sk.u) < 0.01 && Math.abs(met.y + sk.v) < 0.01, 'the met at 8 km is the sky\'s (' + met.x.toFixed(2) + ', ' + met.y.toFixed(2) + ' against ' + sk.u.toFixed(2) + ', ' + (-sk.v).toFixed(2) + ')');
  /* and the gusts are the sky's turbulence, sized by its EDR (sigma = 1.12 EDR L^(1/3)) wherever the ground's field has
     handed over: a July afternoon's convective boundary layer is felt at 300 m, not only above its top */
  const tj = tOf(7, 14, 12), july = mk({ where: { lat: 50.6, lon: 24.1 }, when: { t: tj } });
  const cj = K.build(50.6, 24.1, tj, true), e = K.read(cj, cj.site.elev + 300).edr, want = 1.12 * e * Math.cbrt(300);
  let s2 = 0, n2 = 0; for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) { const w = AIR.wind(july, 1500 + (i - 10) * 400, 1500 + (j - 10) * 400, 300, 30); s2 += w.z * w.z; n2++; }
  const sw = Math.sqrt(s2 / n2);
  assert.ok(e > 0.05 && sw > 0.5 * want && sw < 1.5 * want, 'vertical gusts at 300 m on a July afternoon: ' + sw.toFixed(2) + ' m/s against the sky\'s EDR ' + e.toFixed(3) + ' (' + want.toFixed(2) + ')');
});

test('One sky: the sea\'s wind is the sky\'s, and the sky is the same sky whoever asks', () => {
  const t = tOf(2, 10, 6);
  for (const [lat, lon] of [[56, 10], [55.5, 18], [-50, 30], [35, -40]]) {
    const a = AT.seaWind(lat, lon, t), b = K.seaWind(lat, lon, t);
    assert.deepEqual(a, b, 'atlas-time\'s sea wind is the sky\'s at ' + lat + ', ' + lon);
  }
  /* the same column from a fresh process, whatever was asked before */
  const ask = 'const c = CinderSky.column(50.5, 24, ' + t + '); console.log(JSON.stringify(c.levels.map((l) => [l.T, l.p, l.u, l.v, l.w, l.edr])))';
  const here = JSON.stringify(K.column(50.5, 24, t).levels.map((l) => [l.T, l.p, l.u, l.v, l.w, l.edr]));
  const { execFileSync } = require('node:child_process');
  const pre = ['dmath', 'sim', 'atlas-vir-data', 'atlas-planet-data', 'atlas', 'atlas-time', 'sky'].map((f) => 'require(' + JSON.stringify(GAME + '/' + f + '.js') + ');').join('');
  const there = execFileSync(process.execPath, ['-e', pre + ask]).toString().trim();
  assert.equal(there, here, 'the same column in a fresh process');
  /* and the day's cloud (atlas-time's weather) is the sky's cover there at that moment */
  const ll = A.toLatLon('vir', 20, 120), w = AT.weather({ sheet: 'vir', x: 20, y: 120, lat: ll.lat, lon: ll.lon, elev: 80, sea: 310 }, t);
  assert.equal(w.cloud, Math.round(K.cover(ll.lat, ll.lon, t) * 100) / 100, 'the day\'s cloud is the sky\'s');
});

test('Cloud from its causes: the cumulus base follows the dew-point depression, cumulus by day over warm land and not at night, a deck on a warm front\'s slope', () => {
  /* July afternoons inland and in the trades: the cumulus base is the condensation level of the ground's air, some 125 m
     for each kelvin of its dew-point depression (lifted, the air cools 9.8 K/km and its dew point 1.8) */
  let byDay = 0, bases = 0;
  for (const [la, lo, z] of [[50, 40, 3], [37, -79, -5], [50, 10, 1], [48.8, 25, 2], [18, -40, -2]]) {
    const d = K.clouds(la, lo, AT.t(2027, 7, 20, 15, 0, z)), nt = K.clouds(la, lo, AT.t(2027, 7, 21, 3, 0, z)), land = !K.site(la, lo).water;
    if (land) { assert.ok(!nt.conv, 'no cumulus over land at 03:00 at ' + la + ', ' + lo); if (d.conv) byDay++; }
    if (!d.conv) continue;
    const dd = d.conv.t0 - d.conv.td, want = 125 * dd;
    assert.ok(Math.abs(d.conv.lcl - want) < 0.06 * want, 'cumulus base ' + Math.round(d.conv.lcl) + ' m against 125 m x ' + dd.toFixed(1) + ' K at ' + la + ', ' + lo);
    assert.ok(d.conv.top > d.conv.base + 300 && d.layers.some((l) => l.cells && l.base === d.conv.base), 'the cumulus layer, its tops above its base');
    bases++;
  }
  assert.ok(byDay >= 3 && bases >= 4, 'cumulus on a July afternoon at ' + byDay + ' of 4 land places, ' + bases + ' bases checked');
  /* the deepest low of a southern winter: ahead of its warm front (along the front's normal) the shield stands on the
     frontal surface, its base rising 1 in 150; behind the low, in the cold air, there is none */
  let lo = null;
  for (let t = AT.t(2028, 6, 1, 0, 0, 0); t < AT.t(2028, 8, 1, 0, 0, 0); t += 6 * 3600) for (const s of K.systems(t)) if (!s.kind && s.track === 'south' && (!lo || s.dp > lo.dp)) lo = { ...s, t };
  const h = lo.lat >= 0 ? 1 : -1, at = (kx, ky) => { const px = lo.sig * (0.94 * kx + 0.342 * ky), py = h * lo.sig * (-0.342 * kx + 0.94 * ky), la = lo.lat + py / 111200; return [la, lo.lon + px / (111320 * Math.cos((la + lo.lat) / 2 * RAD))]; };
  let prev = -1;
  for (const k of [0.3, 0.7, 1.1]) {
    const [la, lon] = at(0.5, k), cl = K.clouds(la, lon, lo.t), f = cl.layers.find((l) => l.src === 'front');
    assert.ok(f, 'a frontal deck ' + k + ' sizes ahead of the warm front');
    const b = f.base - cl.ground;
    assert.ok(b > prev, 'its base rising ahead: ' + Math.round(b) + ' m at ' + k);
    if (k === 1.1) assert.ok(Math.abs(b - k * lo.sig / 150) < 0.1 * k * lo.sig / 150 && f.kind !== 'ns', 'on the frontal surface: ' + Math.round(b) + ' m against ' + Math.round(k * lo.sig / 150) + ' (' + f.kind + ')');
    prev = b;
  }
  const [bl, bn] = at(-1, -1);
  assert.ok(!K.clouds(bl, bn, lo.t).layers.some((l) => l.src === 'front'), 'no warm-front deck behind the low');
});
test('THE WORLD\'s air: the wind drawn on the planet and the sheet, the jets and the named winds, and a click opens a sounding', () => {
  for (const f of ['rail', 'freight', 'sea']) require('../game/' + f + '.js');
  /* the page as little as world-ui.ts touches it, the atlas map's overlay API, and canvases that write down their calls */
  const find = (nd, f) => { for (const c of nd.children || []) { if (f(c)) return c; const r = find(c, f); if (r) return r; } return null; };
  const ctx = () => { const log = [], tg = {}; return new Proxy(tg, { get: (o, k) => k in o ? o[k] : k === 'log' ? log : k === 'measureText' ? (x) => ({ width: 6 * String(x).length }) : (...a) => { log.push([k, ...a]); }, set: (o, k, v) => { o[k] = v; return true; } }); };
  const mk = (tag) => {
    const e = { tagName: tag.toUpperCase(), children: [], style: {}, className: '', id: '', _t: '', scrollTop: 0, classList: { add() {}, remove() {}, toggle() {} },
      append(...xs) { for (const x of xs) e.children.push(typeof x === 'string' ? { children: [], textContent: x } : x); }, querySelector: (q) => find(e, (c) => c.className === q.slice(1)) };
    Object.defineProperty(e, 'textContent', { get: () => e._t + e.children.map((c) => c.textContent).join(' '), set(v) { e._t = String(v); e.children = []; } });
    Object.defineProperty(e, 'innerHTML', { set() { e._t = ''; e.children = []; } });
    if (tag === 'canvas') e.getContext = () => e._g || (e._g = ctx());
    return e;
  };
  const wrap = mk('div'), ov = [], clk = [], wv = { X: 0, Y: 0, k: 170 }, view = { cx: 0, cy: -40, s: 0.6 }, W0 = 1000, H0 = 700;
  let mode = 'sheet';
  global.document = { createElement: mk, head: mk('head'), body: mk('body'), getElementById: (id) => find(wrap, (c) => c.id === id) };
  global.requestAnimationFrame = () => {};
  global.CinderAtlasMap = { wrapEl: () => wrap, addOverlay: (f) => ov.push(f), onClick: (f) => clk.push(f), open() {}, setMode(m) { mode = m; }, mode: () => mode, isOpen: () => true,
    view, world: wv, redrawOverlay() {}, centre(x, y) { view.cx = x; view.cy = y; }, render() {} };
  /* (the planet plate carree here, and the sheet's own km: an overlay asks only for a point's pixel and back) */
  const api = {
    world: { mode: 'world', sheet: 'vir', view, world: wv, w: W0, h: H0, wPx: (lo, la) => [W0 / 2 + (lo * RAD - wv.X) * wv.k, H0 / 2 - (la * RAD - wv.Y) * wv.k],
      toLL: (px, py) => { const lo = ((px - W0 / 2) / wv.k + wv.X) / RAD, la = ((H0 / 2 - py) / wv.k + wv.Y) / RAD; return Math.abs(lo) > 180 || Math.abs(la) > 90 ? null : [lo, la]; } },
    sheet: { mode: 'sheet', sheet: 'vir', view, w: W0, h: H0, toPx: (x, y) => [W0 / 2 + (x - view.cx) * view.s, H0 / 2 - (y - view.cy) * view.s], toKm: (px, py) => [view.cx + (px - W0 / 2) / view.s, view.cy - (py - H0 / 2) / view.s] }
  };
  api.world.fromLL = api.world.wPx;
  api.sheet.toLL = (px, py) => { const k = api.sheet.toKm(px, py), ll = A.toLatLon('vir', k[0], k[1]); return [ll.lon, ll.lat]; };
  api.sheet.fromLL = (lo, la) => { const q = A.fromLatLon('vir', la, lo); return api.sheet.toPx(q.x, q.y); };
  const draw = (m) => { mode = m; const g = ctx(); g.drawImage = (...a) => g.log.push(['drawImage', ...a]); for (const f of ov) f(g, api[m]); return g; };
  require('../game/world-ui.js');
  CinderWorld.open();
  /* the planet at 10 m: the hour's fields worked, the streamlines over it, the jets faint, the surface's names */
  mode = 'world'; CinderWorld.air({ on: true, level: '10m' });
  assert.ok(CinderWorld.airWork(), 'the hour\'s fields in hand');
  draw('world');
  let st = CinderWorld.airStats();
  assert.ok(st.region === 'world' && st.streams > 300 && st.jets > 20, 'on the planet: ' + st.streams + ' streamlines, ' + st.jets + ' jet cores');
  assert.ok(st.labels.some((l) => /trades|westerlies|easterlies|doldrums/.test(l)), 'the named winds where they blow: ' + st.labels.join(', '));
  /* nothing moved: the kept drawing is put down again, not drawn again */
  const g2 = draw('world');
  assert.ok(CinderWorld.airStats().kept === 1 && g2.log.some((e) => e[0] === 'drawImage'), 'the drawing kept');
  /* 250 hPa: the jets named along their cores */
  CinderWorld.air({ level: '250' }); assert.ok(CinderWorld.airWork());
  draw('world'); st = CinderWorld.airStats();
  assert.ok(st.level === '250' && st.labels.some((l) => /jet \d+ m\/s/.test(l)), 'the jets named: ' + st.labels.join(', '));
  /* the sheet: its own field, cut at its edge */
  mode = 'sheet'; CinderWorld.air({ level: '10m' }); assert.ok(CinderWorld.airWork());
  const g3 = draw('sheet'); st = CinderWorld.airStats();
  assert.ok(st.region === 'vir' && st.streams > 50 && CinderWorld.air().on, 'on the sheet: ' + st.streams + ' streamlines');
  /* a click where nothing else is opens the sky's column there: its card names the tropopause, its drawing has lines */
  mode = 'world';
  const p = api.world.wPx(-40, 15);
  assert.ok(clk[0](0, 0, p[0], p[1], api.world), 'the click opened a sounding');
  const card = find(wrap, (c) => c.id === 'worldCard'), body = card.querySelector('.wc-body').textContent;
  assert.ok(card.querySelector('.wc-head').textContent.includes('Sounding') && /tropopause/.test(body) && /At the map's levels/.test(body), 'the sounding\'s card');
  const cv = find(card, (c) => c.tagName === 'CANVAS');
  assert.ok(cv && cv._g && cv._g.log.filter((e) => e[0] === 'lineTo').length > 40, 'the sounding drawn');
  void g3;
  setTimeout(() => { delete global.document; delete global.CinderAtlasMap; delete global.requestAnimationFrame; }, 300);
});
test('One air: rounds, shells and aircraft fly through the battle\'s own air (the standard at its datum, or its place\'s sky from the ground up with no seam); thin air carries a shell farther and starves a rotor; off keeps the old', () => {
  const FL = CinderFlight, SH = CinderShells, SIM = CinderSim.Simulation;
  const flat = (o) => Object.assign({ heightAt: () => 0, map: { w: 400, h: 400 }, time: 0, operationSeed: 1 }, o);
  /* the standard at the datum, where flight.ts kept 1.225 exp(-z / 8,500 m), 9 % thin at 10 km */
  for (const z of [0, 1000, 10000]) assert.ok(Math.abs(FL.rho(z, flat({})) / AIR.at(z).rho - 1) < 1e-9, 'flight.ts reads the standard at ' + z + ' m');
  assert.ok(1.225 * Math.exp(-10000 / 8500) < 0.92 * AIR.at(10000).rho, 'the old air was thin aloft');
  /* a placed battle: its air is the sky's column at its place and hour, from the ground, smooth through 150 m and aloft */
  const lat = 54.0775, lon = 26.2973, t = tOf(6, 5, 10), elev = K.site(lat, lon).elev;
  const sim = flat({ atlas: { where: { lat, lon }, when: { t } }, datumASL: elev }), sky = K.at(lat, lon, elev, t), a0 = AIR.airOf(sim, 0);
  assert.ok(Math.abs(a0.T - sky.T) < 1e-9 && Math.abs(a0.p / sky.p - 1) < 1e-9, 'the ground\'s air is the sky\'s: ' + a0.T.toFixed(2) + ' K, ' + (a0.p / 100).toFixed(1) + ' hPa');
  for (const z of [149.5, 999.5, 4999.5]) { const lo = AIR.airOf(sim, z).rho, hi = AIR.airOf(sim, z + 1).rho; assert.ok(lo > hi && lo - hi < 2.5e-4, 'no step at ' + z + ' m: ' + (lo - hi).toExponential(2)); }
  assert.ok(Math.abs(AIR.airOf(sim, 3000).rho / K.at(lat, lon, elev + 3000, t).rho - 1) < 0.003, 'the column at 3 km');
  /* a gun's full charge at 30 degrees in still air: farther from a high, hot datum, shorter on a cold day */
  const N = SH.NATURE.gun, el = 30 * RAD, v = N.mv[4];
  const range = (s) => { let pz = 1.2; const e = FL.flight(s, [0, 0, 1.2], [v * Math.cos(el), 0, v * Math.sin(el)], SH.kOf(N), null, 0.02, 200, (o) => { if (o.vz < 0 && o.z <= 1.2) { o.stopK = (pz - 1.2) / (pz - o.z); return true; } pz = o.z; return false; }, true, { x: 0, y: 0, z: 0 }, N.cd); return e.x; };
  const r0 = range(flat({})), rHigh = range(flat({ datumASL: 1500, isaDT: 20 })), rCold = range(flat({ isaDT: -30 }));
  assert.ok(rHigh > 1.05 * r0 && rCold < 0.99 * r0, 'ranges ' + rCold.toFixed(0) + ' (cold) < ' + r0.toFixed(0) + ' < ' + rHigh.toFixed(0) + ' (high, hot)');
  /* a rotor's engines hold their rating low down and lose it high */
  const H60 = FL.ROTOR.h60;
  assert.ok(FL.powerAvail(H60, {}, AIR.at(500).rho) === H60.power && FL.powerAvail(H60, {}, AIR.at(4000).rho) < 0.9 * H60.power, 'the H-60\'s power high up');
  /* off: the old air, and every round dragged at sea level */
  SIM.oneAirModel.on = false;
  try { assert.ok(Math.abs(FL.rho(1000, sim) - 1.225 * Math.exp(-1000 / 8500)) < 1e-12 && AIR.sigmaOf(sim, 1000) === 1 && FL.powerAvail(H60, {}, 0.5) === H60.power, 'off: the old air'); } finally { SIM.oneAirModel.on = true; }
});
test('Cloud in sight: a man under a deck does not see an aircraft over it where the deck is cloud, does where it is broken, and sees one under its base', () => {
  const CL = CinderClouds, SIM = CinderSim.Simulation, ll = A.toLatLon('vir', 150, 300), elev = K.site(ll.lat, ll.lon).elev;
  /* a broken deck with no cumulus, the first among a few days' hours */
  let t = 0, D = null;
  for (const [m, d] of [[9, 20], [10, 15], [5, 20], [3, 14], [11, 5]]) { for (let hh = 0; hh < 24 && !D; hh += 3) { const c = K.clouds(ll.lat, ll.lon, tOf(m, d, hh)); D = c.layers.some((l) => l.cells) ? null : c.layers.find((l) => l.kind !== 'fog' && l.cover > 0.15 && l.cover < 0.85 && l.tau > 8) || null; t = tOf(m, d, hh); } if (D) break; }
  assert.ok(D, 'a broken deck');
  const F = K.field(ll.lat, ll.lon, t), mid = (D.base + D.top) / 2, o = {};
  let wet = null, dry = null;
  for (let i = 0; i < 400 && !(wet && dry); i++) { const e = (i % 20) * 230 - 2300, nn = Math.floor(i / 20) * 230 - 2300; F.atXY(e, nn, mid, t, o); if (o.cloud && !wet && F.atXY(e + 60, nn, mid, t, {}).cloud) wet = [e, nn]; if (!o.cloud && !dry && CL.lineTau(F, e, nn, elev, e + 60, nn, D.top + 300, t) === 0) dry = [e, nn]; }
  assert.ok(wet && dry, 'cloud and a break');
  const sim = { atlas: { where: { lat: ll.lat, lon: ll.lon }, when: { t } }, datumASL: elev, map: { w: 2000, h: 2000 }, heightAt: () => 0, time: 0 };
  const at = (p, z) => ({ x: 1000 + p[0], y: 1000 - p[1], z });
  const man = at(wet, 1.6), over = at([wet[0] + 60, wet[1]], D.top - elev + 300), under = at([wet[0] + 60, wet[1]], D.base - elev - 150);
  const tauOver = CL.tau(sim, man, over);
  assert.ok(tauOver > 3.91 && !SIM.prototype.cloudClear.call(sim, man, over), 'through the deck: tau ' + tauOver.toFixed(1) + ' (the deck ' + D.kind + ' ' + Math.round(D.base - elev) + ' to ' + Math.round(D.top - elev) + ' m, ' + Math.round(100 * D.cover) + '%)');
  assert.ok(CL.tau(sim, man, under) === 0 && SIM.prototype.cloudClear.call(sim, man, under), 'under its base: clear');
  assert.ok(SIM.prototype.cloudClear.call(sim, at(dry, 1.6), at([dry[0] + 60, dry[1]], D.top - elev + 300)), 'through a break: clear');
  /* the same line read the other way (a pilot over the deck looking down at the man): lost against the ground too */
  assert.ok(!SIM.prototype.cloudClear.call(sim, over, man, CL.C_GROUND), 'from above: the man is lost');
  /* off the atlas, or the switch off: everything clear, as before */
  assert.ok(SIM.prototype.cloudClear.call({ atlas: null, time: 0 }, man, over), 'no place: clear');
  SIM.cloudSightModel.on = false;
  try { assert.ok(SIM.prototype.cloudClear.call(Object.assign({}, sim), man, over), 'off: clear'); } finally { SIM.cloudSightModel.on = true; }
});
test('The air takes sound as ISO 9613-1 has it: the absorption rises steeply with frequency and falls as the air grows more humid', () => {
  const SA = CinderSoundAir, T10 = 283.15, p = 101325;
  const a = (f, T, rh) => SA.alpha(f, T, p, rh) * 1000;   /* dB a km */
  /* at 10 C and 70 %, octave by octave up from 63 Hz, each more than the last, 4 kHz more than ten times 500 Hz */
  for (let b = 1; b < SA.NB; b++) assert.ok(a(SA.FM[b], T10, 0.7) > a(SA.FM[b - 1], T10, 0.7) * 1.4, 'not rising at ' + SA.BANDS[b] + ' Hz');
  assert.ok(a(4000, T10, 0.7) > 10 * a(500, T10, 0.7), '4 kHz against 500 Hz');
  /* drier air takes more of the whine: at 4 kHz the water's own relaxation lies below it, so less water, more loss */
  assert.ok(a(4000, T10, 0.2) > 1.5 * a(4000, T10, 0.5) && a(4000, T10, 0.5) > a(4000, T10, 0.8), 'humidity at 4 kHz');
  /* and it is the standard's own: ISO 9613-2 Table 2's row for 10 C and 70 % (computed from 9613-1), within its rounding */
  const tab = [0.1, 0.4, 1.0, 1.9, 3.7, 9.7, 32.8, 117];
  for (let b = 0; b < SA.NB; b++) if (tab[b] >= 1) assert.ok(Math.abs(a(SA.FM[b], T10, 0.7) / tab[b] - 1) < 0.05, 'ISO 9613-2 Table 2 at ' + SA.BANDS[b] + ' Hz: ' + a(SA.FM[b], T10, 0.7).toFixed(2) + ' against ' + tab[b]);
});
test('A jet heard from 8 km arrives later, from where it was, and with less of its whine than from 300 m', () => {
  const SA = CinderSoundAir, SIM = CinderSim.Simulation;
  /* a battle with no atlas place: the standard day, its weather's humidity, still air; a jet at military power flying
     east at 300 m and 250 m/s, its places kept as the battle keeps them (soundair.track) */
  const jet = { id: 1, team: 0, x: 0, y: 5000, z: 300, angle: 0, speed: 250, fm: { thr: 1 } };
  const sim = Object.assign(Object.create(SIM.prototype), { map: { w: 40000, h: 40000 }, heightAt: () => 0, wind: { x: 0, y: 0, speed: 0 }, weather: 'CLEAR', timeOfDay: 'day', time: 0, tick: 0, aircraft: [jet], rotors: [] });
  for (let i = 0; i <= 120 * 2; i++) { sim.time = i / 2; sim.tick = i; jet.x = 250 * sim.time; SA.track(sim); }
  const src = sim.soundAirSources()[0];
  assert.ok(src && src.kind === 'jet', 'the jet is a source');
  /* the hearer abeam of where the jet is now, on the ground 300 m and 8 km to the south of its track */
  const near = sim.soundAirLevel(src, jet.x, 5000 + 300), far = sim.soundAirLevel(src, jet.x, 5000 + 8000);
  assert.ok(far.tau > 20 && far.tau > 15 * near.tau, 'later: ' + near.tau.toFixed(2) + ' s and ' + far.tau.toFixed(1) + ' s');
  /* from where it was: the far hearer hears it from some 250 tau metres back along its track */
  const back = jet.x - far.from.x;
  assert.ok(Math.abs(back - 250 * far.tau) < 0.05 * 250 * far.tau, 'from ' + Math.round(back) + ' m back, against ' + Math.round(250 * far.tau));
  /* with less of its whine: the 4 kHz band against the 250 Hz band, and the low pass a voice is given */
  const tilt = (r) => r.L[6] - r.L[2];
  assert.ok(tilt(far) < tilt(near) - 30, 'the whine against the roar: ' + tilt(near).toFixed(1) + ' dB near, ' + tilt(far).toFixed(1) + ' far');
  assert.ok(far.LA < near.LA - 25, 'quieter: ' + near.LA.toFixed(1) + ' and ' + far.LA.toFixed(1) + ' dB(A)');
  const vn = SA.voice(sim, jet.x, 5000, 300, jet.x, 5300, 1.5), vf = SA.voice(sim, far.from.x, 5000, 300, jet.x, 13000, 1.5);
  assert.ok(vf.cutoff < 600 && vn.cutoff > 1500, 'the low pass: ' + Math.round(vn.cutoff) + ' Hz near, ' + Math.round(vf.cutoff) + ' Hz far');
  /* and with the air's switch off, nobody hears it this way */
  SIM.soundAirModel.on = false;
  try { assert.equal(sim.soundAirLevel(src, jet.x, 5300), null, 'off'); } finally { SIM.soundAirModel.on = true; }
});
test('One day: a battle\'s own dry day stands under no rain the sky knows, its wet day under the sky\'s deck; and a deck renamed keeps its breaks', () => {
  /* placed-full1's place, on a region's border (atlas-time counts it the upper region's), over a month of days at noon:
     where its own day is CLEAR the sky has no wet day's deck there and does not rain; where it is wet, the deck is there */
  const x = 150, y = 400, ll = A.toLatLon('vir', x, y), at = A.at('vir', x, y);
  let dry = 0, wet = 0;
  for (let d = 1; d <= 30; d++) {
    const t = AT.t(2027, 9, d, 12, 0, AT.ZONE_VIR), w = AT.weather({ sheet: 'vir', x, y, lat: ll.lat, lon: ll.lon, elev: at.elev, sea: Math.max(0, 430 - y), zone: AT.ZONE_VIR }, t), c = K.clouds(ll.lat, ll.lon, t);
    const deck = c.layers.find((l) => l.src === 'day');
    if (w.kind === 'CLEAR') { dry++; assert.ok(!deck && !(c.precip.mmh > 0.1 && c.layers.some((l) => l.src === 'day' || l.src === 'front')), 'a dry day under a wet deck on 9/' + d); }
    else { wet++; assert.ok(deck && deck.cover > 0.9, 'a wet day with its deck on 9/' + d); }
  }
  assert.ok(dry > 5 && wet > 3, 'days of both: ' + dry + ' dry, ' + wet + ' wet');
  /* a deck's pattern belongs to what makes it: the mid cloud of the ascent as altocumulus and as altostratus reads the
     same breaks (the first cut re-drew 59 % of a 24 km square where the name changed) */
  const L = { kind: 'ac', src: 'ascent', u: 3, v: -2 }, L2 = { kind: 'as', src: 'ascent', u: 3, v: -2 };
  assert.deepEqual(K.patOf(L), K.patOf(L2), 'one pattern for the ascent\'s deck whatever its name');
});
test('Sound bent down carries: downwind and under a night inversion a helicopter is no quieter than in still air, and its level never steps with range', () => {
  const SA = CinderSoundAir, AIRo = CinderAir;
  const stub = (o) => Object.assign({ map: { w: 40000, h: 40000 }, heightAt: () => 0, wind: { x: 0, y: 0, speed: 0 }, weather: 'CLEAR', timeOfDay: 'day', time: 0 }, o || {});
  const E = (sim, r) => SA.path(sim, 10000, 10000, 50, 10000 + r, 10000, 1.5, 0).E[2];
  const still = stub(), down = stub({ wind: { x: 8, y: 0, speed: 8 } }), up = stub({ wind: { x: -8, y: 0, speed: 8 } });
  let prevD = null, prevU = null, worst = 0;
  for (let r = 400; r <= 8000; r += 50) {
    const s0 = E(still, r), d = E(down, r), u = E(up, r);
    assert.ok(d <= s0 + 0.5, 'downwind quieter than still air at ' + r + ' m: ' + d.toFixed(1) + ' against ' + s0.toFixed(1) + ' dB');
    assert.ok(u >= s0 - 0.5, 'upwind louder than still air at ' + r + ' m');
    if (prevD !== null) worst = Math.max(worst, Math.abs(d - prevD), Math.abs(u - prevU));
    prevD = d; prevU = u;
  }
  assert.ok(worst < 3, 'the largest step in 50 m of range, downwind or upwind: ' + worst.toFixed(1) + ' dB');
  /* a night inversion of 3 K a hundred metres up to 150 m, still air: past the turned rays' reach the duct carries it,
     never the shadow's loss */
  const real = AIRo.airOf;
  AIRo.airOf = (sim, z, o) => { o = o || {}; const T = z < 150 ? 283 + 0.03 * z : 287.5 - 0.0065 * (z - 150); o.T = T; o.p = 101325 * Math.exp(-z / 8400); o.rho = o.p / (287.05 * T); o.a = Math.sqrt(1.4 * 287.05 * T); o.sigma = o.rho / 1.225; return o; };
  try {
    const night = stub({ time: 60 * 7, timeOfDay: 'night' });
    let prev = null, step = 0, duct = 0;
    for (let r = 2000; r <= 10000; r += 100) { const P = SA.path(night, 10000, 10000, 50, 10000 + r, 10000, 1.5, 60 * 7); if (P.kind === 'duct') duct++; if (prev !== null) step = Math.max(step, Math.abs(P.E[2] - prev)); prev = P.E[2]; assert.ok(P.kind !== 'shadow', 'no shadow under an inversion at ' + r + ' m'); }
    assert.ok(duct > 10 && step < 3, 'the duct beyond the turned rays (' + duct + ' ranges), the largest step ' + step.toFixed(1) + ' dB');
  } finally { AIRo.airOf = real; }
});
test('The cloud\'s shape: a cumulus\'s extinction falls smoothly to nothing at its eroded edge, its top grows through its early life, the sight through its edge is a fine walk\'s, and the ground under it has less of the sun', () => {
  const CL = CinderClouds, o = {};
  /* a September afternoon's fair-weather cumulus at two Vir places, nothing else at their heights; the first hour with a
     mature cell (in the middle of its life, 400 m deep and more) clear of the others */
  let ll = null, t = 0, F = null, cs = null, q = null;
  for (const [x0, y0] of [[20, 120], [0, 0]]) for (const hh of [13, 14, 15]) {
    if (q) break;
    ll = A.toLatLon('vir', x0, y0); t = AT.t(2027, 9, 5, hh, 0, AT.ZONE_VIR); F = K.field(ll.lat, ll.lon, t); cs = F.cells(10, t);
    q = cs.find((c) => c.phase > 0.45 && c.phase < 0.65 && c.top - c.base > 400 && c.r > 450 && cs.every((d) => d === c || Math.hypot(d.x - c.x, d.y - c.y) > 1.3 * c.r + d.r)) || null;
  }
  assert.ok(q && !F.clouds.layers.some((l) => !l.cells && l.top > q.base && l.base < q.top), 'a mature cell clear of the others, no deck at its heights');
  /* out from its axis a quarter of the way up, along four bearings: the extinction runs from its core's down to nothing
     over tens of metres, never by more than a third of the core's in a step of an eightieth of its radius (round two's
     cell was a wall, all of it in one step), and none past its outline */
  const h = q.base + 0.25 * (q.top - q.base);
  F.atXY(q.x, q.y, h, t, o); const core = o.beta;
  assert.ok(core > 0.01, 'the core: ' + core.toFixed(4) + '/m');
  let worst = 0, soft = 0, last = 0;
  for (const b of [0, 90, 180, 270]) {
    let prev = core;
    for (let d = q.r / 80; d < 1.3 * q.r; d += q.r / 80) {
      F.atXY(q.x + d * Math.sin(b * RAD), q.y + d * Math.cos(b * RAD), h, t, o);
      worst = Math.max(worst, Math.abs(o.beta - prev)); if (o.beta > 0 && o.beta < 0.9 * core) soft++; if (o.beta > 0) last = Math.max(last, d);
      prev = o.beta;
    }
  }
  assert.ok(worst < 0.34 * core && soft >= 8 && last <= q.r, 'the edge: the largest step ' + (worst / core).toFixed(3) + ' of the core, ' + soft + ' samples between, cloud out to ' + Math.round(last) + ' of ' + Math.round(q.r) + ' m');
  /* a cell just born, read through its life by its number: its top rising from its base while it is young (its
     parcel's rise), and lower as it dies than in its prime */
  /* (one whose parcel goes some way up, so it is still rising through the first third of its life: a cell 100 m deep has
     risen in two minutes, and its top then moves only with the minute's base, which every cell stands on) */
  const y = cs.find((c) => c.phase < 0.06 && c.topMax - c.base > 400);
  assert.ok(y, 'a cell just born');
  const life = y.kind === 'cu' ? 1200 : y.kind === 'tcu' ? 2100 : 3600, tb = t - y.phase * life, at = (ph) => { const c = K.cells(ll.lat, ll.lon, tb + ph * life, 30).find((d) => d.id === y.id); return c.top - c.base; };
  const tops = [0.05, 0.15, 0.25, 0.35].map(at), prime = at(0.6), late = at(0.95);
  assert.ok(tops[0] > 0 && tops.every((v, i) => i === 0 || v > tops[i - 1]) && late < prime, 'its top over its life: ' + tops.map(Math.round).join(' < ') + ' m, ' + Math.round(prime) + ' m in its prime, ' + Math.round(late) + ' m dying');
  /* lines grazing cells' eroded edges (0.6 to 1.05 of their radius off their axes), the sight's 40 m walk against a 1 m
     one: the same seen or lost on nineteen in twenty and more, the optical depth within a few per cent */
  const fine = (e0, n0, h0, e1, n1, h1) => { const Ln = Math.hypot(e1 - e0, n1 - n0, h1 - h0), m = Math.ceil(Ln), p = {}; let s = 0; for (let k = 0; k < m; k++) { const f = (k + 0.5) / m; F.atXY(e0 + (e1 - e0) * f, n0 + (n1 - n0) * f, h0 + (h1 - h0) * f, t, p); s += p.beta * Ln / m; } return s; };
  let agree = 0, lines = 0; const errs = [], lim = Math.log(1 / CL.EPS);
  for (const c of cs.filter((d) => d.top - d.base > 300).slice(0, 12)) for (let k = 0; k < 6; k++) {
    const a = k * 1.047, off = c.r * (0.6 + 0.09 * k), hm = c.base + 0.3 * (c.top - c.base);
    const px = c.x + off * Math.cos(a), py = c.y + off * Math.sin(a), dx = -Math.sin(a), dy = Math.cos(a);
    const L0 = [px - 3000 * dx, py - 3000 * dy, hm - 200, px + 3000 * dx, py + 3000 * dy, hm + 200];
    const s = CL.lineTau(F, ...L0, t), f = fine(...L0);
    lines++; if ((s < lim) === (f < lim)) agree++; if (s > 0 || f > 0) errs.push(Math.abs(s - f) / Math.max(1, f));
  }
  errs.sort((a, b) => a - b);
  assert.ok(lines >= 30 && agree >= 0.95 * lines && errs[errs.length >> 1] < 0.05, 'the sight\'s walk against a fine one: ' + agree + ' of ' + lines + ' alike, median error ' + (errs[errs.length >> 1] || 0).toFixed(3));
  /* the sun's line from the ground (the same transmittance the drawing's shadows take): under the mature cell, where its
     middle's shadow falls, through it; at a point in the open, clear */
  const s = AT.sun(ll.lat, ll.lon, t), se = Math.sin(s.az * RAD) * Math.cos(s.elev * RAD), sn = Math.cos(s.az * RAD) * Math.cos(s.elev * RAD), sz = Math.sin(s.elev * RAD), g = F.clouds.ground;
  const toSun = (x, yy) => CL.lineTau(F, x, yy, g + 2, x + se / sz * 20000, yy + sn / sz * 20000, g + 2 + 20000, t);
  const hq = q.base + 0.3 * (q.top - q.base), under = [q.x - se / sz * (hq - g), q.y - sn / sz * (hq - g)];
  let open = null; for (let i = 0; i < 200 && !open; i++) { const x = q.x + (i % 20 - 10) * 250, yy = q.y + (Math.floor(i / 20) - 10) * 250; if (toSun(x, yy) === 0) open = [x, yy]; }
  const tu = toSun(...under);
  assert.ok(s.elev > 20 && tu > 3 && open, 'the sun ' + s.elev.toFixed(0) + ' degrees up: under the cell its line holds tau ' + tu.toFixed(1) + ' (' + (100 * Math.exp(-tu)).toFixed(1) + ' % of the direct sun), and a point in the open is clear');
});

test('The cloud\'s shadow: the sun\'s beam through the cloud is the sight\'s own walk, a shadow takes the sun\'s share of the daylight (deep by day, faint, red and long at dusk, none at night)', () => {
  const CL = CinderClouds, ll = A.toLatLon('vir', 150, 300), day = AT.t(2028, 1, 1, 0, 0, 0) + 184 * 86400;
  /* a July field of fair-weather cumulus in the morning, the sun 50 degrees up (by noon it has grown to cumulonimbus, whose
     anvils shade nearly all of it), and as the sun goes down (5 degrees up), the same place */
  const at = (hh, mm) => { const t = day + hh * 3600 + mm * 60; return { t, F: K.field(ll.lat, ll.lon, t), s: AT.sun(ll.lat, ll.lon, t) }; };
  const noon = at(8, 0), dusk = at(18, 0), night = at(23, 0);
  const cuOf = (X) => X.F.clouds.layers.find((l) => l.cells);
  assert.ok(cuOf(noon) && cuOf(dusk) && noon.s.elev > 45 && dusk.s.elev > 2 && dusk.s.elev < 7 && night.s.elev < -6, 'cumulus at noon and at dusk, the sun ' + noon.s.elev.toFixed(0) + ' and ' + dusk.s.elev.toFixed(1) + ' degrees up');
  /* the beam's share at a point is e^(-tau) of the sight's own walk toward the sun (the drawing's shadow map is this on
     the card): in a mature cell's shadow almost nothing, in the open all of it */
  const g = noon.F.clouds.ground, { s } = noon, se = Math.sin(s.az * RAD) * Math.cos(s.elev * RAD), sn = Math.cos(s.az * RAD) * Math.cos(s.elev * RAD), sz = Math.sin(s.elev * RAD);
  const q = noon.F.cells(8, noon.t).filter((c) => c.top - c.base > 400 && c.fade > 0.8).sort((a, b) => b.r - a.r)[0];
  assert.ok(q, 'a mature cell at noon');
  const hq = q.base + 0.3 * (q.top - q.base), sh = [q.x - se / sz * (hq - g), q.y - sn / sz * (hq - g)];
  const B = CL.band(noon.F), walk = (x, y) => Math.exp(-CL.lineTau(noon.F, x, y, g, x + se / sz * (B[1] + 1 - g), y + sn / sz * (B[1] + 1 - g), B[1] + 1, noon.t, 12));
  const Ts = CL.sunT(noon.F, sh[0], sh[1], g, noon.t);
  let open = null, apart = 0;
  for (let i = 0; i < 400; i++) {
    const x = q.x + (i % 20 - 10) * 300, y = q.y + (Math.floor(i / 20) - 10) * 300, T = CL.sunT(noon.F, x, y, g, noon.t);
    if (!open && T > 0.999) open = [x, y];
    if (i % 20 === 7) apart = Math.max(apart, Math.abs(T - walk(x, y)));
  }
  assert.ok(Ts < 0.05 && open && apart < 1e-6, 'in the cell\'s shadow ' + (100 * Ts).toFixed(2) + ' % of the beam, the open ground has it all, and the beam is the sight\'s own walk (to ' + apart.toExponential(1) + ')');
  /* long at dusk: the share of the ground in shadow (a 21 by 21 grid of 400 m) is the field's cover and more by day (a
     cell's shadow is its whole body thrown along the sun, a tower 1.5 km deep at 50 degrees as long again as it is wide),
     and most of the ground as the sun goes down, the lines to it running kilometres through the cells' heights */
  const shaded = (X) => { let k = 0; for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) if (CL.sunT(X.F, (i - 10) * 400, (j - 10) * 400, X.F.clouds.ground, X.t) < 0.5) k++; return k / 441; };
  const fn = shaded(noon), fd = shaded(dusk);
  assert.ok(fn > cuOf(noon).cover - 0.1 && fd > 0.6 && fd > fn + 0.1, 'ground in shadow: ' + (100 * fn).toFixed(0) + ' % by day under ' + (100 * cuOf(noon).cover).toFixed(0) + ' % cumulus, ' + (100 * fd).toFixed(0) + ' % at dusk under ' + (100 * cuOf(dusk).cover).toFixed(0) + ' %');
  /* what a shadow takes: the sun's share of the daylight on level ground, most of it at noon and least of the blue (the
     shade is the sky's light, bluer), little at dusk, more of the red; at night there is no beam and so no shadow */
  const kn = CL.sunShare(noon.s.elev, g), kd = CL.sunShare(dusk.s.elev, g), kz = CL.sunShare(night.s.elev, g);
  assert.ok(kn.every((v) => v > 0.65 && v < 0.95) && kn[0] > kn[1] && kn[1] > kn[2], 'at noon the sun gives ' + kn.map((v) => v.toFixed(2)).join(', ') + ' of the red, green and blue');
  assert.ok(kd.every((v, i) => v < 0.5 && v < kn[i]) && kd[0] > kd[1] && kd[1] > kd[2], 'at dusk ' + kd.map((v) => v.toFixed(2)).join(', '));
  assert.ok(kz.every((v) => v === 0) && CL.sunT(night.F, 0, 0, g, night.t) === 0, 'at night no beam, no shadow');
});
console.log(n + ' tests passed');
