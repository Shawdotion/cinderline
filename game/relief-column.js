/* GENERATED from src/relief-column.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Relief Column 7.366 — the base's money office: debt, the Fund and the law, for any man of the base and for you.

   WHAT IT IS. A soldier brought in a sheet of what he owes (purse.ts: a car he will buy, a hospital's bill, a dentist's
   price, a card). The Compact's answer is an office of its own on the base, the Relief Column: a relief column lifts a
   siege, and a ledger's column is where the relief is written. Its sign says what it does: money, the Fund, the law.
   A brick building south of the workshop, with
       the front office     a counter across it, the clerk behind it, chairs for those waiting, the leaflets
       two interview rooms  a table, two chairs at a corner of it, and a whiteboard: the siege sheet, his debts drawn as
                            batteries round a keep, each by its size and its interest a month (its rate of fire)
       the Fund's office    the Fencibles' Fund's almoner, her desk and the safe
       the legal officer's  his desk and the Schedules on the shelf; he is in in the afternoons
       the chief's office   a warrant officer, who sees cases himself when both counsellors are busy
       the back office      where the counsellors write each case up, and the kettle
   and six people who work in it.

   ONE WORLD. The building is raised by the base's own kit (places.ts raise), so it is walls, doors and panes like any.
   Its staff and its visitors are the place's own people walked by the place's own walker (placeThink, placeFollow):
   the Column only says where each of them wants to be (S.placeWants). A man's money is his purse (purse.ts sim.purseOf,
   dealt from who he is), the counselling is purse.ts counsel, a counsellor's knowledge comes from his talent and his
   years (talent.ts), and what a move saves is the purse's own month-by-month account with it and without it. Nothing
   is a roll of dice: who comes in on a day is a named variation (each man's chance by how much trouble his money is
   in), and everything after it is the clock, the queue and the people.

   THE DAY. The doors are open 08:30-12:30 and 13:30-16:30. A man whose money is in trouble comes in (a month he could
   not pay, a payday loan, a bill gone to a collector, a car he means to buy, a load of a third of his pay or more): the
   clerk books him in at the counter; he waits; the first counsellor free calls him through. The appointment is the
   counsellor's routine, a move at a time, each taking its minutes by how well he knows it. When a move is the Fund's,
   the almoner comes to the room; when it is the law and the counsellor does not know it himself, the legal officer
   does; the appointment waits for them, and each of them is one person. What does not fit before the break or the
   close is left for a second appointment at the next opening. Each case is written up after, and the day book keeps
   it by the man's initials.

   YOU. columnOrder('book', { name, rank, seed, purse }) books you in: your man is put at the door if he is not at the
   base already, walked to the counter as any man is, and seen in turn; your sheet is the purse the order carries (the
   page keeps it, column-ui.ts). Taken in first person you walk yourself, and the appointment starts when you are at
   the chair.

     S.columnModel = COL           hours, minutes, the roll, the rate a man comes in
     sim.place.column              what the page reads: open, note, staff, queue, rooms (each the case drawn on its
                                   whiteboard), book, stats, you
     sim.columnOrder(op, arg)      'book' { name, rank, seed, purse } · 'cancel'
     engine systems                'column' (each quarter second: the day, the cases, the calls) and 'column.you' (each
                                   step: your man walked when nobody has him in hand) */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim || (typeof require === 'function' ? require('./sim.js') : null);
  const S = SIM && SIM.Simulation;
  const PU = root.CinderPurse;
  if (!S || !S.placeKit || !PU) return;
  const P = S.prototype, K = S.placeKit;
  const E = root.CinderEngine, DM = root.CinderDMath || Math;
  const N = K.N, SO = K.SO, EA = K.E, W = K.W;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const inSpan = (h        , s          ) => h >= s[0] && h < s[1];

  const COL      = S.columnModel = {
    on: true,
    /* the plan, from the compound's own corner (m): south of the workshop, west of the road to the fuel point */
    hall: { x0: 18, y0: 100, x1: 50, y1: 111 },
    open: [[8.5, 12.5], [13.5, 16.5]],   // h: the doors open
    work: [8, 17],                       // h: the staff's working day
    legal: [13.5, 16.5],                 // h: the legal officer is in the building (EST: a brigade's lawyer at the base's office in the afternoons)
    book: 3,                             // min at the counter to book a man in
    wrap: 6,                             // min at the end: what he takes away, the next date
    write: 12,                           // min writing a case up after it
    session: 90,                         // min an appointment is given at most (EST: a first appointment's hour and a half)
    least: 25,                           // min before the break or the close under which nobody new is called
    /* A man whose money is in trouble comes in within about three weeks of it showing (the letters, his section
       commander's word): a working day's chance of a twenty-first, times how much trouble it is (EST). */
    rate: 1 / 21,
    near: 0.75,                          // m: at a station
    inside: 12,                          // m from the front door: in the front office (it is 14 m deep), so his turn at the counter
    /* who may come in: the base's own and the battalion's men; not those on watch, in a ward, or of the field */
    kinds: ['staff', 'cook', 'driver', 'replacement', 'pioneer', 'bnrifle', 'bnsupport', 'bnmt', 'bncook', 'bnstore', 'bnhq'],
    /* the counsellors free in this order call the next man: the sergeant, the corporal, and the chief when both are busy */
    order: [1, 2, 0],
    roll: [
      { role: 'Chief', rank: 'WO2', years: 14, room: 'colchief', task: 'the Relief Column\'s chief, a warrant officer' },
      { role: 'Counsellor', rank: 'Sgt', years: 5, room: 'col1', task: 'a counsellor of the Relief Column' },
      { role: 'Counsellor', rank: 'Cpl', years: 0.7, room: 'col2', task: 'a counsellor of the Relief Column, eight months in it' },
      { role: 'Clerk', rank: 'LCpl', years: 2, task: 'the Relief Column\'s clerk' },
      { role: 'Almoner', rank: '', years: 9, fund: 0.95, task: 'the almoner of the Fencibles\' Fund' },
      { role: 'Legal officer', rank: 'Capt', years: 6, legal: 0.95, task: 'the legal officer, in the afternoons' },
    ],
  };
  const KINDS = new Set        (COL.kinds);

  /* What a counsellor knows of the work, 0 to 1: most of it in his first years and then slowly (two-thirds of what
     years give in four of them, EST), and his wits and his application move it either way (talent.ts). */
  function knowOf(sim     , r     , u     )         {
    const t = sim.talentOf ? sim.talentOf(u) : null, A = t && t.attr ? t.attr : {};
    const wits = A.wits ?? 0.5, drive = A.drive ?? 0.5;
    return Math.round(clamp(0.12 + 0.62 * (1 - DM.exp(-r.years / 4)) + 0.32 * (wits - 0.5) + 0.12 * (drive - 0.5), 0.05, 0.97) * 100) / 100;
  }

  /* ---- the plan -------------------------------------------------------------------------------------------------------- */

  function lay(sim     , PL     , a     , spec     , key        )       {
    if (key !== 'base' || !COL.on || !PL.origin) return;
    const rnd = K.rng(K.hash('column:' + (spec.seed || 1)));
    /* Its outer walls are brick, half a metre thick, so their inside face is 0.25 m off the line (OUT); a partition is
       0.3, its face 0.15 off (IN). A board hangs a couple of centimetres proud of its face, as a picture does. (The
       headquarters' 0.17 is for its own 0.3 m walls: at 0.17 a board here was drawn 8 cm inside the wall.) */
    const OUT = 0.27, IN = 0.17;
    K.originAt(PL.origin.x, PL.origin.y);
    try {
      K.raise(sim, PL, {
        key: 'column', label: 'The Relief Column', x0: 18, y0: 100, x1: 50, y1: 111, kind: 'office', material: 'brick',
        rooms: [['col1', 'Interview room 1', 18, 100, 23, 104], ['col2', 'Interview room 2', 23, 100, 28, 104],
          ['colfund', 'The Fund\'s office', 28, 100, 32, 104], ['collaw', 'The legal officer\'s office', 32, 100, 36, 104],
          ['colhall', 'Corridor', 18, 104, 36, 106, 'corridor'], ['colback', 'Back office', 18, 106, 28, 111],
          ['colchief', 'The chief\'s office', 28, 106, 36, 111], ['colfront', 'Front office', 36, 100, 50, 111]],
        doors: [['v', 50, 106, 1.6], ['v', 36, 105], ['h', 104, 20], ['h', 104, 25], ['h', 104, 29], ['h', 104, 33],
          ['h', 106, 22], ['h', 106, 33], ['h', 111, 24, 1]],
        /* the interview rooms have no window on the world: what a man owes is said behind a door */
        blind: ['col1', 'col2'], windowEvery: 5,
      }, rnd);
      /* The front office: the counter across it with a way round its south end, the clerk on his stool behind it, the
         man booking in in front of it; the clerk's desk and the files; chairs along two walls; the leaflets. */
      K.prop(sim, PL, 'counter', 41, 104.125, 0.6, 7.95, 1.05, { room: 'colfront', face: EA });
      K.decor(PL, 'stool', 40.35, 104.4, { face: EA });
      K.station(PL, 'colfront', 'colclerk', 40.35, 104.4, EA, 'sit', { at: { x: 41, y: 104.4 } });
      K.station(PL, 'colfront', 'colask', 41.75, 104.4, W, 'stand', { at: { x: 41, y: 104.4 } });
      K.desk(sim, PL, 'colfront', 38.5, 100.85, N, { station: 'colclerkdesk' });
      for (const y of [109.2, 110.3]) K.prop(sim, PL, 'cabinet', 36.45, y, 0.6, 1, 1.5, { room: 'colfront' });
      for (let i = 0; i < 7; i++) { const x = 43.6 + i * 0.8; K.decor(PL, 'chair', x, 100.75, { face: SO }); K.station(PL, 'colfront', 'colwait', x, 100.75, SO, 'sit'); }
      for (let i = 0; i < 5; i++) { const x = 44 + i * 0.8; K.decor(PL, 'chair', x, 110.3, { face: N }); K.station(PL, 'colfront', 'colwait', x, 110.3, N, 'sit'); }
      K.prop(sim, PL, 'colrack', 50 - OUT - 0.17, 108.6, 0.3, 1.1, 1.5, { room: 'colfront', face: W });
      K.prop(sim, PL, 'colcooler', 50 - OUT - 0.19, 111 - OUT - 0.19, 0.34, 0.34, 1.1, { room: 'colfront', face: W, material: 'steel' });
      K.decor(PL, 'colnotice', 45.5, 100 + OUT, { face: SO, w: 2, h: 1, z: 1.25, room: 'colfront' });
      K.decor(PL, 'colmotto', 36.17, 102.4, { face: EA, w: 2.4, h: 0.5, z: 1.75, room: 'colfront', text: 'NO MAN FIGHTS TWO WARS' });
      K.decor(PL, 'colplant', 42.1, 110.4, { room: 'colfront' });
      /* An interview room: the table, the counsellor's chair at its west side and the man's at its south, at a corner
         of it, so the two sit beside the sheet and not across it; a place to stand for the almoner or the lawyer; the
         whiteboard in front of the man. */
      const interview = (room        , tx        , ty        , board     ) => {
        K.prop(sim, PL, 'coltable', tx, ty, 0.9, 0.9, 0.74, { room });
        K.decor(PL, 'chair', tx - 0.85, ty, { face: EA });
        K.station(PL, room, 'colcounsel', tx - 0.85, ty, EA, 'sit', { at: { x: tx, y: ty } });
        K.decor(PL, 'chair', tx, ty + 0.95, { face: N });
        K.station(PL, room, 'colclient', tx, ty + 0.95, N, 'sit', { at: { x: tx, y: ty } });
        K.station(PL, room, 'colstand', tx + 1.5, ty + 1.1, W, 'stand');
        K.decor(PL, 'colboard', board.x, board.y, { face: SO, w: board.w, h: board.h, z: board.z, room });
        K.decor(PL, 'coltissues', tx + 0.25, ty - 0.22, { z: 0.74, room });
      };
      interview('col1', 20.6, 101.8, { x: 20.6, y: 100 + OUT, w: 1.8, h: 1.2, z: 0.9 });
      interview('col2', 25.6, 101.8, { x: 25.6, y: 100 + OUT, w: 1.8, h: 1.2, z: 0.9 });
      interview('colchief', 30.2, 108, { x: 30.2, y: 106 + IN, w: 1.6, h: 1.1, z: 0.95 });
      K.desk(sim, PL, 'colchief', 33.6, 110.15, SO, { station: 'colchiefdesk', w: 1.5 });
      K.prop(sim, PL, 'cabinet', 35.55, 107, 0.6, 1, 1.5, { room: 'colchief' });
      /* The Fund's office: the almoner's desk, the safe, the files. */
      K.desk(sim, PL, 'colfund', 30.2, 100.85, N, { station: 'colalmoner' });
      K.prop(sim, PL, 'colsafe', 31.5, 103.45, 0.6, 0.6, 0.95, { room: 'colfund', face: N, material: 'steel', hp: 600 });
      K.prop(sim, PL, 'cabinet', 28.45, 101.6, 0.6, 1, 1.5, { room: 'colfund' });
      /* The legal officer's: his desk and the Schedules on the shelf. */
      K.desk(sim, PL, 'collaw', 34, 100.85, N, { station: 'collegal' });
      K.prop(sim, PL, 'colbooks', 35.68, 102.4, 0.34, 1.8, 2, { room: 'collaw', face: W });
      /* The back office: three desks to write the cases up at, the files, the kettle. */
      K.desk(sim, PL, 'colback', 22.5, 110.15, SO, { station: 'colwrite' });
      K.desk(sim, PL, 'colback', 27, 110.15, SO, { station: 'colwrite' });
      K.desk(sim, PL, 'colback', 18.85, 110, W, { station: 'colwrite', w: 1.3 });
      K.prop(sim, PL, 'bench', 25.6, 106.45, 2, 0.6, 0.9, { room: 'colback', face: N });
      K.decor(PL, 'colkettle', 25.1, 106.45, { z: 0.9, room: 'colback' });
      for (const x of [19.1, 20.15]) K.prop(sim, PL, 'cabinet', x, 106.45, 1, 0.6, 1.5, { room: 'colback' });
      /* Its sign over the door, and the path from the road. */
      K.decor(PL, 'colsign', 50.4, 103.7, { face: EA, w: 2.4, h: 0.6, z: 2.25, text: 'THE RELIEF COLUMN', sub: 'MONEY · THE FUND · THE LAW' });
      K.road(sim, 50.2, 106, 61, 106, 2.2);
      PL.column = {
        open: false, day: -1, note: '', hours: COL.open, door: K.at(51.4, 106),
        staff: COL.roll.map((r     , i        ) => ({ i, role: r.role, rank: r.rank, name: '', room: r.room || null, unit: null, know: null,
          fund: r.fund || 0, legal: r.legal || 0, busy: null, write: 0, join: null })),
        queue: [], rooms: { col1: null, col2: null, colchief: null }, book: [], you: null,
        stats: { seen: 0, second: 0, moves: 0, interest: 0, came: 0, waited: 0, longest: 0 },
      };
    } finally { K.originAt(0, 0); }
  }
  (S.placeLays || (S.placeLays = [])).push(lay);

  /* ---- its people ------------------------------------------------------------------------------------------------------ */

  (S.placePeopleMore || (S.placePeopleMore = [])).push(function (c     , named                       , key        )        {
    if (key !== 'base' || !COL.on) return [];
    return COL.roll.map((r     , i        ) => ({ pid: 'col:' + i, name: named(r.role), kind: 'colstaff', index: i, task: r.task }));
  });

  /* The cases' whole working (the counselling's account, each man's row, your walker) is the battle's, kept beside it:
     what the page draws of it is written to sim.place.column. */
  const HEAVY = new WeakMap          ();
  function heavy(sim     )      {
    let H = HEAVY.get(sim);
    if (!H) HEAVY.set(sim, H = { cases: new Map             (), next: 1, you: null, youCase: null, need: new Map             (), sig: '', ready: false });
    return H;
  }
  const isOpen = (h        ) => COL.open.some((s          ) => inSpan(h, s));
  /* the end of the opening the hour is in (h), or -1 */
  function closeOf(h        )         { for (const s of COL.open) if (inSpan(h, s)) return s[1]; return -1; }
  /* the next opening after a moment of the place's clock (h since its start) */
  function nextOpen(clock        )         {
    const day = Math.floor(clock / 24), h = clock - day * 24;
    for (const s of COL.open) if (h < s[0]) return day * 24 + s[0];
    return (day + 1) * 24 + COL.open[0][0];
  }
  const stationOf = (PL     , room        , kind        )      => PL.stations.find((s     ) => s.room === room && s.kind === kind) || null;
  const near = (u     , s     )          => !!(u && s && Math.hypot(u.x - s.x, u.y - s.y) < COL.near);
  function inHall(PL     , u     )          {
    const o = PL.origin, H = COL.hall;
    return !!u && u.x > o.x + H.x0 - 1 && u.x < o.x + H.x1 + 1 && u.y > o.y + H.y0 - 1 && u.y < o.y + H.y1 + 1;
  }
  function unitOf(sim     , st     )      { const u = st && st.unit != null ? sim.unitById(st.unit) : null; return u && u.alive && !u.editorRemoved ? u : null; }
  const initials = (name        ) => String(name || '').split(/\s+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + '.').join(' ') || '?';
  function clockText(clock        )         { const m = Math.floor(((clock % 24) + 24) % 24 * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function say(sim     , CO     , text        )       { CO.note = clockText(sim.place.clock) + '  ' + text; if (sim.log) sim.log('COLUMN', text); }

  /* ---- where each of them wants to be -------------------------------------------------------------------------------- */

  function colWant(           p     , h        )      {
    const PL = this.place, CO = PL && PL.column;
    if (!CO) return null;
    if (p.kind === 'colstaff') return staffWant(this, PL, CO, p, h);
    if (p.col != null || p.kind === 'you') return visitorWant(this, PL, CO, p, h);
    return null;
  }
  (S.placeWants || (S.placeWants = [])).unshift(colWant);

  function staffWant(sim     , PL     , CO     , p     , h        )      {
    const st = CO.staff[p.index];
    if (!st) return null;
    const H = heavy(sim), c = st.busy != null ? H.cases.get(st.busy) : null;
    const who = (st.role === 'Counsellor' ? 'counsellor' : st.role.toLowerCase());
    /* a man of his own called through, or with him */
    if (c && (c.state === 'called' || c.state === 'seen'))
      return { key: 'col:with:' + c.id, room: st.room, kind: 'colcounsel', pose: 'sit',
        doing: c.state === 'called' ? who + ' of the Relief Column: ' + c.init + ' called through' : who + ' of the Relief Column: with ' + c.init + ', his sheet on the board' };
    /* the almoner or the lawyer, wanted in a room for a move that is theirs */
    if (st.join) return { key: 'col:join:' + st.join, room: st.join, kind: 'colstand', pose: 'stand',
      doing: st.role === 'Almoner' ? 'almoner of the Fund: in ' + (PL.rooms[st.join] || {}).label + ' for the Fund\'s part' : 'legal officer: in ' + (PL.rooms[st.join] || {}).label + ' for the Schedule' };
    const Dy = root.CinderCampaign && root.CinderCampaign.placeModel ? root.CinderCampaign.placeModel.day : null;
    if (h < 6.5 || h >= 22) return { key: 'sleep', room: PL.sleep.staff || 'dorm1', kind: 'cot', pose: 'lie', doing: 'asleep' };
    if (Dy) for (const [m, label] of [['breakfast', 'breakfast'], ['lunch', 'dinner'], ['dinner', 'tea']])
      if (Dy[m] && inSpan(h, Dy[m])) return { key: 'meal:' + label, room: 'dining', kind: 'dine', pose: 'eat', doing: 'at ' + label + ' in the cookhouse' };
    if (!inSpan(h, COL.work)) return { key: 'off', room: PL.sleep.staff || 'dorm1', kind: 'mess', pose: 'sit', doing: 'off duty' };
    const clock = PL.clock;
    switch (p.index) {
      case 0: return { key: 'col:desk', room: 'colchief', kind: 'colchiefdesk', pose: 'sit',
        doing: st.write > clock ? 'chief of the Relief Column: writing up a case' : 'chief of the Relief Column: reading the counsellors\' cases' };
      case 1: case 2: return { key: 'col:back', room: 'colback', kind: 'colwrite', pose: 'sit',
        doing: st.write > clock ? 'counsellor of the Relief Column: writing up a case' : 'counsellor of the Relief Column: between appointments' };
      case 3: return isOpen(h) ? { key: 'col:counter', room: 'colfront', kind: 'colclerk', pose: 'sit', doing: 'clerk of the Relief Column: at the counter' }
        : { key: 'col:clerkdesk', room: 'colfront', kind: 'colclerkdesk', pose: 'sit', doing: 'clerk of the Relief Column: the day book' };
      case 4: return { key: 'col:fund', room: 'colfund', kind: 'colalmoner', pose: 'sit', doing: 'almoner of the Fencibles\' Fund: the Fund\'s letters' };
      case 5: return inSpan(h, COL.legal) ? { key: 'col:law', room: 'collaw', kind: 'collegal', pose: 'sit', doing: 'legal officer: at the Relief Column for the afternoon' }
        : { key: 'col:away', room: PL.rooms.registry ? 'registry' : 'colhall', kind: null, pose: 'stand', doing: 'legal officer: the brigade\'s work until the afternoon' };
    }
    return null;
  }

  function visitorWant(sim     , PL     , CO     , p     , h        )      {
    const H = heavy(sim), c = p.col != null ? H.cases.get(p.col) : null;
    const outside = { key: 'col:outside', at: CO.door, face: W, pose: 'stand', plain: true, doing: 'outside the Relief Column' };
    if (!c) { if (p.kind !== 'you') p.col = null; return p.kind === 'you' ? outside : null; }
    switch (c.state) {
      case 'come': case 'counter': {
        if (!isOpen(h) && c.state === 'come') return p.kind === 'you' ? outside : null;
        /* The counter is his who is at it: a man still on his way makes for the door, and takes the counter or a chair
           once he is in. (Were the counter his from the lines, a man walking in from four hundred metres off would hold
           it while the man at the door sat waiting for him.) */
        const u = sim.unitById(p.unit);
        if (c.state === 'come' && u && Math.hypot(u.x - CO.door.x, u.y - CO.door.y) > COL.inside)
          return { key: 'col:to', at: CO.door, face: W, pose: 'stand', plain: true, doing: 'on his way to the Relief Column' };
        const ask = stationOf(PL, 'colfront', 'colask');
        if (c.state === 'counter' || !ask || !ask.busy || ask.busy === p.pid)
          return { key: 'col:ask', room: 'colfront', kind: 'colask', pose: 'stand', doing: 'at the Relief Column\'s counter, booking in' };
        return { key: 'col:queue', room: 'colfront', kind: 'colwait', pose: 'sit', doing: 'waiting to book in at the Relief Column' };
      }
      case 'wait':
        if (!isOpen(h)) return p.kind === 'you' ? outside : null;
        return { key: 'col:wait', room: 'colfront', kind: 'colwait', pose: 'sit', doing: 'waiting to be seen at the Relief Column' };
      case 'called': case 'seen': {
        const st = CO.staff[c.by], by = st ? (st.rank ? st.rank + ' ' : '') + String(st.name).split(' ').pop() : 'a counsellor';
        return { key: 'col:in:' + c.room, room: c.room, kind: 'colclient', pose: 'sit',
          doing: c.state === 'called' ? 'called through to ' + by + ' at the Relief Column' : 'with ' + by + ' at the Relief Column: what he owes, and the way out of it' };
      }
    }
    return p.kind === 'you' ? outside : null;
  }

  /* ---- who comes in -------------------------------------------------------------------------------------------------- */

  /* How much trouble a man's money is in, 0 to 1, and the reason he would give, from his own account on his own. */
  function troubleOf(H     , p     )      {
    let t = p.key ? H.need.get(p.key) : null;
    if (t) return t;
    const r = PU.run(p, null), D = p.debts;
    const live = (k        ) => D.some((d     ) => d.kind === k && d.state === 'live');
    let need = 0, why = '';
    const take = (n        , w        ) => { if (n > need) { need = n; why = w; } };
    if (r.short > 0 || r.defaulted > 0) take(1, 'a month he could not pay');
    if (live('payday')) take(0.9, 'a payday loan');
    if (D.some((d     ) => d.coll && d.state === 'live')) take(0.85, 'a bill gone to a collector');
    take(clamp((r.worst - 0.2) / 0.3, 0, 1) * 0.8, 'what goes out of his pay each month');
    if (D.some((d     ) => d.kind === 'car' && d.state === 'plan')) take(0.25 + 0.5 * (p.drive ?? 0.5), 'a car he means to buy');
    t = { need: Math.round(need * 100) / 100, why, months: r.months, interest: Math.round(r.interest) };
    if (p.key) { if (H.need.size > 3000) H.need.clear(); H.need.set(p.key, t); }
    return t;
  }
  /* When in the open hours a man walks in, from his day's own variation (none in the last half hour of an opening). */
  function walkIn(hh        )         {
    const L = COL.open.map((s          ) => s[1] - s[0] - 0.5), len = L.reduce((a        , b        ) => a + b, 0);
    let x = (hh % 10007) / 10007 * len;
    for (let i = 0; i < COL.open.length; i++) { if (x < L[i]) return COL.open[i][0] + x; x -= L[i]; }
    return COL.open[0][0];
  }
  function newCase(H     , o     )      {
    const c = { id: H.next++, state: 'book', room: null, by: null, booked: null, came: null, t0: 0, last: 0, paused: 0, shown: 0, res: null, res0: null,
      before: null, need: null, second: false, done: null, k: 0, pub: -1, ...o };
    H.cases.set(c.id, c);
    return c;
  }
  /* The day's book: men whose money is in trouble, each on his own day's chance; and the men not seen yesterday,
     first thing. */
  function newDay(sim     , PL     , CO     , H     , day        )       {
    CO.day = day;
    const first = COL.open[0][0];
    for (const c of H.cases.values()) {
      if (c.state === 'done') { H.cases.delete(c.id); continue; }
      if (c.state === 'come' || c.state === 'counter' || c.state === 'wait') {
        c.state = 'book'; c.at = day * 24 + first; c.second = true; if (c.q) c.q.col = null;
      }
    }
    const open = new Set        ();
    for (const c of H.cases.values()) if (c.state !== 'done' && c.q) open.add(c.q.pid);
    for (const q of PL.people) {
      if (q.col != null || !KINDS.has(q.kind) || open.has(q.pid)) continue;
      const x = (K.hash('column:' + day + ':' + q.pid) % 100000) / 100000;
      if (x >= COL.rate) continue;
      const u = sim.unitById(q.unit);
      if (!u || !u.alive || u.editorRemoved || !sim.purseOf) continue;
      const p = sim.purseOf(u);
      if (!p || !p.debts.length) continue;
      const t = troubleOf(H, p);
      if (x >= COL.rate * t.need) continue;
      /* (a day already over when the battle began has nobody more coming in) */
      if (PL.clock - day * 24 >= COL.open[COL.open.length - 1][1]) continue;
      const at = day * 24 + walkIn(K.hash('column:in:' + day + ':' + q.pid));
      newCase(H, { q, kind: 'walkin', name: q.name, init: initials(q.name), day, at, why: t.why });
      CO.stats.came++;
    }
  }

  /* ---- the cases ----------------------------------------------------------------------------------------------------- */

  function start(sim     , PL     , CO     , H     , c     , h        )       {
    const st = CO.staff[c.by], lo = CO.staff[5], al = CO.staff[4];
    const legalIn = inSpan(h, COL.legal) && inHall(PL, unitOf(sim, lo));
    const fundIn = inHall(PL, unitOf(sim, al));
    const who = { name: st.name, know: st.know, legal: legalIn ? lo.legal : 0, fund: fundIn ? al.fund : 0 };
    const close = closeOf(h), left = close > 0 ? (close - h) * 60 - COL.wrap : COL.session;
    const limit = Math.max(15, Math.min(COL.session, left));
    const purse = c.res0 ? c.res0.purse : (c.purse || sim.purseOf(sim.unitById(c.q.unit)));
    const res = c.res0 ? PU.counsel(purse, who, { limit, made: true, plan: c.res0.plan, skip: c.done || [] }) : PU.counsel(purse, who, { limit });
    c.sheet0 = c.res0 && c.res0.steps.length ? c.res0.steps[c.res0.steps.length - 1].siege : PU.siege(PU.make(purse));
    c.res = res; c.t0 = PL.clock; c.last = PL.clock; c.paused = 0; c.shown = 0; c.state = 'seen'; c.k = st.know; c.pub = -1;
    if (!c.before) c.before = { months: res.before.months, interest: Math.round(res.before.interest), paid: Math.round(res.before.paid) };
    const waited = c.booked != null ? (PL.clock - c.booked) * 60 : 0;
    CO.stats.waited += waited; if (waited > CO.stats.longest) CO.stats.longest = Math.round(waited);
    say(sim, CO, c.init + ' with ' + st.role.toLowerCase() + ' ' + st.name + (c.second ? ' (his second appointment)' : '') + '.');
  }
  /* Whom a move needs in the room besides the counsellor: the Fund's are the almoner's to grant; the law's the legal
     officer's when the counsellor does not know it himself. */
  function needOf(c     , s     )                {
    if (s.of === 'fund') return 'fund';
    if (s.of === 'legal') { const M = PU.moves.find((m     ) => m.key === s.key); if (M && c.k < M.know) return 'legal'; }
    return null;
  }
  function release(CO     , c     )       { for (const j of [CO.staff[4], CO.staff[5]]) if (j.join === c.room) j.join = null; }
  function progress(sim     , PL     , CO     , H     , c     )       {
    const res = c.res, clock = PL.clock, dm = (clock - c.last) * 60;
    c.last = clock;
    for (let guard = 0; guard < 40; guard++) {
      const s = res.steps[c.shown];
      if (!s) {
        release(CO, c); c.need = null;
        if ((clock - c.t0) * 60 - c.paused >= res.mins + COL.wrap) finish(sim, PL, CO, H, c);
        return;
      }
      const need = needOf(c, s);
      if (need !== c.need) { release(CO, c); c.need = need; }
      if (need) {
        const j = need === 'fund' ? CO.staff[4] : CO.staff[5];
        if (!j.join) { j.join = c.room; const q = PL.people.find((x     ) => x.pid === 'col:' + j.i); if (q) q.nextThink = 0; }
        const stand = stationOf(PL, c.room, 'colstand');
        if (j.join !== c.room || !near(unitOf(sim, j), stand)) { c.paused += dm; return; }   // the appointment waits for them
      }
      if ((clock - c.t0) * 60 - c.paused < s.at) return;
      c.shown++;
    }
  }
  function finish(sim     , PL     , CO     , H     , c     )       {
    const st = CO.staff[c.by], res = c.res, room = c.room;
    release(CO, c);
    st.busy = null; st.write = PL.clock + COL.write / 60;
    const after = res.after, saved = Math.round(c.before.interest - after.interest);
    CO.book.unshift({ day: CO.day, at: clockText(PL.clock), init: c.init, you: c.kind === 'you', by: st.i, k: c.k, why: c.why || '',
      moves: res.steps.length, from: c.before.months, months: after.months, saved, later: res.later.length, second: !!c.second });
    if (CO.book.length > 40) CO.book.length = 40;
    /* (a second appointment counts what it added to the first) */
    CO.stats.seen++; CO.stats.moves += res.steps.length; if (c.second) CO.stats.second++;
    CO.stats.interest += saved - (c.saved || 0); c.saved = saved;
    if (c.kind === 'you') c.all = (c.all || []).concat(res.steps.map(pub));
    say(sim, CO, c.init + ' seen: ' + res.steps.length + ' moves, ' + PU.fmt(Math.max(0, c.before.interest - after.interest)) + ' of interest saved' + (res.later.length ? '; a second appointment for the rest' : '') + '.');
    CO.rooms[room] = null;
    if (res.later.length) {
      c.done = (c.done || []).concat(res.steps.map((s     ) => s.key));
      c.res0 = res; c.res = null; c.state = 'book'; c.second = true; c.at = nextOpen(PL.clock); c.room = null; c.by = null;
    } else c.state = 'done';
    /* he goes back to his day (you, outside the door) until a second appointment, if there is one, calls him again */
    if (c.q) { if (c.kind !== 'you') c.q.col = null; c.q.nextThink = 0; }
  }
  function drop(CO     , H     , c     )       {
    if (c.by != null && CO.staff[c.by] && CO.staff[c.by].busy === c.id) CO.staff[c.by].busy = null;
    if (c.room) { release(CO, c); CO.rooms[c.room] = null; }
    if (c.q && c.q.col === c.id) c.q.col = null;
    c.state = 'done';
  }
  function advance(sim     , PL     , CO     , H     , c     , h        )       {
    if (c.state === 'done') return;
    const u = c.q ? sim.unitById(c.q.unit) : null;
    if (!u || !u.alive || u.editorRemoved) { drop(CO, H, c); return; }
    const clock = PL.clock, open = isOpen(h);
    /* Over the break a man waiting is his own again (his dinner, his section), and the Column's again when its doors
       open: he keeps his place. */
    if (c.kind !== 'you' && (c.state === 'come' || c.state === 'counter' || c.state === 'wait')) {
      if (open && c.q.col !== c.id) { c.q.col = c.id; c.q.nextThink = 0; }
      else if (!open && c.q.col === c.id) { c.q.col = null; c.q.nextThink = 0; }
    }
    switch (c.state) {
      case 'book': {
        if (clock < c.at || !open) return;
        /* held by another duty (the armoury, the range, an operation, the field), on guard, at a meal, asleep, or on the
           move with his section: he comes when it lets him go */
        const X = c.q.bn;
        if (c.q.arm || c.q.range || c.q.mus || c.q.air || (X && (X.guard || X.meal || X.body || X.asleep))) { c.at = clock + 0.25; return; }
        c.state = 'come'; c.came = clock; c.q.col = c.id; c.q.nextThink = 0;
        return;
      }
      case 'come': {
        if (!isOpen(h)) return;
        const clerk = CO.staff[3], cu = unitOf(sim, clerk);
        if (near(u, stationOf(PL, 'colfront', 'colask')) && near(cu, stationOf(PL, 'colfront', 'colclerk'))) { c.state = 'counter'; c.t = clock; }
        return;
      }
      case 'counter':
        if (clock - c.t >= COL.book / 60) { c.state = 'wait'; c.booked = clock; c.q.nextThink = 0; say(sim, CO, 'Booked in: ' + c.init + (c.why ? ', ' + c.why : '') + '.'); }
        return;
      case 'called': {
        const st = CO.staff[c.by];
        if (near(u, stationOf(PL, c.room, 'colclient')) && near(unitOf(sim, st), stationOf(PL, c.room, 'colcounsel'))) start(sim, PL, CO, H, c, h);
        return;
      }
      case 'seen': progress(sim, PL, CO, H, c); return;
    }
  }
  /* The next man waiting goes to the first counsellor free: a second appointment before a first, then by when he was
     booked in. Nobody new is called with less than `least` minutes before the break or the close. */
  function call(sim     , PL     , CO     , H     , h        )       {
    const close = closeOf(h);
    if (close < 0 || (close - h) * 60 < COL.least) return;
    const waiting = [...H.cases.values()].filter((c     ) => c.state === 'wait').sort((a     , b     ) => (b.second ? 1 : 0) - (a.second ? 1 : 0) || a.booked - b.booked || a.id - b.id);
    for (const i of COL.order) {
      if (!waiting.length) return;
      const st = CO.staff[i], su = unitOf(sim, st);
      if (st.busy != null || st.write > PL.clock || !su || !inHall(PL, su)) continue;
      const c = waiting.shift();
      c.state = 'called'; c.room = st.room; c.by = i; st.busy = c.id;
      c.q.nextThink = 0;
      const q = PL.people.find((x     ) => x.pid === 'col:' + i); if (q) q.nextThink = 0;
      say(sim, CO, c.init + ' called through to ' + (PL.rooms[st.room] || {}).label + '.');
    }
  }

  /* ---- what the page reads -------------------------------------------------------------------------------------------- */

  const pub = (s     ) => ({ key: s.key, label: s.label, of: s.of, say: s.say, why: s.why, sign: s.sign, mins: s.mins,
    saved: Math.round(s.saved.interest), months: s.months, interest: Math.round(s.interest) });
  function publish(sim     , PL     , CO     , H     )       {
    const live = [...H.cases.values()];
    const waiting = live.filter((c     ) => c.state === 'come' || c.state === 'counter' || c.state === 'wait')
      .sort((a     , b     ) => (b.second ? 1 : 0) - (a.second ? 1 : 0) || (a.booked ?? 1e9) - (b.booked ?? 1e9) || a.id - b.id);
    const sig = waiting.map((c     ) => c.id + c.state).join(',') + '|' + CO.staff.map((s     ) => s.busy + ':' + s.join + ':' + (s.write > PL.clock ? 1 : 0)).join(',');
    if (sig !== H.sig) {
      H.sig = sig;
      CO.queue = waiting.map((c     ) => ({ id: c.id, init: c.init, state: c.state, since: c.booked ?? c.came, second: !!c.second, you: c.kind === 'you', why: c.why || '' }));
    }
    for (const room of Object.keys(CO.rooms)) {
      const c = live.find((x     ) => x.room === room && (x.state === 'called' || x.state === 'seen'));
      if (!c) { CO.rooms[room] = null; continue; }
      const key = c.state + ':' + c.shown + ':' + c.need;
      if (c.pub === key && CO.rooms[room]) continue;
      c.pub = key;
      const res = c.res, last = res && c.shown ? res.steps[c.shown - 1] : null;
      CO.rooms[room] = { id: c.id, init: c.init, you: c.kind === 'you', by: c.by, state: c.state, t0: c.t0, need: c.need, shown: c.shown,
        of: res ? res.steps.length : 0, later: res ? res.later.length : 0, second: !!c.second, why: c.why || '',
        steps: res ? res.steps.slice(0, c.shown).map(pub) : [],
        sheet: last ? last.siege : (c.sheet0 || null),
        before: c.before, now: last ? { months: last.months, interest: Math.round(last.interest) } : c.before };
    }
    const y = H.youCase;
    if (y) {
      const at = waiting.indexOf(y);
      const v = { id: y.id, state: y.state, pos: at, ahead: at > 0 ? at : 0, room: y.room, by: y.by, at: y.at, second: !!y.second,
        shown: y.shown, of: y.res ? y.res.steps.length : 0, before: y.before, all: y.all || null, later: y.res0 && y.state === 'book' ? y.res0.later : null };
      const k = JSON.stringify(v);
      if (k !== H.youSig) { H.youSig = k; CO.you = v; }
    } else if (CO.you) CO.you = null;
  }

  /* ---- the order ------------------------------------------------------------------------------------------------------ */

  P.columnOrder = function (           op        , arg      )      {
    const PL = this.place, CO = PL && PL.column;
    if (!CO || !COL.on) return false;
    /* (on a page whose battle is fought elsewhere this runs on the picture first, where nothing is made: the order goes
       on to the battle itself) */
    const GH = S.ghostModel, L = GH && GH.thread;
    if (L && L.ghostOf && L.ghostOf(this)) return true;
    const H = heavy(this), a = arg || {};
    switch (op) {
      case 'book': {
        if (H.youCase && H.youCase.state !== 'done') return false;
        const rec = { name: String(a.name || '').slice(0, 40), rank: String(a.rank || 'Maj').slice(0, 12), seed: (a.seed >>> 0) || 1 };
        let u = PL.you != null ? this.unitById(PL.you) : null;
        if (!u || !u.alive || u.editorRemoved) u = this.placeYou ? this.placeYou(rec, CO.door, W) : null;
        if (!u) return false;
        const spec = a.purse && typeof a.purse === 'object' ? a.purse : null;
        const purse = spec ? PU.make({ rank: rec.rank, ...spec }) : PU.example(rec.rank);
        u.purse = purse;
        const per = this.ensurePerson ? this.ensurePerson(u) : null;
        const name = (per && per.name) || rec.name || 'You';
        const PY = H.you || (H.you = { pid: 'you', name, kind: 'you', unit: u.id, index: 0, state: 'new', station: null, goal: null, want: null, wantKey: '',
          nextThink: 0, tries: 0, held: null, reroutes: 0, route: null, ri: 0, pathRef: null, errand: null, seed: K.hash('you:' + rec.seed), nightDuty: false, col: null });
        PY.unit = u.id; PY.state = 'new'; PY.wantKey = ''; PY.nextThink = 0;
        const day = Math.floor(PL.clock / 24);
        const c = newCase(H, { q: PY, kind: 'you', name, init: 'You', purse, day, at: PL.clock, why: 'your own sheet' });
        PY.col = c.id;
        H.youCase = c;
        say(this, CO, 'You: ' + (isOpen(this.placeHour()) ? 'on your way to the counter.' : 'the doors open at ' + clockText(nextOpen(PL.clock)) + '.'));
        publish(this, PL, CO, H);
        return c.id;
      }
      case 'cancel': {
        const c = H.youCase;
        if (!c || c.state === 'done') return false;
        drop(CO, H, c); H.youCase = null;
        if (H.you) { H.you.col = null; H.you.nextThink = 0; }
        say(this, CO, 'You: the appointment given up.');
        publish(this, PL, CO, H);
        return true;
      }
    }
    return false;
  };

  /* ---- each quarter second -------------------------------------------------------------------------------------------- */

  function step(sim     )       {
    const PL = sim.place, CO = PL.column, H = heavy(sim);
    if (!H.ready) {
      /* its people, found by their places on the roll, and what each knows */
      for (const st of CO.staff) {
        const q = PL.people.find((x     ) => x.pid === 'col:' + st.i), u = q ? sim.unitById(q.unit) : null;
        if (!q || !u) continue;
        st.unit = q.unit; st.name = q.name; st.know = knowOf(sim, COL.roll[st.i], u);
      }
      H.ready = true;
    }
    const h = sim.placeHour(), day = Math.floor(PL.clock / 24);
    if (day !== CO.day) newDay(sim, PL, CO, H, day);
    CO.open = isOpen(h);
    for (const c of H.cases.values()) advance(sim, PL, CO, H, c, h);
    call(sim, PL, CO, H, h);
    /* a man called through who has not come by the break goes back to the chairs (the counsellor waits no longer) */
    if (!CO.open) for (const c of H.cases.values()) if (c.state === 'called') {
      const st = CO.staff[c.by]; if (st && st.busy === c.id) st.busy = null;
      c.state = 'wait'; c.room = null; c.by = null; if (c.q) c.q.nextThink = 0;
    }
    publish(sim, PL, CO, H);
  }
  /* Your man, walked by the place's own walker while nobody has him in hand. */
  function youStep(sim     , dt        )       {
    const H = HEAVY.get(sim), PY = H && H.you;
    if (!PY) return;
    const u = sim.unitById(PY.unit);
    if (!u || !u.alive || u.editorRemoved) { H.you = null; return; }
    if (u.possessed) { PY.state = 'held'; return; }
    if (PY.state === 'held') { PY.state = 'new'; PY.wantKey = ''; if (u.routine) u.routine.pose = 'walk'; }
    /* his business done and back outside: he is left where he stands */
    if ((!H.youCase || H.youCase.state === 'done') && PY.wantKey === 'col:outside' && PY.state === 'there') { H.you = null; return; }
    u.manual = true; u.roe = 'hold';
    if (sim.time >= PY.nextThink) { PY.nextThink = sim.time + 1.2; sim.placeThink(PY, sim.placeHour()); }
    sim.placeFollow(PY, dt);
  }
  S.columnStep = step;
  if (E) {
    E.system({
      name: 'column', reads: ['place', 'units'], writes: ['place', 'place.people'], phase: 'end', every: 0.25,
      when: (sim     ) => COL.on === true && !!(sim.place && sim.place.column),
      run(sim     ) { step(sim); },
    });
    E.system({
      name: 'column.you', reads: ['place', 'units'], writes: ['units'], phase: 'end', after: ['column'],
      when: (sim     ) => !!(HEAVY.get(sim) && HEAVY.get(sim).you),
      run(sim     , dt        ) { youStep(sim, dt); },
    });
  }
  root.CinderColumn = { model: COL, heavyOf: (sim     ) => HEAVY.get(sim) || null, troubleOf: (sim     , p     ) => troubleOf(heavy(sim), p), knowOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.CinderColumn;
})(typeof globalThis !== 'undefined' ? globalThis : this);
