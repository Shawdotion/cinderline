/* GENERATED from src/aew-consoles.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* aew-consoles.ts (At the consoles 7.106): each console's two screens, as the man at it sets them for his work.

   On an airborne early warning aircraft the mission consoles are one make: at every seat the same situation display (the
   mission computer's one picture, drawn as a plan) and the same table beside it. What makes the commander's screen his
   and an operator's his is what each man selects on it: where it is centred, how far it reaches, what it shows and what
   it leaves out, what is drawn over it, and which table stands beside it (EST throughout: the practice of large AEW
   aircraft, in round figures). The cabin of 7.104 drew every mission console with one selection (the whole picture from
   the aircraft and the same track list), so eight of its ten consoles were alike. Here each seat has its own:

     SURVEILLANCE ONE, TWO, THREE   his sector, the display moved out along it so the sector fills the glass; the radar's
                       own plots of its last three turns (the search video he starts and checks tracks from); the tracks
                       in his sector by number, the rest faint; the one he has hooked with his cursor on it. Beside it the
                       hooked track's data and the new tracks in his sector nobody has reported.
     SURVEILLANCE OFFICER   the whole picture from the aircraft, his three men's sectors marked, every track by identity,
                       those waiting on him boxed. Beside it the identification queue: each track, the rule it meets (the
                       crew's own rule, aew-crew.ts ruleOf) and what it will be called; and the day's rules.
     MISSION COMMANDER   the whole operation: centred between the aircraft and the battle, the racetrack, the battle's
                       ground and the line through its middle the rules judge sides by. Beside it the mission: time on
                       station, fuel and the fuel to turn for home at, the radar, the picture by identity, his crew at work.
     SENIOR CONTROLLER   the air over the battle, 100 km about its middle (the bullseye every call is given from): the
                       friendlies and the threats to them, each friendly paired with its nearest threat. Beside it the air
                       board: friendlies with their nearest threat, threats from the bullseye.
     CONTROL ONE, TWO   a close picture, 60 km about his own friendly (the first or the second by track number) with the
                       threats labelled as he calls them: bearing, range, height, aspect (BRAA); with no friendly to look
                       after, the bullseye. Beside it the same as a board, nearest first, with the closure.
     COMMUNICATIONS     the radio panel: the intercom, the side's nets he keeps a watch on (the battle's own traffic, lit
                       while a call is on the air), guard (an emergency squawk on the radar), the IFF interrogator's
                       answers. Beside it the intercom loop: each station's lamp, the calls waiting, the lines said.
     RADAR TECHNICIAN   the A-scope: the echo strength along the beam where it points now, against range, at each of the
                       three pulse rates, with the detection threshold and each rate's blind ranges (where an echo comes
                       back while the set is transmitting and the receiver is shut: every c / 2 PRF). Beside it the set's
                       health: power, rates, the share of range blind at two of three rates, the dome, plots and false
                       alarms a turn, the mission system's electrical load on the engines' generators.

   Everything shown is the battle's, read as it is: the mission computer's track file (aew-crew.ts), the radar's plots
   and figures (radar.ts), the loop, the side's radio traffic (comms.js), the aircraft (aew.ts, wings-lift.ts). What each
   man selects is his station's (SEL). view() says what a screen shows without drawing it (the tests and the tools read
   it, headless); paint() draws it on a 2D canvas (the cabin's screens, aew-cabin.ts, and its lean-in card). Writes
   nothing to the battle. */
(function (root     ) {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, KM = 1000, DEG = PI / 180, LIGHT = 299792458;
  const wrapA = (a        ) => Math.atan2(Math.sin(a), Math.cos(a));
  /* (the battle's bearings: from north, toward the east; its y runs south) */
  const bearing = (dx        , dy        ) => Math.atan2(dx, -dy);
  const d3 = (a        ) => String(((Math.round(a / DEG) % 360) + 360) % 360).padStart(3, '0');
  const crewM = () => root.CinderAEWCrew || null;
  /* what a console keeps of its own between pictures (its cursor, the commander's fuel reading): the page's, never the
     battle's */
  const MEM = new WeakMap          ();
  const memOf = (c     ) => { let m = MEM.get(c); if (!m) { m = {}; MEM.set(c, m); } return m; };

  /* ---- what each seat selects -------------------------------------------------------------------------------------
     sd: what its situation display shows; half: the display's half height (m); out: how far the display's middle is
     moved out along the sector's middle bearing (m); table: the table beside it. */
  const SEL                      = {
    s1: { title: 'SURVEILLANCE ONE', sd: 'sector', half: 175e3, out: 130e3, table: 'hook' },
    s2: { title: 'SURVEILLANCE TWO', sd: 'sector', half: 255e3, out: 200e3, table: 'hook' },
    s3: { title: 'SURVEILLANCE THREE', sd: 'sector', half: 255e3, out: 200e3, table: 'hook' },
    so: { title: 'SURVEILLANCE OFFICER', sd: 'whole', half: 450e3, out: 0, table: 'idq' },
    mc: { title: 'MISSION COMMANDER', sd: 'operation', table: 'mission' },
    sc: { title: 'SENIOR CONTROLLER', sd: 'air', half: 100e3, table: 'air' },
    c1: { title: 'CONTROL ONE', sd: 'control', half: 60e3, friend: 0, table: 'braa' },
    c2: { title: 'CONTROL TWO', sd: 'control', half: 60e3, friend: 1, table: 'braa' },
    comms: { title: 'COMMUNICATIONS', main: 'radios', table: 'loop' },
    tech: { title: 'RADAR TECHNICIAN', main: 'ascope', table: 'radar' },
  };
  /* the threats a controller watches over a friendly (identities); an aspect as he calls it, and the closure: the crew's
     own rules (aew-crew.ts aspectOf, closureOf), read by the man and his screen alike */
  const THREAT                          = { hostile: true, suspect: true, unknown: true };
  const aspectOf = (T     , fx        , fy        )         => { const C = crewM(); return C && C.aspectOf ? C.aspectOf(T, fx, fy) : '-'; };
  const closureOf = (T     , F     )         => { const C = crewM(); return C && C.closureOf ? C.closureOf(T, F) : 0; };
  const heightOf = (sim     , T     )                => {
    if (T.z == null) return null;
    const g = sim.heightAt ? sim.heightAt(T.x, T.y) : 0;
    return T.z - (Number.isFinite(g) ? g : 0);
  };
  const altText = (h               ) => (h == null ? '-----' : String(Math.max(0, Math.round(h / 100) * 100)).padStart(5));
  const kmh = (v        ) => String(Math.round(v * 3.6)).padStart(4);
  /* the battle's middle: the bullseye every controller's call is given from, and the middle of the line the rules judge
     sides by */
  const midOf = (sim     ) => [sim.map ? sim.map.w / 2 : 0, sim.map ? sim.map.h / 2 : 0];

  /* ---- the pieces of the battle a screen reads ------------------------------------------------------------------------ */
  function trackFile(w     )        {
    const out        = [];
    if (w && w.mc && w.mc.tracks) for (const S of w.mc.tracks.values()) if (S.lost == null) out.push(S);
    return out;
  }
  const idOf = (S     ) => (S.noticed ? S.id || 'pending' : null);
  function sectorOf(sim     , w     , watch               )                  {
    const C = crewM(); if (!watch || watch === 'all' || !C || !C.frontOf) return null;
    const f = C.frontOf(sim, w);
    return watch === 'front' ? [f - 50 * DEG, f + 50 * DEG] : watch === 'left' ? [f - PI, f - 50 * DEG] : [f + 50 * DEG, f + PI];
  }
  const inArc = (a        , s          ) => { const m = (s[0] + s[1]) / 2, h = (s[1] - s[0]) / 2; return Math.abs(wrapA(a - m)) <= h + 1e-9; };
  function stationOf(key        )      {
    const C = crewM(); return C && C.STATIONS ? C.STATIONS.find((s     ) => s.key === key) : null;
  }
  function crewOf(w     , key        )      { return w && w.crew ? w.crew.find((c     ) => c.key === key) : null; }
  /* the friendlies the controllers look after, by track number: the first is Control One's, the second Control Two's */
  function friendsOf(w     )        { const C = crewM(); return C && C.friendsOf && w.mc ? C.friendsOf(w) : []; }

  /* ---- a screen, as data ------------------------------------------------------------------------------------------- */
  /* What screen `kind` ('main' or 'side') of station `key` shows now. A situation display: {kind:'sd', title, line, cx,
     cy, half, ring:[x, y], rings, sector, sectors, plots, tracks:[{S, id, label, faint, ring, big}], box, racetrack,
     line2, bull, pairs, cursor}; a table: {kind:'table', title, line, rows:[[text, tone]]}; the radios, the A-scope. */
  function view(sim     , w     , key        , kind        )      {
    const sel = SEL[key], st = stationOf(key), t = sim.time;
    if (!sel || !w || !w.p) return null;
    if (kind === 'main' && sel.main === 'ascope') return ascope(sim, w, sel);
    if (kind === 'main' && sel.main === 'radios') return radios(sim, w, sel);
    if (kind === 'side') return table(sim, w, key, sel, st);
    const V      = { kind: 'sd', key, title: sel.title, t, tracks: [], plots: [], pairs: [], sectors: [], cursor: null, box: true, racetrack: false, line2: false, bull: null };
    const p = w.p, [mx, my] = midOf(sim), all = trackFile(w), C = crewM();
    V.ring = [p.x, p.y]; V.cx = p.x; V.cy = p.y; V.half = sel.half || 450e3;
    if (sel.sd === 'sector') {
      const s = sectorOf(sim, w, st && st.watch), mid = s ? (s[0] + s[1]) / 2 : 0, c = crewOf(w, key), out = st.view ? st.view.out : sel.out;
      if (st.view) V.half = st.view.half;
      V.sector = s; V.cx = p.x + Math.sin(mid) * out; V.cy = p.y - Math.cos(mid) * out;
      V.line = (st.watch || '').toUpperCase() + ' SECTOR   ' + Math.round(2 * V.half / KM) + ' KM   OFFSET ' + d3(mid) + '/' + Math.round(out / KM);
      const set = w.set, per = set && set.K ? set.K.period : 10;
      if (set && set.plots) for (const q of set.plots) if (s && inArc(bearing(q.x - p.x, q.y - p.y), s)) V.plots.push([q.x, q.y, Math.max(0, 1 - (t - q.t) / (3 * per)), q._of == null]);
      for (const S of all) {
        const inS = !s || inArc(bearing(S.x - p.x, S.y - p.y), s);
        V.tracks.push({ S, id: idOf(S), label: inS ? String(S.tn) : '', faint: !inS, ring: c && c.hooked === S.tn });
      }
      /* his cursor: where his hand has rolled it (the battle's: aew-crew.ts hookBy), on the track he hooked */
      if (c && c.cursor) V.cursor = c.cursor;
      /* (teaching, never in play: the gallery sets root.__consoleTeach) the cursor's last roll on the glass and its time */
      if (root.__consoleTeach && c && c.cursorFrom && c.hookT) V.roll = { from: c.cursorFrom, D: c.hookD, T: c.hookT };
    } else if (sel.sd === 'whole') {
      if (st && st.view) V.half = st.view.half;
      V.line = 'ALL SECTORS   ' + Math.round(2 * V.half / KM) + ' KM   CENTRED OWN';
      const me = crewOf(w, key); if (me && me.cursor) V.cursor = me.cursor;
      for (const k of ['s1', 's2', 's3']) { const s2 = stationOf(k), s = s2 ? sectorOf(sim, w, s2.watch) : null; if (s) V.sectors.push({ a: s[0], b: s[1], name: s2.call.toUpperCase() }); }
      const due = new Set     (); if (w.mc && w.mc.pending) for (const q of w.mc.pending) due.add(q.S);
      for (const S of all) V.tracks.push({ S, id: idOf(S), label: S.noticed ? String(S.tn) : '', box: S.noticed && (S.id == null || S.id === 'pending' || due.has(S)) });
    } else if (sel.sd === 'operation') {
      /* between the aircraft and the battle, wide enough to hold both and the racetrack round them */
      const d = Math.hypot(mx - p.x, my - p.y), T = w.T;
      V.cx = (p.x + mx) / 2; V.cy = (p.y + my) / 2; V.half = Math.max(60e3, d / 2 + (T ? T.r + T.Lg / 2 : 30e3) + 25e3);
      V.racetrack = true; V.line2 = true;
      V.line = 'OPERATION   ' + Math.round(2 * V.half / KM) + ' KM   CENTRED ' + d3(bearing(mx - p.x, my - p.y)) + '/' + Math.round(d / 2 / KM);
      for (const S of all) V.tracks.push({ S, id: idOf(S), label: S.noticed && THREAT[S.id] ? String(S.tn) : '' });
    } else if (sel.sd === 'air' || sel.sd === 'control') {
      V.bull = [mx, my]; V.cx = mx; V.cy = my; V.ring = [mx, my];
      const fr = friendsOf(w), mine = sel.sd === 'control' ? fr[sel.friend] || null : null;
      if (mine) { V.cx = mine.x; V.cy = mine.y; V.ring = [mine.x, mine.y]; V.friend = mine.tn; }
      V.line = sel.sd === 'air' ? 'AIR   ' + Math.round(2 * V.half / KM) + ' KM   BULLSEYE' : mine ? 'CONTROLLING ' + mine.tn + '   ' + Math.round(2 * V.half / KM) + ' KM' : 'NO FRIENDLY UNDER CONTROL   BULLSEYE';
      V.line2 = true;
      for (const S of all) {
        const id = idOf(S), threat = !!(id && THREAT[id]);
        if (sel.sd === 'air' && !(id === 'friend' || threat)) { V.tracks.push({ S, id, label: '', faint: true }); continue; }
        let label = '';
        if (threat) {
          const F = mine || null, ox = F ? F.x : mx, oy = F ? F.y : my, h = heightOf(sim, S);
          label = S.tn + ' ' + d3(bearing(S.x - ox, S.y - oy)) + '/' + Math.round(Math.hypot(S.x - ox, S.y - oy) / KM) + (h != null ? ' ' + (h / 1000).toFixed(1) : '') + (F ? ' ' + aspectOf(S, F.x, F.y) : '');
        } else if (id === 'friend') label = String(S.tn);
        V.tracks.push({ S, id, label, big: mine && S.tn === mine.tn, faint: sel.sd === 'control' && !threat && id !== 'friend' });
      }
      /* each friendly's nearest threat, paired (the senior controller's picture of who is up against whom) */
      if (sel.sd === 'air') for (const F of fr) {
        let best      = null, bd = Infinity;
        for (const S of all) { if (!(S.noticed && THREAT[S.id])) continue; const dd = Math.hypot(S.x - F.x, S.y - F.y); if (dd < bd) { bd = dd; best = S; } }
        if (best) V.pairs.push({ a: F, b: best, km: Math.round(bd / KM) });
      }
    }
    return V;
  }

  /* ---- the tables ----------------------------------------------------------------------------------------------------- */
  function table(sim     , w     , key        , sel     , st     )      {
    const t = sim.time, p = w.p, rows        = [], V      = { kind: 'table', key, title: sel.title, rows, t };
    const row = (text        , tone         ) => rows.push([text, tone || 'text']);
    const all = trackFile(w), [mx, my] = midOf(sim), C = crewM();
    if (sel.table === 'hook') {
      const c = crewOf(w, key), S = c && c.hooked != null ? all.find((q) => q.tn === c.hooked) : null;
      V.line = 'TRACK DATA';
      if (S) {
        const T = w.set && w.set.tracks ? w.set.tracks.find((q     ) => q.n === S.rn) : null, h = heightOf(sim, S);
        row('HOOKED  ' + S.tn, 'head');
        row('ID      ' + String(S.id || 'pending').toUpperCase(), S.id || 'pending');
        row('IFF     ' + (S.iff === 'valid' ? 'MODE 4 VALID' : S.iff === 'invalid' ? 'MODE 4 INVALID' : 'NO REPLY, ASKED ' + (S.asked || 0)));
        row('BRG/RNG ' + d3(bearing(S.x - p.x, S.y - p.y)) + ' / ' + Math.round(Math.hypot(S.x - p.x, S.y - p.y) / KM) + ' KM');
        row('ALT     ' + altText(h) + ' M');
        row('SPD/HDG ' + kmh(Math.hypot(S.vx, S.vy)) + ' KM/H  ' + d3(bearing(S.vx, S.vy)));
        if (T) row('QUALITY ' + (T.q != null ? Number(T.q).toFixed(1) : '-') + '   AGE ' + Math.max(0, t - (T.t ?? t)).toFixed(0) + ' S');
      } else { row('NO TRACK HOOKED', 'dim'); }
      row('');
      const s = sectorOf(sim, w, st && st.watch);
      const fresh = all.filter((q) => !q.reported && (!s || inArc(bearing(q.x - p.x, q.y - p.y), s))).sort((a, b) => a.born - b.born);
      row('NEW IN SECTOR  ' + fresh.length, 'head');
      for (const q of fresh.slice(0, 6)) row(String(q.tn).padEnd(6) + d3(bearing(q.x - p.x, q.y - p.y)) + '/' + String(Math.round(Math.hypot(q.x - p.x, q.y - p.y) / KM)).padStart(3) + '  ' + Math.round(t - q.born) + ' S' + (q.noticed ? '  HOOKED' : ''), q.noticed ? 'text' : 'warn');
    } else if (sel.table === 'idq') {
      V.line = 'IDENTIFICATION';
      const due = w.mc && w.mc.pending ? w.mc.pending : [], why      = {};
      row('WAITING ON YOU  ' + due.length, 'head');
      for (const q of due.slice(0, 5)) {
        const id = C && C.ruleOf ? C.ruleOf(sim, w, q.S, why) : '?';
        row(String(q.S.tn).padEnd(6) + String(why.text || '').slice(0, 30).padEnd(31) + String(id).toUpperCase(), id);
      }
      const pend = all.filter((S) => S.reported && (S.id === 'pending' || S.id == null)).slice(0, 3);
      if (pend.length) { row('PENDING', 'head'); for (const S of pend) { C && C.ruleOf && C.ruleOf(sim, w, S, why); row(String(S.tn).padEnd(6) + String(why.text || '').slice(0, 36), 'pending'); } }
      row('');
      row("THE DAY'S RULES", 'head');
      row('IFF GOOD ........................ FRIEND', 'dim');
      row('BAD IFF ........................ SUSPECT', 'dim');
      row('CIVIL CODE ..................... NEUTRAL', 'dim');
      row('NO IFF, FIRST SEEN OUR SIDE .... UNKNOWN', 'dim');
      row('NO IFF, BEYOND, FAST/LOW, CLOSING HOSTILE', 'dim');
      row('NO IFF, BEYOND, ELSE ........... SUSPECT', 'dim');
    } else if (sel.table === 'mission') {
      V.line = 'MISSION';
      const on = Math.max(0, t - (w.made || 0)), fuel = w.p.fuel || 0, home = w.home || 0;
      /* the burn: the fuel's fall over the last minute (kg/s), kept on the record of the man reading it */
      const c = crewOf(w, 'mc'), mm = c ? memOf(c) : null, F = mm ? (mm.burn || (mm.burn = { t: t, f: fuel, rate: 0 })) : null;
      if (F && t - F.t > 30) { const r = (F.f - fuel) / (t - F.t); if (r > 0) F.rate = r; F.t = t; F.f = fuel; }
      const left = F && F.rate > 0 ? (fuel - home) / F.rate : null;
      row('ON STATION ' + Math.floor(on / 3600) + ':' + String(Math.floor(on / 60) % 60).padStart(2, '0') + (w.state === 'home' ? '   GOING HOME' : ''), 'head');
      row('FUEL ' + Math.round(fuel) + ' KG   HOME AT ' + Math.round(home) + ' KG', fuel - home < 1500 ? 'warn' : 'text');
      if (left != null) row('TO HOME   ' + Math.floor(left / 3600) + ':' + String(Math.floor(left / 60) % 60).padStart(2, '0') + '   BURN ' + Math.round(F.rate * 3600) + ' KG/H');
      row('RADAR ' + (w.set ? 'RADIATING   ' + (w.set.K ? w.set.K.period : 10) + ' S A TURN' : 'OFF'), w.set ? 'text' : 'warn');
      const n                         = {}; for (const S of all) if (S.id) n[S.id] = (n[S.id] || 0) + 1;
      row('PICTURE  ' + (['hostile', 'suspect', 'unknown', 'friend', 'neutral', 'pending'].filter((k2) => n[k2]).map((k2) => n[k2] + ' ' + k2.toUpperCase().slice(0, 4)).join('  ') || 'CLEAN'));
      row('');
      row('CREW', 'head');
      const IC = w.ic;
      for (const m of w.crew || []) {
        const waits = IC && IC.queue ? IC.queue.some((q     ) => q.from === m.key && q.after <= t) : false;
        const work = m.talking ? 'ON THE LOOP' : m.task === 'hook' ? 'HOOKING ' + (m.hooked ?? '') : m.task === 'decide' ? 'DECIDING' : m.task === 'read' ? 'READING' : m.st.watch ? 'WATCHING' : m.st.desk === 'flight' ? 'FLYING' : 'AT HIS SET';
        row(String(m.call).toUpperCase().padEnd(13) + work.padEnd(16) + (waits ? 'WAITS' : ''), m.talking ? 'live' : waits ? 'warn' : 'dim');
      }
    } else if (sel.table === 'air') {
      V.line = 'AIR BOARD';
      const fr = friendsOf(w), th = all.filter((S) => S.noticed && THREAT[S.id]);
      row('FRIENDLIES  ' + fr.length, 'head');
      for (const F of fr.slice(0, 5)) {
        let best      = null, bd = Infinity; for (const S of th) { const dd = Math.hypot(S.x - F.x, S.y - F.y); if (dd < bd) { bd = dd; best = S; } }
        row(String(F.tn).padEnd(6) + altText(heightOf(sim, F)) + ' ' + kmh(Math.hypot(F.vx, F.vy)) + '  ' + (best ? 'NEAREST ' + best.tn + ' ' + Math.round(bd / KM) + ' KM ' + aspectOf(best, F.x, F.y) : 'NO THREAT'), 'friend');
      }
      row('');
      row('THREATS FROM BULLSEYE  ' + th.length, 'head');
      for (const S of th.sort((a, b) => Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my)).slice(0, 7))
        row(String(S.tn).padEnd(6) + String(S.id).toUpperCase().slice(0, 7).padEnd(8) + d3(bearing(S.x - mx, S.y - my)) + '/' + String(Math.round(Math.hypot(S.x - mx, S.y - my) / KM)).padStart(3) + ' ' + altText(heightOf(sim, S)), S.id);
    } else if (sel.table === 'braa') {
      const fr = friendsOf(w), F = fr[sel.friend] || null, ox = F ? F.x : mx, oy = F ? F.y : my;
      V.line = F ? 'BRAA FROM ' + F.tn : 'BULLSEYE CALLS';
      if (F) row('FRIENDLY ' + F.tn + '  ' + altText(heightOf(sim, F)) + ' M  ' + kmh(Math.hypot(F.vx, F.vy)) + ' KM/H  ' + d3(bearing(F.vx, F.vy)), 'friend');
      else row('NO FRIENDLY ON YOUR CONTROL', 'dim');
      row('TRACK BRG RNG   ALT    ASPECT  CLOSING', 'head');
      const th = all.filter((S) => S.noticed && THREAT[S.id]).sort((a, b) => Math.hypot(a.x - ox, a.y - oy) - Math.hypot(b.x - ox, b.y - oy));
      const me = crewOf(w, key);
      for (const S of th.slice(0, 9)) {
        const cl = F ? closureOf(S, F) : closureOf(S, { x: mx, y: my, vx: 0, vy: 0 }), wn = me && me.warned ? me.warned.get(S.tn) : null;
        row(String(S.tn).padEnd(6) + d3(bearing(S.x - ox, S.y - oy)) + ' ' + String(Math.round(Math.hypot(S.x - ox, S.y - oy) / KM)).padStart(3) + ' ' + altText(heightOf(sim, S)) + '  ' + (F ? aspectOf(S, F.x, F.y) : 'TRK' + d3(bearing(S.vx, S.vy))).padEnd(6) + ' ' + kmh(cl) + (wn ? '  WARNED ' + Math.round(t - wn.t) + ' S' : ''), S.id);
      }
      if (!th.length) row('NO THREATS', 'dim');
    } else if (sel.table === 'loop') {
      V.line = 'INTERCOM LOOP';
      const IC = w.ic, now = IC && IC.log ? IC.log.filter((r     ) => r.time <= t && t < r.time + r.seconds) : [], talking = now.length ? now[now.length - 1].fromKey : null;
      V.lamps = (w.crew || []).map((m     ) => ({ call: String(m.call).toUpperCase(), on: m.key === talking, waits: IC && IC.queue ? IC.queue.some((q     ) => q.from === m.key && q.after <= t) : false }));
      /* the loop's use over the last five minutes: the share of the time a man was on it */
      let used = 0; if (IC && IC.log) for (const r of IC.log) { const a = Math.max(r.time, t - 300), b = Math.min(r.time + r.seconds, t); if (b > a) used += b - a; }
      V.use = used / 300;
      row('IN USE ' + Math.round(V.use * 100) + '% OF THE LAST 5 MIN   WAITING ' + (IC && IC.queue ? IC.queue.filter((q     ) => q.after <= t).length : 0), 'head');
      const said = IC && IC.log ? IC.log.filter((r     ) => r.time <= t).slice(-7) : [];
      for (const r of said) row((t < r.time + r.seconds ? '> ' : '  ') + String(r.fromCall || '').toUpperCase().slice(0, 9).padEnd(9) + ' ' + String(r.text).slice(0, 40), t < r.time + r.seconds ? 'live' : 'text');
    } else if (sel.table === 'radar') {
      V.line = 'RADAR';
      const set = w.set, K = set && set.K, R = root.CinderRadar;
      if (!K || !R) { row('RADAR OFF', 'warn'); return V; }
      const avg = K.P * K.tau * (K.prf || 24e3);
      row('TRANSMITTER  ' + Math.round(K.P / 1000) + ' KW PEAK  ' + (avg / 1000).toFixed(1) + ' KW MEAN', 'head');
      const B = blindOf(K);
      for (const b of B.rates) row('PRF ' + (b.prf / 1000).toFixed(1) + ' KHZ  CLEAR ' + (b.Ru / KM).toFixed(2) + ' KM  SHUT ' + (b.gate / KM).toFixed(2) + ' KM  ' + Math.round(b.share * 100) + '% BLIND');
      row('BLIND AT 2 OF 3 RATES  ' + (B.two * 100).toFixed(1) + '% OF RANGE', B.two > .05 ? 'warn' : 'text');
      const az = R.beamAt ? R.beamAt(set, t) : 0;
      row('DOME  ' + d3(az) + '   ' + Math.round(60 / K.period) + ' RPM   STAB ' + K.stab + ' DEG');
      const per = K.period, last = (set.plots || []).filter((q     ) => q.t > t - per);
      row('PLOTS A TURN ' + last.length + '   FALSE ' + last.filter((q     ) => q._of == null).length + '   TRACKS ' + (set.tracks || []).filter((q     ) => q.state !== 'new').length);
      const L = root.CinderWingsLift, kW = L && L.elecOf && w.b ? L.elecOf(w.b) / 1000 : null;
      if (kW != null) row('MISSION LOAD ' + kW.toFixed(0) + ' KW ON THE GENERATORS');
      row('BITE  ALL GO', 'live');
    }
    return V;
  }

  /* Each rate's blind ranges. An echo from range R comes back 2R / c after its pulse; the set listens only between its
     pulses, so an echo arriving while the next pulse is going out (its length tau and the receiver's blanking after it) is
     not heard: blind about every multiple of the clear range c / (2 PRF), for (tau + blank) c / 2 of range each time, a
     share (tau + blank) PRF of all range. Three rates whose clear ranges share no multiple within the set's reach leave
     few ranges blind at two of them (the set needs two of three: radar.ts On station). */
  function blindOf(K     )      {
    if (K._blind) return K._blind;
    const rates = (K.prfs || [K.prf]).map((prf        ) => { const Ru = LIGHT / (2 * prf), gate = (K.tau + (K.blank || 0)) * LIGHT / 2; return { prf, Ru, gate, share: gate / Ru }; });
    let two = 0, n = 0;
    for (let r = 0; r < K.range; r += 25) { n++; let b = 0; for (const q of rates) { const m = r % q.Ru; if (m < q.gate) b++; } if (b >= 2) two++; }
    K._blind = { rates, two: n ? two / n : 0 };
    return K._blind;
  }

  /* ---- the radar technician's A-scope ----------------------------------------------------------------------------- */
  /* The echo strength along the beam as it points now (the plots the set has made within the last second's sweep, at
     their range and their signal to noise), on each rate's own trace: an echo inside a rate's blind gate is not on it.
     The noise along each trace is the receiver's (drawn: a Rayleigh envelope, its mean at 0 dB); the threshold is the
     set's own for its false-alarm rate (radar.ts derived T). */
  function ascope(sim     , w     , sel     )      {
    const set = w.set, K = set && set.K, R = root.CinderRadar, t = sim.time;
    const V      = { kind: 'ascope', key: 'tech', title: sel.title, t, echoes: [], rates: [], thr: 13, range: K ? K.range : 450e3 };
    if (!K || !R) { V.off = true; return V; }
    const d = R.derived ? R.derived(K) : null;
    V.thr = d && d.T ? 10 * Math.log10(d.T) : 13;
    V.az = R.beamAt ? R.beamAt(set, t) : 0;
    V.rates = blindOf(K).rates;
    for (const q of set.plots || []) {
      const age = t - q.t; if (age < 0 || age > 1.0 || q.R == null) continue;
      V.echoes.push({ R: q.R, snr: q.snr != null ? q.snr : V.thr + 3, age, fa: q._of == null });
    }
    V.line = 'BEAM ' + d3(V.az) + '   ' + Math.round(K.range / KM) + ' KM   ' + V.rates.map((q     ) => (q.prf / 1000).toFixed(1)).join(' / ') + ' KHZ';
    return V;
  }

  /* ---- the communications operator's radio panel ----------------------------------------------------------------- */
  function radios(sim     , w     , sel     )      {
    const t = sim.time, V      = { kind: 'radios', key: 'comms', title: sel.title, t, rows: [], line: 'RADIOS' };
    const IC = w.ic, live = IC && IC.log ? IC.log.filter((r     ) => r.time <= t && t < r.time + r.seconds) : [];
    const lr = live.length ? live[live.length - 1] : null;
    V.rows.push({ name: 'INTERCOM', freq: 'LOOP 1', on: !!lr, text: lr ? String(lr.fromCall || '').toUpperCase() + ': ' + lr.text : 'QUIET' });
    /* the side's nets, as the battle's own traffic has them: the five busiest over the last five minutes */
    const log = sim.radioTraffic ? sim.radioTraffic(w.team, t - 300) : [], by = new Map             ();
    for (const r of log) { let n = by.get(r.net); if (!n) { n = { net: r.net, calls: 0, last: null, on: false }; by.set(r.net, n); } n.calls++; n.last = r; if (r.time <= t && t < r.time + (r.seconds || 1)) n.on = true; }
    const nets = [...by.values()].sort((a, b) => b.calls - a.calls).slice(0, 5);
    const cm = crewOf(w, 'comms'), mon = cm && cm.nets ? cm.nets : [];
    nets.forEach((n     , i        ) => V.rows.push({ name: (String(n.net).startsWith('AEW CONTROL') ? 'UHF CONTROL' : 'VHF ' + (i + 1)) + (mon.includes(n.net) ? '  MON' : ''), freq: String(n.net).split(':')[0].slice(0, 14), on: n.on, text: n.calls + ' CALLS   LAST ' + String(n.last && n.last.fromCall || '').toUpperCase().slice(0, 12) + ' ' + Math.round(t - n.last.time) + ' S' }));
    if (!nets.length) V.rows.push({ name: 'VHF', freq: 'SIDE NETS', on: false, text: 'NOTHING HEARD' });
    /* guard: an aircraft squawking emergency, as the radar's secondary replies have it */
    const em = w.set && w.set.plots ? w.set.plots.filter((q     ) => q.em && t - q.t < 30) : [];
    V.rows.push({ name: 'UHF GUARD', freq: '243.0', on: em.length > 0, text: em.length ? 'EMERGENCY SQUAWK ' + (em[em.length - 1].code || '7700') : 'QUIET' });
    const tr = trackFile(w), ok = tr.filter((S) => S.iff === 'valid').length, bad = tr.filter((S) => S.iff === 'invalid').length;
    V.rows.push({ name: 'IFF', freq: 'MODE 4', on: false, text: ok + ' VALID   ' + bad + ' INVALID   ' + (tr.length - ok - bad) + ' NO REPLY' });
    return V;
  }

  /* ---- the drawing --------------------------------------------------------------------------------------------------- */
  const TONE                         = { text: '#9fe0b8', head: '#ffffff', dim: '#5f8f74', warn: '#ffcf6a', live: '#e9fff0' };
  function colourOf(tone        )         {
    const SC = root.CinderAEWScope;
    return TONE[tone] || (SC && SC.IDC && SC.IDC[tone]) || TONE.text;
  }
  function frame(x                          , W        , H        , V     )         {
    const k = W / 512;
    x.fillStyle = '#060f0b'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#0f2a1e'; x.fillRect(0, 0, W, 24 * k);
    x.font = 'bold ' + Math.round(13 * k) + 'px ui-monospace, Consolas, monospace'; x.textBaseline = 'top';
    x.fillStyle = '#e8fff1'; x.fillText(V.title, 8 * k, 6 * k);
    x.font = Math.round(11 * k) + 'px ui-monospace, Consolas, monospace'; x.fillStyle = '#8fd1a8';
    const line = V.line || ''; x.fillText(line, W - 8 * k - x.measureText(line).width, 7 * k);
    return k;
  }
  function paintTable(x                          , W        , H        , V     )       {
    const k = frame(x, W, H, V);
    let y = 32 * k;
    if (V.lamps) {
      /* the loop's lamps: a station speaking lit, one waiting amber */
      const cols = 4, cw = (W - 16 * k) / cols;
      V.lamps.forEach((L     , i        ) => {
        const cx = 8 * k + (i % cols) * cw, cy = y + Math.floor(i / cols) * 20 * k;
        x.fillStyle = L.on ? '#58ff94' : L.waits ? '#ffb54a' : '#1d3a2b'; x.beginPath(); x.arc(cx + 6 * k, cy + 7 * k, 4.5 * k, 0, TAU); x.fill();
        x.fillStyle = L.on ? '#e9fff0' : '#7fb595'; x.font = Math.round(11 * k) + 'px ui-monospace, Consolas, monospace'; x.fillText(L.call.slice(0, 12), cx + 14 * k, cy + 1 * k);
      });
      y += Math.ceil(V.lamps.length / cols) * 20 * k + 6 * k;
    }
    const rh = (V.rows.length > 15 ? 14.5 : 17) * k;
    x.font = Math.round((V.rows.length > 15 ? 11 : 12.5) * k) + 'px ui-monospace, Consolas, monospace';
    for (const [text, tone] of V.rows) { if (y > H - rh) break; x.fillStyle = colourOf(tone); x.fillText(text, 8 * k, y); y += rh; }
  }
  function paintRadios(x                          , W        , H        , V     )       {
    const k = frame(x, W, H, V);
    let y = 34 * k;
    const rh = Math.min(44 * k, (H - 40 * k) / Math.max(1, V.rows.length));
    for (const r of V.rows) {
      x.fillStyle = '#0c1d15'; x.fillRect(6 * k, y, W - 12 * k, rh - 5 * k);
      x.fillStyle = r.on ? '#58ff94' : '#1d3a2b'; x.beginPath(); x.arc(20 * k, y + rh / 2 - 3 * k, 6 * k, 0, TAU); x.fill();
      x.font = 'bold ' + Math.round(12.5 * k) + 'px ui-monospace, Consolas, monospace'; x.fillStyle = '#e8fff1'; x.fillText(r.name, 34 * k, y + 4 * k);
      x.font = Math.round(11.5 * k) + 'px ui-monospace, Consolas, monospace'; x.fillStyle = '#8fd1a8'; x.fillText(r.freq, 150 * k, y + 4 * k);
      x.fillStyle = r.on ? '#e9fff0' : '#6f9f84'; x.fillText(String(r.text).slice(0, 60), 34 * k, y + 20 * k);
      y += rh;
    }
  }
  function paintAscope(x                          , W        , H        , V     )       {
    const k = frame(x, W, H, V);
    if (V.off) { x.fillStyle = '#ffcf6a'; x.fillText('RADAR OFF', 10 * k, 40 * k); return; }
    const n = V.rates.length || 1, top = 32 * k, band = (H - top - 18 * k) / n, L = 34 * k, R = W - 8 * k, span = R - L;
    const dbMax = 40, xr = (r        ) => L + (r / V.range) * span;
    x.font = Math.round(10 * k) + 'px ui-monospace, Consolas, monospace';
    V.rates.forEach((q     , i        ) => {
      const y0 = top + i * band, base = y0 + band - 6 * k, hgt = band - 14 * k, yd = (db        ) => base - Math.max(0, Math.min(dbMax, db)) / dbMax * hgt;
      x.strokeStyle = 'rgba(120,200,150,.15)'; x.strokeRect(L, y0 + 2 * k, span, band - 6 * k);
      x.fillStyle = '#8fd1a8'; x.fillText((q.prf / 1000).toFixed(1), 4 * k, y0 + 4 * k); x.fillText('KHZ', 4 * k, y0 + 16 * k);
      /* the blind gates: shaded where the receiver is shut */
      x.fillStyle = 'rgba(255,120,90,.16)';
      for (let r = 0; r < V.range; r += q.Ru) x.fillRect(xr(r), y0 + 2 * k, Math.max(1, (q.gate / V.range) * span), band - 6 * k);
      /* the threshold */
      x.strokeStyle = 'rgba(255,207,106,.7)'; x.setLineDash([4 * k, 3 * k]); x.beginPath(); x.moveTo(L, yd(V.thr)); x.lineTo(R, yd(V.thr)); x.stroke(); x.setLineDash([]);
      /* the trace: the receiver's noise (a Rayleigh envelope about 0 dB, new each time the beam moves a beam's width), down to
         nothing in a gate, and each echo in the beam on it */
      x.strokeStyle = '#7dffb0'; x.lineWidth = 1; x.beginPath();
      const seed = Math.floor(V.t * 45) * 7919 + i * 104729, N = Math.floor(span / Math.max(1, k));
      for (let j = 0; j <= N; j++) {
        const r = (j / N) * V.range, m = r % q.Ru, shut = m < q.gate;
        let h = (Math.imul(seed + j * 2654435761, 1597334677) >>> 0) / 4294967296;
        let db = shut ? -10 : 10 * Math.log10(Math.max(1e-3, -Math.log(Math.max(1e-6, h))));
        for (const e of V.echoes) { if (Math.abs(e.R - r) < V.range / N * 1.5 && !shut) db = Math.max(db, e.snr * Math.max(.25, 1 - e.age)); }
        const yy = yd(db + 3); if (j) x.lineTo(L + (j / N) * span, yy); else x.moveTo(L, yy);
      }
      x.stroke();
    });
    x.fillStyle = '#8fd1a8';
    for (let r = 0; r <= V.range; r += 50e3) x.fillText(String(r / KM), xr(r) - 6 * k, H - 14 * k);
  }
  function paintSD(x                          , W        , H        , V     , sim     , w     )       {
    const k = frame(x, W, H, V), SC = root.CinderAEWScope, A = root.CinderAEW;
    const top = 26 * k, ch = H - top, cyp = top + ch / 2, s = (ch / 2 - 4 * k) / V.half;
    const X = (wx        ) => W / 2 + (wx - V.cx) * s, Y = (wy        ) => cyp + (wy - V.cy) * s;
    x.save(); x.beginPath(); x.rect(0, top, W, ch); x.clip();
    /* the rings about what the picture is reckoned from (the aircraft, the bullseye or his friendly) */
    const half = V.half, step = half > 300e3 ? 100e3 : half > 150e3 ? 50e3 : half > 60e3 ? 25e3 : half > 30e3 ? 10e3 : 5e3;
    x.strokeStyle = 'rgba(120,200,150,.18)'; x.fillStyle = 'rgba(140,210,165,.5)'; x.lineWidth = 1;
    x.font = Math.round(10 * k) + 'px ui-monospace, Consolas, monospace'; x.textBaseline = 'top';
    for (let r = step; r <= half * 2.2; r += step) { x.beginPath(); x.arc(X(V.ring[0]), Y(V.ring[1]), r * s, 0, TAU); x.stroke(); x.fillText(String(r / KM), X(V.ring[0]) + r * s * .707 + 2, Y(V.ring[1]) - r * s * .707); }
    /* his sector, bright; or the three sectors with their men */
    const ox = X(w.p.x), oy = Y(w.p.y), far = half * 3 * s;
    if (V.sector) {
      x.fillStyle = 'rgba(120,255,170,.07)'; x.beginPath(); x.moveTo(ox, oy); x.arc(ox, oy, far, V.sector[0] - PI / 2, V.sector[1] - PI / 2); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(120,255,170,.45)'; for (const a of V.sector) { x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + Math.sin(a) * far, oy - Math.cos(a) * far); x.stroke(); }
    }
    for (const sc of V.sectors) {
      x.strokeStyle = 'rgba(120,255,170,.35)'; for (const a of [sc.a, sc.b]) { x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + Math.sin(a) * far, oy - Math.cos(a) * far); x.stroke(); }
      const m = (sc.a + sc.b) / 2; x.fillStyle = 'rgba(160,240,190,.75)'; x.fillText(sc.name, ox + Math.sin(m) * half * .55 * s - 14 * k, oy - Math.cos(m) * half * .55 * s);
    }
    /* the racetrack, the battle's ground, the line through its middle the rules judge sides by, the bullseye */
    if (V.racetrack && A && w.T) { x.strokeStyle = 'rgba(160,190,230,.6)'; x.beginPath(); for (let i = 0; i <= 96; i++) { const q = A.pathAt(w.T, w.T.len * i / 96); i ? x.lineTo(X(q.x), Y(q.y)) : x.moveTo(X(q.x), Y(q.y)); } x.stroke(); }
    const mw = sim.map ? sim.map.w : 0, mh = sim.map ? sim.map.h : 0, [mx, my] = midOf(sim);
    if (V.box) { const bw = Math.max(5 * k, mw * s), bh = Math.max(5 * k, mh * s); x.strokeStyle = 'rgba(240,240,230,.85)'; x.strokeRect(X(mx) - bw / 2, Y(my) - bh / 2, bw, bh); }
    const C = crewM();
    if (V.line2 && C && C.frontOf) {
      const f = C.frontOf(sim, w), a = f + PI / 2, L2 = half * 2.5;
      x.strokeStyle = 'rgba(255,170,120,.45)'; x.setLineDash([8 * k, 6 * k]); x.beginPath(); x.moveTo(X(mx - Math.sin(a) * L2), Y(my + Math.cos(a) * L2)); x.lineTo(X(mx + Math.sin(a) * L2), Y(my - Math.cos(a) * L2)); x.stroke(); x.setLineDash([]);
    }
    if (V.bull) { x.strokeStyle = 'rgba(230,230,240,.7)'; const bx = X(V.bull[0]), by = Y(V.bull[1]); for (const r of [5, 10]) { x.beginPath(); x.arc(bx, by, r * k, 0, TAU); x.stroke(); } x.beginPath(); x.moveTo(bx - 14 * k, by); x.lineTo(bx + 14 * k, by); x.moveTo(bx, by - 14 * k); x.lineTo(bx, by + 14 * k); x.stroke(); }
    /* the plots: the radar's own, fading over three turns; a false alarm is as bright as any (the set cannot tell) */
    for (const q of V.plots) { x.fillStyle = 'rgba(125,255,176,' + (.2 + .7 * q[2]).toFixed(2) + ')'; x.fillRect(X(q[0]) - 1.2 * k, Y(q[1]) - 1.2 * k, 2.4 * k, 2.4 * k); }
    /* the pairs */
    for (const P of V.pairs) { x.strokeStyle = 'rgba(255,140,110,.7)'; x.setLineDash([4 * k, 4 * k]); x.beginPath(); x.moveTo(X(P.a.x), Y(P.a.y)); x.lineTo(X(P.b.x), Y(P.b.y)); x.stroke(); x.setLineDash([]); x.fillStyle = '#ffb09a'; x.fillText(P.km + ' KM', (X(P.a.x) + X(P.b.x)) / 2 + 3 * k, (Y(P.a.y) + Y(P.b.y)) / 2); }
    /* the tracks */
    for (const T of V.tracks) {
      const S = T.S, tx = X(S.x), ty = Y(S.y);
      if (tx < -20 || ty < top - 20 || tx > W + 20 || ty > H + 20) continue;
      x.globalAlpha = T.faint ? .28 : 1;
      if (SC && SC.symbol) SC.symbol(x, tx, ty, T.id, (T.big ? 7 : 4.5) * k);
      const c = (SC && SC.IDC && SC.IDC[T.id || 'pending']) || '#e8ece9';
      x.strokeStyle = c; x.beginPath(); x.moveTo(tx, ty); x.lineTo(X(S.x + S.vx * 60), Y(S.y + S.vy * 60)); x.stroke();
      if (T.label) { x.fillStyle = c; x.fillText(T.label, tx + 7 * k, ty + 3 * k); }
      if (T.box) { x.strokeStyle = '#ffffff'; x.setLineDash([2 * k, 2 * k]); x.strokeRect(tx - 9 * k, ty - 9 * k, 18 * k, 18 * k); x.setLineDash([]); }
      if (T.ring) { x.strokeStyle = '#ffffff'; x.beginPath(); x.arc(tx, ty, 11 * k, 0, TAU); x.stroke(); }
      x.globalAlpha = 1;
    }
    /* his cursor */
    if (V.cursor) { const cx = X(V.cursor[0]), cy = Y(V.cursor[1]); x.strokeStyle = '#f2fff6'; x.beginPath(); x.moveTo(cx - 16 * k, cy); x.lineTo(cx - 6 * k, cy); x.moveTo(cx + 6 * k, cy); x.lineTo(cx + 16 * k, cy); x.moveTo(cx, cy - 16 * k); x.lineTo(cx, cy - 6 * k); x.moveTo(cx, cy + 6 * k); x.lineTo(cx, cy + 16 * k); x.stroke(); }
    if (V.roll && V.cursor) {
      const ax = X(V.roll.from[0]), ay = Y(V.roll.from[1]), bx = X(V.cursor[0]), by = Y(V.cursor[1]);
      x.strokeStyle = '#ffd34d'; x.lineWidth = 2 * k; x.setLineDash([6 * k, 4 * k]); x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.setLineDash([]); x.lineWidth = 1;
      x.fillStyle = '#ffd34d'; x.font = 'bold ' + Math.round(12 * k) + 'px ui-monospace, Consolas, monospace';
      x.fillText('ROLL ' + Math.round(V.roll.D * 1000) + ' MM ON THE GLASS: ' + V.roll.T.toFixed(2) + ' S', 8 * k, H - 18 * k);
    }
    /* the aircraft itself */
    x.fillStyle = '#9fc6ff'; x.beginPath(); x.arc(ox, oy, 3.5 * k, 0, TAU); x.fill();
    x.restore();
  }
  /* The screen `kind` of station st, on the 2D context x (W x H), as the battle is now. The cabin's caller passes its
     aircraft as w (or it is found by the crew's picture X). */
  function paint(x                          , W        , H        , sim     , st     , kind        , X      , w      )       {
    const wr = w || (sim.aew || []).find((q     ) => X && q.id === X.id) || (sim.aew || [])[0];
    const V = wr && st ? view(sim, wr, st.key, kind) : null;
    if (!V) { x.fillStyle = '#060f0b'; x.fillRect(0, 0, W, H); return; }
    if (V.kind === 'sd') paintSD(x, W, H, V, sim, wr);
    else if (V.kind === 'ascope') paintAscope(x, W, H, V);
    else if (V.kind === 'radios') paintRadios(x, W, H, V);
    else paintTable(x, W, H, V);
  }

  root.CinderAEWConsoles = { SEL, view, paint, blindOf, aspectOf, closureOf };
})(typeof window !== 'undefined' ? window : globalThis);
