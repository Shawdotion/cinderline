/* GENERATED from src/planes-lesson.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* planes-lesson.ts (Lessons): the 172's lessons in the page: where each starts, again from the same start on the same day,
   and each landing's debrief from the battle's own book of it (airstrip.ts), with its replay.

     THE LESSON   a tab at the top left while the camera follows the 172 (LESSON). Five starts: walk out (its pilot walks out
                  to it on the ramp, as FLY THE 172 has it), cold and dark on the ramp, at the hold, in the circuit (the
                  downwind abeam the runway's middle) and on final (on the field's PAPI path). Each but the walk out puts
                  the eye in the left seat and the controls in your hands. AGAIN (F2) starts the last lesson again: the same
                  start and the same battle seed, so the same day, the same wind, the same light.
     THE DEBRIEF  when a landing is over (stopped, off again, or crashed), a card of what the battle measured of it: the
                  approach from the side (its height against the field's own path, the PAPI's, and the PAPI's two lights'
                  edges), the track from above (across drawn ten times the along, the runway's edges and thresholds), and
                  the numbers a pilot reads a landing by. The private pilot's Airman Certification Standards stand beside
                  the two that have tolerances: the approach speed (the handbook's 65 KIAS, +10/-5 kt) and the touchdown
                  (on the point or within 400 ft beyond it; here the point is the field's own, where its PAPI path meets
                  the runway).
     THE REPLAY   the landing again from its trail (twenty samples a second): the battle paused, the aeroplane drawn where
                  its trail has it, from behind (CHASE) or from beside the runway at the touchdown (BESIDE), at its own
                  speed or a quarter of it. ESC stops it.

   Page only: it reads the battle's records and asks for new battles through launchOperation. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const W = root.CinderWings, PL = root.CinderPlanes;
  if (!W || !PL) return;
  const PG = () => root.CinderPlanesPage, AS = () => root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.airstrip;
  const DEG = Math.PI / 180, FT = 0.3048, KT = 0.514444;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const STARTS             = [['ramp', 'WALK OUT'], ['cold', 'COLD AND DARK'], ['hold', 'AT THE HOLD'], ['circuit', 'IN THE CIRCUIT'], ['final', 'ON FINAL']];
  const ACS = { vapp: 65, lo: -5, hi: 10, beyond: 400 * FT };

  /* ---- the starts ---- */
  let last      = null;
  async function openLesson(start        , seed         )                   {
    const pg = PG(); if (!pg || !pg.open) return false;
    const sd = seed != null ? seed : typeof root.freshSeed === 'function' ? root.freshSeed() : 1 + Math.floor(Math.random() * 99999998);
    last = { start, seed: sd };
    stopReplay(); hideCard(); shown = null;
    const ok = await pg.open({ c172: { gal: LOAD.gal, start, load: { right: LOAD.right, rear: LOAD.rear, bagA: LOAD.bagA, bagB: LOAD.bagB } } }, false, sd);
    if (!ok) return false;
    if (start !== 'ramp') { pg.view('seat', 0, start === 'final' ? -0.10 : -0.06, 1.0); pg.take(); }
    const sim = root.sim, F = sim && sim.airstrip;
    pg.say('LESSON: ' + (F && F.lesson && F.lesson.what ? F.lesson.what : 'the walk out') + '.' + (start !== 'ramp' ? ' You have control. F2 starts it again.' : ' F takes the controls.'), 9000);
    draw();
    return true;
  }
  const again = () => (last ? openLesson(last.start, last.seed) : openLesson('final'));

  /* ---- the tab and the panel ---- */
  const BOX = 'font:12px/1.4 ui-monospace,Consolas,monospace;color:#e8ece6;background:rgba(18,22,24,.82);border:1px solid rgba(255,255,255,.14);border-radius:6px;';
  const BTN = 'display:block;width:100%;margin:3px 0;padding:3px 8px;text-align:left;font:12px ui-monospace,Consolas,monospace;color:#e8ece6;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);border-radius:4px;cursor:pointer';
  let tab      = null, panel      = null, card      = null, rpLabel      = null, unfolded = false;
  function mount()       {
    if (tab) return;
    tab = document.createElement('div');
    tab.style.cssText = 'position:fixed;left:12px;top:64px;z-index:62;' + BOX + 'padding:3px 10px;cursor:pointer;user-select:none;display:none';
    tab.onclick = () => { unfolded = !unfolded; if (unfolded) inOpen = false; draw(); };
    panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;left:12px;top:90px;z-index:62;' + BOX + 'padding:6px 8px;display:none;width:200px';
    card = document.createElement('div');
    card.style.cssText = 'position:fixed;right:12px;top:64px;z-index:62;' + BOX + 'font-size:11.5px;padding:8px 10px;display:none;width:452px;max-height:calc(100vh - 110px);overflow-x:hidden;overflow-y:auto';
    rpLabel = document.createElement('div');
    rpLabel.style.cssText = 'position:fixed;left:12px;bottom:86px;z-index:63;' + BOX + 'padding:4px 12px;display:none;pointer-events:none';
    for (const el of [tab, panel, card, rpLabel]) document.body.appendChild(el);
  }
  function button(text        , fn            , title         )      {
    const b = document.createElement('button');
    b.style.cssText = BTN; b.textContent = text; if (title) b.title = title;
    b.onclick = (e     ) => { e.stopPropagation(); fn(); (b       ).blur(); };
    return b;
  }
  function draw()       {
    mount();
    tab.textContent = 'LESSON ' + (unfolded ? '▾' : '▸');
    panel.style.display = unfolded && tab.style.display !== 'none' ? 'block' : 'none';
    panel.innerHTML = '';
    const head = document.createElement('div'); head.style.cssText = 'color:#aab3ad;margin:0 0 4px'; head.textContent = 'Start';
    panel.appendChild(head);
    for (const [k, label] of STARTS) panel.appendChild(button(label, () => { openLesson(k); }, k === 'ramp' ? 'Its pilot walks out to it; F takes the controls' : 'In the left seat, the controls yours'));
    panel.appendChild(button('AGAIN  (F2)', () => { again(); }, 'The last lesson again: the same start, the same day and wind'));
    if (shown) panel.appendChild(button('THE LAST LANDING', () => { showCard(root.sim, PG() && PG().rec, shown); }));
    /* (Checklists and loading) who and what goes aboard at the next start; the load sheet of the one now */
    const lh = document.createElement('div'); lh.style.cssText = 'color:#aab3ad;margin:8px 0 2px'; lh.textContent = 'Loading (the next start)';
    panel.appendChild(lh);
    const row = (label        , val        , dn            , up            ) => {
      const r0 = document.createElement('div'); r0.style.cssText = 'display:flex;align-items:center;gap:4px;margin:2px 0';
      const t = document.createElement('span'); t.style.cssText = 'flex:1'; t.textContent = label;
      const v = document.createElement('span'); v.style.cssText = 'min-width:46px;text-align:right'; v.textContent = val;
      const bd = button('-', () => { dn(); draw(); }), bu = button('+', () => { up(); draw(); });
      for (const b of [bd, bu]) b.style.cssText = BTN + ';width:auto;display:inline-block;margin:0;padding:0 7px';
      r0.appendChild(t); r0.appendChild(bd); r0.appendChild(v); r0.appendChild(bu); panel.appendChild(r0);
    };
    row('Right seat', LOAD.right ? 'a man' : 'empty', () => { LOAD.right = false; }, () => { LOAD.right = true; });
    row('Rear seats', String(LOAD.rear), () => { LOAD.rear = Math.max(0, LOAD.rear - 1); }, () => { LOAD.rear = Math.min(2, LOAD.rear + 1); });
    row('Baggage 1, lb', String(LOAD.bagA), () => { LOAD.bagA = Math.max(0, LOAD.bagA - 20); }, () => { LOAD.bagA = Math.min(200, LOAD.bagA + 20); });
    row('Baggage 2, lb', String(LOAD.bagB), () => { LOAD.bagB = Math.max(0, LOAD.bagB - 10); }, () => { LOAD.bagB = Math.min(50, LOAD.bagB + 10); });
    row('Fuel, gal', String(LOAD.gal), () => { LOAD.gal = Math.max(10, LOAD.gal - 5); }, () => { LOAD.gal = Math.min(62, LOAD.gal + 5); });
    panel.appendChild(button('THE LOAD SHEET', () => { showSheet(); }, 'The weight and balance of the aeroplane now, the handbook\'s way'));
    const F = root.sim && root.sim.airstrip, a = F && F.active, w = root.sim && root.sim.wind;
    if (a) {
      const foot = document.createElement('div'); foot.style.cssText = 'color:#aab3ad;margin:6px 0 0;white-space:pre';
      const from = w ? Math.round(((Math.atan2(-w.x, w.y) / DEG) % 360 + 360) % 360) : 0;
      foot.textContent = 'runway ' + (F.ends.find((e     ) => e.end === -a.s) || {}).name + '   wind ' + String(from).padStart(3, '0') + '/' + Math.round((w ? w.speed || Math.hypot(w.x, w.y) : 0) / KT) + (last ? '\nseed ' + last.seed : '');
      panel.appendChild(foot);
    }
  }

  /* ---- (Checklists and loading) the loading the next start takes, and the load sheet of the aeroplane now: each line's
     weight, arm and moment, the handbook's way (airstrip.ts sheetOf); the centre of gravity on the handbook's envelope,
     and the battle's own body's beside it ---- */
  const LOAD      = { right: false, rear: 0, bagA: 0, bagB: 0, gal: 40 };
  function showSheet()       {
    mount();
    const sim = root.sim, pg = PG(), r = pg && pg.rec, A = AS();
    if (!sim || !r || !A || !A.sheetOf) return;
    const sh = A.sheetOf(sim, r);
    card.innerHTML = '';
    const top = document.createElement('div'); top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin:0 0 6px';
    const ttl = document.createElement('div'); ttl.style.cssText = 'font-weight:600;color:#f3f5ef'; ttl.textContent = 'LOAD SHEET  ' + r.id + '  ' + (sh.within ? 'within the envelope' : 'OUTSIDE THE ENVELOPE');
    const x = button('×', () => hideCard()); x.style.cssText = BTN + ';width:auto;display:inline-block;margin:0;padding:0 8px';
    top.appendChild(ttl); top.appendChild(x); card.appendChild(top);
    const tbl = document.createElement('div'); tbl.style.cssText = 'display:grid;grid-template-columns:1fr 52px 48px 62px;column-gap:6px;row-gap:2px;margin:4px 0';
    const cell = (t        , right          , dim          ) => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = (right ? 'text-align:right;' : '') + (dim ? 'color:#aab3ad;' : ''); tbl.appendChild(d); };
    for (const t of ['', 'lb', 'arm, in', 'lb-in/1000']) cell(t, t !== '', true);
    for (const q of sh.rows) { cell(q.what); cell(f0(q.lb), true); cell(f1(q.arm), true); cell(f1(q.m / 1000), true); }
    cell('Total', false, true); cell(f0(sh.lb), true); cell(f1(sh.cg), true); cell(f1(sh.moment / 1000), true);
    card.appendChild(tbl);
    const note = document.createElement('div'); note.style.cssText = 'margin:4px 0';
    note.textContent = 'Its centre of gravity ' + f1(sh.cg) + ' in, the limits at ' + f0(sh.lb) + ' lb ' + f1(sh.fwd) + ' to ' + f1(sh.aft) + ' in; at most ' + sh.mtow + ' lb to take off' + (sh.lb > sh.mtow ? ' (OVER by ' + f0(sh.lb - sh.mtow) + ' lb)' : '') + (sh.bagsOk ? '' : '; the bags over the areas\' limits') + '. The aeroplane as the battle loads it: ' + f0(sh.bodyLb) + ' lb at ' + f1(sh.body) + ' in.';
    const cv = plot(450, 170);
    card.appendChild(cv); card.appendChild(note);
    try { envelope(cv, sh); } catch (e) { console.warn('Cinderline: the load sheet\'s envelope', e); }
    card.style.display = 'block';
  }
  /* the envelope: weight against the centre of gravity, the handbook's limits; the sheet's point and the body's */
  function envelope(cv     , sh     )       {
    const g = cv.getContext('2d'), k = cv.k, Wd = cv.width / k, Ht = cv.height / k, L = AS().model.load;
    g.setTransform(k, 0, 0, k, 0, 0);
    const x0 = 34, x1 = 49, y0 = 1500, y1 = 2900, X = (c        ) => 36 + (c - x0) / (x1 - x0) * (Wd - 46), Y = (w        ) => Ht - 18 - (w - y0) / (y1 - y0) * (Ht - 28);
    g.font = '10px ui-monospace,Consolas,monospace'; g.strokeStyle = 'rgba(255,255,255,.12)'; g.fillStyle = '#9aa39d';
    for (let c = 34; c <= 48; c += 2) { g.beginPath(); g.moveTo(X(c), Y(y0)); g.lineTo(X(c), Y(y1)); g.stroke(); g.fillText(String(c), X(c) - 6, Ht - 5); }
    for (let w = 1600; w <= 2800; w += 200) { g.beginPath(); g.moveTo(X(x0), Y(w)); g.lineTo(X(x1), Y(w)); g.stroke(); g.fillText(String(w), 2, Y(w) + 3); }
    /* the envelope: forward 36.0 to 1,950 lb then straight to 39.5 at 2,650; aft 46.5; the top 2,650 */
    const poly = [[L.fwd[0][1], y0], [L.fwd[0][1], L.fwd[0][0]], [L.fwd[1][1], L.fwd[1][0]], [L.aft, L.mtow], [L.aft, y0]];
    g.fillStyle = 'rgba(120,220,140,.14)'; g.strokeStyle = 'rgba(120,220,140,.8)'; g.lineWidth = 1.5;
    g.beginPath(); poly.forEach(([c, w], i) => (i ? g.lineTo(X(c), Y(w)) : g.moveTo(X(c), Y(w)))); g.closePath(); g.fill(); g.stroke();
    /* the sheet's point (white), the body's (amber) */
    g.fillStyle = sh.within ? '#f2f4ee' : '#ff6a4a'; g.beginPath(); g.arc(X(sh.cg), Y(sh.lb), 4, 0, 2 * Math.PI); g.fill();
    if (sh.body != null) { g.strokeStyle = '#ffb24a'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(sh.body), Y(sh.bodyLb), 6, 0, 2 * Math.PI); g.stroke(); }
    g.fillStyle = '#9aa39d'; g.fillText('weight (lb) against the centre of gravity (in aft of the firewall); white the sheet, amber ring the body', 36, 10);
  }

  /* ---- (Checklists and loading) the checklist: the handbook's list for what the aeroplane is doing, each line ticked from
     the aeroplane itself (planes-checklist.ts); a line it cannot know is the pilot's to tick, by a click ---- */
  let ckPanel      = null, ckOpen = true, ckList                = null, inTick = 0;
  function drawChecklist()       {
    const pg = PG(), r = pg && pg.rec, CKL = root.CinderPlaneChecklist;
    if (!ckPanel) { ckPanel = document.createElement('div'); ckPanel.style.cssText = 'position:fixed;left:12px;bottom:14px;z-index:62;' + BOX + 'font-size:11.5px;padding:5px 8px;width:330px;display:none'; document.body.appendChild(ckPanel); }
    if (!r || !CKL || !r.check || !tab || tab.style.display === 'none') { ckPanel.style.display = 'none'; return; }
    const v = CKL.view(r, ckList || undefined), todo = v.items.filter((it     ) => !it.done && it.kind !== 'h').length;
    ckPanel.innerHTML = '';
    const head = document.createElement('div'); head.style.cssText = 'display:flex;align-items:center;gap:4px;cursor:pointer;user-select:none';
    const t = document.createElement('span'); t.style.cssText = 'flex:1;color:#f3f5ef'; t.textContent = 'CHECKLIST ' + (ckOpen ? '▾ ' : '▸ ') + v.title + (todo ? '  (' + todo + ' to do)' : '  done');
    t.onclick = () => { ckOpen = !ckOpen; drawChecklist(); };
    const prev = button('◀', () => { const L = CKL.lists, i = L.findIndex((q     ) => q.id === v.id); ckList = L[(i + L.length - 1) % L.length].id; drawChecklist(); });
    const next = button('▶', () => { const L = CKL.lists, i = L.findIndex((q     ) => q.id === v.id); ckList = L[(i + 1) % L.length].id; drawChecklist(); });
    const now = button('NOW', () => { ckList = null; drawChecklist(); }, 'The list for what the aeroplane is doing');
    for (const b of [prev, next, now]) b.style.cssText = BTN + ';width:auto;display:inline-block;margin:0;padding:0 6px';
    head.appendChild(t); head.appendChild(prev); head.appendChild(next); if (ckList) head.appendChild(now);
    ckPanel.appendChild(head);
    if (ckOpen) for (const it of v.items) {
      const d = document.createElement('div'); d.style.cssText = 'display:flex;gap:6px;margin:1px 0;' + (it.kind === 'h' ? 'cursor:pointer;' : '') + (it.done ? 'color:#9fe0a8' : it.kind === 'h' ? 'color:#c9cfc8' : 'color:#e8ece6');
      const mk = document.createElement('span'); mk.style.cssText = 'width:12px'; mk.textContent = it.done ? '✓' : it.kind === 'h' ? '□' : '·';
      const w = document.createElement('span'); w.style.cssText = 'flex:1'; w.textContent = it.what + (it.note ? ' (' + it.note + ')' : '');
      const a = document.createElement('span'); a.style.cssText = 'text-align:right;color:#aab3ad'; a.textContent = it.act;
      d.appendChild(mk); d.appendChild(w); d.appendChild(a);
      if (it.kind === 'h') d.onclick = () => { CKL.tick(r, it.key, !it.done); drawChecklist(); };
      ckPanel.appendChild(d);
    }
    ckPanel.style.display = 'block';
  }

  /* ---- (The instructor) the station: each failure the road's module has (planes-failures.ts), its ways, its moment
     (planes-instructor.ts reads it off the aeroplane), SET; the plan waiting; the failures active with their parts' own
     state now; CLEAR. Folded to its tab, the battle gets the screen. ---- */
  let inTab      = null, inPanel      = null, inOpen = false;
  const pick      = {};
  function drawInstructor()       {
    const pg = PG(), r = pg && pg.rec, F = root.CinderPlaneFailures, IN = root.CinderPlaneInstructor, sim = root.sim;
    if (!inTab) {
      inTab = document.createElement('div'); inTab.style.cssText = 'position:fixed;left:112px;top:64px;z-index:62;' + BOX + 'padding:3px 10px;cursor:pointer;user-select:none;display:none';
      inTab.onclick = () => { inOpen = !inOpen; if (inOpen) { unfolded = false; draw(); } drawInstructor(); };
      inPanel = document.createElement('div'); inPanel.style.cssText = 'position:fixed;left:12px;top:90px;z-index:62;' + BOX + 'font-size:11.5px;padding:6px 8px;display:none;width:380px;max-height:calc(100vh - 380px);overflow-y:auto';
      document.body.appendChild(inTab); document.body.appendChild(inPanel);
    }
    const on = !!(r && F && IN && tab && tab.style.display !== 'none');
    inTab.style.display = on ? 'block' : 'none';
    inTab.textContent = 'INSTRUCTOR ' + (inOpen ? '▾' : '▸');
    if (!on || !inOpen) { inPanel.style.display = 'none'; return; }
    inPanel.innerHTML = '';
    const v = IN.view(sim, r), small = (t        , c         ) => { const d = document.createElement('div'); d.style.cssText = 'margin:2px 0;' + (c ? 'color:' + c : ''); d.textContent = t; return d; };
    if (v.active.length) {
      inPanel.appendChild(small('Failed now', '#ffb24a'));
      for (const a of v.active) {
        const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;align-items:center;margin:2px 0';
        const t = document.createElement('span'); t.style.cssText = 'flex:1'; t.textContent = a.name + ' (' + Math.round((sim.time || 0) - a.since) + ' s): ' + Object.entries(a.live || {}).map(([k, x]) => k + ' ' + x).join(', ');
        const c = button('CLEAR', () => { F.clear(r, a.id); drawInstructor(); }); c.style.cssText = BTN + ';width:auto;display:inline-block;margin:0;padding:0 6px';
        row.appendChild(t); row.appendChild(c); inPanel.appendChild(row);
      }
    }
    if (v.waiting.length) {
      inPanel.appendChild(small('Waiting', '#aab3ad'));
      for (const e of v.waiting) {
        const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;align-items:center;margin:2px 0';
        const t = document.createElement('span'); t.style.cssText = 'flex:1'; t.textContent = (e.kind ? airName(e) : F.byId[e.id].name) + ': ' + IN.WHEN[e.when].label + (e.when === 'after' ? ' ' + e.after + ' s' : '');
        const c = button('CANCEL', () => { IN.cancel(sim, r, e); drawInstructor(); }); c.style.cssText = BTN + ';width:auto;display:inline-block;margin:0;padding:0 6px';
        row.appendChild(t); row.appendChild(c); inPanel.appendChild(row);
      }
    }
    inPanel.appendChild(small('Fail', '#aab3ad'));
    for (const f of F.list) {
      const P = pick[f.id] || (pick[f.id] = { opts: Object.assign({}, f.defaults || {}), when: 'now' });
      const box = document.createElement('div'); box.style.cssText = 'border-top:1px solid rgba(255,255,255,.08);padding:3px 0';
      const t = document.createElement('div'); t.textContent = f.name; t.title = f.breaks + '. ' + Object.entries(f.shows || {}).map(([k, x]) => k + ': ' + x).join(' | '); box.appendChild(t);
      const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;align-items:center';
      const sel = (vals          , cur        , set                     ) => { const q = document.createElement('select'); q.style.cssText = 'flex:none;width:auto;max-width:150px;font:11px ui-monospace,Consolas,monospace;background:#22282a;color:#e8ece6;border:1px solid rgba(255,255,255,.2)'; for (const x of vals) { const o = document.createElement('option'); o.value = x; o.textContent = x; if (String(x) === String(cur)) o.selected = true; q.appendChild(o); } q.onchange = () => set(q.value); q.onkeydown = (ev     ) => ev.stopPropagation(); return q; };
      for (const [k, vals] of Object.entries(f.opts || {})) if (Array.isArray(vals)) row.appendChild(sel(vals.map(String), P.opts[k], (x) => { const num = Number(x); P.opts[k] = vals.some((y     ) => typeof y === 'number') && Number.isFinite(num) ? num : x === 'true' ? true : x === 'false' ? false : x; }));
      row.appendChild(sel(Object.keys(IN.WHEN), P.when, (x) => { P.when = x; }));
      const go = button('SET', () => { IN.plan(sim, r, f.id, P.opts, P.when, P.when === 'after' ? 30 : 0); drawInstructor(); }, f.breaks);
      go.style.cssText = BTN + ';width:auto;display:inline-block;margin:0;padding:0 8px';
      row.appendChild(go); box.appendChild(row); inPanel.appendChild(box);
    }
    /* (The proving air 7.197) the air and a hand: a gust put where the aeroplane will meet it, a push on a part; and what
       the aeroplane feels now */
    if (IN.planAir) {
      const sel = (vals       , cur     , set                     , fmt                     ) => { const q = document.createElement('select'); q.style.cssText = 'flex:none;width:auto;max-width:150px;font:11px ui-monospace,Consolas,monospace;background:#22282a;color:#e8ece6;border:1px solid rgba(255,255,255,.2)'; for (const x of vals) { const o = document.createElement('option'); o.value = String(x); o.textContent = fmt ? fmt(x) : String(x); if (String(x) === String(cur)) o.selected = true; q.appendChild(o); } q.onchange = () => set(q.value); q.onkeydown = (ev     ) => ev.stopPropagation(); return q; };
      const rowOf = (title        , tip        ) => { const box = document.createElement('div'); box.style.cssText = 'border-top:1px solid rgba(255,255,255,.08);padding:3px 0'; const t = document.createElement('div'); t.textContent = title; t.title = tip; box.appendChild(t); const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;align-items:center'; box.appendChild(row); inPanel.appendChild(box); return row; };
      inPanel.appendChild(small('The air and a hand', '#aab3ad'));
      const G = AIRPICK.gust, gr = rowOf('A gust', 'Moving air put where the aeroplane will be in a second and a half: each of its parts meets it where it is. A front is the airworthiness codes\' gust (CS-23.341: 15.2 m/s up and 18.6 m long for a 172 at its cruise); a ball or a box is a gust of that size anywhere.');
      gr.appendChild(sel(Object.keys(IN.GUSTS), G.kind, (x) => { G.kind = x; }));
      gr.appendChild(sel([2, 5, 8, 10, 15.24, 20, 25, 30], G.U, (x) => { G.U = +x; }, (x) => x + ' m/s'));
      gr.appendChild(sel([5, 10, 20, 37, 60, 120], G.size, (x) => { G.size = +x; }, (x) => x + ' m'));
      gr.appendChild(sel(IN.WAYS, G.way, (x) => { G.way = x; }));
      gr.appendChild(sel(IN.WHERE, G.where, (x) => { G.where = x; }));
      gr.appendChild(sel(Object.keys(IN.WHEN), G.when, (x) => { G.when = x; }));
      const gs = button('SET', () => { IN.planAir(sim, r, 'gust', Object.assign({}, G), G.when, G.when === 'after' ? 30 : 0); drawInstructor(); }, 'Put it into the air');
      gs.style.cssText = BTN + ';width:auto;display:inline-block;margin:0;padding:0 8px'; gr.appendChild(gs);
      const H = AIRPICK.push, pr = rowOf('A push', 'A force on one part of the airframe for a while, as a hand, a rope or a weight would put it: the body takes it at that part, so it turns it as well as moving it.');
      pr.appendChild(sel(IN.PARTS, H.part, (x) => { H.part = x; }));
      pr.appendChild(sel([200, 500, 1000, 2000, 5000, 10000], H.N, (x) => { H.N = +x; }, (x) => (x >= 1000 ? x / 1000 + ' kN' : x + ' N')));
      pr.appendChild(sel(IN.PUSHES, H.way, (x) => { H.way = x; }));
      pr.appendChild(sel([0.2, 0.5, 1, 2, 5], H.secs, (x) => { H.secs = +x; }, (x) => x + ' s'));
      pr.appendChild(sel(Object.keys(IN.WHEN), H.when, (x) => { H.when = x; }));
      const ps = button('SET', () => { IN.planAir(sim, r, 'push', Object.assign({}, H), H.when, H.when === 'after' ? 30 : 0); drawInstructor(); }, 'Press on it');
      ps.style.cssText = BTN + ';width:auto;display:inline-block;margin:0;padding:0 8px'; pr.appendChild(ps);
      feel = small('', '#d6e7f5'); inPanel.appendChild(feel); feelNow();
    }
    inPanel.style.display = 'block';
  }
  /* (The proving air 7.197) what the instructor picked last, and a plan's entry named for the station */
  const AIRPICK      = { gust: { kind: 'front', U: 15.24, size: 37, way: 'up', where: 'ahead', when: 'now' }, push: { part: 'left tailplane', N: 2000, way: 'down', secs: 0.5, when: 'now' } };
  function airName(e     )         {
    const o = e.opts || {};
    if (e.kind === 'gust') return 'gust, ' + o.kind + ' ' + o.U + ' m/s ' + o.way + ', ' + o.size + ' m, ' + o.where;
    return 'push ' + (o.N >= 1000 ? o.N / 1000 + ' kN' : o.N + ' N') + ' ' + o.way + ' on the ' + o.part + ' for ' + o.secs + ' s';
  }
  /* what the aeroplane feels now: its load factor, its attitude, the air moving at it that was put there; the most and
     least load factor since the last gust or push was set */
  let feel      = null, feelPeak = { hi: 1, lo: 1, since: -1 };
  function feelNow()       {
    const pg = PG(), r = pg && pg.rec, sim = root.sim;
    if (!feel || !r || !r.b || !sim) return;
    const E = W.eulerOf(r.b), up = sim.airGustAt ? sim.airGustAt(r.p.x, r.p.y, r.p.z) : { x: 0, y: 0, z: 0 };
    const lastSet = (r.failPlan || []).reduce((m        , e     ) => (e.kind && e.set != null && e.set > m ? e.set : m), -1);
    if (lastSet !== feelPeak.since) feelPeak = { hi: r.b.nz, lo: r.b.nz, since: lastSet };
    feelPeak.hi = Math.max(feelPeak.hi, r.b.nz); feelPeak.lo = Math.min(feelPeak.lo, r.b.nz);
    feel.textContent = 'Now: ' + r.b.nz.toFixed(2) + ' g (since the last: ' + feelPeak.lo.toFixed(2) + ' to ' + feelPeak.hi.toFixed(2) + ')   pitch ' + (E.theta / DEG).toFixed(1) + '   bank ' + (E.phi / DEG).toFixed(1) +
      (Math.hypot(up.x, up.y, up.z) > 0.05 ? '   the air put there: ' + up.z.toFixed(1) + ' m/s up' : '') +
      /* (Breaking point 7.198) each structure's share of its limit load now, and its most; bent past 100 %, broken past 150 % */
      (r.strength ? '\nOf its limit load: ' + r.strength.structs.map((q     ) => q.name + ' ' + Math.round(q.ratio * 100) + '% (most ' + Math.round(q.most * 100) + '%)' + (q.broke && q.broke.some(Boolean) ? ' BROKE' : q.bent && q.bent.some(Boolean) ? ' bent' : '')).join(', ') : '');
    feel.style.whiteSpace = 'pre-wrap';
  }

  /* ---- the debrief ---- */
  let shown      = null;
  const f0 = (v        ) => String(Math.round(v)), f1 = (v        ) => (Math.round(v * 10) / 10).toFixed(1);
  const side = (v        , l        , r        ) => (Math.abs(v) < 0.05 ? 'on' : v > 0 ? l : r);
  function papiReads(e        , gp        )         { return e > gp + 0.25 ? 'two white: high' : e < gp - 0.25 ? 'two red: low' : 'one white, one red: on the path'; }
  function hideCard()       { if (card) card.style.display = 'none'; }
  function showCard(sim     , rec     , c     )       {
    mount();
    if (!c) return;
    const F = sim && sim.airstrip;
    card.innerHTML = '';
    const top = document.createElement('div'); top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin:0 0 6px';
    const ttl = document.createElement('div'); ttl.style.cssText = 'font-weight:600;color:#f3f5ef';
    ttl.textContent = c.kind === 'crash' ? 'CRASHED: ' + c.why : 'LANDING  runway ' + c.end + '  ' + c.id + '  ' + (c.how === 'stopped' ? 'stopped' : c.how === 'off again' ? 'off again' : 'crashed');
    const x = button('×', () => hideCard()); x.style.cssText = BTN + ';width:auto;display:inline-block;margin:0;padding:0 8px';
    top.appendChild(ttl); top.appendChild(x); card.appendChild(top);
    if (c.kind === 'landing' && F) {
      const Pp = F.papi.find((q     ) => q.end === c.end), E = F.ends.find((e     ) => e.name === c.end);
      const aim = Pp && E ? Math.abs(Pp.s - E.thr) : 0, toAim = c.past - aim, inAcs = toAim >= 0 && toAim <= ACS.beyond;
      /* (each row a label and its value, the value wrapping in its own column) */
      const R             = [];
      const firstOn = c.first.length ? c.first.map((k        ) => k === 'nose' ? 'the NOSE wheel' : k === 'mainL' ? 'the left main' : k === 'mainR' ? 'the right main' : k).join(' and ') : '-';
      const sl = c.first.filter((k        ) => /^main/.test(k)).map((k        ) => f1(Math.abs(c.side[k] || 0)));
      R.push(['Touchdown', f0(c.past) + ' m (' + f0(c.past / FT) + ' ft) past the ' + c.end + ' threshold, ' + f1(Math.abs(c.off)) + ' m ' + side(c.off, 'left', 'right') + ' of the centre line']);
      R.push(['Its point', "the PAPI's, " + f0(aim) + ' m in: ' + f0(Math.abs(toAim)) + ' m ' + (toAim < 0 ? 'short of it' : 'beyond it') + ' (ACS: on it to 400 ft beyond: ' + (inAcs ? 'yes' : 'no') + ')']);
      R.push(['Sink', f0(c.sink / 0.00508) + ' ft/min at ' + f1(c.ias) + ' KIAS, ' + f0(c.gs) + ' kt over the ground']);
      R.push(['Crab', 'the nose ' + f1(Math.abs(c.crab)) + ' deg ' + side(c.crab, 'right', 'left') + ' of the track; the track ' + f1(Math.abs(c.trackOff)) + ' deg ' + side(c.trackOff, 'right', 'left') + ' of the runway']);
      R.push(['Attitude', 'pitch ' + f1(c.pitch) + ' deg, bank ' + f1(Math.abs(c.bank)) + ' deg ' + side(c.bank, 'right', 'left') + '; first on ' + firstOn + ', sliding sideways ' + (sl.length ? sl.join(' and ') + ' m/s' : '-') + '; the stall warning ' + (c.warn ? 'sounding' : 'silent')]);
      R.push(['Flare', 'over the threshold at ' + (c.tch != null ? f0(c.tch) + ' ft' : '-') + '; from 50 ft, ' + (c.from50 != null ? f0(c.from50) + ' m' : '-') + ' to the touchdown']);
      for (const [k, nm] of [['at500', 'At 500 ft'], ['at200', 'At 200 ft']]) {
        const g = c[k];
        if (!g) { R.push([nm, '- (started lower)']); continue; }
        const ok = g.ias >= ACS.vapp + ACS.lo && g.ias <= ACS.vapp + ACS.hi;
        R.push([nm, f1(g.ias) + ' KIAS (ACS 60 to 75: ' + (ok ? 'yes' : 'no') + '), ' + g.fpm + ' ft/min, ' + f1(Math.abs(g.off)) + ' m ' + side(g.off, 'left', 'right') + (g.papi != null ? '; the PAPI ' + f1(g.papi) + ' deg over it, its path ' + f1(g.gp) + ': ' + papiReads(g.papi, g.gp) : '')]);
      }
      const fails = (rec && rec.book || []).filter((b     ) => b.what === 'failure' && b.t <= (c.tEnd || c.t) + 1).map((b     ) => { const f = root.CinderPlaneFailures && root.CinderPlaneFailures.byId[b.failure]; return (f ? f.name : b.failure) + ' at ' + Math.round(b.t) + ' s'; });
      if (fails.length) R.push(['Failed', fails.join('; ')]);
      R.push(['Roll', (c.how === 'stopped' ? 'stopped in ' + f0(c.roll) + ' m' : c.how === 'off again' ? 'off again' : 'crashed: ' + c.why) + '; most off the centre line ' + f1(Math.abs(c.wander)) + ' m' + (c.offPaved ? ', OFF THE PAVEMENT' : '') + '; ' + (c.bounces ? c.bounces + ' bounce' + (c.bounces > 1 ? 's' : '') + ', the highest ' + f1(c.bounceMax / FT) + ' ft' : 'no bounce') + "; the legs' hardest " + f1(c.peakG) + ' g']);
      const tbl = document.createElement('div'); tbl.style.cssText = 'display:grid;grid-template-columns:74px 1fr;column-gap:8px;row-gap:3px;margin:4px 0';
      for (const [k, v] of R) { const a = document.createElement('div'); a.style.cssText = 'color:#aab3ad'; a.textContent = k; const b = document.createElement('div'); b.textContent = v; tbl.appendChild(a); tbl.appendChild(b); }
      const pr = plot(450, 110), tp = plot(450, 86);
      card.appendChild(pr); card.appendChild(tp); card.appendChild(tbl);
      try { profile(pr, sim, rec, c, F, Pp, E); track(tp, sim, rec, c, F, E); } catch (e) { console.warn('Cinderline: the debrief\'s plots', e); }
    }
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;margin:6px 0 0';
    for (const [t, fn] of [['REPLAY CHASE', () => startReplay('chase', 1)], ['BESIDE', () => startReplay('side', 1)], ['BESIDE ¼', () => startReplay('side', 0.25)], ['AGAIN (F2)', () => again()]]         ) {
      const b = button(t, fn); b.style.cssText = BTN + ';width:auto;display:inline-block'; row.appendChild(b);
    }
    if (c.kind === 'landing') card.appendChild(row);
    card.style.display = 'block';
  }
  function plot(w        , h        )      {
    const cv = document.createElement('canvas'), dpr = Math.min(2, root.devicePixelRatio || 1);
    cv.width = w * dpr; cv.height = h * dpr; cv.style.cssText = 'display:block;width:' + w + 'px;height:' + h + 'px;margin:2px 0 4px;background:rgba(0,0,0,.25);border-radius:4px';
    (cv       ).k = dpr;
    return cv;
  }
  /* the trail's samples from t0 to t1, oldest first */
  function samples(rec     , t0        , t1        )        {
    const A = AS(), T = rec && rec.trail, out        = [];
    if (!A || !T) return out;
    for (let k = T.n - 1; k >= 0; k--) { const s = A.sampleOf(T, k); if (s && s.t >= t0 && s.t <= t1) out.push(s); }
    return out;
  }
  const alongOf = (F     , E     , s     ) => (((s.x - F.cx) * F.u.x + (s.y - F.cy) * F.u.y) - E.thr) * -E.end;
  const acrossOf = (F     , E     , s     ) => (s.x - F.cx) * E.inward.y + (s.y - F.cy) * -E.inward.x;
  /* the approach from the side: height over the threshold against the distance past it; the PAPI's path and its lights'
     edges; the 50 ft line; the touchdown */
  function profile(cv     , sim     , rec     , c     , F     , Pp     , E     )       {
    const g = cv.getContext('2d'), k = cv.k, Wd = cv.width / k, Ht = cv.height / k;
    g.setTransform(k, 0, 0, k, 0, 0);
    const S = samples(rec, c.t - 120, (c.tEnd || c.t) + 2), zT = F.zAt(E.thr);
    const xs = S.map((s) => alongOf(F, E, s)), x0 = Math.max(-2600, Math.min(-300, ...xs)), x1 = Math.max(c.past + 200, Math.min(F.len, Math.max(...xs)));
    const hMax = Math.max(60, ...S.filter((s, i) => xs[i] >= x0).map((s) => (s.z - zT) / FT)) * 1.1;
    const X = (d        ) => 34 + (d - x0) / (x1 - x0) * (Wd - 44), Y = (hf        ) => Ht - 16 - hf / hMax * (Ht - 26);
    g.font = '10px ui-monospace,Consolas,monospace'; g.fillStyle = '#9aa39d'; g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1;
    /* the ground line (the runway's level), the threshold, the 50 ft line */
    g.beginPath(); g.moveTo(X(x0), Y(0)); g.lineTo(X(x1), Y(0)); g.stroke();
    g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(0), Y(hMax)); g.stroke();
    g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(x0), Y(50)); g.lineTo(X(x1), Y(50)); g.stroke(); g.setLineDash([]);
    g.fillText('50 ft', 2, Y(50) + 3); g.fillText(f0(hMax) + ' ft', 2, 10); g.fillText('thr', X(0) + 2, Ht - 4);
    /* the runway itself, under the line: from its pavement's end (before a displaced threshold) to its far end */
    const p0 = (E.s0 - E.thr) * -E.end, p1 = (-E.s0 - E.thr) * -E.end;
    g.fillStyle = 'rgba(200,200,190,.35)'; g.fillRect(X(Math.max(x0, p0)), Y(0), X(Math.min(x1, p1)) - X(Math.max(x0, p0)), 3);
    /* the PAPI's path and its two lights' edges, from where its path meets the ground */
    if (Pp) {
      const aim = Math.abs(Pp.s - E.thr), zP = F.zAt(Pp.s) + 0.9 - zT;
      for (const [dg, col] of [[Pp.gp, 'rgba(255,240,200,.65)'], [Pp.gp + 0.25, 'rgba(255,255,255,.22)'], [Pp.gp - 0.25, 'rgba(255,90,70,.30)']]         ) {
        g.strokeStyle = col; g.beginPath(); g.moveTo(X(aim), Y(zP / FT)); g.lineTo(X(x0), Y((zP + (aim - x0) * Math.tan(dg * DEG)) / FT)); g.stroke();
      }
    }
    /* the trail: its height (its centre's), coloured by its speed against the approach's (blue slow, white on, amber fast) */
    for (let i = 1; i < S.length; i++) {
      if (xs[i] < x0 || xs[i - 1] < x0) continue;
      const e = S[i].ias - ACS.vapp; g.strokeStyle = S[i].on ? '#c8d0c8' : e < ACS.lo ? '#6aa8ff' : e > ACS.hi ? '#ffb24a' : '#f2f4ee'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(X(xs[i - 1]), Y((S[i - 1].z - zT) / FT)); g.lineTo(X(xs[i]), Y((S[i].z - zT) / FT)); g.stroke();
    }
    g.fillStyle = '#ff6a4a'; g.beginPath(); g.arc(X(c.past), Y(0), 3, 0, 2 * Math.PI); g.fill();
    g.fillStyle = '#9aa39d'; g.fillText("from the side: height over the threshold; the PAPI's path", 64, 10);
  }
  /* the track from above: across drawn ten times the along */
  function track(cv     , sim     , rec     , c     , F     , E     )       {
    const g = cv.getContext('2d'), k = cv.k, Wd = cv.width / k, Ht = cv.height / k;
    g.setTransform(k, 0, 0, k, 0, 0);
    const S = samples(rec, c.t - 120, (c.tEnd || c.t) + 2), xs = S.map((s) => alongOf(F, E, s)), ys = S.map((s) => acrossOf(F, E, s));
    const x0 = Math.max(-2600, Math.min(-300, ...xs)), x1 = Math.max(c.past + 200, Math.min(F.len, Math.max(...xs)));
    const yMax = Math.max(F.w * 1.2, ...ys.filter((y, i) => xs[i] > -600).map((y) => Math.abs(y))) * 1.1;
    const X = (d        ) => 34 + (d - x0) / (x1 - x0) * (Wd - 44), Y = (o        ) => Ht / 2 - o / yMax * (Ht / 2 - 12);
    g.font = '10px ui-monospace,Consolas,monospace';
    /* the runway: its edges, the pavement's end and the threshold, the centre line */
    const p0 = (E.s0 - E.thr) * -E.end, p1 = (-E.s0 - E.thr) * -E.end;
    g.fillStyle = 'rgba(190,190,180,.22)'; g.fillRect(X(Math.max(x0, p0)), Y(F.w / 2), X(Math.min(x1, p1)) - X(Math.max(x0, p0)), Y(-F.w / 2) - Y(F.w / 2));
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(X(x0), Y(0)); g.lineTo(X(x1), Y(0)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(X(0), Y(F.w / 2)); g.lineTo(X(0), Y(-F.w / 2)); g.stroke();
    for (let i = 1; i < S.length; i++) {
      if (xs[i] < x0 || xs[i - 1] < x0) continue;
      g.strokeStyle = S[i].on ? '#c8d0c8' : '#7fd1ff'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(X(xs[i - 1]), Y(ys[i - 1])); g.lineTo(X(xs[i]), Y(ys[i])); g.stroke();
    }
    g.fillStyle = '#ff6a4a'; g.beginPath(); g.arc(X(c.past), Y(c.off), 3, 0, 2 * Math.PI); g.fill();
    g.fillStyle = '#9aa39d'; g.fillText('from above, its left up (across x10)', 64, 10);
    g.fillText(f0(yMax) + ' m', 2, 12); g.fillText('thr', X(0) + 2, Ht - 3);
  }

  /* ---- the replay: the trail's poses, the battle paused ---- */
  const RP      = { on: false, rec: null, side: null };
  const TMPQ      = { q0: 1, q1: 0, q2: 0, q3: 0 }, C9 = new Float64Array(9);
  let wasPaused      = null, wasMode = 'seat', ang = 0, lastWall = 0;
  function startReplay(cam        , rate        )       {
    const sim = root.sim, pg = PG(), r = pg && pg.rec, c = shown;
    if (!sim || !r || !c || !r.trail || !pg) return;
    /* (from behind, the last half minute; from beside, the last twelve seconds: the flare and the touchdown) */
    const S = samples(r, c.t - (cam === 'side' ? 12 : 30), (c.tEnd || c.t + 12) + 2);
    if (S.length < 4) return;
    stopReplay();
    RP.S = S; RP.t0 = S[0].t; RP.t1 = S[S.length - 1].t; RP.wall0 = performance.now(); RP.rate = rate; RP.rec = r; RP.c = c; RP.on = true;
    /* (beside the runway: on the strip's graded land 18 m out from the pavement's edge, to the left as the pilot lands,
       60 m short of his touchdown, 3 m over the higher of the ground there and the runway, so that a rise in the grass
       does not hide the wheels) */
    const F = sim.airstrip, E = c.E, lft = { x: E.inward.y, y: -E.inward.x };
    const sx = c.x - E.inward.x * 60 + lft.x * (F.w / 2 + 18), sy = c.y - E.inward.y * 60 + lft.y * (F.w / 2 + 18);
    const sAlong = (sx - F.cx) * F.u.x + (sy - F.cy) * F.u.y, gz = sim.heightAt ? sim.heightAt(sx, sy) : -1e9;
    RP.side = cam === 'side' ? { x: sx, y: sy, z: Math.max(gz, F.zAt(Math.max(-F.half, Math.min(F.half, sAlong)))) + 3 } : null;
    wasMode = pg.mode; wasPaused = typeof paused !== 'undefined' ? paused : null;
    if (typeof paused !== 'undefined') paused = true;
    pg.view(cam === 'side' ? 'side' : 'chase');
    lastWall = performance.now();
  }
  function stopReplay()       {
    if (!RP.on) return;
    RP.on = false; RP.side = null;
    if (typeof paused !== 'undefined' && wasPaused != null) paused = wasPaused;
    const pg = PG(); if (pg && pg.view) pg.view(wasMode === 'seat' ? 'seat' : 'chase');
    if (rpLabel) rpLabel.style.display = 'none';
  }
  /* the pose at the replay's time: the trail's samples between, its centre of gravity taken to the drawing's origin (the
     firewall on the propeller's axis, as planes.ts poseOf puts it) by the sample's own attitude */
  RP.pose = function (sim     , rec     )      {
    const S = RP.S, now = performance.now(), t = RP.t0 + (now - RP.wall0) / 1000 * RP.rate;
    if (t > RP.t1) { setTimeout(stopReplay, 0); return null; }
    let i = 1; while (i < S.length - 1 && S[i].t < t) i++;
    const a = S[i - 1], b = S[i], k = clamp((t - a.t) / ((b.t - a.t) || 1), 0, 1);
    const L = (f        ) => a[f] + (b[f] - a[f]) * k, LA = (f        ) => a[f] + Math.atan2(Math.sin(b[f] - a[f]), Math.cos(b[f] - a[f])) * k;
    const x = L('x'), y = L('y'), z = L('z'), angle = LA('angle'), pitch = L('pitch'), roll = LA('roll');
    W.quat(W.psiOf(angle), pitch, roll, TMPQ); W.dcm(TMPQ, C9);
    const bd = rec.b, og = PL.markOf && PL.markOf(rec).origin === 'cg', rx = og ? 0 : -bd.cgx, ry = og ? 0 : -bd.cgy, rz = og ? 0 : -bd.cgz;
    const n = -y + C9[0] * rx + C9[1] * ry + C9[2] * rz, e = x + C9[3] * rx + C9[4] * ry + C9[5] * rz, d = -z + C9[6] * rx + C9[7] * ry + C9[8] * rz;
    const rpm = L('rpm'), dtw = Math.min(0.1, (now - lastWall) / 1000); lastWall = now;
    ang = (ang + rpm * Math.PI / 30 * dtw * RP.rate) % (2 * Math.PI);
    if (rpLabel) {
      rpLabel.style.display = 'block';
      const dtd = t - RP.c.t;
      rpLabel.textContent = 'REPLAY' + (RP.rate < 1 ? ' x' + RP.rate : '') + '   ' + (dtd < 0 ? 'touchdown in ' + (-dtd).toFixed(1) + ' s' : 'touchdown ' + dtd.toFixed(1) + ' s ago') + '   ' + f0(L('ias')) + ' KIAS   ' + f0(-L('vz') / 0.00508) + ' ft/min down   ' + f0(Math.max(0, L('wh')) / FT) + ' ft   ESC stops';
    }
    return { x: e, y: -n, z: -d, angle, pitch, roll: -roll, rpm, gear: L('gear'), prop: ang };
  };
  RP.stop = stopReplay;
  root.CinderPlanesReplay = RP;

  /* ---- the watch: the tab while the camera follows a 172; the card when a landing of its is over; F2 ---- */
  setInterval(() => {
    mount();
    const pg = PG(), r = pg && pg.rec, sim = root.sim, on = !!(r && String(r.mark).indexOf('c172') === 0 && sim && sim.airstrip);
    const want = on ? 'block' : 'none';
    if (tab.style.display !== want) { tab.style.display = want; draw(); }
    drawChecklist();
    if (!inOpen || (++inTick % 4) === 0) drawInstructor();
    else feelNow();
    if (!on) { panel.style.display = 'none'; hideCard(); return; }
    const Ld = sim.airstrip.landings;
    if (Ld && Ld.length) { const c = Ld[Ld.length - 1]; if (c.done && c.id === r.id && c !== shown) { shown = c; showCard(sim, r, c); draw(); } }
  }, 250);
  if (typeof window !== 'undefined') window.addEventListener('keydown', (e               ) => {
    const tg = (e.target       ) && (e.target       ).tagName;
    if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
    if (e.code === 'F2' && !e.repeat && PG() && PG().rec) { e.preventDefault(); again(); }
  }, true);

  root.CinderPlanesLesson = { openLesson, again, showCard, showSheet, drawChecklist, drawInstructor, LOAD, startReplay, stopReplay, get last() { return last; }, get shown() { return shown; }, ACS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
