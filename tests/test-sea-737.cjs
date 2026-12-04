/* Sea lanes 7.37: the Grey Sea's ships, their lanes and berths, and the chain of papers across the sea.

   Shape and direction, not golden numbers: that the ship model goes the right way (more power is faster; a longer hull of
   the same form is faster, its wave-making coming at a higher speed by the root of its length; a head gale slows a ship,
   on the beam less, and the sea's cost grows with the wind; the atlas's sea wind has its gales and is one wind under one
   low); that the lanes are at sea from quay to quay every 100 m, off the land the map draws and in water deep enough
   but in the ports' channels, keep off the coast where the sea gives room, and have their roads in open water; that a
   quay holds one ship at a time, a ship that finds it taken waits at anchor for it, a spot apart, and every ship comes to
   her berth or her spot at a creep; that the papers run both ways
   across the sea (a Compact load names the voyage that landed it, a Corridor wagon's fuel the tanker that took it on);
   that a world's sea is the same sea whoever builds it; and that the map (world-ui.ts, on a stub page and a canvas that
   writes down its calls) draws the ships on the planet and the sheet, opens a ship's card and her loads' papers, counts
   the ships in its bar and follows one. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert = require('node:assert/strict');
const fs = require('node:fs');
let n = 0; function test(name, f) { f(); console.log('PASS ' + name); n++; }
for (const [, f] of fs.readFileSync(GAME + '/index.html', 'utf8').matchAll(/<script src="([^"]+)"/g)) { if (f === 'portraits.js') break; require('../game/' + f); }
for (const f of ['atlas-vir-data', 'atlas-planet-data', 'atlas', 'atlas-time', 'rail', 'freight', 'sea']) require('../game/' + f + '.js');
const SH = CinderShips, SEA = CinderSea, F = CinderFreight, AT = CinderAtlasTime;
const tEnd = AT.WAR.now + 86400;
const W = F.world(); W.ensure(tEnd);
const Z = W.sea;

test('The ship model goes the right way: power, length and weather', () => {
  const h = SH.hull('tanker', 4500);
  assert.ok(SH.settle(h, 1.0e6) < SH.settle(h, 2.0e6), 'more power, faster');
  /* the same form half as long again: power by displacement, so the same power a tonne */
  const C = SH.CLASSES.tanker, k = 1.5;
  SH.CLASSES.test_long = { ...C, key: 'test_long', L: C.L * k, B: C.B * k, T: C.T * k, light: C.light * k ** 3, dwt: C.dwt * k ** 3, cap: { m3: C.cap.m3 * k ** 3 },
    mcr: C.mcr * k ** 3, At: C.At * k * k, Lbwl: C.Lbwl * k };
  const hl = SH.hull('test_long', 4500 * k ** 3);
  assert.ok(SH.settle(hl, h.P * k ** 3 * 0.85) > SH.settle(h, h.P * 0.85), 'the longer hull is faster on the same power a tonne');
  /* where the waves come to a third of her resistance: at a higher speed, by about the root of her length */
  const vWave = hh => { let lo = 1, hi = 15; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, r = SH.resist(hh, m, null); if (r.RW / r.R < 1 / 3) lo = m; else hi = m; } return lo; };
  const ratio = vWave(hl) / vWave(h);
  assert.ok(ratio > 1.1 && ratio < 1.35, 'the waves come at ' + ratio.toFixed(3) + ' times the speed (root of 1.5 is 1.225)');
  delete SH.CLASSES.test_long;
  /* a Beaufort 8 gale over 400 km of sea, with the master at the conn: head, beam, calm */
  const gale = SH.seaState(19, 400), run = rel => {
    const st = { v: h.vs, P: 0 }, sea = rel == null ? null : { windMs: 19, windRel: rel, Hs: gale.Hs, Tp: gale.Tp, waveRel: rel };
    for (let i = 0; i < 360; i++) { SH.master(st, h, { d: Infinity, vHarb: null }, sea); SH.step(st, h, sea, 60); }
    return st.v;
  };
  const calm = run(null), head = run(0), beam = run(Math.PI / 2);
  assert.ok(Math.abs(calm - h.vs) < 0.1, 'calm: she holds her service speed (' + (calm / SH.KN).toFixed(1) + ' kn)');
  assert.ok(head < beam && beam < 0.98 * calm, 'the gale slows her, on the beam less but still: ' + [head, beam, calm].map(v => (v / SH.KN).toFixed(1)).join(' < ') + ' kn');
  /* the sea's added resistance grows with the wind over the same water, and does not fall away as the same wind blows
     over more of it (the extra height is in longer waves, which she rides) */
  const Fn = h.vs / Math.sqrt(9.81 * C.L), raw = (U, F) => { const s = SH.seaState(U, F); return SH.addedHead(h, s.Hs, s.Tp, Fn); };
  for (const F of [100, 400]) for (let U = 6; U < 25; U += 3) assert.ok(raw(U + 3, F) > raw(U, F), 'a stronger wind over ' + F + ' km, a dearer sea');
  for (const U of [10, 19]) for (let F = 50; F <= 400; F *= 2) assert.ok(raw(U, 2 * F) > 0.95 * raw(U, F), U + ' m/s over ' + 2 * F + ' km against ' + F);
  /* the atlas's wind over the sea: gales in winter, and one wind under one low (100 km apart, the same within 20 degrees) */
  let gales = 0, hrs = 0, off = 0;
  for (let t = AT.t(2028, 1, 1); t < AT.t(2028, 3, 1); t += 3 * 3600) {
    const a = AT.seaWind(56, 10, t), b = AT.seaWind(56.5, 11.3, t); hrs++; if (a.windMs >= 17.2) gales++;
    off += Math.abs((((a.windDir - b.windDir) % 360) + 540) % 360 - 180);
  }
  assert.ok(gales / hrs > 0.02 && off / hrs < 20, (100 * gales / hrs).toFixed(1) + '% of the winter at gale force, ' + (off / hrs).toFixed(0) + ' degrees between winds 100 km apart');
});

test('The lanes are at sea from quay to quay and deep enough but in the ports\' channels, keep off the coast where they can, and are no shorter than the great circle; the roads are open water', () => {
  const P = SEA.ports(), D = SEA.need(), uv = P.by.ustvir;
  assert.equal(P.list.length, 7);
  for (const p of P.list.slice(1)) {
    const L = SEA.lane('ustvir', p.key), R = SEA.lane(p.key, 'ustvir');
    /* every 100 m along it: at sea by the world's heights and the coasts the map draws, and as deep as a laden ship needs
       outside the two channels; the quay itself off the drawn land */
    assert.ok(!SEA.drawnLand(p.lon, p.lat), p.name + '\'s quay is on the land the map draws');
    for (let s = 0; s <= L.len; s += 100) {
      const q = SEA.laneAt(L, s);
      assert.ok(SEA.isSeaPt(q.lon, q.lat), p.name + ': on land at ' + (s / 1000).toFixed(1) + ' km');
      if (s > L.chanA && s < L.len - L.chanB) assert.ok(SEA.depthAt(q.lon, q.lat) >= D, p.name + ': ' + SEA.depthAt(q.lon, q.lat).toFixed(1) + ' m at ' + (s / 1000).toFixed(1) + ' km');
    }
    assert.equal(L.rough.length, 0, p.name + ': a leg the fine proof refused');
    /* the roads off both ends: outside the fairway buoy, at least 5 km off, in water deep enough */
    for (const [lane, port] of [[L, p], [R, uv]]) {
      const r = SEA.laneAt(lane, lane.len - port.roads);
      assert.ok(port.roads >= 5000 && port.roads > port.chan.len && SEA.depthAt(r.lon, r.lat) >= D, port.name + '\'s roads');
    }
    assert.ok(L.len >= SEA.hav(P.by.ustvir.lon, P.by.ustvir.lat, p.lon, p.lat), p.name + ' shorter than the great circle');
    assert.ok(Math.abs(L.len - R.len) < 1, 'the same lane both ways');
    let far = 0, open = 0;
    for (let i = 0; i < L.n; i++) if (L.s[i] > 30000 && L.s[i] < L.len - 30000) { far++; if (SEA.clearance(L.lon[i], L.lat[i]) >= 9) open++; }
    assert.ok(open / far > 0.9, p.name + ': ' + (100 * open / far).toFixed(0) + '% of the open passage keeps its margin');
  }
});

test('A quay holds one ship at a time, and a ship that finds it taken waits at anchor for it', () => {
  let waits = 0, berthings = 0;
  for (const q of Z.quays.values()) {
    const log = q.log.slice().sort((a, b) => a.a - b.a);
    for (let i = 1; i < log.length; i++) assert.ok(log[i].a >= log[i - 1].b, q.key + ': ' + log[i - 1].ship + ' and ' + log[i].ship + ' at once');
    berthings += log.length;
  }
  for (const v of Z.voyages) {
    const anch = v.events.find(e => /^anchored/.test(e.what)), given = v.events.find(e => e.what === 'given the berth' && e.t > (anch ? anch.t : Infinity));
    if (!anch || !given) continue;
    assert.ok(given.waited > 0 && Math.abs(given.waited - (given.t - anch.t)) < 1, v.id + ': the wait is the clock\'s');
    waits++;
  }
  assert.ok(berthings > 40 && waits > 3, berthings + ' berthings, ' + waits + ' waits at anchor');
  /* she comes to her berth or her spot at a creep, never on into the quay; and two ships at anchor lie apart */
  assert.ok(Z.faults.length === 0 && Z.arrivals.length > 40 && Z.arrivals.every(a => a.v <= 0.5), Z.faults.length + ' struck the quay; fastest arrival ' + Math.max(...Z.arrivals.map(a => a.v)).toFixed(2) + ' m/s');
  let close = Infinity;
  for (let t = Z.t0; t < tEnd; t += 7200) {
    const at = Z.ships.map(s => SEA.posAt(Z, s, t)).filter(p => p && p.why === 'at anchor');
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) close = Math.min(close, SEA.hav(at[i].lon, at[i].lat, at[j].lon, at[j].lat));
  }
  assert.ok(close > 700, 'two ships at anchor ' + close.toFixed(0) + ' m apart');
});

test('The chain of papers holds both ways across the sea', () => {
  /* (a) every Compact load landed at Ust-Vir names its voyage: from its works' coast, after it was made, landed before it
     was taken into store, and the voyage's card lists it */
  /* (the trains as they stand: a card runs the world on a few hours, and the trains it adds are railed after its time) */
  const trains = W.trains.filter(tr => tr.tDep <= tEnd);
  let a = 0;
  for (const tr of trains) for (const ld of tr.loads) {
    const landed = ld.before.find(e => /^landed off/.test(e.what)); if (!landed) continue;
    a++;
    assert.ok(ld.ship, ld.id + ' landed off no ship');
    const v = Z.find(ld.ship.voyage), store = ld.before.find(e => e.what === 'taken into store');
    assert.ok(v && v.to === 'ustvir' && v.ship.name === ld.ship.ship);
    assert.equal(v.from, F.WORKS[F.LOADS[ld.key].coastWorks].coast, ld.id + ' sailed from the wrong coast');
    assert.ok(v.tSail > ld.made.t && v.tAlong < landed.t + 1 && landed.t < store.t, ld.id + ': made, sailed, landed, stored in that order');
    const ts = ld.before.map(e => e.t); for (let i = 1; i < ts.length; i++) assert.ok(ts[i] >= ts[i - 1], ld.id + ' runs backwards');
    assert.ok(Z.card(v, tEnd).loads.includes(ld), ld.id + ' is not on ' + v.id + '\'s card');
  }
  /* (b) every Corridor wagon in at Ust-Vir two days before the end has gone on in a named tanker that sailed after its
     train arrived, the tanker's card lists it, and its papers run on to the coast in order */
  let b = 0;
  for (const tr of trains) {
    if (tr.S.key !== 'Corridor' || !tr.run.arrived || tr.run.tEnd > tEnd - 2 * 86400) continue;
    for (const ld of tr.loads) {
      if (!ld.sea) continue;
      b++;
      const v = Z.find(ld.sea.voyage);
      assert.ok(v && v.ship.cls === 'tanker' && v.tSail > tr.run.tEnd, ld.id + ' went on in no tanker after its train');
      assert.ok(Z.card(v, tEnd).loads.includes(ld), ld.id + ' is not on ' + v.id + '\'s card');
      const P = W.papers(ld, tEnd), i = P.lines.findIndex(l => /tank farm/.test(l.what));
      assert.ok(i > 0 && P.lines.slice(i).some(l => l.ship === v.ship.name && /^sailed for/.test(l.what)), ld.id + '\'s papers stop at the farm');
    }
  }
  assert.ok(a > 300 && b > 200, a + ' Compact loads off ships, ' + b + ' Corridor wagons on in tankers');
});

test('A world\'s sea is the same sea whoever builds it, and another seed is another day in the ports', () => {
  const sig = w => { w.ensure(AT.WAR.now); return w.sea.voyages.map(v => v.id + '@' + Math.round(v.tSail || 0) + '>' + Math.round(v.tAlong || 0) + ':' + v.cargo.units.length + '/' + v.cargo.parcels.length).join('|')
    + '#' + w.trains.map(tr => tr.loads.map(l => l.ship ? l.ship.voyage : l.sea && l.sea.voyage || '').join(',')).join('|'); };
  const a = sig(F.world()), b = sig(F.world()), c = sig(F.world(99));
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test('The map draws every ship and the lanes on the planet, and on the sheet those on it; a click opens her card, her loads their papers; FOLLOW keeps her in the middle', () => {
  /* the page as little as world-ui.ts touches it, the atlas map's overlay API, and a canvas that writes down its calls */
  const find = (nd, f) => { for (const c of nd.children) { if (f(c)) return c; const r = find(c, f); if (r) return r; } return null; };
  const mk = tag => {
    const e = { tagName: tag.toUpperCase(), children: [], style: {}, className: '', id: '', _t: '', scrollTop: 0, classList: { add() {}, remove() {}, toggle() {} },
      append(...xs) { for (const x of xs) e.children.push(typeof x === 'string' ? { children: [], textContent: x } : x); }, querySelector: s => find(e, c => c.className === s.slice(1)) };
    Object.defineProperty(e, 'textContent', { get: () => e._t + e.children.map(c => c.textContent).join(' '), set(v) { e._t = String(v); e.children = []; } });
    Object.defineProperty(e, 'innerHTML', { set() { e._t = ''; e.children = []; } });
    return e;
  };
  const wrap = mk('div'), ov = [], clk = [], wv = { X: 0.2, Y: 0.95, k: 1500 }, view = { cx: 0, cy: -40, s: 0.6 };
  let mode = 'world', raf = null;
  global.document = { createElement: mk, head: mk('head'), body: mk('body'), getElementById: id => find(wrap, c => c.id === id) };
  global.requestAnimationFrame = f => { raf = f; };
  global.CinderAtlasMap = { wrapEl: () => wrap, addOverlay: f => ov.push(f), onClick: f => clk.push(f), open() {}, setMode(m) { mode = m; }, mode: () => mode, isOpen: () => true,
    view, world: wv, redrawOverlay() {}, centre(x, y) { view.cx = x; view.cy = y; }, render() {} };
  /* (the planet plate carree here: an overlay asks only for a point's pixel) */
  const api = { world: { mode: 'world', sheet: 'vir', view, w: 1000, h: 700, wPx: (lo, la) => [500 + (lo / 57.3 - wv.X) * wv.k, 350 - (la / 57.3 - wv.Y) * wv.k] },
    sheet: { mode: 'sheet', sheet: 'vir', view, w: 1000, h: 700, toPx: (x, y) => [500 + (x - view.cx) * view.s, 350 - (y - view.cy) * view.s] } };
  const draw = m => {
    const log = [], g = { dash: '', setLineDash(d) { g.dash = d.join(); }, measureText: s => ({ width: 6 * s.length }) };
    for (const k of ['save', 'restore', 'beginPath', 'moveTo', 'lineTo', 'arc', 'rect', 'clip', 'fill', 'strokeText', 'fillText', 'closePath', 'stroke']) g[k] = (...a) => log.push([k, g.dash, ...a]);
    mode = m; for (const f of ov) f(g, api[m]); return log;
  };
  const count = (log, k, dash) => log.filter(e => e[0] === k && (dash == null || e[1] === dash)).length;
  require('../game/world-ui.js');
  CinderWorld.open();
  const Wu = CinderWorld.world(), t = CinderWorld.time(), ships = Wu.sea.at(t), G = CinderAtlas.sheet('vir').grid;
  let log = draw('world');
  assert.equal(count(log, 'closePath'), ships.length, 'a hull for every ship on the planet');
  assert.ok(count(log, 'stroke', '5,4') >= 6, 'the six lanes, faint and dashed');
  log = draw('sheet');
  const on = ships.filter(p => p.x > G.x0 && p.x < G.x1 && p.y > G.y0 && p.y < G.y1);
  assert.ok(on.length > 0 && on.length < ships.length && count(log, 'closePath') === on.length && count(log, 'clip') === 1, 'on the sheet, the ships on it, cut at its edge');
  /* a click by a ship at sea with nobody near her opens her card */
  const xy = ships.map(p => api.world.wPx(p.lon, p.lat)), i = ships.findIndex((p, k) => p.state === 'at sea' && xy.every((q, j) => j === k || Math.hypot(q[0] - xy[k][0], q[1] - xy[k][1]) > 12));
  mode = 'world';
  assert.ok(clk[0](0, 0, xy[i][0] + 2, xy[i][1] - 1, api.world) && CinderWorld.ship().name === ships[i].ship.name, 'the click found her');
  const card = find(wrap, c => c.id === 'worldCard');
  assert.ok(card.querySelector('.wc-head').textContent.includes(ships[i].ship.name) && /making [\d.]+ kn/.test(card.querySelector('.wc-body').textContent), 'her card, with her speed and why');
  /* the bar counts the ships, and FOLLOW puts her in the middle of the planet */
  draw('world'); raf(1000); raf(1016);
  assert.match(find(wrap, c => c.id === 'worldBar').textContent, /\d+ ships? at sea, \d+ at anchor, \d+ in port/);
  const p = Wu.sea.at(CinderWorld.time()).find(q => q.ship === ships[i].ship), c = api.world.wPx(p.lon, p.lat);
  assert.ok(Math.hypot(c[0] - 500, c[1] - 350) < 3, 'followed: she is drawn at ' + c.map(v => v.toFixed(0)));
  /* a laden tanker's card lists her parcels, and a parcel's papers name her */
  const tk = ships.find(q => q.ship.cls === 'tanker' && Wu.sea.card(q.ship, t).loads.length);
  CinderWorld.selectShip(tk.ship.name); CinderWorld.papers(0);
  assert.ok(card.querySelector('.wc-body').textContent.includes('loaded aboard the tanker ' + tk.ship.name), 'a parcel\'s papers from her card');
  /* the stub page goes once what the map queued has run (a ship off the sheet is followed onto the planet after its fit) */
  setTimeout(() => { delete global.document; delete global.CinderAtlasMap; delete global.requestAnimationFrame; }, 300);
});

console.log(n + ' passed');
