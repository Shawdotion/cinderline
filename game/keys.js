/* GENERATED from src/keys.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* keys.ts (Same keys 7.295): the keys, the same everywhere, and one look for saying them. Browser only, loaded before
   every piece that says a key on the screen (the air viewer's films, pov.ts, pov-control.ts, drive-control.ts, the helm,
   the range).

   THE KEYS, wherever the player is in somebody's place, a man's or a machine's:
     I       look through him: a man's eyes, a vehicle's seat. I again, or ESC, and the map is back.
     F       take him over: his legs and his rifle, a vehicle's wheel, a ship's helm, an aircraft's controls, a fighter in
             the air viewer. F again gives him back.
     E       use what he looks at, within his reach: take it up, put it down, lay it, fit it, load it, press it, ask.
     ESC     step back: off what his hands are on, then out of his eyes.
     B       the next way of looking: another seat, a hatch, over his shoulder.
     [ ]     the next man, or the next seat.
   Before this edition F only gave a ship's helm back (taking it was a button), the air viewer's helicopter and fighter
   were taken with P (the viewer kept F for its full screen), and nothing on the screen said that F takes a vehicle's
   wheel. A piece that adds a thing to use answers E (pov-control.ts: onUse, onKey, onHint); one that adds a thing to take
   over answers F. One that had a key of its own for either keeps it as well (P in the viewer's films), but says F.

   THE LOOK. A prompt is words with keys in them, its parts parted by ' · ':
       "{E} lay it down here · M4A1 carbine · no magazine · SAFE · {R} load · {T} mag off"
   A key is written in braces, several to a pair ({W A S D}, {SHIFT 3}, {[ ]}); a tilde after it ({E~}) says it cannot be
   used yet (out of his reach), and it is drawn grey. As the older pieces wrote them, an E or F at the head of a part ("E
   take up the M4A1", "E: climb to the cab") and the arrows (↑↓ ←→) are keys too. Drawn:
     - the first part that begins with E or F, large, its key a cap: what the key under his hand does now;
     - under it in grey, the parts with no key: the state of things (a gun's rounds and safety, a bag's fill);
     - under that, a row of small caps: the other keys and what each does here.
   Each line is centred in the stretch of the view that no panel covers (sampled from the page), and a strip of help
   wraps there rather than run under a panel or over the man's name. Drawing only: nothing here reads or writes a battle. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  const Wn      = window       ;

  /* ---- the keys ------------------------------------------------------------------------------------------------------ */
  const MAP                                                              = {
    look: { code: 'KeyI', cap: 'I', does: 'look through him: his eyes, a vehicle\'s seat' },
    take: { code: 'KeyF', cap: 'F', does: 'take him over; again, give him back' },
    use: { code: 'KeyE', cap: 'E', does: 'use what he looks at, within his reach' },
    back: { code: 'Escape', cap: 'ESC', does: 'step back: off what he holds, then out of his eyes' },
    view: { code: 'KeyB', cap: 'B', does: 'the next way of looking' },
    next: { code: 'BracketRight', cap: '[ ]', does: 'the next man or seat' }
  };

  /* ---- the words: parts, and the keys in them -------------------------------------------------------------------------- */
                                                           
                                                                  
  /* an E or F at the head of a part, as the pieces before this one wrote it: "E take ...", "E: climb ...", "E  THE ..." */
  const LEGACY = /^([EF])(?::\s*|\s+)(?=\S)/;
  const INNER = /\{([^{}]+?)(~?)\}|(↑↓←→|↑↓|←→)/g;
  function parse(text     )         {
    if (Array.isArray(text)) return text          ;
    const out         = [];
    for (const raw of String(text == null ? '' : text).split(/\s+·\s+/)) {
      let s = raw.trim(); if (!s) continue;
      const toks        = [];
      const m = LEGACY.exec(s);
      if (m) { toks.push({ k: [m[1]] }); s = s.slice(m[0].length); }
      INNER.lastIndex = 0;
      let at = 0, r     ;
      while ((r = INNER.exec(s))) {
        const before = s.slice(at, r.index).trim();
        if (before) toks.push({ t: before });
        if (r[1] != null) toks.push({ k: r[1].trim().split(/\s+/), off: r[2] === '~' });
        else toks.push({ k: [r[3]] });
        at = INNER.lastIndex;
      }
      const rest = s.slice(at).trim();
      if (rest) toks.push({ t: rest });
      if (!toks.length) continue;
      const first = toks[0];
      out.push({ toks, key: first.k ? first.k.join(' ') : null, off: !!(first.k && first.off) });
    }
    return out;
  }
  /* a part back to plain words (a tooltip, the tests) */
  function plain(text     )         {
    return parse(text).map((p) => p.toks.map((t) => (t.k ? t.k.join(' ') : t.t)).join(' ')).join(' · ');
  }

  /* ---- the page's own font, read once from ui.css (a canvas cannot read a CSS variable) --------------------------------- */
  let FONT = '';
  function font()         {
    if (!FONT) {
      try { FONT = getComputedStyle(document.documentElement).getPropertyValue('--ui-font').trim(); } catch (e) { FONT = ''; }
      if (!FONT) FONT = 'Arial, sans-serif';
    }
    return FONT;
  }

  /* ---- drawing a part on a canvas ------------------------------------------------------------------------------------- */
  const CAP_GAP = 3, KEY_GAP = 6;
  function rounded(ctx     , x        , y        , w        , h        , r        )       {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function capFont(px        )         { return '700 ' + Math.max(8, Math.round(px * 0.84)) + 'px ' + font(); }
  function capW(ctx     , label        , px        )         {
    ctx.font = capFont(px);
    return Math.max(px + 5, ctx.measureText(label).width + px * 0.75);
  }
  function drawCap(ctx     , x        , mid        , label        , px        , off         )         {
    const w = capW(ctx, label, px), h = px + 5, y = mid - h / 2;
    ctx.fillStyle = off ? 'rgba(150,158,162,.5)' : 'rgba(236,240,242,.95)';
    rounded(ctx, x, y, w, h, 3); ctx.fill();
    ctx.fillStyle = off ? 'rgba(60,66,70,.45)' : 'rgba(104,116,122,.95)';
    ctx.fillRect(x + 2, y + h - 1.5, w - 4, 1.5);
    ctx.fillStyle = off ? 'rgba(28,34,38,.7)' : '#15212a';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, mid + 0.5);
    return w;
  }
  function textFont(px        , bold         )         { return (bold ? '700 ' : '500 ') + px + 'px ' + font(); }
  function partW(ctx     , p      , px        , bold         )         {
    let w = 0, i = 0;
    for (const t of p.toks) {
      if (i++) w += KEY_GAP;
      if (t.k) { t.k.forEach((k, j) => { w += capW(ctx, k, px) + (j ? CAP_GAP : 0); }); }
      else { ctx.font = textFont(px, bold); w += ctx.measureText(t.t).width; }
    }
    return w;
  }
  function drawPart(ctx     , x        , mid        , p      , px        , bold         , colour        )         {
    let i = 0;
    for (const t of p.toks) {
      if (i++) x += KEY_GAP;
      if (t.k) { t.k.forEach((k, j) => { if (j) x += CAP_GAP; x += drawCap(ctx, x, mid, k, px, !!t.off || p.off); }); }
      else {
        ctx.font = textFont(px, bold); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillStyle = p.off ? 'rgba(200,206,208,.62)' : colour; ctx.fillText(t.t, x, mid + 0.5);
        x += ctx.measureText(t.t).width;
      }
    }
    return x;
  }
  /* items laid into lines no wider than maxW, gap between items on a line. Wrapped, the lines are evened out: the
     narrowest width that still needs no more lines than maxW does (halved eight times between the mean and maxW), so a
     row of help breaks into two even lines rather than one full line and one key left alone under it. */
  function greedy(ws          , items        , maxW        , gap        )                                 {
    const lines                                 = [];
    let cur                                      = null;
    items.forEach((it, i) => {
      const w = ws[i];
      if (!cur || (cur.items.length && cur.w + gap + w > maxW)) { cur = { items: [], w: 0 }; lines.push(cur); }
      cur.w += (cur.items.length ? gap : 0) + w; cur.items.push(it);
    });
    return lines;
  }
  function lay(ctx     , items        , px        , bold         , maxW        , gap        )                                 {
    const ws = items.map((it) => partW(ctx, it, px, bold));
    const first = greedy(ws, items, maxW, gap), n = first.length;
    if (n < 2) return first;
    const total = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let lo = Math.max(Math.max(...ws), total / n), hi = maxW, best = first;
    for (let k = 0; k < 8 && hi - lo > 2; k++) {
      const mid = (lo + hi) / 2, L = greedy(ws, items, mid, gap);
      if (L.length <= n) { best = L; hi = mid; } else lo = mid;
    }
    return best;
  }

  /* ---- the stretch of the view no panel covers --------------------------------------------------------------------------- */
  /* Sampled along one row of the canvas every 20 px: the longest run where the page's topmost element is the canvas itself
     (or nothing above the page). Kept a third of a second for each row band. */
  const SPANS = new Map             ();
  function clear(canvas     , y        , W        , H         )                             {
    const all = { x0: 0, x1: W };
    if (!canvas || !canvas.getBoundingClientRect || !document.elementFromPoint) return all;
    const key = Math.round(y / 12) + ':' + Math.round(W), now = performance.now(), had = SPANS.get(key);
    if (had && now - had.at < 330) return had.span;
    const r = canvas.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return all;
    const sx = r.width / W, sy = H ? r.height / H : sx, py = r.top + y * sy;
    let best = { x0: 0, x1: 0 }, run0 = -1;
    const step = 20, n = Math.ceil(W / step);
    for (let i = 0; i <= n; i++) {
      const x = Math.min(W - 1, i * step);
      const el      = document.elementFromPoint(r.left + x * sx, py);
      /* the canvas, the GPU's canvas under it, or what holds them (a canvas that lets the pointer through is not hit) */
      const ok = !el || el === canvas || el.id === 'world3d' || (el.contains && el.contains(canvas));
      if (ok && run0 < 0) run0 = x;
      if ((!ok || i === n) && run0 >= 0) {
        const x1 = ok ? W : x;
        if (x1 - run0 > best.x1 - best.x0) best = { x0: run0, x1 };
        run0 = -1;
      }
    }
    /* a page with something see-through over the whole canvas (nothing clear anywhere): the whole width, as before. A
       narrow gap is said as it is: a strip of help asks where it can stand, and a gap of a fifth of the view is not one */
    const span = best.x1 > best.x0 ? best : all;
    SPANS.set(key, { at: now, span });
    return span;
  }

  /* ---- whose the keys are ---------------------------------------------------------------------------------------------- */
  /* The air viewer full screen covers the battle, and its keys are its own: F takes its helicopter or fighter, ESC makes it
     small. The battle's pieces under it (pov.ts, pov-control.ts, drive-control.ts, the helm) keep their hands off them: the
     viewer adds its listener when it first opens, after theirs, so they ask this rather than trust the order. Without it F
     over a film took the helm of the ship the eye had been on. */
  function covered()          {
    const av = Wn.CinderAirView;
    try { return !!(av && av.full && av.full()); } catch (e) { return false; }
  }

  /* ---- the prompt: what E or F does now, the state of things, the other keys ----------------------------------------- */
  /* ctx, the view's size, the words (or parts); opt.y: the middle of its first line (default 0.62 of the height). Returns
     the box drawn, or null. */
  function prompt(ctx     , W        , H        , what     , opt      )      {
    const parts = parse(what);
    if (!parts.length) return null;
    const o = opt || {};
    const y = o.y != null ? o.y : H * 0.62;
    const iMain = parts.findIndex((p) => p.key === 'E' || p.key === 'F');
    /* no E or F in it: its first part is said large as before, and the rest sorted the same way */
    const mi = iMain >= 0 ? iMain : 0;
    const main = parts[mi];
    const state = parts.filter((p, i) => i !== mi && !p.key);
    const more = parts.filter((p, i) => i !== mi && !!p.key);
    ctx.save();
    /* a row mostly covered (a gap under a quarter of the view): the whole width, the prompt over what covers it */
    const gap = clear(ctx.canvas, y, W, H), span = gap.x1 - gap.x0 >= W * 0.25 ? gap : { x0: 0, x1: W };
    const maxW = Math.max(160, Math.min(760, span.x1 - span.x0 - 28));
    const M = { px: 13, bold: true }, S = { px: 11, bold: false }, K = { px: 10, bold: false };
    const mainLines = lay(ctx, [main], M.px, M.bold, maxW, 0);
    const stateLines = lay(ctx, state, S.px, S.bold, maxW, 14);
    const moreLines = lay(ctx, more, K.px, K.bold, maxW, 13);
    const LH = { m: 22, s: 16, k: 18 };
    let w = 0;
    for (const L of mainLines.concat(stateLines, moreLines)) w = Math.max(w, L.w);
    const h = mainLines.length * LH.m + stateLines.length * LH.s + moreLines.length * LH.k + 8;
    const cx = (span.x0 + span.x1) / 2, x0 = Math.round(cx - w / 2 - 11), top = Math.round(y - LH.m / 2 - 4);
    ctx.fillStyle = 'rgba(18,26,30,.64)';
    rounded(ctx, x0, top, w + 22, h, 5); ctx.fill();
    let yy = top + 4;
    const row = (L                              , lh        , px        , bold         , colour        , gap        , dot         ) => {
      let x = cx - L.w / 2;
      const mid = yy + lh / 2;
      L.items.forEach((it, i) => {
        if (i) {
          if (dot) { ctx.font = textFont(px, false); ctx.fillStyle = 'rgba(200,210,214,.5)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('·', x + gap / 2, mid + 0.5); }
          x += gap;
        }
        x = drawPart(ctx, x, mid, it, px, bold, colour);
      });
      yy += lh;
    };
    for (const L of mainLines) row(L, LH.m, M.px, M.bold, '#f2c46b', 0, false);
    for (const L of stateLines) row(L, LH.s, S.px, S.bold, 'rgba(222,230,232,.86)', 14, true);
    for (const L of moreLines) row(L, LH.k, K.px, K.bold, 'rgba(232,238,240,.92)', 13, false);
    ctx.restore();
    return { x: x0, y: top, w: w + 22, h };
  }

  /* ---- a strip of help: rows of keys and what they do -------------------------------------------------------------------- */
  /* rows: strings (each a row of parts). opt.bottom: the middle of the last line; opt.left, opt.right: what else is drawn
     at the bottom corners (the man's name, his rounds), as x where it ends and x where it begins; opt.above: the line
     over those, for a strip that will not fit between them. Each row drawn on one line between the corners when every
     row fits there, as before; otherwise wrapped across the clear width and stood above the corners. */
  /* the stretch clear on every row from y0 down to y1 (sampled a row band at a time, as clear() keeps them) */
  function band(canvas     , y0        , y1        , W        , H        )                             {
    let x0 = 0, x1 = W;
    for (let y = y0; ; y += 12) {
      const s = clear(canvas, Math.min(y, y1), W, H);
      x0 = Math.max(x0, s.x0); x1 = Math.min(x1, s.x1);
      if (y >= y1) break;
    }
    return { x0, x1: Math.max(x0, x1) };
  }
  function strip(ctx     , W        , H        , rows       , opt      )       {
    const o = opt || {};
    const px = o.px || 10, lh = o.lh || 14, colour = o.colour || 'rgba(230,236,238,.92)', gap = 12;
    ctx.save();
    const items = rows.map((r) => parse(r));
    const bottom = o.bottom != null ? o.bottom : H - 14, cv = ctx.canvas;
    let lines = items.map((r) => lay(ctx, r, px, false, 1e9, gap)[0]).filter(Boolean);
    /* a line's caps stand half a line over and under its middle: its rows are sampled over all of that */
    const span = band(cv, bottom - (lines.length - 1) * lh - lh / 2 + 1, bottom + lh / 2 - 1, W, H);
    const left = Math.max(span.x0, o.left != null ? o.left : 0) + 12, right = Math.min(span.x1, o.right != null ? o.right : W) - 12;
    let cx = (left + right) / 2, yEnd = bottom;
    if (!lines.every((L) => L.w <= right - left)) {
      /* wrapped across the clear width, over the corners. Where a panel leaves a gap narrower than the strip's widest part
         (the helm's board at sea leaves a quarter of the view), the strip stands a line higher at a time until the rows it
         needs are clear wide enough, within fourteen lines; else across the whole width, as before. */
      const widest = Math.max(0, ...items.map((r) => Math.max(0, ...r.map((p) => partW(ctx, p, px, false)))));
      const y1 = o.above != null ? o.above : bottom;
      let placed = false;
      for (let k = 0, y = y1; k < 14 && y > lh && !placed; k++, y -= lh) {
        const sp = band(cv, y - lh / 2 + 1, y + lh / 2 - 1, W, H), maxW = sp.x1 - sp.x0 - 24;
        if (maxW < widest) continue;
        const L                                 = [];
        for (const r of items) L.push(...lay(ctx, r, px, false, maxW, gap));
        const all = band(cv, y - (L.length - 1) * lh - lh / 2 + 1, y + lh / 2 - 1, W, H);
        if (L.every((l) => l.w <= all.x1 - all.x0 - 24)) { lines = L; cx = (all.x0 + all.x1) / 2; yEnd = y; placed = true; }
      }
      if (!placed) {
        lines = [];
        for (const r of items) lines.push(...lay(ctx, r, px, false, W - 24, gap));
        cx = W / 2; yEnd = y1;
      }
    }
    let yy = yEnd - (lines.length - 1) * lh;
    for (const L of lines) {
      if (o.shade) { ctx.fillStyle = 'rgba(18,26,30,.42)'; rounded(ctx, cx - L.w / 2 - 6, yy - lh / 2, L.w + 12, lh, 3); ctx.fill(); }
      let x = cx - L.w / 2;
      L.items.forEach((it, i) => { if (i) x += 12; x = drawPart(ctx, x, yy, it, px, false, colour); });
      yy += lh;
    }
    ctx.restore();
  }

  /* ---- a menu: rows of choices, one of them chosen (Edge to edge 7.299: the build menu) ----------------------------- */
  /* rows: strings, each "{key} what it is · a note"; chosen: the row lit; opt.title: words with keys over the rows;
     opt.y: its top (default 0.3 of the height). Drawn down the left of the stretch no panel covers, in the prompt's look:
     the chosen row in the prompt's amber with a bar before it, the others pale, their notes grey and small. Returns the
     box drawn. */
  function menu(ctx     , W        , H        , rows       , chosen        , opt      )      {
    const o = opt || {}, px = 12, sx = 10, lh = 22, gap = 12, th = 20;
    const items = rows.map((r) => parse(r)), title = o.title ? parse(o.title) : null;
    if (!items.length) return null;
    ctx.save();
    const y0 = o.y != null ? o.y : Math.round(H * 0.3), span = clear(ctx.canvas, y0, W, H), x0 = Math.round(span.x0 + 16);
    const rowW = (r        , on         ) => r.reduce((a, p, i) => a + (i ? gap : 0) + partW(ctx, p, i ? sx : px, i === 0 && on), 0);
    let w = title ? rowW(title, false) : 0;
    items.forEach((r, k) => { w = Math.max(w, rowW(r, k === chosen)); });
    w += 26;
    const h = items.length * lh + (title ? th : 0) + 10;
    ctx.fillStyle = 'rgba(18,26,30,.64)'; rounded(ctx, x0, y0, w, h, 5); ctx.fill();
    let yy = y0 + 5;
    if (title) {
      let x = x0 + 13;
      title.forEach((p, i) => { if (i) x += gap; x = drawPart(ctx, x, yy + th / 2, p, sx, false, 'rgba(232,238,240,.92)'); });
      yy += th;
    }
    items.forEach((r, k) => {
      const on = k === chosen, mid = yy + lh / 2;
      if (on) { ctx.fillStyle = '#f2c46b'; ctx.fillRect(x0 + 5, yy + 5, 3, lh - 10); }
      let x = x0 + 13;
      r.forEach((p, i) => {
        if (i) x += gap;
        x = drawPart(ctx, x, mid, p, i ? sx : px, i === 0 && on, i ? 'rgba(200,210,214,.72)' : on ? '#f2c46b' : 'rgba(232,238,240,.9)');
      });
      yy += lh;
    });
    ctx.restore();
    return { x: x0, y: y0, w, h };
  }

  /* ---- the same in the page's own elements (a driver's line, the helm, the air viewer's films) ----------------------- */
  const esc = (s        ) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }       )[c]);
  function html(text     )         {
    return parse(text).map((p) => p.toks.map((t) => (t.k ? t.k.map((k) => '<kbd class="ck' + (t.off || p.off ? ' off' : '') + '">' + esc(k) + '</kbd>').join('') : esc(t.t || ''))).join(' ')).join(' <span class="ck-dot">·</span> ');
  }
  const css = document.createElement('style');
  css.textContent = 'kbd.ck{display:inline-block;min-width:1.45em;padding:0 .38em;margin:0 .12em;border-radius:3px;background:#ecf0f2;color:#15212a;' +
    'font:700 .9em/1.5 ui-monospace,monospace;text-align:center;box-shadow:0 1.5px 0 #687a80;vertical-align:baseline}' +
    'kbd.ck.off{background:#969ea2;color:#1c2226;box-shadow:0 1.5px 0 #3c4246}.ck-dot{opacity:.55;margin:0 .2em}';
  (document.head || document.documentElement).appendChild(css);

  Wn.CinderKeys = { MAP, parse, plain, prompt, strip, menu, html, clear, font, covered };
})();
