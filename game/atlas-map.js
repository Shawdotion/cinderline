/* GENERATED from src/atlas-map.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* atlas-map.ts (The atlas, piece 1): the atlas as a map you can open in the game.

   A printed atlas's sheet, drawn from the canon (atlas-<sheet>-data.js, read through atlas.ts): shaded relief lit from the
   north-west as cartographers light it, tints by height, what grows and what is built, the water in blue with each river as
   wide as its flow makes it, the railway in its black and white, the roads, the places by size and kind, the names in their
   own lettering (water in italic, regions in spaced capitals), a graticule of latitude and longitude, a scale bar, and a
   line under the map that says what is under the pointer.

     ATLAS (the title bar)                   open and close
     wheel, + and -                          zoom at the pointer
     drag, arrow keys                        move
     double-click                            zoom in there
     F                                       the whole sheet
     Esc                                     close

   Presentation only: nothing here is read by a battle. The panel registers with CinderPanels, so it closes and comes back
   like every other, and its frame takes the ui.css colours, so it works at night; the map itself is paper and ink. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const A = root.CinderAtlas;
  if (!A) return;

  const css = `
#atlasPanel{position:fixed;inset:80px 14px 34px 14px;z-index:525;display:none;flex-direction:column;background:var(--ui-panel-solid,#f6f8f7);
 border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;box-shadow:0 6px 30px rgba(0,0,0,.28);color:var(--ui-ink,#24343b);font:11px/1.4 var(--ui-font,system-ui)}
#atlasPanel .at-bar{display:flex;align-items:center;gap:6px;padding:6px 8px;border-bottom:1px solid var(--ui-line,#c3cfc8);flex-wrap:wrap}
#atlasPanel .at-title{font:700 11px/1 var(--ui-mono,monospace);letter-spacing:.14em;margin-right:8px}
#atlasPanel .at-title i{font-style:normal;font-weight:400;color:var(--ui-ink-3,#71858d);letter-spacing:.06em}
#atlasPanel button{font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.08em;padding:5px 7px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;
 background:transparent;color:var(--ui-ink-2,#4d626b);cursor:pointer}
#atlasPanel button.on{background:var(--ui-accent-soft,#e3ecdf);color:var(--ui-ink,#24343b);border-color:var(--ui-accent,#5c7d52)}
#atlasPanel .at-sp{flex:1}
#atlasPanel .at-ledger{flex:1;min-height:0;display:none;overflow:hidden}
#atlasPanel .at-gap{width:10px}
#atlasPanel .at-wrap{position:relative;flex:1;min-height:0;overflow:hidden;background:#d9e8f0;cursor:grab}
#atlasPanel .at-wrap.drag{cursor:grabbing}
#atlasPanel canvas{position:absolute;inset:0;width:100%;height:100%}
#atlasPanel .at-read{padding:5px 10px;border-top:1px solid var(--ui-line,#c3cfc8);font:10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b);
 white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:14px}
html.cv-night #atlasPanel .at-wrap canvas{filter:brightness(.78) contrast(1.05)}
#atlasBtn{font:600 10px/1 var(--ui-mono,monospace);letter-spacing:.12em}
#atlasLine{font:10px/1.2 var(--ui-mono,monospace);letter-spacing:.04em;color:var(--ui-ink-2,#9aa9a5);cursor:pointer;white-space:nowrap;max-width:34vw;overflow:hidden;text-overflow:ellipsis}
#atlasLine:hover{color:var(--ui-ink,#e4e6dc);text-decoration:underline}`;

  /* ---- the paper and the ink -------------------------------------------------------------------------------------- */
  const hex = (h        ) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  /* tints by height, the ones atlases have used since the nineteenth century: greens low, yellows and browns up, grey and
     white for rock and ice; the sea paler shallow */
  const HYP                       = ([[-60, '#a7cbe2'], [-20, '#b6d5e8'], [-5, '#c8e0ee'], [-0.5, '#d4e8f1'], [-0.49, '#cbe3bd'], [40, '#cfe5b7'], [100, '#dcebbb'],
    [180, '#e9ecbd'], [280, '#f0e6b1'], [420, '#ecd8a0'], [700, '#e2c58c'], [1100, '#d4ac7c'], [1600, '#c49577'], [2100, '#b38b7e'], [2600, '#bdb3ad'],
    [3100, '#dedbd8'], [3800, '#f4f3f1']]                      ).map(([z, c]) => [z, hex(c)]);
  function tint(z        , out          )       {
    if (z <= HYP[0][0]) { const c = HYP[0][1]; out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; return; }
    for (let i = 0; i < HYP.length - 1; i++) if (z <= HYP[i + 1][0]) {
      const a = HYP[i], b = HYP[i + 1], t = (z - a[0]) / (b[0] - a[0]);
      out[0] = a[1][0] + (b[1][0] - a[1][0]) * t; out[1] = a[1][1] + (b[1][1] - a[1][1]) * t; out[2] = a[1][2] + (b[1][2] - a[1][2]) * t; return;
    }
    const c = HYP[HYP.length - 1][1]; out[0] = c[0]; out[1] = c[1]; out[2] = c[2];
  }
  /* what grows and what is built, laid over the tint at its strength */
  const COVER                                   = {
    glacier: ['#f8fbfd', 0.92], rock: ['#b8b1a9', 0.32], alpine: ['#cbd8a2', 0.22], conifer: ['#4c7748', 0.5], mixed: ['#6c975a', 0.44],
    broadleaf: ['#82a967', 0.42], vineyard: ['#a8865a', 0.42], fields: ['#f1ecc9', 0.12], steppe: ['#e3d59b', 0.36], meadow: ['#bdd89e', 0.26],
    marsh: ['#8db8a6', 0.5], dunes: ['#f0e2b2', 0.88], polder: ['#cde6bd', 0.42], flats: ['#ddd6b6', 0.66], town: ['#c97b5f', 0.72],
    pits: ['#5a524b', 0.66], lake: ['#a9cfe6', 1], lagoon: ['#b1d4e6', 1], river: ['#a9cfe6', 0.9], sea: ['', 0]
  };
  const INK = { water: '#2f6fa8', waterName: '#2b5f92', road: '#b8513a', rail: '#1d1d1b', place: '#2a2723', line: '#8b2b22', region: '#6e5a43', grid: 'rgba(60,70,80,.32)' };
  const SERIF = 'Georgia,"Times New Roman",serif';

  /* ---- state ------------------------------------------------------------------------------------------------------ */
  let panel                        = null, wrap                        = null, cv                           = null, read                        = null;
  let sheetKey = 'vir';
  const view = { cx: 0, cy: -40, s: 0.6 };   // the sheet's km at the centre, and pixels a km
  const layers                          = { relief: true, cover: true, water: true, roads: true, places: true, names: true, grid: true };
  let base                           = null, baseView                                                                     = null;
  let pending = 0, mark                                                 = null;
  /* The Vir line 7.34: things drawn over the map that move (the world's trains), on a canvas of their own so that the
     map under them is not drawn again for every frame; and clicks on the map, for whoever wants them */
  let ov                           = null, down                  = null;
  const overlays        = [], clicks        = [];
  /* (Tankers aloft) the boxes the map's own names took in its last drawing, so an overlay's names can keep off them */
  let inkBoxes             = [];

  function el(t        , cls         , txt         )      { const n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  const sh = () => A.sheet(sheetKey);
  const toPx = (x        , y        , w        , h        ) => [w / 2 + (x - view.cx) * view.s, h / 2 - (y - view.cy) * view.s];
  const toKm = (px        , py        , w        , h        ) => [view.cx + (px - w / 2) / view.s, view.cy - (py - h / 2) / view.s];

  /* ---- the relief: one pass over every pixel ---------------------------------------------------------------------- */
  function drawBase(w        , h        )       {
    const S = sh(); if (!S) return;
    const dpr = Math.min(2, root.devicePixelRatio || 1), W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(h * dpr));
    if (!base) base = document.createElement('canvas');
    base.width = W; base.height = H;
    const g = base.getContext('2d') , img = g.createImageData(W, H), px = img.data;
    const G = S.grid, E = S.elev, CV = S.cover, keys = S.coverKeys, GW = G.W, GH = G.H;
    const covCol = keys.map((k        ) => COVER[k] && COVER[k][0] ? [hex(COVER[k][0]), COVER[k][1]] : null);
    const isSea = keys.indexOf('sea'), s = view.s * dpr, FLATS = keys.indexOf('flats');
    /* water by cell: the sea, lakes and the lagoon (the river is drawn as a line over the relief) */
    if (!(S       ).wm) { const m = new Float32Array(GW * GH); for (let i = 0; i < m.length; i++) { const kk = keys[CV[i]]; m[i] = kk === 'sea' || kk === 'lake' || kk === 'lagoon' ? 1 : 0; } (S       ).wm = m; }
    const WM               = (S       ).wm;
    /* the light from the north-west at 45 degrees; the relief exaggerated more the smaller the scale, as atlases do */
    const ex = Math.max(1.6, Math.min(9, 7 / Math.sqrt(view.s))), e = Math.max(0.35, 0.6 / view.s);
    const col = [0, 0, 0];
    const zLin = (x        , y        ) => {
      const fx = (x - G.x0) / G.cell - 0.5, fy = (G.y1 - y) / G.cell - 0.5;
      const c = fx < 0 ? 0 : fx > GW - 2 ? GW - 2 : Math.floor(fx), r = fy < 0 ? 0 : fy > GH - 2 ? GH - 2 : Math.floor(fy);
      const u = Math.min(1, Math.max(0, fx - c)), v = Math.min(1, Math.max(0, fy - r)), i = r * GW + c;
      return (E[i] * (1 - u) + E[i + 1] * u) * (1 - v) + (E[i + GW] * (1 - u) + E[i + GW + 1] * u) * v;
    };
    /* closer in, a cubic through four cells each way (Catmull-Rom), so the relief is a smooth surface and not facets */
    const cub = (p0        , p1        , p2        , p3        , t        ) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
    const zCub = (x        , y        ) => {
      const fx = (x - G.x0) / G.cell - 0.5, fy = (G.y1 - y) / G.cell - 0.5;
      const c = fx < 1 ? 1 : fx > GW - 3 ? GW - 3 : Math.floor(fx), r = fy < 1 ? 1 : fy > GH - 3 ? GH - 3 : Math.floor(fy);
      const u = Math.min(1, Math.max(0, fx - c)), v = Math.min(1, Math.max(0, fy - r));
      let i = (r - 1) * GW + c;
      const r0 = cub(E[i - 1], E[i], E[i + 1], E[i + 2], u); i += GW;
      const r1 = cub(E[i - 1], E[i], E[i + 1], E[i + 2], u); i += GW;
      const r2 = cub(E[i - 1], E[i], E[i + 1], E[i + 2], u); i += GW;
      const r3 = cub(E[i - 1], E[i], E[i + 1], E[i + 2], u);
      return cub(r0, r1, r2, r3, v);
    };
    const zAt = view.s > 1.8 ? zCub : zLin;
    for (let py = 0; py < H; py++) {
      const y = view.cy - (py + 0.5 - H / 2) / s;
      for (let qx = 0; qx < W; qx++) {
        const x = view.cx + (qx + 0.5 - W / 2) / s, o = (py * W + qx) * 4;
        const c = Math.floor((x - G.x0) / G.cell), r = Math.floor((G.y1 - y) / G.cell);
        if (c < 0 || r < 0 || c >= GW || r >= GH) { px[o] = 214; px[o + 1] = 226; px[o + 2] = 232; px[o + 3] = 255; continue; }
        /* a wood's edge is not the edge of a 2 km cell: the cover is looked up a little off the point, by a wavy field, so
           its boundaries come out ragged as real ones are (water and the sea are not moved) */
        const jx = G.cell * 0.44 * (Math.sin(x * 2.3 + y * 1.1) * 0.55 + Math.sin(x * 5.3 - y * 3.7) * 0.3 + Math.sin(x * 11.1 + y * 9.7) * 0.15);
        const jy = G.cell * 0.44 * (Math.sin(y * 2.1 - x * 1.4) * 0.55 + Math.sin(y * 4.9 + x * 3.3) * 0.3 + Math.sin(y * 10.3 - x * 8.9) * 0.15);
        const cj = Math.floor((x + jx - G.x0) / G.cell), rj = Math.floor((G.y1 - y - jy) / G.cell);
        const k0 = CV[r * GW + c], kj = cj >= 0 && rj >= 0 && cj < GW && rj < GH ? CV[rj * GW + cj] : k0;
        /* the shore: where the water's share of the four nearest cells, blended, passes a half, so a coast is a smooth line and
           not the stair of its cells; a cell of sea on the land's side of that line is the beach */
        const fx = (x - G.x0) / G.cell - 0.5, fy = (G.y1 - y) / G.cell - 0.5, c0 = Math.max(0, Math.min(GW - 2, Math.floor(fx))), r0 = Math.max(0, Math.min(GH - 2, Math.floor(fy)));
        const u = Math.min(1, Math.max(0, fx - c0)), v = Math.min(1, Math.max(0, fy - r0)), q = r0 * GW + c0;
        const wf = (WM[q] * (1 - u) + WM[q + 1] * u) * (1 - v) + (WM[q + GW] * (1 - u) + WM[q + GW + 1] * u) * v;
        const wet = wf > 0.5, cellWet = WM[r * GW + c] > 0;
        let k = wet ? (cellWet ? k0 : isSea) : cellWet ? FLATS : (kj === isSea || WM[(rj >= 0 && rj < GH && cj >= 0 && cj < GW ? rj * GW + cj : r * GW + c)] > 0 ? k0 : kj);
        if (!wet && cellWet) k = FLATS;
        const z = zAt(x, y);
        if (layers.relief) tint(wet && z > -0.5 ? -1 : z, col); else { col[0] = 240; col[1] = 238; col[2] = 228; }
        if (wet && (k === isSea || keys[k] === 'sea')) { if (!layers.relief) { col[0] = 214; col[1] = 230; col[2] = 238; } }
        else if (wet) { const t = covCol[k]; if (t) { const a = t[1]          , tc = t[0]            ; col[0] += (tc[0] - col[0]) * a; col[1] += (tc[1] - col[1]) * a; col[2] += (tc[2] - col[2]) * a; } }
        else {
          const cc = layers.cover ? covCol[k] : null;
          if (cc) { const a = cc[1]          , t = cc[0]            ; col[0] += (t[0] - col[0]) * a; col[1] += (t[1] - col[1]) * a; col[2] += (t[2] - col[2]) * a; }
          if (layers.relief) {
            const zx = (zAt(x + e, y) - zAt(x - e, y)) / (2 * e * 1000) * ex, zy = (zAt(x, y + e) - zAt(x, y - e)) / (2 * e * 1000) * ex;
            const L = Math.sqrt(zx * zx + zy * zy + 1), sh2 = (zx * 0.5 - zy * 0.5 + 0.7071) / L / 0.7071;
            const f = 0.58 + 0.42 * sh2;
            col[0] *= f; col[1] *= f; col[2] *= f;
          }
        }
        px[o] = col[0] > 255 ? 255 : col[0]; px[o + 1] = col[1] > 255 ? 255 : col[1]; px[o + 2] = col[2] > 255 ? 255 : col[2]; px[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    baseView = { cx: view.cx, cy: view.cy, s: view.s, w, h };
  }

  /* ---- the ink: water, roads, rail, places, names, the graticule, the scale ---------------------------------------- */
  function line(g                          , pts            , w        , h        )       {
    g.beginPath();
    for (let i = 0; i < pts.length; i++) { const [a, b] = toPx(pts[i][0], pts[i][1], w, h); if (i) g.lineTo(a, b); else g.moveTo(a, b); }
  }
  function onScreen(pts            , w        , h        )          {
    for (let i = 0; i < pts.length; i += 4) { const [a, b] = toPx(pts[i][0], pts[i][1], w, h); if (a > -50 && b > -50 && a < w + 50 && b < h + 50) return true; }
    return false;
  }
                                              
  function fits(boxes       , b     )          { for (const o of boxes) if (b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) return false; return true; }
  /* a name along a line: set at the point where the line runs straightest, turned to read left to right */
  function nameAlong(g                          , pts            , text        , w        , h        , boxes       , font        , colour        , at = 0.5)       {
    if (pts.length < 2) return;
    const scr = pts.map(p => toPx(p[0], p[1], w, h));
    const i0 = Math.max(1, Math.min(scr.length - 2, Math.floor(scr.length * at)));
    let best = -1, bs = Infinity;
    for (let i = Math.max(1, i0 - 20); i < Math.min(scr.length - 1, i0 + 20); i++) {
      const [a, b] = scr[i]; if (a < 20 || b < 20 || a > w - 20 || b > h - 20) continue;
      const d1 = Math.atan2(scr[i][1] - scr[i - 1][1], scr[i][0] - scr[i - 1][0]), d2 = Math.atan2(scr[i + 1][1] - scr[i][1], scr[i + 1][0] - scr[i][0]);
      const bend = Math.abs(Math.atan2(Math.sin(d2 - d1), Math.cos(d2 - d1))) + Math.abs(i - i0) * 0.01;
      if (bend < bs) { bs = bend; best = i; }
    }
    if (best < 0) return;
    let ang = Math.atan2(scr[best + 1][1] - scr[best - 1][1], scr[best + 1][0] - scr[best - 1][0]);
    if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
    g.font = font; const tw = g.measureText(text).width, [cx2, cy2] = scr[best];
    const box      = [cx2 - tw / 2 - 2, cy2 - tw / 2 - 2, cx2 + tw / 2 + 2, cy2 + tw / 2 + 2];
    if (Math.abs(Math.sin(ang)) < 0.5) { box[1] = cy2 - 8; box[3] = cy2 + 8; }
    if (!fits(boxes, box)) return;
    boxes.push(box);
    g.save(); g.translate(cx2, cy2); g.rotate(ang); g.fillStyle = colour; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.72)'; g.strokeText(text, 0, -4); g.fillText(text, 0, -4); g.restore();
  }
  function symbol(g                          , p     , x        , y        )         {
    const big = p.pop >= 100000, mid = p.pop >= 10000;
    g.lineWidth = 1;
    switch (p.kind) {
      case 'line': {   /* a star fort: the Line's towns */
        g.fillStyle = INK.line; g.beginPath();
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? 2.4 : 5.2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
        g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill(); return 6;
      }
      case 'works': g.fillStyle = INK.place; g.fillRect(x - 5, y - 2, 10, 5); g.beginPath(); g.moveTo(x - 5, y - 2); g.lineTo(x - 2, y - 6); g.lineTo(x - 2, y - 2); g.lineTo(x + 1, y - 6); g.lineTo(x + 1, y - 2); g.fill(); return 6;
      case 'airfield': g.strokeStyle = INK.place; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, y + 3); g.lineTo(x + 6, y - 3); g.moveTo(x - 2, y - 5); g.lineTo(x + 2, y + 5); g.stroke(); return 7;
      case 'fort': g.fillStyle = INK.line; g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; g.lineTo(x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5); } g.closePath(); g.fill(); return 5;
      case 'pass': g.strokeStyle = INK.place; g.lineWidth = 1.4; g.beginPath(); g.arc(x - 6, y, 5, -0.6, 0.6); g.stroke(); g.beginPath(); g.arc(x + 6, y, 5, Math.PI - 0.6, Math.PI + 0.6); g.stroke(); return 5;
      case 'tunnel': g.strokeStyle = INK.rail; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y + 2, 4, Math.PI, 0); g.stroke(); return 5;
      case 'port': g.fillStyle = INK.place; g.fillRect(x - 4.5, y - 4.5, 9, 9); g.fillStyle = '#fff'; g.fillRect(x - 2, y - 2, 4, 4); return 6;
      case 'pit': g.fillStyle = INK.place; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 5, y + 4); g.lineTo(x - 5, y + 4); g.closePath(); g.fill(); return 6;
      case 'gorge': case 'dunes': return 0;
      default:
        if (p.grown) { g.fillStyle = INK.place; g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill(); return 2; }
        g.fillStyle = INK.place; g.beginPath(); g.arc(x, y, big ? 5 : mid ? 3.8 : 2.8, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, big ? 2.4 : mid ? 1.6 : 1, 0, Math.PI * 2); g.fill(); return big ? 6 : 4;
    }
  }
  function drawInk(g                          , w        , h        )       {
    const S = sh(); if (!S) return;
    const boxes        = [], s = view.s; inkBoxes = boxes;
    /* water */
    if (layers.water) {
      g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK.water;
      const minQ = s < 0.9 ? 40 : s < 2 ? 12 : 0;
      for (const t of S.streams) { if (t.q < minQ || !onScreen(t.pts, w, h)) continue; g.lineWidth = Math.max(0.5, Math.min(2.6, 0.35 + 0.28 * Math.log2(t.q + 1))) * Math.min(2, Math.max(0.8, s / 1.2)); line(g, t.pts, w, h); g.stroke(); }
      for (const t of S.headstreams) { g.lineWidth = 1.4 * Math.min(2, Math.max(0.8, s / 1.2)); line(g, t.pts, w, h); g.stroke(); }
      /* the Vir, as wide as it is wherever the scale lets it be */
      const P = S.river.pts;
      for (let i = 0; i < P.length - 1; i++) {
        const [a, b] = toPx(P[i][0], P[i][1], w, h), [c, d] = toPx(P[i + 1][0], P[i + 1][1], w, h);
        if ((a < -20 && c < -20) || (b < -20 && d < -20) || (a > w + 20 && c > w + 20) || (b > h + 20 && d > h + 20)) continue;
        g.lineWidth = Math.max(1.9 + Math.log2(P[i][3] + 1) * 0.16, P[i][4] / 1000 * s); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
      }
    }
    /* roads under the railway */
    if (layers.roads) {
      g.strokeStyle = INK.road; g.lineWidth = s < 1.5 ? 0.8 : 1.4;
      for (const r of S.roads) { if (!onScreen(r.pts, w, h)) continue; line(g, r.pts, w, h); g.stroke(); }
      for (const r of S.rail) {
        if (!onScreen(r.pts, w, h)) continue;
        if (r.kind === 'tunnel') { g.strokeStyle = INK.rail; g.lineWidth = 1.4; g.setLineDash([3, 3]); line(g, r.pts, w, h); g.stroke(); g.setLineDash([]); continue; }
        const wd = r.kind === 'main' ? (s < 1.5 ? 2.4 : 3.4) : (s < 1.5 ? 1.6 : 2.4);
        g.strokeStyle = INK.rail; g.lineWidth = wd; line(g, r.pts, w, h); g.stroke();
        g.strokeStyle = '#fff'; g.lineWidth = wd - 1.4; g.setLineDash([5, 5]); line(g, r.pts, w, h); g.stroke(); g.setLineDash([]);
      }
    }
    /* the graticule: every degree at the sheet's scale, every half or tenth closer in, with its numbers at the frame */
    if (layers.grid) {
      const step = s < 1.6 ? 1 : s < 5 ? 0.5 : s < 14 ? 1 / 6 : 1 / 12;
      const ll = (px        , py        ) => { const k = toKm(px, py, w, h); return A.toLatLon(sheetKey, k[0], k[1]); };
      const c0 = ll(0, h), c1 = ll(w, 0), c2 = ll(0, 0), c3 = ll(w, h);
      const lat0 = Math.min(c0.lat, c3.lat) - 1, lat1 = Math.max(c1.lat, c2.lat) + 1, lon0 = Math.min(c0.lon, c2.lon) - 1, lon1 = Math.max(c1.lon, c3.lon) + 1;
      g.strokeStyle = INK.grid; g.lineWidth = 0.8; g.fillStyle = 'rgba(40,50,60,.75)'; g.font = '10px ' + SERIF;
      const fmt = (v        , pos        , neg        ) => { const a = Math.abs(v), d = Math.floor(a + 1e-9), m = Math.round((a - d) * 60); return d + '°' + (m ? String(m).padStart(2, '0') + '′' : '') + (v >= 0 ? pos : neg); };
      for (let la = Math.ceil(lat0 / step) * step; la <= lat1; la += step) {
        g.beginPath(); let first = true, lab                  = null;
        for (let lo = lon0; lo <= lon1; lo += (lon1 - lon0) / 60) { const q = A.fromLatLon(sheetKey, la, lo), [a, b] = toPx(q.x, q.y, w, h); if (first) g.moveTo(a, b); else g.lineTo(a, b); first = false; if (a >= 0 && a < 60 && b > 10 && b < h - 10) lab = [a, b]; }
        g.stroke(); if (lab) { g.textAlign = 'left'; g.fillText(fmt(la, 'N', 'S'), 3, lab[1] - 3); }
      }
      for (let lo = Math.ceil(lon0 / step) * step; lo <= lon1; lo += step) {
        g.beginPath(); let first = true, lab                  = null;
        for (let la = lat0; la <= lat1; la += (lat1 - lat0) / 60) { const q = A.fromLatLon(sheetKey, la, lo), [a, b] = toPx(q.x, q.y, w, h); if (first) g.moveTo(a, b); else g.lineTo(a, b); first = false; if (b > h - 40 && b <= h && a > 30 && a < w - 30) lab = [a, b]; }
        g.stroke(); if (lab) { g.textAlign = 'center'; g.fillText(fmt(lo, 'E', 'W'), lab[0], h - 4); }
      }
    }
    /* places, biggest first; a village only once the scale has room for it */
    const ps = S.places.slice().sort((a     , b     ) => (b.grown ? 0 : 1) - (a.grown ? 0 : 1) || b.pop - a.pop);
    if (layers.places) for (const p of ps) {
      if (p.grown && s < 2.2) continue;
      if (!p.grown && p.kind === 'valley' && p.pop < 1000 && s < 1) continue;
      const [x, y] = toPx(p.x, p.y, w, h); if (x < -10 || y < -10 || x > w + 10 || y > h + 10) continue;
      const r = symbol(g, p, x, y);
      if (!layers.names) continue;
      if (p.grown && s < 4.5) continue;
      const big = p.pop >= 100000, mid = p.pop >= 10000 || p.kind === 'line';
      const size = big ? 14 : mid ? 12 : p.grown ? 10 : 11;
      const font = (p.kind === 'gorge' || p.kind === 'pass' || p.kind === 'dunes' ? 'italic ' : big ? 'bold ' : '') + size + 'px ' + SERIF;
      g.font = font;
      const label = p.alt && s >= 1.4 ? p.name + ' (' + p.alt + ')' : p.name, tw = g.measureText(label).width;
      const tries        = [[x + r + 2, y - size / 2, x + r + 2 + tw, y + size / 2], [x - r - 2 - tw, y - size / 2, x - r - 2, y + size / 2], [x - tw / 2, y - r - 2 - size, x + tw / 2, y - r - 2], [x - tw / 2, y + r + 2, x + tw / 2, y + r + 2 + size]];
      for (const b of tries) {
        if (b[0] < 2 || b[2] > w - 2 || b[1] < 2 || b[3] > h - 2 || !fits(boxes, b)) continue;
        boxes.push(b);
        g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.75)';
        g.fillStyle = p.kind === 'line' || p.kind === 'fort' ? INK.line : INK.place;
        g.strokeText(label, b[0], (b[1] + b[3]) / 2); g.fillText(label, b[0], (b[1] + b[3]) / 2);
        break;
      }
    }
    /* names of the water and the land */
    if (layers.names) {
      for (const at of [0.08, 0.3, 0.55, 0.8]) nameAlong(g, S.river.pts, 'the Vir', w, h, boxes, 'italic ' + (s < 1 ? 13 : 15) + 'px ' + SERIF, INK.waterName, at);
      if (layers.water) for (const t of S.streams.concat(S.headstreams)) if (t.name && (t.q || 30) > (s < 1 ? 60 : 0) && onScreen(t.pts, w, h)) nameAlong(g, t.pts, t.name, w, h, boxes, 'italic 11px ' + SERIF, INK.waterName, 0.45);
      const REG                                     = [['THE FOUR VALLEYS', -40, -520, 0], ['THE LOW VALLEY', 30, -395, 1.3], ['THE FORELAND', 95, -235, 0], ['THE BASIN', -70, -130, 0],
        ['THE LINE', 70, 250, 0], ['THE LOWER VIR', -60, 395, 0], ['ZARECHYE', 200, 40, 0], ['PORECHYE', -200, 200, 0], ['THE GREY SEA', 20, 500, 0], ['THE ZALIV', 100, 434, 2.5]];
      for (const [t, x0, y0, minS] of REG) {
        if (s < minS) continue;
        const [x, y] = toPx(x0, y0, w, h); if (x < 0 || y < 0 || x > w || y > h) continue;
        const sea = t === 'THE GREY SEA' || t === 'THE ZALIV', country = t === 'ZARECHYE' || t === 'PORECHYE';
        g.font = (sea ? 'italic ' : '') + (country ? 18 : 13) + 'px ' + SERIF; (g       ).letterSpacing = country ? '6px' : '3px';
        const tw = g.measureText(t).width, b      = [x - tw / 2, y - 10, x + tw / 2, y + 10];
        if (!fits(boxes, b)) { (g       ).letterSpacing = '0px'; continue; }
        boxes.push(b); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.6)';
        g.fillStyle = sea ? INK.waterName : country ? 'rgba(110,90,67,.85)' : INK.region; g.strokeText(t, x, y); g.fillText(t, x, y);
        (g       ).letterSpacing = '0px';
      }
    }
    /* the battles kept in the ledger, where they were fought: two crossed strokes, and the day when there is room */
    if (layers.places && root.CinderLedger) {
      for (const e of root.CinderLedger.list()) {
        const Wh = e.atlas && e.atlas.where; if (!Wh || Wh.sheet !== sheetKey || Wh.x == null) continue;
        const [bx, by] = toPx(Wh.x, Wh.y, w, h); if (bx < -10 || by < -10 || bx > w + 10 || by > h + 10) continue;
        g.strokeStyle = '#7a1d17'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 5, by - 5); g.lineTo(bx + 5, by + 5); g.moveTo(bx + 5, by - 5); g.lineTo(bx - 5, by + 5); g.stroke();
        if (s >= 3) { const t = e.atlas.when.d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][e.atlas.when.m - 1] + ', ' + e.atlas.when.label.split(', ')[1].split(' · ')[0].replace("the war's ", 'yr '); g.font = 'italic 10px ' + SERIF; const tw = g.measureText(t).width, b      = [bx + 7, by - 12, bx + 9 + tw, by - 1]; if (fits(boxes, b)) { boxes.push(b); g.fillStyle = '#7a1d17'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, bx + 8, by - 6); } }
      }
    }
    /* a point asked to be shown (a battle's place, from piece 3) */
    if (mark) {
      const [x, y] = toPx(mark.x, mark.y, w, h);
      g.strokeStyle = '#c0281c'; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x - 5, y); g.moveTo(x + 5, y); g.lineTo(x + 14, y); g.moveTo(x, y - 14); g.lineTo(x, y - 5); g.moveTo(x, y + 5); g.lineTo(x, y + 14); g.stroke();
      g.font = 'bold 12px ' + SERIF; g.fillStyle = '#c0281c'; g.textAlign = 'left'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.8)';
      g.strokeText(mark.label, x + 16, y - 10); g.fillText(mark.label, x + 16, y - 10);
    }
    /* the scale bar */
    {
      const kmPer = 140 / s, nice = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500].find(n => n >= kmPer * 0.6) || 500, L = nice * s;
      const x0 = 14, y0 = h - 22;
      g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x0 - 6, y0 - 16, L + 52, 30);
      for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#fff' : '#222'; g.fillRect(x0 + k * L / 4, y0, L / 4, 5); }
      g.strokeStyle = '#222'; g.lineWidth = 1; g.strokeRect(x0, y0, L, 5);
      g.fillStyle = '#222'; g.font = '10px ' + SERIF; g.textAlign = 'left'; g.fillText('0', x0 - 2, y0 - 5); g.textAlign = 'center'; g.fillText(nice + ' km', x0 + L, y0 - 5);
    }
  }

  /* ---- the planet: the Equal Earth projection (Savric, Patterson and Jenny 2018), true to area, with the sheet drawn on it */
  let mode                               = 'sheet';
  let ledgerHost                        = null;
  const wv = { X: 0.6, Y: 0.55, k: 260 };   // the projection's units at the centre, and pixels a unit
  const EA1 = 1.340264, EA2 = -0.081106, EA3 = 0.000893, EA4 = 0.003796, EM = Math.sqrt(3) / 2;
  function eeFwd(lon        , lat        )           {
    const l = lon * Math.PI / 180, th = Math.asin(EM * Math.sin(lat * Math.PI / 180)), t2 = th * th, t6 = t2 * t2 * t2;
    return [2 * Math.sqrt(3) / 3 * l * Math.cos(th) / (EA1 + 3 * EA2 * t2 + t6 * (7 * EA3 + 9 * EA4 * t2)), th * (EA1 + EA2 * t2 + t6 * (EA3 + EA4 * t2))];
  }
  function eeInv(x        , y        )                  {
    let th = y;
    for (let i = 0; i < 8; i++) { const t2 = th * th, t6 = t2 * t2 * t2, f = th * (EA1 + EA2 * t2 + t6 * (EA3 + EA4 * t2)) - y, d = EA1 + 3 * EA2 * t2 + t6 * (7 * EA3 + 9 * EA4 * t2); th -= f / d; }
    const t2 = th * th, t6 = t2 * t2 * t2, s = Math.sin(th) / EM; if (Math.abs(s) > 1) return null;
    const lon = x * (EA1 + 3 * EA2 * t2 + t6 * (7 * EA3 + 9 * EA4 * t2)) / (2 * Math.sqrt(3) / 3 * Math.cos(th)) * 180 / Math.PI;
    return Math.abs(lon) > 180 ? null : [lon, Math.asin(s) * 180 / Math.PI];
  }
  const wPx = (lon        , lat        , w        , h        ) => { const [x, y] = eeFwd(lon, lat); return [w / 2 + (x - wv.X) * wv.k, h / 2 - (y - wv.Y) * wv.k]; };
  const CLIMCOL                         = { ice: '#f4f7f9', tundra: '#b9c2a8', boreal: '#5f8358', temperate: '#86ab69', steppe: '#d8cf98', desert: '#ead8a6',
    mediterranean: '#a9b273', subtropical: '#6fa35e', savanna: '#c8c27a', rainforest: '#3f7f46', mountain: '#a9988a',
    /* the tropical mountains' belts and a high plain's floor (the broken south, 7.37.7): the forest in the cloud darker and
       bluer than the lowland's, the wet high grass and the dry, the salt nearly white, a lake as water */
    cloudforest: '#2f6b5a', paramo: '#9db88a', puna: '#bfae7c', salt: '#f3f0e6', lake: '#9cc3dc',
    /* a river's flood plain: forest standing in the flood, teal under its green; open marsh, pale water-green */
    floodforest: '#3f7563', marsh: '#86b3a3' };
  let wbase                           = null, wbaseView      = null;
  function drawWorldBase(w        , h        )       {
    const P = A.planet(); if (!P) return;
    const dpr = Math.min(2, root.devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(h * dpr);
    /* the land, from the coasts as lines: drawn once as a mask, so the shore is crisp at any scale */
    const mask = document.createElement('canvas'); mask.width = W; mask.height = H;
    const mg = mask.getContext('2d') ; mg.setTransform(dpr, 0, 0, dpr, 0, 0); mg.fillStyle = '#000';
    for (const C of P.coasts) { mg.beginPath(); C.pts.forEach((p          , i        ) => { const [a, b] = wPx(p[0], p[1], w, h); if (i) mg.lineTo(a, b); else mg.moveTo(a, b); }); mg.closePath(); mg.fill(); }
    for (const I of P.islands) for (let n = 0; n < I.n; n++) {
      const a = (((n * 2654435761) >>> 0) % 1000) / 1000 * Math.PI * 2, d = I.spread * Math.sqrt((((n * 40503 + 7) >>> 0) % 1000) / 1000);
      const [px, py] = wPx(I.at[0] + Math.cos(a) * d, I.at[1] + Math.sin(a) * d * 0.6, w, h); mg.beginPath(); mg.arc(px, py, Math.max(1.2, I.r * wv.k / 57), 0, Math.PI * 2); mg.fill();
    }
    const md = mg.getImageData(0, 0, W, H).data;
    if (!wbase) wbase = document.createElement('canvas');
    wbase.width = W; wbase.height = H;
    const g = wbase.getContext('2d') , img = g.createImageData(W, H), px = img.data;
    const E = P.elevGrid, CL = P.climGrid, keys = P.climateKeys, GW = P.W, GH = P.H, res = P.res;
    const cols = keys.map((k        ) => CLIMCOL[k] ? hex(CLIMCOL[k]) : null);
    const zAt = (lon        , lat        ) => { const fx = (lon + 180) / res - 0.5, fy = (90 - lat) / res - 0.5; const c = Math.floor(fx), r = Math.max(0, Math.min(GH - 2, Math.floor(fy))), u = fx - c, v = Math.max(0, Math.min(1, fy - r)); const c0 = (c + GW) % GW, c1 = (c + 1 + GW) % GW; return (E[r * GW + c0] * (1 - u) + E[r * GW + c1] * u) * (1 - v) + (E[(r + 1) * GW + c0] * (1 - u) + E[(r + 1) * GW + c1] * u) * v; };
    const col = [0, 0, 0], ex = 14;
    for (let py = 0; py < H; py++) for (let qx = 0; qx < W; qx++) {
      const o = (py * W + qx) * 4, X = wv.X + (qx + 0.5 - W / 2) / (wv.k * dpr), Y = wv.Y - (py + 0.5 - H / 2) / (wv.k * dpr), ll = eeInv(X, Y);
      if (!ll) { px[o] = 238; px[o + 1] = 240; px[o + 2] = 242; px[o + 3] = 255; continue; }
      const lon = ll[0], lat = ll[1], z = zAt(lon, lat), isLand = md[o + 3] > 127;
      if (!isLand) {
        const t = Math.max(0, Math.min(1, -Math.min(z, -1) / 5000));
        col[0] = 196 - 80 * t; col[1] = 222 - 64 * t; col[2] = 238 - 40 * t;
      } else {
        /* the climate's colour blended between the four nearest cells, so the belts shade into one another as they do */
        const fx = (lon + 180) / res - 0.5, fy = (90 - lat) / res - 0.5, c0 = Math.floor(fx), r0 = Math.max(0, Math.min(GH - 2, Math.floor(fy))), u = fx - c0, v = Math.max(0, Math.min(1, fy - r0));
        const tmp = [0, 0, 0], dflt = cols[keys.indexOf('temperate')];
        for (const [dc, dr, wgt] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]              ) {
          const k2 = CL[(r0 + dr) * GW + ((c0 + dc) % GW + GW) % GW], cl = keys[k2] === 'ocean' ? null : cols[k2], q = cl || dflt;
          tmp[0] += q[0] * wgt; tmp[1] += q[1] * wgt; tmp[2] += q[2] * wgt;
        }
        const cc = tmp;
        tint(Math.max(1, z), col);
        if (layers.cover && cc) { col[0] += (cc[0] - col[0]) * 0.62; col[1] += (cc[1] - col[1]) * 0.62; col[2] += (cc[2] - col[2]) * 0.62; }
        if (layers.relief) {
          const e2 = 0.6, zx = (zAt(lon + e2, lat) - zAt(lon - e2, lat)) / (2 * e2 * 111000 * Math.max(0.2, Math.cos(lat * Math.PI / 180))) * ex, zy = (zAt(lon, lat + e2) - zAt(lon, lat - e2)) / (2 * e2 * 111000) * ex;
          const L = Math.sqrt(zx * zx + zy * zy + 1), f = 0.6 + 0.4 * (zx * 0.5 - zy * 0.5 + 0.7071) / L / 0.7071;
          col[0] *= f; col[1] *= f; col[2] *= f;
        }
      }
      px[o] = col[0]; px[o + 1] = col[1]; px[o + 2] = col[2]; px[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    wbaseView = { ...wv, w, h };
  }
  function drawWorldInk(g                          , w        , h        )       {
    const P = A.planet(); if (!P) return;
    const boxes        = []; inkBoxes = boxes;
    /* the coasts, inked */
    g.strokeStyle = 'rgba(40,80,110,.7)'; g.lineWidth = 0.8;
    for (const C of P.coasts) { g.beginPath(); C.pts.forEach((p          , i        ) => { const [a, b] = wPx(p[0], p[1], w, h); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.closePath(); g.stroke(); }
    /* the rivers, each stretch as wide as the water it carries: a line's width grows with the log of the flow, so a
       stream of 100 m3/s is a hair and a great river of 20,000 a ribbon; wider as the map comes in */
    if (layers.water && P.rivers) {
      g.strokeStyle = 'rgba(52,104,150,.85)'; g.lineCap = 'round'; g.lineJoin = 'round';
      const zoom = Math.sqrt(wv.k / 260);
      for (const R of P.rivers) for (let j = 0; j < R.pts.length - 1; j++) {
        const [a, b] = wPx(R.pts[j][0], R.pts[j][1], w, h), [c, d] = wPx(R.pts[j + 1][0], R.pts[j + 1][1], w, h);
        g.lineWidth = Math.max(0.4, (0.3 + 0.55 * Math.log10(Math.max(1, R.q[j + 1] / 100))) * zoom);
        g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
      }
    }
    /* the graticule, every fifteen degrees; the equator stronger, the tropics and the polar circles dashed */
    if (layers.grid) {
      g.lineWidth = 0.7;
      for (let la = -75; la <= 75; la += 15) { g.strokeStyle = la === 0 ? 'rgba(60,70,80,.55)' : INK.grid; g.beginPath(); for (let lo = -180; lo <= 180; lo += 3) { const [a, b] = wPx(lo, la, w, h); if (lo === -180) g.moveTo(a, b); else g.lineTo(a, b); } g.stroke(); }
      for (const la of [23.44, -23.44, 66.56, -66.56]) { g.strokeStyle = 'rgba(60,70,80,.3)'; g.setLineDash([4, 4]); g.beginPath(); for (let lo = -180; lo <= 180; lo += 3) { const [a, b] = wPx(lo, la, w, h); if (lo === -180) g.moveTo(a, b); else g.lineTo(a, b); } g.stroke(); g.setLineDash([]); }
      g.strokeStyle = INK.grid;
      for (let lo = -180; lo <= 180; lo += 15) { g.beginPath(); for (let la = -90; la <= 90; la += 3) { const [a, b] = wPx(lo, la, w, h); if (la === -90) g.moveTo(a, b); else g.lineTo(a, b); } g.stroke(); }
    }
    /* the sheets: where the fine maps are */
    for (const S of P.sheets) {
      const G = S.grid, pts             = [], k = (x        , y        ) => { const ll = A.toLatLon(S.key, x, y); return wPx(ll.lon, ll.lat, w, h); };
      for (let t = 0; t <= 1; t += 0.05) pts.push(k(G.x0 + (G.x1 - G.x0) * t, G.y0)); for (let t = 0; t <= 1; t += 0.05) pts.push(k(G.x1, G.y0 + (G.y1 - G.y0) * t));
      for (let t = 0; t <= 1; t += 0.05) pts.push(k(G.x1 - (G.x1 - G.x0) * t, G.y1)); for (let t = 0; t <= 1; t += 0.05) pts.push(k(G.x0, G.y1 - (G.y1 - G.y0) * t));
      g.strokeStyle = '#b3261e'; g.lineWidth = 1.6; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke();
    }
    if (!layers.names) return;
    const label = (t        , x        , y        , font        , colour        , spacing = '0px') => {
      g.font = font; (g       ).letterSpacing = spacing; const tw = g.measureText(t).width, b      = [x - tw / 2, y - 8, x + tw / 2, y + 8];
      if (x < 0 || y < 0 || x > w || y > h || !fits(boxes, b)) { (g       ).letterSpacing = '0px'; return false; }
      boxes.push(b); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.65)'; g.fillStyle = colour;
      g.strokeText(t, x, y); g.fillText(t, x, y); (g       ).letterSpacing = '0px'; return true;
    };
    /* the lands the battles stand on, first */
    for (const L of P.lands) {
      const [x, y] = wPx(L.at[0], L.at[1], w, h);
      g.fillStyle = '#b3261e'; g.beginPath(); g.arc(x, y, 3.6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 1.4, 0, Math.PI * 2); g.fill();
      if (!label(L.name, x, y - 12, 'bold 12px ' + SERIF, '#7a1d17')) label(L.name, x, y + 13, 'bold 12px ' + SERIF, '#7a1d17');
    }
    if (wv.k > 300) for (const C of P.compact) { const [x, y] = wPx(C.at[0], C.at[1], w, h); label(C.name, x, y, 'italic 11px ' + SERIF, INK.place); }
    if (wv.k > 300 && P.bank) { const [x, y] = wPx(P.bank.at[0], P.bank.at[1], w, h); label(P.bank.name, x, y, 'italic 11px ' + SERIF, INK.waterName); }
    for (const n of P.names) {
      const [x, y] = wPx(n.at[0], n.at[1], w, h);
      if (n.kind === 'ocean') label(n.name, x, y, 'italic 14px ' + SERIF, INK.waterName, '5px');
      else if (n.kind === 'sea' && wv.k > 260) label(n.name, x, y, 'italic 12px ' + SERIF, INK.waterName);
      else if (n.kind === 'continent') label(n.name, x, y, '13px ' + SERIF, 'rgba(90,72,52,.85)', '4px');
      else if (n.kind === 'country' && wv.k > 420) label(n.name, x, y, '12px ' + SERIF, 'rgba(110,90,67,.9)', '3px');
    }
    /* the rivers' names close in, along the middle of each */
    if (wv.k > 420 && P.rivers) for (const R of P.rivers) { const p = R.pts[Math.floor(R.pts.length / 2)], [x, y] = wPx(p[0], p[1], w, h); label(R.name, x, y + 10, 'italic 11px ' + SERIF, INK.waterName); }
  }
  function worldReadout(ev            )       {
    if (!wrap || !read) return;
    const r = wrap.getBoundingClientRect(), X = wv.X + (ev.clientX - r.left - r.width / 2) / wv.k, Y = wv.Y - (ev.clientY - r.top - r.height / 2) / wv.k, ll = eeInv(X, Y);
    if (!ll) { read.textContent = ''; return; }
    const at = A.planetAt(ll[0], ll[1]), P = A.planet();
    const dms = (v        , pos        , neg        ) => { const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60); return d + '°' + String(m).padStart(2, '0') + '′' + (v >= 0 ? pos : neg); };
    let near = '', bd = Infinity;
    for (const L of P.lands) { const d = Math.hypot((L.at[0] - ll[0]) * Math.cos(ll[1] * Math.PI / 180), L.at[1] - ll[1]) * 111; if (d < bd) { bd = d; near = L.name; } }
    const onSheet = P.sheets.some((S     ) => { const q = A.fromLatLon(S.key, ll[1], ll[0]); return q && q.x > S.grid.x0 && q.x < S.grid.x1 && q.y > S.grid.y0 && q.y < S.grid.y1; });
    read.textContent = dms(ll[1], 'N', 'S') + ' ' + dms(ll[0], 'E', 'W') + ' · ' + (at.elev < 0 ? 'the sea, ' + (-at.elev) + ' m deep' : at.elev + ' m · ' + at.climate) + ' · ' + Math.round(bd) + ' km from ' + near + (onSheet ? ' · double-click for the sheet' : '');
  }
  function worldOnSheet(px        , py        )                {
    if (!wrap) return null;
    const ll = eeInv(wv.X + (px - wrap.clientWidth / 2) / wv.k, wv.Y - (py - wrap.clientHeight / 2) / wv.k), P = A.planet(); if (!ll || !P) return null;
    for (const S of P.sheets) { const q = A.fromLatLon(S.key, ll[1], ll[0]); if (q && q.x > S.grid.x0 && q.x < S.grid.x1 && q.y > S.grid.y0 && q.y < S.grid.y1) return S.key; }
    return null;
  }

  /* ---- drawing, throttled to the screen's frames ------------------------------------------------------------------ */
  /* (The air aloft 7.38) toLL and fromLL: a pixel's longitude and latitude and back, on whichever view is up (the planet's
     Equal Earth, or the sheet's own conic), for an overlay that draws a field of the globe or answers a click anywhere;
     toLL is null off the planet's outline. world is the planet's view (its centre and scale), for an overlay that keeps
     its drawing until the view moves. */
  function overlayApi(w        , h        )      {
    const toLL = (px        , py        )                  => {
      if (mode === 'world') return eeInv(wv.X + (px - w / 2) / wv.k, wv.Y - (py - h / 2) / wv.k);
      const k = toKm(px, py, w, h), ll = A.toLatLon(sheetKey, k[0], k[1]); return ll ? [ll.lon, ll.lat] : null;
    };
    const fromLL = (lon        , lat        )           => {
      if (mode === 'world') return wPx(lon, lat, w, h);
      const q = A.fromLatLon(sheetKey, lat, lon); return q ? toPx(q.x, q.y, w, h) : [NaN, NaN];
    };
    return { mode, sheet: sheetKey, view, world: wv, w, h, toPx: (x        , y        ) => toPx(x, y, w, h), toKm: (px        , py        ) => toKm(px, py, w, h),
      wPx: (lon        , lat        ) => wPx(lon, lat, w, h), toLL, fromLL, dragging, labels: inkBoxes };
  }
  function drawOverlay()       {
    if (!ov || !wrap || !panel || panel.style.display === 'none') return;
    const w = wrap.clientWidth, h = wrap.clientHeight, dpr = Math.min(2, root.devicePixelRatio || 1);
    if (ov.width !== Math.round(w * dpr) || ov.height !== Math.round(h * dpr)) { ov.width = Math.round(w * dpr); ov.height = Math.round(h * dpr); }
    const g = ov.getContext('2d') ; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    if (mode === 'ledger') return;
    const api = overlayApi(w, h);
    for (const f of overlays) { try { f(g, api); } catch (e) { /* an overlay's fault is its own */ } }
  }
  function render(now          )       {
    if (!cv || !wrap || !panel || panel.style.display === 'none') return;
    if (!now) { if (!pending) pending = (root.requestAnimationFrame || ((f     ) => setTimeout(f, 16)))(() => { pending = 0; render(true); }); return; }
    try { renderNow(); } finally { drawOverlay(); }
  }
  function renderNow()       {
    if (!cv || !wrap) return;
    const w = wrap.clientWidth, h = wrap.clientHeight, dpr = Math.min(2, root.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d') ; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === 'world') {
      const ws = wbaseView && wbaseView.X === wv.X && wbaseView.Y === wv.Y && wbaseView.k === wv.k && wbaseView.w === w && wbaseView.h === h;
      if (!ws) {
        if (dragging && wbaseView && wbaseView.k === wv.k && wbase) { g.fillStyle = '#eef0f2'; g.fillRect(0, 0, w, h); g.drawImage(wbase, (wbaseView.X - wv.X) * wv.k, -(wbaseView.Y - wv.Y) * wv.k, wbaseView.w, wbaseView.h); drawWorldInk(g, w, h); return; }
        drawWorldBase(w, h);
      }
      if (wbase) g.drawImage(wbase, 0, 0, w, h);
      drawWorldInk(g, w, h); return;
    }
    const same = baseView && baseView.cx === view.cx && baseView.cy === view.cy && baseView.s === view.s && baseView.w === w && baseView.h === h;
    if (!same) {
      if (dragging && baseView && baseView.s === view.s && base) {
        /* while the map is being dragged the relief is moved, not drawn again */
        g.fillStyle = '#d6e2e8'; g.fillRect(0, 0, w, h);
        g.drawImage(base, (baseView.cx - view.cx) * view.s, -(baseView.cy - view.cy) * view.s, baseView.w, baseView.h);
        drawInk(g, w, h); return;
      }
      drawBase(w, h);
    }
    if (base) g.drawImage(base, 0, 0, w, h);
    drawInk(g, w, h);
  }

  /* ---- the pointer ------------------------------------------------------------------------------------------------- */
  let dragging = false, last                  = null;
  function readout(ev            )       {
    if (!wrap || !read) return;
    const r = wrap.getBoundingClientRect(), [x, y] = toKm(ev.clientX - r.left, ev.clientY - r.top, r.width, r.height);
    const ll = A.toLatLon(sheetKey, x, y), at = A.at(sheetKey, x, y), near = A.nearest(sheetKey, x, y, (p     ) => !p.grown || view.s > 3);
    if (!ll || !at) return;
    const dms = (v        , pos        , neg        ) => { const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60); return d + '°' + String(m).padStart(2, '0') + '′' + (v >= 0 ? pos : neg); };
    const dist = near ? Math.hypot(near.x - x, near.y - y) : 0;
    read.textContent = dms(ll.lat, 'N', 'S') + ' ' + dms(ll.lon, 'E', 'W') + ' · ' + at.elev + ' m · ' + at.cover +
      (at.km != null ? ' · Vir km ' + Math.round(at.km) + ', ' + at.bank + ' bank' : '') +
      (near ? ' · ' + (dist < 1.5 ? 'at ' : Math.round(dist) + ' km from ') + near.name : '') + '  ·  sheet ' + x.toFixed(1) + ', ' + y.toFixed(1) + ' km';
  }
  function zoomAt(f        , px         , py         )       {
    if (!wrap) return;
    const w = wrap.clientWidth, h = wrap.clientHeight, ax = px ?? w / 2, ay = py ?? h / 2;
    if (mode === 'world') { const X = wv.X + (ax - w / 2) / wv.k, Y = wv.Y - (ay - h / 2) / wv.k; wv.k = Math.max(120, Math.min(4000, wv.k * f)); wv.X = X - (ax - w / 2) / wv.k; wv.Y = Y + (ay - h / 2) / wv.k; render(); return; }
    const [kx, ky] = toKm(ax, ay, w, h);
    view.s = Math.max(0.25, Math.min(60, view.s * f));
    view.cx = kx - (ax - w / 2) / view.s; view.cy = ky + (ay - h / 2) / view.s;
    render();
  }
  function fit()       {
    if (mode === 'world' && wrap) { const w = wrap.clientWidth || 800, h = wrap.clientHeight || 600; wv.k = Math.min(w / 5.5, h / 2.75); wv.X = 0; wv.Y = 0; render(); return; }
    const S = sh(); if (!S || !wrap) return;
    const G = S.grid, w = wrap.clientWidth || 800, h = wrap.clientHeight || 600;
    view.s = Math.min(w / (G.x1 - G.x0), h / (G.y1 - G.y0)) * 0.98; view.cx = (G.x0 + G.x1) / 2; view.cy = (G.y0 + G.y1) / 2; render();
  }

  /* ---- the panel --------------------------------------------------------------------------------------------------- */
  function build()       {
    const st = el('style'); st.textContent = css; document.head.append(st);
    panel = el('div')                  ; panel.id = 'atlasPanel';
    const bar = el('div', 'at-bar'), title = el('span', 'at-title', 'THE ATLAS '); title.append(el('i', undefined, '· sheet 1 · the Vir, from the glaciers to the sea'));
    bar.append(title);
    const toWorld = el('button', '', 'THE WORLD'), toSheet = el('button', 'on', 'THE VIR'), toLedger = el('button', '', 'THE LEDGER');
    toLedger.title = 'Every battle kept, and every man in it'; toLedger.onclick = () => setMode('ledger');
    toWorld.title = 'The planet, on an equal-area map'; toSheet.title = 'Sheet 1: the Vir, from the glaciers to the sea';
    toWorld.onclick = () => setMode('world'); toSheet.onclick = () => setMode('sheet', 'vir');
    modeButtons = [toWorld, toSheet, toLedger]; titleNote = title.querySelector('i');
    bar.append(toWorld, toSheet, toLedger, el('span', 'at-gap'));
    for (const [k, label] of [['relief', 'RELIEF'], ['cover', 'COVER'], ['water', 'WATER'], ['roads', 'RAIL & ROADS'], ['places', 'PLACES'], ['names', 'NAMES'], ['grid', 'GRID']]) {
      const b = el('button', layers[k] ? 'on' : '', label); b.title = 'Show or hide ' + label.toLowerCase();
      b.onclick = () => { layers[k] = !layers[k]; b.classList.toggle('on', layers[k]); baseView = null; wbaseView = null; render(); }; bar.append(b);
    }
    bar.append(el('span', 'at-sp'));
    const zin = el('button', '', '+'), zout = el('button', '', '−'), all = el('button', '', 'WHOLE SHEET'), x = el('button', '', '×');
    zin.onclick = () => zoomAt(1.6); zout.onclick = () => zoomAt(1 / 1.6); all.onclick = fit; x.title = 'Close (Esc)'; x.onclick = close;
    bar.append(zout, zin, all, x);
    wrap = el('div', 'at-wrap')                  ; cv = el('canvas')                     ; wrap.append(cv);
    ov = el('canvas')                     ; ov.style.pointerEvents = 'none'; wrap.append(ov);
    read = el('div', 'at-read', 'Move the pointer over the map.')                  ;
    ledgerHost = el('div', 'at-ledger')                  ;
    panel.append(bar, wrap, ledgerHost, read); document.body.append(panel);
    wrap.addEventListener('wheel', (e            ) => { e.preventDefault(); const r = wrap .getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    wrap.addEventListener('mousedown', (e            ) => { dragging = true; last = [e.clientX, e.clientY]; down = [e.clientX, e.clientY]; wrap .classList.add('drag'); });
    root.addEventListener('mousemove', (e            ) => {
      if (dragging && last) {
        if (mode === 'world') { wv.X -= (e.clientX - last[0]) / wv.k; wv.Y += (e.clientY - last[1]) / wv.k; } else { view.cx -= (e.clientX - last[0]) / view.s; view.cy += (e.clientY - last[1]) / view.s; }
        last = [e.clientX, e.clientY]; render();
      }
      else if (panel && panel.style.display !== 'none' && wrap && wrap.contains(e.target        )) { if (mode === 'world') worldReadout(e); else readout(e); }
    });
    root.addEventListener('mouseup', (e            ) => {
      /* a press and release without a drag is a click on the map, offered to whoever listens (the world's trains), with
         its count (e.detail: 2 for the second click of a double-click, which is the map's own zoom or a sheet's opening,
         so a listener can leave it be) */
      if (down && wrap && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 4 && clicks.length) {
        const r = wrap.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, api = overlayApi(r.width, r.height), k = toKm(px, py, r.width, r.height);
        for (const f of clicks) { try { if (f(k[0], k[1], px, py, api, e.detail || 1)) break; } catch (er) { /* the listener's fault */ } }
      }
      down = null;
      if (dragging) { dragging = false; wrap && wrap.classList.remove('drag'); baseView = null; wbaseView = null; render(); }
    });
    wrap.addEventListener('dblclick', (e            ) => {
      const r = wrap .getBoundingClientRect();
      /* on the planet, a double-click on a sheet opens it */
      if (mode === 'world') { const k = worldOnSheet(e.clientX - r.left, e.clientY - r.top); if (k) { setMode('sheet', k); return; } }
      zoomAt(2, e.clientX - r.left, e.clientY - r.top);
    });
    root.addEventListener('resize', () => { baseView = null; wbaseView = null; render(); });
    if (root.CinderPanels && root.CinderPanels.register) root.CinderPanels.register({ id: 'atlas', el: panel, label: 'The atlas' });
  }
  function open(opts                                                                                                         )       {
    if (!panel) build();
    if (opts && opts.sheet) sheetKey = opts.sheet;
    panel .style.display = 'flex';
    if (opts && opts.mark) mark = opts.mark;
    if (opts && opts.x != null) { view.cx = opts.x; view.cy = opts.y ; view.s = opts.s || Math.max(view.s, 3); baseView = null; render(); }
    else if (!baseView) setTimeout(fit, 0);
    else render();
  }
  let modeButtons                = [], titleNote                     = null;
  function setMode(m                              , key         )       {
    mode = m; if (key) sheetKey = key;
    if (modeButtons.length) { modeButtons[0].classList.toggle('on', m === 'world'); modeButtons[1].classList.toggle('on', m === 'sheet'); if (modeButtons[2]) modeButtons[2].classList.toggle('on', m === 'ledger'); }
    if (titleNote) titleNote.textContent = m === 'world' ? '· the world · an Earth of its own, on the Equal Earth projection' : m === 'ledger' ? '· the ledger · every battle kept, every man in it' : '· sheet 1 · the Vir, from the glaciers to the sea';
    if (wrap && ledgerHost) { wrap.style.display = m === 'ledger' ? 'none' : ''; ledgerHost.style.display = m === 'ledger' ? 'block' : 'none'; }
    if (m === 'ledger') { if (ledgerHost && root.CinderLedger) root.CinderLedger.renderInto(ledgerHost, { onPlace: (e     ) => { const W = e.atlas.where; if (W.sheet === 'vir' && W.x != null) { setMode('sheet', 'vir'); setTimeout(() => open({ x: W.x, y: W.y, s: 6, mark: { x: W.x, y: W.y, label: (W.place || '') + ' · ' + e.atlas.when.label } }), 20); } else setMode('world'); } }); return; }
    baseView = null; wbaseView = null; if (read) read.textContent = 'Move the pointer over the map.'; setTimeout(fit, 0);
  }
  function close()       { if (panel) panel.style.display = 'none'; }
  function toggle()       { if (panel && panel.style.display !== 'none') close(); else open(); }

  /* the title bar's button, before the help button, and the line for the battle in progress: its day, its hour and its
     place, as the world has them; a click opens the atlas there */
  function battleRecord()      { const s = root.sim; return s && (s.atlasOf ? s.atlasOf() : s.atlas) || null; }
  function showBattle()       {
    const a = battleRecord(); if (!a) { open(); return; }
    const W = a.where;
    if (W.sheet === 'vir' && W.x != null) { if (mode !== 'sheet') setMode('sheet', 'vir'); open({ x: W.x, y: W.y, s: Math.max(view.s, 6), mark: { x: W.x, y: W.y, label: (W.place || '') + ' · ' + a.when.label } }); }
    else { open(); setMode('world'); }
  }
  let lineFor      = null;
  function lineText(a     )         {
    const d = a.when, place = a.where.place || a.where.land;
    return d.weekday.slice(0, 3) + ' ' + d.d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.m - 1] + ' · ' + String(d.hh).padStart(2, '0') + ':' + String(d.mm).padStart(2, '0') + ' · ' + place + (a.where.riverKm != null ? ', Vir km ' + a.where.riverKm : '');
  }
  function refreshLine()       {
    const line = document.getElementById('atlasLine'); if (!line) return;
    /* the shell moves the title bar's controls into its own bar once the page has loaded: the button and the line go where
       the help button has gone */
    const help = document.getElementById('help'), btn = document.getElementById('atlasBtn');
    if (help && btn && help.parentNode && btn.parentNode !== help.parentNode) { help.parentNode.insertBefore(line, help); help.parentNode.insertBefore(btn, help); }
    const a = battleRecord(); if (a === lineFor) return; lineFor = a;
    if (!a) { line.textContent = ''; line.title = ''; return; }
    line.textContent = lineText(a);
    line.title = [a.when.label,
      (a.where.place || a.where.land) + (a.where.riverKm != null ? ', Vir km ' + a.where.riverKm + ', ' + a.where.bank + ' bank' : ''),
      a.theatre ? a.theatre.name + (a.theatre.note ? ': ' + a.theatre.note : '') : '',
      a.weather.kind.toLowerCase() + ', ' + a.weather.tempC + ' C' + (a.season.snowCm ? ', snow ' + a.season.snowCm + ' cm' : ''),
      'Click to see it on the map.'].filter(Boolean).join('\n');
  }
  function addButton()       {
    const tr = document.querySelector('header .top-right'), help = document.getElementById('help');
    if (!tr || document.getElementById('atlasBtn')) return;
    const b = el('button', '', 'ATLAS'); b.id = 'atlasBtn'; b.title = 'The atlas: the map of the world'; b.onclick = toggle;
    const line = el('span', '', ''); line.id = 'atlasLine'; line.onclick = showBattle;
    if (help && help.parentNode === tr) { tr.insertBefore(line, help); tr.insertBefore(b, help); } else tr.append(line, b);
    if (!document.getElementById('atlasLineCss')) { const st = el('style'); st.id = 'atlasLineCss'; st.textContent = css; document.head.append(st); }
    refreshLine(); setInterval(refreshLine, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addButton); else addButton();
  root.addEventListener('keydown', (e               ) => {
    const t = e.target               ; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (!panel || panel.style.display === 'none') return;
    const step = 80 / view.s;
    if (e.key === 'Escape') close();
    else if (mode === 'world' && /^Arrow/.test(e.key)) { const d = 80 / wv.k; if (e.key === 'ArrowLeft') wv.X -= d; if (e.key === 'ArrowRight') wv.X += d; if (e.key === 'ArrowUp') wv.Y += d; if (e.key === 'ArrowDown') wv.Y -= d; render(); }
    else if (e.key === '+' || e.key === '=') zoomAt(1.4);
    else if (e.key === '-' || e.key === '_') zoomAt(1 / 1.4);
    else if (e.key === 'f' || e.key === 'F') fit();
    else if (e.key === 'ArrowLeft') { view.cx -= step; render(); } else if (e.key === 'ArrowRight') { view.cx += step; render(); }
    else if (e.key === 'ArrowUp') { view.cy += step; render(); } else if (e.key === 'ArrowDown') { view.cy -= step; render(); }
    else return;
    e.preventDefault(); e.stopPropagation();
  }, true);

  root.CinderAtlasMap = { open, close, toggle, fit, view, layers, setMode, world: wv, showBattle, render: () => { baseView = null; render(); }, mark: (m     ) => { mark = m; render(); },
    /* The Vir line 7.34: what moves over the map, clicks on it, and where its panel is */
    addOverlay: (f     ) => { if (!overlays.includes(f)) overlays.push(f); }, onClick: (f     ) => { if (!clicks.includes(f)) clicks.push(f); },
    redrawOverlay: drawOverlay, isOpen: () => !!panel && panel.style.display !== 'none', mode: () => mode, panelEl: () => panel, wrapEl: () => wrap,
    centre: (x        , y        , s         ) => { view.cx = x; view.cy = y; if (s) view.s = s; baseView = null; render(); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
