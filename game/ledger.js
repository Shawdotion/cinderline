/* GENERATED from src/ledger.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* ledger.ts (The atlas, piece 4): every battle kept as canon, and every man in it by name with his fate.

   "Though it is a skirmish, it can be seen as ... random and likely insignificant, but also canon to keep to the sense
   that every battle, every man, matters" (the brief, 2026-11-06). So each battle that is fought is written down: where and
   when (its atlas record), who (each side's army and formation), what happened (the result and why, how long), and every
   man by his name as his people give it, his rank, his section, where he is from, and what became of him:

     killed            dead within a minute of going down
     died of wounds    down first, dead later (the field record keeps both moments: field-record.js)
     wounded           hit and living; badly, if he was down; where the worst wound was, and whose round it was
     taken             in the other side's hands (prisoners.js), wounded or not
     unhurt
   An exercise's men are put out by the umpires, not killed (the exercise rules: colours.js).

   A battle that is fought again (RESTART) is the same battle on the same day: its entry is replaced by the fighting that
   was finished last, and says how many times it was fought. Kept in this browser's storage (one list, a few kilobytes a
   battle) and exportable as a file; nothing here is read by a battle.

     CinderLedger.list()              the battles, as kept
     CinderLedger.record(sim, why)    write a battle down now (the page does it when a battle ends or is left)
     CinderLedger.renderInto(el)      the ledger's page, for the atlas panel */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const Sim = root.CinderSim; if (!Sim) return;
  const S = Sim.Simulation;
  const LM = S.ledgerModel || (S.ledgerModel = { on: true, minSeconds: 20 });
  { const L = S.livingSwitches || (S.livingSwitches = []); if (!L.includes('ledgerModel')) L.push('ledgerModel'); }
  const KEY = 'cinderline.ledger.v1', FULL = 400;

  /* ---- keeping ---------------------------------------------------------------------------------------------------- */
  let book                                       = null;
  function load()                                {
    if (book) return book;
    try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); book = r && Array.isArray(r.battles) ? r : { v: 1, battles: [] }; } catch (e) { book = { v: 1, battles: [] }; }
    return book ;
  }
  function save()       {
    const b = load();
    /* the oldest battles keep their page but give up their roll when the book grows past FULL with rolls */
    let withRolls = 0; for (let i = b.battles.length - 1; i >= 0; i--) { if (b.battles[i].men) { withRolls++; if (withRolls > FULL) { b.battles[i].menDropped = b.battles[i].men.length; b.battles[i].men = null; } } }
    try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { /* full or private: the book stands in memory for this session */ }
  }

  /* ---- a man's fate ----------------------------------------------------------------------------------------------- */
  const REGION                         = { head: 'head', neck: 'neck', chest: 'chest', abdomen: 'belly', pelvis: 'pelvis', thorax: 'chest', arm: 'arm', leg: 'leg', hand: 'hand', foot: 'foot' };
  function fateOf(sim     , u     , exercise         )                                   {
    const ws = u.wounds || [], worst = ws.slice().sort((a     , b     ) => (b.severity || 0) - (a.severity || 0))[0];
    const where = worst ? (REGION[String(worst.region || '').replace(/[^a-z]/gi, '').toLowerCase()] || String(worst.region || 'body')) : '';
    const by = worst && worst.byName ? ' (' + worst.byName + (worst.range != null ? ', ' + worst.range + ' m' : '') + ')' : '';
    if (exercise) {
      if (u.dead || u.incapacitated) return { fate: 'out', detail: 'put out by the umpires' };
      return ws.length ? { fate: 'hit', detail: 'hit, fought on' } : { fate: 'unhurt', detail: '' };
    }
    if (u.dead) {
      const bled = u.downAt != null && u.diedAt != null && u.diedAt - u.downAt >= 60;
      return bled ? { fate: 'died of wounds', detail: (where ? where + ', ' : '') + Math.round((u.diedAt - u.downAt) / 60) + ' min after he went down' + by }
        : { fate: 'killed', detail: (where ? where : '') + by };
    }
    const taken = !!u.pw && u.custody != null && u.custody !== u.team;
    if (taken) return { fate: ws.length ? 'wounded and taken' : 'taken', detail: (where ? where + ', ' : '') + (u.pw.how || 'taken') };
    if (ws.length) return { fate: u.incapacitated ? 'badly wounded' : 'wounded', detail: where + by };
    if (u.lifted) return { fate: 'unhurt', detail: 'lifted out' };
    return { fate: 'unhurt', detail: '' };
  }

  /* ---- writing a battle down -------------------------------------------------------------------------------------- */
  function sideName(sim     , team        )         { try { return sim.sideName ? sim.sideName(team) : team ? 'Red' : 'Blue'; } catch (e) { return team ? 'Red' : 'Blue'; } }
  function record(sim     , why        )      {
    if (!sim || LM.on === false || !sim.units) return null;
    const A = sim.atlasOf ? sim.atlasOf() : sim.atlas; if (!A) return null;
    if ((sim.time || 0) < (LM.minSeconds || 20) && !sim.result) return null;
    const ex = !!A.exercise;
    const men        = [];
    for (const u of sim.units) {
      if (u.vehicle || u.zombie || u.editorRemoved || u.team == null || u.isOperator) continue;
      const p = sim.ensurePerson ? sim.ensurePerson(u) : null;
      const f = fateOf(sim, u, ex);
      const sec = u.squad != null && sim.sectionLabel ? sim.sectionLabel(typeof u.squad === 'string' ? u.squad : (sim.squads && sim.squads[u.squad] && sim.squads[u.squad].key) || String(u.squad)) : '';
      const from = p ? (p.hometown || p.coast || p.house || p.origin || '') : '';
      men.push([u.civilian ? 2 : u.team, p ? p.name : 'unnamed', sim.rankTitle ? sim.rankTitle(u) || '' : '', u.weapon || '', sec, typeof from === 'string' ? from : '', f.fate, f.detail,
        p && p.deeds && p.deeds.length ? p.deeds.slice(0, 3).map((d     ) => d.what) : null]);
    }
    const count = (team        , fates          ) => men.filter(m => m[0] === team && fates.includes(m[6])).length;
    const sides = [0, 1].map(t => {
      let form      = null; try { form = sim.formationOf ? sim.formationOf(t) : null; } catch (e) { form = null; }
      return { team: t, army: sim.factionKey ? sim.factionKey(t) : null, name: sideName(sim, t), formation: form,
        men: men.filter(m => m[0] === t).length, killed: count(t, ['killed', 'died of wounds']), wounded: count(t, ['wounded', 'badly wounded', 'wounded and taken']),
        taken: count(t, ['taken', 'wounded and taken']), out: count(t, ['out']) };
    });
    const st = S.settings || {};
    const id = 'b' + ((sim.operationSeed || sim.seed || 0) >>> 0) + '-' + (A.when ? A.when.t : 0);
    const entry = {
      id, v: 1, kept: Date.now(), seed: (sim.operationSeed || sim.seed || 0) >>> 0,
      kind: { mode: st.mode || null, scenario: st.scenario || null, layout: st.compactLayout || null, draw: st.draw ? st.draw.title : null, style: sim.mapStyle || null },
      atlas: { where: A.where, when: A.when, light: { sunElev: A.light.sunElev, moon: A.light.moon }, season: A.season, weather: A.weather, theatre: A.theatre || null, era: A.era || null,
        source: A.source, exercise: ex, outside: !!A.outside },
      sides, result: sim.result ? { res: sim.result.res || sim.result, why: sim.result.why || sim.result.reason || null } : { res: why === 'left' ? 'BROKEN OFF' : 'UNDECIDED', why: null },
      seconds: Math.round(sim.time || 0), why, men
    };
    const b = load(), at = b.battles.findIndex(x => x.id === id);
    if (at >= 0) { (entry       ).fought = (b.battles[at].fought || 1) + 1; b.battles[at] = entry; } else b.battles.push(entry);
    save();
    return entry;
  }

  /* the page writes a battle down when it ends, and when it is left for another */
  let watched      = null, written = new WeakSet();
  function watch()       {
    const s = root.sim;
    if (watched && watched !== s && !written.has(watched)) { if (record(watched, 'left')) written.add(watched); }
    if (s && s.result && !written.has(s)) { if (record(s, 'ended')) written.add(s); }
    watched = s;
  }
  setInterval(watch, 2000);
  root.addEventListener('beforeunload', () => { const s = root.sim; if (s && !written.has(s)) record(s, 'left'); });

  /* ---- reading it ------------------------------------------------------------------------------------------------- */
  const FATE_COL                         = { killed: '#8e2a22', 'died of wounds': '#a8432f', 'badly wounded': '#b5702a', wounded: '#b98a2b', 'wounded and taken': '#6a5aa0', taken: '#4d6fa3', unhurt: 'var(--ui-ink-3,#71858d)', out: '#7a7a7a', hit: '#9b8a5a' };
  function el(t        , cls         , txt         )      { const n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  const css = `
.lg-wrap{display:flex;height:100%;min-height:0;font:12px/1.45 var(--ui-font,system-ui);color:var(--ui-ink,#24343b)}
.lg-list{width:min(390px,40%);overflow:auto;border-right:1px solid var(--ui-line,#c3cfc8)}
.lg-row{padding:7px 10px;border-bottom:1px solid var(--ui-line-soft,#e1e8e4);cursor:pointer}
.lg-row:hover,.lg-row.on{background:var(--ui-accent-soft,#e3ecdf)}
.lg-row b{font:600 11px/1.3 var(--ui-mono,monospace);letter-spacing:.03em}
.lg-row i{display:block;font-style:normal;color:var(--ui-ink-3,#71858d);font-size:11px}
.lg-page{flex:1;overflow:auto;padding:12px 16px}
.lg-page h3{margin:0 0 2px;font:600 15px/1.3 Georgia,serif}
.lg-page .lg-sub{color:var(--ui-ink-3,#71858d);margin-bottom:10px}
.lg-sides{display:flex;gap:18px;flex-wrap:wrap;margin:8px 0 12px}
.lg-side{flex:1;min-width:220px}
.lg-side h4{margin:0 0 4px;font:600 12px/1.3 var(--ui-mono,monospace);letter-spacing:.06em}
.lg-man{display:flex;gap:6px;padding:1px 0;font-size:11.5px}
.lg-man span:first-child{flex:1}
.lg-sec{margin-top:6px;font:600 10px/1.4 var(--ui-mono,monospace);color:var(--ui-ink-3,#71858d);letter-spacing:.08em}
.lg-empty{padding:30px;color:var(--ui-ink-3,#71858d)}
.lg-tools{display:flex;gap:6px;margin-top:12px}`;
  let cssDone = false, chosen                = null;
  function renderInto(host             , opts                                 )       {
    if (!cssDone) { const st = el('style'); st.textContent = css; document.head.append(st); cssDone = true; }
    watch();
    host.innerHTML = '';
    const b = load(), list = b.battles.slice().sort((a, c) => (a.atlas.when ? a.atlas.when.t : 0) - (c.atlas.when ? c.atlas.when.t : 0));
    const wrap = el('div', 'lg-wrap'), left = el('div', 'lg-list'), page = el('div', 'lg-page');
    wrap.append(left, page); host.append(wrap);
    if (!list.length) { left.append(el('div', 'lg-empty', 'No battle has been written down yet. Fight one: when it ends, or when you leave it for another, it is kept here.')); return; }
    if (!chosen || !list.some(e => e.id === chosen)) chosen = list[list.length - 1].id;
    for (const e of list) {
      const row = el('div', 'lg-row' + (e.id === chosen ? ' on' : ''));
      row.append(el('b', undefined, e.atlas.when ? e.atlas.when.label : '—'),
        el('i', undefined, (e.atlas.where.place || e.atlas.where.land) + ' · ' + e.sides.map((s     ) => s.name).join(' against ') + ' · ' + e.result.res));
      row.onclick = () => { chosen = e.id; renderInto(host, opts); };
      left.append(row);
    }
    const e = list.find(x => x.id === chosen) ;
    const W = e.atlas.where, D = e.atlas.when;
    page.append(el('h3', undefined, (W.place || W.land) + (W.riverKm != null ? ', Vir km ' + W.riverKm + ', ' + W.bank + ' bank' : '')));
    page.append(el('div', 'lg-sub', D.label + (e.atlas.theatre ? ' · ' + e.atlas.theatre.name : '') + (e.atlas.exercise ? ' · an exercise' : '') + (e.atlas.outside ? ' · outside the war\'s history' : '') + (e.fought > 1 ? ' · fought ' + e.fought + ' times; this is the last' : '')));
    if (D.counts) page.append(el('div', 'lg-sub', Object.entries(D.counts).filter(([k]) => k !== 'war').map(([k, v]) => v).join(' · ')));
    page.append(el('div', 'lg-sub', e.atlas.weather.kind.toLowerCase() + ', ' + e.atlas.weather.tempC + ' C, wind ' + e.atlas.weather.windMs + ' m/s' + (e.atlas.season.snowCm ? ', snow ' + e.atlas.season.snowCm + ' cm' : '') +
      ' · the sun ' + e.atlas.light.sunElev + '° · ' + Math.round(e.seconds / 60) + ' min of fighting · ' + e.result.res + (e.result.why ? ': ' + e.result.why : '')));
    const sides = el('div', 'lg-sides');
    for (const s of e.sides) {
      const box = el('div', 'lg-side'), f = s.formation;
      box.append(el('h4', undefined, s.name.toUpperCase()));
      if (f) box.append(el('div', 'lg-sub', [f.company, f.battalion].filter(Boolean).join(', ')));
      box.append(el('div', 'lg-sub', s.men + ' men · ' + (e.atlas.exercise ? s.out + ' put out' : s.killed + ' dead, ' + s.wounded + ' wounded, ' + s.taken + ' taken')));
      const mine = (e.men || []).filter((m     ) => m[0] === s.team);
      let lastSec                = null;
      for (const m of mine) {
        if (m[4] !== lastSec) { lastSec = m[4]; if (m[4]) box.append(el('div', 'lg-sec', String(m[4]).toUpperCase())); }
        const row = el('div', 'lg-man'), who = el('span', undefined, (m[2] ? m[2] + ' ' : '') + m[1] + (m[5] ? ', ' + m[5] : '')), fate = el('span', undefined, m[6] + (m[7] ? ' · ' + m[7] : ''));
        fate.style.color = FATE_COL[m[6]] || ''; row.append(who, fate); box.append(row);
        if (m[8]) for (const d of m[8]) box.append(el('div', 'lg-sub', '  ' + d));
      }
      if (!e.men) box.append(el('div', 'lg-sub', 'The roll of this battle was given up to keep the book small (' + (e.menDropped || 0) + ' men).'));
      sides.append(box);
    }
    page.append(sides);
    const civ = (e.men || []).filter((m     ) => m[0] === 2);
    if (civ.length) { page.append(el('h4', undefined, 'THE TOWN\'S PEOPLE')); for (const m of civ) { const row = el('div', 'lg-man'); row.append(el('span', undefined, m[1]), el('span', undefined, m[6])); page.append(row); } }
    const tools = el('div', 'lg-tools'), onMap = el('button', '', 'ON THE MAP'), exp = el('button', '', 'EXPORT THE BOOK');
    onMap.onclick = () => opts && opts.onPlace && opts.onPlace(e);
    exp.onclick = () => { const blob = new Blob([JSON.stringify(load(), null, 1)], { type: 'application/json' }), a = el('a')                     ; a.href = URL.createObjectURL(blob); a.download = 'cinderline-ledger.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    tools.append(onMap, exp); page.append(tools);
  }

  root.CinderLedger = { list: () => load().battles.slice(), record, renderInto, watch, model: LM };
})(typeof globalThis !== 'undefined' ? globalThis : this);
