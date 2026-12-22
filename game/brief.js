/* GENERATED from src/brief.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* brief.ts (The brief 7.298): the commander's brief, given as orders are given — at the ground.

   The brief behind the top bar's ? had been written once, for the first street map (48 by 36 m, two fireteams, one
   carrier, a relay to the east), and it stayed on the page while the battles changed under it. Now it is read from the
   battle each time it opens, and it is given the way a commander gives orders in the field: over the ground itself (or
   a model of it), one paragraph at a time, pointing at what each paragraph is about. Here the battle is the model.

     the column   the order down the left of the screen. Each paragraph is one line until it is being given, and then
                  it opens: the whole order is one glance, the open paragraph is the reading. → or Space gives the
                  next, ← the last; a line under a paragraph (a section, an objective, a vehicle, a change) points at
                  its thing on the ground when the mouse is over it, and flies there when pressed.
     the camera   at each paragraph the battle's camera flies to what it is about. It flies along the path that rises
                  as it travels and comes down on arrival (van Wijk and Nuij's, as map programs fly: flight() below),
                  so a long move never loses the eye, and the battle stays in sight right of the column.
     the marks    each paragraph's things are drawn on the ground through the battle's draw layers (draw-layers.ts),
                  on the interface canvas over the 3D view: north and the wind blowing across the ground; our sections
                  as map symbols; each report as a ring as wide as its error, fainter as it ages; the objectives; each
                  section's route to its task with its forming-up point; the vehicles and the guns' bearing; the net,
                  reports running in to the company commander. They are read from the battle each frame, never kept.
     since        opened again in the same battle, it begins with what has changed since the field was last returned
                  to (since() below): the picture, our men down by name, tasks changed, objectives that changed hands,
                  fire missions spent, vehicles lost.
     questions    the last paragraph is the controls, and the camera goes back to where the player had it.

   The paragraphs are in the British order. Where each part comes from:
     the heading       the mission card's objective (.objective-title), which every mode and scenario writes in its own
                       words; the sector fight's length line takes its minutes from the battle's operationLimit (the card
                       can still hold the last battle's for ui-shell.ts's first tick of a new one)
     the date line     the battle's record of its day and place (sim.atlasOf); times are the top bar's clock
     GROUND            the map's style (on a country battle, the country round its place) and size, the biome's note,
                       the light, the weather, and the wind, named by where it blows from (sim.wind is the air's
                       velocity: smoke and fire drift along it)
     SITUATION         the front, from the battle's record; the enemy as our side knows him: his army's line from the
                       army book, and the company commander's picture (ai-picture.ts: sim.picture, estimateNear,
                       contactMass), which holds what was seen or heard and how sure (each report's spread), never where
                       their men are or how many are left; our own force, read directly, as the picture's rules allow
     MISSION           the objective and its terms as the card has them, and the objectives by name and holder
     EXECUTION         the side's stance, who holds the reins, and each section's task, its route and why, as its card
                       reads them (ux-sections.ts CinderSections.read; the task's at and via are the section's own)
     SERVICE SUPPORT   the fire missions left (the support table's names and calls) and where the guns stand
                       (sim.support[side].battery), the drone crews by kind, the aircraft, the vehicles by the battle's
                       own names (freight.ts LOADS) and their seats
     COMMAND AND SIGNALS  the company commander, the callsigns (comms.ts), how the net is heard and handed over
     the keys          the orders from the order catalogue (ai-orders.ts) and the view's keys from keys.ts: the sources
                       the deck and the controls sheet read, so the three cannot drift apart

   CinderBrief.read(sim, page) is plain data, since(before, sim) the changes, flight(w0, w1, d) the camera's path; a
   test reads all three in node. Reading only: nothing here writes to a battle. The camera is the page's, and the brief
   hands it back. */
(function (root     ) {
  'use strict';
  const US = 0, THEM = 1;
  const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const say = (n        )         => (n >= 0 && n < WORDS.length ? WORDS[n] : String(n));
  const cap = (t     )         => { const s = String(t || ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; };
  const lower = (t     )         => String(t || '').toLowerCase();
  const low1 = (t     )         => { const s = String(t || ''); return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; };
  const count = (n        , one        , many         )         => say(n) + ' ' + (n === 1 ? one : many || one + 's');
  const list = (a          )         => (a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const esc = (t     )         => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }       )[c]));
  const stop = (t        )         => (!t || /[.!?]$/.test(t) ? t : t + '.');
  /* map angles: x east, y south (comms.ts gridOf counts northings from the bottom edge), 0 east, a quarter turn south */
  const POINTS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
  const SHORT = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  /* which eighth of the compass a map vector points to */
  const toK = (v     )         => ((Math.round(Math.atan2(v.y, v.x) / (Math.PI / 4)) % 8) + 8) % 8;
  const KIND      = { PIONEER: 'pioneers', RECON: 'reconnaissance', ASSAULT: 'assault', SUPPORT: 'fire support', ANTIARMOUR: 'anti-armour',
    AIRBORNE: 'airborne', RIFLE: 'rifles', RIFLES: 'rifles' };
  const SimC = ()      => root.CinderSim && root.CinderSim.Simulation;
  const safe = (f           , or     )      => { try { const v = f(); return v == null ? or : v; } catch (e) { return or; } };
  const xy = (u     )      => ({ x: u.x, y: u.y });
  /* the battle's clock as the top bar shows it (game.ts): minutes and seconds since the start */
  const clock = (t        )         => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const span = (t        )         => { const m = Math.floor(t / 60), s = Math.floor(t % 60); return m ? m + ' min' + (s ? ' ' + s + ' s' : '') : s + ' s'; };

  /* ---- what the battle holds ------------------------------------------------------------------------------------------ */
  function forces(s     )      {
    const sq = (s.squads || []).filter((q     ) => q.team === US);
    return { sections: sq.filter((q     ) => !q.droneCrew && !q.vehicleCrew), drones: sq.filter((q     ) => q.droneCrew) };
  }
  const standing = (s     , team        )        => (s.units || []).filter((u     ) => u.team === team && u.alive && !u.zombie && !u.vehicle && !u.editorRemoved);
  const ourVehicles = (s     )        => (s.vehicles || []).filter((v     ) => v.team === US && !v.editorRemoved && v.alive !== false);
  /* a vehicle by the battle's own name for it: its kind from its id where the freight table knows it (blue-mule-2 is a
     mule), else the kind its class is carried as, else the class in words */
  function vehicleName(v     )         {
    const L = root.CinderFreight && root.CinderFreight.LOADS;
    if (L) {
      const k = String(v.id || '').replace(/^(blue|red)-/, '').replace(/-\d+$/, '');
      if (L[k] && L[k].battle && L[k].battle.vehicle) return L[k].label;
      for (const key in L) { const b = L[key].battle; if (b && b.vehicle === v.vehicleClass) return L[key].label; }
    }
    return ({ tank: 'tank', carrier: 'armoured carrier', recce: 'reconnaissance vehicle', guntruck: 'gun truck', utility: 'utility vehicle' }       )[v.vehicleClass] || 'vehicle';
  }
  /* a tally of names, in the order first met: "Basilisk tank", "two Mule utility vehicles" */
  function tally(names          )           {
    const n = new Map                ();
    for (const x of names) n.set(x, (n.get(x) || 0) + 1);
    return [...n].map(([x, k]) => (k === 1 ? x : say(k) + ' ' + (/y$/.test(x) && !/ey$/.test(x) ? x.slice(0, -1) + 'ies' : x + 's')));
  }
  function when(s     )      {
    const a = safe(() => (s.atlasOf ? s.atlasOf() : s.atlas), null);
    if (!a || !a.when) return { when: s.season && s.season.label ? s.season.label : '', where: '', front: '', weather: '', sky: '' };
    const W = a.where || {};
    return {
      when: a.when.label || '',
      where: (W.place || W.land || '') + (W.riverKm != null ? ', Vir km ' + W.riverKm + (W.bank ? ', ' + W.bank + ' bank' : '') : ''),
      front: a.theatre ? a.theatre.name + (a.theatre.note ? ': ' + a.theatre.note : '') : '',
      weather: a.weather ? lower(a.weather.kind) + (a.weather.tempC != null ? ', ' + a.weather.tempC + ' °C' : '') + (a.season && a.season.snowCm ? ', snow ' + a.season.snowCm + ' cm' : '') : '',
      sky: a.weather ? lower(a.weather.kind) : ''
    };
  }
  function windFrom(s     )         {
    const w = s.wind;
    if (!w || !(w.speed > 0.5)) return 'no wind to speak of';
    /* the air moves along (x, y); it comes from the other way */
    return 'wind ' + Math.round(w.speed) + ' m/s from the ' + POINTS[toK({ x: -w.x, y: -w.y })];
  }
  function nearest(s     , p     , within        )                {
    let best = Infinity, name                = null;
    for (const q of s.sectors || []) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (q.name && d < best && d < within) { best = d; name = q.name; } }
    return name;
  }
  /* the enemy as the company commander has him: what was reported or seen, how sure, how old; never the other side's
     own records. Each report keeps its spread (ai-picture.ts: the error of a sound bearing or a glimpse, in metres). */
  function known(s     )      {
    if (!s.picture || !s.estimateNear || !s.map) return null;
    const pic = safe(() => s.picture(US), []) || [];
    const mid = { x: s.map.w / 2, y: s.map.h / 2 }, all = Math.hypot(s.map.w, s.map.h);
    const e = safe(() => s.estimateNear(pic, mid, all), null);
    if (!e) return null;
    const m = e.seen && s.contactMass ? safe(() => s.contactMass(pic, mid, all), null) : null;
    return { reports: pic.length, seen: e.seen, men: Math.round(e.men), vehicles: e.vehicles, mg: e.mg, at: e.at,
      age: e.newest == null ? null : Math.max(0, Math.round(s.time - e.newest)), near: m ? nearest(s, m, 300) : null,
      mass: m ? { x: m.x, y: m.y } : null,
      marks: pic.map((r     ) => ({ x: r.x, y: r.y, spread: r.spread || 0, age: Math.max(0, s.time - (r.time || 0)), vehicle: !!r.vehicle,
        sound: r.source === 'sound', key: r.id != null ? 'id' + r.id : r.source + ':' + Math.round(r.x) + ',' + Math.round(r.y) })) };
  }
  /* a section's task in words: the verb, and the place or the enemy it is about where the task names one */
  const TASKS      = { ATTACK: ['attacking', ''], SUPPORT: ['giving fire', 'onto'], DEFEND: ['holding', ''], SECURE: ['securing', ''],
    MOVE: ['moving', 'to'], RESERVE: ['in reserve', 'behind'], WITHDRAW: ['withdrawing', 'to'], CLEAR: ['clearing', ''] };
  function taskWord(x     )         {
    const T = x.task && TASKS[x.task.type];
    if (T) return T[0];
    if (!x.men) return 'no one left standing';
    return lower(String(x.what || '').split(' — ')[0]) || 'awaiting orders';
  }
  function taskText(x     )         {
    const t = x.task, T = t && TASKS[t.type];
    return taskWord(x) + (T && t.label ? ' ' + (T[1] ? T[1] + ' ' : '') + t.label : '');
  }
  function section(s     , q     )      {
    const r = safe(() => (root.CinderSections && root.CinderSections.read ? root.CinderSections.read(q.key, s) : null), null);
    const men        = r ? r.men : standing(s, US).filter((u     ) => u.squad === q.key);
    const at = men.length ? { x: men.reduce((a        , u     ) => a + u.x, 0) / men.length, y: men.reduce((a        , u     ) => a + u.y, 0) / men.length } : null;
    const t = r ? (r.sec && r.sec.task) || (r.node && r.node.order && r.node.order.task) || null : null;
    return { key: q.key, name: cap(lower(q.key)), call: safe(() => s.squadCallsign(q.key), q.key), kind: KIND[q.type] || lower(q.type),
      men: men.length, initial: q.initial || men.length, what: r ? r.what : '', why: r ? r.why : '', reins: safe(() => s.reinsOf(q.key, US), 'player'),
      at, task: t ? { type: t.type, at: t.at || null, via: t.via || null, label: t.label || '' } : null,
      leader: r && r.leader && r.leader.alive ? xy(r.leader) : null, lost: !!(r && r.lost) };
  }

  /* ---- the brief, as data ---------------------------------------------------------------------------------------------- */
  function read(s     , page      )      {
    const S = SimC(), F = forces(s), W = when(s);
    const army = (t        )      => safe(() => s.factionOf(t), null);
    const ours = army(US), theirs = army(THEM);
    /* a side as the battle's reports put it: its army's name, and West or East when both sides are the same army */
    const side = (t        , F     )         => safe(() => s.sideName(t), F ? F.name : t ? 'the enemy' : 'Our side');
    /* the mission: the card's words when the page has them, else the battle's sectors and clock */
    const o = (page && page.objective) || {};
    const n = (s.sectors || []).length;
    const title = String(o.title || '').trim() || (n ? 'Capture and hold ' + count(n, 'sector') : 'Win the engagement');
    const limit = isFinite(s.operationLimit) && s.operationLimit > 0 ? Math.round(s.operationLimit / 60) : null;
    const said = String(o.small || '').trim(), sector = /^(\d[\d,]* control points · |Scores while out of enemy fire · )\d+( minute operation)$/.exec(said);   // (Held ground 7.312) ui-shell.ts's words where ground scores only out of fire
    const terms = sector && limit ? sector[1] + limit + sector[2] : said || (limit ? limit + ' minute operation' : '');
    const men = standing(s, US), vehicles = ourVehicles(s);
    const seats = vehicles.reduce((a        , v     ) => a + (v.seats || 0), 0);
    const sup = s.support && s.support[US], A = S && S.supportAssets;
    const fires = sup && sup.available ? Object.keys(sup.available).map((k) => ({ key: k, n: sup.available[k] | 0,
      label: A && A[k] ? A[k].label : k, call: A && A[k] ? A[k].call : '' })) : [];
    /* the guns stand off the ground as a rule: their bearing and distance from its middle */
    const bat = sup && sup.battery && s.map ? sup.battery : null;
    const mid = s.map ? { x: s.map.w / 2, y: s.map.h / 2 } : null;
    const guns = bat && mid ? { km: Math.round(Math.hypot(bat.x - mid.x, bat.y - mid.y) / 100) / 10, to: POINTS[toK({ x: bat.x - mid.x, y: bat.y - mid.y })] } : null;
    const D = S && S.droneModel && S.droneModel.kinds;
    const droneKinds = (s.droneCrews || []).filter((c     ) => c && c.team === US && c.kind).map((c     ) => (D && D[c.kind] ? D[c.kind].label : c.kind));
    const aircraft = (s.aircraft || []).filter((p     ) => p && p.team === US && !p.gone).length;
    const cdr = safe(() => s.companyCommander(US), null);
    const person = cdr ? safe(() => s.ensurePerson(cdr), null) : null;
    const st = safe(() => s.stanceOf(US), null);
    const reins = safe(() => s.reinsReport(US), []);
    const K = root.CinderKeys && root.CinderKeys.MAP;
    /* a skirmish of a kilometre and more is laid as country, a window of a world (country-scale.ts), whatever district
       style the old plan drew before it; and the biomes' notes were written for the districts ("snow over a grey
       industrial district"), so one that speaks of a district is left out there */
    const country = s.compactLayout === 'country' && s.countryWorld ? s.countryWorld : null;
    const note = s.biome && s.biome.note ? String(s.biome.note).split(/(?<=\.)\s/)[0] : '';
    return {
      time: s.time || 0,
      eyebrow: lower(s.arena && s.arena.problem === 'drawn' ? s.arena.label : s.scenario || s.mode || 'operation').toUpperCase() + (s.map ? ' · ' + s.map.w + ' × ' + s.map.h + ' M' : ''),
      ours: side(US, ours), theirs: side(THEM, theirs),
      when: W.when, where: W.where,
      ground: { style: country ? (country.place ? 'The country round ' + country.place : 'Open country') : s.mapStyle ? cap(lower(s.mapStyle)) : s.biome && s.biome.label ? s.biome.label : 'The ground',
        size: s.map ? s.map.w + ' × ' + s.map.h + ' m' : '',
        note: country && /district/i.test(note) ? '' : note,
        light: lower(s.timeOfDay), weather: W.weather || lower(s.weather), sky: W.sky || lower(s.weather), wind: windFrom(s) },
      situation: { front: W.front, enemy: side(THEM, theirs), enemyLine: theirs && theirs.line || '',
        known: known(s), sections: F.sections.length, men: men.length, vehicles: vehicles.length, droneCrews: F.drones.length,
        ourLine: ours && ours.line || '' },
      mission: { title, terms, objectives: (s.sectors || []).map((p     ) => p.name).filter(Boolean),
        held: (s.sectors || []).filter((p     ) => p.owner === US && p.name).map((p     ) => p.name), minutes: limit,
        sectors: (s.sectors || []).filter((p     ) => p.name).map((p     ) => ({ name: p.name, owner: p.owner, contested: !!p.contested })) },
      execution: { stance: st ? { label: st.label, note: st.note } : null, autoplay: !!s.autoplay,
        own: reins.filter((r     ) => r.reins === 'auto').length, of: reins.length,
        sections: F.sections.map((q     ) => section(s, q)) },
      support: { fires, guns, drones: tally(droneKinds), aircraft, vehicles: tally(vehicles.map(vehicleName)), seats,
        list: vehicles.map((v     ) => ({ id: v.id, name: vehicleName(v), seats: v.seats || 0 })) },
      signals: { family: safe(() => s.callFamilyOf(US), ''),
        commander: cdr ? { name: person && person.name || '', rank: safe(() => s.rankTitle(cdr), cdr.rank || ''), call: safe(() => s.callsign(cdr), ''), alive: !!cdr.alive } : null,
        drones: F.drones.map((q     ) => safe(() => s.squadCallsign(q.key), q.key)) },
      keys: {
        command: [['P', s.autoplay ? 'take command' : 'back to autoplay'], ['1–9', 'a section'], ['drag', 'a box of men'],
          ['right-click', 'the smart order'], ['Space', 'pause'], ['L', 'force'], ['K', 'reins'], ['J', 'fire support']],
        orders: S && S.orderCatalog ? Object.values     (S.orderCatalog).filter((x     ) => x.key_).map((x     ) => [x.key_, lower(x.label)]) : [],
        view: K ? ([['look', 'look through him'], ['take', 'take him over'], ['use', 'use what he looks at'], ['back', 'back']]         )
          .filter(([k]) => K[k]).map(([k, d]) => [K[k].cap, d]) : []
      }
    };
  }

  /* ---- since the field was last returned to ------------------------------------------------------------------------- */
  /* What a commander's update holds, kept as the player goes back to the field: the picture, our men, each section's
     task, who holds each objective, the fire missions left, the vehicles. */
  function snapshot(s     )      {
    const k = known(s), sup = s.support && s.support[US], secs      = {};
    for (const q of forces(s).sections) { const x = section(s, q); secs[q.key] = { name: x.name, text: taskText(x) }; }
    return { sim: s, time: s.time, seen: k ? k.seen : 0, men: k ? k.men : 0,
      ours: standing(s, US).map((u     ) => u.id), secs,
      sectors: (s.sectors || []).filter((p     ) => p.name).map((p     ) => ({ name: p.name, owner: p.owner, contested: !!p.contested })),
      fires: sup && sup.available ? { ...sup.available } : {}, vehicles: ourVehicles(s).map((v     ) => v.id) };
  }
  const whose = (q     )         => (q.contested ? 'contested' : q.owner === US ? 'ours' : q.owner === THEM ? 'theirs' : 'no one\'s yet');
  /* The changes since a snapshot of the same battle, as items: a few words for the paragraph's line, a sentence, and
     the places on the ground they happened (for the marks and the camera). Null for another battle. */
  function since(prev     , s     )      {
    if (!prev || prev.sim !== s || !(s.time >= prev.time)) return null;
    const dt = s.time - prev.time, items        = [], S = SimC(), A = S && S.supportAssets, k = known(s);
    if (k) {
      const fresh = k.marks.filter((m     ) => m.age <= dt + 0.5), near = k.near ? ', around ' + k.near : '';
      if (k.seen && !prev.seen) items.push({ kind: 'contact', short: 'first contact' + (k.near ? ' around ' + k.near : ''),
        text: 'First contact: ' + count(k.seen, 'man', 'men') + ' seen or heard, about ' + k.men + ' counting those not seen' + near + '.', pts: fresh.map(xy) });
      else if (k.seen > prev.seen) items.push({ kind: 'contact', short: 'more of them in the picture',
        text: cap(say(k.seen)) + ' seen or heard now, ' + say(prev.seen) + ' before; about ' + k.men + near + '.', pts: fresh.map(xy) });
      else if (fresh.length) items.push({ kind: 'contact', short: count(fresh.length, 'fresh report'),
        text: cap(count(fresh.length, 'fresh report')) + ' of them' + near + '; about ' + k.men + ' in all.', pts: fresh.map(xy) });
      else if (k.seen < prev.seen) items.push({ kind: 'contact', short: 'the picture thinning',
        text: 'Fewer in the picture: ' + say(k.seen) + ' now, ' + say(prev.seen) + ' before. A report not renewed ages out of it.', pts: [] });
    }
    const byId = new Map          ((s.units || []).map((u     ) => [u.id, u]));
    const down = prev.ours.map((id     ) => byId.get(id)).filter((u     ) => u && !u.alive);
    if (down.length) {
      const names = down.slice(0, 4).map((u     ) => (safe(() => s.ensurePerson(u).name, '') || 'one man') + ' (' + cap(lower(u.squad)) + ')');
      items.push({ kind: 'down', short: say(down.length) + ' of ours down',
        text: cap(count(down.length, 'man', 'men')) + ' of ours down: ' + list(names.concat(down.length > 4 ? [say(down.length - 4) + ' more'] : [])) + '.', pts: down.map(xy) });
    }
    const tasks        = [];
    for (const q of forces(s).sections) {
      const p = prev.secs[q.key]; if (!p) continue;
      const x = section(s, q), now = taskText(x);
      if (now !== p.text) tasks.push({ kind: 'task', short: x.name + ' ' + taskWord(x), text: x.name + ' ' + now + ' (' + p.text + ' before).',
        pts: [x.at, x.task && x.task.at].filter(Boolean) });
    }
    /* several sections on new tasks are one thing to say in the line, each its own row under it */
    if (tasks.length > 1) { tasks[0].short = count(tasks.length, 'section') + ' on new tasks'; for (const t of tasks.slice(1)) t.short = ''; }
    items.push(...tasks);
    for (const p of prev.sectors) {
      const q = (s.sectors || []).find((z     ) => z.name === p.name); if (!q) continue;
      if (whose(q) !== whose(p)) items.push({ kind: 'obj', short: q.name + ' ' + whose(q), text: q.name + ' is ' + whose(q) + ' now (' + whose(p) + ' before).', pts: [xy(q)] });
    }
    const avail = s.support && s.support[US] && s.support[US].available, spent           = [];
    let fired = 0, left = 0;
    for (const key in prev.fires) {
      const was = prev.fires[key] | 0, now = avail ? avail[key] | 0 : was;
      left += now;
      if (now < was) { fired += was - now; spent.push(say(was - now) + ' by ' + (A && A[key] ? A[key].call || low1(A[key].label) : key)); }
    }
    if (fired) items.push({ kind: 'fires', short: count(fired, 'fire mission') + ' fired', text: 'Fire missions fired: ' + list(spent) + '; ' + say(left) + ' left.', pts: [] });
    const vById = new Map          ((s.vehicles || []).map((v     ) => [v.id, v]));
    const lost = prev.vehicles.map((id     ) => vById.get(id)).filter((v     ) => v && v.alive === false);
    if (lost.length) items.push({ kind: 'veh', short: list(tally(lost.map(vehicleName))) + ' lost', text: cap(list(tally(lost.map(vehicleName)))) + ' lost.', pts: lost.map(xy) });
    /* the line leads with what costs or wins: men down, objectives, vehicles, then the picture, the tasks, the fire */
    const RANK      = { down: 0, obj: 1, veh: 2, contact: 3, task: 4, fires: 5 };
    const shorts = items.filter((i) => i.short).sort((a, b) => RANK[a.kind] - RANK[b.kind]).map((i) => i.short);
    return { from: prev.time, to: s.time, dt, items,
      lead: items.length ? 'In ' + span(dt) + ': ' + list(shorts.slice(0, 3)) + (shorts.length > 3 ? ', and more' : '') + '.'
        : 'Quiet for ' + span(dt) + ': nothing new has reached the company.' };
  }

  /* ---- the camera's flight ------------------------------------------------------------------------------------------- */
  /* van Wijk and Nuij, "Smooth and efficient zooming and panning" (2003), as map programs fly (d3's interpolateZoom): from
     a view w0 wide to one w1 wide whose centre is d away (all in the same units), the centre moves along the straight
     line while the view widens and narrows on the path a viewer follows most easily: it rises as it travels and comes
     down on arrival, further the further it goes. rho sets how high; √2 is the paper's choice for maps. Returns S, the
     path's length in the paper's units (the flight's time goes with it), and at(t), t from 0 to 1: u, the share of the
     way along the line, and w, the view's width. */
  function flight(w0        , w1        , d        , rho = Math.SQRT2)      {
    const r2 = rho * rho, r4 = r2 * r2;
    if (!(d > 1e-6 * Math.max(w0, w1))) {
      const S = Math.log(w1 / w0) / rho;
      return { S: Math.abs(S), at: (t        ) => ({ u: t, w: w0 * Math.exp(rho * t * S) }) };
    }
    const b0 = (w1 * w1 - w0 * w0 + r4 * d * d) / (2 * w0 * r2 * d), b1 = (w1 * w1 - w0 * w0 - r4 * d * d) / (2 * w1 * r2 * d);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (r1 - r0) / rho;
    const ch = Math.cosh(r0), sh = Math.sinh(r0);
    return { S, at: (t        ) => { const q = rho * t * S + r0; return { u: (w0 / (r2 * d)) * (ch * Math.tanh(q) - sh), w: (w0 * ch) / Math.cosh(q) }; } };
  }

  /* ---- the brief, as the column shows it ---------------------------------------------------------------------------- */
  function knownText(k     )         {
    if (!k) return 'No picture of them yet.';
    if (!k.seen) return 'Nothing seen or heard of them yet.';
    const also           = [];
    if (k.vehicles) also.push(count(k.vehicles, 'vehicle'));
    if (k.mg) also.push(count(k.mg, 'machine gun'));
    if (k.at) also.push(say(k.at) + ' anti-armour');
    return cap(count(k.seen, 'man', 'men')) + ' seen or heard, about ' + k.men + ' counting those not seen' + (also.length ? '; ' + list(also) : '') +
      '; the latest report ' + (k.age == null ? 'just in' : k.age + ' s ago') + (k.near ? ', around ' + k.near : '') + '.';
  }
  const NAMES      = { since: 'SINCE', ground: 'GROUND', situation: 'SITUATION', mission: 'MISSION', execution: 'EXECUTION',
    support: 'SUPPORT', signals: 'SIGNALS', questions: 'QUESTIONS' };
  /* The paragraphs: each a key, its number and name, a line that stands for it when it is shut, and its body. */
  function beatsOf(b     , sn      )        {
    const G = b.ground, Si = b.situation, M = b.mission, X = b.execution, Sp = b.support, C = b.signals, k = Si.known;
    const p = (t        )         => (t ? '<p>' + t + '</p>' : '');
    const row = (key        , t        )         => '<p class="cb-row" data-k="' + esc(key) + '">' + t + '</p>';
    const out        = [];
    if (sn) out.push({ key: 'since', n: 'SINCE ' + clock(sn.from), lead: sn.lead,
      body: sn.items.length ? sn.items.map((it     , i        ) => row('chg:' + i, esc(it.text))).join('') : p('Nothing has changed that the company knows of.') });

    out.push({ key: 'ground', n: '01 · GROUND',
      lead: G.style + (G.size ? ', ' + G.size : '') + '. ' + cap([G.light, G.sky].filter(Boolean).join(', ')) + '; ' + G.wind + '.',
      body: (G.note ? p(esc(stop(cap(G.note)))) : '') + p(esc(stop(cap([G.light, G.weather].filter(Boolean).join(', '))))) +
        p('North and the wind are drawn on the ground: smoke drifts the way the wind blows.') });

    const force = count(Si.sections, 'section') + ', ' + Si.men + ' men';
    out.push({ key: 'situation', n: '02 · SITUATION',
      lead: (!k || !k.seen ? 'Nothing seen of ' + Si.enemy + ' yet' : 'About ' + k.men + ' of ' + Si.enemy + (k.near ? ' around ' + k.near : '') +
        ', the latest report ' + (k.age == null ? 'just in' : k.age + ' s ago')) + '. We are ' + force + '.',
      body: (Si.front ? p('<i>The front.</i> ' + esc(stop(cap(Si.front)))) : '') +
        p('<i>Enemy.</i> ' + esc(Si.enemy) + '.' + (Si.enemyLine ? ' ' + esc(Si.enemyLine) : '')) +
        p('<i>Known.</i> ' + esc(knownText(k)) + (k && k.seen ? ' Each report is drawn as wide as its error, fainter as it ages: this is what has reached the company commander, not where they are.' : '')) +
        p('<i>Friendly.</i> ' + esc(cap(force)) + (Si.vehicles ? '; ' + count(Si.vehicles, 'vehicle') : '') + (Si.droneCrews ? '; ' + count(Si.droneCrews, 'drone crew') : '') + '.') });

    out.push({ key: 'mission', n: '03 · MISSION',
      lead: M.title + (M.objectives.length ? ': ' + list(M.objectives) : '') + (M.minutes ? ', in ' + M.minutes + ' minutes' : '') + '.',
      body: p(esc(stop(M.terms))) + M.sectors.map((q     , i        ) => row('obj:' + q.name, '<b>' + (i + 1) + '</b>' + esc(q.name) + ' · ' + esc(whose(q)))).join('') });

    /* the plan in one line: the sections by what they are doing ("Alpha, Bravo and Charlie holding; Delta in reserve") */
    const groups = new Map                  ();
    for (const x of X.sections) { const w = taskWord(x); if (!groups.has(w)) groups.set(w, []); groups.get(w) .push(x.name); }
    const gist = [...groups].map(([w, names]) => list(names) + ' ' + w).join('; ');
    const reins = X.autoplay ? 'On autoplay: every section fights under its own commander until you take command (P).'
      : X.of ? (X.own ? cap(say(X.own)) + ' of ' + say(X.of) + ' sections fight under their own commanders (K); the rest wait for your orders.'
        : 'Every section waits for your orders.') : '';
    /* a row a section: its callsign, its name and men standing of those it began with, what it is doing, and the plan it
       is working to (the card's why, less the "Company plan:" the stance has already said); its kind on hover */
    const plan = (why        )         => (!why || why === 'No task' ? '' : why.replace(/^Company plan: /, ''));
    const rows = X.sections.map((x     ) => {
      const w = plan(x.why);
      return '<p class="cb-row" data-k="sec:' + esc(x.key) + '" title="' + esc(cap(x.kind) + ' · ' + x.men + ' of ' + x.initial + ' standing') + '"><b>' +
        esc(x.call) + '</b>' + esc(x.name) + ' ' + x.men + '/' + x.initial + ' · ' + esc(x.what || 'Awaiting orders') + (w ? '<i> · ' + esc(low1(w)) + '</i>' : '') + '</p>';
    }).join('');
    out.push({ key: 'execution', n: '04 · EXECUTION',
      lead: (X.stance ? X.stance.label + '. ' : '') + (gist ? cap(gist) + '.' : 'No sections.'),
      body: p((X.stance ? '<i>Stance.</i> ' + esc(X.stance.label) + ': ' + esc(low1(X.stance.note)) + ' ' : '') + esc(reins)) + rows +
        (X.sections.length ? p('Routes run from each section to its task; FUP is where it forms up out of sight.') : '') });

    const fires = Sp.fires.filter((f     ) => f.n > 0), total = fires.reduce((a        , f     ) => a + f.n, 0);
    const tubes = fires.some((f     ) => f.key === 'mortar' || f.key === 'gun');
    out.push({ key: 'support', n: '05 · SERVICE SUPPORT',
      lead: (total ? cap(count(total, 'fire mission')) + ' to call with J (' + list(fires.map((f     ) => f.call || f.label)) + ')' : 'No fire support') +
        (Sp.list.length ? '; ' + count(Sp.list.length, 'vehicle') + (Sp.seats ? ' with seats for ' + Sp.seats : '') : '') + '.',
      body: p('<i>Fire support (J).</i> ' + esc(fires.length ? cap(fires.map((f     ) => low1(f.label) + (f.call ? ' (' + f.call + ')' : '') + ', ' + count(f.n, 'mission')).join('; ')) : 'None') + '.' +
          (tubes && Sp.guns && Sp.guns.km > 0.1 ? ' The guns fire from ' + Sp.guns.km + ' km ' + Sp.guns.to + '.' : '')) +
        (Sp.drones.length ? p('<i>Drones.</i> ' + esc(cap(list(Sp.drones))) + '.') : '') +
        (Sp.aircraft ? p('<i>Aircraft.</i> ' + esc(cap(count(Sp.aircraft, 'aircraft', 'aircraft'))) + ' over the field.') : '') +
        (Sp.list.length ? p('<i>Vehicles.</i> ' + esc(cap(list(Sp.vehicles))) + (Sp.seats ? '; seats for ' + Sp.seats + ' (U mounts, Y debuses)' : '') + '.') +
          '<div class="cb-chips">' + Sp.list.map((v     ) => '<span class="cb-row" data-k="veh:' + esc(v.id) + '">' + esc(v.name) + '</span>').join('') + '</div>' : '') });

    const cdr = C.commander;
    out.push({ key: 'signals', n: '06 · COMMAND AND SIGNALS',
      lead: cdr ? (cdr.name || 'The company commander') + (cdr.alive ? ' commands' : ' is down') + (cdr.call ? ', on the net as ' + cdr.call : '') + '; the sections report by radio.'
        : 'The sections report by radio.',
      body: (cdr ? p('<i>Company commander.</i> ' + esc([cdr.rank, cdr.name].filter(Boolean).join(' ') || 'unnamed') + (cdr.call ? ', on the net as ' + esc(cdr.call) : '') + (cdr.alive ? '.' : ', down.')) : '') +
        p('<i>Callsigns.</i> ' + esc(C.family || 'Ours') + ' for the sections' + (C.drones.length ? '; the drones ' + esc(list(C.drones)) : '') + '.') +
        p('<i>The net.</i> Leaders report to the company by radio; a dashed red line is a leader the net has lost. RADIO on the top bar plays it; K hands a section to its own commander, or takes it back.') });

    const chips = (rows       )         => rows.map(([k, d]) => '<span><kbd>' + esc(k) + '</kbd>' + esc(d) + '</span>').join('');
    out.push({ key: 'questions', n: 'QUESTIONS?', lead: 'Your controls. The camera goes back to where you had it.',
      body: '<div class="cb-keys"><em>Command</em>' + chips(b.keys.command) + '</div>' +
        (b.keys.orders.length ? '<div class="cb-keys"><em>Orders, then the ground</em>' + chips(b.keys.orders) + '</div>' : '') +
        (b.keys.view.length ? '<div class="cb-keys"><em>In his place</em>' + chips(b.keys.view) + '<span><kbd>?</kbd>every control</span></div>' : '') +
        p('RETURN TO FIELD, or Esc, carries the battle on.') });
    return out;
  }
  function html(b     , sn      , cur         )         {
    const all = beatsOf(b, sn), on = all.some((x) => x.key === cur) ? cur : all[0].key;
    const cdr = b.signals.commander;
    const lead = esc(b.ours) + ' against ' + esc(b.theirs) + '.' + (b.when ? ' ' + esc(b.when) + (b.where ? ', ' + esc(b.where) : '') + '.' : '');
    const by = (cdr && (cdr.rank || cdr.name) ? 'Orders by ' + [cdr.rank, cdr.name].filter(Boolean).join(' ') : 'Orders') + ' · ' + clock(b.time);
    return '<h2>' + esc(b.mission.title) + '.</h2><p class="cb-lead">' + lead + '</p><p class="cb-by">' + esc(by) + '</p>' +
      '<ol class="cb-beats">' + all.map((x) => '<li class="cb-beat' + (x.key === on ? ' on' : '') + '" data-beat="' + x.key + '">' +
        '<button type="button" class="cb-h" data-beat="' + x.key + '"><span class="n">' + esc(x.n) + '</span><span class="t">' + esc(x.lead) + '</span></button>' +
        '<div class="cb-body">' + x.body + '</div></li>').join('') + '</ol>' +
      '<div class="cb-nav"><button type="button" data-step="-1" title="The last paragraph (←)">←</button><span class="cb-pips">' +
      all.map((x) => '<i data-beat="' + x.key + '"' + (x.key === on ? ' class="on"' : '') + '></i>').join('') +
      '</span><button type="button" class="cb-next" data-step="1" title="The next paragraph (→ or Space)">→</button></div>';
  }
  root.CinderBrief = { read, html, beatsOf, knownText, vehicleName, windFrom, since, snapshot, flight, taskText };

  /* ---- the page ------------------------------------------------------------------------------------------------------ */
  if (typeof document === 'undefined' || !document.getElementById) return;
  const box = document.getElementById('briefing'), found = box && box.querySelector('.brief'), closeBtn = document.getElementById('closeBrief');
  if (!box || !found || !closeBtn) return;
  const panel = found               , overlay = box               , closer = closeBtn               ;
  panel.classList.add('cb'); overlay.classList.add('cb-dock');
  /* the page's own list items (style.css) are pale, 10 px and ringed for the dark panels: the paragraphs take the light
     column's colour and size instead, and no ring */
  const css = document.createElement('style');
  css.textContent = `
body #briefing.cb-dock{background:none;backdrop-filter:none;-webkit-backdrop-filter:none;pointer-events:none;display:block}
#briefing .brief.cb{pointer-events:auto;position:absolute;left:10px;top:52px;bottom:70px;width:min(392px,40vw);max-height:none;margin:0;padding:14px 16px 10px;overflow:hidden;display:flex;flex-direction:column}
#briefing .cb-main{flex:1 1 auto;min-height:0;overflow:auto;margin:0 -8px 0 0;padding:0 8px 0 0;scrollbar-width:thin}
#briefing .brief.cb h2{font-size:22px;line-height:1.15;margin:6px 0 4px}
#briefing .cb-lead{margin:0;font-size:11px;line-height:1.5;opacity:.85}
#briefing .cb-by{margin:5px 0 8px;font:600 8.5px/1.4 ui-monospace,Consolas,monospace;letter-spacing:.1em;text-transform:uppercase;opacity:.6}
#briefing ol.cb-beats{list-style:none;margin:0;padding:0}
#briefing .cb-beat{border-left:2px solid transparent;padding:0 0 0 9px;margin:0 0 1px;color:inherit;font-size:inherit}
#briefing .cb-beat::before{content:none}
#briefing .cb-beat.on{border-left-color:currentColor}
#briefing .cb-h{display:block;width:100%;text-align:left;background:none;border:0;color:inherit;padding:5px 0;cursor:pointer;font:inherit}
#briefing .cb-h .n{display:block;font:600 8.5px/1.3 ui-monospace,Consolas,monospace;letter-spacing:.14em;opacity:.6}
#briefing .cb-h .t{display:block;font-size:12px;line-height:1.38;margin-top:2px}
#briefing .cb-beat:not(.on) .cb-h{opacity:.55}
#briefing .cb-beat:not(.on) .cb-h:hover{opacity:.9}
#briefing .cb-beat:not(.on) .cb-body{display:none}
#briefing .cb-body{font-size:11px;line-height:1.5;padding:0 0 8px}
#briefing .cb-body p{margin:4px 0 0}
#briefing .cb-body i{font-style:normal;font-weight:600}
#briefing .cb-row{padding:2px 5px;margin:2px -5px 0;border-radius:3px;cursor:pointer}
#briefing .cb-row:hover{background:rgba(127,140,150,.2)}
#briefing .cb-row b{font:600 8.5px/1 ui-monospace,Consolas,monospace;letter-spacing:.08em;margin-right:5px}
#briefing .cb-row i{font-weight:400;opacity:.75}
#briefing .cb-chips{display:flex;flex-wrap:wrap;gap:3px 6px;margin-top:5px}
#briefing .cb-chips .cb-row{margin:0;border:1px solid rgba(127,140,150,.45)}
#briefing .cb-keys{display:flex;flex-wrap:wrap;align-items:center;gap:3px 10px;font-size:10.5px;line-height:1.5;margin:4px 0 0}
#briefing .cb-keys em{flex:0 0 100%;font:600 8px/1 ui-monospace,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;font-style:normal;opacity:.6;margin-top:5px}
#briefing .cb-keys kbd{font:600 9.5px/1 ui-monospace,Consolas,monospace;padding:2px 5px;border:1px solid currentColor;border-radius:3px;margin-right:4px;opacity:.8}
#briefing .cb-nav{display:flex;align-items:center;gap:8px;margin:8px 0 8px;flex:0 0 auto}
#briefing .cb-nav button{background:none;border:1px solid currentColor;color:inherit;font:600 9px/1 ui-monospace,Consolas,monospace;letter-spacing:.1em;padding:8px 10px;cursor:pointer;opacity:.85}
#briefing .cb-nav button:disabled{opacity:.25;cursor:default}
#briefing .cb-nav .cb-next{margin-left:auto}
#briefing .cb-pips{display:flex;gap:5px}
#briefing .cb-pips i{width:6px;height:6px;border-radius:50%;border:1px solid currentColor;opacity:.45}
#briefing .cb-pips i.on{background:currentColor;opacity:.9}
#briefing .cb-foot{display:flex;gap:8px;align-items:stretch;flex:0 0 auto}
#briefing .cb-foot button{margin:0}
#briefing #briefControls{background:none;border:1px solid currentColor;color:inherit;font:600 8px/1 ui-monospace,Consolas,monospace;letter-spacing:.12em;padding:10px 12px;cursor:pointer;opacity:.8}
@media (max-width:760px){#briefing .brief.cb{left:0;right:0;width:auto;top:auto;bottom:0;height:52vh}}`;
  document.head.appendChild(css);
  const eyebrow = panel.querySelector('.eyebrow');
  const main = document.createElement('div'); main.className = 'cb-main';
  const foot = document.createElement('div'); foot.className = 'cb-foot';
  const controls = document.createElement('button');
  controls.id = 'briefControls'; controls.type = 'button'; controls.textContent = 'EVERY CONTROL  ?';
  controls.title = 'The controls sheet: every key and button, and what each does';
  controls.onclick = () => { const h = document.getElementById('cmdHelp'); if (h) h.classList.add('on'); };
  for (const n of [...panel.children]) if (n !== eyebrow && n !== closeBtn) n.remove();
  panel.appendChild(main); foot.append(controls, closeBtn); panel.appendChild(foot);

  const st      = { sim: null, b: null, sn: null, beats: [], beat: 'ground', last: '', at: 0, hot: '', R: null, cam: null, touched: false, fol: null };
  let last      = null, running = false, F      = null;
  const shown = ()          => !overlay.classList.contains('hidden');
  /* the camera is the map's only while nobody is looking through a man's eyes and no film fills the screen */
  const mapView = ()          => !(root.CinderPOV && root.CinderPOV.active && root.CinderPOV.active()) &&
    !(root.CinderAirView && root.CinderAirView.full && root.CinderAirView.full());
  const live = (q     )          => !!q && isFinite(q.x) && isFinite(q.y);
  const secs = (s     )        => forces(s).sections.map((q     ) => section(s, q)).filter((x     ) => x.at);
  const cdrOf = (s     )      => { const c = safe(() => s.companyCommander(US), null); return c && c.alive ? c : null; };
  const secR = (s     )         => s.sectorRadius || 12;

  /* ---- the camera ---- */
  /* The part of the screen the battle shows: right of the column, left of any panel, between the top bar and the cards
     (each edge found by asking the page what is under a point, walking in from the side until it is the battle). */
  function free()      {
    const r = panel.getBoundingClientRect(), left = shown() && r.width ? r.right : 0;
    const battle = (x        , y        )          => {
      const e      = document.elementFromPoint(x, y);
      return !e || e.id === 'battlefield' || e === document.body || e === document.documentElement;
    };
    /* from the right: the leftmost edge of anything in the right half of the row. Not the first battle pixel met, which
       is the gutter outside the panels (a free part reaching under them, 6 Dec 2026) */
    let x0 = left + 24, x1 = W - 24;
    for (const f of [0.32, 0.5, 0.68]) {
      const y = H * f;
      for (let x = W - 6; x > Math.max(x0 + 240, W * 0.5); x -= 14) if (!battle(x, y)) x1 = Math.min(x1, x - 18);
    }
    const cx = (x0 + x1) / 2;
    let y0 = 6; while (y0 < H * 0.3 && !battle(cx, y0)) y0 += 8;
    let y1 = H - 6; while (y1 > H * 0.7 && !battle(cx, y1)) y1 -= 8;
    y0 += 18; y1 -= 18;
    if (x1 - x0 < 220 || y1 - y0 < 160) return { x: left, y: 0, w: W - left, h: H };
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  /* a ground point put at the free part's centre at a zoom, as g.focus and glass.ts put one at the screen's */
  function place(L     , z        , R     )       {
    zoom = z; pan.x = 0; pan.y = 0;
    const p = project(L.x, L.y, 0);
    pan.x = R.x + R.w / 2 - p.x; pan.y = R.y + R.h / 2 - p.y;
  }
  /* the ground drawn at a screen point, reading the projection as a linear map near a point (exact on flat ground) */
  function groundAt(sx        , sy        , near     )      {
    const o = project(near.x, near.y, 0), ex = project(near.x + 10, near.y, 0), ey = project(near.x, near.y + 10, 0);
    const a = (ex.x - o.x) / 10, b = (ey.x - o.x) / 10, c = (ex.y - o.y) / 10, d = (ey.y - o.y) / 10, det = a * d - b * c;
    if (!det) return { x: near.x, y: near.y };
    const u = sx - o.x, v = sy - o.y;
    return { x: near.x + (d * u - b * v) / det, y: near.y + (a * v - c * u) / det };
  }
  const MIN_SPAN = 150;   // m: the least ground a paragraph shows, so one man is not blown up to fill the view
  const LABEL = 150;      // px: the marks' labels are written to the right of them, at one size whatever the zoom
  /* The view that holds a set of places: their box on the screen now, grown to fill the free part less the labels'
     width, within the zoom the wheel allows. project() is linear in the zoom, so the box grows with it (by f) while the
     labels do not: the box is put LABEL/2 left of the free part's centre, which here is (LABEL/2)/f pixels. */
  function framing(pts0       )      {
    const pts = pts0.filter(live);
    if (!pts.length || typeof project !== 'function') return null;
    const cx = pts.reduce((a        , q     ) => a + q.x, 0) / pts.length, cy = pts.reduce((a        , q     ) => a + q.y, 0) / pts.length, h = MIN_SPAN / 2;
    const all = pts.concat([{ x: cx - h, y: cy - h }, { x: cx + h, y: cy + h }, { x: cx - h, y: cy + h }, { x: cx + h, y: cy - h }]);
    const R = free();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const q of all) { const p = project(q.x, q.y, 0); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const lab = Math.min(LABEL, R.w * 0.25);
    const f0 = Math.min((R.w * 0.9 - lab) / Math.max(1, x1 - x0), (R.h * 0.78) / Math.max(1, y1 - y0));
    const lim = typeof root.zoomLimits === 'function' ? root.zoomLimits() : null;
    const z = lim ? Math.max(lim.min, Math.min(lim.max, zoom * f0)) : zoom * f0, f = z / zoom;
    const c = groundAt((x0 + x1) / 2 + lab / 2 / f, (y0 + y1) / 2, { x: cx, y: cy });
    return { x: c.x, y: c.y, zoom: z };
  }
  /* the view a saved camera had, as a ground point at the free part's centre, a zoom, and its pan to end on exactly */
  function viewOf(cam     )      {
    const R = free(), z = zoom, px = pan.x, py = pan.y;
    zoom = cam.zoom; pan.x = cam.pan.x; pan.y = cam.pan.y;
    const L = unproject(R.x + R.w / 2, R.y + R.h / 2);
    zoom = z; pan.x = px; pan.y = py;
    return { x: L.x, y: L.y, zoom: cam.zoom, pan: { x: cam.pan.x, y: cam.pan.y } };
  }
  function stopFlight()       { if (F) { cancelAnimationFrame(F.raf); F = null; } }
  /* The flight: the ground point at the free part's centre moves along the line from here to there while the view
     widens and narrows on flight()'s path; the time goes with the path's length. The start is where the camera is now
     and the end where it was asked to be, to the pixel: what place() misses at either end (a slope, the unprojected
     point) is blended out over the flight. */
  function fly(to     , ms         )       {
    stopFlight();
    if (!to || !live(to) || !mapView() || typeof project !== 'function' || typeof scale !== 'function') return;
    const R = st.R = free(), c = { x: R.x + R.w / 2, y: R.y + R.h / 2 };
    const z0 = zoom, k0 = scale(), L0 = unproject(c.x, c.y);
    if (!live(L0)) return;
    const a = project(L0.x, L0.y, 0), b = project(to.x, to.y, 0), d = Math.hypot(b.x - a.x, b.y - a.y) / k0;
    const w0 = R.w / k0, w1 = (R.w / k0) * (z0 / to.zoom), path = flight(w0, w1, d);
    const from = { x: pan.x, y: pan.y };
    place(L0, z0, R); const d0 = { x: from.x - pan.x, y: from.y - pan.y };
    let d1 = { x: 0, y: 0 };
    if (to.pan) { place(to, to.zoom, R); d1 = { x: to.pan.x - pan.x, y: to.pan.y - pan.y }; }
    zoom = z0; pan.x = from.x; pan.y = from.y;
    const lim = typeof root.zoomLimits === 'function' ? root.zoomLimits() : null;
    const T = ms || Math.max(550, Math.min(1800, 520 + 420 * Math.abs(path.S))), t0 = performance.now(), me      = {};
    const tick = (now        )       => {
      if (F !== me) return;
      const t = Math.min(1, (now - t0) / T), e = t * t * t * (t * (t * 6 - 15) + 10), q = path.at(e);
      let z = z0 * (w0 / q.w);
      if (lim && t < 1) z = Math.max(lim.min * 0.8, z);
      place({ x: L0.x + (to.x - L0.x) * q.u, y: L0.y + (to.y - L0.y) * q.u }, t < 1 ? z : to.zoom, R);
      pan.x += d0.x * (1 - e) + d1.x * e; pan.y += d0.y * (1 - e) + d1.y * e;
      if (t < 1) me.raf = requestAnimationFrame(tick); else F = null;
    };
    F = me; me.raf = requestAnimationFrame(tick);
  }

  /* ---- where each paragraph looks ---- */
  const WHERE      = {
    since: (s     )        => { const p = st.sn ? st.sn.items.reduce((a       , i     ) => a.concat(i.pts), []) : []; return p.length ? p : secs(s).map((x) => x.at); },
    ground: (s     )        => [{ x: 0, y: 0 }, { x: s.map.w, y: 0 }, { x: s.map.w, y: s.map.h }, { x: 0, y: s.map.h }],
    situation: (s     )        => { const k = known(s), m = k ? k.marks.map(xy) : []; return secs(s).map((x) => x.at).concat(m.length ? m : (s.sectors || []).map(xy)); },
    mission: (s     )        => (s.sectors || []).map(xy).concat(secs(s).map((x) => x.at)),
    execution: (s     )        => secs(s).reduce((a       , x     ) => a.concat([x.at, x.task && x.task.at, x.task && x.task.via]), []),
    support: (s     )        => ourVehicles(s).map(xy).concat(secs(s).map((x) => x.at)),
    signals: (s     )        => { const c = cdrOf(s); return secs(s).map((x) => x.leader).concat(c ? [xy(c)] : []); }
  };
  const inMap = (s     , pts       )        => pts.filter((q) => live(q) && q.x >= -1 && q.y >= -1 && q.x <= s.map.w + 1 && q.y <= s.map.h + 1);
  /* a line under a paragraph points at one thing: a section (where it is and where it is going), an objective, a
     vehicle, a change */
  function pointsOf(k        )        {
    const s = st.sim, i = k.indexOf(':'), kind = k.slice(0, i), id = k.slice(i + 1);
    if (!s) return [];
    if (kind === 'sec') { const q = (s.squads || []).find((q     ) => q.key === id), x = q && section(s, q); return x ? [x.at, x.task && x.task.at, x.task && x.task.via] : []; }
    if (kind === 'obj') return (s.sectors || []).filter((q     ) => q.name === id).map(xy);
    if (kind === 'veh') return (s.vehicles || []).filter((v     ) => String(v.id) === id).map(xy);
    if (kind === 'chg') { const it = st.sn && st.sn.items[+id]; return it ? it.pts : []; }
    return [];
  }

  /* ---- the column ---- */
  function objective()      {
    const t = document.querySelector('.objective-title>div'), sm = document.querySelector('.objective-title small');
    const first = t && t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.textContent : '';
    return { title: String(first || '').trim(), small: sm ? String(sm.textContent || '').trim() : '' };
  }
  /* the column stands between the top bar and the cards along the foot. The shell moves the header's contents into its
     own fixed bar (#uiTop) and folds the header away, so the lower edge of whichever is showing is the top */
  function fit()       {
    let top = 0;
    for (const sel of ['#uiTop', 'header']) {
      const e = document.querySelector(sel), r = e ? e.getBoundingClientRect() : null;
      if (r && r.height > 0 && r.top < innerHeight * 0.3) top = Math.max(top, r.bottom);
    }
    const ft = document.querySelector('footer'), foot0 = ft ? ft.getBoundingClientRect().top : innerHeight;
    panel.style.top = Math.round(Math.max(8, Math.min(innerHeight * 0.3, top + 8))) + 'px';
    panel.style.bottom = Math.round(Math.max(8, Math.min(innerHeight * 0.3, innerHeight - (foot0 > 0 ? foot0 : innerHeight) + 8))) + 'px';
  }
  function fill()       {
    const s = root.sim; if (!s || !s.map) return;
    st.sim = s; st.b = read(s, { objective: objective() }); st.sn = since(last, s);
    st.beats = beatsOf(st.b, st.sn);
    /* back in the same battle with something new, the update comes first; with nothing new, the paragraph left last */
    const quiet = st.sn && !st.sn.items.length;
    st.beat = st.sn && !quiet ? 'since' : quiet && st.beats.some((x     ) => x.key === st.last) ? st.last : st.beats[0].key;
    if (eyebrow) eyebrow.textContent = 'COMMANDER\'S BRIEF / ' + st.b.eyebrow;
    main.innerHTML = html(st.b, st.sn, st.beat);
    const old = panel.querySelector(':scope>.cb-nav'); if (old) old.remove();
    const nav = main.querySelector('.cb-nav'); if (nav) panel.insertBefore(nav, foot);
    fit();
  }
  function go(key        )       {
    const i = st.beats.findIndex((x     ) => x.key === key); if (i < 0) return;
    st.beat = key; st.at = performance.now(); st.hot = '';
    for (const li of main.querySelectorAll('.cb-beat')) li.classList.toggle('on', li.getAttribute('data-beat') === key);
    for (const pip of panel.querySelectorAll('.cb-pips i')) pip.classList.toggle('on', pip.getAttribute('data-beat') === key);
    const next = st.beats[i + 1], nb = panel.querySelector('.cb-next')                            , pb = panel.querySelector('[data-step="-1"]')                            ;
    if (nb) nb.textContent = next ? '→ ' + NAMES[next.key] : 'RETURN TO FIELD →';
    if (pb) pb.disabled = i === 0;
    const li = main.querySelector('.cb-beat.on')                      ; if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest' });
    if (!st.sim) return;
    if (key === 'questions') { if (st.cam && !st.touched) fly(viewOf(st.cam)); return; }
    const to = framing(inMap(st.sim, (WHERE[key] ? WHERE[key](st.sim) : []).filter(live)));
    if (to) fly(to);
  }
  function step(d        )       {
    const i = st.beats.findIndex((x     ) => x.key === st.beat), n = st.beats.length;
    if (d === 1 && i === n - 1) { closer.click(); return; }   // on from the last paragraph: back to the field
    const j = d === 99 ? n - 1 : d === -99 ? 0 : Math.max(0, Math.min(n - 1, i + d));
    if (j !== i) go(st.beats[j].key);
  }

  /* ---- opening and closing ---- */
  /* the help button pauses the battle (game.ts); the brief remembers whether it was running, where the camera was and
     whom the Director was following (its follow would pull the camera every frame), and is built before it shows */
  document.addEventListener('click', (e     ) => {
    if (!(e.target && e.target.closest && e.target.closest('#help')) || shown()) return;
    running = typeof paused !== 'undefined' && !paused;
    st.cam = { zoom, pan: { x: pan.x, y: pan.y } }; st.touched = false;
    const D = root.CinderDirectorUI && root.CinderDirectorUI.UI;
    st.fol = D ? D.follow : null; if (D) D.follow = null;
    try { fill(); } catch (err) { console.error('brief', err); }
    requestAnimationFrame(() => { if (shown()) go(st.beat); });
  }, true);
  function closed()       {
    const flying = !!F; stopFlight();
    if (st.sim) last = safe(() => snapshot(st.sim), null);
    st.last = st.beat; st.hot = '';
    const D = root.CinderDirectorUI && root.CinderDirectorUI.UI;
    if (D && D.follow == null && st.fol != null) D.follow = st.fol;
    st.fol = null;
    /* the camera goes back to where the player had it, unless he has moved it himself since */
    if (st.cam && (flying || !st.touched)) fly(viewOf(st.cam), 420);
    st.cam = null;
    if (running && typeof paused !== 'undefined' && paused) { paused = false; if (typeof sync === 'function') sync(); }
    running = false;
  }
  closeBtn.addEventListener('click', closed);
  /* the brief's keys while it is up: → Space PageDown on, ← PageUp back, Home End, Esc away. Added after game.ts's own
     listener, but in the capture phase, so the battle never sees them (Space would unpause it, the arrows pan) */
  addEventListener('keydown', (e     ) => {
    if (!shown() || (e.target && e.target.matches && e.target.matches('input,select,textarea'))) return;
    const k = e.code;
    if (k === 'Escape') { overlay.classList.add('hidden'); closed(); return; }
    const d = k === 'ArrowRight' || k === 'Space' || k === 'PageDown' ? 1 : k === 'ArrowLeft' || k === 'PageUp' ? -1 : k === 'Home' ? -99 : k === 'End' ? 99 : 0;
    if (!d) { if (/^Key[WASDQE]$/.test(k)) { st.touched = true; stopFlight(); } return; }
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat) step(d);
  }, true);
  addEventListener('wheel', () => { if (shown()) { st.touched = true; stopFlight(); } }, { capture: true, passive: true });
  addEventListener('mousedown', (e     ) => { if (shown() && e.target && e.target.id === 'battlefield') { st.touched = true; stopFlight(); } }, true);
  panel.addEventListener('mouseover', (e     ) => { const r = e.target && e.target.closest && e.target.closest('[data-k]'); st.hot = r ? r.getAttribute('data-k') : ''; });
  panel.addEventListener('mouseleave', () => { st.hot = ''; });
  panel.addEventListener('click', (e     ) => {
    const t = e.target; if (!t || !t.closest) return;
    const h = t.closest('.cb-h'); if (h) { go(h.getAttribute('data-beat')); h.blur(); return; }
    const b = t.closest('[data-step]'); if (b) { step(+b.getAttribute('data-step')); b.blur(); return; }
    const r = t.closest('[data-k]'); if (r && st.sim) { const to = framing(inMap(st.sim, pointsOf(r.getAttribute('data-k')).filter(live))); if (to) fly(to); }
  });
  addEventListener('resize', () => { if (shown()) fit(); });

  /* ---- the marks on the ground ---- */
  /* the colours over a dark edge and labels on a dark plate: the same marks read on the dark 2D map and on the 3D
     view's snow (white lines alone vanished on it, 6 Dec 2026) */
  const COL      = { us: '#55b4ff', them: '#ff6b4f', obj: '#ffd25e', ground: '#f4f0e4', edge: 'rgba(6,10,12,.85)', plate: 'rgba(8,12,14,.74)' };
  /* the family written out: a canvas drops a font with var() in it without a word (Same keys 7.295) */
  const FONT = '600 11px ui-monospace, Consolas, Menlo, monospace';
  const rgba = (hex        , a        )         => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
  const sp = (v     , q     )      => v.project(q.x, q.y, 0);
  /* a line on the ground in short pieces, so it lies over the hills rather than through them */
  function dense(pts       , step        )        {
    const out        = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
      for (let j = 1; j <= n; j++) out.push({ x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n });
    }
    return out;
  }
  function trace(ctx     , v     , pts       )       { ctx.beginPath(); pts.forEach((q, i) => { const p = sp(v, q); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); }
  function ring(ctx     , v     , x        , y        , r        )       {
    const pts        = []; for (let i = 0; i <= 32; i++) { const a = (i / 32) * Math.PI * 2; pts.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r }); }
    trace(ctx, v, pts); ctx.closePath();
  }
  function head(ctx     , a     , b     , size        )       {
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / l, uy = (b.y - a.y) / l;
    ctx.beginPath(); ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - ux * size - uy * size * 0.55, b.y - uy * size + ux * size * 0.55);
    ctx.lineTo(b.x - ux * size + uy * size * 0.55, b.y - uy * size - ux * size * 0.55); ctx.closePath();
    ctx.save(); ctx.lineWidth = 1.2; ctx.strokeStyle = COL.edge; ctx.stroke(); ctx.restore(); ctx.fill();
  }
  function tag(ctx     , text        , x        , y        , col        , align         )       {
    ctx.font = FONT; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(text).width, l = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    ctx.fillStyle = COL.plate; ctx.fillRect(l - 4, y - 8, w + 8, 16); ctx.fillStyle = col; ctx.fillText(text, x, y);
  }
  /* the path drawn: its colour over the dark edge, a little wider */
  function ink(ctx     )       {
    ctx.save(); ctx.lineWidth += 2.4; ctx.strokeStyle = COL.edge; ctx.globalAlpha *= 0.7; ctx.stroke(); ctx.restore();
    ctx.stroke();
  }
  /* our sections as the map symbol draws a friendly infantry unit: a frame, crossed */
  function infantry(ctx     , p     , on         )       {
    const w = on ? 26 : 21, h = on ? 16 : 13;
    ctx.save(); ctx.lineWidth = on ? 2.6 : 1.6; ctx.strokeStyle = COL.us; ctx.fillStyle = 'rgba(6,10,12,.5)';
    ctx.fillRect(p.x - w / 2, p.y - h / 2, w, h); ctx.strokeRect(p.x - w / 2, p.y - h / 2, w, h);
    ctx.beginPath(); ctx.moveTo(p.x - w / 2, p.y - h / 2); ctx.lineTo(p.x + w / 2, p.y + h / 2); ctx.moveTo(p.x + w / 2, p.y - h / 2); ctx.lineTo(p.x - w / 2, p.y + h / 2); ink(ctx);
    ctx.restore();
  }
  function unit(ctx     , v     , x     , on         , word        )       {
    if (!x.at) return; const p = sp(v, x.at);
    infantry(ctx, p, on); tag(ctx, x.call + (word ? ' · ' + word.toUpperCase() : ''), p.x + (on ? 17 : 15), p.y, COL.us);
  }
  /* a vehicle: a frame with tracks (an oval) or wheels (two rings) */
  function vehicle(ctx     , p     , wheeled         , on         )       {
    const w = on ? 24 : 20, h = on ? 13 : 11;
    ctx.save(); ctx.lineWidth = on ? 2.4 : 1.5; ctx.strokeStyle = COL.us; ctx.fillStyle = 'rgba(6,10,12,.5)';
    ctx.fillRect(p.x - w / 2, p.y - h / 2, w, h); ctx.strokeRect(p.x - w / 2, p.y - h / 2, w, h); ctx.beginPath();
    if (wheeled) { ctx.arc(p.x - w / 4, p.y, 2.2, 0, Math.PI * 2); ctx.moveTo(p.x + w / 4 + 2.2, p.y); ctx.arc(p.x + w / 4, p.y, 2.2, 0, Math.PI * 2); }
    else ctx.ellipse(p.x, p.y, w * 0.32, h * 0.26, 0, 0, Math.PI * 2);
    ink(ctx); ctx.restore();
  }
  /* a report: a ring as wide as its error on the ground, dashed for one only heard, a diamond for a vehicle, fainter as
     it ages (the picture lets a report go after a minute or two unless it is renewed) */
  function report(ctx     , v     , r     )       {
    ctx.save(); ctx.globalAlpha *= Math.max(0.25, 1 - r.age / 90);
    ctx.strokeStyle = COL.them; ctx.fillStyle = rgba(COL.them, 0.12); ctx.lineWidth = 1.4;
    if (r.sound) ctx.setLineDash([4, 4]);
    ring(ctx, v, r.x, r.y, Math.max(3, r.spread)); ctx.fill(); ink(ctx); ctx.setLineDash([]);
    const p = sp(v, r); ctx.fillStyle = COL.them; ctx.beginPath();
    if (r.vehicle) { ctx.moveTo(p.x, p.y - 7); ctx.lineTo(p.x + 7, p.y); ctx.lineTo(p.x, p.y + 7); ctx.lineTo(p.x - 7, p.y); ctx.closePath(); ink(ctx); }
    else { ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  /* Liang and Barsky's clip of a segment to the map's rectangle */
  function clip(a     , b     , w        , h        )               {
    let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y, P = [-dx, dx, -dy, dy], Q = [a.x, w - a.x, a.y, h - a.y];
    for (let i = 0; i < 4; i++) {
      if (P[i] === 0) { if (Q[i] < 0) return null; continue; }
      const r = Q[i] / P[i];
      if (P[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [{ x: a.x + dx * t0, y: a.y + dy * t0 }, { x: a.x + dx * t1, y: a.y + dy * t1 }];
  }
  /* the wind across the whole ground: lines along the air's velocity, their dashes running with it */
  function windField(ctx     , s     , v     , now        )       {
    const w = s.wind; if (!w || !(w.speed > 0.5)) return;
    const M = s.map, l = Math.hypot(w.x, w.y) || 1, ux = w.x / l, uy = w.y / l, L = Math.hypot(M.w, M.h);
    ctx.save(); ctx.strokeStyle = rgba(COL.ground, 0.5); ctx.fillStyle = rgba(COL.ground, 0.65); ctx.lineWidth = 1.4;
    for (let i = -3; i <= 3; i++) {
      const o = { x: M.w / 2 - (uy * i * L) / 7, y: M.h / 2 + (ux * i * L) / 7 };
      const seg = clip({ x: o.x - ux * L, y: o.y - uy * L }, { x: o.x + ux * L, y: o.y + uy * L }, M.w, M.h); if (!seg) continue;
      const pts = dense(seg, 25); if (pts.length < 2) continue;
      ctx.setLineDash([18, 26]); ctx.lineDashOffset = -(((now / 1000) * (10 + 6 * w.speed)) % 44);
      trace(ctx, v, pts); ink(ctx); ctx.setLineDash([]);
      head(ctx, sp(v, pts[pts.length - 2]), sp(v, pts[pts.length - 1]), 8);
    }
    ctx.restore();
  }
  /* north, wherever the view is turned, and the wind in words, in the free part's corner */
  function compass(ctx     , s     , v     )       {
    const R = st.R; if (!R) return;
    const c = { x: R.x + 30, y: R.y + 30 }, m = { x: s.map.w / 2, y: s.map.h / 2 }, o = sp(v, m), n = sp(v, { x: m.x, y: m.y - 50 });
    const l = Math.hypot(n.x - o.x, n.y - o.y) || 1, dx = (n.x - o.x) / l, dy = (n.y - o.y) / l;
    ctx.save(); ctx.strokeStyle = COL.ground; ctx.fillStyle = COL.ground; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(c.x, c.y, 17, 0, Math.PI * 2); ink(ctx);
    const tip = { x: c.x + dx * 15, y: c.y + dy * 15 };
    ctx.beginPath(); ctx.moveTo(c.x - dx * 11, c.y - dy * 11); ctx.lineTo(tip.x, tip.y); ink(ctx); head(ctx, c, tip, 7);
    tag(ctx, 'N', c.x + dx * 27, c.y + dy * 27, COL.ground, 'center');
    const w = s.wind;
    if (w && w.speed > 0.5) tag(ctx, 'WIND ' + Math.round(w.speed) + ' M/S FROM THE ' + SHORT[toK({ x: -w.x, y: -w.y })], c.x - 17, c.y + 36, COL.ground);
    ctx.restore();
  }
  const DASH      = { SUPPORT: [9, 5], RESERVE: [2, 6], WITHDRAW: [12, 4, 2, 4] };
  /* a section's route: from where it stands, by its forming-up point, to its task; a held place is ringed */
  function route(ctx     , v     , x     , on         )       {
    const t = x.task, pts = dense([x.at].concat(t.via ? [t.via] : [], [t.at]), 10);
    ctx.save(); ctx.strokeStyle = COL.us; ctx.fillStyle = COL.us; ctx.lineWidth = on ? 3.2 : 2; ctx.setLineDash(DASH[t.type] || []);
    trace(ctx, v, pts); ink(ctx); ctx.setLineDash([]);
    if (t.type === 'DEFEND' || t.type === 'SECURE') { ring(ctx, v, t.at.x, t.at.y, 9); ink(ctx); }
    else if (pts.length > 1) head(ctx, sp(v, pts[pts.length - 2]), sp(v, pts[pts.length - 1]), on ? 12 : 9);
    if (t.via && t.via.fup) { const f = sp(v, t.via); ctx.beginPath(); ctx.arc(f.x, f.y, 4, 0, Math.PI * 2); ink(ctx); tag(ctx, 'FUP', f.x + 7, f.y, COL.us); }
    ctx.restore();
  }
  const DRAW      = {
    since(ctx     , s     , v     , now        , hot        )       {
      const sn = st.sn; if (!sn) return;
      sn.items.forEach((it     , i        ) => {
        const on = hot === 'chg:' + i, col = it.kind === 'contact' ? COL.them : it.kind === 'obj' ? COL.obj : COL.us;
        for (const q of it.pts) {
          if (!live(q)) continue;
          const p = sp(v, q), ph = (now / 1100 + i * 0.17) % 1;
          ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = on ? 2.6 : 1.6;
          ctx.globalAlpha *= 1 - ph; ctx.beginPath(); ctx.arc(p.x, p.y, 6 + ph * 20, 0, Math.PI * 2); ink(ctx); ctx.restore();
          ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2;
          if (it.kind === 'down') { ctx.beginPath(); ctx.moveTo(p.x - 5, p.y); ctx.lineTo(p.x + 5, p.y); ctx.moveTo(p.x, p.y - 5); ctx.lineTo(p.x, p.y + 5); ink(ctx); }
          else { ctx.beginPath(); ctx.arc(p.x, p.y, on ? 4 : 3, 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
        }
      });
    },
    ground(ctx     , s     , v     , now        )       {
      const M = s.map;
      ctx.save(); ctx.strokeStyle = rgba(COL.ground, 0.55); ctx.lineWidth = 1.2; ctx.setLineDash([6, 6]);
      trace(ctx, v, dense([{ x: 0, y: 0 }, { x: M.w, y: 0 }, { x: M.w, y: M.h }, { x: 0, y: M.h }, { x: 0, y: 0 }], 20)); ink(ctx); ctx.restore();
      windField(ctx, s, v, now);
      ctx.save(); ctx.strokeStyle = rgba(COL.obj, 0.5); ctx.lineWidth = 1.2;
      for (const q of s.sectors || []) { ring(ctx, v, q.x, q.y, secR(s)); ink(ctx); }
      ctx.restore();
      compass(ctx, s, v);
    },
    situation(ctx     , s     , v     , now        , hot        )       {
      const k = known(s);
      if (k) {
        for (const r of k.marks) report(ctx, v, r);
        if (k.seen && k.mass) { const p = sp(v, k.mass); tag(ctx, 'ABOUT ' + k.men + (k.age != null ? ' · ' + k.age + ' S AGO' : ''), p.x, p.y - 22, COL.them, 'center'); }
      }
      for (const x of secs(s)) unit(ctx, v, x, hot === 'sec:' + x.key, '');
    },
    mission(ctx     , s     , v     , now        , hot        )       {
      (s.sectors || []).forEach((q     , i        ) => {
        const col = q.owner === US ? COL.us : q.owner === THEM ? COL.them : COL.obj, on = hot === 'obj:' + q.name, p = sp(v, q);
        ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = rgba(col, 0.22); ctx.lineWidth = on ? 3 : 2;
        if (q.contested) ctx.setLineDash([5, 4]);
        ring(ctx, v, q.x, q.y, secR(s)); ctx.fill(); ink(ctx); ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 30); ink(ctx);
        tag(ctx, (i + 1) + ' · ' + q.name, p.x + 5, p.y - 32, col); ctx.restore();
      });
      ctx.save(); ctx.globalAlpha *= 0.55; for (const x of secs(s)) unit(ctx, v, x, false, ''); ctx.restore();
    },
    execution(ctx     , s     , v     , now        , hot        )       {
      const all = secs(s);
      for (const x of all) if (x.task && live(x.task.at)) route(ctx, v, x, hot === 'sec:' + x.key);
      for (const x of all) unit(ctx, v, x, hot === 'sec:' + x.key, taskWord(x));
    },
    support(ctx     , s     , v     , now        , hot        )       {
      for (const veh of ourVehicles(s)) {
        const p = sp(v, veh), on = hot === 'veh:' + veh.id;
        vehicle(ctx, p, !!veh.wheeled, on); tag(ctx, vehicleName(veh).split(' ')[0].toUpperCase(), p.x + 14, p.y, COL.us);
      }
      /* the guns: off the ground as a rule, so a bearing from its edge towards them, with the distance */
      const sup = s.support && s.support[US], bat = sup && sup.battery;
      if (bat && sup.available && ((sup.available.mortar | 0) + (sup.available.gun | 0)) > 0) {
        const m = { x: s.map.w / 2, y: s.map.h / 2 }, seg = clip(m, bat, s.map.w, s.map.h), e = seg ? seg[1] : m;
        const far = Math.hypot(bat.x - m.x, bat.y - m.y), ux = (bat.x - m.x) / (far || 1), uy = (bat.y - m.y) / (far || 1);
        const out = { x: e.x + ux * Math.min(80, Math.max(0, Math.hypot(bat.x - e.x, bat.y - e.y))), y: e.y + uy * Math.min(80, Math.max(0, Math.hypot(bat.x - e.x, bat.y - e.y))) };
        ctx.save(); ctx.strokeStyle = COL.us; ctx.fillStyle = COL.us; ctx.lineWidth = 1.8; ctx.setLineDash([6, 5]);
        trace(ctx, v, dense([e, out], 10)); ink(ctx); ctx.setLineDash([]);
        const a = sp(v, e), b = sp(v, out); head(ctx, a, b, 9);
        tag(ctx, 'THE GUNS · ' + (Math.round(far / 100) / 10) + ' KM ' + SHORT[toK({ x: ux, y: uy })], b.x + 8, b.y - 12, COL.us);
        ctx.restore();
      }
      ctx.save(); ctx.globalAlpha *= 0.5; for (const x of secs(s)) unit(ctx, v, x, false, ''); ctx.restore();
    },
    signals(ctx     , s     , v     , now        , hot        )       {
      const c = cdrOf(s), cp = c ? sp(v, c) : null;
      for (const x of secs(s)) {
        if (!x.leader) continue;
        const lp = sp(v, x.leader), on = hot === 'sec:' + x.key;
        if (cp) {
          /* the dashes run in to the company commander: the reports' way */
          ctx.save(); ctx.strokeStyle = x.lost ? COL.them : COL.us; ctx.lineWidth = on ? 2.6 : 1.5;
          ctx.setLineDash(x.lost ? [5, 5] : [3, 7]); ctx.lineDashOffset = x.lost ? 0 : -((now / 60) % 10);
          ctx.beginPath(); ctx.moveTo(lp.x, lp.y); ctx.lineTo(cp.x, cp.y); ink(ctx); ctx.restore();
        }
        ctx.save(); ctx.fillStyle = COL.us; ctx.beginPath(); ctx.arc(lp.x, lp.y, on ? 4.5 : 3.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        /* a commander who leads a section himself is on the net under its call: one label, by his flag */
        if (!cp || Math.hypot(lp.x - cp.x, lp.y - cp.y) > 6) tag(ctx, x.call, lp.x + 8, lp.y - 9, COL.us);
      }
      if (cp) {
        ctx.save(); ctx.strokeStyle = COL.us; ctx.fillStyle = COL.us; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cp.x, cp.y); ctx.lineTo(cp.x, cp.y - 22); ink(ctx);
        ctx.beginPath(); ctx.moveTo(cp.x, cp.y - 22); ctx.lineTo(cp.x + 13, cp.y - 17); ctx.lineTo(cp.x, cp.y - 12); ctx.closePath(); ctx.fill(); ctx.restore();
        tag(ctx, 'COMPANY · ' + safe(() => s.callsign(c), ''), cp.x + 16, cp.y - 17, COL.us);
      }
    }
  };
  /* drawn on the interface canvas after the map, over the 3D view too (draw-layers.ts), while the brief is up and the
     camera is the map's; the paragraph's marks come up over a third of a second as it opens */
  const DL = root.CinderDrawLayers;
  if (DL) DL.register('brief', {
    order: 60,
    map2d(ctx     , s     , v     )       {
      if (!shown() || s !== st.sim || !mapView() || !DRAW[st.beat]) return;
      const now = performance.now();
      ctx.save(); ctx.globalAlpha = Math.min(1, (now - st.at) / 350); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      DRAW[st.beat](ctx, s, v, now, st.hot);
      ctx.restore();
    },
    /* on the minimap, the ground the paragraph is looking at */
    minimap(mc     , s     , mv     )       {
      const R = st.R; if (!shown() || s !== st.sim || !R || !mapView()) return;
      const c = [unproject(R.x, R.y), unproject(R.x + R.w, R.y), unproject(R.x + R.w, R.y + R.h), unproject(R.x, R.y + R.h)];
      if (!c.every(live)) return;
      mc.strokeStyle = 'rgba(255,255,255,.9)'; mc.lineWidth = 1; mc.beginPath();
      c.forEach((q     , i        ) => { const x = q.x * mv.sx, y = q.y * mv.sy; if (i) mc.lineTo(x, y); else mc.moveTo(x, y); });
      mc.closePath(); mc.stroke();
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
