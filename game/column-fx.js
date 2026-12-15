/* GENERATED from src/column-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Relief Column 7.366 — the base's money office, drawn. It draws, and never writes the battle.

   The building's walls, floor and roof are the base's own (places-fx.js draws every building of a place). What this
   file brings is what stands in it, as pieces of the place's one mesh (GL.placePropKinds, GL.placeDecorKinds):
     colrack     the leaflet rack by the door: four tiers of pockets, the leaflets in them
     colcooler   the water cooler, its bottle
     coltable    an interview room's table
     colsafe     the Fund's safe: its dial and its handle
     colbooks    the legal officer's shelf: the Schedules in their bindings, the law reports
     colboard    a whiteboard's frame and its marker tray; colnotice the cork board's frame; colmotto, colsign their boards
     colplant, coltissues, colkettle   the things an office has
   and the faces of the boards, painted on canvases and drawn as quads lit by their rooms (as hall-art.ts does the
   headquarters' pictures):
     the sign over the door     THE RELIEF COLUMN, and what it does: money, the Fund, the law
     the motto                  over the counter: NO MAN FIGHTS TWO WARS
     the notice board           the hours, the Fund, the Ninth Schedule, a word to a man buying a car, his teeth
     three whiteboards          THE SIEGE SHEET, live: the case the counsellor in that room is working (sim.place.column
                                .rooms), a man's debts as batteries round his keep, each drawn by its size, its rate of
                                fire (its interest a month) as the red line to the keep, the order the plan takes them
                                in, the ones silenced; the moves done so far beside it, and the two numbers that matter,
                                on his own and now.
   drawSiege is the panel's too (column-ui.ts), so what you see in the room and on your screen is one drawing. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const GL = root.CinderGL;
  if (!GL) return;
  GL.placePropKinds = GL.placePropKinds || {}; GL.placeDecorKinds = GL.placeDecorKinds || {};
  const fmt = (v        ) => (root.CinderPurse ? root.CinderPurse.fmt(v) : String(Math.round(v)));
  const WOOD = '#7d6748', DARK = '#3b3a36', ALU = '#b8bdbf', CORK = '#a8794c';

  /* ---- furniture ------------------------------------------------------------------------------------------------------- */

  /* a box placed by its own axes: `s` along the thing's long side, `n` out of its face, from its middle */
  function local(o     , face        ) {
    const fx = Math.cos(face), fy = Math.sin(face), alongY = Math.abs(fx) > 0.5;
    return (M     , s        , n        , z        , len        , dep        , h        , col        ) =>
      M.box(o.x + (alongY ? n * fx : s), o.y + (alongY ? s : n * fy), z, alongY ? dep : len, alongY ? len : dep, h, 0, col);
  }
  const LEAF = ['#d8d2b8', '#c74a3a', '#3e6fa8', '#e2c043', '#5b8f5a', '#e6e3dc'];
  GL.placePropKinds.colrack = function (M     , o     , z        )       {
    const f = o.facing || 0, B = local(o, f), alongY = Math.abs(Math.cos(f)) > 0.5, L = alongY ? o.d : o.w, T = alongY ? o.w : o.d;
    B(M, 0, -T / 2 + 0.015, z, L, 0.03, o.h, '#5a4a37');                                  // the back
    for (const s of [-L / 2 + 0.015, L / 2 - 0.015]) B(M, s, 0, z, 0.03, T, o.h, '#5a4a37');   // the sides
    for (let t = 0; t < 4; t++) {
      const zz = z + 0.32 + t * 0.32;
      B(M, 0, 0, zz, L - 0.04, T, 0.02, '#6d5a43');
      for (let k = 0; k < 4; k++) B(M, -L / 2 + 0.16 + k * (L - 0.32) / 3, 0.02, zz + 0.02, 0.2, 0.014, 0.27, LEAF[(t * 4 + k) % LEAF.length]);
      B(M, 0, T / 2 - 0.01, zz + 0.02, L - 0.04, 0.012, 0.09, '#8a9195');                // the pockets' lip
    }
  };
  GL.placePropKinds.colcooler = function (M     , o     , z        )       {
    M.box(o.x, o.y, z, o.w, o.d, 1.0, 0, '#e8e8e4');
    M.box(o.x, o.y, z + 0.78, o.w * 0.6, 0.02, 0.06, 0, '#9aa3a8');
    M.rod([o.x, o.y, z + 1.0], [o.x, o.y, z + 1.42], 0.13, '#8fbfdc');
    M.rod([o.x, o.y, z + 1.42], [o.x, o.y, z + 1.47], 0.05, '#7aa9c6');
  };
  GL.placePropKinds.coltable = function (M     , o     , z        )       {
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) M.box(o.x + dx * (o.w / 2 - 0.05), o.y + dy * (o.d / 2 - 0.05), z, 0.04, 0.04, o.h - 0.03, 0, '#4b4a46');
    M.box(o.x, o.y, z + o.h - 0.03, o.w, o.d, 0.03, 0, '#a9906b');
  };
  GL.placePropKinds.colsafe = function (M     , o     , z        )       {
    const f = o.facing || 0, fx = Math.cos(f), fy = Math.sin(f);
    M.box(o.x, o.y, z, o.w, o.d, o.h, 0, '#2f4a3a');
    const px = o.x + fx * (o.d / 2 + 0.01), py = o.y + fy * (o.d / 2 + 0.01);
    M.rod([px, py, z + o.h * 0.62], [px + fx * 0.04, py + fy * 0.04, z + o.h * 0.62], 0.06, '#c9b26a');      // the dial
    M.rod([px, py, z + o.h * 0.4], [px + fx * 0.07, py + fy * 0.07, z + o.h * 0.4], 0.018, '#c9b26a');       // the handle
    M.box(o.x, o.y, z + o.h, o.w + 0.02, o.d + 0.02, 0.02, 0, '#263d30');
  };
  const SPINE = ['#7a2a24', '#23395b', '#2d4a33', '#6b5a2e', '#4a2f4f', '#8b7d5c', '#1f2a30'];
  GL.placePropKinds.colbooks = function (M     , o     , z        )       {
    const f = o.facing || 0, B = local(o, f), alongY = Math.abs(Math.cos(f)) > 0.5, L = alongY ? o.d : o.w, T = alongY ? o.w : o.d;
    B(M, 0, -T / 2 + 0.01, z, L, 0.02, o.h, '#5a4632');
    for (const s of [-L / 2 + 0.012, L / 2 - 0.012]) B(M, s, 0, z, 0.024, T, o.h, '#5a4632');
    let seed = 7366;
    const r = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let t = 0; t < 5; t++) {
      const zz = z + 0.04 + t * 0.39;
      B(M, 0, 0, zz - 0.02, L, T, 0.02, '#6b5640');
      /* the Schedules first, in the Compact's red, then the reports */
      let s = -L / 2 + 0.03;
      while (s < L / 2 - 0.06) {
        const wdt = 0.025 + r() * 0.04, hh = 0.24 + r() * 0.08, col = t === 1 && s < 0 ? '#8c2b22' : SPINE[Math.floor(r() * SPINE.length)];
        B(M, s + wdt / 2, 0, zz, wdt, T * 0.8, hh, col);
        s += wdt + 0.004;
      }
    }
  };
  /* A board's frame on its wall; its face is painted (below). d.z is its lower edge over the floor. */
  function frame(M     , d     , z        , col        , rim        , depth        )       {
    const f = d.face || 0, fx = Math.cos(f), fy = Math.sin(f), ax = Math.abs(fy) > 0.5, w = d.w || 1, h = d.h || 1;
    const cx = d.x - fx * depth / 2, cy = d.y - fy * depth / 2, z0 = z + (d.z || 1);
    M.box(cx, cy, z0 - rim, ax ? w + 2 * rim : depth, ax ? depth : w + 2 * rim, rim, 0, col);
    M.box(cx, cy, z0 + h, ax ? w + 2 * rim : depth, ax ? depth : w + 2 * rim, rim, 0, col);
    for (const s of [-1, 1]) M.box(cx + (ax ? s * (w / 2 + rim / 2) : 0), cy + (ax ? 0 : s * (w / 2 + rim / 2)), z0, ax ? rim : depth, ax ? depth : rim, h, 0, col);
  }
  GL.placeDecorKinds.colboard = function (M     , d     , z        )       {
    frame(M, d, z, ALU, 0.025, 0.03);
    const f = d.face || 0, fx = Math.cos(f), fy = Math.sin(f), ax = Math.abs(fy) > 0.5, z0 = z + (d.z || 1);
    /* the marker tray along its foot, and the markers in it */
    M.box(d.x + fx * 0.03, d.y + fy * 0.03, z0 - 0.05, ax ? (d.w || 1) * 0.8 : 0.07, ax ? 0.07 : (d.w || 1) * 0.8, 0.025, 0, ALU);
    ['#1d2326', '#1d4fa3', '#c0281e', '#18793a'].forEach((c, i) => {
      const s = -0.18 + i * 0.12, x = d.x + fx * 0.04 + (ax ? s : 0), y = d.y + fy * 0.04 + (ax ? 0 : s);
      M.box(x, y, z0 - 0.027, ax ? 0.11 : 0.018, ax ? 0.018 : 0.11, 0.018, 0, c);
    });
  };
  GL.placeDecorKinds.colnotice = function (M     , d     , z        )       { frame(M, d, z, '#6b5236', 0.03, 0.025); };
  GL.placeDecorKinds.colmotto = function (M     , d     , z        )       { frame(M, d, z, '#8a6a2e', 0.02, 0.02); };
  GL.placeDecorKinds.colsign = function (M     , d     , z        )       {
    const f = d.face || 0, fx = Math.cos(f), fy = Math.sin(f), ax = Math.abs(fy) > 0.5, z0 = z + (d.z || 2.2);
    /* a plate on two brackets, a quarter metre off the wall */
    M.box(d.x - fx * 0.03, d.y - fy * 0.03, z0 - 0.03, ax ? d.w + 0.06 : 0.04, ax ? 0.04 : d.w + 0.06, d.h + 0.06, 0, '#1d2a3a');
    for (const s of [-1, 1]) {
      const bx = d.x - fx * 0.13 + (ax ? s * d.w * 0.35 : 0), by = d.y - fy * 0.13 + (ax ? 0 : s * d.w * 0.35);
      M.box(bx, by, z0 + d.h * 0.4, ax ? 0.03 : 0.24, ax ? 0.24 : 0.03, 0.04, 0, DARK);
    }
  };
  GL.placeDecorKinds.colplant = function (M     , d     , z        )       {
    M.rod([d.x, d.y, z], [d.x, d.y, z + 0.34], 0.17, '#8c5a3a');
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = 0.12 + (i % 3) * 0.08;
      M.rod([d.x, d.y, z + 0.3], [d.x + Math.cos(a) * r, d.y + Math.sin(a) * r, z + 0.7 + (i % 4) * 0.12], 0.025, i % 2 ? '#3f6e3a' : '#4f8247');
    }
  };
  GL.placeDecorKinds.coltissues = function (M     , d     , z        )       {
    const zz = z + (d.z || 0.74);
    M.box(d.x, d.y, zz, 0.24, 0.12, 0.1, 0, '#d7c8a8'); M.box(d.x, d.y, zz + 0.1, 0.06, 0.04, 0.05, 0, '#f4f2ec');
  };
  GL.placeDecorKinds.colkettle = function (M     , d     , z        )       {
    const zz = z + (d.z || 0.9);
    M.rod([d.x, d.y, zz], [d.x, d.y, zz + 0.22], 0.09, '#c9ccce');
    for (let i = 0; i < 3; i++) M.rod([d.x + 0.25 + i * 0.13, d.y, zz], [d.x + 0.25 + i * 0.13, d.y, zz + 0.1], 0.04, ['#e9e4d8', '#294f7a', '#a33b2f'][i]);
  };

  /* ---- the boards' faces ---------------------------------------------------------------------------------------------- */

  const HAND = '"Segoe Print","Bradley Hand","Comic Sans MS",cursive';
  const INK = { black: '#1d2326', blue: '#1d4fa3', red: '#c0281e', green: '#18793a', grey: '#9aa0a2' };
  const SILENT = new Set(['closed', 'covered', 'void', 'paidq']);
  /* a few faint strokes a whiteboard keeps of what was rubbed off it, the same each time */
  function ghosts(x                          , w        , h        , seed        )       {
    let s = seed >>> 0 || 1; const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    x.save(); x.strokeStyle = 'rgba(120,130,135,.10)'; x.lineCap = 'round';
    for (let i = 0; i < 14; i++) { x.lineWidth = 1 + r() * 3; x.beginPath(); const px = r() * w, py = r() * h; x.moveTo(px, py); x.quadraticCurveTo(px + r() * 60, py + (r() - 0.5) * 30, px + 30 + r() * 120, py + (r() - 0.5) * 20); x.stroke(); }
    x.restore();
  }
  /* the keep: a tower with its battlements, and what comes in and goes out of it */
  function keep(x                          , cx        , cy        , u        , pay        , out        )         {
    const w = 64 * u, h = 70 * u, x0 = cx - w / 2, y0 = cy - h / 2;
    x.save(); x.strokeStyle = INK.black; x.lineWidth = 2.4 * u; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(x0, y0 + h); x.lineTo(x0, y0);
    const m = 5, mw = w / (2 * m - 1);
    for (let i = 0; i < 2 * m - 1; i++) { const xx = x0 + i * mw; if (i % 2 === 0) { x.lineTo(xx, y0 - 8 * u); x.lineTo(xx + mw, y0 - 8 * u); x.lineTo(xx + mw, y0); } else x.lineTo(xx + mw, y0); }
    x.lineTo(x0 + w, y0 + h); x.closePath(); x.stroke();
    x.fillStyle = INK.black; x.textAlign = 'center';
    x.font = 11 * u + 'px ' + HAND; x.fillText('PAY', cx, y0 + 20 * u);
    x.font = 'bold ' + 14 * u + 'px ' + HAND; x.fillText(fmt(pay), cx, y0 + 37 * u);
    x.font = 10 * u + 'px ' + HAND; x.fillStyle = '#555'; x.fillText('out ' + fmt(out), cx, y0 + 56 * u);
    x.restore();
    return Math.max(w, h) / 2;
  }
  function wrapLines(x                          , text        , max        )           {
    const out           = []; let line = '';
    for (const w of String(text).split(/\s+/)) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line);
    return out;
  }
  /* THE SIEGE SHEET. R: a room's case as relief-column.ts publishes it ({ init, sheet: { pay, out, guns }, steps, before,
     now, need }), or null for a board between cases. */
  function drawSiege(x                          , w        , h        , R     , opt      )       {
    const u = Math.min(w / 540, h / 360), O = opt || {};
    x.save();
    x.fillStyle = O.dark ? '#1d2428' : '#f2f3ef'; x.fillRect(0, 0, w, h);
    if (!O.dark) ghosts(x, w, h, R ? R.id * 7919 : 7366);
    const black = O.dark ? '#e6ecee' : INK.black;
    if (!R || !R.sheet) {
      x.fillStyle = O.dark ? '#5d6b70' : 'rgba(120,130,135,.28)'; x.textAlign = 'center';
      x.font = 22 * u + 'px ' + HAND; x.fillText('THE RELIEF COLUMN', w / 2, h * 0.42);
      x.font = 14 * u + 'px ' + HAND; x.fillText(O.empty || 'no man fights two wars', w / 2, h * 0.52);
      x.restore(); return;
    }
    const S = R.sheet, guns = (S.guns || []).filter((g     ) => g.state !== 'paidq');
    /* the title */
    x.textAlign = 'left'; x.fillStyle = black; x.font = 'bold ' + 19 * u + 'px ' + HAND;
    x.fillText((R.you ? 'You' : R.init) + ' — the siege', 14 * u, 28 * u);
    /* the keep, and the batteries on an arc over it */
    const kx = w * 0.33, ky = h * 0.66, kr = keep(x, kx, ky, u, S.pay, S.out);
    /* the batteries on an arc over the keep, kept inside the board and clear of the column of moves */
    const n = guns.length, rr = Math.min(w * 0.25, h * 0.42), rx = Math.min(w * 0.23, rr * 1.08);
    guns.forEach((g     , i        ) => {
      const a = Math.PI * (1.08 + (n > 1 ? i / (n - 1) : 0.5) * 0.84), gx = kx + Math.cos(a) * rx, gy = ky + Math.sin(a) * rr;
      const gr = Math.max(7, Math.min(28, 6 + 11 * Math.sqrt(Math.max(0, g.bal) / 1000))) * u;
      const silent = SILENT.has(g.state), waiting = g.state === 'plan' || g.state === 'quote';
      /* its fire: interest a month, as the weight of the red line to the keep */
      if (!silent && g.fire > 0) {
        const dx = kx - gx, dy = ky - gy, L = Math.hypot(dx, dy), lw = Math.max(1, Math.min(9, 1 + g.fire / 25)) * u;
        x.save(); x.strokeStyle = INK.red; x.lineWidth = lw; x.setLineDash([9 * u, 6 * u]);
        x.beginPath(); x.moveTo(gx + dx / L * gr, gy + dy / L * gr); x.lineTo(kx - dx / L * kr, ky - dy / L * kr); x.stroke(); x.restore();
        /* its figure beside the line, on the side above it: written on the line it reads as struck through, which on this
           board means silenced */
        let nx = -dy / L, ny = dx / L; if (ny > 0) { nx = -nx; ny = -ny; }
        const off = lw / 2 + 8 * u;
        x.fillStyle = INK.red; x.font = 10 * u + 'px ' + HAND; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillText(fmt(g.fire) + '/mo', (gx + kx) / 2 + nx * off, (gy + ky) / 2 + ny * off);
        x.textBaseline = 'alphabetic';
      }
      x.save(); x.strokeStyle = silent ? INK.green : black; x.lineWidth = 2.2 * u;
      if (waiting) x.setLineDash([5 * u, 4 * u]);
      x.beginPath(); x.arc(gx, gy, gr, 0, Math.PI * 2); x.stroke(); x.restore();
      if (silent) {
        x.save(); x.strokeStyle = INK.green; x.lineWidth = 3 * u;
        x.beginPath(); x.moveTo(gx - gr, gy - gr); x.lineTo(gx + gr, gy + gr); x.moveTo(gx + gr, gy - gr); x.lineTo(gx - gr, gy + gr); x.stroke(); x.restore();
      }
      /* its name and size over it, its rate under it; a rate the law has cut is struck through */
      x.textAlign = 'center'; x.fillStyle = silent ? INK.green : black; x.font = 11 * u + 'px ' + HAND;
      x.fillText(g.label + ' ' + fmt(g.state === 'plan' ? g.bal : (g.was && silent ? g.was : g.bal)), gx, gy - gr - 6 * u);
      x.font = 10 * u + 'px ' + HAND;
      if (silent) x.fillText(g.state === 'covered' ? 'covered' : g.state === 'void' ? 'void' : 'cleared', gx, gy + gr + 13 * u);
      else if (g.capped) { x.fillStyle = INK.red; const t0 = g.capped + '%'; x.fillText(t0, gx - 14 * u, gy + gr + 13 * u); const tw = x.measureText(t0).width;
        x.fillRect(gx - 14 * u - tw / 2, gy + gr + 9 * u, tw, 1.4 * u); x.fillStyle = INK.green; x.fillText(g.apr + '%', gx + 16 * u, gy + gr + 13 * u); }
      else { x.fillStyle = g.apr > 10 ? INK.red : black; x.fillText(waiting ? (g.state === 'plan' ? 'to buy' : 'a price') : g.apr + '%', gx, gy + gr + 13 * u); }
      /* the plan's order: which it takes first */
      if (g.rank > 0 && !silent && !waiting) {
        const bx = gx - gr * 0.85, by = gy - gr * 0.85;
        x.save(); x.fillStyle = O.dark ? '#1d2428' : '#f2f3ef'; x.strokeStyle = INK.blue; x.lineWidth = 1.8 * u;
        x.beginPath(); x.arc(bx, by, 8 * u, 0, Math.PI * 2); x.fill(); x.stroke();
        x.fillStyle = INK.blue; x.font = 'bold ' + 10 * u + 'px ' + HAND; x.textAlign = 'center'; x.fillText(String(g.rank), bx, by + 3.6 * u); x.restore();
      }
    });
    /* the column: the moves so far, and the two numbers */
    const cx = w * 0.64, cw = w - cx - 12 * u;
    let y = 30 * u;
    x.textAlign = 'left';
    if (R.before) { const t0 = (R.you ? 'on your own: ' : 'on his own: ') + R.before.months + ' mo · ' + fmt(R.before.interest); x.fillStyle = INK.red; fit(x, t0, cw, 12 * u, (s) => s + 'px ' + HAND); x.fillText(t0, cx, y); y += 17 * u; }
    if (R.now && R.steps && R.steps.length) { const t1 = 'now: ' + R.now.months + ' mo · ' + fmt(R.now.interest); x.fillStyle = INK.green; fit(x, t1, cw, 12 * u, (s) => 'bold ' + s + 'px ' + HAND); x.fillText(t1, cx, y); y += 20 * u; }
    else y += 6 * u;
    x.font = 11 * u + 'px ' + HAND;
    const steps = R.steps || [], room = Math.max(1, Math.floor((h - y - 30 * u) / (15 * u)));
    for (const s of steps.slice(Math.max(0, steps.length - room))) {
      x.fillStyle = INK.blue;
      const t = '✓ ' + s.label + (s.saved > 0 ? '  +' + fmt(s.saved) : '');
      x.fillText(wrapLines(x, t, cw)[0], cx, y); y += 15 * u;
    }
    if (R.need) { x.fillStyle = INK.red; x.font = 'italic ' + 11 * u + 'px ' + HAND; x.fillText(R.need === 'fund' ? 'waiting for the almoner…' : 'waiting for the legal officer…', cx, h - 16 * u); }
    else if (R.of && R.shown < R.of) { x.fillStyle = INK.grey; x.font = 'italic ' + 10 * u + 'px ' + HAND; x.fillText((R.of - R.shown) + ' more to go through', cx, h - 16 * u); }
    x.restore();
  }

  /* a line set as large as `px` allows and no wider than `max`: lettering is cut to its board, not run off it */
  function fit(x                          , text        , max        , px        , font                       )       {
    let s = Math.round(px);
    x.font = font(s);
    while (s > 6 && x.measureText(text).width > max) x.font = font(--s);
  }
  /* the sign over the door */
  function paintSign(x                          , w        , h        )       {
    x.fillStyle = '#1d2a3a'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#c9b26a'; x.lineWidth = h * 0.03; x.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
    /* its mark: a ring of batteries broken by a column's arrow */
    const cx = h * 0.55, cy = h * 0.5, r = h * 0.28;
    x.strokeStyle = '#e8e2cc'; x.lineWidth = h * 0.045;
    x.beginPath(); x.arc(cx, cy, r, 0.5, Math.PI * 2 - 0.5); x.stroke();
    x.fillStyle = '#c9b26a'; x.beginPath(); x.moveTo(cx - r * 1.2, cy + h * 0.04); x.lineTo(cx + r * 1.1, cy + h * 0.04); x.lineTo(cx + r * 1.1, cy + h * 0.1);
    x.lineTo(cx + r * 1.55, cy); x.lineTo(cx + r * 1.1, cy - h * 0.1); x.lineTo(cx + r * 1.1, cy - h * 0.04); x.lineTo(cx - r * 1.2, cy - h * 0.04); x.closePath(); x.fill();
    x.fillStyle = '#efe9d6'; x.textAlign = 'left';
    const room = w - h * 1.3;
    fit(x, 'THE RELIEF COLUMN', room, h * 0.34, (s) => 'bold ' + s + 'px Georgia, "Times New Roman", serif');
    x.fillText('THE RELIEF COLUMN', h * 1.15, h * 0.53);
    x.fillStyle = '#c9b26a';
    fit(x, 'MONEY  ·  THE FUND  ·  THE LAW', room, h * 0.15, (s) => s + 'px Georgia, serif');
    x.fillText('MONEY  ·  THE FUND  ·  THE LAW', h * 1.17, h * 0.79);
  }
  function paintMotto(x                          , w        , h        , d     )       {
    x.fillStyle = '#21382b'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#d8bd6a'; x.lineWidth = h * 0.03; x.strokeRect(h * 0.08, h * 0.1, w - h * 0.16, h * 0.8);
    x.fillStyle = '#d8bd6a'; x.textAlign = 'center';
    const t = d.text || 'NO MAN FIGHTS TWO WARS';
    fit(x, t, w - h * 0.5, h * 0.42, (s) => 'bold ' + s + 'px Georgia, serif');
    x.fillText(t, w / 2, h * 0.64);
  }
  /* the notice board: papers pinned to cork, each a thing a man should know before he needs it */
  const NOTICES = [
    ['THE RELIEF COLUMN', 'Open 08:30–12:30 and 13:30–16:30. Walk in, or be sent: either way, come in before the letters do.', '#f1ecd8'],
    ['THE FENCIBLES\' FUND', 'Loans at no interest, and grants, for a serving man\'s emergency. Ask at the counter for the almoner.', '#dfe9f2'],
    ['THE NINTH SCHEDULE', 'What you owed before you enlisted: six per cent from the day your lender has your orders. No payday lender may lend to you.', '#f3e1d6'],
    ['BUYING A CAR?', 'See us before the lot does. Your credit union first; no add-ons; a fifth of your pay, all in.', '#e8f0de'],
    ['YOUR TEETH', 'Are the force\'s to mend. Book the dental officer before you pay a dentist in town.', '#f6f1e2'],
  ];
  function paintNotice(x                          , w        , h        )       {
    x.fillStyle = '#b5845a'; x.fillRect(0, 0, w, h);
    let s = 9133; const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(90,55,25,.18)' : 'rgba(230,190,140,.16)'; x.fillRect(r() * w, r() * h, 2, 2); }
    const cols = 3, pw = w / cols - 14, ph = h / 2 - 14;
    NOTICES.forEach(([t, body, bg], i) => {
      const cx = 7 + (i % cols) * (w / cols) + (i >= 3 ? w / cols / 2 : 0), cy = 7 + Math.floor(i / cols) * (h / 2);
      x.save(); x.translate(cx + pw / 2, cy + ph / 2); x.rotate((r() - 0.5) * 0.06); x.translate(-pw / 2, -ph / 2);
      x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(3, 4, pw, ph); x.fillStyle = bg; x.fillRect(0, 0, pw, ph);
      x.fillStyle = '#1e2a33'; x.textAlign = 'left';
      fit(x, t, pw * 0.86, ph * 0.12, (s) => 'bold ' + s + 'px Georgia, serif');
      x.fillText(t, pw * 0.07, ph * 0.2);
      x.font = Math.round(ph * 0.095) + 'px Georgia, serif'; x.fillStyle = '#2b3338';
      wrapLines(x, body, pw * 0.86).slice(0, 6).forEach((l, k) => x.fillText(l, pw * 0.07, ph * 0.36 + k * ph * 0.12));
      x.fillStyle = '#b8322a'; x.beginPath(); x.arc(pw / 2, ph * 0.05, ph * 0.035, 0, Math.PI * 2); x.fill();
      x.restore();
    });
  }

  /* ---- the pass ------------------------------------------------------------------------------------------------------- */

  const PX = 300;                       // pixels a metre of board
  const AW = 2048, AH = 1024;
                                                                                                     
  let can                           = null, faces         = [], builtFor      = null, dirty = false;
  function build(PL     )       {
    can = document.createElement('canvas'); can.width = AW; can.height = AH;
    const x = can.getContext('2d') ; x.fillStyle = '#000'; x.fillRect(0, 0, AW, AH);
    faces = [];
    let sx = 0, sy = 0, row = 0;
    for (const d of PL.decor) {
      if (d.kind !== 'colboard' && d.kind !== 'colnotice' && d.kind !== 'colmotto' && d.kind !== 'colsign') continue;
      const w = Math.min(AW, Math.round(d.w * PX)), h = Math.min(AH, Math.round(d.h * PX));
      if (sx + w > AW) { sx = 0; sy += row + 2; row = 0; }
      if (sy + h > AH) break;
      const F       = { d, x0: sx, y0: sy, w, h, live: d.kind === 'colboard', key: '' };
      x.save(); x.translate(sx, sy); x.beginPath(); x.rect(0, 0, w, h); x.clip();
      try { if (d.kind === 'colsign') paintSign(x, w, h); else if (d.kind === 'colmotto') paintMotto(x, w, h, d); else if (d.kind === 'colnotice') paintNotice(x, w, h); else drawSiege(x, w, h, null); }
      catch (e) { x.fillStyle = '#555'; x.fillRect(0, 0, w, h); }
      x.restore();
      faces.push(F);
      sx += w + 2; row = Math.max(row, h);
    }
    dirty = true;
  }
  /* a live board's face again, when its room's case has moved on */
  function refresh(PL     )                  {
    const CO = PL.column; if (!CO || !can) return null;
    const x = can.getContext('2d') , changed           = [];
    faces.forEach((F, i) => {
      if (!F.live) return;
      const R = CO.rooms ? CO.rooms[F.d.room] : null;
      const key = R ? R.id + ':' + R.shown + ':' + R.need + ':' + R.state : 'none';
      if (key === F.key) return;
      F.key = key;
      x.save(); x.translate(F.x0, F.y0); x.beginPath(); x.rect(0, 0, F.w, F.h); x.clip();
      try { drawSiege(x, F.w, F.h, R); } catch (e) { }
      x.restore();
      changed.push(i);
    });
    return changed;
  }
  function lightOf(sim     , room        )         {
    const Pw = sim.power, lit = !!(room && Pw && Pw.lights && Pw.lights.some((l     ) => l.kind === 'room' && l.roomKey === room && l.on));
    const lux = sim.ambientLux ? sim.ambientLux() : 1000, day = Math.max(0, Math.min(1, Math.log10(lux + 1) / 4.3));
    return Math.max(0.07, Math.min(1, (lit ? 0.82 : 0) + (room ? 0.55 * day * (lit ? 0.35 : 1) : 0.95 * day) + 0.05));
  }
  if (GL.scene && GL.internal) {
    const I = GL.internal, gl                         = I.gl, C = I.core;
    const VS = `#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aUV;
uniform mat4 uMVP;out vec2 vUV;
void main(){vUV=aUV;gl_Position=uMVP*vec4(aP,1.);}`;
    const FS = `#version 300 es
precision highp float;
in vec2 vUV;uniform sampler2D uArt;uniform float uLight;out vec4 outColor;
void main(){outColor=vec4(texture(uArt,vUV).rgb*uLight,1.);}`;
    let prog      = null;
    try { prog = C.program(gl, VS, FS, 'column-art'); } catch (e) { console.warn('Cinderline: the Relief Column\'s boards are unavailable.', e); }
    let vao                                = null, vb                     = null, tex                      = null;
    if (prog) GL.scene.add('opaque', () => {
      const sim = root.sim, PL = sim && sim.place;
      if (!PL || PL.key !== 'base' || !PL.column) return;
      if (builtFor !== sim) {
        build(PL); builtFor = sim;
        const v           = [];
        for (const F of faces) {
          const d = F.d, f = d.face || 0, nx = Math.cos(f), ny = Math.sin(f), rx = ny, ry = -nx, g0 = I.hAt(d.x, d.y) + (d.z || 1), hw = d.w / 2;
          const at = (s        , z        ) => [d.x + rx * s + nx * 0.004, d.y + ry * s + ny * 0.004, g0 + z];
          const u0 = F.x0 / AW, v0 = F.y0 / AH, u1 = (F.x0 + F.w) / AW, v1 = (F.y0 + F.h) / AH;
          const q = [[at(-hw, 0), u0, v1], [at(hw, 0), u1, v1], [at(hw, d.h), u1, v0], [at(-hw, d.h), u0, v0]]         ;
          for (const i of [0, 1, 2, 0, 2, 3]) v.push(...q[i][0], q[i][1], q[i][2]);
        }
        if (!vao) { vao = gl.createVertexArray(); vb = gl.createBuffer(); }
        gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
        gl.bindVertexArray(null);
      }
      if (!can || !faces.length) return;
      const changed = refresh(PL);
      gl.activeTexture(gl.TEXTURE7);
      if (!tex) {
        tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        dirty = true;
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      if (dirty || (changed && changed.length)) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, can); gl.generateMipmap(gl.TEXTURE_2D); dirty = false; }
      gl.useProgram(prog.p); I.setCommon(prog, false);
      gl.uniform1i(prog.u.uArt, 7);
      gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(vao);
      faces.forEach((F, i) => { gl.uniform1f(prog.u.uLight, lightOf(sim, F.d.kind === 'colsign' ? '' : (F.d.room || 'colfront'))); gl.drawArrays(gl.TRIANGLES, i * 6, 6); });
      gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
    }, 'column-art');
  }

  root.CinderColumnArt = { drawSiege, paintSign, paintMotto, paintNotice, canvas: () => can, faces: () => faces.map((F) => ({ kind: F.d.kind, room: F.d.room, key: F.key })) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
