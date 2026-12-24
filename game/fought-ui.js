/* GENERATED from src/fought-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* fought-ui.ts (Already fought 7.407): the library of fought battles.

   One sheet. Down its left side every battle there is: those that come with the game, those kept on this machine, those being
   fought at this moment, and any other shelf whose address has been put in. On the right the one chosen, moving: its men
   from above, its fire and its dead along a line of time, what there is to see in it, and what can be had of it. The line
   is the control as well as the picture: pointed at, it shows the battle at that second; clicked, it is where PLAY begins;
   its two ends pulled in, they are the part that is taken down. A download fills in along it, eight seconds at a time.

   FIGHTING AHEAD. Whatever the page can launch (a card of the PLAY screen, the operation form, the battle on the page now)
   can be fought first, on another core, and played when it is done, or as soon as the fight is far enough on never to be
   caught up with (FO.wait). A launch asked for that way goes through every hand that shapes a launch and is
   caught as the battle would be made (TP.asked), so what is fought ahead is what would have been fought here.

   The line of time a battle is played on is fought-bar.ts's. What is drawn here is drawn from a file's outline (where every
   man was each second, fought.ts) and its count of each second, without the battle: a few hundred kilobytes. */
(function (root     ) {
  'use strict';
  const TP = root.CinderTape, FO = root.CinderFought, ST = FO && FO.store, SIM = root.CinderSim;
  if (!TP || !ST || !SIM || typeof document === 'undefined') return;
  const S = SIM.Simulation, q = (s        )      => document.querySelector(s);
  const UI      = root.CinderFoughtUI = {};
  const el = (tag        , cls                , text      )      => { const n      = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; };
  const btn = (text        , cls               , title        , go                  )      => { const b = el('button', cls, text); b.type = 'button'; b.title = title; b.onclick = (e     ) => { e.stopPropagation(); go(e); }; return b; };
  const keepIt = (k        , v      )      => { try { if (v === undefined) return JSON.parse(localStorage.getItem('cinderline.fought.' + k) || 'null'); localStorage.setItem('cinderline.fought.' + k, JSON.stringify(v)); } catch (e) { /* not kept */ } return null; };
  const clock = (t        )         => { const s = Math.max(0, Math.floor(t + 1e-6)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const size = (b        )         => (b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e7 ? Math.round(b / 1e6) + ' MB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB');
  const some = (n        , one        , many         )         => n.toLocaleString('en-GB') + ' ' + (n === 1 ? one : many || one + 's');
  const long = (s        )         => (s < 50 ? Math.max(1, Math.round(s)) + ' s' : s < 5400 ? (s < 600 ? (Math.round(s / 6) / 10).toString() : String(Math.round(s / 60))) + ' min' : (s / 3600).toFixed(1) + ' h');
  const sheet = document.createElement('link'); sheet.rel = 'stylesheet'; sheet.href = 'fought.css'; document.head.append(sheet);

  /* ---- drawing -------------------------------------------------------------------------------------------------------- */
  /* the page's own colours, by day and by night, for what is drawn on a canvas */
  let inks      = null, inkAt = -1e9;
  const ink = ()      => {
    const t = performance.now(); if (inks && t - inkAt < 1000) return inks; inkAt = t; const c = getComputedStyle(document.body), v = (n        , d        )         => c.getPropertyValue('--ui-' + n).trim() || d;
    return inks = { ink: v('ink', '#2f3f45'), mid: v('ink-2', '#4d626b'), soft: v('ink-3', '#71858d'), faint: v('ink-4', '#9aa9ae'), line: v('line', '#c3cfc8'), sunk: v('sunk', '#e7ece7'), panel: v('panel-solid', '#f7f9f6'), side: [v('blue', '#3c7fa0'), v('red', '#a85f45'), v('ink-3', '#71858d')], accent: v('accent', '#5c7d52'), warn: v('warn', '#a8803a') };
  };
  const fit = (cv     , w        , h        )                           => { const d = Math.min(2, root.devicePixelRatio || 1), W = Math.max(1, Math.round(w * d)), H = Math.max(1, Math.round(h * d)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return c; };

  /* A battle's pulse: its fire as a wave about the middle (the square root of it, so that the quiet shows beside the loud), and
     the men it cost, the first side's up from the middle and the second's down. `n`: the seconds the width stands for. */
  const wave = (c                          , x        , y        , w        , h        , P     , n        , o      = {})       => {
    const I = ink(), sh           = (P && P.shots) || [], hu = (P && P.hurt) || [[], []], mid = y + h / 2, half = h / 2 - 1, cols = Math.max(2, Math.floor(w / 2)); if (!(n > 0)) return;
    const A = new Float32Array(cols); let top = 0;
    for (let j = 0; j < cols; j++) {
      const a = j / cols * n, b = (j + 1) / cols * n; let v = 0;
      if (b - a >= 1) { let m = 0; for (let i = Math.floor(a); i < Math.min(sh.length, Math.ceil(b)); i++) { v += sh[i]; m++; } v = m ? v / m : 0; } else { const u = Math.max(0, (a + b) / 2 - .5), i = Math.floor(u), f = u - i; v = (sh[i] || 0) * (1 - f) + (sh[i + 1] || 0) * f; }
      A[j] = v; if (v > top) top = v;
    }
    if (top > 0) {
      const at = (j        )         => { const v = (A[Math.max(0, j - 1)] + 2 * A[j] + A[Math.min(cols - 1, j + 1)]) / 4; return v > 0 ? Math.max(.6, half * .92 * Math.sqrt(v / top)) : 0; };
      c.beginPath(); c.moveTo(x, mid); for (let j = 0; j < cols; j++) c.lineTo(x + (j + .5) / cols * w, mid - at(j)); c.lineTo(x + w, mid); for (let j = cols - 1; j >= 0; j--) c.lineTo(x + (j + .5) / cols * w, mid + at(j)); c.closePath(); c.globalAlpha = o.pale || .3; c.fillStyle = I.soft; c.fill(); c.globalAlpha = 1;
    }
    c.globalAlpha = .5; c.fillStyle = I.soft; c.fillRect(x, mid - .5, w, 1); c.globalAlpha = 1;
    /* a man is a man however wide the line: his bar the same height whether one fell that second or he was one of five */
    let most = 3; for (const s of [0, 1]) for (const v of hu[s] || []) if (v > most) most = v; const one = half / most, bw = Math.max(1.5, Math.min(5, w / n * .7));
    for (const s of [0, 1]) { c.fillStyle = I.side[s]; const H           = hu[s] || []; for (let i = 0; i < H.length && i < n; i++) if (H[i]) c.fillRect(x + (i + .5) / n * w - bw / 2, s ? mid : mid - H[i] * one, bw, H[i] * one); }
  };

  /* The ground and the men from above at a second of the battle: `D` has map, plan, over (the outline), pulse, marks. */
  const above = (c                          , w        , h        , D     , t        , o      = {})       => {
    const I = ink(), M = D.map; if (!M) return; const k = Math.min(w / M.w, h / M.h), ox = (w - M.w * k) / 2, oy = (h - M.h * k) / 2, X = (x        )         => ox + x * k, Y = (y        )         => oy + y * k;
    c.save(); c.beginPath(); c.rect(ox, oy, M.w * k, M.h * k); c.clip(); c.fillStyle = I.sunk; c.fillRect(ox, oy, M.w * k, M.h * k); const G = D.plan;
    if (G) {
      c.strokeStyle = I.line; c.lineCap = 'round'; c.lineJoin = 'round'; for (const r of G.r) { c.lineWidth = Math.max(.8, r[0] * k); c.beginPath(); for (let i = 1; i + 1 < r.length; i += 2) c.lineTo(X(r[i]), Y(r[i + 1])); c.stroke(); }
      c.fillStyle = I.faint; c.globalAlpha = .55; for (let i = 0; i + 3 < G.b.length; i += 4) c.fillRect(X(G.b[i] - G.b[i + 2] / 2), Y(G.b[i + 1] - G.b[i + 3] / 2), Math.max(1, G.b[i + 2] * k), Math.max(1, G.b[i + 3] * k)); c.globalAlpha = 1;
    }
    const O = D.over; let s = Math.floor(t); const P = D.pulse;
    /* where the firing is, warm */
    if (P && P.at && P.shots && s >= 0 && s < P.shots.length && P.at[s * 2] >= 0) {
      let top = 1; for (const v of P.shots) if (v > top) top = v; const a = Math.sqrt(P.shots[s] / top), R = 18 + 46 * a, gx = X(P.at[s * 2]), gy = Y(P.at[s * 2 + 1]), g = c.createRadialGradient(gx, gy, 0, gx, gy, R); g.addColorStop(0, I.warn); g.addColorStop(1, 'transparent'); c.globalAlpha = .34 * a; c.fillStyle = g; c.fillRect(gx - R, gy - R, R * 2, R * 2); c.globalAlpha = 1;
    }
    if (O && O.length) {
      s = Math.max(0, Math.min(O.length - 1, s)); const a = O[s], b = O[Math.min(O.length - 1, s + 1)] || a, f = Math.max(0, Math.min(1, t - s)), n = a.length / 3, sx = M.w * k / 255, sy = M.h * k / 255, r = o.dot || Math.max(1, Math.min(2.6, k * 1.7));
      for (const pass of [0, 1]) for (let i = 0; i < n; i++) {
        const st = a[i * 3 + 2]; if (st & 16) continue; const lost = !!(st & 9); if (lost !== !pass) continue; const same = i * 3 + 2 < b.length, x = ox + (a[i * 3] + (same ? (b[i * 3] - a[i * 3]) * f : 0)) * sx, y = oy + (a[i * 3 + 1] + (same ? (b[i * 3 + 1] - a[i * 3 + 1]) * f : 0)) * sy;
        c.fillStyle = I.side[st & 4 ? 2 : st & 2 ? 1 : 0]; if (lost) { c.globalAlpha = .5; c.fillRect(x - r, y - .5, r * 2, 1); c.fillRect(x - .5, y - r, 1, r * 2); c.globalAlpha = 1; } else if (r < 1.5) c.fillRect(x - r, y - r, r * 2, r * 2); else { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
      }
    }
    for (const m of D.marks || []) {
      const d = t - m[0]; if (m[1] === 'wreck' ? d < 0 : d < 0 || d > 1.6) continue; const x = X(m[2]), y = Y(m[3]);
      if (m[1] === 'wreck') { c.strokeStyle = I.ink; c.lineWidth = 1.2; c.strokeRect(x - 2.5, y - 2.5, 5, 5); continue; } if (m[1] !== 'blast' && m[1] !== 'down' && m[1] !== 'dead') continue;
      const f = d / 1.6; c.globalAlpha = (1 - f) * .8; c.strokeStyle = m[1] === 'blast' ? I.warn : I.ink; c.lineWidth = 1.3; c.beginPath(); c.arc(x, y, m[1] === 'blast' ? 2 + 16 * Math.sqrt(f) * Math.max(.5, m[4] || 1) : 9 - 6 * f, 0, 6.2832); c.stroke(); c.globalAlpha = 1;
    }
    c.restore();
  };

  /* ---- what there is to see ------------------------------------------------------------------------------------------------ */
  /* From the count of each second and the marks: the first shot, the first man down, the heaviest half minute, the first vehicle
     lost, ground taken, the end. */
  const sights = (P     , marks       , seconds        , names          )        => {
    const out        = [], sh           = (P && P.shots) || [], hu = (P && P.hurt) || [[], []], put = (t        , say        )       => { if (t >= 0) out.push({ t, say }); };
    put(sh.findIndex((v) => v > 0), 'First shot'); const D = (marks || []).find((m) => m[1] === 'down' || m[1] === 'dead'); put(D ? D[0] : sh.findIndex((_, i) => hu[0][i] || hu[1][i]), 'First man down');
    const W = Math.min(30, Math.floor(sh.length / 4)); if (W >= 5) { let run = 0, best = -1, at = -1; for (let i = 0; i < sh.length; i++) { const v = (j        )         => sh[j] + 25 * ((hu[0][j] || 0) + (hu[1][j] || 0)); run += v(i); if (i >= W) run -= v(i - W); if (i >= W - 1 && run > best) { best = run; at = i - W + 1; } } if (best > 0) put(at, W === 30 ? 'The heaviest half minute' : 'The heaviest of it'); }
    const V = (marks || []).find((m) => m[1] === 'wreck'); if (V) put(V[0], 'First vehicle lost'); const T = (marks || []).find((m) => m[1] === 'taken' && Array.isArray(m[4]) && m[4][1] >= 0); if (T) put(T[0], names[T[4][1]] + ' take ' + T[4][0]);
    const E = (marks || []).find((m) => m[1] === 'end'); if (E) put(E[0], 'The end'); return out.filter((s) => s.t <= seconds).sort((a, b) => a.t - b.t);
  };
  Object.assign(UI, { el, btn, clock, size, some, long, ink, fit, wave, above, sights, keepIt });

  /* ---- the sheet ------------------------------------------------------------------------------------------------------------ */
  const lib = el('div', 'hidden'); lib.id = 'foLib'; const shell = el('div', 'fo-shell'), list = el('nav', 'fo-list'), pane = el('section', 'fo-pane'); lib.append(shell); document.body.append(lib);
  const top = el('div', 'fo-head'), words = el('div'); words.append(el('div', 'fo-eyebrow', 'ALREADY FOUGHT'), el('h2', null, 'The battle library'), el('p', 'fo-sub', 'Battles too large to be fought as they happen, fought beforehand and kept to the step. Nothing in them is worked out again, so they play in full at any speed, from wherever you like to stand; and at any moment you can take one over, and it is yours from there.'));
  const picker = document.createElement('input'); picker.type = 'file'; picker.accept = '.fought'; picker.hidden = true; picker.onchange = () => { const f = picker.files && picker.files[0]; picker.value = ''; if (f) UI.file(f); };
  const acts = el('div', 'fo-acts'); acts.append(picker, btn('OPEN A FILE', null, 'A battle kept as a file (.fought). It can be dropped on the page too', () => picker.click()), btn('BACK TO THE FIELD', null, 'Escape', () => close())); top.append(words, acts); const both = el('div', 'fo-both'); both.append(list, pane); shell.append(top, both);

  const V      = { on: false, shelf: [], error: null, kept: [], more: new Map(), pick: null, D: null, t: 0, hover: null, start: 0, from: 0, to: 0, minds: true, room: null, token: 0, sure: 0 };
  let wasPaused      = null;
  function open(which         )       {
    if (!V.on) { V.on = true; if (typeof paused !== 'undefined') { wasPaused = paused; paused = true; } lib.classList.remove('hidden'); if (typeof sync === 'function') sync(); }
    refresh().then(() => { const all = everything(); const id = which || V.pick || (all[0] && all[0].id) || 'ahead'; choose(id); }); requestAnimationFrame(turn);
  }
  function close()       { if (!V.on) return; V.on = false; lib.classList.add('hidden'); if (wasPaused !== null && typeof paused !== 'undefined') { paused = wasPaused; wasPaused = null; } if (typeof sync === 'function') sync(); }
  addEventListener('keydown', (e     ) => { if (!V.on) return; if (e.key === 'Escape') { e.preventDefault(); close(); } if (!(e.target && e.target.matches && e.target.matches('input,select'))) e.stopImmediatePropagation(); }, true);

  const everything = ()        => [...V.shelf, ...[...V.more.values()].flatMap((m     ) => m.battles), ...V.kept.map((r     ) => r.card), ...TP.fights.map((f     ) => ({ id: f.id }))];
  const cardOf = (id        )      => V.shelf.find((c     ) => c.id === id) || [...V.more.values()].flatMap((m     ) => m.battles).find((c     ) => c.id === id) || (V.kept.find((r     ) => r.id === id) || {}).card || null;
  const recOf = (id        )      => V.kept.find((r     ) => r.id === id) || null;
  /* what of a battle is here, as it stands and as a download has got to */
  const here = (id        , n        )          => { const T = ST.taking.get(id), r = recOf(id); return !!(r && r.names[n] !== undefined) || !!(T && T.head && T.names.includes(n) && !T.left.has(n)); };
  const share = (id        , c     )         => { const T = ST.taking.get(id), r = recOf(id), b = Math.max(r ? r.bytes : 0, T ? T.got : 0); return c && c.bytes ? Math.min(1, b / c.bytes) : r ? 1 : 0; };
  let fresh                      = null;
  function refresh()               {
    return fresh || (fresh = Promise.all([ST.catalogue(), ST.list(), ST.room()]).then(([c, k, room]) => { V.shelf = c.battles; V.error = c.error; V.kept = k.filter((r     ) => r.card); V.room = room; fresh = null; rows(); return V; }));
  }
  UI.library = V; UI.open = open; UI.close = close; UI.refresh = refresh; UI.cardOf = cardOf;

  /* ---- the list ---- */
  function rows()       {
    list.textContent = ''; const shelves = new Set([...V.shelf, ...[...V.more.values()].flatMap((m     ) => m.battles)].map((c     ) => c.id)), group = (t        )       => { list.append(el('div', 'fo-group', t)); };
    if (TP.fights.length) { group('BEING FOUGHT'); for (const f of TP.fights) list.append(row(f.id, f.head.title, f)); }
    group('WITH THE GAME'); for (const c of V.shelf) list.append(row(c.id, c.title, null, c)); if (!V.shelf.length) list.append(el('p', 'fo-none', V.error || 'None yet.'));
    const own = V.kept.filter((r     ) => !shelves.has(r.id) && !TP.fights.some((f     ) => f.id === r.id)); if (own.length) { group('KEPT ON THIS MACHINE'); for (const r of own) list.append(row(r.id, r.card.title, null, r.card)); }
    for (const [at, m] of V.more) { group('FROM ' + String(at).replace(/^https?:\/\//, '').slice(0, 34).toUpperCase()); for (const c of m.battles) list.append(row(c.id, c.title, null, c)); if (m.error) list.append(el('p', 'fo-none', m.error)); }
    const foot = el('div', 'fo-more'), to = (id        , t        , title        )       => { const b = btn(t, V.pick === id ? 'on' : null, title, () => choose(id)); b.dataset.id = id; foot.append(b); }; to('ahead', '+  FIGHT ONE AHEAD', 'Any battle the page can launch, fought first on another core and then played in full'); to('shelf', '+  ANOTHER SHELF', 'Battles someone else has put up, by the address of their list'); list.append(foot); marks2();
  }
  function row(id        , title        , f     , c      )      {
    const b = el('button', 'fo-row' + (V.pick === id ? ' on' : '')); b.type = 'button'; b.dataset.id = id; b.onclick = () => choose(id); const cv = el('canvas'), P = f ? f.head.pulse : c, n = f ? f.want : c.seconds; b.append(el('b', null, title), cv, el('span', 'fo-meta', f ? '' : some(c.men, 'man', 'men') + ' · ' + clock(c.seconds)), el('span', 'fo-state')); wave(fit(cv, 72, 22), 0, 0, 72, 22, P, n); return b;
  }
  /* what each row says of itself, brought up to date without making the list again */
  function marks2()       {
    for (const b of list.querySelectorAll('.fo-row')) {
      const id = b.dataset.id, s = b.querySelector('.fo-state'), f = TP.fights.find((x     ) => x.id === id), T = ST.taking.get(id), c = cardOf(id);
      if (f) { b.querySelector('.fo-meta').textContent = f.head.men ? some(f.head.men, 'man', 'men') + ' · ' + clock(f.want) : 'setting out'; s.textContent = f.state === 'fighting' ? clock(f.head.seconds) + ' fought' : f.state; s.className = 'fo-state going'; wave(fit(b.querySelector('canvas'), 72, 22), 0, 0, 72, 22, f.head.pulse, f.want); continue; }
      const h = share(id, c), going = T && (T.state === 'going' || T.state === 'waiting'); s.textContent = going ? Math.floor(100 * T.got / Math.max(1, T.bytes)) + '%' : T && T.state === 'paused' ? 'paused' : h >= .999 ? 'here' : h > 0 ? 'part here' : c ? size(c.bytes) : ''; s.className = 'fo-state' + (going ? ' going' : h > 0 ? ' here' : '');
    }
  }

  /* ---- the one chosen ---- */
  async function choose(id        )                {
    V.pick = id; V.sure = 0; for (const b of list.querySelectorAll('[data-id]')) b.classList.toggle('on', b.dataset.id === id); const my = ++V.token; V.D = null;
    if (id === 'ahead') { aheadPane(); return; } if (id === 'shelf') { shelfPane(); return; }
    const f = TP.fights.find((x     ) => x.id === id); if (f) { V.D = { id, fight: f, card: null, head: f.head, src: f }; V.t = 0; V.start = 0; V.from = 0; V.to = f.want; fightPane(f); return; }
    const c = cardOf(id); if (!c) { pane.textContent = ''; pane.append(el('p', 'fo-none', 'Choose a battle.')); return; }
    V.D = { id, card: c, head: null, over: null, src: null, map: c.map, pulse: { shots: c.shots, hurt: c.hurt }, marks: [], names: c.names || ['Blue', 'Red'], seconds: c.seconds }; V.t = 0; V.start = 0; V.from = 0; V.to = c.seconds; battlePane();
    try {
      const src = await ST.source(c), head = await src.open(); if (my !== V.token) { src.close(); return; } Object.assign(V.D, { src, head, plan: head.plan, map: head.map, pulse: head.pulse, marks: head.marks || [], seconds: head.seconds, names: head.names || V.D.names }); V.to = head.seconds; battlePane();
      if (src.can('o')) { const over = FO.readOutline(await src.section('o')); if (my === V.token) V.D.over = over; }
    } catch (e     ) { if (my === V.token) { V.D.error = String((e && e.message) || e); battlePane(); } }
  }

  /* a line of time to point at: the pulse over it, what is here of the battle under it, and the part wanted between its two grips */
  function line()      {
    const box = el('div', 'fo-line'), cv = el('canvas'); box.append(cv); let drag                = null; const at = (e     )         => { const r = cv.getBoundingClientRect(); return Math.max(0, Math.min(V.D.seconds, (e.clientX - r.left) / Math.max(1, r.width) * V.D.seconds)); }, px = (e     , t        )         => { const r = cv.getBoundingClientRect(); return Math.abs((e.clientX - r.left) - t / V.D.seconds * r.width); };
    const near = (e     )                => (!V.D || V.D.fight || !V.D.src || V.D.src.kind === 'file' ? null : px(e, V.from) < 8 && px(e, V.from) <= px(e, V.to) ? 'from' : px(e, V.to) < 8 ? 'to' : null);
    cv.onpointermove = (e     ) => { if (!V.D) return; if (drag) { const t = Math.round(at(e)); if (drag === 'from') V.from = Math.max(0, Math.min(V.to - 8, t)); else V.to = Math.min(V.D.seconds, Math.max(V.from + 8, t)); V.hover = drag === 'from' ? V.from : V.to; says(); return; } V.hover = at(e); cv.style.cursor = near(e) ? 'ew-resize' : 'pointer'; };
    cv.onpointerleave = () => { if (!drag) V.hover = null; }; cv.onpointerdown = (e     ) => { if (!V.D) return; drag = near(e); if (drag) cv.setPointerCapture(e.pointerId); else { V.start = at(e); V.t = V.start; says(); } }; cv.onpointerup = () => { drag = null; }; cv.ondblclick = () => { V.from = 0; V.to = V.D.seconds; says(); };
    return box;
  }
  const fact = (dl     , k        , v     )       => { if (v === null || v === undefined || v === '') return; dl.append(el('dt', null, k), el('dd', null, v)); };
  const ground = (c     )         => (c.ground && c.ground !== 'barren' ? String(c.ground) + ', ' : '') + (c.map ? Math.round(c.map.w).toLocaleString('en-GB') + ' by ' + Math.round(c.map.h).toLocaleString('en-GB') + ' m' : '');
  const pace = (F     , h        )         => { if (!F || !F.step || !h) return ''; const k = F.step / (h * 1000); return k > 1.05 ? k.toFixed(1) + ' times slower than it happened' : 'as fast as it happened'; };

  function battlePane()       {
    const D = V.D, c = D.card, H = D.head; pane.textContent = ''; const t = el('div', 'fo-title'); t.append(el('h3', null, c.title)); if (c.line) t.append(el('p', 'fo-say', c.line)); pane.append(t);
    const view = el('div', 'fo-view'), map = el('canvas', 'fo-map'), dl = el('dl', 'fo-facts'); view.append(map, dl); D.canvas = map; const n = D.names, cs = c.sides || [0, 0], cl = c.left || [0, 0];
    fact(dl, 'On the field', cs[0].toLocaleString('en-GB') + ' ' + n[0] + ', ' + cs[1].toLocaleString('en-GB') + ' ' + n[1]); fact(dl, 'Standing at the end', cl[0].toLocaleString('en-GB') + ' and ' + cl[1].toLocaleString('en-GB')); fact(dl, 'Vehicles', c.vehicles || null); fact(dl, 'Ground', ground(c)); fact(dl, 'Hour', [c.hour, c.weather && c.weather !== 'seeded' ? String(c.weather).toLowerCase() : null].filter(Boolean).join(', '));
    fact(dl, 'Length', clock(c.seconds)); fact(dl, 'Rounds fired', c.rounds ? c.rounds.toLocaleString('en-GB') : null); fact(dl, 'It ends', c.result ? c.result.reason || String(c.result.result) : 'with the fight still going'); fact(dl, 'Was fought', H ? pace(c.fought, H.h) : null); fact(dl, 'By edition', c.edition); pane.append(view);
    const ln = line(); D.line = ln.firstChild; pane.append(ln); const chips = el('div', 'fo-chips'); for (const s of sights(D.pulse, D.marks, D.seconds, n)) { const b = btn(clock(s.t) + '  ' + s.say, null, 'Begin here', () => { V.start = Math.max(0, s.t - 3); V.t = V.start; says(); }); b.onpointerenter = () => { V.hover = s.t; }; b.onpointerleave = () => { V.hover = null; }; chips.append(b); } pane.append(chips);
    if (c.about) pane.append(el('p', 'fo-about', c.about)); if (D.error) pane.append(el('p', 'fo-bad', D.error)); const go = el('div', 'fo-go'), how = el('p', 'fo-how'), feet = el('div', 'fo-feet'); D.go = go; D.how = how; D.feet = feet; pane.append(go, how, feet); says();
  }
  /* what is still to come down for the part and the layers asked for */
  const wanting = ()                                                  => { const D = V.D; if (!D || !D.head) return { names: [], bytes: 0, all: 0 }; const c = ST.choose(D.head, { from: V.from, to: V.to >= D.seconds - .5 ? undefined : V.to, minds: V.minds }), S2 = new Map                (D.head.sections.map((s       ) => [s[0], s[2]])), left = c.names.filter((n        ) => !here(D.id, n)); return { names: left, bytes: left.reduce((a        , n        ) => a + (S2.get(n) || 0), 0), all: c.bytes }; };
  const whole = ()          => V.from <= .5 && V.to >= V.D.seconds - .5;
  /* the buttons and the sentence under them, from how things stand */
  function says()       {
    const D = V.D; if (!D || !D.go || D.fight) return; const c = D.card, T = ST.taking.get(D.id), W = wanting(), going = T && (T.state === 'going' || T.state === 'waiting' || T.state === 'asked'), r = recOf(D.id), far = !!c.url; D.go.textContent = ''; D.feet.textContent = '';
    const play = btn(V.start > .5 ? 'PLAY FROM ' + clock(V.start) : 'PLAY', 'go', far && W.bytes ? 'It is fetched as it plays; what has been taken down is not fetched again' : 'All of it is here', () => UI.play(D.card, { at: V.start })); play.disabled = !D.head; D.go.append(play);
    if (far && D.head) {
      if (going) D.go.append(btn('PAUSE', null, 'What has come is kept; it goes on from there', () => { T.pause(); })); else if (W.bytes) D.go.append(btn((T && T.state === 'paused' ? 'GO ON · ' : 'DOWNLOAD ' + (whole() ? (r && r.bytes > 1e5 ? 'THE REST · ' : '· ') : clock(V.from) + ' TO ' + clock(V.to) + ' · ')) + size(W.bytes), null, 'Kept on this machine, and played without the network', () => take()));
      const m = el('label', 'fo-check'), i      = document.createElement('input'); i.type = 'checkbox'; i.checked = V.minds; i.onchange = () => { V.minds = i.checked; says(); }; m.append(i, el('span', null, 'with their minds')); m.title = 'What each man knew, meant and was told: for looking through his eyes at what he knew of, and for a battle taken over to go on as it would have. Without them the picture is the same'; D.go.append(m);
    }
    let say = ''; const rate = (T && T.rate) || keepIt('rate') || 0;
    if (!D.head) say = D.error ? '' : 'Reading what it is…'; else if (T && T.error) say = 'It stopped: ' + T.error + ' What has come is kept.'; else if (going) say = size(T.got) + ' of ' + size(T.bytes) + (T.rate ? ' at ' + size(T.rate) + ' a second, about ' + long((T.bytes - T.got) / T.rate) + ' more' : T.state === 'waiting' ? ': the line went, and is being tried again' : '') + '. It can be played meanwhile.';
    else if (far && W.bytes) { const least = ST.choose(D.head, { from: V.from, to: V.to, minds: false }).bytes; say = (whole() ? 'All of it: ' : 'That part: ') + size(W.all) + (V.minds && W.all - least > 1e5 ? ', ' + size(W.all - least) + ' of it minds' : '') + (rate ? ', about ' + long(W.bytes / rate) + ' at the last download\'s pace' : '') + '. PLAY fetches it as it goes, ' + size(c.bytes / Math.max(1, c.seconds)) + ' for each second of battle.' + (V.room && V.room.free < W.bytes * 1.1 ? ' There is room for ' + size(V.room.free) + ' here: take a part of it, or leave the minds.' : ''); }
    else say = (r ? size(r.bytes) + ' of it here' : 'All of it is here') + (V.room && V.room.free < 1e12 ? ', and room for ' + size(V.room.free) + ' more.' : '.'); D.how.textContent = say;
    if (D.head && (r || D.src && D.src.kind === 'file')) D.feet.append(btn('SAVE AS A FILE', null, 'What is here of it as one file, to keep or to give away', () => save())); if (D.head) D.feet.append(btn('COPY A LINK TO ' + clock(V.start), null, 'The address of this page with the battle and this second in it', () => { const a = location.href.split('#')[0] + '#battle=' + encodeURIComponent(D.id) + '&t=' + V.start.toFixed(1); (navigator.clipboard ? navigator.clipboard.writeText(a) : Promise.reject()).then(() => { D.how.textContent = 'The link is copied.'; }, () => { D.how.textContent = a; }); }));
    if (r) { D.feet.append(btn('CHECK IT', null, 'Every piece of it read back and compared with what it should be', () => check())); D.feet.append(btn(V.sure === 1 ? 'DELETE IT: SURE?' : 'DELETE', V.sure === 1 ? 'bad' : null, 'From this machine' + (far ? '; it can be taken down again' : '. There is no other copy unless you saved one'), async () => { if (V.sure !== 1) { V.sure = 1; says(); return; } V.sure = 0; const X = ST.taking.get(D.id); if (X) X.pause(); ST.taking.delete(D.id); await ST.remove(D.id); await refresh(); choose(far ? D.id : (everything()[0] || { id: 'ahead' }).id); })); }
  }
  function take()       {
    const D = V.D, T = ST.take(D.card, { from: V.from, to: whole() ? undefined : V.to, minds: V.minds }, (x     ) => { if (x.rate > 1e4) keepIt('rate', Math.round(x.rate)); if (x.state !== 'going' && x.state !== 'waiting') ST.list().then((k       ) => { V.kept = k.filter((r     ) => r.card); if (V.on) { rows(); if (V.D && V.D.id === D.id) says(); } UI.tell('download', x); }); });
    void T; says(); marks2();
  }
  async function save()                { const D = V.D; D.how.textContent = 'Putting it together…'; try { const b = await ST.file(D.src.kind === 'address' ? await ST.source(D.card) : D.src), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = D.id + '.fought'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); D.how.textContent = 'Saved as ' + a.download + ', ' + size(b.size) + '.'; } catch (e     ) { D.how.textContent = 'It could not be put together: ' + ((e && e.message) || e); } }
  async function check()                {
    const D = V.D, r = recOf(D.id); if (!r || !D.head) return; let n = 0; const bad           = [], all = D.head.sections.filter((s       ) => r.names[s[0]] !== undefined);
    for (const s of all) { const b = await ST.section(D.id, s[0]).catch(() => null); if (!b || b.length !== s[2] || FO.sum(b) !== s[3]) bad.push(s[0]); n++; if (V.D === D) D.how.textContent = 'Checking: ' + n + ' of ' + all.length; } if (V.D !== D) return;
    if (!bad.length) D.how.textContent = 'All ' + n + ' pieces are as they should be.'; else { const names = { ...r.names }; for (const b of bad) delete names[b]; D.how.textContent = some(bad.length, 'piece') + ' came to harm' + (D.card.url ? ' and will be fetched again.' : '.'); await ST.lose(D.id, bad); await refresh(); }
  }

  /* ---- a battle being fought ---- */
  function fightPane(f     )       {
    pane.textContent = ''; const D = V.D, t = el('div', 'fo-title'); t.append(el('h3', null, f.head.title), el('p', 'fo-say', f.head.line || 'Being fought on another core of this machine.')); const view = el('div', 'fo-view'), map = el('canvas', 'fo-map'), dl = el('dl', 'fo-facts'); view.append(map, dl); D.canvas = map; D.dl = dl; const ln = line(); D.line = ln.firstChild; D.go = null; D.fgo = el('div', 'fo-go'); D.how = el('p', 'fo-how'); D.feet = el('div', 'fo-feet'); pane.append(t, view, ln, D.fgo, D.how, D.feet); D.shown = null; fightSays();
  }
  function fightSays()       {
    const D = V.D; if (!D || !D.fight || !D.fgo) return; const f = D.fight, H = f.head; D.map = H.map; D.plan = H.plan; D.over = f.over; D.pulse = H.pulse; D.marks = H.marks; D.seconds = f.want; const done = H.seconds || 0, r = f.rate, wait = TP.waitMore(f.want, done, r), live = f.state === 'fighting' || f.state === 'paused';
    D.dl.textContent = ''; fact(D.dl, 'Men', H.men ? H.men.toLocaleString('en-GB') : null); fact(D.dl, 'Fought', clock(done) + ' of ' + clock(f.want)); fact(D.dl, 'Pace', r ? r.toFixed(2) + ' of real time' : null); fact(D.dl, 'Done in', live && r && f.state === 'fighting' ? long((f.want - done) / r) : null); fact(D.dl, 'Down so far', H.pulse && H.pulse.hurt ? H.pulse.hurt.map((a          ) => a.reduce((x, y) => x + y, 0)).join(' and ') : null); fact(D.dl, 'Kept so far', f.map.size ? size(H.sections.reduce((a        , s       ) => a + s[2], 0)) : null);
    const sig = [f.state, done >= 8, wait > 0, f.opens, V.sure].join(); if (sig !== D.shown) {
      D.shown = sig; D.fgo.textContent = ''; D.feet.textContent = '';
      const w = btn('WATCH NOW', wait > 0 ? null : 'go', 'What has been fought so far, and the rest as it comes: it waits where it catches the fight up', () => UI.playSource(f, {})); w.disabled = done < 8 || f.state === 'failed'; D.fgo.append(w);
      if (live && wait > 0) { const o = el('label', 'fo-check'), i      = document.createElement('input'); i.type = 'checkbox'; i.checked = !!f.opens; i.onchange = () => { f.opens = i.checked; fightSays(); }; o.append(i, el('span', null, 'open it when it need never wait')); D.fgo.append(o); }
      if (live) D.feet.append(btn(f.state === 'paused' ? 'GO ON' : 'PAUSE', null, 'The fight held, and what it has done kept', () => { f.pause(f.state !== 'paused'); fightSays(); }), btn('A MINUTE MORE', null, 'Fight it a minute further', () => { f.more(60); fightSays(); }), btn('THAT IS ENOUGH', null, 'Ended here: what has been fought is a battle like any other', () => f.quit())); D.feet.append(btn(V.sure === 1 ? 'GIVE IT UP: SURE?' : 'GIVE IT UP', V.sure === 1 ? 'bad' : null, 'Stopped, and nothing of it kept', async () => { if (V.sure !== 1) { V.sure = 1; fightSays(); return; } V.sure = 0; await f.drop(); await refresh(); choose('ahead'); }));
    }
    D.how.textContent = f.failed ? 'It could not be fought: ' + f.failed : f.full ? 'It is fought on, but no more of it can be kept: ' + f.full : f.state === 'loading' ? 'The game is being loaded on another core.' : f.state === 'building' ? 'The ground and the men are being made.' : f.state === 'paused' ? 'Held.' : !r ? 'The first seconds tell how fast this machine fights it.' : r >= 1 ? 'It is fought faster than it happens: watch when you like.' : wait > 0 ? 'Watched from now, it would catch the fight up. In ' + long(wait) + ' it can be watched from the start to the end without a wait.' : 'It is far enough on: watched from now, it never waits.';
  }

  /* ---- fighting one ahead ---- */
  const LENGTHS = [120, 180, 300, 600, 900]; let secs = keepIt('seconds') || 300;
  /* how long this machine will be at a fight, going by the last it fought: a step costs about as much for each man */
  const took = (men        )         => { const L = keepIt('pace'); return L && L.men && L.r ? long(secs / (L.r * L.men / Math.max(1, men))) : ''; };
  const standing = ()      => (typeof sim !== 'undefined' && sim && sim.units && !(TP.sim === sim) ? sim : null);
  /* Whether a battle is one another core can fight: the page's own workshops are not (ghost-thread.ts pageOnly). */
  const portable = (st     )          => { const T = root.CinderThread; return !!st && !(T && T.pageOnly && T.pageOnly.includes(st.mode)) && !st.campaign; };
  function aheadPane()       {
    pane.textContent = ''; const t = el('div', 'fo-title'); t.append(el('h3', null, 'Fight one ahead'), el('p', 'fo-say', 'The battle first, on another core and at whatever pace this machine has. Then the picture, in full, as often as you like.')); pane.append(t);
    const len = el('label', 'fo-pick'), sel      = document.createElement('select'); for (const n of LENGTHS) { const o = document.createElement('option'); o.value = String(n); o.textContent = n / 60 + ' minutes of it'; sel.append(o); } sel.value = String(LENGTHS.includes(secs) ? secs : 300); sel.onchange = () => { secs = +sel.value; keepIt('seconds', secs); aheadPane(); }; len.append(el('span', null, 'How much'), sel); pane.append(len);
    const three = el('div', 'fo-three'), put = (h        , p        , b     )       => { const c = el('div', 'fo-way'); c.append(el('b', null, h), el('p', null, p), b); three.append(c); }, g = standing(), ok = g && portable(S.settings) && !g.campaign, b1 = btn('FIGHT IT', 'go', 'From its beginning, by the same seed', () => aheadHere()); b1.disabled = !ok;
    put('The battle on the page', g ? some(g.units.length, 'man', 'men') + ' on ' + Math.round(g.map.w) + ' m of ground. The same battle again from its start, by its own seed, fought through by both sides\' commanders.' + (ok ? (took(g.units.length) ? ' About ' + took(g.units.length) + ', by the last one fought here.' : '') : ' This one is made on the page and cannot be fought elsewhere.') : 'There is no battle of its own on the page.', b1);
    put('One you set up', 'The operation form, with everything it has: the ground, the hour, the guns, and armies of twice the size that can be fought as it happens. FIGHT IT AHEAD is beside its launch buttons.', btn('OPEN THE FORM', null, 'The operation form', () => { close(); q('#newOperation')?.click(); }));
    put('Anything on the PLAY screen', 'With this on, whatever is started from the PLAY screen is fought first and kept here.', (() => { const m = el('label', 'fo-check'), i      = document.createElement('input'); i.type = 'checkbox'; i.checked = UI.aheadOn; i.onchange = () => { UI.aheadOn = i.checked; }; m.append(i, el('span', null, 'fight them first')); return m; })()); pane.append(three);
    pane.append(el('p', 'fo-about', 'A battle this machine fights at half the pace it happens takes ten minutes for five of battle. It can be watched before that: once half of it is fought, the picture started from the beginning reaches the end just as the fight does. Meanwhile the page is free, though a large battle on it will share the machine with this one.'));
  }
  /* What is fought ahead has nothing to keep up with, so it may have more men than a battle fought as it happens (operations.ts
     FORCE): the form offers up to twice as many, and whichever of its buttons is pressed then, they are fought ahead. */
  const MOST = ()         => (S.forceCeilingModel && S.forceCeilingModel.most) || 64, LARGER = [96, 128];
  const asDone = (o     , quiet          )      => { if (o.settings.squads > MOST()) o.settings.most = o.settings.squads; const f = TP.fight(o); UI.lastFight = f; if (!quiet) open(f.id); return f; };
  function aheadHere()       { const g = standing(); if (!g) return; asDone({ settings: JSON.parse(JSON.stringify(S.settings)), seed: g.operationSeed != null ? g.operationSeed : g.diceSeed, seconds: secs, title: titleOf(S.settings, g) }); }
  const titleOf = (st     , g      , name         )         => { if (name) return name; const d = g && g.randomSkirmish && g.randomSkirmish.draw; if (d && d.title) return d.title; const m = String(st.scenario && st.scenario !== 'none' ? st.scenario : st.mode || 'battle').replace(/[-_]/g, ' '); return m.charAt(0).toUpperCase() + m.slice(1) + (g ? ', ' + some(g.units.length, 'man', 'men') : ''); };
  /* A launch caught as the battle would be made: every hand that shapes one has had its say by then, and none that comes after it
     finds a new battle. Nothing on the page is changed. */
  const CAUGHT = {}; UI.aheadOn = false;
  UI.divert = (go            , title         , quiet          )          => {
    const was = S.settings, held      = { seed: 0, st: null }; TP.asked = (seed     )       => { held.seed = seed; held.st = JSON.parse(JSON.stringify(S.settings)); throw CAUGHT; };
    try { go(); } catch (e) { if (e !== CAUGHT) throw e; } finally { TP.asked = null; S.settings = held.st ? was : S.settings; }
    if (!held.st) return false; if (!portable(held.st)) { UI.say('That one is made on the page, and cannot be fought ahead.'); return true; } asDone({ settings: held.st, seed: held.seed, seconds: secs, title: titleOf(held.st, null, title) }, quiet); return true;
  };
  /* For a screen of its own that covers the page (the sand table): its button has what is on it fought ahead, tells how far the
     fight is while the screen is worked at, and then plays it. `leave` is how that screen is left, `say` its own line. */
  UI.aheadBy = (b     , o                                                                                       )      => {
    let f      = null; const text = b.textContent, title = b.title;
    const tells = ()       => {
      if (f && f.failed) { o.say('It could not be fought: ' + f.failed); f = null; } if (f && f.state === 'dropped') f = null; const n = f && f.head ? f.head.seconds || 0 : 0, done = f && f.state === 'done';
      b.textContent = !f ? text : done ? 'Watch it fought' : n < 8 ? 'Being fought' : 'Watch · ' + clock(n) + ' fought'; b.disabled = !!f && !done && n < 8;
      b.title = !f ? title : done ? 'It is in ALREADY FOUGHT as well' : 'Fought on another core, ' + clock(n) + ' of ' + clock(f.want) + ' so far: watch it as it comes, or go on with this';
    };
    TP.watchers.push((what        , x     ) => { if (f && x === f && (what === 'fight' || what === 'kept')) tells(); });
    b.onclick = async () => {
      b.blur(); if (!f) { if (UI.divert(o.make, o.name(), true)) { f = UI.lastFight; tells(); o.say('Being fought on another core. The button tells how far it is'); } return; }
      const g = f; f = null; tells(); o.leave(); if (g.state === 'done') await refresh(); const c = g.state === 'done' && cardOf(g.id); if (c) UI.play(c); else UI.playSource(g, {});
    };
    return b;
  };
  /* the PLAY screen asks at each start (play-hub.ts) */
  UI.takes = (go            , title         )          => (UI.aheadOn ? UI.divert(go, title) : false);
  { const a = q('#launchAuto'); if (a) { const b = btn('FIGHT IT AHEAD', 'fo-ahead', 'Fought first on another core, then played in full from the library (Already fought)', () => { for (const i of q('#operationSetup').querySelectorAll('input')) if (!i.disabled && !i.checkValidity()) { i.reportValidity(); return; } UI.divert(() => { const v = q('#battleSeed') && q('#battleSeed').value; root.launchOperation(v ? Number(v) : undefined, true); }); q('#operationSetup').classList.add('hidden'); }); a.insertAdjacentElement('afterend', b);
    const n = q('#forceSize'); if (n) { for (const k of LARGER) { const o = document.createElement('option'); o.value = String(k); o.textContent = k + ' a side · fought ahead · ' + (k * 12).toLocaleString('en-GB') + '–' + (k * 16).toLocaleString('en-GB') + ' men'; n.append(o); }
      for (const id of ['#launchAuto', '#launchManual']) q(id)?.addEventListener('click', (e     ) => { if (+n.value > MOST()) { e.stopImmediatePropagation(); e.preventDefault(); b.click(); } }, true); } } }

  /* ---- another shelf ---- */
  function shelfPane()       {
    pane.textContent = ''; const t = el('div', 'fo-title'); t.append(el('h3', null, 'Another shelf'), el('p', 'fo-say', 'Battles put up by someone else, or by you from another machine.')); pane.append(t); const f = el('form', 'fo-pick'), i      = document.createElement('input'); i.type = 'url'; i.placeholder = 'https://…/battles/'; i.required = true; const b = el('button', 'go', 'LOOK'); f.append(i, b); f.onsubmit = async (e     ) => { e.preventDefault(); const a = i.value.trim(); if (!a) return; b.disabled = true; const c = await ST.catalogue(a); b.disabled = false; V.more.set(a, c); if (!c.error) ST.setShelves([...new Set([...ST.shelves(), a])]); rows(); if (c.battles[0]) choose(c.battles[0].id); else how.textContent = c.error || 'That shelf is empty.'; }; const how = el('p', 'fo-how', 'The address of a folder with an index.json made by scripts/fight-ahead.cjs. Nothing is fetched from it until you press LOOK. The place must allow other pages to read it.'); pane.append(f, how);
    for (const a of ST.shelves()) { const r = el('div', 'fo-feet'); r.append(btn(a, null, 'Look at it', async () => { V.more.set(a, await ST.catalogue(a)); rows(); }), btn('FORGET', null, 'Take it off this list', () => { ST.setShelves(ST.shelves().filter((x        ) => x !== a)); V.more.delete(a); rows(); shelfPane(); })); pane.append(r); }
  }

  /* ---- while it is open: the picture turns, the line follows ---- */
  let last = 0, slow = 0;
  function turn(now        )       {
    if (!V.on) return; requestAnimationFrame(turn); const dt = Math.min(.1, (now - last) / 1000); last = now; if (now - slow > 400) { slow = now; marks2(); if (V.D && V.D.fight) fightSays(); else if (V.D && ST.taking.get(V.D.id) && /going|waiting/.test(ST.taking.get(V.D.id).state)) says(); }
    const D = V.D; if (!D || !D.canvas || !D.seconds) return; const reach = D.fight ? Math.max(1, D.head.seconds || 1) : D.seconds;
    /* it goes round by itself, eight seconds of battle in one, and stands where the pointer is */
    if (V.hover === null) { V.t += dt * Math.max(4, Math.min(12, reach / 25)); if (V.t > reach) V.t = V.start < reach ? V.start : 0; } const t = V.hover === null ? V.t : Math.min(V.hover, reach);
    const w = D.canvas.clientWidth, h = D.canvas.clientHeight; if (w && h) { const c = fit(D.canvas, w, h); above(c, w, h, D, t); c.font = '600 11px ' + 'ui-monospace, Consolas, monospace'; c.fillStyle = ink().ink; c.globalAlpha = .75; c.fillText(clock(t), 7, 15); c.globalAlpha = 1; }
    const cv = D.line, lw = cv.clientWidth, lh = cv.clientHeight; if (!lw || !lh) return; const c = fit(cv, lw, lh), I = ink(), X = (s        )         => s / D.seconds * lw, H = D.head, ph = lh - 9; wave(c, 0, 0, lw, ph, D.pulse, D.seconds);
    if (H && H.parts) { const z = H.zero ? H.zero.t : 0, on = (n        )          => (D.fight ? D.src.map.has(n) : !D.card.url && D.src && D.src.kind !== 'kept' ? true : here(D.id, n)); H.parts.forEach((p       , i        ) => { const a = X(p[2] - z) + .5, b = X(p[3] - z) - .5; c.fillStyle = I.line; c.fillRect(a, ph + 3, b - a, 4); if (on('p' + i)) { c.fillStyle = I.accent; c.fillRect(a, ph + 3, b - a, on('m' + i) ? 4 : 2); } }); }
    if (!D.fight && (V.from > .5 || V.to < D.seconds - .5)) { c.fillStyle = I.panel; c.globalAlpha = .72; c.fillRect(0, 0, X(V.from), lh); c.fillRect(X(V.to), 0, lw - X(V.to), lh); c.globalAlpha = 1; }
    if (!D.fight && D.head && D.card.url) for (const s of [V.from, V.to]) { const x = Math.max(1.5, Math.min(lw - 1.5, X(s))); c.fillStyle = I.mid; c.fillRect(x - .75, 0, 1.5, ph); c.fillRect(x - 2.5, ph / 2 - 7, 5, 14); }
    if (V.start > .5) { c.fillStyle = I.accent; c.beginPath(); const x = X(V.start); c.moveTo(x - 4, 0); c.lineTo(x + 4, 0); c.lineTo(x, 6); c.fill(); } c.fillStyle = I.ink; c.fillRect(X(t) - .5, 0, 1, ph);
  }

  /* ---- the curtain --------------------------------------------------------------------------------------------------------- */
  /* Making the ground and the men of a large battle takes the page some seconds, and it can draw nothing meanwhile: so what is being
     done is said before each piece of it, over the battle's own picture. */
  const curtain = el('div', 'hidden'); curtain.id = 'foCurtain'; const box = el('div', 'fo-cbox'), ctitle = el('h2'), cline = el('p', 'fo-say'), cmap = el('canvas'), csay = el('p', 'fo-csay'), cbar = el('div', 'fo-cbar'), cact = el('div', 'fo-go'); cbar.append(el('i')); box.append(el('div', 'fo-eyebrow', 'ALREADY FOUGHT'), ctitle, cline, cmap, cbar, csay, cact); curtain.append(box); document.body.append(curtain);
  function raise(title        , say        , D     , t        )       { ctitle.textContent = title; cline.textContent = say || ''; csay.textContent = ''; cact.textContent = ''; cbar.classList.remove('hidden'); curtain.classList.remove('hidden', 'going'); picture(D, t); }
  function picture(D     , t        )       { cmap.classList.toggle('hidden', !(D && D.map)); if (D && D.map) { const w = 520, h = Math.round(Math.min(330, w * D.map.h / D.map.w)); cmap.style.width = w + 'px'; cmap.style.height = h + 'px'; above(fit(cmap, w, h), w, h, D, t); } }
  /* a battle the library had not opened: its ground, and its men once its outline has come (waited for a second at most) */
  const pictured = async (src     , H     , t        )                => {
    const D      = { map: H.map, plan: H.plan, pulse: H.pulse, marks: H.marks || [], over: null }; picture(D, t); if (!src.can('o')) return;
    const o = src.section('o').then((b            ) => { D.over = FO.readOutline(b); picture(D, t); }, () => { /* the ground alone */ }); await Promise.race([o, new Promise((ok) => setTimeout(ok, 1000))]);
  };
  /* the page's own view brought onto the fight at a second: where its fire is in the next few, or what happens next */
  function face(H     , t        )       {
    const P = H.pulse; let x = 0, y = 0, k = 0; const add = (a        , b        , w        )       => { x += a * w; y += b * w; k += w; };
    if (P && P.at) for (let s = Math.floor(t); s < Math.min(P.shots.length, t + 8); s++) if (P.at[s * 2] >= 0 && P.shots[s]) add(P.at[s * 2], P.at[s * 2 + 1], P.shots[s]);
    if (!k) for (const m of H.marks || []) if (m[0] >= t && m[0] < t + 20 && m[2] >= 0) add(m[2], m[3], 1); if (!k || !H.map || typeof project !== 'function') return;
    zoom = Math.max(1, Math.min(3, Math.max(H.map.w, H.map.h) / 420)); const c = project(x / k, y / k, 0); pan.x += innerWidth / 2 - c.x; pan.y += innerHeight * .46 - c.y;
  }
  function lower()       { curtain.classList.add('going'); setTimeout(() => curtain.classList.add('hidden'), 420); }
  UI.curtain = { raise, lower };

  /* Plays a card's battle, from the shelf, the store or both. */
  /* (one still being fought, or whose last pieces are still being put away, from the fight itself) */
  UI.play = async (card     , o      = {})               => { try { return await UI.playSource(TP.fights.find((f     ) => f.id === card.id) || await ST.source(card), o, card); } catch (e     ) { UI.say(String((e && e.message) || e)); return null; } };
  UI.playSource = async (src     , o      = {}, card      )               => {
    const D = V.D && V.D.id === src.id ? V.D : null, h = src.head || {}, c = card || src.card || h; V.on && (wasPaused = null, close()); UI.hush(); raise(c.title || h.title || 'A battle', c.line || h.line || '', D || (c.map ? { map: c.map } : null), o.at || 0); const t0 = performance.now();
    try { const p = await TP.open(src, { at: o.at || 0, run: o.run, anyway: o.anyway, curtain: (s               ) => { if (s) csay.textContent = s + '…'; }, opened: (H     ) => { if (c.title !== H.title && H.title && !c.title) ctitle.textContent = H.title; return D ? null : pictured(src, H, o.at || 0); } }); if (o.eye) TP.look(o.eye); else if (o.at > 1) face(p.head, o.at); lower(); keepIt('opened', { men: h.men || c.men, ms: Math.round(performance.now() - t0) }); return p; }
    catch (e     ) {
      cbar.classList.add('hidden'); csay.textContent = String((e && e.message) || e) + (e && e.ground ? ' What happened would be shown on the wrong ground: men in walls, shots through hills.' : ''); cact.append(btn('BACK', 'go', 'To the library', () => { lower(); open(src.id); })); if (e && e.ground) cact.append(btn('PLAY IT ALL THE SAME', null, 'As it comes', () => UI.playSource(src, { ...o, anyway: true }, card))); return null;
    }
  };
  /* a file opened or dropped: played at once, and kept when asked */
  UI.file = async (f     )                => {
    const src = new ST.FileSource(f); let head     ; try { head = await src.open(); } catch (e     ) { UI.say(String((e && e.message) || e)); return; } const id = src.id, c = ST.cardOf(head, id); if (!V.on) open(id); V.pick = id; ++V.token;
    let over      = null; try { if (src.can('o')) over = FO.readOutline(await src.section('o')); } catch (e) { /* no outline: the ground alone */ } V.D = { id, card: c, head, src, over, plan: head.plan, map: head.map, pulse: head.pulse, marks: head.marks || [], seconds: head.seconds, names: c.names || ['Blue', 'Red'] }; V.t = V.start = V.from = 0; V.to = head.seconds; await (fresh || Promise.resolve()); V.pick = id; battlePane();
    V.D.go.textContent = ''; V.D.feet.textContent = ''; V.D.go.append(btn('PLAY', 'go', 'From the file', () => UI.playSource(src, { at: V.start }, c)), btn('KEEP IT HERE · ' + size(head.bytes || f.size), null, 'A copy in this browser, listed with the rest', async () => { try { await ST.keepFile(f, (p        ) => { V.D.how.textContent = 'Keeping it: ' + Math.round(p * 100) + '%'; }); await refresh(); choose(id); } catch (e     ) { V.D.how.textContent = 'It could not be kept: ' + ((e && e.message) || e); } })); V.D.how.textContent = 'From the file ' + f.name + ', ' + size(f.size) + '.';
  };
  const mine = (e     )          => !!(e.dataTransfer && [...(e.dataTransfer.items || [])].some((i     ) => i.kind === 'file')); let over2      = null;
  addEventListener('dragover', (e     ) => { if (!mine(e)) return; e.preventDefault(); if (!over2) { over2 = el('div', null, 'Drop a fought battle to open it'); over2.id = 'foDrop'; document.body.append(over2); } }); addEventListener('dragleave', (e     ) => { if (over2 && !e.relatedTarget) { over2.remove(); over2 = null; } });
  addEventListener('drop', (e     ) => { if (over2) { over2.remove(); over2 = null; } const f = e.dataTransfer && [...(e.dataTransfer.files || [])].find((x     ) => /\.fought$/i.test(x.name)); if (!f) return; e.preventDefault(); UI.file(f); });

  /* ---- a word at the foot of the screen, and what to do about it ---- */
  const word = el('div', 'hidden'); word.id = 'foWord'; document.body.append(word); let wordT      = 0;
  UI.hush = ()       => { word.classList.add('hidden'); };
  UI.say = (text        , acts2                         , stay         )       => { word.textContent = ''; word.append(el('span', null, text)); for (const [t, go] of acts2 || []) word.append(btn(t, 'go', '', () => { word.classList.add('hidden'); go(); })); word.append(btn('×', 'x', 'Close', () => word.classList.add('hidden'))); word.classList.remove('hidden'); clearTimeout(wordT); wordT = setTimeout(() => word.classList.add('hidden'), stay || 7000); };
  UI.tell = (what        , x     )       => { if (V.on) return; if (what === 'download' && x.state === 'done') UI.say(x.card.title + ' is on this machine.', [['PLAY', () => UI.play(x.card)]]); else if (what === 'download' && x.state === 'stopped') UI.say('The download of ' + x.card.title + ' stopped: ' + x.error, [['LOOK', () => open(x.card.id)]]); };
  TP.watchers.push((what        , x     ) => {
    if (what === 'fight') { if (x.opens && x.head.seconds >= 8 && x.rate && !TP.waitMore(x.want, x.head.seconds, x.rate)) { x.opens = false; UI.playSource(x, {}); } }
    if (what === 'kept') { if (x.rate && x.head.men) keepIt('pace', { men: x.head.men, r: +x.rate.toFixed(3) }); refresh().then(() => { if (V.on && V.pick === x.id) choose(x.id); }); if (!V.on && !(TP.play && TP.play.src === x)) UI.say(x.head.title + ' has been fought.', [['WATCH IT', async () => { await refresh(); const c = cardOf(x.id); if (c) UI.play(c); }]], 20000); }
  });

  /* The rest of the battle on the page, fought ahead on the core it is on (fought-play.ts TP.rest): one taken over from a recording, or any other too heavy to
     be fought as it happens. It opens by itself as soon as it need never wait. */
  UI.rest = (seconds         , title         , line         )      => {
    const g = standing(), f = g && TP.rest(g, { seconds: seconds || secs, title: title || titleOf(S.settings, g) + ', from ' + clock(g.time), line: line || 'The rest of a battle, with the orders it had.' });
    if (!f) { UI.say('Its core is still being made ready.'); return null; } UI.lastFight = f; f.opens = true; open(f.id); return f;
  };
  /* one taken over and fought on this page: from its start it would be the battle already seen, so that is not offered */
  TP.watchers.push((what        , x     ) => { const g = what === 'taken' && !(x && x.core) && standing(); if (g) offered.add(g); });

  /* ---- a battle this machine cannot keep up with ---- */
  /* The pace of the battle on the page: seconds of it to a second of the wall's clock, over eight seconds. Below three quarters twice
     running, it is offered to be fought ahead: once a battle, and never again when told so. */
  let wall = 0, was2 = 0, whose      = null, low = 0; const offered = new WeakSet();
  setInterval(() => {
    const g = standing(), t = performance.now(); if (!g || paused || speed !== 1 || V.on || document.hidden || g !== whose || keepIt('never')) { whose = g; wall = t; was2 = g ? g.time : 0; low = 0; return; } if (t - wall < 8000) return; const r = (g.time - was2) / ((t - wall) / 1000); wall = t; was2 = g.time; UI.pace = r; if (r >= .75 || r <= 0) { low = 0; return; }
    const T = root.CinderThread, core = !!(T && T.holds && T.holds(g)); if (++low < 2 || offered.has(g) || !(core || portable(S.settings)) || g.campaign || TP.fights.length) return; offered.add(g);
    if (core) UI.say('This battle runs at ' + r.toFixed(2) + ' of its own pace here. The rest of it can be fought first, with the orders you have given, and then it plays in full.', [['FIGHT THE REST AHEAD', () => { if (!(UI.bar && UI.bar.rest && UI.bar.rest())) UI.rest(); }], ['NOT AGAIN', () => { keepIt('never', true); }]], 16000);
    else UI.say('This battle runs at ' + r.toFixed(2) + ' of its own pace here. Fought ahead, it plays in full.', [['FIGHT IT AHEAD', () => aheadHere()], ['NOT AGAIN', () => { keepIt('never', true); }]], 16000);
  }, 1000);

  /* ---- a card that cannot draw it in time (fought-play.ts TP.fit) ---- */
  /* Said once: that the picture has fewer points while it moves; and where it is the chip in the processor that draws, that Windows can
     give the page the machine's own card, if it has one, which is worth more than anything done here. */
  TP.fit.on = !keepIt('whole'); let softer = false;
  TP.watchers.push((what        ) => {
    if (what !== 'fit' || softer || keepIt('softer')) return; softer = true; const c = TP.chip(), win = c.small && /Win/.test(navigator.platform || navigator.userAgent), no                       = ['NOT AGAIN', () => { keepIt('softer', true); }];
    if (win) UI.say('What draws this page is the chip in the processor (' + c.name + '). So that it keeps up, the picture has fewer points while it moves, and is whole when you stop it. If this machine has a graphics card as well, Windows can give the page that.', [['HOW', () => UI.say('In Windows: Settings, System, Display, Graphics. Find this browser there, or add it, and set it to High performance. Then close the browser and open it again.', [], 90000)], no], 30000);
    else UI.say('To keep up, the picture has fewer points while it moves. It is whole when you stop it.', [no], 12000);
  });

  /* ---- on the PLAY screen (play-hub.ts puts it at the head) ---- */
  UI.hubCard = ()      => {
    const c = el('div', 'ph-card fo-hub'), cv = el('canvas'), r = el('div', 'fo-hubw'), b = el('b', null, 'The battle library'); b.append(el('span', 'ph-new', 'NEW')); const p = el('p', null, 'Huge battles fought beforehand and kept to the step: they play in full on any machine, at any speed, from any man\'s eyes, and can be taken over at any moment. Play one as it comes, take it down in parts, or have this machine fight one ahead for you.');
    const a = el('div', 'ph-actions'), m = el('label', 'fo-check'), i      = document.createElement('input'); i.type = 'checkbox'; i.checked = UI.aheadOn; i.onchange = () => { UI.aheadOn = i.checked; }; m.append(i, el('span', null, 'fight what I start here first, and keep it')); m.title = 'Whatever is started from this screen is fought on another core and put in the library, instead of on the page'; const hide = ()       => { if (root.CinderPlayHub) root.CinderPlayHub.close(); };
    a.append(btn('OPEN THE LIBRARY', 'go', 'Every fought battle there is', () => { hide(); open(); }), btn('FIGHT ONE AHEAD', null, 'On another core, to be played when it is done', () => { hide(); open('ahead'); }), m); r.append(b, p, a); c.append(cv, r);
    refresh().then(async () => {
      const k = V.shelf[0] || (V.kept[0] && V.kept[0].card); if (!k) { cv.remove(); return; } const D      = { map: k.map, pulse: { shots: k.shots, hurt: k.hurt } }; let t = Math.max(0, (sights(D.pulse, [], k.seconds, ['', '']).find((s) => /heaviest/.test(s.say)) || { t: 0 }).t - 5), was3 = 0;
      const go = (now        )       => { if (!cv.isConnected || !cv.offsetParent) { if (cv.isConnected) setTimeout(() => requestAnimationFrame(go), 600); return; } requestAnimationFrame(go); t += Math.min(.1, (now - was3) / 1000) * 6; was3 = now; if (t > k.seconds) t = 0; const w = cv.clientWidth, h = cv.clientHeight; if (w && h) above(fit(cv, w, h), w, h, D, t); }; requestAnimationFrame(go);
      try { const src = await ST.source(k), H = await src.open(); D.plan = H.plan; D.marks = H.marks; D.pulse = H.pulse; if (src.can('o')) D.over = FO.readOutline(await src.section('o')); src.close(); } catch (e) { /* the ground alone */ }
    }); return c;
  };

  /* ---- a link followed ---- */
  async function follow()                { const l = TP.readLink(location.hash); if (!l) return; await refresh(); const c = cardOf(l.id); if (!c) { UI.say('There is no battle called ' + l.id + ' here.', [['THE LIBRARY', () => open()]]); return; } UI.play(c, { at: l.at, eye: l.eye }); }
  addEventListener('hashchange', follow); if (document.readyState === 'complete') setTimeout(follow, 300); else addEventListener('load', () => setTimeout(follow, 600));
})(typeof globalThis !== 'undefined' ? globalThis : this);
