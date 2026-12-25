/* GENERATED from src/spawn-line-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The line 7.31, on the screen: a sentence typed at the foot of the battle, what was read as chips, and where they will
   stand drawn on the map before they are made (spawn-line.ts reads, plans and makes; this only shows and asks).

     THE BAR      opens with the field tools (the ` key, or the SANDBOX button), at the foot of the screen, and takes the
                  keyboard. Enter puts what is written on the field; Up and Down go back through the lines put before
                  (kept in this browser); Escape leaves the bar; ` closes it with the field tools.
     THE CHIPS    what was read, part by part: how many, what, how good, whose kit, side, against, from, at, doing, to;
                  and (7.373) how they arrive (on the ground, by one of three ways out of an aircraft, or let go by
                  hand), from what height and under which canopy.
                  A click on one opens what that part could be; a pick writes the sentence again (LINE.say), so the line
                  and the chips are one thing. A word that was not read is an amber chip; a click takes it out. A part
                  the battle cannot make yet is amber too, and the line under the chips says why.
     THE WORDS    (7.33) "describe" lists the field as lines (a click puts one in the bar), "copy" puts them on the
                  clipboard, and many lines pasted at once run in turn; "timers" lists the lines waiting ("at 2:00 ...",
                  "when ... then ..."), each with its cancel. The core of each is sim.spawnLineCommand (spawn-line.ts),
                  so a test or a script says the same words headless; only the clipboard is the page's.
     THE GHOST    every body the line would make, drawn where the battle's own plan puts it (sim.spawnLinePlan, the same
                  points the maker uses), the way they are going as an arrow, and "here" as a ring: the last point
                  clicked on the map while the bar is open.

   Plainly the sandbox's: the bar has the field tools' dashed amber edge, and what it makes is kept in the battle's
   admin log as theirs is. */
(function (root     ) {
  'use strict';
  if (typeof document === 'undefined') return;
  const L = root.CinderSpawnLine;
  if (!L) return;
  const KEY = 'cinderline.lines', DEV = 'cinderline.lineDev';
  /* The developer switch is kept in this browser: "dev on" and "dev off" in the line. */
  try { L.dev.on = localStorage.getItem(DEV) === 'on'; } catch (e) { L.dev.on = false; }

  const css = document.createElement('style');
  css.textContent =
    '#spawnLine{position:absolute;left:50%;transform:translateX(-50%);bottom:64px;width:min(760px,calc(100vw - 24px));z-index:33;background:#fbf6ecf5;border:2px dashed #b9852f;border-radius:5px;padding:7px 9px 6px;color:#4a3a1c;font:11px/1.45 Arial}' +
    '#spawnLine.hidden,#slGhost.hidden,#slPick.hidden{display:none}' +
    '#spawnLine .sl-row{display:flex;gap:6px;align-items:center}#spawnLine .sl-tick{font:700 13px var(--ui-mono,monospace);color:#b9852f}' +
    '#slInput{flex:1;min-width:0;font:13px var(--ui-mono,monospace);padding:5px 7px;border:1px solid #c9a565;border-radius:3px;background:#fff;color:#2a2010}' +
    '#slGo{padding:5px 10px;font:600 11px Arial;letter-spacing:.06em;border:1px solid #8a5a12;border-radius:3px;background:#b9852f;color:#fff;cursor:pointer}' +
    '#slChips{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;min-height:20px}' +
    '#spawnLine .sl-chip{display:inline-flex;gap:5px;align-items:baseline;padding:2px 7px;border:1px solid #c9a565;border-radius:3px;background:#fff;color:#4a3a1c;cursor:pointer;font:11px Arial}' +
    '#spawnLine .sl-chip span{color:#9a7a44;font-size:10px}#spawnLine .sl-chip b{font-weight:600}' +
    '#spawnLine .sl-chip.warn{background:#f6dfae;border-color:#b9852f;color:#6a4508}#spawnLine .sl-chip.on{outline:2px solid #8a5a12}' +
    '#spawnLine .sl-chip.ex{border-style:dashed;color:#7a5b26}#spawnLine .sl-chip.bed{background:#efe3f6;border-color:#8a5aa8;color:#4a2a63}' +
    '#slDev{font:600 9px var(--ui-mono,monospace);letter-spacing:.08em;color:#fff;background:#8a5aa8;border-radius:3px;padding:2px 5px}#slDev.off{display:none}' +
    '#slPick{margin-top:6px;padding:6px;border-top:1px dashed #c9a565;display:flex;flex-wrap:wrap;gap:4px;align-items:center;max-height:38vh;overflow-y:auto}' +
    '#slPick .sl-h{width:100%;font:600 9px var(--ui-mono,monospace);letter-spacing:.08em;color:#9a7a44}' +
    '#slPick button{padding:3px 7px;font-size:11px;border:1px solid #c9a565;border-radius:3px;background:#fff;color:#4a3a1c;cursor:pointer}' +
    '#slPick button.now{background:#b9852f;color:#fff;border-color:#8a5a12}#slPick button.no{opacity:.5}' +
    '#slPick input{width:60px;font:11px var(--ui-mono,monospace)}' +
    '#slSaid{display:block;margin-top:4px;min-height:15px;font-weight:600}#slSaid.no{color:#9a4a0a}' +
    '#slGhost{position:absolute;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:31}' +
    '@media (max-width:700px){#spawnLine{bottom:8px}}';
  document.head.append(css);

  const bar = document.createElement('aside');
  bar.id = 'spawnLine'; bar.className = 'hidden';
  bar.innerHTML = '<div class="sl-row"><span class="sl-tick" title="The line: say what to put on the field">`</span>' +
    '<input id="slInput" spellcheck="false" autocomplete="off" placeholder="100 walkers from the north edge going to here">' +
    '<span id="slDev" title="Developer switch on: setters, scenes and code are allowed, and the battle is marked a test bed (dev off)">DEV</span>' +
    '<button type="button" id="slGo" title="Put it on the field (Enter)">PUT</button></div>' +
    '<div id="slChips"></div><div id="slPick" class="hidden"></div><small id="slSaid"></small>';
  document.body.append(bar);
  const SVGNS = 'http://www.w3.org/2000/svg';
  const ghost = document.createElementNS(SVGNS, 'svg')       ;
  ghost.id = 'slGhost'; ghost.setAttribute('class', 'hidden');
  document.body.append(ghost);
  const input = bar.querySelector('#slInput')                    , chipsEl = bar.querySelector('#slChips')               ;
  const pickEl = bar.querySelector('#slPick')               , saidEl = bar.querySelector('#slSaid')               ;

  const EXAMPLES = ['100 walkers from the north edge going to here', '8 elite soldiers sneaking to the enemy', '8 soldiers of random outfit for B going to here',
    '3 police cars here', '2 tanks for B from the east edge attacking here', '30 veteran soldiers holding here', '40 runners at the centre',
    /* (At a word 7.373) by air, loose things and the wind */
    '16 paratroopers dropping here then attacking the enemy', '6 free fallers here', '8 paratroopers by hand from 300 m here', '1 gun truck dropping here', '3 supply drops here', '5 crates here', 'wind 8 from the west', 'fire mortars on here'];
  let here      = null, plan      = null, last      = null, picking                = null, hist           = [], at = -1, planAt = 0;
  try { const h = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(h)) hist = h.filter(x => typeof x === 'string').slice(-30); } catch (e) { hist = []; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(hist.slice(-30))); } catch (e) { /* a private window keeps none */ } };
  const sim = () => root.sim;
  const ctx = () => ({ here, places: sim() && sim().spawnLinePlaces ? sim().spawnLinePlaces() : [] });
  const esc = (s     ) => String(s ?? '').replace(/[&<>"']/g, (c        ) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }       )[c]);

  /* ---- what each part could be ------------------------------------------------------------------------------- */
  /* (At a word 7.373) The vehicles and the loose things are listed from the reader's own table (spawn-line.ts KINDS),
     so a kind the reader learns is a chip here without being written a second time: the list had five vehicles of the
     reader's eight, and none of the motorcycles. `grounded` is what a kind that cannot come by air leaves behind. */
  const kindsOf = (cls        )        => { const seen = new Set        (), out        = []; for (const [, k] of (L.kinds || [])                   ) if (k.cls === cls && !seen.has(k.kind)) { seen.add(k.kind); out.push(k); } return out; };
  const grounded = { drop: null, hand: null, height: null, rig: null, thing: null };
  const bare = { role: null, roles: null, type: null, vehicle: null, car: null, grade: null, training: null, outfit: null };
  const KINDS                              = [
    ['THE INFECTED', ['walker', 'runner', 'brute', 'crawler', 'screamer', 'bloater'].map(k => [k + 's', { ...bare, ...grounded, kind: k, cls: 'infected', type: k, side: 'infected', against: null }]                 )],
    ['MEN', ([['soldiers', null], ['riflemen', 'RIFLE'], ['machine gunners', 'MG'], ['anti-tank men', 'AT'], ['marksmen', 'MARKSMAN'], ['scouts', 'SCOUT'], ['medics', 'MEDIC'], ['engineers', 'ENGINEER']]                   ).map(([k, r]) => [k, { kind: k, cls: 'men', role: r, type: null, vehicle: null, car: null, thing: null }]                 )],
    ['BY AIR', [['paratroopers', { kind: 'paratroopers', cls: 'men', drop: 'line', role: null, type: null, vehicle: null, car: null, thing: null }], ['free fallers', { kind: 'free fallers', cls: 'men', drop: 'halo', role: null, type: null, vehicle: null, car: null, thing: null }],
      ['supply drops', { ...bare, kind: 'supply drops', cls: 'load', drop: 'bundle', hand: null, thing: null, doing: null, to: null, against: null }]]],
    ['POLICE AND PEOPLE', [['officers', { ...grounded, kind: 'officers', cls: 'police', role: 'PATROL', car: false }], ['sergeants', { ...grounded, kind: 'sergeants', cls: 'police', role: 'SERGEANT', car: false }], ['police cars', { ...grounded, kind: 'police cars', cls: 'police', role: 'PATROL', car: true }], ['townspeople', { ...grounded, kind: 'townspeople', cls: 'people', role: null }]]],
    ['VEHICLES', kindsOf('vehicle').map(k => [k.kind, { kind: k.kind, cls: 'vehicle', vehicle: k.vehicle, role: null, roles: null, type: null, car: null, thing: null, hand: null, rig: null }]                 )],
    ['LOOSE THINGS', kindsOf('thing').map(k => [k.kind, { ...bare, kind: k.kind, cls: 'thing', thing: k.thing, side: null, against: null, doing: null, to: null, from: null, drop: null, hand: null, rig: null }]                 )],
    ['THE AIR', [['spitfire', { ...grounded, kind: 'spitfire', cls: 'air', type: 'spitfire' }], ['jets', { ...grounded, kind: 'jet', cls: 'air', type: 'jet' }], ['gunships', { ...grounded, kind: 'gunship', cls: 'air', type: 'gunship' }]]],
  ];
  /* What a platform takes (paratroopers.ts heavy.classes): a vehicle picked that none takes comes off the drop. */
  const droppable = (cls        )          => { const A = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.airborneModel; return !!(A && A.heavy && A.heavy.classes && A.heavy.classes.includes(cls)); };
  const GRADES = ['untrained', 'recruit', 'trained', 'seasoned', 'veteran', 'elite'];
  const DOING = ['move', 'sneak', 'rush', 'assault', 'flank', 'hold', 'suppress'];
  const EDGES = ['north', 'north east', 'east', 'south east', 'south', 'south west', 'west', 'north west'];
  const placesFor = (slot        )                  => {
    const out                  = [['here', { here: true }], ['the centre', { centre: true }], ["A's men", { side: 0 }], ["B's men", { side: 1 }]];
    const edges = EDGES.map(e => ['the ' + e + ' edge', { edge: e, dir: L.compass[e] }]                 );
    return slot === 'from' ? edges.concat(out) : out.concat(edges);
  };
  function options(slot        , spec     )                                                     {
    const set = (k        , v     ) => (s     ) => { s[k] = v; };
    const none = (k        ) => (s     ) => { delete s[k]; };
    if (slot === 'kind') return KINDS.map(([h, list]) => [h, list.map(([l, v]) => [l, (s     ) => {
      Object.assign(s, v);
      if (v.cls !== 'infected' && v.cls !== 'thing' && (s.side === 'infected' || s.side == null)) s.side = 0;
      if (v.cls === 'vehicle' && s.drop && !droppable(v.vehicle)) { s.drop = null; s.height = null; }
      for (const k in s) if (s[k] == null) delete s[k];
    }, spec.kind === v.kind]                                       )]);
    /* (At a word 7.373) How they arrive: on the ground, by one of the three ways of leaving an aircraft, or let go over
       the point by hand, which is the sandbox's own and has no aircraft; from what height; and under which canopy. */
    if (slot === 'drop') {
      const way = (d               , hand          ) => (s     ) => { if (d) { s.drop = d; if (hand) s.hand = true; else delete s.hand; } else { delete s.drop; delete s.hand; delete s.height; delete s.rig; } };
      if (spec.cls === 'vehicle') return [['ARRIVING', [['on the ground', way(null), !spec.drop], ['on a platform, by parachute', way('vehicle'), !!spec.drop]]]];
      if (spec.cls !== 'men') return [];
      return [['ARRIVING', [['on the ground', way(null), !spec.drop], ['by static line', way('line'), spec.drop === 'line' && !spec.hand], ['by free fall', way('halo'), spec.drop === 'halo' && !spec.hand], ['by high opening', way('haho'), spec.drop === 'haho' && !spec.hand]]],
        ['NO AIRCRAFT: LET GO OVER THE POINT BY HAND', [['on static lines', way('line', true), spec.drop === 'line' && !!spec.hand], ['in free fall', way('halo', true), spec.drop === 'halo' && !!spec.hand], ['opening high', way('haho', true), spec.drop === 'haho' && !!spec.hand]]]];
    }
    if (slot === 'height') {
      const hs = spec.cls === 'thing' ? [2, 5, 10, 20, 50] : [100, 150, 200, 300, 500, 1000, 1500, 3000];
      return [['HEIGHT ABOVE THE GROUND', ([[spec.cls === 'thing' ? 'put down' : "the drop's own", none('height'), spec.height == null]]                                         ).concat(hs.map(h => [h + ' m', set('height', h), spec.height === h]                                       ))]];
    }
    if (slot === 'rig') {
      const R = (root.CinderCanopies && root.CinderCanopies.RIGS) || {}, cargo = spec.cls !== 'men';
      const list                                        = [["their army's own", none('rig'), !spec.rig]];
      for (const k in R) if (!R[k].n && k.indexOf(':') < 0 && !!R[k].cargo === cargo) list.push([(R[k].name || k) + (R[k].kind === 'wing' ? ' (a wing)' : ''), set('rig', k), spec.rig === k]);
      return [['UNDER WHICH CANOPY', list]];
    }
    if (slot === 'count') return [['HOW MANY', [1, 4, 8, 16, 30, 60, 100, 200].map(n => [String(n), set('n', n), spec.n === n]                                       )]];
    if (slot === 'grade') return [['HOW GOOD', ([['as their army is', none('grade')]                              ]).concat(GRADES.map(g => [g, (s     ) => { s.grade = g; s.training = (L.grades.find((r     ) => r[1] === g) || [0, 0, 0.5])[2]; }]                              )).map(([l, f]) => [l, f, (spec.grade || 'as their army is') === l]                                       )]];
    if (slot === 'outfit') {
      const F = (root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.factions) || {};
      const list                                        = [["their side's", none('outfit'), !spec.outfit], ['random, man by man', set('outfit', 'random'), spec.outfit === 'random']];
      for (const k in F) if (k !== 'police' && k !== 'machines') list.push([F[k].name || k, set('outfit', k), spec.outfit === k]);
      return [['WHOSE KIT', list]];
    }
    if (slot === 'side') return [['WHOSE SIDE', (spec.cls === 'infected' ? [['the infected', 'infected']] : [['A', 0], ['B', 1]]).map(([l, v]     ) => [l, (s     ) => { s.side = v; if (s.against === v) delete s.against; }, spec.side === v]                                       )]];
    if (slot === 'against') return [['AGAINST', ([['A', 0], ['B', 1], ['the infected', 'infected'], ['everyone', 'everyone']]                   ).filter(([, v]) => v !== spec.side).map(([l, v]) => [l, set('against', v), spec.against === v]                                       )]];
    if (slot === 'doing') return [['DOING', ([['nothing yet', none('doing')]                              ]).concat(DOING.map(d => [d, set('doing', d)]                              )).map(([l, f]) => [l, f, (spec.doing || 'nothing yet') === l]                                       )]];
    /* (a drop has both: where its aircraft runs in from, and its drop zone) */
    if (slot === 'from' || slot === 'at' || slot === 'to') return [[spec.drop && slot === 'from' ? 'THE AIRCRAFT RUNS IN FROM' : spec.drop && slot === 'at' ? 'THE DROP ZONE' : slot.toUpperCase(), ([[spec.drop && slot === 'from' ? "the side's own way in" : 'nowhere', none(slot)]                              ]).concat(placesFor(slot).map(([l, v]) => [l, (s     ) => { s[slot] = v; if (slot === 'from' && !s.drop) delete s.at; if (slot === 'at' && !s.drop) delete s.from; if (slot === 'to' && !s.doing) s.doing = 'move'; }]                              ))]];
    if (slot === 'roles') return [['THE MIX', [['no mix: the template', none('roles')]]]];
    if (slot === 'car') return [['CAR', [['each with his car', set('car', true), !!spec.car], ['on foot', set('car', false), !spec.car]]]];
    if (slot === 'delay' || slot === 'every') return [[slot === 'delay' ? 'IN' : 'EVERY', [['take it out', none(slot)]]]];
    return [];
  }

  /* ---- the line: read, plan, chips, ghost ------------------------------------------------------------------- */
  function warnOf(slot        , spec     )          {
    return slot === 'kind' && spec.cls === 'air' || slot === 'against' && spec.against === 'everyone';
  }
  /* The line's own words, and the front of a line made later ("at 2:00 ", "when B down >= 4 then "), which the chips
     keep as it was written while they rewrite the rest. */
  const WORDS = /^(describe|describe the field|copy|timers|timer|pending|help|cancel\s+(#?\d+|all)|dev (on|off)|(set\s+)?(the\s+)?wind\b.*|(fire mission|call for fire|fire|shell)\s+.*|(illuminate|illumination|illum|light up)\b.*)$/i;
  /* (the wind and a fire mission are said and done: there is no "more" of them for Enter to put) */
  const WIND = /^((set\s+)?(the\s+)?wind\b|(fire mission|call for fire|fire|shell)\s|(illuminate|illumination|illum|light up)\b)/i;
  /* (At a word 7.373) The parts a line could still be given, as dashed "+" chips: a thing is only put somewhere, a
     load only dropped somewhere; a drop has a run in and a drop zone both, a height and a canopy. */
  function more(spec     , has                        )                     {
    const out                     = [];
    const add = (slot        , label         ) => { if (!has(slot)) out.push([slot, label || slot]); };
    if (spec.cls === 'thing') { add('at'); add('height', 'let fall'); return out; }
    if (spec.drop) { add('from', 'run in from'); add('at', 'drop zone'); add('height'); if (spec.cls !== 'vehicle') add('rig', 'canopy'); }
    else { if (!spec.at) add('from'); if (!spec.from) add('at'); if (spec.cls === 'vehicle' && droppable(spec.vehicle)) add('drop', 'by air'); }
    if (spec.cls !== 'load') { add('doing'); add('to'); }
    return out;
  }
  let pre = '';
  function split(text        )                                {
    const a = text.match(/^(at\s+(?:\d+:\d{1,2}(?::\d{1,2})?|\d+(?:\.\d+)?\s*(?:s|sec|secs|second|seconds|m|min|mins|minute|minutes))\s+)([\s\S]*)$/i) || text.match(/^(when\s+[\s\S]+?\s+then\s+)([\s\S]*)$/i);
    return a ? { pre: a[1], line: a[2] } : { pre: '', line: text };
  }
  /* A list under the chips: the field as lines, or the lines waiting. A click on a line puts it in the bar. */
  function showList(head        , lines          , extra        )       {
    picking = null;
    pickEl.innerHTML = '<div class="sl-h">' + esc(head) + '</div>' + (lines.length ? lines.map((l, i) => '<button type="button" data-line="' + i + '" title="Put it in the line">' + esc(l) + '</button>').join('') : '<span>Nothing.</span>') + extra;
    (pickEl       )._groups = null; (pickEl       )._lines = lines;
    pickEl.classList.remove('hidden');
  }
  function copy(lines          )       {
    const text = lines.join('\n');
    const done = (ok         ) => { last = { text: '', said: ok ? lines.length + ' lines copied: paste them into the line (or a file) to make the scene again.' : 'The browser would not copy: the lines are below, to select by hand.', cls: ok ? '' : 'no', until: performance.now() + 8000 }; update(); };
    try { (navigator       ).clipboard.writeText(text).then(() => done(true), () => done(false)); } catch (e) { done(false); }
  }
  function showDev()       { const d = bar.querySelector('#slDev'); if (d) d.classList.toggle('off', !L.dev.on); }
  function update()       {
    const s = sim(), text = input.value;
    showDev();
    if (!text.trim()) {
      /* A list ("describe", "timers") stays open on an empty bar until something is typed. */
      plan = null; picking = null; if (!(pickEl       )._lines) pickEl.classList.add('hidden');
      chipsEl.innerHTML = EXAMPLES.map(e => '<button type="button" class="sl-chip ex" data-ex="' + esc(e) + '">' + esc(e) + '</button>').join('');
      if (last && performance.now() < last.until && last.text === '') { saidEl.textContent = last.said; saidEl.className = last.cls; }
      else { saidEl.textContent = here ? '' : 'Click the map to say where "here" is.'; saidEl.className = ''; }
      draw(); return;
    }
    /* The line's own words ("describe", "timers", ...) are said, not read. */
    if (WORDS.test(text.trim())) {
      plan = null; pre = '';
      chipsEl.innerHTML = '';
      saidEl.textContent = 'Enter: ' + text.trim().toLowerCase() + '.'; saidEl.className = '';
      draw(); return;
    }
    /* "at 2:00 ..." and "when ... then ...": the line after it is read, planned and drawn as if it were made now, and
       the time or condition is a chip of its own in front. */
    const sp = split(text);
    pre = sp.pre;
    plan = s && s.spawnLinePlan ? s.spawnLinePlan(sp.line, ctx()) : { read: L.read(sp.line, ctx()) };
    planAt = performance.now();
    const r = plan.read, spec = r.spec;
    chipsEl.innerHTML = (pre ? '<button type="button" class="sl-chip" data-slot="later" title="Made later: at a battle time, or when a condition holds"><span>' + esc(pre.trim().split(/\s+/)[0]) + '</span><b>' + esc(pre.trim().replace(/^\S+\s+/, '')) + '</b></button>' : '') + r.chips.map((c     ) => '<button type="button" class="sl-chip' + (warnOf(c.slot, spec) ? ' warn' : c.bed ? ' bed' : '') + (picking === c.slot ? ' on' : '') + '" data-slot="' + c.slot + '"><span>' + esc(c.label) + '</span><b>' + esc(c.value) + '</b></button>').join('') +
      r.unread.map((w        ) => '<button type="button" class="sl-chip warn" data-word="' + esc(w) + '" title="Not read: a click takes it out"><span>?</span><b>' + esc(w) + '</b></button>').join('') +
      (spec.kind ? more(spec, k => r.chips.some((c     ) => c.slot === k)).map(([k, l]) => '<button type="button" class="sl-chip ex" data-slot="' + k + '"><span>+</span><b>' + esc(l) + '</b></button>').join('') : '');
    const why = plan.error || r.why;
    /* What the last Enter did stays said for a few seconds, while the line is the one it put. */
    if (last && performance.now() < last.until && text === last.text) { saidEl.textContent = last.said; saidEl.className = last.cls; }
    else {
      saidEl.textContent = why ? why : !spec.kind ? '' : plan.drop ? dropSaid(plan, spec) : 'Enter puts ' + (plan.spots ? plan.spots.length : spec.n) + ' on the field.' + (plan.note ? ' ' + plan.note : '');
      saidEl.className = why ? 'no' : '';
    }
    if (picking) showPick(picking);
    draw();
  }
  /* (At a word 7.373) What Enter would send by air, from the battle's own plan of that drop: how many aircraft, how
     high, how long the run in is, and how long a line the stick comes down along. */
  function dropSaid(plan     , spec     )         {
    const D = plan.drop, n = D.n, what = spec.cls === 'vehicle' ? (n > 1 ? n + ' vehicles, each on its platform' : 'one vehicle on its platform') + ' with ' + (D.crew || 0) + ' crew after it' : spec.cls === 'load' ? n + (n > 1 ? ' loads' : ' load') : n + (n > 1 ? ' men' : ' man');
    if (D.hand) return 'Enter lets go ' + what + ' at ' + Math.round(D.height) + ' m over the rings, with no aircraft.' + (plan.note ? ' ' + plan.note : '');
    return 'Enter sends ' + what + ': ' + (D.aircraft > 1 ? D.aircraft + ' aircraft' : 'one aircraft') + ' at ' + Math.round(D.height) + ' m, the green light in about ' + Math.round(D.eta) + ' s' +
      (D.stick > 1 ? ', the stick ' + Math.round(D.stick) + ' m long' : '') + (D.standOff > 50 ? ', let go ' + Math.round(D.standOff) + ' m upwind to fly in' : '') + '.' + (plan.note ? ' ' + plan.note : '');
  }
  function showPick(slot        )       {
    const spec = plan && plan.read ? plan.read.spec : null;
    if (!spec) return;
    const groups = options(slot, spec);
    if (!groups.length) { pickEl.classList.add('hidden'); return; }
    let html = '';
    groups.forEach(([h, list], gi) => {
      html += '<div class="sl-h">' + esc(h) + '</div>';
      list.forEach(([l, , now], i) => { html += '<button type="button" data-g="' + gi + '" data-i="' + i + '"' + (now ? ' class="now"' : '') + '>' + esc(l) + '</button>'; });
    });
    if (slot === 'count') html += '<input id="slN" type="number" min="1" max="400" value="' + esc(spec.n) + '" title="Any number">';
    if (slot === 'height') html += '<input id="slH" type="number" min="1" max="7600" value="' + esc(spec.height ?? '') + '" title="Any height, in metres above the ground">';
    pickEl.innerHTML = html; pickEl.classList.remove('hidden');
    (pickEl       )._groups = groups; (pickEl       )._lines = null;
  }
  function apply(f                  )       {
    const spec = JSON.parse(JSON.stringify(plan.read.spec));
    f(spec);
    input.value = pre + L.say(spec);
    update();
  }
  chipsEl.addEventListener('click', e => {
    const b = (e.target               ).closest('button')                      ;
    if (!b) return;
    if (b.dataset.ex) { input.value = b.dataset.ex; input.focus(); update(); return; }
    if (b.dataset.word) { const w = b.dataset.word; input.value = input.value.replace(new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), '').replace(/\s+/g, ' ').trim(); update(); return; }
    const slot = b.dataset.slot ;
    picking = picking === slot ? null : slot;
    if (!picking) pickEl.classList.add('hidden');
    update();
  });
  pickEl.addEventListener('click', e => {
    const b = (e.target               ).closest('button')                      ;
    if (b && b.dataset.line != null && (pickEl       )._lines) { input.value = (pickEl       )._lines[+b.dataset.line].replace(/^#\d+\s+/, '').replace(/\s+\(in [\d:]+\)$/, ''); pickEl.classList.add('hidden'); input.focus(); update(); return; }
    if (b && b.dataset.copy != null && (pickEl       )._lines) { copy((pickEl       )._lines); return; }
    if (b && b.dataset.cancel != null) { input.value = 'cancel ' + b.dataset.cancel; put(); return; }
    if (!b || !(pickEl       )._groups) return;
    const f = (pickEl       )._groups[+b.dataset.g ][1][+b.dataset.i ][1];
    picking = null; pickEl.classList.add('hidden');
    apply(f);
    input.focus();
  });
  pickEl.addEventListener('change', e => {
    const t = e.target                    ;
    if (t.id === 'slN' && +t.value > 0) { picking = null; pickEl.classList.add('hidden'); apply(s => { s.n = Math.round(+t.value); }); }
    if (t.id === 'slH' && +t.value > 0) { picking = null; pickEl.classList.add('hidden'); apply(s => { s.height = Math.round(+t.value); }); }
  });

  /* Where the plan's bodies will stand, drawn on the map, every frame while the bar is open (the map turns and pans
     under it). The plan itself is worked again when the line changes, when "here" moves, and once a second (the
     sides' men move, and with them "the enemy"). */
  const COL                         = { 0: '#2f6fd0', 1: '#c8402f', infected: '#6e8f2e', people: '#7d756a' };
  function draw()       {
    const s = sim(), P = root.project;
    /* (At a word 7.373) The marks are laid by the map's own projection: under a camera that is not the map's (the free
       camera, a man's eyes) they would lie on the wrong ground, so there they are not drawn; the sentence under the
       line still says what Enter sends. */
    const other = (root.CinderFreeCam && root.CinderFreeCam.active && root.CinderFreeCam.active()) || (root.CinderPOV && root.CinderPOV.active && root.CinderPOV.active());
    if (bar.classList.contains('hidden') || !s || typeof P !== 'function' || other) { ghost.setAttribute('class', 'hidden'); return; }
    ghost.setAttribute('class', '');
    let h = '';
    if (plan && plan.spots && !plan.error) {
      const spec = plan.read.spec, col = spec.cls === 'people' || spec.cls === 'thing' ? COL.people : COL[String(spec.side)] || COL[0];
      const big = spec.cls === 'vehicle' ? 6 : spec.cls === 'police' && spec.car ? 5 : 3.2, D = plan.drop;
      const f1 = (v        ) => v.toFixed(1);
      if (D) {
        /* (At a word 7.373) A drop, on the ground under it: the drop zone as a ring; the marks hollow, since they are
           where the battle's plan expects each down and not where anybody is made; the aircraft's track from 300 m
           short of the green light to the last man out; and the point the light comes on at, which is short of the
           drop zone by half the stick and by what a body carries forward and drifts before its canopy holds it. */
        const z = P(plan.at.x, plan.at.y, 0);
        h += '<circle cx="' + f1(z.x) + '" cy="' + f1(z.y) + '" r="15" fill="none" stroke="' + col + '" stroke-width="2" stroke-dasharray="6 4"/>';
        for (const p of plan.spots) { const q = P(p.x, p.y, 0); h += '<circle cx="' + f1(q.x) + '" cy="' + f1(q.y) + '" r="' + big + '" fill="#fff" fill-opacity=".35" stroke="' + col + '" stroke-width="1.5"/>'; }
        if (!D.hand && D.green) {
          const ax = Math.cos(D.axis), ay = Math.sin(D.axis), far = (D.stick || 0) + 80;
          const a = P(D.green.x - ax * 300, D.green.y - ay * 300, 0), g = P(D.green.x, D.green.y, 0), e = P(D.green.x + ax * far, D.green.y + ay * far, 0);
          const dx = e.x - a.x, dy = e.y - a.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
          h += '<line x1="' + f1(a.x) + '" y1="' + f1(a.y) + '" x2="' + f1(e.x) + '" y2="' + f1(e.y) + '" stroke="' + col + '" stroke-width="1.5" stroke-dasharray="12 4 2 4"/>' +
            '<path d="M' + f1(e.x - ux * 12 - uy * 6) + ' ' + f1(e.y - uy * 12 + ux * 6) + 'L' + f1(e.x) + ' ' + f1(e.y) + 'L' + f1(e.x - ux * 12 + uy * 6) + ' ' + f1(e.y - uy * 12 - ux * 6) + '" fill="none" stroke="' + col + '" stroke-width="1.5"/>' +
            '<circle cx="' + f1(g.x) + '" cy="' + f1(g.y) + '" r="5" fill="#3fae4a" stroke="#1f6a28" stroke-width="1.5"/>' +
            '<text x="' + f1(g.x + 9) + '" y="' + f1(g.y - 7) + '" font-size="11" fill="#1f6a28" font-family="Arial">green light, ' + Math.round(D.height) + ' m up</text>';
        } else if (D.hand) h += '<text x="' + f1(z.x + 19) + '" y="' + f1(z.y - 8) + '" font-size="11" fill="' + col + '" font-family="Arial">let go ' + Math.round(D.height) + ' m up</text>';
      } else
      for (const p of plan.spots) { const q = P(p.x, p.y, 0); h += '<circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="' + big + '" fill="' + col + '" fill-opacity=".55" stroke="' + col + '" stroke-width="1"/>'; }
      if (plan.to) {
        const a = P(plan.at.x, plan.at.y, 0), b = P(plan.to.x, plan.to.y, 0), dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
        h += '<line x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="' + col + '" stroke-width="2" stroke-dasharray="' + (spec.doing === 'sneak' ? '2 6' : '9 5') + '"/>' +
          '<path d="M' + (b.x - ux * 12 - uy * 6).toFixed(1) + ' ' + (b.y - uy * 12 + ux * 6).toFixed(1) + 'L' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + 'L' + (b.x - ux * 12 + uy * 6).toFixed(1) + ' ' + (b.y - uy * 12 - ux * 6).toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="2"/>';
      }
    }
    if (here) { const q = P(here.x, here.y, 0); h += '<circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="9" fill="none" stroke="#b9852f" stroke-width="2" stroke-dasharray="3 3"/><text x="' + (q.x + 12).toFixed(1) + '" y="' + (q.y + 4).toFixed(1) + '" font-size="11" fill="#8a5a12" font-family="Arial">here</text>'; }
    ghost.innerHTML = h;
  }
  function frame()       {
    if (bar.classList.contains('hidden')) return;
    if (input.value.trim() && performance.now() - planAt > 1000) update(); else draw();
    requestAnimationFrame(frame);
  }

  /* ---- putting it on the field ---------------------------------------------------------------------------------- */
  function put()       {
    const s = sim(), text = input.value.trim();
    if (text.toLowerCase() === 'help') {
      input.value = '';
      last = { text: '', said: 'Say how many, what, how good, whose kit, whose side, from or at where, doing what, to where: "30 veteran soldiers of whistle for B from the east edge attacking here". A click on the map is "here"; a chip opens its choices; Up and Down go back through your lines. By air: "16 paratroopers dropping here then attacking the enemy" (the order is given once they are down), "6 free fallers", "by high opening", "from 400 m", "from the north" for the run in, "1 gun truck dropping here", "3 supply drops here", and "by hand" lets men go over the point with no aircraft. Loose things: "5 crates here", "a drum from 20 m here". "wind 8 from the west" sets the wind near the ground, "wind" says it. "fire mortars on here" (or guns, or air; "for B"; "danger close") calls the battle\'s own fire mission, "illuminate here" one illumination round. Later: "at 2:00 <line>", "in 30 s", "every 90 s", "when B down >= 4 then <line>" (or first shot, LINE 2 reaches the church, 3:00); "timers" lists them, "cancel 2" takes one off. "describe" says the field back as lines, "copy" puts them on the clipboard, and pasting many lines runs them all. "dev on" opens setters (marksmanship=.9), scenes (' + Object.keys(L.scenes).map(k => 'scene ' + k).join(', ') + ') and code (do { ... }).', cls: '', until: performance.now() + 20000 };
      update(); return;
    }
    const dev = text.toLowerCase().match(/^dev (on|off)$/);
    if (dev) {
      L.dev.on = dev[1] === 'on';
      try { localStorage.setItem(DEV, dev[1]); } catch (e) { /* kept for this page only */ }
      input.value = '';
      last = { text: '', said: L.dev.on ? 'Developer switch on: setters (marksmanship=.9), scenes (' + Object.keys(L.scenes).join(', ') + ') and code (do { ... }). A battle that has one is a test bed.' : 'Developer switch off.', cls: '', until: performance.now() + 8000 };
      showDev(); update(); return;
    }
    if (!s || !s.spawnLineCommand || !text) return;
    /* The field said back as lines: listed under the bar ("describe"), or put on the clipboard as well ("copy"). */
    const low = text.toLowerCase();
    if (low === 'describe' || low === 'describe the field' || low === 'copy') {
      const d = s.spawnLineCommand('describe', ctx()), lines           = d.lines || [];
      input.value = '';
      last = { text: '', said: d.said + (low === 'copy' ? '' : ' A click puts one in the line; COPY ALL puts them on the clipboard.'), cls: '', until: performance.now() + 8000 };
      update();
      showList('THE FIELD, AS LINES', lines, lines.length ? '<button type="button" data-copy="1" class="now">COPY ALL</button>' : '');
      if (low === 'copy') copy(lines);
      return;
    }
    if (low === 'timers' || low === 'timer' || low === 'pending') {
      const d = s.spawnLineCommand('timers', ctx()), lines           = d.lines || [];
      input.value = '';
      last = { text: '', said: lines.length ? lines.length + ' waiting. "cancel 2" or "cancel all" takes them off.' : 'No line is waiting. "at 2:00 <line>" or "when B down >= 4 then <line>" sets one.', cls: '', until: performance.now() + 8000 };
      update();
      if (lines.length) showList('WAITING', lines, (s.linePending || []).map((e     ) => '<button type="button" data-cancel="' + e.id + '">cancel #' + e.id + '</button>').join('') + '<button type="button" data-cancel="all">cancel all</button>');
      return;
    }
    const r = s.spawnLineCommand(text, ctx());
    last = { text: input.value, said: r.error ? 'No: ' + r.error : r.said + (r.timer || r.lines || /^cancel/i.test(text) || WIND.test(text) ? '' : ' Enter again for more.'), cls: r.error ? 'no' : '', until: performance.now() + (WIND.test(text) ? 9000 : 6000) };
    saidEl.textContent = last.said; saidEl.className = last.cls;
    if (r.ok && !/^cancel/i.test(text)) {
      const line = r.timer ? r.timer.text : r.line || text;
      hist = hist.filter(x => x !== line).concat([line]); at = -1; keep();
      if (typeof root.rebuildRoster === 'function') try { root.rebuildRoster(); } catch (err) { /* the roster is the page's */ }
    }
    plan = null; planAt = 0;
    setTimeout(update, 0);
  }
  bar.querySelector('#slGo') .addEventListener('click', put);
  input.addEventListener('input', () => { at = -1; if ((pickEl       )._lines) { (pickEl       )._lines = null; pickEl.classList.add('hidden'); } update(); });
  /* Many lines pasted at once (what "copy" gives) run in turn, as a scene: one bar holds only one row. */
  input.addEventListener('paste', (e     ) => {
    const t = (e.clipboardData && e.clipboardData.getData('text')) || '', s = sim();
    if (!/\n/.test(t.trim()) || !s || !s.spawnLineCommand) return;
    e.preventDefault();
    const r = s.spawnLineCommand(t, ctx());
    last = { text: '', said: r.error ? 'No: ' + r.error : r.said, cls: r.ok ? '' : 'no', until: performance.now() + 8000 };
    input.value = '';
    if (typeof root.rebuildRoster === 'function') try { root.rebuildRoster(); } catch (err) { /* the roster is the page's */ }
    update();
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); put(); }
    else if (e.key === 'Escape') { e.preventDefault(); if (picking) { picking = null; pickEl.classList.add('hidden'); update(); } else input.blur(); }
    else if (e.code === 'Backquote' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); const x = document.querySelector('#sandboxField .sf-x')                      ; if (x) x.click(); }
    else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && hist.length) {
      e.preventDefault();
      at = at < 0 ? (e.key === 'ArrowUp' ? hist.length - 1 : -1) : at + (e.key === 'ArrowUp' ? -1 : 1);
      if (at >= hist.length) at = -1;
      if (at < -1) at = 0;
      input.value = at >= 0 ? hist[Math.max(0, at)] : '';
      update();
    }
    e.stopPropagation();
  });

  /* "Here": where the map was last clicked while the bar is open. The click goes on to whatever else it does. */
  const field = document.querySelector('#battlefield');
  if (field) field.addEventListener('pointerdown', (e     ) => {
    if (bar.classList.contains('hidden') || e.button !== 0 || typeof root.unproject !== 'function') return;
    const p = clickPlace(e.clientX, e.clientY); if (!p) return;
    here = p; planAt = 0; update();
  });

  /* Open and shut with the field tools' panel. */
  const panel = document.querySelector('#sandboxField');
  const sync = () => {
    const open = !!panel && !panel.classList.contains('hidden');
    const was = !bar.classList.contains('hidden');
    bar.classList.toggle('hidden', !open);
    if (open && !was) { update(); setTimeout(() => input.focus(), 0); requestAnimationFrame(frame); }
    if (!open) ghost.setAttribute('class', 'hidden');
  };
  if (panel) new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['class'] });
  root.CinderSpawnLineUI = { update, put, get here() { return here; }, set here(p     ) { here = p; update(); }, input };
})(typeof globalThis !== 'undefined' ? globalThis : this);
