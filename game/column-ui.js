/* GENERATED from src/column-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Relief Column 7.366 — its panel at the base. It shows and it orders; it never writes the battle (its one order is
   the battle's own: sim.columnOrder).

   One panel, folded until it is asked for (COLUMN on the place's bar):
     THE OFFICE     open or shut, who is waiting (by initials), who is with whom in which room and how far through,
                    the last thing that happened
     YOUR SHEET     what you owe, line by line, as the soldier's sheet had it (a car to buy, a hospital's bill, a
                    dentist's price, a card), your rank, years and savings: every part of it yours to change, kept in
                    this browser. Under it, on your own: how long it takes and what it costs, from the same account the
                    counsellors use (purse.ts run). BOOK IN sends it with you to the counter.
     YOUR SIEGE     while you are seen, the whiteboard in your room as the counsellor draws it (column-fx.ts drawSiege),
                    and afterwards the plan in words, move by move, with what each one saves
     THE DAY BOOK   today's cases by initials: who saw them, how many moves, what it saved
   Walking the base as yourself, E at the counter books you in. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const PU = () => root.CinderPurse;
  const S = () => root.sim;
  const colOf = (s     ) => (s && s.place && s.place.column) || null;
  const fmt = (v        ) => (PU() ? PU().fmt(v) : String(Math.round(v)));
  const el = (tag        , cls                , text         ) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const UI      = root.CinderColumnUI = { open: false, sheetOpen: true, bookOpen: false };

  /* ---- your sheet, kept in the browser ---------------------------------------------------------------------------- */
  const KEY = 'cinderline.purse';
  const KINDS                     = [['carplan', 'A car to buy'], ['carloan', 'A car loan'], ['card', 'A credit card'], ['medical', 'A hospital\'s bill'],
    ['dental', 'A dentist\'s price'], ['personal', 'A bank loan'], ['payday', 'A payday loan'], ['student', 'A student loan'], ['family', 'Owed at home']];
  /* the soldier's sheet a new sheet starts from (decided 2026-12-14): a car to buy, a hospital's bill, a dentist's price, a card */
  const FIRST = { rank: 'Pte', years: 3, home: 'in', save: 600, lines: [
    { kind: 'carplan', label: 'A car', amount: 40000, note: 'if bought (will be bought)' },
    { kind: 'medical', label: 'Medical', amount: 5000, note: '' },
    { kind: 'dental', label: 'Dental', amount: 2000, note: 'hopefully' },
    { kind: 'card', label: 'Credit card', amount: 1000, pre: true, apr: null, note: '' }] };
  function load()      {
    let r      = null;
    try { r = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { r = null; }
    if (!r || !Array.isArray(r.lines)) r = JSON.parse(JSON.stringify(FIRST));
    return r;
  }
  function save(r     )       { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) { /* a private window: the sheet is the soldier's each time */ } }
  /* the sheet as a purse's spec (purse.ts make) */
  function specOf(r     )      {
    const debts = r.lines.filter((l     ) => +l.amount > 0).map((l     , i        ) => {
      const amt = Math.round(+l.amount), apr = Number.isFinite(+l.apr) && l.apr !== null && l.apr !== '' ? +l.apr : undefined, label = l.label || l.kind, note = l.note || '';
      switch (l.kind) {
        case 'carplan': return { key: 'car' + i, kind: 'car', state: 'plan', label, to: 'the lot by the gate', price: amt, due: 0, note };
        case 'carloan': return { key: 'carloan' + i, kind: 'car', label, to: 'the lender', bal: amt, apr: apr ?? undefined, left: +l.months || 60, pre: !!l.pre, age: 12, note };
        case 'card': return { key: 'card' + i, kind: 'card', label, to: 'your card', bal: amt, apr, pre: !!l.pre, age: l.pre ? 48 : 12, limit: Math.max(2500, amt * 1.6), note };
        case 'medical': return { key: 'medical' + i, kind: 'medical', label, to: 'the hospital on your home coast', bal: amt, age: 4, note };
        case 'dental': return { key: 'dental' + i, kind: 'dental', state: 'quote', label, to: 'a dentist in town', bal: amt, due: 1, who: 'self', note };
        case 'personal': return { key: 'personal' + i, kind: 'personal', label, to: 'a bank', bal: amt, apr, left: +l.months || 48, pre: !!l.pre, age: 12, note };
        case 'payday': return { key: 'payday' + i, kind: 'payday', label, to: 'a shop in town', bal: amt, age: 1, note };
        case 'student': return { key: 'student' + i, kind: 'student', label, to: 'your coast\'s student loans', bal: amt, pre: true, left: 120, age: 60, note };
        default: return { key: 'family' + i, kind: 'family', label, to: 'your family', bal: amt, apr: 0, note };
      }
    });
    return { rank: r.rank || 'Pte', years: +r.years || 0, home: r.home === 'out' ? 'out' : 'in', save: +r.save || 0, age: Math.round(18 + (+r.years || 0) + 1), debts };
  }

  /* ---- the panel ------------------------------------------------------------------------------------------------------ */
  const css = el('style');
  css.textContent = `
#columnPanel{position:fixed;right:10px;top:84px;z-index:1495;width:356px;max-height:calc(100vh - 210px);overflow:auto;display:none;background:rgba(24,32,36,.94);color:#dfe7ea;border:1px solid #4b5b60;border-radius:6px;padding:8px 10px;font:11px/1.38 var(--ui-font,system-ui);box-shadow:0 6px 22px rgba(0,0,0,.35)}
#columnPanel.on{display:block}
#columnPanel .cl-head{display:flex;align-items:center;gap:6px;margin-bottom:4px}
#columnPanel .cl-title{font-weight:700;letter-spacing:.08em;flex:1}
#columnPanel .cl-state{font-weight:600;font-size:10px;padding:2px 6px;border-radius:3px;background:#3a4a50}
#columnPanel .cl-state.open{background:#3f6b47}
#columnPanel button{font:600 9.5px/1 var(--ui-font,system-ui);letter-spacing:.05em;padding:5px 6px;border-radius:4px;border:1px solid #5b6b70;background:#33424a;color:#e3e9ea;cursor:pointer}
#columnPanel button:disabled{opacity:.4;cursor:default}
#columnPanel button.go{background:#5c7d52;border-color:#7b9a6f}
#columnPanel button.stop{background:#8c3b30;border-color:#b05a4c}
#columnPanel .cl-sec{border-top:1px solid #3d4b50;margin-top:7px;padding-top:6px}
#columnPanel .cl-sech{display:flex;justify-content:space-between;align-items:center;font-weight:700;letter-spacing:.06em;color:#b9c7cc;cursor:pointer;margin-bottom:3px}
#columnPanel .cl-dim{color:#93a4aa}
#columnPanel .cl-note{color:#f2c46b;min-height:14px}
#columnPanel .cl-chip{display:inline-block;padding:1px 5px;margin:1px 2px 1px 0;border-radius:3px;background:#2f3d43;font-variant-numeric:tabular-nums}
#columnPanel .cl-chip.you{background:#3c7fa0}
#columnPanel table{width:100%;border-collapse:collapse}
#columnPanel td{padding:1px 2px;vertical-align:middle}
#columnPanel input,#columnPanel select{font:11px/1.2 var(--ui-font,system-ui);background:#1d272b;color:#e3e9ea;border:1px solid #47575c;border-radius:3px;padding:2px 3px;width:100%;box-sizing:border-box}
#columnPanel input[type=checkbox]{width:auto}
#columnPanel .cl-row{display:flex;gap:5px;align-items:center;margin:2px 0}
#columnPanel .cl-row label{color:#93a4aa;white-space:nowrap}
#columnPanel .cl-sum{margin:5px 0;padding:5px 6px;background:#1d272b;border-radius:4px;font-variant-numeric:tabular-nums}
#columnPanel .cl-sum b{color:#fff}
#columnPanel canvas{display:block;width:100%;border-radius:4px;margin:4px 0}
#columnPanel .cl-step{margin:4px 0;padding:4px 6px;background:#1d272b;border-left:3px solid #3c7fa0;border-radius:0 3px 3px 0}
#columnPanel .cl-step b{color:#fff}
#columnPanel .cl-step .cl-save{float:right;color:#8fd19e;font-weight:700}
#columnPanel .cl-book td{font-variant-numeric:tabular-nums;border-bottom:1px solid #2c383d}
`;
  document.head.append(css);

  const panel = el('aside'); panel.id = 'columnPanel';
  const head = el('div', 'cl-head'), title = el('span', 'cl-title', 'THE RELIEF COLUMN'), stateEl = el('span', 'cl-state', 'SHUT');
  const look = el('button', null, 'LOOK'), fold = el('button', null, '—');
  look.title = 'The map to the Relief Column'; fold.title = 'Fold away';
  head.append(title, stateEl, look, fold);
  const motto = el('div', 'cl-dim', 'Money, the Fund, the law. No man fights two wars.');
  /* the office now */
  const now = el('div', 'cl-sec'), queueEl = el('div'), roomsEl = el('div'), noteEl = el('div', 'cl-note');
  now.append(el('div', 'cl-sech', 'THE OFFICE'), queueEl, roomsEl, noteEl);
  /* your sheet */
  const mine = el('div', 'cl-sec'), mineH = el('div', 'cl-sech'), mineBody = el('div');
  mineH.append(el('span', null, 'YOUR SHEET'), el('span', 'cl-dim', '▾'));
  const meRow = el('div', 'cl-row');
  const fRank = el('select')                     , fYears = el('input')                    , fHome = el('select')                     , fSave = el('input')                    ;
  for (const r of ['Pte', 'LCpl', 'Cpl', 'Sgt', 'SSgt', 'WO2', 'WO1', '2Lt', 'Lt', 'Capt', 'Maj', 'LtCol', 'Col']) fRank.append(new Option(r, r));
  fHome.append(new Option('in quarters', 'in'), new Option('living out', 'out'));
  fYears.type = 'number'; fYears.min = '0'; fYears.max = '40'; fSave.type = 'number'; fSave.min = '0'; fSave.step = '50';
  const lab = (t        , f             , w        ) => { const s = el('span'); s.style.flex = w; s.append(f); const l = el('label', null, t); return [l, s]; };
  meRow.append(...lab('Rank', fRank, '1.1'), ...lab('Years', fYears, '.7'));
  const meRow2 = el('div', 'cl-row'); meRow2.append(...lab('Home', fHome, '1.4'), ...lab('Saved', fSave, '1'));
  const linesT = el('table'), addB = el('button', null, '+ A LINE'), resetB = el('button', null, 'THE SOLDIER\'S SHEET');
  resetB.title = 'Back to the sheet the soldier brought in: a car to buy (40,000), medical (5,000), dental (2,000), a card (1,000)';
  const sumEl = el('div', 'cl-sum'), bookB = el('button', 'go', 'BOOK IN')                     , cancelB = el('button', 'stop', 'GIVE UP THE APPOINTMENT'), youEl = el('div', 'cl-note');
  const mineBtns = el('div', 'cl-row'); mineBtns.append(addB, resetB);
  const mineBtns2 = el('div', 'cl-row'); mineBtns2.append(bookB, cancelB);
  mineBody.append(meRow, meRow2, linesT, mineBtns, sumEl, mineBtns2, youEl);
  mine.append(mineH, mineBody);
  /* your siege */
  const siege = el('div', 'cl-sec'), siegeCan = el('canvas')                     , planEl = el('div');
  siegeCan.width = 672; siegeCan.height = 448;
  siege.append(el('div', 'cl-sech', 'YOUR SIEGE'), siegeCan, planEl);
  /* the day book */
  const dayBook = el('div', 'cl-sec'), bookH = el('div', 'cl-sech'), bookT = el('table', 'cl-book');
  bookH.append(el('span', null, 'THE DAY BOOK'), el('span', 'cl-dim', '▸'));
  dayBook.append(bookH, bookT);
  panel.append(head, motto, now, mine, siege, dayBook);
  document.body.append(panel);

  function show(on         )       { UI.open = on; panel.classList.toggle('on', on); if (on) { fill(); draw(true); } }
  fold.onclick = () => show(false);
  mineH.onclick = () => { UI.sheetOpen = !UI.sheetOpen; mineBody.style.display = UI.sheetOpen ? '' : 'none'; (mineH.lastChild       ).textContent = UI.sheetOpen ? '▾' : '▸'; };
  bookH.onclick = () => { UI.bookOpen = !UI.bookOpen; bookT.style.display = UI.bookOpen ? '' : 'none'; (bookH.lastChild       ).textContent = UI.bookOpen ? '▾' : '▸'; };
  bookT.style.display = 'none';

  /* ---- the sheet's form -------------------------------------------------------------------------------------------- */
  let sheet = load();
  function fill()       {
    fRank.value = sheet.rank || 'Pte'; fYears.value = String(sheet.years ?? 3); fHome.value = sheet.home || 'in'; fSave.value = String(sheet.save ?? 0);
    linesT.textContent = '';
    const hr = el('tr'); for (const t of ['What', 'Amount', 'Rate %', 'Before joining', '']) { const th = el('td', 'cl-dim', t); hr.append(th); } linesT.append(hr);
    sheet.lines.forEach((l     , i        ) => {
      const tr = el('tr'), kind = el('select')                     , amt = el('input')                    , apr = el('input')                    , pre = el('input')                    , del = el('button', null, '×');
      for (const [k, t] of KINDS) kind.append(new Option(t, k));
      kind.value = l.kind; amt.type = 'number'; amt.min = '0'; amt.step = '100'; amt.value = String(l.amount ?? 0);
      apr.type = 'number'; apr.min = '0'; apr.step = '0.1'; apr.placeholder = 'usual'; apr.value = l.apr == null ? '' : String(l.apr);
      apr.title = 'Leave empty for what such a lender charges a man of your credit';
      pre.type = 'checkbox'; pre.checked = !!l.pre; pre.title = 'Taken on before you enlisted (the Ninth Schedule)';
      const canRate = l.kind === 'card' || l.kind === 'carloan' || l.kind === 'personal';
      apr.disabled = !canRate; pre.disabled = !(canRate || l.kind === 'student');
      kind.onchange = () => { l.kind = kind.value; l.label = (KINDS.find((k) => k[0] === l.kind) || ['', ''])[1]; changed(true); };
      amt.oninput = () => { l.amount = +amt.value || 0; changed(false); };
      apr.oninput = () => { l.apr = apr.value === '' ? null : +apr.value; changed(false); };
      pre.onchange = () => { l.pre = pre.checked; changed(false); };
      del.onclick = () => { sheet.lines.splice(i, 1); changed(true); };
      const td = (e             , w        ) => { const c = el('td'); c.style.width = w; c.append(e); return c; };
      tr.append(td(kind, '40%'), td(amt, '24%'), td(apr, '17%'), td(pre, '12%'), td(del, '7%'));
      if (l.note) tr.title = '"' + l.note + '"';
      linesT.append(tr);
    });
    summary();
  }
  function changed(refill         )       { save(sheet); if (refill) fill(); else summary(); }
  fRank.onchange = () => { sheet.rank = fRank.value; changed(false); };
  fYears.oninput = () => { sheet.years = +fYears.value || 0; changed(false); };
  fHome.onchange = () => { sheet.home = fHome.value; changed(false); };
  fSave.oninput = () => { sheet.save = +fSave.value || 0; changed(false); };
  addB.onclick = () => { sheet.lines.push({ kind: 'card', label: 'A credit card', amount: 500, apr: null }); changed(true); };
  resetB.onclick = () => { sheet = JSON.parse(JSON.stringify(FIRST)); changed(true); };
  /* on your own: the same month-by-month account the counsellors use */
  function summary()       {
    const A = PU();
    if (!A) { sumEl.textContent = ''; return; }
    try {
      const p = A.make(specOf(sheet)), r = A.run(p, null);
      const owed = p.debts.reduce((a        , d     ) => a + (d.state === 'plan' ? (d.price || 0) : d.bal || 0), 0);
      sumEl.innerHTML = '';
      const line = (t        , b        ) => { const d = el('div'); d.append(el('span', 'cl-dim', t), el('b', null, b)); sumEl.append(d); };
      line('Pay (take-home): ', fmt(p.pay) + ' a month · credit ' + p.score + ' (' + p.tier + ')');
      line('Owed or about to be: ', fmt(owed));
      line('On your own: ', (r.done ? r.months + ' months to clear it, ' : 'not cleared in 30 years, ') + fmt(r.interest) + ' of interest');
      if (r.short) line('Months you would come up short: ', String(r.short));
    } catch (e) { sumEl.textContent = 'The sheet does not add up: ' + (e       ).message; }
  }

  /* ---- booking in -------------------------------------------------------------------------------------------------- */
  function book()                {
    const s = S();
    if (!colOf(s) || !s.columnOrder) return null;
    const me = root.CinderYou ? root.CinderYou.record() : { name: '', rank: 'Maj', seed: 1 };
    const r = s.columnOrder('book', { name: me.name, rank: sheet.rank || me.rank, seed: me.seed, purse: specOf(sheet) });
    return r ? 'Booked: to the counter.' : 'You are booked in already.';
  }
  bookB.onclick = () => { const t = book(); if (t) youEl.textContent = t; setTimeout(() => draw(true), 120); };
  cancelB.onclick = () => { const s = S(); if (s && s.columnOrder) s.columnOrder('cancel'); setTimeout(() => draw(true), 120); };

  /* ---- the map to the office ------------------------------------------------------------------------------------------ */
  function toOffice()       {
    const s = S(), CO = colOf(s);
    if (!CO || typeof project !== 'function' || typeof pan === 'undefined') return;
    try { const k = typeof scale === 'function' ? scale() : 0; if (k > 0 && k < 18) zoom = zoom * 18 / k; } catch (e) { }
    pan = { x: 0, y: 0 };
    const q = project(CO.door.x - 17, CO.door.y);
    pan = { x: W / 2 - q.x, y: H * 0.49 - q.y };
    if (typeof render === 'function') render();
  }
  look.onclick = toOffice;

  /* ---- drawn ------------------------------------------------------------------------------------------------------- */
  const staffName = (CO     , i        ) => { const st = CO.staff[i]; return st ? (st.rank ? st.rank + ' ' : '') + String(st.name || st.role).split(' ').pop() : '?'; };
  let lastKey = '';
  function draw(force         )       {
    if (!UI.open) return;
    const s = S(), CO = colOf(s);
    if (!CO) { noteEl.textContent = 'The Relief Column is at the base.'; return; }
    stateEl.textContent = CO.open ? 'OPEN' : 'SHUT'; stateEl.classList.toggle('open', !!CO.open);
    const Y = CO.you, room = Y && Y.room ? CO.rooms[Y.room] : null;
    const key = JSON.stringify([CO.queue, CO.rooms && Object.values(CO.rooms).map((r     ) => r && r.id + ':' + r.shown + ':' + r.need), CO.note, Y, CO.book.length, CO.open]);
    if (key === lastKey && !force) return;
    lastKey = key;
    /* the office now */
    queueEl.textContent = '';
    queueEl.append(el('span', 'cl-dim', CO.queue.length ? 'Waiting: ' : 'Nobody waiting.'));
    for (const q of CO.queue) { const c = el('span', 'cl-chip' + (q.you ? ' you' : ''), q.you ? 'You' : q.init); c.title = q.state === 'wait' ? 'booked in' + (q.why ? ': ' + q.why : '') : 'at the counter'; queueEl.append(c); }
    roomsEl.textContent = '';
    for (const [k, label] of [['col1', 'Room 1'], ['col2', 'Room 2'], ['colchief', 'The chief']]) {
      const R = CO.rooms[k], d = el('div');
      const who = staffName(CO, k === 'col1' ? 1 : k === 'col2' ? 2 : 0);
      d.append(el('span', 'cl-dim', label + ' · ' + who + ': '),
        document.createTextNode(!R ? 'free' : R.state === 'called' ? (R.you ? 'you' : R.init) + ', called through' : (R.you ? 'you' : R.init) + ', ' + R.shown + ' of ' + R.of + ' moves' + (R.need ? (R.need === 'fund' ? ', waiting for the almoner' : ', waiting for the legal officer') : '')));
      roomsEl.append(d);
    }
    noteEl.textContent = CO.note || '';
    /* you */
    bookB.disabled = !!(Y && Y.state !== 'done'); cancelB.style.display = Y && Y.state !== 'done' ? '' : 'none';
    youEl.textContent = !Y ? '' : Y.state === 'book' ? (Y.second ? 'Your second appointment: at the next opening.' : 'Booked: the doors open at ' + clockOf(Y.at) + '.')
      : Y.state === 'come' ? 'On your way to the counter.' : Y.state === 'counter' ? 'At the counter: the clerk is booking you in.'
      : Y.state === 'wait' ? 'Waiting to be seen' + (Y.ahead ? ': ' + Y.ahead + ' ahead of you.' : ': you are next.')
      : Y.state === 'called' ? 'Called through to ' + (Y.room === 'colchief' ? 'the chief\'s office' : Y.room === 'col1' ? 'interview room 1' : 'interview room 2') + ', with ' + staffName(CO, Y.by) + '.'
      : Y.state === 'seen' ? 'With ' + staffName(CO, Y.by) + ': ' + Y.shown + ' of ' + Y.of + ' moves.' : 'Seen. Your plan is below.';
    /* your siege: the board in your room while you are seen; the plan after */
    const x = siegeCan.getContext('2d') , A = root.CinderColumnArt;
    siege.style.display = Y ? '' : 'none';
    if (A && Y) A.drawSiege(x, siegeCan.width, siegeCan.height, room || null, { dark: true, empty: Y.state === 'done' ? 'seen: the plan is below' : 'your sheet goes up when you are seen' });
    planEl.textContent = '';
    const steps = (room && room.steps) || (Y && Y.all) || [];
    for (const st of steps) {
      const d = el('div', 'cl-step'), h = el('div');
      h.append(el('b', null, st.label));
      if (st.saved > 0) h.append(el('span', 'cl-save', '+' + fmt(st.saved)));
      d.append(h, el('div', null, st.say));
      if (st.why) { const w = el('div', 'cl-dim', st.why); w.style.marginTop = '2px'; d.append(w); }
      planEl.append(d);
    }
    if (Y && Y.later && Y.later.length) planEl.append(el('div', 'cl-dim', 'For your second appointment: ' + Y.later.map((l     ) => l.label.toLowerCase()).join(', ') + '.'));
    /* the day book */
    bookT.textContent = '';
    const hr = el('tr'); for (const t of ['At', 'Who', 'By', 'Moves', 'Months', 'Saved']) hr.append(el('td', 'cl-dim', t)); bookT.append(hr);
    for (const b of CO.book.slice(0, 12)) {
      const tr = el('tr');
      for (const t of [b.at, b.you ? 'You' : b.init, staffName(CO, b.by), String(b.moves) + (b.second ? ' (2nd)' : ''), b.from + '→' + b.months, fmt(b.saved)]) tr.append(el('td', null, t));
      tr.title = b.why ? 'Came in for ' + b.why : '';
      bookT.append(tr);
    }
  }
  function clockOf(h        )         { const m = Math.floor((((h % 24) + 24) % 24) * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  setInterval(() => { try { draw(false); } catch (e) { } }, 300);

  /* ---- at the base: a button on the place's bar ------------------------------------------------------------------- */
  let btn      = null;
  function hang()       {
    const barEl = document.querySelector('#placeBar');
    if (!barEl || btn) return;
    const grp = el('span', 'pl-group');
    btn = el('button', null, 'COLUMN'); btn.title = 'The Relief Column: the base\'s money office. Your sheet, the queue, the day book';
    btn.onclick = () => { if (!colOf(S())) return; show(!UI.open); };
    grp.append(btn); barEl.append(grp);
    setInterval(() => { grp.style.display = colOf(S()) ? '' : 'none'; }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hang); else hang();
  setTimeout(hang, 1500);

  /* ---- walking the base as yourself: E at the counter ------------------------------------------------------------- */
  function atCounter(u     )          {
    const s = S(), CO = colOf(s);
    if (!CO || !u || !s.place.stations) return false;
    for (const st of s.place.stations) if (st.kind === 'colask' && Math.hypot(st.x - u.x, st.y - u.y) < 1.6) return true;
    return false;
  }
  if (root.CinderPOVControl && root.CinderPOVControl.onUse) root.CinderPOVControl.onUse({
    hint(u     ) { const CO = colOf(S()); if (!atCounter(u) || !CO) return null; return CO.you && CO.you.state !== 'done' ? null : CO.open ? 'E: book in at the Relief Column' : 'The Relief Column is shut: E to book for the next opening'; },
    use(u     ) { if (!atCounter(u)) return null; const t = book(); if (UI.open) setTimeout(() => draw(true), 120); return t; },
  });
  UI.show = show; UI.draw = draw; UI.sheet = () => sheet; UI.specOf = specOf; UI.toOffice = toOffice;
})(typeof globalThis !== 'undefined' ? globalThis : this);
