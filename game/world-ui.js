/* GENERATED from src/world-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* world-ui.ts (The Vir line 7.34, piece 1): THE WORLD, on the atlas: its clock, its trains as they run, a train's card and
   every load's papers.

   The world is the atlas's own map (atlas-map.ts) with what moves on it drawn over it: every train on the line, where the
   one model (trains.ts) and the signalmen (freight.ts) have put it at the world's minute. The world's clock runs at the
   real one's pace (x1) and faster on request (x10, x60, x600); it is kept between visits, with the world's number and the
   train being looked at.

   A click on a train opens its card, written as a railway's waybill is: its number and who runs it, from where to where
   and for what, what it is made of and how heavy, the rail it found, what the yard had to leave, where it has been, and
   every load in it. A click on a load opens that load's papers: its number or lot, the works and the day it was made,
   where it has been since, the train and wagon it rides, where it is going and for what. FOLLOW keeps the map on it.

     CinderWorld.open()      the world, on the Vir's sheet, its clock running
     CinderWorld.world()     the world being shown (CinderFreight.world)
     CinderWorld.select(no)  a train's card, by its number
     CinderWorld.rate(r)     the clock's rate (0 holds it)
     CinderWorld.time(t?)    the world's time (world seconds), or set it

   (Sea lanes 7.37) The Grey Sea's ships are drawn too, where the one model of a ship's motion (ships.ts) and the harbour
   masters (sea.ts) have put them: on the planet, and on the Vir's sheet where its sea is; their lanes faintly. A click on a
   ship opens her card: her name and owner, from where to where and for what, her speed and why (the sea she is in), where
   she has waited and for whom, her cargo, and each load's papers; a line of a load's papers that names a ship or a train
   opens that one's card, so the chain can be walked either way. FOLLOW keeps the map on her, over to the planet when she
   sails off the sheet. The bar counts the ships at sea, at anchor and in port.

     CinderWorld.selectShip(name)   a ship's card, by her name

   (The air aloft 7.38) The AIR layer: the sky's wind (sky.ts, the one atmosphere a battle flies through and a ship sails
   in) at 10 m or at 850, 500 or 250 hPa (about 1.5, 5.5 and 10.4 km), as short streamlines coloured by speed, over the
   planet (the large-scale sky, sampled every 5 degrees) and over the Vir's sheet (every 20 km, with its local winds); the
   jet streams' cores; at 10 m the named winds where they blow (a name proposed for this world's people marked so). With
   the layer on, a click on the map that finds no train or ship opens a sounding there: temperature, wind and turbulence
   against height drawn small (the tropopause, the jet, the boundary layer), the readings at the map's levels, the named
   winds and the causes in plain words, at the world's minute. The sky's fields are kept per world hour and level, and a
   new hour's are worked a few milliseconds in each frame of the clock; the drawing is kept until the view, the level or
   the hour moves.

     CinderWorld.air({on, level}?)   the layer on or off and its level ('10m', '850', '500', '250')
     CinderWorld.airWork(ms?)        a slice of the hour's fields (all of them without ms); true once they are in hand
     CinderWorld.airStats()          what the layer drew last: streamlines, jet cores, labels, and the milliseconds it took
     CinderWorld.sounding(lat, lon)  a sounding's card there, at the world's minute

   (The sky wave 7.41) The RADIO layer: who a coast station hears at the world's hour (coast-radio.ts: from each place, a
   ship's report on her Petrel to the station, through radio.ts's one link and ionosphere.ts's one sky), on one frequency
   of the maritime plan or on the best of it (Auto), coloured by the voice procedure's readability; on one frequency the
   ground wave's reach and the skip distance on each bearing; and the sky at the hour: the night side shaded, the D
   layer's absorbing day side as contours of its loss on a vertical pass, the auroral oval, polar cap absorption, the sun
   overhead, and any flare, storm or proton event in the key. Each ship carries a mark of her last report to her station
   (read or lost). A click on the map with the layer on opens the path from there to the station: its MUF and LUF now, the
   best frequency, what each kind of radio officer would pick, and its 24 hours (the classic HF prediction chart); a click
   on a station chooses it. The coverage is worked a few milliseconds a frame, kept per station, frequency and world hour
   (ten minutes while a flare is in force: a fade-out comes and goes within the hour), and drawn into a picture kept until
   the view or that time moves. A ship's card says when her station last heard her, on
   what frequency, how well, and what the sky was doing, and why any report since was lost. The layer and AIR share the
   map: turning one on turns the other off.

     CinderWorld.radio({on, station, f}?)   the layer on or off, its station's key and its frequency (MHz, or 'auto')
     CinderWorld.radioWork(ms?)             a slice of the hour's coverage (all of it without ms); true once it is in hand
     CinderWorld.radioStats()               what the layer drew last, and the milliseconds it took
     CinderWorld.radioPath(lat, lon)        the path card from there to the station

   (Tankers aloft) The air's flights (airlift.ts): every aircraft aloft where the sky's winds and the planner have put it,
   on the planet and on the Vir's sheet, the fields as runways laid along their headings, the chosen flight's route; a
   tanker's track and its rendezvous. The flights are worked a few milliseconds a frame, a flight at a time (the model's
   performance is asked the first time a flight needs it), and drawn as each day's are in hand. A click on an aircraft
   opens its card: its route, the winds at its level, its fuel plan by Breguet, its runway and the weather it met, its
   load by position (a click on a pallet for its papers), and, for a ferry, the planner's choice between its own fuel,
   fuel stops and a tanker with the reasons.

     CinderWorld.selectFlight(id)   a flight's card, by its id (or its call sign)
     CinderWorld.flight()           the flight being looked at
     CinderWorld.airWorkFlights(ms?) a slice of the flights' work (all of it to the world's minute without ms) */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const F = root.CinderFreight, AT = root.CinderAtlasTime, A = root.CinderAtlas;
  if (!F || !AT) return;
  const KEY = 'cinder.world.v1', SERIF = 'Georgia,"Times New Roman",serif';
  const css = `
#worldBar{position:absolute;left:10px;top:10px;z-index:3;display:flex;align-items:center;gap:6px;flex-wrap:wrap;max-width:calc(100% - 20px);
 background:rgba(251,249,242,.94);border:1px solid #b9b2a0;border-radius:3px;padding:5px 8px;font:12px/1.3 ${SERIF};color:#2a2723}
#worldBar.carded{max-width:max(240px,calc(100% - 430px))}
#worldBar b{font-weight:700;letter-spacing:.02em}
#worldBar .wb-when{min-width:220px}
#worldBar button{font:11px/1 ${SERIF};padding:3px 6px;border:1px solid #b9b2a0;border-radius:2px;background:transparent;color:#2a2723;cursor:pointer}
#worldBar button.on{background:#2a2723;color:#fbf9f2}
#worldBar select{width:auto;max-width:150px;font:11px/1 ${SERIF};padding:2px 3px;border:1px solid #b9b2a0;border-radius:2px;background:transparent;color:#2a2723;cursor:pointer}
#worldBar .wb-n{color:#6b6458}
#worldCard{position:absolute;right:10px;top:10px;bottom:10px;z-index:3;width:min(400px,calc(100% - 20px));display:none;flex-direction:column;
 background:#fbf9f2;border:1px solid #b9b2a0;border-radius:3px;box-shadow:0 2px 14px rgba(0,0,0,.18);font:12px/1.45 ${SERIF};color:#2a2723}
#worldCard .wc-head{padding:10px 12px 6px;border-bottom:1px solid #d9d2c0}
#worldCard .wc-no{font-size:18px;font-weight:700}
#worldCard .wc-side{font-style:italic;color:#6b6458}
#worldCard .wc-body{flex:1;min-height:0;overflow:auto;padding:6px 12px 10px}
#worldCard h4{margin:10px 0 3px;font:italic 700 13px/1.2 ${SERIF};color:#4d463c}
#worldCard table{border-collapse:collapse;width:100%}
#worldCard td{padding:1px 4px 1px 0;vertical-align:top}
#worldCard td.t{white-space:nowrap;color:#6b6458;width:1%}
#worldCard .wc-load{cursor:pointer}
#worldCard .wc-load:hover td{background:#efe9da}
#worldCard .wc-note{margin:6px 0;padding:5px 7px;background:#f1ead6;border-left:3px solid #a8865a}
#worldCard .wc-foot{display:flex;gap:6px;padding:7px 12px;border-top:1px solid #d9d2c0}
#worldCard button{font:11px/1 ${SERIF};padding:4px 8px;border:1px solid #b9b2a0;border-radius:2px;background:transparent;color:#2a2723;cursor:pointer}
#worldCard button.on{background:#2a2723;color:#fbf9f2}
#worldCard a{color:#7a1d17;cursor:pointer;text-decoration:underline}
#worldCard canvas{position:static;inset:auto;display:block;margin:6px 0 2px;border:1px solid #e3dccb}
#worldCard .wc-why{margin:3px 0}
#worldCard .wc-small{font-size:11px;font-style:italic;color:#6b6458}`;

  let W      = null, t = 0, rate = 1, sel      = null, follow = false, loadSel      = null, running = false, last = 0, saveAt = 0, bar                     = null, cardEl                     = null;
  /* (7.37) the ship being looked at, and the voyage of hers if it is not the one she is on (opened from a load's papers) */
  let shipSel      = null, voySel      = null;
  /* (7.38) the AIR layer: drawn or not, its level, and the point whose sounding the card shows */
  let air = false, airLevel = '10m', airSel      = null;
  /* (7.41) the RADIO layer: drawn or not, the station's key, its frequency (MHz, or 'auto'), and the place whose path to the
     station the card shows */
  let radio = false, radioSt = 'ustvir', radioF      = 'auto', radioSel      = null;
  /* (Tankers aloft) the flight being looked at, and a pallet of its whose papers the card shows */
  let flSel      = null, palSel      = null, flWant                = null;
  const el = (tag        , cls         , txt         )      => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const fmtT = (x        ) => { const d = AT.date(x, 2); return d.weekday.slice(0, 3) + ' ' + d.d + ' ' + AT.MONTHS[d.m - 1] + ' ' + String(d.hh).padStart(2, '0') + ':' + String(d.mm).padStart(2, '0') + ':' + String(Math.floor(((x + 7200) % 60 + 60) % 60)).padStart(2, '0'); };
  const kmh = (v        ) => Math.round(v * 3.6);

  function load()      { try { return JSON.parse(root.localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save()       { try { root.localStorage.setItem(KEY, JSON.stringify({ seed: W ? W.seed : 734, t, rate, sel: sel ? sel.id : null, ship: shipSel ? shipSel.key : null, air, airLevel, radio, radioSt, radioF, fl: flSel ? flSel.id : flWant })); } catch (e) { /* no storage: the world starts again */ } }

  function ensureWorld()       {
    if (W) return;
    const s = load();
    W = F.world(s && s.seed != null ? s.seed : 734);
    airWorker();
    t = s && s.t ? s.t : AT.WAR.now - 3600;
    rate = s && s.rate != null ? s.rate : 1;
    if (s && s.air != null) air = !!s.air;
    if (s && typeof s.airLevel === 'string') airLevel = s.airLevel;
    if (s && s.radio != null) radio = !!s.radio && !air;
    if (s && typeof s.radioSt === 'string') radioSt = s.radioSt;
    if (s && (s.radioF === 'auto' || typeof s.radioF === 'number')) radioF = s.radioF;
    W.ensure(t);
    if (s && s.sel) sel = W.find(s.sel);
    /* (a key that names a voyage, not a ship, is not kept: sea.ts's find answers both) */
    if (s && s.ship && W.sea && !sel) { const f = W.sea.find(s.ship); if (f && !f.ship) shipSel = f; }
    /* (a flight kept is found when the air's work has reached its day) */
    if (s && typeof s.fl === 'string' && !sel && !shipSel) flWant = s.fl;
  }

  /* ---- drawing the trains ---------------------------------------------------------------------------------------- */
  function drawTrains(g                          , api     )       {
    if (!W || api.sheet !== 'vir') return;
    const on = W.at(t);
    if (api.mode === 'world') {
      for (const p of on) { const ll = A.toLatLon('vir', p.x, p.y), [x, y] = api.wPx(ll.lon, ll.lat); g.fillStyle = F.SIDES[p.tr.side].colour; g.beginPath(); g.arc(x, y, p.tr === sel ? 3.5 : 2, 0, Math.PI * 2); g.fill(); }
      return;
    }
    const s = api.view.s;
    /* the selected train's way ahead, faint and dashed */
    if (sel) {
      const p = on.find((q     ) => q.tr === sel);
      if (p) {
        const r = sel.route, i0 = Math.floor(p.u / 50);
        g.strokeStyle = 'rgba(122,29,23,.55)'; g.lineWidth = 1.6; g.setLineDash([4, 4]); g.beginPath();
        for (let i = i0; i < r.n; i += Math.max(1, Math.round(4 / Math.max(0.05, s)))) { const [x, y] = api.toPx(r.x[i], r.y[i]); if (i === i0) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke(); g.setLineDash([]);
      }
    }
    const boxes             = [];
    for (const p of on) {
      const tr = p.tr, r = tr.route, col = F.SIDES[tr.side].colour, isSel = tr === sel;
      /* drawn at least 8 px long, a symbol as a town's dot is, so that a train reads as one when the whole basin is on the screen */
      const u0 = Math.max(0, p.u - Math.max(tr.body.len, 8000 / s)), i0 = Math.floor(u0 / 50), i1 = Math.min(r.n - 1, Math.ceil(p.u / 50));
      const pts             = [];
      for (let i = i0; i <= i1; i++) pts.push(api.toPx(r.x[i], r.y[i]));
      const [hx, hy] = api.toPx(p.x, p.y);
      if (hx < -40 || hy < -40 || hx > api.w + 40 || hy > api.h + 40) continue;
      const wd = Math.max(3, Math.min(7, s * 0.9));
      if (isSel) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = wd + 5; g.lineCap = 'round'; poly(g, pts); g.stroke(); }
      g.strokeStyle = tr.empty ? 'rgba(60,55,50,.55)' : '#1d1d1b'; g.lineWidth = wd + 2; g.lineCap = 'round'; poly(g, pts); g.stroke();
      g.strokeStyle = tr.empty ? '#d8d2c4' : col; g.lineWidth = wd; poly(g, pts); g.stroke();
      /* the locomotive end */
      g.fillStyle = '#1d1d1b'; g.beginPath(); g.arc(hx, hy, wd * 0.62 + 1, 0, Math.PI * 2); g.fill();
      if (p.v < 0.3) { g.strokeStyle = '#c0281c'; g.lineWidth = 1.5; g.beginPath(); g.arc(hx, hy, wd + 3, 0, Math.PI * 2); g.stroke(); }
      if (s >= 1.6 || isSel) {
        g.font = (isSel ? 'bold ' : '') + '11px ' + SERIF; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.85)'; g.fillStyle = '#2a2723';
        const lab = String(tr.no) + (s >= 4 ? ' · ' + kmh(p.v) + ' km/h' : ''), tw = g.measureText(lab).width;
        /* four places round the engine, the first clear of the labels already put down */
        for (const [ox, oy] of [[8, -9], [8, 9], [-8 - tw, -9], [-8 - tw, 9]]) {
          const bx = [hx + ox, hy + oy - 6, hx + ox + tw, hy + oy + 6];
          if (boxes.some(q => bx[0] < q[2] && bx[2] > q[0] && bx[1] < q[3] && bx[3] > q[1])) continue;
          boxes.push(bx); g.strokeText(lab, hx + ox, hy + oy); g.fillText(lab, hx + ox, hy + oy); break;
        }
      }
    }
  }
  function poly(g                          , pts            )       { g.beginPath(); pts.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); }

  /* ---- drawing the ships (Sea lanes 7.37) --------------------------------------------------------------------- */
  /* The sheet's projection holds only on the sheet, so on the Vir's sheet the ships and lanes are cut at its edge; the
     planet has them all. The ships' places are asked of the sea once for each minute of the world's clock and shared by
     the drawing, the click, the bar and FOLLOW. */
  let shipsT = NaN, shipsOn        = [], lastApi      = null, shipOnSheet                 = null, lanesN = -1, lanesU        = [];
  const laneKm = new Map          ();
  const SEA = () => root.CinderSea, KN = 1852 / 3600;
  function shipsAt(tt        )        {
    if (!W || !W.sea) return [];
    if (tt !== shipsT) { shipsT = tt; shipsOn = W.sea.at(tt).filter((p     ) => p.lon != null); }
    return shipsOn;
  }
  function onSheet(p     )          { const G = A.sheet('vir').grid; return p.x != null && p.x > G.x0 && p.x < G.x1 && p.y > G.y0 && p.y < G.y1; }
  /* the lanes the ships have used, each once (a lane and its reverse are the same water) */
  function lanes()        {
    const Z = W.sea; if (Z.lanes.length === lanesN) return lanesU;
    lanesN = Z.lanes.length; lanesU = [];
    const seen = new Set        ();
    for (const L of Z.lanes) { const k = [L.from, L.to].sort().join('|'); if (!seen.has(k)) { seen.add(k); lanesU.push(L); } }
    return lanesU;
  }
  /* a lane's samples in the sheet's km, worked out once */
  function sheetKm(L     )      {
    let q = laneKm.get(L);
    if (!q) {
      const x = new Float64Array(L.n), y = new Float64Array(L.n);
      for (let i = 0; i < L.n; i++) { const p = A.fromLatLon('vir', L.lat[i], L.lon[i]); x[i] = p.x; y[i] = p.y; }
      q = { x, y }; laneKm.set(L, q);
    }
    return q;
  }
  const projOf = (api     ) => api.mode === 'world' ? (lo        , la        ) => api.wPx(lo, la) : (lo        , la        ) => { const p = A.fromLatLon('vir', la, lo); return api.toPx(p.x, p.y); };
  function lanePath(g                          , api     , L     , i0        , from           )       {
    const world = api.mode === 'world', K = world ? null : sheetKm(L);
    g.beginPath();
    if (from) g.moveTo(from[0], from[1]);
    for (let i = i0; i < L.n; i++) { const [x, y] = world ? api.wPx(L.lon[i], L.lat[i]) : api.toPx(K.x[i], K.y[i]); if (i === i0 && !from) g.moveTo(x, y); else g.lineTo(x, y); }
  }
  /* the first of a lane's samples past u metres along it */
  function laneIx(L     , u        )         { let lo = 0, hi = L.n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L.s[m] <= u) lo = m; else hi = m; } return hi; }
  /* her heading on the screen: along her lane; at anchor, head to the wind she came to anchor in, as a ship at a single
     anchor lies (sea.ts keeps the wind it last read at sea, which is the one she anchored in) */
  function screenAng(api     , p     )         {
    const P = projOf(api);
    if (p.why === 'at anchor' && p.windMs > 0.5) {
      const b = p.windDir * Math.PI / 180, d = 3000 / 6371e3 * 180 / Math.PI, [x0, y0] = P(p.lon, p.lat);
      const [x1, y1] = P(p.lon + d * Math.sin(b) / Math.cos(p.lat * Math.PI / 180), p.lat + d * Math.cos(b));
      return Math.atan2(y1 - y0, x1 - x0);
    }
    const L = p.lane, u = Math.min(Math.max(0, p.u), L.len - 3000), a = SEA().laneAt(L, u), b = SEA().laneAt(L, u + 3000);
    const [ax, ay] = P(a.lon, a.lat), [bx, by] = P(b.lon, b.lat);
    return Math.atan2(by - ay, bx - ax);
  }
  /* where each ship is drawn. Ships within a few pixels of one another (the tankers waiting in the roads off Ust-Vir,
     which the world has at one anchorage) are set side by side, as a map moves a symbol that would hide another; the
     click finds them where they are drawn */
  function shipLayout(api     )        {
    const world = api.mode === 'world', out        = [];
    if (!W || !W.sea || (!world && api.sheet !== 'vir')) return out;
    for (const p of shipsAt(t)) {
      if (!world && !onSheet(p)) continue;
      const [x, y] = world ? api.wPx(p.lon, p.lat) : api.toPx(p.x, p.y);
      out.push({ p, x, y, x0: x, y0: y, ang: screenAng(api, p) });
    }
    const groups          = [];
    for (const q of out) { const gp = groups.find(a => Math.hypot(a[0].x0 - q.x0, a[0].y0 - q.y0) < 9); if (gp) gp.push(q); else groups.push([q]); }
    for (const gp of groups) if (gp.length > 1) {
      const a = gp[0].ang + Math.PI / 2;
      gp.forEach((q, i) => { const k = (i - (gp.length - 1) / 2) * 7; q.x = gp[0].x0 + Math.cos(a) * k; q.y = gp[0].y0 + Math.sin(a) * k; });
    }
    return out;
  }
  /* a hull in plan: a square stern, parallel sides, and the bow drawn to a point over her fore third */
  function hullPath(g                          , x        , y        , a        , len        , beam        )       {
    const c = Math.cos(a), sn = Math.sin(a), h = len / 2, b = beam / 2;
    g.beginPath();
    [[-h, -b], [h * 0.3, -b], [h, 0], [h * 0.3, b], [-h, b]].forEach(([u, v], i) => { const px = x + u * c - v * sn, py = y + u * sn + v * c; if (i) g.lineTo(px, py); else g.moveTo(px, py); });
    g.closePath();
  }
  function drawShips(g                          , api     )       {
    if (!W || !W.sea) return;
    const world = api.mode === 'world'; if (!world && api.sheet !== 'vir') return;
    lastApi = api;
    g.save();
    if (!world) { const G = A.sheet('vir').grid, [ax, ay] = api.toPx(G.x0, G.y1), [bx, by] = api.toPx(G.x1, G.y0); g.beginPath(); g.rect(ax, ay, bx - ax, by - ay); g.clip(); }
    /* the lanes, faintly, dashed as a chart's routeing is */
    g.strokeStyle = 'rgba(43,95,146,.34)'; g.lineWidth = 1; g.setLineDash([5, 4]);
    for (const L of lanes()) { lanePath(g, api, L, 0); g.stroke(); }
    const lay = shipLayout(api), mine = shipSel ? lay.find((q     ) => q.p.ship === shipSel) : null;
    /* the chosen ship's way ahead, as the chosen train's */
    if (mine && !/^alongside/.test(mine.p.state)) {
      g.strokeStyle = 'rgba(122,29,23,.55)'; g.lineWidth = 1.6; g.setLineDash([4, 4]);
      lanePath(g, api, mine.p.lane, laneIx(mine.p.lane, mine.p.u), [mine.x0, mine.y0]); g.stroke();
    }
    g.setLineDash([]);
    const AMw = root.CinderAtlasMap && root.CinderAtlasMap.world, k = AMw ? AMw.k : 0;
    const named = world ? k >= 900 : api.view.s >= 1.2, close = world ? k >= 2400 : api.view.s >= 4;
    const boxes             = [];
    for (const q of lay) {
      const p = q.p, s = p.ship, isSel = s === shipSel, col = F.SIDES[s.side].colour, v = p.voyage;
      if (q.x < -40 || q.y < -40 || q.x > api.w + 40 || q.y > api.h + 40) continue;
      /* laden once her loading has begun; in ballast she is drawn pale, in her owner's colour round */
      const laden = v && v.laden && v.tLoad0 != null && v.tLoad0 <= t;
      /* a symbol, as a train's is: a ship of 100 to 150 m is under a pixel until the sheet is well in */
      const len = (7 + s.C.L / 25) * (world ? 0.78 : 1) + (isSel ? 2 : 0), beam = Math.max(3.5, len * 0.36);
      if (isSel) { hullPath(g, q.x, q.y, q.ang, len, beam); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.stroke(); }
      hullPath(g, q.x, q.y, q.ang, len, beam);
      g.fillStyle = laden ? col : '#e9e3d3'; g.fill();
      g.strokeStyle = laden ? '#1d1d1b' : col; g.lineWidth = laden ? 1 : 1.6; g.stroke();
      /* waiting at anchor: the ring a standing train has */
      if (p.why === 'at anchor') { g.strokeStyle = '#c0281c'; g.lineWidth = 1.3; g.beginPath(); g.arc(q.x, q.y, len * 0.5 + 2.5, 0, Math.PI * 2); g.stroke(); }
      if (named || isSel) {
        /* a ship's name in italic, as it is printed */
        g.font = (isSel ? 'bold ' : '') + 'italic 11px ' + SERIF; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.85)'; g.fillStyle = '#2a2723';
        const lab = s.name + (close ? ' · ' + (p.state === 'at sea' ? (p.v / KN).toFixed(1) + ' kn' : p.why) : ''), tw = g.measureText(lab).width;
        for (const [ox, oy] of [[9, -9], [9, 9], [-9 - tw, -9], [-9 - tw, 9]]) {
          const bx = [q.x + ox, q.y + oy - 6, q.x + ox + tw, q.y + oy + 6];
          if (boxes.some(b => bx[0] < b[2] && bx[2] > b[0] && bx[1] < b[3] && bx[3] > b[1])) continue;
          boxes.push(bx); g.strokeText(lab, q.x + ox, q.y + oy); g.fillText(lab, q.x + ox, q.y + oy); break;
        }
      }
    }
    g.restore();
  }
  /* the ship drawn nearest a point on the screen, within 10 px */
  function shipNear(px        , py        , api     )      {
    let best      = null;
    for (const q of shipLayout(api)) { const d = Math.hypot(q.x - px, q.y - py); if (d < 10 && (!best || d < best.d)) best = { ship: q.p.ship, d }; }
    return best;
  }

  /* ---- the flights (Tankers aloft) ---------------------------------------------------------------------------- */
  /* Every aircraft aloft where the planner and the sky's winds have put it (airlift.ts): a transport as a high-winged
     aircraft along its track, a helicopter as a disc with its rotor's cross, a tanker with its two pods (and a ring while
     it is on station), in its army's colour, its call sign beside it when the map is in close. The fields as their
     runways, laid along their headings. The chosen flight's way: the great circle of each of its legs (dashed ahead,
     solid where it has flown), its tanker's sortie and the rendezvous as diamonds. The flights are worked a slice a
     frame (airlift.ts work), and what is in hand is drawn. */
  let flOn        = [], flT = NaN, flWorked = false;
  const tns = (kg        ) => (kg / 1000).toFixed(1) + ' t';
  const ktOf = (ms        ) => Math.round(ms / 0.514444);
  /* The model's readings off the page's frame: a worker with the model's own scripts (air-worker.js) works each one the
     flights ask for, while a frame's slice plans flights on the readings in hand. Without one (no workers, or it fails)
     the slices work them here, a frame stalling for each. */
  function airWorker()       {
    const Z = W && W.air; if (!Z || !Z.useWorker || typeof (root       ).Worker === 'undefined') return;
    try {
      const wk = new (root       ).Worker('air-worker.js');
      wk.onmessage = (e     ) => { const d = e.data; Z.received(d.k, d.kind, d.v, d.ms); flT = NaN; };
      wk.onerror = () => { Z.useWorker(null); };
      Z.useWorker((k        , kind        , q     ) => wk.postMessage({ k, kind, q }));
    } catch (e) { Z.useWorker(null); }
  }
  /* a slice of the flights' work a frame: some milliseconds of planning on the readings in hand (a flight's plan is
     the least step, some 5 to 60 ms; with no worker, a reading of the model too, up to some 250 ms) */
  function flightsWork(ms        )       {
    const Z = W.air; if (!Z) return;
    const was = flWorked;
    flWorked = Z.work(t, ms);
    if (!was || !flWorked) flT = NaN;
    if (flWant && !flSel) { const f = Z.find(flWant); if (f) { flWant = null; selectFlight(f); } else if (flWorked) flWant = null; }
  }
  function flightsAt(tt        )        {
    if (!W || !W.air || !W.air.ready) return [];
    if (tt !== flT) { flT = tt; flOn = W.air.airborne(tt); }
    return flOn;
  }
  function flightCount()         {
    const Z = W.air; if (!Z.ready) return 'no transport in the model';
    /* (aircraft, not flights: a ferried pair is two) */
    let n = 0; for (const fl of new Set(flightsAt(t).map((p     ) => p.fl))) n += (fl       ).n || 1;
    return Z.done(t) ? n + ' aircraft aloft' : 'the flights being worked (' + n + ' aloft so far)';
  }
  /* an angle on the screen for a heading (degrees from north) at a place: the projection of a point 5 km along it */
  function flAng(P                                      , lon        , lat        , hdg        )         {
    const d = 5000 / 6371e3 * 180 / Math.PI, b = hdg * Math.PI / 180, [x0, y0] = P(lon, lat);
    const [x1, y1] = P(lon + d * Math.sin(b) / Math.cos(lat * Math.PI / 180), lat + d * Math.cos(b));
    return Math.atan2(y1 - y0, x1 - x0);
  }
  /* a fixed wing in plan: the fuselage, the high wing at its third, the tailplane; and the pods of a tanker */
  function planeGlyph(g                          , x        , y        , a        , L        , col        , tanker         , isSel         )       {
    const c = Math.cos(a), s = Math.sin(a), P2 = (u        , v        ) => [x + u * c - v * s, y + u * s + v * c];
    const shape = [[0.5, 0], [0.18, 0.07], [0.12, 0.5], [0.02, 0.5], [-0.02, 0.07], [-0.36, 0.06], [-0.4, 0.22], [-0.48, 0.22], [-0.47, 0], [-0.48, -0.22], [-0.4, -0.22], [-0.36, -0.06], [-0.02, -0.07], [0.02, -0.5], [0.12, -0.5], [0.18, -0.07]];
    g.beginPath(); shape.forEach(([u, v], i) => { const [px, py] = P2(u * L, v * L); if (i) g.lineTo(px, py); else g.moveTo(px, py); }); g.closePath();
    if (isSel) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.stroke(); }
    g.fillStyle = col; g.fill(); g.strokeStyle = '#1d1d1b'; g.lineWidth = 0.9; g.stroke();
    if (tanker) for (const v of [-0.4, 0.4]) { const [px, py] = P2(0.07 * L, v * L); g.fillStyle = '#1d1d1b'; g.beginPath(); g.arc(px, py, 1.6, 0, Math.PI * 2); g.fill(); }
  }
  function heloGlyph(g                          , x        , y        , a        , r        , col        , isSel         )       {
    if (isSel) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = col; g.beginPath(); g.arc(x, y, r * 0.55, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1d1d1b'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    for (const k of [0, 1]) { const b = a + Math.PI / 4 + k * Math.PI / 2; g.beginPath(); g.moveTo(x - Math.cos(b) * r, y - Math.sin(b) * r); g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); g.stroke(); }
  }
  /* a leg's great circle on the screen: from its record's points, up to the time `upTo` (or all of it) */
  function legPath(g                          , P                                      , s     , from        , upTo               )       {
    const a = s.track, n = a.length / 5, AL = root.CinderAirlift;
    g.beginPath(); let k = 0;
    for (let i = 0; i < n; i++) {
      const ti = a[i * 5];
      if (ti < from && i < n - 1 && a[(i + 1) * 5] < from) continue;
      if (upTo != null && ti > upTo) { const q = AL.posOf(s, upTo), [x, y] = P(q.lon, q.lat); if (k) g.lineTo(x, y); break; }
      const [x, y] = P(a[i * 5 + 1], a[i * 5 + 2]);
      if (k++) g.lineTo(x, y); else g.moveTo(x, y);
    }
  }
  function drawFlights(g                          , api     )       {
    if (!W || !W.air || !W.air.ready) return;
    const world = api.mode === 'world'; if (!world && api.sheet !== 'vir') return;
    const P = projOf(api), Z = W.air, FS = Z.fields(), AMw = root.CinderAtlasMap && root.CinderAtlasMap.world, k = AMw ? AMw.k : 0;
    const named = world ? k >= 900 : api.view.s >= 1.2, close = world ? k >= 2400 : api.view.s >= 4;
    lastApi = api;
    g.save();
    if (!world) { const G = A.sheet('vir').grid, [ax, ay] = api.toPx(G.x0, G.y1), [bx, by] = api.toPx(G.x1, G.y0); g.beginPath(); g.rect(ax, ay, bx - ax, by - ay); g.clip(); }
    const off = (x        , y        ) => x < -40 || y < -40 || x > api.w + 40 || y > api.h + 40;
    /* the names on the map already (the map's own: towns, waters, regions, atlas-map.ts labels), which the fields' and the
       aircraft's names keep off: each tries four places about its mark and takes the first clear one, or none */
    const boxes             = (api.labels || []).slice();
    const place = (lab        , x        , y        , d        )       => {
      const tw = g.measureText(lab).width;
      for (const [ox, oy] of [[d, -d], [d, d], [-d - tw, -d], [-d - tw, d]]) {
        const bx = [x + ox, y + oy - 6, x + ox + tw, y + oy + 6];
        if (boxes.some(b => bx[0] < b[2] && bx[2] > b[0] && bx[1] < b[3] && bx[3] > b[1])) continue;
        boxes.push(bx); g.strokeText(lab, x + ox, y + oy); g.fillText(lab, x + ox, y + oy); return;
      }
    };
    /* the fields: each runway along its heading, in its army's colour round */
    const mine = flSel ? [flSel.from, flSel.to, flSel.plan && flSel.plan.alt].filter(Boolean) : [];
    g.font = 'italic 10px ' + SERIF; g.textBaseline = 'middle';
    for (const f of FS.list) {
      const [x, y] = P(f.lon, f.lat); if (off(x, y)) continue;
      const a = flAng(P, f.lon, f.lat, f.hdg), L = Math.max(7, Math.min(16, (world ? k / 160 : api.view.s * 2.5))), c = Math.cos(a) * L / 2, s2 = Math.sin(a) * L / 2;
      g.strokeStyle = F.SIDES[f.side].colour; g.lineWidth = 5; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x - c, y - s2); g.lineTo(x + c, y + s2); g.stroke();
      g.strokeStyle = '#3a3733'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - c, y - s2); g.lineTo(x + c, y + s2); g.stroke();
      if (named || mine.includes(f)) { g.font = 'italic 10px ' + SERIF; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.85)'; g.fillStyle = '#3a3733'; g.textAlign = 'left'; place(f.name, x, y, 8); }
    }
    /* the chosen flight's way, and its tanker's */
    if (flSel) {
      const legs = flSel.sorties.slice(), tk = flSel.tanker ? Z.find(flSel.tanker) : flSel.kind === 'tanker' ? flSel : null;
      if (tk && tk !== flSel) legs.push(...tk.sorties);
      for (const s of legs) {
        const isTk = s.fl.kind === 'tanker';
        g.strokeStyle = isTk ? 'rgba(43,95,146,.7)' : 'rgba(122,29,23,.6)'; g.lineWidth = 1.6; g.setLineDash([4, 4]);
        legPath(g, P, s, -Infinity, null); g.stroke(); g.setLineDash([]);
        if (t > s.tDep) { g.strokeStyle = isTk ? 'rgba(43,95,146,.95)' : 'rgba(122,29,23,.9)'; g.lineWidth = 2.2; legPath(g, P, s, -Infinity, Math.min(t, s.tArr)); g.stroke(); }
      }
      const ch = flSel.choice && flSel.choice.pick === 'tanker' ? flSel.choice.opts.find((o     ) => o.kind === 'tanker') : null, rvs = ch ? ch.tk.rvs : tk && tk.tk ? tk.tk.rvs : null;
      if (rvs) for (const rv of rvs) {
        const [x, y] = P(rv.lon, rv.lat); if (off(x, y)) continue;
        g.fillStyle = '#2b5f92'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 6, y); g.lineTo(x, y + 6); g.lineTo(x - 6, y); g.closePath(); g.fill(); g.stroke();
        g.font = 'italic 10px ' + SERIF; g.textAlign = 'left'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.85)'; g.fillStyle = '#1f3f63';
        const lab = 'contact ' + F.when(rv.t).slice(-5) + ', ' + fmtN(rv.c.agl) + ' m'; g.strokeText(lab, x + 9, y - 8); g.fillText(lab, x + 9, y - 8);
      }
    }
    /* the aircraft */
    for (const p of flightsAt(t)) {
      const fl = p.fl, [x, y] = P(p.lon, p.lat); if (off(x, y)) continue;
      const isSel = fl === flSel || (flSel && flSel.tanker === fl.id), col = F.SIDES[fl.side].colour, a = flAng(P, p.lon, p.lat, p.hdg);
      if (fl.helo) heloGlyph(g, x, y, a, 6.5, col, isSel);
      else planeGlyph(g, x, y, a, 15, fl.kind === 'return' ? '#e9e3d3' : col, fl.kind === 'tanker', isSel);
      if (p.s.station) { g.strokeStyle = '#2b5f92'; g.lineWidth = 1.3; g.setLineDash([2, 2]); g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
      if (named || isSel) {
        g.font = (isSel ? 'bold ' : '') + '11px ' + SERIF; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.85)'; g.fillStyle = '#2a2723';
        place(fl.call + (fl.helo && fl.n > 1 ? ' ×' + fl.n : '') + (close ? ' · ' + (p.h / 1000).toFixed(1) + ' km' : ''), x, y, 10);
      }
    }
    g.restore();
  }
  /* the aircraft drawn nearest a point on the screen, within 10 px */
  function flightNear(px        , py        , api     )      {
    if (!W || !W.air || (api.mode !== 'world' && api.sheet !== 'vir')) return null;
    const P = projOf(api); let best      = null;
    for (const p of flightsAt(t)) { const [x, y] = P(p.lon, p.lat), d = Math.hypot(x - px, y - py); if (d < 10 && (!best || d < best.d)) best = { fl: p.fl, d }; }
    return best;
  }
  function selectFlight(f     )       { flSel = f; palSel = null; sel = null; shipSel = null; voySel = null; loadSel = null; airSel = null; radioSel = null; follow = true; showCard(); save(); const AM = root.CinderAtlasMap; if (AM && AM.redrawOverlay) AM.redrawOverlay(); }
  /* where the chosen flight is now: aloft, on the ground at the field it is at (its last landing, or where it leaves) */
  function flightWhere(f     )      {
    const p = flightsAt(t).find((q     ) => q.fl === f); if (p) return { lon: p.lon, lat: p.lat, x: p.x, y: p.y };
    const fd = f.tLanded && f.tLanded <= t ? f.at || f.to : f.from; return { lon: fd.lon, lat: fd.lat, x: fd.x, y: fd.y };
  }
  let flOnSheet                 = null;
  function showFlight()       {
    const AM = root.CinderAtlasMap, p = flSel ? flightWhere(flSel) : null; if (!p || !AM) return;
    if (p.x != null && onSheet(p)) { if (AM.mode() !== 'sheet') AM.setMode('sheet', 'vir'); setTimeout(() => AM.centre(p.x, p.y, Math.max(AM.view.s, 1.5)), 30); flOnSheet = true; }
    else { AM.setMode('world'); setTimeout(() => { if (AM.mode() !== 'world') return; AM.world.k = Math.max(AM.world.k, 1400); AM.redrawOverlay(); centreOn(p); }, 40); flOnSheet = false; }
  }
  function centreOn(p     )       {
    const AM = root.CinderAtlasMap;
    if (!lastApi || lastApi.mode !== 'world' || AM.mode() !== 'world') return;
    const wv = AM.world, [x, y] = lastApi.wPx(p.lon, p.lat), dx = x - lastApi.w / 2, dy = y - lastApi.h / 2;
    if (Math.hypot(dx, dy) <= 2) return;
    wv.X += dx / wv.k; wv.Y -= dy / wv.k; AM.render();
  }
  /* FOLLOW for a flight, as for a ship: on the sheet while it is on it, over to the planet with it once when it leaves */
  function followFlight()       {
    const AM = root.CinderAtlasMap, p = flightWhere(flSel); if (!p) return;
    if (AM.mode() === 'world') { centreOn(p); return; }
    if (AM.mode() !== 'sheet') return;
    const on = p.x != null && onSheet(p);
    if (on) { const v = AM.view; if (Math.hypot(v.cx - p.x, v.cy - p.y) * v.s > 2) AM.centre(p.x, p.y); }
    else if (flOnSheet === true) { AM.setMode('world'); setTimeout(() => { if (AM.mode() !== 'world') return; AM.world.k = Math.max(AM.world.k, 1400); AM.redrawOverlay(); centreOn(p); }, 40); }
    flOnSheet = on;
  }

  /* ---- a flight's card: the route, the winds at its level, its fuel by Breguet, its runway, the weather it met, the
     planner's choice and its reasons, its load by position and every pallet's papers ------------------------------- */
  function renderFlight(head             , body             )       {
    const Z = W.air, c = Z.card(flSel, t), AL = root.CinderAirlift;
    body.innerHTML = '';
    if (palSel) {
      const Pp = Z.papers(palSel, t);
      head.append(el('div', 'wc-no', Pp.id), el('div', 'wc-side', Pp.label + (Pp.qty ? ', ' + fmtN(Pp.qty) + ' ' + (Pp.unit || '') : '') + ' · ' + fmtN(Pp.gross) + ' kg'));
      if (Pp.made) body.append(el('p', '', 'Made by ' + Pp.made.by + ', ' + Pp.made.when.slice(0, 6) + (Pp.made.warDay > 0 ? ' (the war\'s day ' + Pp.made.warDay + ')' : '') + '.'));
      body.append(el('h4', '', 'Where it has been (a click on a flight for its card)'));
      const tb = el('table');
      for (const ln of Pp.lines) {
        const r2 = el('tr'); r2.append(el('td', 't', ln.when), el('td', '', ln.what + (ln.where ? ', ' + ln.where : '')));
        const f2 = ln.fl ? Z.find(ln.fl) : null; if (f2 && f2 !== flSel) { r2.className = 'wc-load'; r2.onclick = () => { selectFlight(f2); }; }
        tb.append(r2);
      }
      body.append(tb, el('h4', '', 'Where it is going'), el('p', '', 'To ' + Pp.dest + ': ' + Pp.why + '.'));
      const back = el('a', '', '← back to ' + c.call); back.onclick = () => { palSel = null; renderCard(); }; body.append(back);
      return;
    }
    const kind = c.kind === 'return' ? 'empty, back for loading' : c.kind === 'tanker' ? 'tanker' : c.kind === 'ferry' ? (c.helo.n > 1 ? 'a pair of ' : '') + c.helo.name + ', ferried' : 'cargo';
    head.append(el('div', 'wc-no', c.call), el('div', 'wc-side', c.side.name + ' · ' + c.from + ' to ' + c.to + ' · ' + kind));
    body.append(el('p', '', cap(c.why) + (c.dest ? '. For ' + c.dest : '') + '.'));
    /* where it is and how it goes */
    const pl = c.plan;
    let now = '';
    if (c.state === 'in the air' && c.p) {
      const s = flSel.sorties.find((q     ) => q.tDep <= t && q.tArr >= t), done = s ? AL.hav(s.from.lon, s.from.lat, c.p.lon, c.p.lat) : 0, all = s ? AL.hav(s.from.lon, s.from.lat, s.to.lon, s.to.lat) : 0;
      now = 'In the air, ' + (c.p.h / 1000).toFixed(1) + ' km up, ' + fmtN(done / 1000) + ' of ' + fmtN(all / 1000) + ' km from ' + (s ? s.from.name : c.from) + ' to ' + (s ? s.to.name : c.to) + (c.p.m ? ', ' + tns(c.p.m) : '') + '.';
    } else if (c.state === 'landed') now = 'Landed at ' + (flSel.at ? flSel.at.name : c.to) + ', ' + F.when(flSel.tLanded) + '.';
    else if (c.state === 'cancelled') now = 'Cancelled, ' + F.when(c.cancelled.t) + ': ' + c.cancelled.why + '.';
    else {
      /* (between legs, at a fuel stop or an alternate: where its last leg put it down, not where it began) */
      const down = flSel.sorties.filter((q     ) => q.tArr <= t), next = flSel.sorties.find((q     ) => q.tDep > t);
      now = down.length ? 'On the ground at ' + down[down.length - 1].to.name + ' since ' + F.when(down[down.length - 1].tArr).slice(-5) + (next ? ', off again at ' + F.when(next.tDep).slice(-5) : '') + '.'
        : 'On the ground at ' + c.from + '; booked ' + F.when(c.sched) + (flSel.sorties[0] ? ', off at ' + F.when(flSel.sorties[0].tDep) : '') + '.';
    }
    body.append(el('p', '', now));
    if (c.waited >= 600) {
      const why = (flSel.events.find((e     ) => e.what === 'held on the ground') || {}).why;
      body.append(el('div', 'wc-note', 'Held ' + dur(c.waited) + ' on the ground' + (why ? ': ' + why : '') + '.'));
    }
    if (c.diverted) { const alt = Z.fields().by[c.diverted.to]; body.append(el('div', 'wc-note', 'Diverted to ' + (alt ? alt.name : c.diverted.to) + ' at ' + F.when(c.diverted.t).slice(-5) + ': ' + c.to + ', ' + c.diverted.why + '.')); }
    /* the plan: level, winds, fuel by Breguet, the masses, the runway, the forecast */
    if (pl) {
      body.append(el('h4', '', 'The plan'));
      const tail = pl.wind >= 0;
      body.append(el('p', '', 'At ' + (pl.level / 1000).toFixed(1) + ' km (of ' + pl.levels.map((h        ) => (h / 1000).toFixed(1)).join(', ') + ' km: the least fuel), ' + ktOf(pl.V) + ' kt true; the wind along the track ' +
        (Math.abs(pl.wind) < 1 ? 'nothing to speak of' : Math.abs(pl.wind).toFixed(0) + ' m/s ' + (tail ? 'behind it' : 'against it')) + ' on the briefing\'s winds: ' + fmtN(pl.len / 1000) + ' km in ' + dur(pl.time) + '.'));
      body.append(el('p', 'wc-why', 'Fuel by Breguet, R = k ln(m₀/m₁), k = η L/D / (sfc g) = ' + pl.eta.toFixed(3) + ' × ' + pl.LD.toFixed(1) + ' / (' + (pl.sfc * 3.6e6).toFixed(3) + ' kg/kWh · g) = ' + fmtN(pl.k / 1000) + ' km, each leg of the route on its own wind (the air at its level ' + (pl.dT >= 0 ? '+' : '') + pl.dT.toFixed(0) + ' K on the standard day).'));
      const ft = el('table'), row = (a        , b        ) => { const r2 = el('tr'); r2.append(el('td', 't', a), el('td', '', b)); ft.append(r2); };
      row(tns(pl.trip), 'the trip: taxi ' + fmtN(pl.taxi) + ' kg, the climb\'s height ' + fmtN(pl.climb) + ' kg, the cruise ' + fmtN(pl.cruise) + ' kg, the approach ' + fmtN(pl.app) + ' kg');
      row(tns(pl.cont), 'contingency, 5 % of the trip');
      row(tns(pl.alt), 'to the alternate' + (pl.altName ? ', ' + pl.altName : ''));
      row(tns(pl.final), 'the final reserve: 30 minutes holding at 450 m');
      row(tns(pl.fuel), 'block fuel, of ' + tns(pl.cap) + ' in its tanks');
      body.append(ft);
      body.append(el('p', '', 'Off at ' + tns(pl.tow) + ' of its ' + tns(pl.mtow) + ': empty ' + tns(pl.empty) + ', load ' + tns(pl.pay) + ', fuel ' + tns(pl.fuel) + '.' +
        (pl.rwy ? ' Runway ' + fmtN(pl.rwy.have) + ' m at ' + c.from + ': it needs ' + fmtN(pl.rwy.need) + ' m at ' + (pl.rwy.T - 273.15).toFixed(0) + ' °C, a density altitude of ' + fmtN(pl.rwy.da) + ' m' + (pl.rwy.limited ? ' (the runway limited the load)' : '') + ' (' + pl.rwy.rule + ').' : '')));
      if (pl.fc) body.append(el('p', 'wc-small', 'The forecast for ' + c.to + ' at the arrival: ' + (isFinite(pl.fc.ceil) ? 'ceiling ' + fmtN(pl.fc.ceil) + ' m' : 'no ceiling') + ', visibility ' + (pl.fc.vis >= 9999 ? '10 km or more' : fmtN(pl.fc.vis) + ' m') + (pl.fc.why ? ' (' + pl.fc.why + ')' : '') + '.'));
      if (pl.bumped.length) body.append(el('div', 'wc-note', pl.bumped.length + ' pallet' + (pl.bumped.length > 1 ? 's' : '') + ' left at the terminal for the next flight: ' + pl.bumped[0].why + '.'));
      if (c.refuel) body.append(el('p', '', 'Air refuelling: ' + c.refuel + '.'));
      /* the winds at its level, leg by leg */
      body.append(el('h4', '', 'The winds at ' + (pl.level / 1000).toFixed(1) + ' km'));
      const wt = el('table'), step = Math.max(1, Math.ceil(pl.segs.length / 9));
      for (let i = 0; i < pl.segs.length; i += step) {
        const s = pl.segs[i], ms = Math.hypot(s.u, s.v), r2 = el('tr');
        r2.append(el('td', 't', s.lat.toFixed(1) + '°N ' + Math.abs(s.lon).toFixed(1) + '°' + (s.lon >= 0 ? 'E' : 'W')), el('td', '', ms.toFixed(0) + ' m/s from the ' + compass(fromDeg(s.u, s.v)) + ': ' + (s.along >= 0 ? '+' : '') + s.along.toFixed(0) + ' along, ground speed ' + ktOf(s.gs) + ' kt'));
        wt.append(r2);
      }
      body.append(wt);
    }
    /* a ferry: the planner's choice and its reasons */
    if (c.choice) {
      const ch = c.choice;
      body.append(el('h4', '', 'The planner\'s choice'), el('div', 'wc-note', cap(ch.reason) + '.'));
      const ot = el('table');
      for (const o of ch.opts) { const r2 = el('tr'); r2.append(el('td', 't', o.kind === 'own' ? 'own fuel' : o.kind === 'stops' ? 'fuel stops' : 'tanker'), el('td', '', (o.ok ? 'can: arriving ' + F.when(o.tArr).slice(-5) + '; ' : 'cannot: ') + o.why)); ot.append(r2); }
      body.append(ot);
      const tko = ch.opts.find((o     ) => o.kind === 'tanker'), tk = tko && tko.tk;
      if (tk && tk.rvs) {
        for (const rv of tk.rvs) if (rv.c) {
          const C = rv.c, light = C.sun == null ? '' : C.sun >= -6 ? 'light (the sun ' + (C.sun >= 0 ? Math.round(C.sun) + ' degrees up' : Math.round(-C.sun) + ' degrees down, civil twilight') + '); ' : 'night on goggles (moon ' + (C.moon.elev > 0 ? Math.round(C.moon.illum * 100) + '% lit, up' : 'down') + '); ';
          const where = 'at ' + F.when(rv.t).slice(-5) + ', ' + rv.lat.toFixed(2) + '°N ' + rv.lon.toFixed(2) + '°E, ' + fmtN(rv.fuel) + ' kg left in each';
          body.append(el('p', 'wc-small', C.agl == null ? 'The contact would be ' + where + ': ' + C.why.join('; ') + '.'
            : 'Contact ' + where + ': ' + fmtN(C.agl) + ' m up in clear air' + (C.layers.length ? ' (cloud ' + C.layers.map((l     ) => fmtN(l.base) + ' to ' + fmtN(l.top) + ' m').join(', ') + ' above the sea)' : '') + '; EDR ' + C.edr.toFixed(2) + '; ' + light + (C.ok ? 'every condition met.' : C.why.join('; ') + '.')));
        }
        if (tk.tanker && tk.tanker.ok) {
          const T = tk.tanker;
          body.append(el('p', 'wc-small', 'The tanker\'s own sums: ' + tns(T.fuel) + ' at take-off (out ' + tns(T.out.burn) + ', on station ' + tns(T.stationFuel) + ', the offload ' + tns(tk.offload) + ', home ' + tns(T.home.burn) + ', reserves ' + tns(T.res.total) + (T.alt ? ' with ' + T.alt.name + ' its alternate' : '') + '); its refuelling speed, ' + T.k + ' times its stall with ' + Math.round(T.flap * 100) + ' % flap, ' + ktOf(T.vminE) + ' kt indicated at ' + tns(T.mass) + ', within the receivers\' ' + ktOf(T.vrecE) + ' kt (their probes\' limit, or their top full with the drogue on, less the room to close).'));
        } else if (tk.tanker && tk.tanker.vminE) {
          const T = tk.tanker;
          body.append(el('p', 'wc-small', 'The tanker would fly at ' + ktOf(T.vminE) + ' kt indicated at ' + tns(T.mass) + '; the receivers can take fuel up to ' + ktOf(T.vrecE) + ' kt.'));
        }
      }
    }
    /* a ferry's fuel plan, leg by leg as planned: its level and wind, its trip, the reserves on top, and the winds at its
       level along the way */
    if (c.legs && c.legs.length) {
      body.append(el('h4', '', 'The fuel plan' + (c.legs.length > 1 ? ', leg by leg' : '')));
      for (const l of c.legs) {
        const R = l.res, w = Math.abs(l.wind) < 1 ? 'no wind to speak of along it' : Math.abs(l.wind).toFixed(0) + ' m/s of wind ' + (l.wind >= 0 ? 'behind it' : 'against it');
        body.append(el('p', '', l.from + ' to ' + l.to + ': ' + fmtN(l.len / 1000) + ' km at ' + fmtN(l.level) + ' m, ' + ktOf(l.V) + ' kt true with ' + w + ', ' + dur(l.time) + ' and ' + fmtN(l.burn) + ' kg' + (l.taken ? ' (' + fmtN(l.taken) + ' kg each taken in the air)' : '') + '.'));
        if (R) {
          const ft = el('table'), row = (a        , b        ) => { const r2 = el('tr'); r2.append(el('td', 't', a), el('td', '', b)); ft.append(r2); };
          row(fmtN(R.cont) + ' kg', 'contingency, 10 % of the trip');
          row(fmtN(R.alt) + ' kg', R.altName ? 'to the alternate, ' + R.altName : 'no alternate: the field forecast well clear of its minima');
          row(fmtN(R.app) + ' kg', 'the approach, 5 minutes');
          row(fmtN(R.final) + ' kg', 'the final reserve: 30 minutes at ' + ktOf(R.Vmp) + ' kt, its speed of least power');
          if (!l.taken) row(fmtN(l.need) + ' kg', 'in all, of the ' + fmtN(l.cap) + ' kg it can carry');
          body.append(ft);
        }
        const wt = el('table'), step = Math.max(1, Math.ceil(l.segs.length / 5));
        for (let i = 0; i < l.segs.length; i += step) {
          const s = l.segs[i], ms = Math.hypot(s.u, s.v), r2 = el('tr');
          r2.append(el('td', 't', s.lat.toFixed(1) + '°N ' + Math.abs(s.lon).toFixed(1) + '°' + (s.lon >= 0 ? 'E' : 'W')), el('td', 'wc-small', ms.toFixed(0) + ' m/s from the ' + compass(fromDeg(s.u, s.v)) + ': ' + (s.along >= 0 ? '+' : '') + s.along.toFixed(0) + ' along, ground speed ' + ktOf(s.gs) + ' kt'));
          wt.append(r2);
        }
        body.append(wt);
      }
    }
    if (c.kind === 'tanker' && c.tk) body.append(el('p', '', 'For ' + (Z.find(flSel.for) || { call: flSel.for }).call + ': ' + tns(c.tk.offload) + ' given over the sea, ' + c.tk.rvs.length + ' contact' + (c.tk.rvs.length > 1 ? 's' : '') + '.'));
    /* the load by position */
    if (c.pallets.length) {
      body.append(el('h4', '', 'The load, ' + c.pallets.length + ' (a click on one for its papers)'));
      const tl = el('table');
      for (const q of c.pallets) {
        const r2 = el('tr', 'wc-load'); r2.append(el('td', 't', q.k), el('td', 't', q.id), el('td', '', q.label + (q.qty ? ', ' + fmtN(q.qty) + ' ' + (q.unit || '') : '') + ', ' + fmtN(q.gross) + ' kg'));
        r2.onclick = () => { palSel = q.p; renderCard(); }; tl.append(r2);
      }
      body.append(tl);
    } else if (c.kind === 'return') body.append(el('p', '', 'Empty, back for loading.'));
    body.append(el('h4', '', 'Where it has been'));
    const te = el('table');
    for (const e of c.events.slice(-14)) { const r2 = el('tr'); r2.append(el('td', 't', F.when(e.t).slice(-5)), el('td', '', e.what + (e.where ? ', ' + e.where : '') + (e.why ? ' (' + e.why + ')' : ''))); te.append(r2); }
    body.append(te);
  }

  /* ---- a click on the map: the nearest train within 12 px, or ship within 10 (on the planet, ships only) -------- */
  function onClick(x        , y        , px        , py        , api     , n         )          {
    if (!W) return false;
    const fa = flightNear(px, py, api);
    if (fa) { selectFlight(fa.fl); return true; }
    const sh = shipNear(px, py, api);
    if (api.mode !== 'sheet') { if (sh) { selectShip(sh.ship); return true; } return placeClick(px, py, api, n); }
    let best      = null, bd = 12;
    for (const p of W.at(t)) {
      const r = p.tr.route, u0 = Math.max(0, p.u - p.tr.body.len);
      for (let u = u0; u <= p.u + 1; u += Math.max(25, 3 / api.view.s * 1000)) {
        const i = Math.min(r.n - 1, Math.floor(u / 50)), [qx, qy] = api.toPx(r.x[i], r.y[i]), d = Math.hypot(qx - px, qy - py);
        if (d < bd) { bd = d; best = p.tr; }
      }
    }
    if (sh && (!best || sh.d <= bd)) { selectShip(sh.ship); return true; }
    if (!best) return placeClick(px, py, api, n);
    select(best); return true;
  }
  /* (7.41) a click on a place: the radio's path from it with that layer on, else the air's sounding */
  function placeClick(px        , py        , api     , n         )          { return radio ? radioClick(px, py, api, n) : airClick(px, py, api, n); }

  /* ---- the card ---------------------------------------------------------------------------------------------- */
  function select(tr     )       { sel = tr; shipSel = null; voySel = null; loadSel = null; airSel = null; radioSel = null; flSel = null; palSel = null; follow = true; showCard(); save(); }
  /* a ship, on her voyage now, or on one of hers that a load's papers name (the map is not taken to her then) */
  function selectShip(s     , v      )       { shipSel = s; voySel = v || null; sel = null; loadSel = null; airSel = null; radioSel = null; flSel = null; palSel = null; follow = !v; shipOnSheet = null; showCard(); save(); }
  function showCard()       {
    if (!cardEl) return;
    /* (while a card is up the bar keeps clear of it and wraps under the clock: the card is drawn over it, and at widths up
       to some 1,100 px it hid the level buttons, so a sounding's height could not be changed with the sounding open) */
    if (bar) bar.classList.toggle('carded', !!(sel || shipSel || airSel || radioSel || flSel));
    if (!sel && !shipSel && !airSel && !radioSel && !flSel) { cardEl.style.display = 'none'; return; }
    cardEl.style.display = 'flex';
    /* watching a train pass and riding one are a train's; a ship has neither yet, and a sounding or a radio path is a
       place, not a thing that moves */
    for (const b of [(cardEl       )._see, (cardEl       )._ride]) if (b) b.style.display = shipSel || airSel || radioSel || flSel ? 'none' : '';
    if ((cardEl       )._fol) (cardEl       )._fol.style.display = airSel || radioSel ? 'none' : '';
    if (airSel) airSel.shown = null;
    if (radioSel) radioSel.shown = null;
    renderCard();
  }
  let cardDrawnAt = -1e9;
  const cap = (s        ) => s ? s[0].toUpperCase() + s.slice(1) : s;
  const fmtN = (x        ) => Math.round(x).toLocaleString('en-GB');
  const dur = (sec        ) => { const m = Math.round(sec / 60); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };
  const compass = (d        ) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round((((d % 360) + 360) % 360) / 45) % 8];
  /* where the wind is on her, from the angle between where it comes from and her heading */
  const onHer = (off        ) => off < 22.5 ? 'ahead' : off < 67.5 ? 'on her bow' : off < 112.5 ? 'on her beam' : off < 157.5 ? 'on her quarter' : 'astern';
  function renderCard()       {
    if (!cardEl || !W || (!sel && !shipSel && !airSel && !radioSel && !flSel)) return;
    /* (a sounding is drawn again only when the world's minute moves on; a radio path when its hour does) */
    if (airSel && airSel.shown === soundKey()) return;
    if (radioSel && radioSel.shown === radioKey()) return;
    cardDrawnAt = performance.now();
    const head = cardEl.querySelector('.wc-head')               , body = cardEl.querySelector('.wc-body')               ;
    const scroll = body.scrollTop;
    head.innerHTML = '';
    if (airSel) { renderSounding(head, body); body.scrollTop = scroll; return; }
    if (radioSel) { renderRadio(head, body); body.scrollTop = scroll; return; }
    if (flSel) { renderFlight(head, body); body.scrollTop = scroll; return; }
    if (loadSel) {
      const ld = loadSel, P = W.papers(ld, t);
      head.append(el('div', 'wc-no', P.id), el('div', 'wc-side', P.label + (P.qty ? ', ' + P.qty.toLocaleString('en-GB') + ' ' + P.unit : '')));
      body.innerHTML = '';
      if (P.made) body.append(el('p', '', 'Made by ' + P.made.by + ', ' + P.made.when.slice(0, 6) + (P.made.warDay > 0 ? ' (the war\'s day ' + P.made.warDay + ')' : '') + '.'));
      /* (7.37) a line that names a ship opens her card on the voyage that carried it; one that names the train, the train's */
      const vid = ld.ship ? ld.ship.voyage : ld.sea ? ld.sea.voyage : null, voy = vid && W.sea ? W.sea.find(vid) : null, trn = W.find(ld.train);
      const links = P.lines.some((ln     ) => (ln.ship && voy) || ln.train);
      body.append(el('h4', '', 'Where it has been' + (links ? ' (a click on a ship or a train for its card)' : '')));
      const tb = el('table');
      for (const ln of P.lines) {
        const tr2 = el('tr'); tr2.append(el('td', 't', ln.when), el('td', '', ln.what + (ln.where ? ', ' + ln.where : '') + (ln.train ? ' (train ' + ln.train + ', wagon ' + P.wagon + ')' : '')));
        if (ln.ship && voy) { tr2.className = 'wc-load'; tr2.onclick = () => selectShip(voy.ship, voy); }
        else if (ln.train && trn) { tr2.className = 'wc-load'; tr2.onclick = () => select(trn); }
        tb.append(tr2);
      }
      body.append(tb, el('h4', '', 'Where it is going'), el('p', '', 'To ' + P.dest + ': ' + P.why + '.'));
      const back = el('a', '', '← back to ' + (shipSel ? 'the ' + shipSel.name : 'train ' + sel.no)); back.onclick = () => { loadSel = null; renderCard(); };
      body.append(back);
      body.scrollTop = scroll;
      return;
    }
    if (shipSel) { renderShip(head, body); body.scrollTop = scroll; return; }
    const c = W.card(sel, t);
    head.append(el('div', 'wc-no', 'Train ' + c.no), el('div', 'wc-side', c.side.name + ' · ' + c.from + ' to ' + c.to));
    body.innerHTML = '';
    const now = c.arr && W.find(sel.id).run.tEnd <= t ? 'Arrived ' + c.arr + '.' : c.v < 0.3 ? 'Standing.' : 'Running at ' + kmh(c.v) + ' km/h.';
    body.append(el('p', '', 'For ' + c.dest + ': ' + c.why + '.'),
      el('p', '', 'Departed ' + c.dep + '. ' + now + ' ' + c.kmDone.toFixed(0) + ' of ' + c.kmAll.toFixed(0) + ' km' + (c.next && c.next.eta && !(c.arr && W.find(sel.id).run.tEnd <= t) ? '; next ' + c.next.name + ' about ' + c.next.eta.slice(-5) : '') + '. ' +
        'Here the formation is ' + Math.round(c.z) + ' m up' + (Math.abs(c.grade) > 0.001 ? ', ' + (c.grade > 0 ? 'climbing ' : 'falling ') + (Math.abs(c.grade) * 100).toFixed(1) + ' %' : ', level') + '.'),
      el('p', '', Math.round(c.mass).toLocaleString('en-GB') + ' t, ' + Math.round(c.len) + ' m, ' + Math.round(c.power / 1000).toLocaleString('en-GB') + ' kW at the rail. Rail at the yard: ' + c.grip.rail + ' (grip ' + c.grip.mu.toFixed(2) + ').'));
    if (c.left) body.append(el('div', 'wc-note', 'The yard left ' + c.left + ' wagon' + (c.left > 1 ? 's' : '') + ' for the next train: the load table for two ' + 'engines on the route\'s steepest ' + (c.gmax * 100).toFixed(1) + ' % with the rail as it was allows ' + c.limit.toLocaleString('en-GB') + ' t.'));
    body.append(el('h4', '', 'The train'));
    const tc = el('table'); for (const k in c.consist) { const r2 = el('tr'); r2.append(el('td', 't', c.consist[k] + ' ×'), el('td', '', k)); tc.append(r2); } body.append(tc);
    body.append(el('h4', '', 'Where it has been'));
    const te = el('table');
    for (const e of c.events.slice(-14)) { const r2 = el('tr'); r2.append(el('td', 't', F.when(e.t).slice(-5)), el('td', '', e.what + (e.where ? ', ' + e.where : '') + (e.by ? ' (for train ' + e.by + ')' : '') + (e.waited ? ' after ' + Math.round(e.waited / 60) + ' min' : '') + (e.v != null ? ' at ' + kmh(e.v) + ' km/h' : ''))); te.append(r2); }
    body.append(te);
    if (c.loads.length) {
      body.append(el('h4', '', 'The loads, ' + c.loads.length + ' (a click on one for its papers)'));
      const tl = el('table');
      for (const ld of c.loads) {
        const r2 = el('tr', 'wc-load'); r2.append(el('td', 't', 'w' + ld.wagon), el('td', 't', ld.id), el('td', '', ld.label + (ld.qty ? ', ' + ld.qty.toLocaleString('en-GB') + ' ' + ld.unit : '')));
        r2.onclick = () => { loadSel = ld; renderCard(); }; tl.append(r2);
      }
      body.append(tl);
    } else body.append(el('p', '', 'Empty wagons, back for loading.'));
    body.scrollTop = scroll;
  }

  /* ---- a ship's card (7.37), written as a master's log and a manifest are: who she is and whose, from where to where
     and for what, how she goes and why, where she has waited and for whom, what she carries, and every load's papers ---- */
  function renderShip(head             , body             )       {
    const Z = W.sea, p = shipsAt(t).find((q     ) => q.ship === shipSel) || null;
    if (voySel && p && voySel === p.voyage) voySel = null;
    const c = Z.card(voySel || shipSel, t);
    const nm = el('div', 'wc-no'); nm.append(el('i', '', c.name));
    head.append(nm, el('div', 'wc-side', cap(c.cls) + ' · ' + c.owner + ' · ' + c.from + ' to ' + c.to));
    body.innerHTML = '';
    if (voySel) {
      /* a voyage of hers that a load's papers named: what she is doing now, and the way back to it */
      const n = el('div', 'wc-note', 'Her voyage ' + c.voyage.split('/')[1] + ', from ' + c.from + ' to ' + c.to + (c.sailed ? ', sailed ' + c.sailed : '') + '. ' + (p ? 'She is now ' + p.state + '. ' : ''));
      const now = el('a', '', 'Her voyage now'); now.onclick = () => { voySel = null; follow = true; renderCard(); }; n.append(now);
      body.append(n);
    }
    body.append(el('p', '', cap(c.why) + '.'));
    if (!voySel && p) {
      const st = p.state;
      const how = st === 'at sea' ? ', making ' + c.kn.toFixed(1) + ' kn: ' + c.speedWhy : /^at anchor/.test(st) ? ', waiting her turn' : '';
      const leg = c.sailed ? ' Sailed ' + c.sailed + ' from ' + c.from + (c.booked ? ' (booked for ' + c.booked + ')' : '') + '; ' + fmtN(c.kmDone) + ' of ' + fmtN(c.kmAll) + ' km.'
        : c.booked ? ' Booked to sail on ' + c.booked + '; the passage is ' + fmtN(c.kmAll) + ' km.' : ' The passage to ' + c.to + ' is ' + fmtN(c.kmAll) + ' km.';
      body.append(el('p', '', cap(st) + how + '.' + leg));
      /* the weather she is in, at sea: the atlas's wind where she is, the sea it raises, and where it is on her */
      if (st === 'at sea' && c.wx) {
        const off = Math.abs((((c.wx.windDir - p.hdg) % 360) + 540) % 360 - 180);
        body.append(el('p', '', 'Wind ' + c.wx.windMs.toFixed(0) + ' m/s from the ' + compass(c.wx.windDir) + ', ' + onHer(off) + '; a sea of ' + c.wx.Hs.toFixed(1) + ' m.'));
      }
    } else if (c.sailed) body.append(el('p', '', 'Sailed ' + c.sailed + ' from ' + c.from + (c.booked ? ' (booked for ' + c.booked + ')' : '') + '; the passage is ' + fmtN(c.kmAll) + ' km.'));
    body.append(el('p', '', fmtN(c.mass) + ' t displacement, ' + c.draught.toFixed(1) + ' m draught, ' + fmtN(c.power / 1000) + ' kW installed.'));
    /* (7.41) her radio: when her station last heard her */
    if (c.radio && !voySel) radioInto(body, c.radio);
    /* where she has waited at anchor for her berth, and why: the berth taken, or her loading time not come */
    let why                = null;
    for (const e of c.events) {
      if (/^anchored/.test(e.what)) why = e.why || null;
      if (e.waited && e.waited >= 300) {
        /* (the anchoring's why names the quay the berth's line has just named: said once) */
        const q = e.where ? e.where.replace(/ at [^,]+$/, '') : '', w2 = why && q && why.startsWith(q + ' ') ? why.slice(q.length + 1) : why;
        body.append(el('div', 'wc-note', 'She waited ' + dur(e.waited) + ' at anchor for ' + e.where + (w2 ? ', ' + w2 : '') + '.')); why = null;
      }
    }
    const tanker = shipSel.cls === 'tanker';
    body.append(el('h4', '', c.laden ? 'Her cargo' : 'In ballast'));
    if (c.laden) { body.append(el('p', '', c.carrying === 'nothing yet' ? 'Nothing aboard yet.' : cap(c.carrying) + '.')); cargoInto(body, c, tanker, false); }
    else {
      /* in ballast, her last cargo: its loads go on being sent from the depot after she has sailed */
      body.append(el('p', '', c.last ? 'Her last cargo, from ' + c.last.from + ' to ' + c.last.to + (c.last.sailed ? ' (sailed ' + c.last.sailed + ')' : '') + ': ' + c.last.carrying + '.' : 'Nothing aboard.'));
      if (c.last) cargoInto(body, c.last, tanker, false);
    }
    body.append(el('h4', '', 'Where she has been'));
    const te = el('table');
    for (const e of c.events.slice(-14)) {
      const r2 = el('tr');
      r2.append(el('td', 't', F.when(e.t)), el('td', '', e.what + (e.where ? ', ' + e.where : '') + (e.why ? ' (' + e.why + ')' : '') + (e.waited && e.waited >= 60 ? ' after ' + dur(e.waited) + ' at anchor' : '') +
        (e.late ? ', ' + dur(e.late) + ' after her booked time' : '') + (e.wx ? ' (wind ' + e.wx.windMs.toFixed(0) + ' m/s, a ' + e.wx.Hs.toFixed(1) + ' m sea ' + e.wx.off + ' degrees off her bow)' : '')));
      te.append(r2);
    }
    body.append(te);
    if (c.laden) cargoInto(body, c, tanker, true);
    else if (c.last) cargoInto(body, c.last, tanker, true);
  }
  /* a cargo's lines (an inbound ship's: each kind, how many aboard, in store at Ust-Vir and sent on by train), or its loads
     with their papers (a tanker's parcels, or what has gone from the depot by train) */
  function cargoInto(body             , cg     , tanker         , loads         )       {
    if (!loads) {
      if (!cg.lines || !cg.lines.length) return;
      const tb = el('table');
      for (const e of cg.lines) {
        const left = e.n - e.aboard - e.store - e.railed;
        const parts = [e.aboard ? e.aboard + ' aboard' : '', e.store ? e.store + ' in store at Ust-Vir' : '', e.railed ? e.railed + ' sent on by train' : '', left > 0 ? left + ' still to load' : ''].filter(Boolean);
        const r2 = el('tr'); r2.append(el('td', 't', e.n + ' ×'), el('td', '', e.label + (parts.length ? ': ' + parts.join(', ') : ''))); tb.append(r2);
      }
      body.append(tb);
      return;
    }
    if (!cg.loads.length) return;
    body.append(el('h4', '', (tanker ? 'Her parcels, ' : 'Sent on from the depot, ') + cg.loads.length + ' (a click on one for its papers)'));
    const tl = el('table');
    for (const ld of cg.loads) {
      const tr2 = W.find(ld.train), r2 = el('tr', 'wc-load');
      r2.append(el('td', 't', ld.id), el('td', '', ld.label + (ld.qty ? ', ' + ld.qty.toLocaleString('en-GB') + ' ' + ld.unit : '')), el('td', 't', tr2 ? 'train ' + tr2.no : ''));
      r2.onclick = () => { loadSel = ld; renderCard(); }; tl.append(r2);
    }
    body.append(tl);
  }

  /* ---- the air (The air aloft 7.38) ------------------------------------------------------------------------------ */
  /* The sky's wind at the level the bar chooses, as short streamlines: each starts on a lattice some 28 px apart and
     follows the wind five steps, for the time in which the level's ordinary wind goes one lattice step (a stronger one
     further, to one and a half steps, so a jet does not cross the map; a light air at least a third of one, so its way
     still reads), coloured by its speed. The fields are the sky's
     own (CinderSky.grid, jets and namedGrid), kept per world hour; they are only read here, never made again. */
  const SKY = ()      => root.CinderSky, RAD = Math.PI / 180;
  const AIR_PX = 28;
  /* the speed (m/s) that draws one lattice step, by level: each height's winds fill their own scale (some metres a second
     at 10 m, the jets' tens at 250 hPa) */
  const AIR_UREF                         = { '10m': 7, '850': 12, '500': 22, '250': 32 };
  /* the colours of speed (m/s), from a calm to a winter jet; one scale for every level, so a colour is a speed */
  const AIR_STOPS                     = [[0, '#5d6f84'], [3, '#2f6aa8'], [6, '#22948a'], [10, '#4f9a3a'], [15, '#c79a1f'], [20, '#d9711f'], [30, '#c33a2c'], [45, '#9b2370'], [60, '#5b2a86']];
  const airCol = (ms        )         => { let k = 0; while (k < AIR_STOPS.length - 1 && ms >= AIR_STOPS[k + 1][0]) k++; return k; };
  /* turbulence by its eddy dissipation rate (m^(2/3)/s): the mean EDR's light, moderate and severe for a medium-sized
     aircraft (EST, after Sharman and Pearson 2017) */
  const EDR_CAT                             = [[0, 'smooth', '#a7b8a5'], [0.15, 'light', '#d8b03c'], [0.22, 'moderate', '#e07b22'], [0.34, 'severe', '#c33a2c']];
  const edrCat = (e        )         => e >= 0.34 ? 3 : e >= 0.22 ? 2 : e >= 0.15 ? 1 : 0;
  /* the fields in hand (the view's region and level, the jets, the names), the drawing kept, and what it last drew */
  const airF                      = {}, airN                      = {}, airGeo = new WeakMap          ();
  let airJ      = null, airCv      = null, airKey = '', airStats      = null;
  const airHour = ()         => Math.floor(t / 3600);

  /* this hour's fields for the view's region and the chosen level, worked within a budget (ms): the level's grid, the
     jets, and at 10 m the named winds. True once all are in hand. */
  function airWork(budget        )          {
    const K = SKY(), AM = root.CinderAtlasMap; if (!K || !AM) return true;
    const reg = AM.mode() === 'world' ? 'world' : 'vir', hr = airHour(), th = hr * 3600, t0 = performance.now(), fk = reg + '|' + airLevel;
    const left = ()         => budget - (performance.now() - t0);
    if (!airF[fk] || airF[fk].hour !== hr) { const g = K.grid(airLevel, th, reg, left()); if (!g) return false; airF[fk] = g; airKey = ''; }
    if (!airJ || airJ.hour !== hr) { if (left() <= 0) return false; const j = K.jets(th, left()); if (!j) return false; airJ = j; airKey = ''; }
    if (airLevel === '10m' && (!airN[reg] || airN[reg].hour !== hr)) { if (left() <= 0) return false; const n = K.namedGrid(th, reg, left()); if (!n) return false; airN[reg] = n; airKey = ''; }
    return true;
  }
  function setAir(on         )       {
    /* (7.41: the air and the radio share the map, one at a time) */
    if (on && radio) setRadio(false);
    air = on; airKey = '';
    if (airBtn) airBtn.classList.toggle('on', air);
    for (const [k, b] of airBtns) { b.style.display = air ? '' : 'none'; b.classList.toggle('on', k === airLevel); }
    if (!air && airSel) { airSel = null; showCard(); }
    save();
    const AM = root.CinderAtlasMap; if (AM && AM.redrawOverlay) AM.redrawOverlay();
  }
  function setAirLevel(k        )       {
    const K = SKY(); if (K && K.levels.some((L     ) => L.key === k)) airLevel = k;
    airKey = '';
    for (const [kk, b] of airBtns) b.classList.toggle('on', kk === airLevel);
    save();
    const AM = root.CinderAtlasMap; if (AM && AM.redrawOverlay) AM.redrawOverlay();
  }

  /* A field's lattice, read once from its own points: the planet's by latitude and longitude, the sheet's by its km. On
     the sheet the wind is turned into the sheet's own axes: the atlas's conic turns its meridians by n (lon - lon0) from
     the sheet's north (atlas.ts cone), so east there is (cos th, sin th) and north (-sin th, cos th). */
  function geom(G     )      {
    let q = airGeo.get(G);
    if (q) return q;
    if (G.region === 'vir') {
      let nx = 1; while (nx < G.n && G.y[nx] === G.y[0]) nx++;
      const S = A.sheet('vir'), su = new Float32Array(G.n), sv = new Float32Array(G.n);
      for (let i = 0; i < G.n; i++) { const th = S.cone.n * (G.lon[i] - S.proj.lon0) * RAD, c = Math.cos(th), sn = Math.sin(th); su[i] = G.u[i] * c - G.v[i] * sn; sv[i] = G.u[i] * sn + G.v[i] * c; }
      q = { sheet: true, nx, ny: G.n / nx, a0: G.x[0], b0: G.y[0], da: G.x[1] - G.x[0], db: G.y[nx] - G.y[0], U: su, V: sv };
    } else {
      let nx = 1; while (nx < G.n && G.lat[nx] === G.lat[0]) nx++;
      q = { sheet: false, nx, ny: G.n / nx, a0: G.lon[0], b0: G.lat[0], da: G.lon[1] - G.lon[0], db: G.lat[nx] - G.lat[0], U: G.u, V: G.v };
    }
    airGeo.set(G, q);
    return q;
  }
  /* the wind at (a, b) (longitude and latitude on the planet, wrapping at the date line; km on the sheet), bilinear */
  function sample(q     , a        , b        , o          )       {
    const nx = q.nx, fy = (b - q.b0) / q.db, r = Math.max(0, Math.min(q.ny - 2, Math.floor(fy))), s2 = Math.max(0, Math.min(1, fy - r));
    let c        , w        , c1        ;
    if (q.sheet) { const fx = (a - q.a0) / q.da; c = Math.max(0, Math.min(nx - 2, Math.floor(fx))); w = Math.max(0, Math.min(1, fx - c)); c1 = c + 1; }
    else { const fx = ((((a - q.a0) % 360) + 360) % 360) / q.da; c = Math.floor(fx); w = fx - c; c %= nx; c1 = (c + 1) % nx; }
    const i0 = r * nx, i1 = i0 + nx, U = q.U, V = q.V;
    o[0] = (U[i0 + c] * (1 - w) + U[i0 + c1] * w) * (1 - s2) + (U[i1 + c] * (1 - w) + U[i1 + c1] * w) * s2;
    o[1] = (V[i0 + c] * (1 - w) + V[i0 + c1] * w) * (1 - s2) + (V[i1 + c] * (1 - w) + V[i1 + c1] * w) * s2;
  }

  /* the streamlines, gathered by colour so each speed's are one path; a white edge under all of them, so they read on the
     relief and the sea alike */
  function airStreams(g     , api     , G     , st     )       {
    const q = geom(G), world = !q.sheet, uref = AIR_UREF[airLevel] || 10, o = [0, 0], seeds             = [];
    const paths                 = AIR_STOPS.map(() => []), calm             = [];
    let pxM        ;
    if (world) {
      /* the lattice: degrees halved until a step is under 1.5 lattice spacings on the screen (at the equator) */
      const pxDeg = Math.abs(api.wPx(1, 0)[0] - api.wPx(0, 0)[0]);
      let step = 10; while (step > 0.3 && step / 2 * pxDeg >= AIR_PX * 0.75) step /= 2;
      pxM = pxDeg / 111195;
      let lo0 = -180, lo1 = 180, la0 = -75, la1 = 75;
      if (step < 5 && api.toLL) {
        /* zoomed in, only the lattice on the screen, found from 49 of its points (all of it if any is off the planet) */
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9, off = false;
        for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const ll = api.toLL(api.w * i / 6, api.h * j / 6); if (!ll) { off = true; continue; } a = Math.min(a, ll[0]); b = Math.max(b, ll[0]); c = Math.min(c, ll[1]); d = Math.max(d, ll[1]); }
        if (!off) { if (b - a < 180) { lo0 = a - step; lo1 = b + step; } la0 = Math.max(-75, c - step); la1 = Math.min(75, d + step); }
      }
      for (let la = Math.ceil(la0 / step) * step; la <= la1; la += step) {
        let px0 = -1e9, py0 = 0;
        for (let lo = Math.floor(lo0 / step) * step; lo < lo1; lo += step) {
          const p = api.wPx(lo, la);
          if (p[0] < -20 || p[1] < -20 || p[0] > api.w + 20 || p[1] > api.h + 20) continue;
          /* (towards the poles the planet narrows: a seed too near the last in its row is left out) */
          if (Math.hypot(p[0] - px0, p[1] - py0) < AIR_PX * 0.6) continue;
          px0 = p[0]; py0 = p[1]; seeds.push([lo, la]);
        }
      }
    } else {
      const s = api.view.s, Gs = A.sheet('vir').grid;
      let step = 160; while (step > 2 && step / 2 * s >= AIR_PX * 0.75) step /= 2;
      pxM = s / 1000;
      let x0 = Gs.x0, x1 = Gs.x1, y0 = Gs.y0, y1 = Gs.y1;
      if (api.toKm) { const k0 = api.toKm(0, api.h), k1 = api.toKm(api.w, 0); x0 = Math.max(x0, k0[0] - step); x1 = Math.min(x1, k1[0] + step); y0 = Math.max(y0, k0[1] - step); y1 = Math.min(y1, k1[1] + step); }
      for (let y = Gs.y0 + step / 2 + Math.max(0, Math.floor((y0 - Gs.y0) / step)) * step; y < y1; y += step)
        for (let x = Gs.x0 + step / 2 + Math.max(0, Math.floor((x0 - Gs.x0) / step)) * step; x < x1; x += step) seeds.push([x, y]);
    }
    const P = world ? (a        , b        )           => api.wPx(a, b) : (a        , b        )           => api.toPx(a, b);
    const dt = AIR_PX / (uref * pxM), N = 5;
    for (const [a0, b0] of seeds) {
      sample(q, a0, b0, o);
      const ms = Math.hypot(o[0], o[1]);
      if (ms < 0.4) { calm.push(P(a0, b0)); continue; }
      /* (as long as the speed makes it, from a third of a step, so a light air's way still reads, to a step and a half; its
         colour says the speed) */
      const dts = dt * Math.max(0.35 * uref / ms, Math.min(1, 1.5 * uref / ms)) / N, pts = [P(a0, b0)];
      let a = a0, b = b0;
      for (let i = 0; i < N; i++) {
        if (i) sample(q, a, b, o);
        if (world) { b += o[1] * dts / 111195; a += o[0] * dts / (111320 * Math.max(0.05, Math.cos(b * RAD))); if (b > 84 || b < -84) break; }
        else { a += o[0] * dts / 1000; b += o[1] * dts / 1000; }
        pts.push(P(a, b));
      }
      if (pts.length > 1) { paths[airCol(ms)].push(pts); st.streams++; }
    }
    const trace = (pts            )       => {
      g.moveTo(pts[0][0], pts[0][1]);
      let len = 0;
      for (let i = 1; i < pts.length; i++) { g.lineTo(pts[i][0], pts[i][1]); len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); }
      /* the arrowhead, where the wind goes */
      const p = pts[pts.length - 1], l = pts[pts.length - 2], an = Math.atan2(p[1] - l[1], p[0] - l[0]), hl = Math.min(4.5, len * 0.5);
      if (hl < 1) return;
      for (const k of [-0.5, 0.5]) { g.moveTo(p[0], p[1]); g.lineTo(p[0] - Math.cos(an + k) * hl, p[1] - Math.sin(an + k) * hl); }
    };
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); for (const ps of paths) for (const pts of ps) trace(pts);
    g.strokeStyle = 'rgba(255,255,255,.72)'; g.lineWidth = 3.2; g.stroke();
    paths.forEach((ps, k) => { if (!ps.length) return; g.beginPath(); for (const pts of ps) trace(pts); g.strokeStyle = AIR_STOPS[k][1]; g.lineWidth = 1.6; g.stroke(); });
    if (calm.length) {
      /* a calm is a ring, as the meteorologists' station model draws it */
      g.beginPath(); for (const p of calm) { g.moveTo(p[0] + 2.4, p[1]); g.arc(p[0], p[1], 2.4, 0, Math.PI * 2); }
      g.strokeStyle = AIR_STOPS[0][1]; g.lineWidth = 1.2; g.stroke(); st.streams += calm.length;
    }
  }

  /* A hemisphere's jet cores (one to a meridian, every 5 degrees) as lines: a core joins the next meridian's when it is
     within 6 degrees of latitude of it (where the subtropical and the polar-front jet both blow, the strongest of the two
     is the core, so a line breaks where it jumps between them); the last line runs on round the planet into the first. */
  function jetLines(list       )          {
    const out          = []; let cur        = [];
    for (const c of list) { const p = cur[cur.length - 1]; if (p && (c.lon - p.lon !== 5 || Math.abs(c.lat - p.lat) > 6)) { out.push(cur); cur = []; } cur.push(c); }
    if (cur.length) out.push(cur);
    if (out.length) {
      const f = out[0], l = out[out.length - 1], e = l[l.length - 1];
      if (f[0].lon === -180 && e.lon === 175 && Math.abs(f[0].lat - e.lat) <= 6) {
        const rest = f.map((c     ) => ({ ...c, lon: c.lon + 360 }));
        if (out.length > 1) { out.pop(); out[0] = l.concat(rest); } else out[0] = l.concat([rest[0]]);
      }
    }
    return out;
  }
  function airJets(g     , api     , J     , st     )       {
    const world = api.mode === 'world', aloft = airLevel === '500' || airLevel === '250';
    const P = world ? (lo        , la        )           => api.wPx(lo, la) : (lo        , la        )           => api.fromLL ? api.fromLL(lo, la) : [NaN, NaN];
    const on = (p          )          => p[0] > 0 && p[1] > 0 && p[0] < api.w && p[1] < api.h;
    for (const list of [J.north, J.south]) for (const line of jetLines(list)) {
      /* (cut at the date line, where the planet's map is cut) */
      const pieces          = [[]];
      for (const c of line) {
        if (c.lon < 180) { pieces[pieces.length - 1].push(c); continue; }
        if (c.lon === 180) { pieces[pieces.length - 1].push({ ...c, lon: 180 }); pieces.push([]); }
        pieces[pieces.length - 1].push({ ...c, lon: c.lon - 360 });
      }
      let best      = null;
      for (const pc of pieces) {
        const pts = pc.map((c     ) => P(c.lon, c.lat));
        for (let i = 0; i < pc.length; i++) { if (on(pts[i])) { st.jets++; if (!best || pc[i].ms > best.c.ms) best = { c: pc[i], p: pts[i] }; } }
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i], ms = (pc[i - 1].ms + pc[i].ms) / 2;
          if (!isFinite(a[0]) || !isFinite(b[0])) continue;
          const lw = aloft ? Math.min(6.5, 1.6 + (ms - 25) / 9) : 1.3;
          if (aloft) { g.strokeStyle = 'rgba(251,249,242,.6)'; g.lineWidth = lw + 2.5; g.setLineDash([]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
          g.strokeStyle = aloft ? 'rgba(110,18,38,.82)' : 'rgba(110,18,38,.42)'; g.lineWidth = lw; g.setLineDash(aloft ? [] : [6, 5]);
          g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        }
        g.setLineDash([]);
        /* chevrons along it every 15 degrees, pointing the way the core's wind blows */
        if (aloft) for (let i = 1; i < pc.length - 1; i += 3) {
          const p = pts[i], d0 = pts[i - 1], d1 = pts[i + 1]; if (!on(p)) continue;
          let dx = d1[0] - d0[0], dy = d1[1] - d0[1]; const L = Math.hypot(dx, dy); if (L < 1) continue;
          dx /= L; dy /= L; if (pc[i].u < 0) { dx = -dx; dy = -dy; }
          g.strokeStyle = '#fbf9f2'; g.lineWidth = 1.6; g.beginPath();
          g.moveTo(p[0] - dx * 4 + dy * 4, p[1] - dy * 4 - dx * 4); g.lineTo(p[0] + dx * 2, p[1] + dy * 2); g.lineTo(p[0] - dx * 4 - dy * 4, p[1] - dy * 4 + dx * 4); g.stroke();
        }
      }
      /* its name at its strongest core on the screen: subtropical equatorward of 38 degrees, polar-front poleward (as the
         sky names them) */
      if (best) {
        const c = best.c, text = (Math.abs(c.lat) < 38 ? 'subtropical jet' : 'polar-front jet') + ' ' + Math.round(c.ms) + ' m/s, ' + (c.h / 1000).toFixed(1) + ' km' + (aloft ? '' : ' (aloft)');
        g.font = 'italic bold 11px ' + SERIF; const tw = g.measureText(text).width;
        for (const oy of [-14, 14]) {
          const b = [best.p[0] - tw / 2 - 3, best.p[1] + oy - 8, best.p[0] + tw / 2 + 3, best.p[1] + oy + 8];
          if (b[0] < 4 || b[2] > api.w - 4 || b[1] < 4 || b[3] > api.h - 70 || st.boxes.some((o          ) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
          st.boxes.push(b); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3.5; g.strokeStyle = 'rgba(251,249,242,.88)'; g.fillStyle = aloft ? '#6e1226' : 'rgba(110,18,38,.75)';
          g.strokeText(text, best.p[0], best.p[1] + oy); g.fillText(text, best.p[0], best.p[1] + oy); st.labels.push(text); break;
        }
      }
    }
  }

  /* The named winds where they blow (10 m): each name at up to a few of its points, the rarer names first so a local wind
     is named before the westerlies take the room, each label kept clear of the others and of its own name's last; the
     points taken in a fixed scattered order, so a broad belt's labels do not crowd its first row. The jets are named
     along their cores. */
  const scatter = (p     )         => { const h = Math.imul(Math.round(p.lat * 100) ^ 0x2545f491, 0x85ebca6b) ^ Math.imul(Math.round(p.lon * 100) + 7919, 0xc2b2ae35); return (h ^ (h >>> 15)) >>> 0; };
  function airNames(g     , api     , N     , st     )       {
    const world = N.region !== 'vir', byName = new Map               ();
    for (const p of N.pts) for (const nm of p.names) { if (/jet stream/.test(nm.name)) continue; let a = byName.get(nm.name); if (!a) byName.set(nm.name, a = []); a.push({ p, nm }); }
    /* (the whole planet on the screen has room for a name twice; closer in, more of them) */
    const k = world && api.world ? api.world.k : 1000, maxPer = world ? (k < 300 ? 2 : k < 700 ? 3 : 5) : 4, minSame = Math.max(world ? 220 : 180, 0.28 * api.w);
    const order = [...byName.entries()].sort((a, b) => a[1].length - b[1].length);
    for (const [name, cs] of order) {
      cs.sort((a     , b     ) => scatter(a.p) - scatter(b.p));
      const placed             = [];
      for (const c of cs) {
        if (placed.length >= maxPer) break;
        const [x, y] = world ? api.wPx(c.p.lon, c.p.lat) : api.toPx(c.p.x, c.p.y);
        if (!(x > 40 && y > 24 && x < api.w - 40 && y < api.h - 70)) continue;
        if (placed.some((q) => Math.hypot(q[0] - x, q[1] - y) < minSame)) continue;
        const strong = /gale|storm/.test(name), prop = !!c.nm.proposal, text = name + (prop ? ' †' : '');
        g.font = (strong ? 'bold italic ' : 'italic ') + '11px ' + SERIF;
        const tw = g.measureText(text).width, b = [x - tw / 2 - 3, y - 9, x + tw / 2 + 3, y + 9];
        if (st.boxes.some((o          ) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
        st.boxes.push(b); placed.push([x, y]);
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3.5; g.strokeStyle = 'rgba(251,249,242,.88)';
        g.fillStyle = strong ? '#8b1a1a' : prop ? '#5b2a6e' : '#1f3f57';
        g.strokeText(text, x, y); g.fillText(text, x, y);
        st.labels.push(text);
      }
    }
  }

  /* the key: the level and the hour, the colours of speed, and what else is drawn */
  function airLegend(g     , api     , G     )       {
    const K = SKY(), L = K.levels.find((q     ) => q.key === airLevel) || K.levels[0], hr = airHour(), ready = G && G.hour === hr && airJ && airJ.hour === hr;
    const w0 = 318, h0 = 50, x0 = 10, y0 = api.h - (api.mode === 'world' ? 10 : 46) - h0;
    g.fillStyle = 'rgba(251,249,242,.93)'; g.fillRect(x0, y0, w0, h0); g.strokeStyle = '#b9b2a0'; g.lineWidth = 1; g.strokeRect(x0 + 0.5, y0 + 0.5, w0 - 1, h0 - 1);
    const hh = String(AT.date(hr * 3600, 2).hh).padStart(2, '0') + ':00';
    g.font = 'bold 11px ' + SERIF; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#2a2723';
    g.fillText('The air · ' + (L.p ? L.name + ', about ' + (L.h / 1000).toFixed(1) + ' km up' : 'the wind 10 m above the ground') + ' · ' + (ready ? 'at ' + hh : 'working out ' + hh + '…'), x0 + 8, y0 + 11);
    const bx = x0 + 8, bw = w0 - 40, by = y0 + 20, n = AIR_STOPS.length;
    AIR_STOPS.forEach(([, c], k) => { g.fillStyle = c; g.fillRect(bx + bw * k / n, by, bw / n + 0.5, 7); });
    g.font = '9px ' + SERIF; g.fillStyle = '#4d463c'; g.textAlign = 'left';
    AIR_STOPS.forEach(([v], k) => g.fillText(String(v), bx + bw * k / n + 1, by + 14));
    g.fillText('m/s', bx + bw + 4, by + 4);
    g.font = 'italic 9.5px ' + SERIF; g.fillStyle = '#4d463c';
    g.fillText((api.mode === 'world' ? 'the large-scale sky, every 5°' : 'the Vir sheet every 20 km, with its local winds') + ' · red: the jet cores' + (airLevel === '10m' ? ' · † a proposed name' : ''), x0 + 8, y0 + 43);
  }
  /* the point whose sounding is open */
  function airMark(g     , api     )       {
    if (!airSel) return;
    const p = api.mode === 'world' ? api.wPx(airSel.lon, airSel.lat) : api.fromLL ? api.fromLL(airSel.lon, airSel.lat) : null;
    if (!p || !isFinite(p[0])) return;
    g.strokeStyle = 'rgba(251,249,242,.9)'; g.lineWidth = 4; g.beginPath(); g.arc(p[0], p[1], 7, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#1f3f57'; g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1], 7, 0, Math.PI * 2);
    g.moveTo(p[0], p[1] - 12); g.lineTo(p[0], p[1] - 3); g.moveTo(p[0], p[1] + 3); g.lineTo(p[0], p[1] + 12); g.stroke();
  }

  /* The layer, drawn onto a canvas of its own and kept there: the map's overlay is drawn every frame of the world's clock,
     the air only when the view, the level or its fields move. */
  function drawAir(g     , api     )       {
    if (!air || !SKY()) return;
    const reg = api.mode === 'world' ? 'world' : api.sheet === 'vir' ? 'vir' : null; if (!reg) return;
    const G = airF[reg + '|' + airLevel] || null, J = airJ, N = airLevel === '10m' ? airN[reg] || null : null;
    const dpr = Math.min(2, root.devicePixelRatio || 1), wv = api.world || {}, v = api.view || {};
    const key = [api.mode, reg, airLevel, api.w, api.h, dpr, api.mode === 'world' ? wv.X + ',' + wv.Y + ',' + wv.k : v.cx + ',' + v.cy + ',' + v.s,
      G ? G.hour : '-', J ? J.hour : '-', N ? N.hour : '-', airHour()].join('|');
    if (!airCv) airCv = document.createElement('canvas');
    const cg = g.drawImage && airCv.getContext ? airCv.getContext('2d') : null;
    if (cg && key === airKey) { g.drawImage(airCv, 0, 0, api.w, api.h); if (airStats) airStats.kept++; airMark(g, api); return; }
    const t0 = performance.now();
    let d      = g;
    if (cg) {
      const W2 = Math.round(api.w * dpr), H2 = Math.round(api.h * dpr);
      if (airCv.width !== W2 || airCv.height !== H2) { airCv.width = W2; airCv.height = H2; }
      cg.setTransform(dpr, 0, 0, dpr, 0, 0); cg.clearRect(0, 0, api.w, api.h); d = cg;
    }
    const st      = { region: reg, level: airLevel, hour: G ? G.hour : null, streams: 0, jets: 0, labels: [], boxes: [], ms: 0, kept: 0 };
    d.save();
    /* (on the sheet, cut at its edge: its field is the sheet's) */
    if (reg === 'vir') { const Gs = A.sheet('vir').grid, [ax, ay] = api.toPx(Gs.x0, Gs.y1), [bx, by] = api.toPx(Gs.x1, Gs.y0); d.beginPath(); d.rect(ax, ay, bx - ax, by - ay); d.clip(); }
    if (G) airStreams(d, api, G, st);
    if (J) airJets(d, api, J, st);
    if (N) airNames(d, api, N, st);
    d.restore();
    airLegend(d, api, G);
    if (cg) { g.drawImage(airCv, 0, 0, api.w, api.h); airKey = key; }
    st.ms = performance.now() - t0; delete st.boxes; airStats = st;
    airMark(g, api);
  }

  /* ---- a sounding (7.38): the sky's column where the map was clicked, at the world's minute ---------------------- */
  function selectAir(lat        , lon        )       {
    airSel = { lat, lon }; sel = null; shipSel = null; voySel = null; loadSel = null; radioSel = null; flSel = null; palSel = null; follow = false; showCard();
    const AM = root.CinderAtlasMap; if (AM && AM.redrawOverlay) AM.redrawOverlay();
  }
  /* A click on empty map opens a sounding there, but a double-click on the map is its own (a zoom, or a sheet opened from
     the planet), and its first click is a click like any other: opened at once, a sounding then replaced a followed
     train's card and dropped FOLLOW, or covered the sheet just opened. So a click (n, its count, from the map) waits out
     300 ms before it opens one; the second click of a double-click cancels it, or, if the double-click was slower than
     that, puts the card back as it was. A click with no count (a program's) opens at once. */
  let airPend      = null;
  function airClick(px        , py        , api     , n         )          {
    if (!air || !SKY() || !api.toLL) return false;
    return pendClick(px, py, api, n, selectAir);
  }
  /* (7.41: the air's way with a click on a place, shared with the radio's path, which opens a card the same way) */
  function pendClick(px        , py        , api     , n                    , open                                    )          {
    if (n !== undefined && n >= 2) {
      const p = airPend; airPend = null;
      if (p) {
        clearTimeout(p.timer);
        if (p.done && performance.now() - p.at < 900) {
          ({ sel, shipSel, voySel, loadSel, airSel, radioSel, follow } = p.prev); showCard();
          const AM = root.CinderAtlasMap; if (AM && AM.redrawOverlay) AM.redrawOverlay();
        }
      }
      return false;
    }
    const ll = api.toLL(px, py); if (!ll || !isFinite(ll[1]) || Math.abs(ll[1]) > 89.5) return false;
    const lat = ll[1], lon = ((ll[0] + 540) % 360) - 180;
    if (n === undefined) { open(lat, lon); return true; }
    if (airPend) clearTimeout(airPend.timer);
    const p      = { at: performance.now(), prev: { sel, shipSel, voySel, loadSel, airSel, radioSel, follow }, done: false, timer: 0 };
    p.timer = setTimeout(() => { if (airPend === p) { p.done = true; open(lat, lon); } }, 300);
    airPend = p;
    return true;
  }
  const soundKey = ()         => airSel ? airSel.lat + '|' + airSel.lon + '|' + Math.floor(t / 60) : '';
  const dms = (v        , pos        , neg        )         => { const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60); return d + '°' + String(m).padStart(2, '0') + '′' + (v >= 0 ? pos : neg); };
  /* the bearing a wind comes from (degrees), from its east and north parts */
  const fromDeg = (u        , v        )         => (Math.atan2(-u, -v) / RAD + 360) % 360;
  function renderSounding(head             , body             )       {
    const K = SKY(), tc = Math.floor(t / 60) * 60, key = soundKey();
    if (airSel.key !== key) { airSel.col = K.column(airSel.lat, airSel.lon, tc); airSel.key = key; }
    airSel.shown = key;
    const C = airSel.col;
    head.append(el('div', 'wc-no', 'Sounding'), el('div', 'wc-side', dms(C.lat, 'N', 'S') + ' ' + dms(C.lon, 'E', 'W') + ' · ' + fmtT(tc).slice(0, -3) + ' · ' + (C.water ? 'over the water' : 'the ground ' + fmtN(C.ground) + ' m up')));
    body.innerHTML = '';
    /* (the body's width less its padding, the drawing's border and room for its scroll bar) */
    const wpx = Math.max(260, Math.min(360, (body.clientWidth || 398) - 42)), hpx = 268, cv = el('canvas');
    cv.style.width = wpx + 'px'; cv.style.height = hpx + 'px'; body.append(cv);
    drawSounding(cv, C, wpx, hpx);
    body.append(el('p', 'wc-small', 'Temperature (red; the standard atmosphere dotted), wind (blue, its arrows the way it blows) and turbulence against height, on a square-root scale; the boundary layer shaded, the tropopause dashed.'));
    /* the named winds, a proposed name said to be one */
    body.append(el('h4', '', 'Blowing here'));
    if (!C.named.length) body.append(el('p', 'wc-why', 'No wind here has a name of its own at this hour.'));
    for (const n of C.named) {
      const p = el('p', 'wc-why');
      p.append(el('b', '', n.name + (n.proposal ? ' †' : '')), el('span', '', ': ' + (n.proposal ? n.note.replace(/^PROPOSAL: /, '') + ' (a name proposed for this world)' : n.note) + '.'));
      body.append(p);
    }
    body.append(el('h4', '', 'Why it blows as it does'));
    for (const w of C.why) body.append(el('p', 'wc-why', cap(w) + '.'));
    /* the roughest air, and what makes it */
    let worst      = null;
    for (const q of C.levels) if (q.h <= 20000 && (!worst || q.edr > worst.edr)) worst = q;
    if (worst) {
      const ctx = C.ctx, cat = EDR_CAT[edrCat(worst.edr)][1];
      /* (Rough air aloft: the sky says which cause made the roughest air: the cumulus, a wave breaking aloft, or the air's own) */
      const KN                         = { cu: 'cumulus', tcu: 'towering cumulus', cb: 'cumulonimbus' }, cv = C.clouds && C.clouds.conv;
      const cause = worst.why === 'cells' ? 'in and near the ' + (cv ? KN[cv.kind] || 'cumulus' : 'cumulus') + ', its own convection'
        : worst.why === 'wave' ? 'where the mountain wave breaks aloft, grown in the thinner air until it turns its own air over'
        : worst.agl < C.zi ? (ctx.wstar > 0.5 ? 'in the boundary layer, stirred by the sun\'s heating of the ground' : 'in the boundary layer, the wind\'s friction over the ground')
        : ctx.wave && worst.h < ctx.wave.crest + 500 ? 'under the mountain waves, in their rotors' : 'in a layer of shear in the wind aloft (Richardson number ' + (isFinite(worst.ri) ? worst.ri.toFixed(1) : 'large') + ', with the shear the large-scale wind does not resolve)';
      body.append(el('h4', '', 'Turbulence'), el('p', 'wc-why', 'The roughest air is ' + fmtN(worst.agl) + ' m above the ground, EDR ' + worst.edr.toFixed(2) + ' (' + cat + ' for a medium-sized aircraft), ' + cause + '.'));
    }
    /* the readings at the map's levels */
    body.append(el('h4', '', 'At the map\'s levels'));
    const tb = el('table'), a      = { T: 0, p: 0, rho: 0, u: 0, v: 0, w: 0, edr: 0, agl: 0, ri: 0 };
    for (const L of K.levels) {
      const hp = L.p ? K.heightOfP(C.lat, C.lon, tc, L.p) : C.ground + 10, r = el('tr');
      /* (a pressure level below the ground: a high place stands in thinner air than 850 hPa) */
      if (hp < C.ground) { r.append(el('td', 't', L.name), el('td', 't', fmtN(hp) + ' m'), el('td', '', 'under the ground here')); tb.append(r); continue; }
      const h = Math.max(C.ground + 10, hp);
      K.read(C.ctx, h, a);
      const m = Math.hypot(a.u, a.v);
      r.append(el('td', 't', L.name), el('td', 't', fmtN(h) + ' m'), el('td', 't', (a.T - 273.15).toFixed(0) + ' °C'),
        el('td', '', m < 0.5 ? 'calm' : Math.round(m) + ' m/s from the ' + compass(fromDeg(a.u, a.v))), el('td', 't', 'EDR ' + a.edr.toFixed(2)));
      tb.append(r);
    }
    body.append(tb, el('p', 'wc-small', 'EDR, the eddy dissipation rate (m^(2/3)/s): light from 0.15, moderate from 0.22, severe from 0.34 for a medium-sized aircraft (estimated, after Sharman and Pearson 2017). Heights are above the sea.'));
  }
  /* the sounding drawn small: three panels on one height scale, square-root in height so the boundary layer and the jet
     both have room */
  function drawSounding(cv     , C     , wpx        , hpx        )       {
    const g = cv.getContext ? cv.getContext('2d') : null; if (!g) return;
    const dpr = Math.min(2, root.devicePixelRatio || 1); cv.width = Math.round(wpx * dpr); cv.height = Math.round(hpx * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const HMAX = 20000, top = 16, bot = hpx - 16, L0 = 36, R0 = wpx - 4;
    const yOf = (h        )         => bot - (bot - top) * Math.sqrt(Math.max(0, Math.min(HMAX, h)) / HMAX);
    const wAll = R0 - L0 - 20, pT = [L0, L0 + Math.round(wAll * 0.4)], pW = [pT[1] + 10, pT[1] + 10 + Math.round(wAll * 0.38)], pE = [pW[1] + 10, R0];
    const lv = C.levels.filter((q     ) => q.h <= HMAX + 1);
    g.fillStyle = '#fbf9f2'; g.fillRect(0, 0, wpx, hpx);
    /* the boundary layer across the panels, and the ground under a high place */
    const yBL = yOf(C.ground + C.zi), yG = yOf(C.ground);
    g.fillStyle = 'rgba(214,170,90,.2)'; g.fillRect(L0, yBL, R0 - L0, yG - yBL);
    if (C.ground > 1) { g.fillStyle = '#d9cdb0'; g.fillRect(L0, yG, R0 - L0, bot - yG); }
    g.font = '9px ' + SERIF; g.textAlign = 'right'; g.textBaseline = 'middle';
    for (const hk of [0.5, 1, 2, 3, 5, 8, 12, 16, 20]) { const y = yOf(hk * 1000); g.strokeStyle = 'rgba(60,70,80,.13)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L0, y); g.lineTo(R0, y); g.stroke(); g.fillStyle = '#6b6458'; g.fillText(hk + ' km', L0 - 3, y); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = 'italic 10px ' + SERIF;
    for (const [p, ttl] of [[pT, 'temperature, °C'], [pW, 'wind, m/s'], [pE, 'turbulence']]                        ) { g.strokeStyle = 'rgba(60,70,80,.35)'; g.lineWidth = 1; g.strokeRect(p[0] + 0.5, top + 0.5, p[1] - p[0] - 1, bot - top - 1); g.fillStyle = '#4d463c'; g.fillText(ttl, (p[0] + p[1]) / 2, top - 4); }
    /* the tropopause */
    const yTp = yOf(C.tp);
    g.strokeStyle = '#6e5a43'; g.lineWidth = 1.2; g.setLineDash([5, 3]); g.beginPath(); g.moveTo(L0, yTp); g.lineTo(R0, yTp); g.stroke(); g.setLineDash([]);
    g.font = 'italic 9px ' + SERIF; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#6e5a43';
    g.fillText('tropopause ' + (C.tp / 1000).toFixed(1) + ' km, ' + Math.round(C.Ttp - 273.15) + ' °C', pT[0] + 3, yTp - 3);
    g.fillStyle = '#8a6a2f'; g.fillText('boundary layer ' + fmtN(C.zi) + ' m', pT[0] + 3, yG - yBL > 12 ? yBL + 10 : yBL - 3);
    /* temperature, -80 to 40 C, with the standard atmosphere (USSA 1976) dotted beside it: the sky's columns are that one
       moved by the place, the season and the day */
    const xT = (c        )         => pT[0] + (pT[1] - pT[0]) * (c + 80) / 120;
    g.font = '9px ' + SERIF; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#6b6458';
    for (const c of [-60, -30, 0, 30]) { const x = xT(c); g.strokeStyle = 'rgba(60,70,80,.12)'; g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); g.fillText(String(c), x, bot + 3); }
    g.strokeStyle = 'rgba(70,70,70,.5)'; g.lineWidth = 1; g.setLineDash([2, 3]); g.beginPath();
    for (let h = 0; h <= HMAX; h += 500) { const x = xT(h < 11000 ? 15 - 6.5 * h / 1000 : -56.5), y = yOf(h); if (h) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#b3261e'; g.lineWidth = 1.8; g.beginPath(); lv.forEach((q     , i        ) => { const x = xT(q.T - 273.15), y = yOf(q.h); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
    /* the wind's speed, its arrows (where it blows to, north up) and the jet */
    /* (the jet is the sky's own (column's jet, its one rule: up to 1.5 km above the tropopause), so the drawing, the
       reasons below and the globe's cores say one thing; searched here to 16 km it took the stratosphere's wind at the
       window's top for a jet) */
    let wMax = 20;
    for (const q of lv) wMax = Math.max(wMax, Math.ceil(Math.hypot(q.u, q.v) / 10) * 10);
    const jet      = C.jet ? { m: C.jet.ms, h: C.jet.h } : null;
    const xW = (m        )         => pW[0] + (pW[1] - pW[0] - 16) * m / wMax;
    g.fillStyle = '#6b6458';
    for (const m of [0, wMax / 2, wMax]) { const x = xW(m); g.strokeStyle = 'rgba(60,70,80,.12)'; g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); g.fillText(String(m), x, bot + 3); }
    g.strokeStyle = '#2f6fa8'; g.lineWidth = 1.8; g.beginPath(); lv.forEach((q     , i        ) => { const x = xW(Math.hypot(q.u, q.v)), y = yOf(q.h); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.stroke();
    let lastY = 1e9; const ax = pW[1] - 8;
    g.strokeStyle = '#1f3f57'; g.lineWidth = 1.2;
    for (const q of lv) {
      const y = yOf(q.h); if (lastY - y < 11) continue; lastY = y;
      const m = Math.hypot(q.u, q.v);
      g.beginPath();
      if (m < 0.5) g.arc(ax, y, 2.2, 0, Math.PI * 2);
      else { const dx = q.u / m, dy = -q.v / m; g.moveTo(ax - dx * 5, y - dy * 5); g.lineTo(ax + dx * 5, y + dy * 5); g.moveTo(ax + dx * 5, y + dy * 5); g.lineTo(ax + dx * 1.5 - dy * 3, y + dy * 1.5 + dx * 3); g.moveTo(ax + dx * 5, y + dy * 5); g.lineTo(ax + dx * 1.5 + dy * 3, y + dy * 1.5 - dx * 3); }
      g.stroke();
    }
    if (jet && jet.m > 25) {
      const x = xW(jet.m), y = yOf(jet.h);
      g.fillStyle = '#6e1226'; g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill();
      g.font = 'italic bold 9px ' + SERIF; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText('jet ' + Math.round(jet.m), x - 5, y - 7);
    }
    /* turbulence, EDR from 0 to 0.5, coloured by what it is to an aircraft */
    const xE = (e        )         => pE[0] + (pE[1] - pE[0]) * Math.min(1, e / 0.5);
    for (const [e0] of EDR_CAT.slice(1)) { const x = xE(e0); g.strokeStyle = 'rgba(60,70,80,.18)'; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); }
    g.setLineDash([]);
    g.font = '9px ' + SERIF; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#6b6458'; g.fillText('0', pE[0] + 3, bot + 3); g.fillText('0.5', pE[1] - 7, bot + 3);
    for (const q of lv) { const y = yOf(q.h); g.strokeStyle = EDR_CAT[edrCat(q.edr)][2]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(pE[0] + 1, y); g.lineTo(Math.max(pE[0] + 2, xE(q.edr)), y); g.stroke(); }
  }

  /* ---- the radio (The sky wave 7.41) --------------------------------------------------------------------------------- */
  /* Who a coast station hears (coast-radio.ts field: from each place a ship's report, through radio.ts's link): the field's
     margin over what SSB voice needs, read between its ring points for each quarter-pixel of the map and coloured by the
     voice procedure's readability, the night shaded from the sun's own place; on one frequency the ground wave's reach and
     the skip distance; the sky (coast-radio.ts skyMap: ionosphere.ts's D layer, oval and polar cap); the stations; a key. */
  const CRm = ()      => root.CinderCoastRadio;
  const KIND                         = { position: 'her six-hourly position', sailed: 'sailing', anchored: 'anchored', arrived: 'alongside' };
  const READ = ['', 'unreadable', 'readable now and then', 'readable with difficulty', 'readable', 'loud and clear'];
  const fmtMHz = (f        )         => (f >= 10 ? f.toFixed(2) : f.toFixed(3)).replace(/0+$/, '').replace(/\.$/, '');
  /* the readability's colours, by the margin over what SSB voice needs (dB): loud and clear (5, and 25 dB more in hand),
     readable (4), with difficulty (3), now and then (2); unreadable is left clear. One violet hue, darker for the better,
     so it reads against the atlas's greens and blues and leaves green to the aurora and orange to the D layer */
  const RAD_STOPS                               = [[35, [74, 30, 120, 175], '25 dB to spare'], [10, [112, 64, 160, 150], 'loud and clear'], [0, [154, 112, 196, 135], 'readable'], [-5, [196, 162, 222, 125], 'with difficulty'], [-10, [228, 208, 238, 110], 'now and then']];
  /* a margin's colour, run smoothly between the stops (the field is smooth; hard bands would draw its ring points' polygons
     as steps): out of nothing from 4 dB under the last stop, and the first stop's above it; into o, false if none */
  function radColour(m        , o          )          {
    const S = RAD_STOPS, n = S.length;
    if (!(m > S[n - 1][0] - 4)) return false;
    if (m >= S[0][0]) { const c = S[0][1]; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = c[3]; return true; }
    if (m < S[n - 1][0]) { const c = S[n - 1][1], f = (m - (S[n - 1][0] - 4)) / 4; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = c[3] * f; return true; }
    let k = n - 1; while (k > 0 && m >= S[k - 1][0]) k--;
    const a = S[k][1], b = S[k - 1][1], f = (m - S[k][0]) / (S[k - 1][0] - S[k][0]);
    for (let i = 0; i < 4; i++) o[i] = a[i] + (b[i] - a[i]) * f;
    return true;
  }
  /* the field being worked, the last one done (drawn while the next hour's is worked), the sky, the drawing kept */
  let radF      = null, radShown      = null, radSky      = null, radKey = '', radCv      = null, radImg      = null, radStats      = null;
  let radioBtn      = null, radioStSel      = null, radioFSel      = null;
  const radHour = ()         => Math.floor(t / 3600);
  /* the time the layer is worked at: the world's hour, or its ten minutes while a flare of M1 or more is in force (a
     fade-out comes and goes in minutes; the hour's field would miss it) */
  let radQ = -1, radQT = 0;
  function radTime()         {
    const m = Math.floor(t / 600);
    if (m !== radQ) { radQ = m; const sp = root.CinderIono ? root.CinderIono.space(m * 600) : null; radQT = sp && sp.flare && sp.flare.flux >= 1e-5 ? m * 600 : Math.floor(t / 3600) * 3600; }
    return radQT;
  }
  const hhmm = (x        )         => { const d = AT.date(x, 2); return String(d.hh).padStart(2, '0') + ':' + String(d.mm).padStart(2, '0'); };
  const fOf = ()         => radioF === 'auto' ? 'auto' : String(radioF);
  /* this hour's coverage and sky for the chosen station and frequency, worked within a budget (ms); true once in hand */
  function radioWork(budget        )          {
    const C = CRm(); if (!C || !C.stations()) return true;
    const tq = radTime(), fk = radioSt + '|' + fOf() + '|' + tq;
    /* (a field part worked for this station and frequency is finished before the newest time is begun: at a fast clock
       a field's ten minutes pass before it is done, and dropping it each time would leave a flare never shown; one
       chosen anew is begun at once) */
    const same = radF && !radF.done && radF.key !== fk && radF.key.startsWith(radioSt + '|' + fOf() + '|');
    if (!radF || (radF.key !== fk && !same)) radF = C.field(radioSt, radioF, tq);
    const sf = typeof radioF === 'number' ? radioF : 5;
    if (!radSky || radSky.t !== tq || radSky.f !== sf) { radSky = C.skyMap(tq, radioF); radKey = ''; }
    if (!radF.done) { C.work(radF, budget); if (radF.done) { radShown = radF; radKey = ''; } }
    else if (radShown !== radF) { radShown = radF; radKey = ''; }
    /* (in hand only once the newest time's is: an older field finished on the way is shown, and the next begun) */
    if (radF.done && radF.key !== fk) { radF = C.field(radioSt, radioF, tq); if (budget === Infinity) return radioWork(budget); }
    return radF.done && radF.key === fk;
  }
  function radioRedraw()       { radKey = ''; const AM = root.CinderAtlasMap; if (AM && AM.redrawOverlay) AM.redrawOverlay(); }
  function setRadio(on         )       {
    radio = on && !!CRm();
    if (radio && air) setAir(false);
    if (radioBtn) radioBtn.classList.toggle('on', radio);
    for (const s of [radioStSel, radioFSel]) if (s) s.style.display = radio ? '' : 'none';
    if (!radio && radioSel) { radioSel = null; showCard(); }
    save(); radioRedraw();
  }
  function setRadioSt(k        )       {
    const C = CRm(), S = C ? C.stations() : null; if (S && S.by[k]) radioSt = k;
    if (radioStSel) radioStSel.value = radioSt;
    if (radioSel) { radioSel.shown = null; renderCard(); }
    save(); radioRedraw();
  }
  function setRadioF(f     )       {
    const C = CRm(), n = typeof f === 'string' && f !== 'auto' ? parseFloat(f) : f;
    if (n === 'auto') radioF = 'auto';
    else if (typeof n === 'number' && C) { const p = C.plan().find((q        ) => Math.abs(q - n) < 1e-6); if (p != null) radioF = p; }
    if (radioFSel) radioFSel.value = String(radioF);
    save(); radioRedraw();
  }

  /* the field as a picture: each quarter-pixel's place, the field between its ring points there, its readability's colour,
     and the night's shade from the sun's zenith angle (cos z from the subsolar point; dusk over the first 6 degrees) */
  function radioField(d     , api     , F     , S     , st     )       {
    const C = CRm();
    for (let i = 0; i < F.n; i++) { st.cells++; if (F.margin[i] >= -5) st.read++; }
    if (!api.toLL || typeof document === 'undefined') return;
    const step = api.dragging ? 8 : 4, iw = Math.max(1, Math.ceil(api.w / step)), ih = Math.max(1, Math.ceil(api.h / step));
    if (!radImg) radImg = document.createElement('canvas');
    if (radImg.width !== iw || radImg.height !== ih) { radImg.width = iw; radImg.height = ih; }
    const c = radImg.getContext ? radImg.getContext('2d') : null;
    const im = c && c.createImageData ? c.createImageData(iw, ih) : null; if (!im || !im.data) return;
    const D = im.data, o = [0, 0], q = [0, 0, 0, 0], sd = S ? Math.sin(S.sub[0] * RAD) : 0, cd = S ? Math.cos(S.sub[0] * RAD) : 1, sl = S ? S.sub[1] : 0;
    for (let j = 0; j < ih; j++) for (let i = 0; i < iw; i++) {
      const ll = api.toLL((i + 0.5) * step, (j + 0.5) * step); if (!ll) continue;
      const lo = ll[0], la = ll[1], p = (j * iw + i) * 4;
      C.sample(F, la, lo, o);
      const has = o[0] === o[0] && radColour(o[0], q);
      const cz = S ? Math.sin(la * RAD) * sd + Math.cos(la * RAD) * cd * Math.cos((lo - sl) * RAD) : 1;
      const night = cz < 0 ? Math.min(1, -cz / 0.1045) : 0;
      /* (the night's shade under the field's colour, laid as one more coat) */
      const na = 36 * night, a = has ? q[3] : 0;
      let A2 = a + na * (1 - a / 255), r = 0, gg = 0, bb = 0;
      if (A2 > 0) { r = ((has ? q[0] : 0) * a + 28 * na * (1 - a / 255)) / A2; gg = ((has ? q[1] : 0) * a + 36 * na * (1 - a / 255)) / A2; bb = ((has ? q[2] : 0) * a + 66 * na * (1 - a / 255)) / A2; }
      /* the auroral oval (green) and polar cap absorption (red) over it, read between the sky's grid points, so their edges
         are as smooth as the field's */
      if (S) {
        const G = S.grid, gx = Math.max(0, Math.min(G.nx - 1.001, (lo - G.lo0) / G.dlo)), gy = Math.max(0, Math.min(G.ny - 1.001, (la - G.la0) / G.dla)), i0 = Math.floor(gx), j0 = Math.floor(gy), u = gx - i0, v = gy - j0, k0 = j0 * G.nx + i0;
        const bil = (X              )         => (X[k0] * (1 - u) + X[k0 + 1] * u) * (1 - v) + (X[k0 + G.nx] * (1 - u) + X[k0 + G.nx + 1] * u) * v;
        for (const [X, lo0, hi0, cr, cgc, cb, am] of [[G.oval, 0.3, 0.6, 30, 178, 110, 100], [G.pca, 0.5, 3, 176, 48, 40, 70]]                                                                    ) {
          const w = bil(X); if (!(w > lo0)) continue;
          const oa = am * Math.min(1, (w - lo0) / (hi0 - lo0)), An = oa + A2 * (1 - oa / 255);
          r = (cr * oa + r * A2 * (1 - oa / 255)) / An; gg = (cgc * oa + gg * A2 * (1 - oa / 255)) / An; bb = (cb * oa + bb * A2 * (1 - oa / 255)) / An; A2 = An;
        }
      }
      if (A2 <= 0) continue;
      D[p] = r; D[p + 1] = gg; D[p + 2] = bb; D[p + 3] = A2;
    }
    c.putImageData(im, 0, 0);
    /* (the atlas's relief eased back under a paper wash, as a thematic map does, so the field is what reads) */
    d.fillStyle = 'rgba(248,246,240,.42)'; d.fillRect(0, 0, api.w, api.h);
    d.imageSmoothingEnabled = true;
    d.drawImage(radImg, 0, 0, iw * step, ih * step);
    st.image = true;
  }
  /* a line of the globe as a path, broken where it jumps across the screen (the planet's map is cut at the date line) */
  function geoLine(d     , api     , pts            , P                                      )         {
    let pen = false, prev                  = null, n = 0;
    for (const q of pts) {
      if (!q) { pen = false; continue; }
      const p = P(q[0], q[1]);
      if (!isFinite(p[0]) || !isFinite(p[1])) { pen = false; continue; }
      if (prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) > api.w / 3) pen = false;
      if (pen) d.lineTo(p[0], p[1]); else d.moveTo(p[0], p[1]);
      pen = true; prev = p; n++;
    }
    return n;
  }
  /* on one bearing after another, the ground wave's reach (solid) and the skip distance (dashed): straight between the
     field's bearings, a quarter of the way at a time, broken where a bearing has none */
  function radioRings(d     , api     , F     , P                                      , st     )       {
    if (!F.reach) return;
    const C = CRm();
    const ring = (arr              , dash          , col        , lab        , low         )       => {
      const pts        = [];
      for (let b = 0; b < F.NB; b++) {
        const r0 = arr[b], r1 = arr[(b + 1) % F.NB];
        for (let s = 0; s < 4; s++) {
          const ok0 = r0 > 0 && isFinite(r0), ok1 = r1 > 0 && isFinite(r1);
          if (!ok0 || (s > 0 && !ok1)) { pts.push(null); continue; }
          const r = s === 0 ? r0 : r0 + (r1 - r0) * s / 4, q = C.dest(F.st.lat, F.st.lon, (b + s / 4) * 360 / F.NB, r);
          pts.push([q[1], q[0]]);
        }
      }
      if (pts[0]) pts.push(pts[0]);
      d.setLineDash(dash); d.lineJoin = 'round';
      d.beginPath(); geoLine(d, api, pts, P); d.strokeStyle = 'rgba(251,249,242,.85)'; d.lineWidth = 3.4; d.stroke();
      d.beginPath(); const n = geoLine(d, api, pts, P); d.strokeStyle = col; d.lineWidth = 1.6; d.stroke();
      d.setLineDash([]);
      /* its name once, at its lowest point on the screen (or its highest), if the ring is large enough to carry it: the
         ground wave's to the south of the sea, where the ships' names are not, the skip distance's across from it */
      let best                  = null, bd = Infinity, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const q of pts) {
        if (!q) continue; const p = P(q[0], q[1]); if (!isFinite(p[0])) continue;
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
        if (!(p[0] > 60 && p[1] > 30 && p[0] < api.w - 60 && p[1] < api.h - 110)) continue; const dd = low ? -p[1] : p[1]; if (dd < bd) { bd = dd; best = p; }
      }
      if (best && n > 1 && Math.max(x1 - x0, y1 - y0) > 90) radLabel(d, best[0], best[1] + (low ? 10 : -10), lab, col, st);
    };
    let nr = 0, ns = 0; for (let b = 0; b < F.NB; b++) { if (F.reach[b] > 0) nr++; if (F.skip[b] > 0 && isFinite(F.skip[b])) ns++; }
    st.reach = nr; st.skip = ns;
    /* (on one frequency only: on Auto each place has its own) */
    if (!F.auto) { ring(F.reach, [], '#1d5a2c', 'ground wave\'s reach', true); ring(F.skip, [6, 4], '#9b2f25', 'skip distance', false); }
    /* on Auto, the best frequency itself at a few places (every quarter of the compass, four ranges out) */
    if (F.auto) for (const rk of [150, 700, 2200, 6000]) {
      const j = F.RINGS.indexOf(rk); if (j < 0) continue;
      for (let b = 0; b < F.NB; b += 9) {
        const i = j * F.NB + b; if (!(F.margin[i] >= -5)) continue;
        const p = P(F.lon[i], F.lat[i]); if (!(p[0] > 30 && p[1] > 30 && p[0] < api.w - 30 && p[1] < api.h - 110)) continue;
        radLabel(d, p[0], p[1], fmtMHz(F.fb[i]), '#1f3f57', st, true);
      }
    }
  }
  function radLabel(d     , x        , y        , text        , col        , st     , small          )          {
    d.font = (small ? '' : 'italic bold ') + (small ? '10px ' : '11px ') + SERIF;
    const tw = d.measureText(text).width, b = [x - tw / 2 - 3, y - 8, x + tw / 2 + 3, y + 8];
    if (st.boxes.some((o          ) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return false;
    st.boxes.push(b); d.textAlign = 'center'; d.textBaseline = 'middle'; d.lineWidth = 3.2; d.strokeStyle = 'rgba(251,249,242,.9)'; d.fillStyle = col;
    d.strokeText(text, x, y); d.fillText(text, x, y); st.labels.push(text);
    return true;
  }
  /* the D layer's contours by marching squares on the sky's grid: each cell's crossings of the level, joined */
  const MS               = [[], [[3, 0]], [[0, 1]], [[3, 1]], [[1, 2]], [[3, 0], [1, 2]], [[0, 2]], [[3, 2]], [[2, 3]], [[0, 2]], [[0, 1], [2, 3]], [[1, 2]], [[1, 3]], [[0, 1]], [[0, 3]], []];
  function contour(d     , api     , G     , A              , lev        , P                                      )                  {
    const nx = G.nx, edge = (i        , j        , e        )           => {
      const a = e === 0 ? [i, j, i + 1, j] : e === 1 ? [i + 1, j, i + 1, j + 1] : e === 2 ? [i, j + 1, i + 1, j + 1] : [i, j, i, j + 1];
      const va = A[a[1] * nx + a[0]], vb = A[a[3] * nx + a[2]], f = Math.max(0, Math.min(1, (lev - va) / ((vb - va) || 1e-9)));
      return P(G.lo0 + (a[0] + (a[2] - a[0]) * f) * G.dlo, G.la0 + (a[1] + (a[3] - a[1]) * f) * G.dla);
    };
    let n = 0, mark                  = null;
    for (let j = 0; j < G.ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const c = (A[j * nx + i] > lev ? 1 : 0) | (A[j * nx + i + 1] > lev ? 2 : 0) | (A[(j + 1) * nx + i + 1] > lev ? 4 : 0) | (A[(j + 1) * nx + i] > lev ? 8 : 0);
      for (const [e0, e1] of MS[c]) {
        const p = edge(i, j, e0), q = edge(i, j, e1);
        if (!isFinite(p[0]) || !isFinite(q[0]) || Math.hypot(p[0] - q[0], p[1] - q[1]) > api.w / 4) continue;
        d.moveTo(p[0], p[1]); d.lineTo(q[0], q[1]); n++;
        if (!mark && p[0] > 60 && p[1] > 40 && p[0] < api.w - 60 && p[1] < api.h - 120) mark = p;
      }
    }
    return n ? mark || [NaN, NaN] : null;
  }
  /* the sky: the oval and the polar caps cell by cell, the D layer's contours, the terminator, the sun overhead */
  function radioSky(d     , api     , S     , P                                      , st     )       {
    const G = S.grid, nx = G.nx;
    /* (cell by cell only where the field's picture could not be made: there they are in it, smoothly) */
    const cells = (A              , lev        , fill        )         => {
      let n = 0; d.beginPath();
      for (let j = 0; j < G.ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        if (!(A[j * nx + i] > lev)) continue;
        if (st.image) { n++; continue; }
        const lo = G.lo0 + i * G.dlo, la = G.la0 + j * G.dla, q = [P(lo, la), P(lo + G.dlo, la), P(lo + G.dlo, la + G.dla), P(lo, la + G.dla)];
        if (q.some((p) => !isFinite(p[0])) || Math.hypot(q[0][0] - q[2][0], q[0][1] - q[2][1]) > api.w / 4) continue;
        d.moveTo(q[0][0], q[0][1]); for (let k = 1; k < 4; k++) d.lineTo(q[k][0], q[k][1]); d.closePath(); n++;
      }
      d.fillStyle = fill; d.fill();
      return n;
    };
    st.oval = cells(G.oval, 0.4, 'rgba(30,178,110,.36)');
    st.pca = cells(G.pca, 1, 'rgba(176,48,40,.24)');
    /* the D layer's absorbing day side: a vertical pass's loss at the frequency, 1, 3 and 10 dB */
    for (const [lev, lw] of [[1, 0.9], [3, 1.5], [10, 2.4]]) {
      d.beginPath(); const m = contour(d, api, G, G.abs, lev, P);
      if (!m) continue;
      d.strokeStyle = 'rgba(196,106,18,.85)'; d.lineWidth = lw; d.stroke(); st.contours++;
      if (isFinite(m[0])) radLabel(d, m[0], m[1] - 8, lev + ' dB', '#9a4f0c', st, true);
    }
    /* the terminator (the sun on the horizon at the ground) */
    d.beginPath(); st.term = geoLine(d, api, S.term, P);
    d.strokeStyle = 'rgba(40,48,72,.7)'; d.lineWidth = 1.3; d.setLineDash([3, 3]); d.stroke(); d.setLineDash([]);
    /* the sun overhead */
    const sp = P(S.sub[1], S.sub[0]);
    if (isFinite(sp[0]) && sp[0] > 0 && sp[1] > 0 && sp[0] < api.w && sp[1] < api.h) {
      d.fillStyle = '#e0a91f'; d.strokeStyle = '#8a5a0c'; d.lineWidth = 1.2; d.beginPath(); d.arc(sp[0], sp[1], 5, 0, Math.PI * 2); d.fill(); d.stroke();
      d.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; d.moveTo(sp[0] + Math.cos(a) * 7, sp[1] + Math.sin(a) * 7); d.lineTo(sp[0] + Math.cos(a) * 10, sp[1] + Math.sin(a) * 10); } d.stroke();
    }
  }
  /* the stations: a mast and its waves, the chosen one bold and named */
  function radioStations(d     , api     , P                                      , st     )       {
    const C = CRm(), S = C.stations(); if (!S) return;
    /* (the others only when the sea is large enough on the screen for seven masts) */
    const all = api.mode !== 'world' || (api.world && api.world.k >= 600);
    for (const s of S.list) {
      const p = P(s.lon, s.lat); if (!isFinite(p[0]) || p[0] < -20 || p[1] < -20 || p[0] > api.w + 20 || p[1] > api.h + 20) continue;
      const on = s.key === radioSt, k = on ? 1.35 : 1;
      if (!on && !all) continue;
      d.lineWidth = 3.6; d.strokeStyle = 'rgba(251,249,242,.9)';
      const mast = ()       => { d.beginPath(); d.moveTo(p[0] - 4 * k, p[1] + 5 * k); d.lineTo(p[0], p[1] - 7 * k); d.lineTo(p[0] + 4 * k, p[1] + 5 * k); d.moveTo(p[0] - 2.4 * k, p[1]); d.lineTo(p[0] + 2.4 * k, p[1]);
        for (const r of [5, 8.5]) { d.moveTo(p[0] + Math.cos(-1.1) * r * k, p[1] - 7 * k + Math.sin(-1.1) * r * k); d.arc(p[0], p[1] - 7 * k, r * k, -1.1, -0.35); d.moveTo(p[0] + Math.cos(Math.PI + 0.35) * r * k, p[1] - 7 * k + Math.sin(Math.PI + 0.35) * r * k); d.arc(p[0], p[1] - 7 * k, r * k, Math.PI + 0.35, Math.PI + 1.1); } };
      mast(); d.stroke(); mast(); d.strokeStyle = on ? '#7a1d17' : '#4d463c'; d.lineWidth = on ? 1.8 : 1.2; d.stroke();
      if (on || (api.mode === 'world' ? (api.world && api.world.k >= 900) : true)) radLabel(d, p[0], p[1] + 14 * k, s.name, on ? '#7a1d17' : '#4d463c', st, !on);
    }
  }
  /* the key: the station, the frequency and the hour, the colours, what else is drawn, and the sun and the storm */
  function radioLegend(d     , api     , F     , S     , st     )       {
    const C = CRm(), stn = C.stations().by[radioSt], tq = radTime(), ready = F && F.t === tq;
    const w0 = 424, h0 = 80, x0 = 10, y0 = api.h - (api.mode === 'world' ? 10 : 46) - h0;
    d.fillStyle = 'rgba(251,249,242,.94)'; d.fillRect(x0, y0, w0, h0); d.strokeStyle = '#b9b2a0'; d.lineWidth = 1; d.strokeRect(x0 + 0.5, y0 + 0.5, w0 - 1, h0 - 1);
    d.font = 'bold 11px ' + SERIF; d.textAlign = 'left'; d.textBaseline = 'middle'; d.fillStyle = '#2a2723';
    d.fillText('Radio · who ' + (stn ? stn.name : '') + ' hears · ' + (radioF === 'auto' ? 'Auto, the best of its plan' : fmtMHz(radioF) + ' MHz') + ' · ' + (ready ? 'at ' + hhmm(tq) : F ? 'at ' + hhmm(F.t) + ', working out ' + hhmm(tq) + '…' : 'working out ' + hhmm(tq) + '…'), x0 + 8, y0 + 11);
    const bx = x0 + 8, bw = 82;
    RAD_STOPS.forEach(([, c, lab], k) => { d.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.min(1, c[3] / 160 + 0.2) + ')'; d.fillRect(bx + k * bw, y0 + 21, 12, 9); d.font = '9.5px ' + SERIF; d.fillStyle = '#4d463c'; d.fillText(lab, bx + k * bw + 15, y0 + 26); });
    d.font = 'italic 9.5px ' + SERIF; d.fillStyle = '#4d463c';
    d.fillText('a ship\'s report (her Petrel, 400 W) from each place to the station' + (radioF === 'auto' ? '; figures: the best MHz there' : '; green line: the ground wave\'s reach; red dashes: the skip distance'), x0 + 8, y0 + 41);
    d.fillText('orange: the D layer, a vertical pass at ' + (S ? fmtMHz(S.f) : '5') + ' MHz loses 1, 3, 10 dB · green: the auroral oval · shaded: night', x0 + 8, y0 + 54);
    const sp = S ? S.space : null;
    if (sp) {
      const hot = (sp.flare && sp.flare.flux >= 1e-5) || sp.g !== 'G0' || sp.pfu >= 10;
      const bits = ['sunspots ' + Math.round(sp.r12), 'X-rays ' + sp.xcls, 'Kp ' + sp.kpText + (sp.g !== 'G0' ? ' (' + sp.g + ' storm)' : '')];
      if (sp.flare && sp.flare.flux >= 1e-5) bits.push(sp.flare.cls + ' flare: the sunlit side fades');
      if (sp.pfu >= 10) bits.push(sp.s + ' protons: the polar caps black out');
      d.font = (hot ? 'bold ' : '') + '9.5px ' + SERIF; d.fillStyle = hot ? '#9b2f25' : '#4d463c';
      d.fillText('The sun: ' + bits.join(' · '), x0 + 8, y0 + 68);
    }
  }
  /* The layer, drawn onto a canvas of its own and kept there until the view, the station, the frequency or the hour moves */
  function drawRadio(g     , api     )       {
    if (!radio || !CRm() || !CRm().stations()) return;
    const world = api.mode === 'world'; if (!world && api.sheet !== 'vir') return;
    const F = radShown && radShown.st.key === radioSt && String(radShown.f) === fOf() ? radShown : null, S = radSky;
    const dpr = Math.min(2, root.devicePixelRatio || 1), wv = api.world || {}, v = api.view || {};
    const key = [api.mode, api.w, api.h, dpr, world ? wv.X + ',' + wv.Y + ',' + wv.k : v.cx + ',' + v.cy + ',' + v.s, F ? F.key : '-', S ? S.t + ':' + S.f : '-', radioSt, fOf(), radTime(), api.dragging ? 1 : 0].join('|');
    if (!radCv) radCv = document.createElement('canvas');
    const cg = g.drawImage && radCv.getContext ? radCv.getContext('2d') : null;
    if (cg && key === radKey) { g.drawImage(radCv, 0, 0, api.w, api.h); if (radStats) radStats.kept++; return; }
    const t0 = performance.now();
    let d      = g;
    if (cg) {
      const W2 = Math.round(api.w * dpr), H2 = Math.round(api.h * dpr);
      if (radCv.width !== W2 || radCv.height !== H2) { radCv.width = W2; radCv.height = H2; }
      cg.setTransform(dpr, 0, 0, dpr, 0, 0); cg.clearRect(0, 0, api.w, api.h); d = cg;
    }
    const st      = { station: radioSt, f: radioF, hour: F ? F.hour : null, cells: 0, read: 0, image: false, reach: 0, skip: 0, term: 0, contours: 0, oval: 0, pca: 0, labels: [], boxes: [], ms: 0, kept: 0 };
    const P = world ? (lo        , la        )           => api.wPx(lo, la) : (lo        , la        )           => api.fromLL ? api.fromLL(lo, la) : [NaN, NaN];
    d.save();
    if (!world) { const Gs = A.sheet('vir').grid, [ax, ay] = api.toPx(Gs.x0, Gs.y1), [bx, by] = api.toPx(Gs.x1, Gs.y0); d.beginPath(); d.rect(ax, ay, bx - ax, by - ay); d.clip(); }
    if (F) radioField(d, api, F, S, st);
    if (S) radioSky(d, api, S, P, st);
    if (F) radioRings(d, api, F, P, st);
    radioStations(d, api, P, st);
    d.restore();
    radioLegend(d, api, F, S, st);
    if (cg) { g.drawImage(radCv, 0, 0, api.w, api.h); radKey = key; }
    st.ms = performance.now() - t0; delete st.boxes; radStats = st;
  }
  /* each ship's mark: her last call to her station, read (green waves) or lost (red); asked once a world minute */
  let marksT = NaN, marks = new Map          ();
  function drawRadioMarks(g     , api     )       {
    if (!radio || !W || !W.sea || !W.sea.radio) return;
    /* the path whose card is open: its great circle to the station, and the place */
    const C = CRm(), stn = C && C.stations() ? C.stations().by[radioSt] : null;
    if (radioSel && stn) {
      const P = api.mode === 'world' ? (lo        , la        )           => api.wPx(lo, la) : (lo        , la        )           => api.fromLL ? api.fromLL(lo, la) : [NaN, NaN];
      const o = [0, 0]; C.distBrg(stn.lat, stn.lon, radioSel.lat, radioSel.lon, o);
      const pts             = []; for (let k = 0; k <= 48; k++) { const q = C.dest(stn.lat, stn.lon, o[1], o[0] * k / 48); pts.push([q[1], q[0]]); }
      for (const [col, lw] of [['rgba(251,249,242,.9)', 3.6], ['#7a1d17', 1.6]]                      ) { g.setLineDash([5, 4]); g.beginPath(); geoLine(g, api, pts, P); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
      g.setLineDash([]);
      const p = P(radioSel.lon, radioSel.lat);
      if (isFinite(p[0])) { g.strokeStyle = 'rgba(251,249,242,.9)'; g.lineWidth = 4; g.beginPath(); g.arc(p[0], p[1], 6, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#7a1d17'; g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1], 6, 0, Math.PI * 2); g.stroke(); }
    }
    const tm = Math.floor(t / 60);
    if (tm !== marksT) { marksT = tm; marks = new Map(); for (const s of W.sea.ships) { const L = W.sea.radio.reports(s, t), r = L[L.length - 1]; marks.set(s, r ? W.sea.radio.work(r) : null); } }
    for (const q of shipLayout(api)) {
      const w = marks.get(q.p.ship); if (!w) continue;
      const x = q.x + 5, y = q.y - 5, waves = ()       => { g.beginPath(); for (const r of [3.5, 7]) { g.moveTo(x + Math.cos(-1.35) * r, y + Math.sin(-1.35) * r); g.arc(x, y, r, -1.35, -0.2); } };
      waves(); g.strokeStyle = 'rgba(251,249,242,.9)'; g.lineWidth = 3.4; g.stroke();
      waves(); g.strokeStyle = w.ok ? '#1f7a3a' : '#b3261e'; g.lineWidth = 1.7; g.stroke();
    }
  }

  /* ---- the radio's path card: from a place to the station, now and through the day ------------------------------- */
  function selectRadio(lat        , lon        )       {
    radioSel = { lat, lon }; sel = null; shipSel = null; voySel = null; loadSel = null; airSel = null; flSel = null; palSel = null; follow = false; showCard();
    const AM = root.CinderAtlasMap; if (AM && AM.redrawOverlay) AM.redrawOverlay();
  }
  const radioKey = ()         => radioSel ? radioSt + '|' + radioSel.lat + '|' + radioSel.lon + '|' + radTime() : '';
  function radioClick(px        , py        , api     , n         )          {
    const C = CRm(); if (!radio || !C || !C.stations() || !api.toLL) return false;
    /* a click on a station's mast chooses it */
    if (n === undefined || n < 2) {
      const P = api.mode === 'world' ? (lo        , la        )           => api.wPx(lo, la) : (lo        , la        )           => api.fromLL ? api.fromLL(lo, la) : [NaN, NaN];
      for (const s of C.stations().list) { const p = P(s.lon, s.lat); if (Math.hypot(p[0] - px, p[1] - py) < 9) { setRadioSt(s.key); return true; } }
    }
    return pendClick(px, py, api, n, selectRadio);
  }
  function renderRadio(head             , body             )       {
    const C = CRm(), key = radioKey();
    if (radioSel.key !== key) { radioSel.card = C.pathCard(radioSt, radioSel.lat, radioSel.lon, radTime()); radioSel.key = key; }
    radioSel.shown = key;
    const P = radioSel.card, hh = hhmm(P.t), M = P.muf, L = P.luf, B = P.best;
    head.append(el('div', 'wc-no', 'Radio path'), el('div', 'wc-side', 'From ' + dms(P.lat, 'N', 'S') + ' ' + dms(P.lon, 'E', 'W') + ' to ' + P.st.name + ' · ' + fmtN(P.dKm) + ' km, bearing ' + P.brg + '° from the station · ' + hh));
    body.innerHTML = '';
    body.append(el('p', '', 'At ' + hh + ' Line time, ' + P.sky.text + ': the path\'s MUF ' + (M.muf > 0 ? M.muf.toFixed(1) + ' MHz (' + M.hops + ' hop' + (M.hops > 1 ? 's' : '') + ' off ' + M.layer + '; foF2 ' + M.foF2.toFixed(1) + ' MHz at mid-path)' : 'nil: no layer turns the ray back') +
      ', and for a ship\'s Petrel its LUF ' + (L.luf != null ? L.luf.toFixed(1) + ' MHz' : 'above the MUF: nothing carries') + '.'));
    if (B) body.append(el('p', '', 'The best of the station\'s plan now: ' + fmtMHz(B.f) + ' MHz, SNR ' + Math.round(B.snr) + ' dB, ' + READ[B.readable] + ' (' + B.readable + ').'));
    body.append(el('h4', '', 'What her radio officer would pick now'));
    const tb = el('table');
    for (const o of P.ops) { const r = el('tr'); r.append(el('td', 't', cap(o.word)), el('td', 't', fmtMHz(o.f) + ' MHz'), el('td', '', READ[o.readable] + ' (' + o.readable + '), SNR ' + Math.round(o.snr) + ' dB')); tb.append(r); }
    body.append(tb, el('h4', '', 'The day, hour by hour (Line time)'));
    const wpx = Math.max(260, Math.min(360, (body.clientWidth || 398) - 42)), hpx = 170, cv = el('canvas');
    cv.style.width = wpx + 'px'; cv.style.height = hpx + 'px'; body.append(cv);
    drawHours(cv, P, wpx, hpx);
    body.append(el('p', 'wc-small', 'The MUF (blue; its working frequency, 85 per cent, dashed) and the LUF for a ship\'s Petrel (red) each half hour, from the ionosphere\'s own day; green where some frequency is read; the station\'s frequencies faint; now marked. The sky of this day, storms and flares and all, not a month\'s median.'));
    if (B) { body.append(el('h4', '', 'Why, on ' + fmtMHz(B.f) + ' MHz')); for (const w of B.why) body.append(el('p', 'wc-why', cap(w) + '.')); }
  }
  /* the classic HF prediction chart: the day's MUF, FOT and LUF against the hour, the open band between them shaded */
  function drawHours(cv     , P     , wpx        , hpx        )       {
    const g = cv.getContext ? cv.getContext('2d') : null; if (!g) return;
    const dpr = Math.min(2, root.devicePixelRatio || 1); cv.width = Math.round(wpx * dpr); cv.height = Math.round(hpx * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const L0 = 30, R0 = wpx - 34, top = 8, bot = hpx - 18;
    let fMax = 10; for (const h of P.hours) fMax = Math.max(fMax, h.muf * 1.1, (h.top || 0) * 1.05); fMax = Math.min(35, Math.ceil(fMax / 5) * 5);
    const xOf = (h        )         => L0 + (R0 - L0) * h / 24, yOf = (f        )         => bot - (bot - top) * Math.max(0, Math.min(1, f / fMax));
    g.fillStyle = '#fbf9f2'; g.fillRect(0, 0, wpx, hpx);
    g.font = '9px ' + SERIF; g.textBaseline = 'middle'; g.textAlign = 'right'; g.fillStyle = '#6b6458';
    for (let f = 0; f <= fMax; f += 5) { const y = yOf(f); g.strokeStyle = 'rgba(60,70,80,.13)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L0, y); g.lineTo(R0, y); g.stroke(); g.fillText(f + '', L0 - 4, y); }
    g.textAlign = 'center'; g.textBaseline = 'top';
    for (let h = 0; h <= 24; h += 6) { const x = xOf(h); g.strokeStyle = 'rgba(60,70,80,.13)'; g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); g.fillText(String(h).padStart(2, '0'), x, bot + 4); }
    g.save(); g.translate(9, (top + bot) / 2); g.rotate(-Math.PI / 2); g.textBaseline = 'middle'; g.fillText('MHz', 0, 0); g.restore();
    /* the open band: from the LUF to the highest frequency read (over the basic MUF at its edge, as the link reads it) */
    g.fillStyle = 'rgba(88,168,74,.32)';
    for (const h of P.hours) if (h.works) { const x0 = xOf(h.hour), x1 = xOf(h.hour + 1), hi = h.top != null ? h.top : h.muf; g.fillRect(x0, yOf(hi), x1 - x0, yOf(h.luf) - yOf(hi)); }
    /* the station's frequencies */
    g.setLineDash([2, 3]); g.strokeStyle = 'rgba(77,70,60,.35)'; g.lineWidth = 1; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#6b6458';
    for (const f of P.plan) { if (f > fMax) continue; const y = yOf(f); g.beginPath(); g.moveTo(L0, y); g.lineTo(R0, y); g.stroke(); g.fillText(fmtMHz(f), R0 + 3, y); }
    g.setLineDash([]);
    const line = (key        , col        , dash          , lw        )       => {
      g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash); g.beginPath(); let pen = false;
      for (const h of P.hours) { const v = h[key]; if (v == null || !(v > 0)) { pen = false; continue; } const x = xOf(h.hour + 0.5), y = yOf(v); if (pen) g.lineTo(x, y); else g.moveTo(x, y); pen = true; }
      g.stroke(); g.setLineDash([]);
    };
    line('muf', '#2f6fa8', [], 2); line('fot', '#2f6fa8', [4, 3], 1.2); line('luf', '#b3261e', [], 2);
    /* now */
    const dn = AT.date(t, 2), xn = xOf(dn.hh + dn.mm / 60);
    g.strokeStyle = '#2a2723'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(xn, top); g.lineTo(xn, bot); g.stroke();
    g.font = 'italic 9px ' + SERIF; g.fillStyle = '#2a2723'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('now', xn + 3, top + 1);
  }
  /* (a ship's card) her radio: her set and her officer, her station, when it last heard her and how, what has been lost
     since and why, and her last calls */
  function radioInto(body             , Rd     )       {
    const S = Rd.set;
    body.append(el('h4', '', 'Her radio'));
    body.append(el('p', '', 'A ' + S.name + ' (' + S.W + ' W SSB into a 10 m whip). Her radio officer is ' + Rd.word + ' (' + Rd.skill.toFixed(2) + '): he ' + Rd.how + '. She reports to ' + Rd.station.name +
      (Rd.dKm != null ? ' (' + fmtN(Rd.dKm) + ' km off)' : '') + ' every six hours at sea and at anchor, and when she sails, anchors or comes alongside.'));
    const H = Rd.heard, near = (w     )          => w.dKm < 3;
    if (H) {
      const w = H.res;
      body.append(el('p', '', 'Last heard ' + F.when(H.t) + ' (' + KIND[H.kind] + ', ' + (near(w) ? 'in the station\'s own harbour' : fmtN(w.dKm) + ' km off') + '): on ' + fmtMHz(w.f) + ' MHz by ' + w.by + ', ' + READ[w.readable] +
        (near(w) ? '' : ' (SNR ' + Math.round(w.snr) + ' dB)') + '; the sky ' + w.sky.text + '.'));
    } else body.append(el('p', '', 'Her station has not heard her since the sea\'s record began.'));
    if (Rd.missed.length) {
      const m = Rd.missed[0], w = m.res;
      body.append(el('div', 'wc-note', (H ? 'Not heard since: ' : '') + Rd.missed.length + ' call' + (Rd.missed.length > 1 ? 's' : '') + ' lost. The last, ' + F.when(m.t) + ' on ' + fmtMHz(w.f) + ' MHz (' + w.sky.text + '): ' + w.lost.text + '.'));
    }
    const tb = el('table');
    for (const r of Rd.recent) {
      const w = r.res, tr2 = el('tr');
      tr2.append(el('td', 't', F.when(r.t)), el('td', 't', fmtMHz(w.f) + ' MHz'), el('td', '', (w.ok ? READ[w.readable] + ', ' + w.by : 'lost: ' + w.lost.kind) + ' (' + KIND[r.kind] + ')'));
      tb.append(tr2);
    }
    body.append(tb);
  }

  /* ---- the bar: the clock and its rate ------------------------------------------------------------------------ */
  let whenEl                     = null, nEl                     = null; const rateBtns        = [];
  let airBtn      = null; const airBtns        = [];
  function build()       {
    const AM = root.CinderAtlasMap; if (!AM) return;
    const wrap = AM.wrapEl(); if (!wrap || document.getElementById('worldBar')) return;
    const st = el('style'); st.textContent = css; document.head.append(st);
    bar = el('div'); bar .id = 'worldBar';
    bar .append(el('b', '', 'The world'));
    whenEl = el('span', 'wb-when', ''); bar .append(whenEl );
    for (const [r, lab] of [[0, '❚❚'], [1, '×1'], [10, '×10'], [60, '×60'], [600, '×600']]                      ) {
      const b = el('button', '', lab); b.title = r ? 'The world\'s clock at ' + r + ' times the real one' : 'Hold the world\'s clock'; b.onclick = () => setRate(r); rateBtns.push([r, b]); bar .append(b);
    }
    /* (7.38) the air, and the height it is drawn at */
    if (SKY()) {
      airBtn = el('button', '', 'Air'); airBtn.title = 'The air: the sky\'s wind at a height, the jet streams and the named winds; a click on the map then opens a sounding';
      airBtn.onclick = () => setAir(!air); bar .append(airBtn);
      for (const L of SKY().levels) {
        const b = el('button', '', L.p ? (L.h / 1000).toFixed(1) + ' km' : '10 m');
        b.title = L.p ? L.name + ', about ' + (L.h / 1000).toFixed(1) + ' km up' : 'The wind 10 m above the ground';
        b.onclick = () => setAirLevel(L.key); airBtns.push([L.key, b]); bar .append(b);
      }
    }
    /* (7.41) the radio: a coast station's hearing, the station and the frequency */
    const CS = CRm() && CRm().radio() && root.CinderIono ? CRm().stations() : null;
    if (CS) {
      radioBtn = el('button', '', 'Radio'); radioBtn.title = 'Radio: who a coast station hears at the hour, the skip zone, the ground wave and the sky; a click on the map then opens the path from there, a click on a mast chooses the station';
      radioBtn.onclick = () => setRadio(!radio); bar .append(radioBtn);
      radioStSel = el('select'); radioStSel.title = 'The coast station';
      for (const s of CS.list) { const o = el('option', '', s.name); o.value = s.key; radioStSel.append(o); }
      if (!CS.by[radioSt]) radioSt = 'ustvir';
      radioStSel.value = radioSt; radioStSel.onchange = () => setRadioSt(radioStSel.value);
      radioFSel = el('select'); radioFSel.title = 'The frequency, or Auto: at each place the best of the station\'s plan';
      const oa = el('option', '', 'Auto'); oa.value = 'auto'; radioFSel.append(oa);
      for (const f of CRm().plan()) { const o = el('option', '', fmtMHz(f) + ' MHz'); o.value = String(f); radioFSel.append(o); }
      radioFSel.value = String(radioF); radioFSel.onchange = () => setRadioF(radioFSel.value === 'auto' ? 'auto' : parseFloat(radioFSel.value));
      bar .append(radioStSel, radioFSel);
    }
    nEl = el('span', 'wb-n', ''); bar .append(nEl );
    wrap.append(bar);
    cardEl = el('div'); cardEl .id = 'worldCard';
    cardEl .append(el('div', 'wc-head'), el('div', 'wc-body'));
    const foot = el('div', 'wc-foot'), fol = el('button', '', 'Follow'), shut = el('button', '', 'Close'), see = el('button', '', 'Watch it pass');
    fol.onclick = () => { follow = !follow; fol.classList.toggle('on', follow); };
    shut.onclick = () => { sel = null; shipSel = null; voySel = null; loadSel = null; airSel = null; radioSel = null; flSel = null; palSel = null; flWant = null; follow = false; showCard(); save(); AM.redrawOverlay(); };
    see.title = 'Stand beside the line ahead of it and watch it go by, in the world\'s own time';
    see.onclick = () => { if (sel) watch(sel); };
    const ride = el('button', '', 'Hitch a ride'); ride.title = 'Go to where it next stands long enough to climb aboard, and ride it'; ride.onclick = () => { if (sel) hitch(sel); };
    foot.append(see, ride, fol, shut); cardEl .append(foot); wrap.append(cardEl);
    (cardEl       )._fol = fol; (cardEl       )._see = see; (cardEl       )._ride = ride;
    /* (the air and the radio under the trains and the ships; the ships' radio marks over them) */
    AM.addOverlay(drawAir); AM.addOverlay(drawRadio); AM.addOverlay(drawTrains); AM.addOverlay(drawShips); AM.addOverlay(drawFlights); AM.addOverlay(drawRadioMarks); AM.onClick(onClick);
    setRate(rate); if (airBtn) setAir(air); if (radioBtn) setRadio(radio);
  }
  function setRate(r        )       { rate = r; for (const [k, b] of rateBtns) b.classList.toggle('on', k === r); save(); }

  /* ---- the clock ------------------------------------------------------------------------------------------- */
  function tick(now        )       {
    const AM = root.CinderAtlasMap;
    if (!AM || !AM.isOpen() || !document.getElementById('worldBar')) { running = false; save(); return; }
    const dt = last ? Math.min(0.25, (now - last) / 1000) : 0; last = now;
    t += dt * rate;
    W.ensure(t);
    if (whenEl) { const wl = AT.war(t); whenEl.textContent = fmtT(t) + ' · ' + wl.label; }
    const on = W.at(t);
    /* (Tankers aloft) the flights' work: flights planned for 10 ms a frame, the last one begun let finish (a slice's least
       step is one flight's plan, some 5 to 60 ms), the model's readings in the worker */
    if (W.air) flightsWork(10);
    if (nEl) nEl.textContent = on.length + ' trains on the line' + (W.sea ? ' · ' + shipCount(shipsAt(t)) : '') + (W.air ? ' · ' + flightCount() : '');
    if (flSel && follow) followFlight();
    if (sel && follow && AM.mode() === 'sheet') { const p = on.find((q     ) => q.tr === sel); if (p) { const v = AM.view; if (Math.hypot(v.cx - p.x, v.cy - p.y) * v.s > 2) AM.centre(p.x, p.y); } }
    if (shipSel && follow) followShip();
    if (cardEl && (cardEl       )._fol) (cardEl       )._fol.classList.toggle('on', follow);
    /* (7.38) the air's fields for this hour, 4 ms of them a frame at most */
    if (air) airWork(4);
    /* (7.41) the radio's coverage for this hour, 8 ms of it a frame at most */
    if (radio) radioWork(8);
    AM.redrawOverlay();
    if ((sel || shipSel || airSel || radioSel || flSel) && now - cardDrawnAt > 1000) renderCard();
    if (now - saveAt > 5000) { saveAt = now; save(); }
    root.requestAnimationFrame(tick);
  }

  /* ---- the ships counted, and followed (7.37) --------------------------------------------------------------------- */
  function shipCount(ships       )         {
    let sea = 0, anchor = 0, port = 0;
    for (const p of ships) { if (p.state === 'at sea') sea++; else if (/^at anchor/.test(p.state)) anchor++; else port++; }
    return sea + (sea === 1 ? ' ship' : ' ships') + ' at sea, ' + anchor + ' at anchor, ' + port + ' in port';
  }
  /* FOLLOW for a ship: on the sheet while she is on it; when she sails off it, over to the planet with her (once: a ship
     already off the sheet when you turn to it is left there, so the map does not fight you) */
  function followShip()       {
    const AM = root.CinderAtlasMap, p = shipsAt(t).find((q     ) => q.ship === shipSel); if (!p) return;
    if (AM.mode() === 'world') { centreWorld(); return; }
    if (AM.mode() !== 'sheet') return;
    const on = onSheet(p);
    if (on) { const v = AM.view; if (Math.hypot(v.cx - p.x, v.cy - p.y) * v.s > 2) AM.centre(p.x, p.y); }
    else if (shipOnSheet === true) goWorld();
    shipOnSheet = on;
  }
  /* the planet moved to put her in the middle, by the projection the overlay was last drawn with */
  function centreWorld()       {
    const AM = root.CinderAtlasMap, p = shipSel ? shipsAt(t).find((q     ) => q.ship === shipSel) : null;
    if (!p || !lastApi || lastApi.mode !== 'world' || AM.mode() !== 'world') return;
    const wv = AM.world, [x, y] = lastApi.wPx(p.lon, p.lat), dx = x - lastApi.w / 2, dy = y - lastApi.h / 2;
    if (Math.hypot(dx, dy) <= 2) return;
    wv.X += dx / wv.k; wv.Y -= dy / wv.k; AM.render();
  }
  function goWorld()       {
    const AM = root.CinderAtlasMap;
    AM.setMode('world');
    /* after the map's own fit to the whole planet (setMode's, queued first): in to the Grey Sea, and on her */
    setTimeout(() => { if (AM.mode() !== 'world') return; AM.world.k = Math.max(AM.world.k, 1400); AM.redrawOverlay(); centreWorld(); }, 40);
  }
  function showShip()       {
    const AM = root.CinderAtlasMap, p = shipsAt(t).find((q     ) => q.ship === shipSel); if (!p) return;
    if (onSheet(p)) { if (AM.mode() !== 'sheet') AM.setMode('sheet', 'vir'); setTimeout(() => AM.centre(p.x, p.y, Math.max(AM.view.s, 2)), 30); shipOnSheet = true; }
    else { goWorld(); shipOnSheet = false; }
  }

  function open()       {
    const AM = root.CinderAtlasMap; if (!AM) return;
    ensureWorld();
    AM.open({ sheet: 'vir' });
    AM.setMode('sheet', 'vir');
    build();
    if (sel) { const p = W.at(t).find((q     ) => q.tr === sel); if (p) setTimeout(() => AM.centre(p.x, p.y, 4), 30); showCard(); }
    else if (shipSel) { showShip(); showCard(); }
    if (!running) { running = true; last = 0; root.requestAnimationFrame(tick); }
  }
  /* ---- watch it pass (7.35): a window on the line ahead of the train, in the world's own time ------------------------ */
  /* The window is a battle (railwatch.ts): the world's clock is the window's from the moment it opens, and the world
     takes it back when you leave (its time on by as long as you watched). The camera stands 30 m off the line's middle,
     at a man's height on a bank, looking across the line as one does waiting for a train. */
  const wcss = `
#railWatchBar{position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:540;display:flex;gap:8px;align-items:center;
 background:rgba(251,249,242,.94);border:1px solid #b9b2a0;border-radius:3px;padding:6px 10px;font:12px/1.35 ${SERIF};color:#2a2723;max-width:calc(100% - 32px)}
#railWatchBar b{font-weight:700}
#railWatchBar button{font:11px/1 ${SERIF};padding:4px 8px;border:1px solid #b9b2a0;border-radius:2px;background:transparent;color:#2a2723;cursor:pointer}
body.rail-watch #sandboxLab{display:none!important}`;
  let watching      = null, watchTimer      = 0, barKey = '';
  const SS = () => root.CinderSim && root.CinderSim.Simulation;
  /* a window raised: the first one, or the next along the line; a sandbox launch runs at once, nobody opposed in it */
  function raiseWindow(st     , seedKey        )       {
    const g = root       , AM = root.CinderAtlasMap;
    if (AM && AM.isOpen && AM.isOpen()) AM.close();
    running = false; save();
    const ms0 = performance.now();
    g.launchOperation((F.hash(seedKey) % 99999989) + 1, true, st);
    /* the sandbox's launch pauses for its editor and its lab; a window on a train runs (as racing-ui.js does it). The
       page's pause is a binding of its own scripts, not of the window object: set where they can see it. */
    (0, eval)('try{labPlacing=false;}catch(e){}try{paused=false;}catch(e){}');
    const op = document.getElementById('ccOpfor'); if (op) op.classList.add('hidden');
    document.body.classList.add('rail-watch');
    if (watching) { watching.t0 = st.railWatch.t0; watching.where = st.railWatch.where; watching.raises = (watching.raises || 0) + 1; watching.lastMs = performance.now() - ms0; }
    if (!document.getElementById('railWatchCss')) { const s2 = el('style'); s2.id = 'railWatchCss'; s2.textContent = wcss; document.head.append(s2); }
    let barW = document.getElementById('railWatchBar');
    if (!barW) { barW = el('div'); barW .id = 'railWatchBar'; document.body.append(barW ); }
    barKey = '';
    clearInterval(watchTimer); watchTimer = setInterval(tickWindow, 250);
  }
  function watch(tr     )       {
    if (!W) return;
    const st = F.watchSettings(W, tr, t); if (!st) return;
    watching = { kind: 'watch', tr, t0: st.railWatch.t0, label: st.railWatch.label, where: st.railWatch.where };
    raiseWindow(st, tr.id + ':' + st.railWatch.kmAt);
    setTimeout(standBySide, 80);
  }

  /* ---- hitch a ride (7.36) ------------------------------------------------------------------------------------- */
  /* You go to where the train will next stand long enough to climb aboard (a signal at danger, a crew change), and are
     there two minutes and a half before it, on the ground beside the line, as yourself. When it stands you climb aboard
     whichever wagon you choose by going to it (the battle's boarding: your turn at its door, the seconds it takes), and
     ride: the window is raised again ahead of the train each time your car comes within 160 m of the end of its line,
     with you aboard the same car (carry.ts: the same man). When it stands again you may get down, or wait aboard until
     it moves (the window is raised again at the minute it moves; the time between is spent, as the world's). */
  function hitch(tr     )       {
    if (!W) return;
    const stand = F.nextStand(W, tr, t);
    if (!stand) { say('Train ' + tr.no + ' does not stand again before ' + tr.to + '.'); return; }
    const rec = root.CinderYou && root.CinderYou.record ? root.CinderYou.record() : null;
    const me = { name: rec && rec.name ? rec.name : null, portraitKey: rec ? 'you:' + (rec.seed >>> 0) : null };
    const uMid = Math.max(100, stand.u - tr.body.len / 2), tOpen = Math.max(t, stand.tFrom - 150);
    const st = F.watchSettings(W, tr, tOpen, { u: uMid, size: 640, you: { ...me, u: uMid, off: -9 } }); if (!st) return;
    watching = { kind: 'ride', tr, me, k: null, stand, t0: st.railWatch.t0, label: st.railWatch.label, where: st.railWatch.where };
    raiseWindow(st, tr.id + ':ride:' + Math.round(uMid));
    setTimeout(takeYou, 80);
  }
  function say(text        )       { const PC = root.CinderPOVControl; if (PC && PC.note) PC.note(text, 5000); else if (root.console) root.console.log(text); }
  /* you, in first person, as the world walk takes you (world-walk-ui.js) */
  function takeYou()       {
    const s = (root       ).sim, K = s && s.railWatch, u = K && K.you != null ? s.unitById(K.you) : null; if (!u) return;
    const FC = root.CinderFreeCam, PC = root.CinderPOVControl, PV = root.CinderPOV;
    try { if (FC && FC.active()) FC.exit(); } catch (e) { /* the camera's own */ }
    try { if (PC && PC.active()) PC.letGo(true); } catch (e) { /* */ }
    if (PV && PC) { PV.enter(u); PC.take(u); }
  }
  /* aboard: the eye where a rider of that car is (gl-world.js povVehicleEye, the commander's mode for a rail car) */
  function rideEye()       {
    const s = (root       ).sim, K = s && s.railWatch, car = K && K.aboard != null ? K.cars[K.aboard] : null; if (!car) return;
    const PC = root.CinderPOVControl, PV = root.CinderPOV, GL = (root       ).CinderGL;
    try { if (PC && PC.active()) PC.letGo(true); } catch (e) { /* */ }
    /* (the rider's place he chose, ahead or to the side, kept from one window to the next) */
    const prev = GL && GL.pov && GL.pov.target && GL.pov.target.rail ? GL.pov.mode : null;
    if (PV) PV.enter(car); else if (GL && GL.setPOV) GL.setPOV(car, 'commander');
    if (prev && GL && GL.setPOV) GL.setPOV(car, prev);
  }
  /* the next window along the line, at world time tt, with you aboard the same car */
  function nextWindow(tt        )       {
    const s = (root       ).sim, K = s && s.railWatch, u = K && K.you != null ? s.unitById(K.you) : null;
    const SM = SS(), carry = SM && SM.carrySnap && u ? SM.carrySnap(u, { sim: s }) : null;
    const st = F.rideSettings(W, watching.tr, tt, watching.k, { ...watching.me, carry });
    if (!st) { leaveWatch(); return; }
    raiseWindow(st, watching.tr.id + ':ride:' + Math.round(tt));
    setTimeout(rideEye, 60);
  }
  /* when it next moves, from its run */
  function nextMove(tr     , tt        )                { const a = tr.run.rec; for (let k = 0; k < a.length; k += 3) if (a[k] > tt + 5 && a[k + 2] > 0.05) return a[k]; return null; }
  function tickWindow()       {
    const g = root       , s = g.sim, K = s && s.railWatch;
    if (!K || !watching) { leaveWatch(); return; }
    const now = watching.t0 + (s.time || 0), when = fmtT(now).slice(0, -3);
    const RWm = SS() && SS().railWatch;
    let state = 'watch', text = '';
    const btns                         = [];
    if (watching.kind === 'ride') {
      if (K.aboard != null && watching.k == null) { watching.k = K.aboard; rideEye(); }
      if (K.aboard == null && watching.k != null) { watching.k = null; takeYou(); }
      if (K.shift && watching.k != null) { nextWindow(now); return; }
      const car = watching.k != null ? K.cars[watching.k] : null, cname = car ? ((SS().vehicleClasses[car.vehicleClass] || {}).name || 'wagon') : '';
      if (car) {
        const standing = K.v < 0.05, mv = standing ? nextMove(watching.tr, now) : null;
        state = standing ? 'aboard-stand' : 'aboard';
        text = 'Riding the ' + cname + ' of train ' + watching.tr.no + ' · ' + (watching.where ? watching.where + ' · ' : '') + when + ' · ' + (standing ? 'standing' + (mv ? ', moves at ' + fmtT(mv).slice(-8, -3) : '') : kmh(K.v) + ' km/h');
        if (standing && mv && mv - now > 60) btns.push(['Wait until it moves', () => nextWindow(mv - 15)]);
        if (standing) btns.push(['Get down', () => { K.alight = true; }]);
      } else {
        const n = RWm && RWm.nearestCar ? RWm.nearestCar(s) : null, standing = K.v < 0.05 && K.cars.some((v     ) => !v.railHidden);
        state = K.board != null ? 'boarding' : standing && n && n.r < 30 ? 'foot-board' : 'foot';
        const st0 = watching.stand;
        text = watching.label + ' · ' + (watching.where ? watching.where + ' · ' : '') + when + ' · ' +
          (K.board != null ? 'climbing aboard the ' + ((SS().vehicleClasses[K.cars[K.board].vehicleClass] || {}).name || 'wagon') :
            standing ? 'standing here' + (n ? ' (the nearest door ' + Math.round(n.r) + ' m off)' : '') :
            K.cars.some((v     ) => !v.railHidden) ? kmh(K.v) + ' km/h' : now < st0.tFrom ? 'due to stand here at ' + fmtT(st0.tFrom).slice(-8, -3) : 'gone on');
        if (state === 'foot-board') btns.push(['Climb aboard the ' + ((SS().vehicleClasses[n.car.vehicleClass] || {}).name || 'wagon'), () => { K.board = n.k; }]);
      }
      if (K.say && K.say !== watching.said) { watching.said = K.say; say(K.say); }
    } else {
      const due = K.passed ? 'it has gone by' : K.due != null && K.due > 0 ? 'due in ' + (K.due >= 60 ? Math.floor(K.due / 60) + ' min ' : '') + Math.round(K.due % 60) + ' s' : K.v < 0.3 ? 'standing, out of sight up the line' : 'passing';
      text = watching.label + ' · ' + (watching.where ? watching.where + ' · ' : '') + when + ' · ' + due + (K.v > 0.3 ? ' · ' + kmh(K.v) + ' km/h' : '');
    }
    const barW = document.getElementById('railWatchBar'); if (!barW) return;
    const key = state + '|' + btns.map(b => b[0]).join('|');
    if (key !== barKey) {
      barKey = key; barW.innerHTML = '';
      barW.append(el('span', 'rw-text', ''));
      for (const [lab, f] of btns) { const b = el('button', '', lab); b.onclick = f; barW.append(b); }
      const back = el('button', '', 'Back to the world'); back.onclick = leaveWatch; barW.append(back);
    }
    const tx = barW.querySelector('.rw-text'); if (tx) tx.textContent = text;
  }
  function standBySide()       {
    const s = (root       ).sim, K = s && s.railWatch, FC = root.CinderFreeCam, RWm = root.CinderSim && root.CinderSim.Simulation.railWatch;
    if (!K || !FC || !RWm) return;
    /* the side of the line, and the distance off it, with the clearest view of its middle: the most room between the
       sight line and any building, tree or wall (a wall in the way is a poor place to wait for a train) */
    const m = RWm.along(K.line, K.mid), nx = -Math.sin(m.a), ny = Math.cos(m.a);
    let cx = m.x - nx * 30, cy = m.y - ny * 30, best = -1;
    for (const side of [-1, 1]) for (const off of [30, 38, 46]) {
      const px = m.x + nx * side * off, py = m.y + ny * side * off;
      if (px < 4 || py < 4 || px > s.map.w - 4 || py > s.map.h - 4) continue;
      let room = 99;
      for (let k = 0; k <= 10; k++) {
        const qx = px + (m.x - px) * k / 10, qy = py + (m.y - py) * k / 10;
        for (const b of s.buildings || []) room = Math.min(room, Math.hypot(b.x - qx, b.y - qy) - Math.max(b.w || 0, b.d || 0) / 2);
        for (const tr2 of s.trees || []) room = Math.min(room, Math.hypot(tr2.x - qx, tr2.y - qy) - (tr2.r || 1));
        for (const o of s.objects || []) room = Math.min(room, Math.hypot(o.x - qx, o.y - qy) - Math.max(o.w || 1, o.d || 1, (o.r || 0) * 2) / 2);
      }
      if (room > best + 0.5) { best = room; cx = px; cy = py; }
    }
    const gz = s.heightAt ? s.heightAt(cx, cy) : 0;
    try { FC.enter(); } catch (e) { return; }
    const F2 = FC.state; F2.x = cx; F2.y = cy; F2.z = gz + 2.4; F2.yaw = Math.atan2(m.y - cy, m.x - cx); F2.pitch = -0.03;
  }
  function leaveWatch()       {
    const g = root       , FC = root.CinderFreeCam, PC = root.CinderPOVControl, PV = root.CinderPOV;
    clearInterval(watchTimer); watchTimer = 0;
    const s = g.sim, spent = s && s.railWatch ? s.time || 0 : 0;
    try { if (FC && FC.active()) FC.exit(); } catch (e) { /* the camera's own business */ }
    try { if (PC && PC.active()) PC.letGo(true); if (PV && PV.active()) PV.exit(); } catch (e) { /* */ }
    const barW = document.getElementById('railWatchBar'); if (barW) barW.remove();
    document.body.classList.remove('rail-watch');
    if (watching) { t = watching.t0 + spent; if (W) W.ensure(t); watching = null; save(); open(); }
  }

  root.CinderWorld = {
    open, world: () => W, watch: (no         ) => { ensureWorld(); const p = no != null ? W.at(t).find((q     ) => q.tr.no === no) : null; const tr = p ? p.tr : sel; if (tr) watch(tr); return !!tr; }, leaveWatch,
    hitch: (no         ) => { ensureWorld(); const p = no != null ? W.at(t).find((q     ) => q.tr.no === no) : null; const tr = p ? p.tr : sel; if (tr) hitch(tr); return !!tr; },
    windowState: () => watching ? { kind: watching.kind, k: watching.k, raises: watching.raises || 0, lastMs: watching.lastMs || 0, t0: watching.t0 } : null,
    select: (no        ) => { ensureWorld(); const p = W.at(t).find((q     ) => q.tr.no === no); if (p) select(p.tr); return !!p; },
    rate: (r         ) => { if (r != null) setRate(r); return rate; },
    time: (x         ) => { if (x != null) { t = x; if (W) W.ensure(t); save(); } return t; },
    follow: (f          ) => { if (f != null) follow = f; return follow; },
    /* a load's papers, by its place in the card's list (a train's loads; a ship's cargo, or her last) */
    papers: (i        ) => {
      if (shipSel && W.sea) { const c = W.sea.card(voySel || shipSel, t), list = c.loads.length ? c.loads : c.last ? c.last.loads : []; if (list[i]) { loadSel = list[i]; renderCard(); } return; }
      if (sel && sel.loads[i]) { loadSel = sel.loads[i]; renderCard(); }
    },
    /* (7.37) a ship's card, by her name; the ship being looked at */
    selectShip: (name        ) => { ensureWorld(); const s = W.sea ? W.sea.find(name) : null; if (s && !s.ship) { selectShip(s); showShip(); } return !!(s && !s.ship); },
    ship: () => shipSel ? { name: shipSel.name, voyage: voySel ? voySel.id : null } : null,
    /* (7.38) the AIR layer: on or off and its level, a slice of its work, what it drew last, and a sounding's card */
    air: (o      ) => { if (o && o.on != null) setAir(!!o.on); if (o && o.level) setAirLevel(o.level); return { on: air, level: airLevel, hour: airHour(), sounding: airSel ? { lat: airSel.lat, lon: airSel.lon } : null }; },
    airWork: (ms         ) => airWork(ms == null ? Infinity : ms),
    airStats: () => airStats,
    sounding: (lat        , lon        ) => { ensureWorld(); selectAir(lat, lon); return airSel; },
    /* (7.41) the RADIO layer: on or off, its station and frequency, a slice of its work, what it drew last, a path's card */
    radio: (o      ) => { if (o && o.on != null) setRadio(!!o.on); if (o && o.station) setRadioSt(o.station); if (o && o.f != null) setRadioF(o.f); return { on: radio, station: radioSt, f: radioF, hour: radHour(), at: radTime(), path: radioSel ? { lat: radioSel.lat, lon: radioSel.lon } : null }; },
    radioWork: (ms         ) => radioWork(ms == null ? Infinity : ms),
    radioStats: () => radStats,
    radioPath: (lat        , lon        ) => { ensureWorld(); selectRadio(lat, lon); return radioSel; },
    /* (Tankers aloft) a flight's card, by its id or its call sign (the air worked to the world's minute first); the flight
       being looked at; a slice of the flights' work; a pallet's papers by its place in the card's list */
    selectFlight: (id        ) => { ensureWorld(); if (!W.air) return false; W.air.runTo(W.air.dayOf(t));
      const f = W.air.find(id) || W.air.flights.slice().reverse().find((q     ) => q.call === id && q.tSched <= t) || null; if (f) { selectFlight(f); showFlight(); } return !!f; },
    flight: () => flSel ? { id: flSel.id, call: flSel.call, pallet: palSel ? palSel.id : null } : null,
    airWorkFlights: (ms         ) => { ensureWorld(); return W.air ? W.air.work(t, ms == null ? Infinity : ms) : true; },
    pallet: (i        ) => { if (flSel && flSel.pallets[i]) { palSel = flSel.pallets[i].p; renderCard(); } return palSel ? palSel.id : null; }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
