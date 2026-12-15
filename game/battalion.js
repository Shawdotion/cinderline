/* GENERATED from src/battalion.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* battalion.ts (The muster 7.25) — the battalion that garrisons the base: who it is, where each man sleeps, how its day
   goes, how it is fed and how it guards itself.

   The base (places.js, src/airbase.ts) had a headquarters' staff and an airfield's people: 190 on the place's roll. A
   battalion group of 368 garrisons it now, on ground of its own (src/cantonment.ts: PL.lines, which is all this file
   reads of the ground). Every one of them is a battle soldier in sim.units, in a real squad of sim.squads, walked by
   the place as its own people are.

   WHAT THE BATTLE ALREADY HAD, and what this file therefore does not make again.
   - A man of a place: a unit made by newInfantry, a row in PL.people, a want asked every second or so (places.js
     placeWant, which asks S.placeWants before its own switch), a station or a point resolved from it, a route found
     on the place's own grid, and a pose when he is there. This file adds rows and a want; it walks nobody itself.
   - A section: a squad in sim.squads with its men in sim.units (battle-scale.js addSections). The battle's own
     section of TEN is the air assault's (mode-river.js: seven rifles, a machine gun, a launcher, a medic), and its
     support section is battle-scale.js's SUPPORT template (two machine guns, a rifle, a marksman, a medic, a
     launcher). Both are read from the battle's tables here, not written again.
   - Command: ai-net.js keeps a node a squad (its leader the man marked isCommander, else the senior by training and
     service), gathers a side's nodes three at a time into platoons whose leader is one of its section leaders, and
     has one company a side, commanded by the senior platoon leader. It has nothing above a company and no platoon
     headquarters. See THE ORGANISATION for what is done about that.
   - Who a man is: his person (people.js), made for his side (factions.js: its months of service, its temper), with
     skills round his training (experience.js, talent.js). A campaign's record is put onto a battle's person by
     campaign-battle.js (name, face, service, skills from his talent, training their average): the same is done here.
   - A man off the field: a place's unmanned man (places.js placeSetup: alive false, editorRemoved), whom every loop
     of the battle passes by; and a man aboard (extraction.js putAboard: the same and `mounted`), whom ai-net.js
     keeps in command while he is `mounted && embarkedUnit` and whose heart heart.js goes on beating. life.js parks
     a sleeping man of a garrison the second way. See SLEEP for which is used here and why.
   - A body marching: the drill squad on the compound's square (places.js placeFollow: each man's place moves and he
     walks to keep it). The same hold is used here for a file behind its commander (BODIES).
   - Arms in store: src/armoury.ts (sim.armsStow and the rest), when it is loaded.

   THE ORGANISATION (S.battalionRoll, pure: a campaign's seed and side give the same battalion every time).
     battalion headquarters 4      commanding officer, second-in-command, regimental sergeant major, chief clerk
     A, B, C companies    3 x 100  headquarters of 4 (commander, sergeant major, two signallers) and three platoons
                                   of 32: a commander, a sergeant, three sections of 10
     support platoon          24   four sections of six (the battle's SUPPORT template); its commander and sergeant
                                   lead the first two
     MT platoon               30   three sections of ten drivers, a vehicle each; its officer and sergeant lead two
     cooks 6, storemen 4
                             368
   A man's service is drawn as the battle draws it for his side (people.js: 0 to 84 months; factions.js: the side's
   own months on top, between six and fourteen tenths of them), and his training is the battle's figure for it
   (0.3 + months / 130, between 0.3 and 0.9). Appointments go as the battle gives them: the senior man takes it,
   training first and then service (ai-net.js). So a company's two senior men are its commander and its sergeant
   major, the next six its platoon commanders and sergeants, and each section's senior man commands it.
   In sim.squads: one squad a section (49 squads: 27 rifle sections, 9 platoon headquarters of two, 3 company
   headquarters, 4 support, 3 MT, the cooks, the storemen, battalion headquarters), each commander marked
   isCommander so the net gives him his section. Above a section the net's own grouping is by threes in the order the
   squads were made, which is not this battalion's: so refreshCommandStructure is followed here (as mode-hq.js,
   mode-lift.js and mode-river.js follow it for their own commanders) and the battalion's platoons are written into
   the net as they are (a platoon's node holds its headquarters and its three sections, led by its commander), and
   the net's one company node for the side is given to the commanding officer. Companies exist in sim.battalion and
   on each man (commandRole, rank), not in the net, which has nowhere to put four of them.

   THE DAY, by the place's clock (S.battalionModel.day). Walking is the battle's and goes at a man's pace whatever the
   place's clock is doing; a stay (a plate filled, a meal eaten, a wash) is so many seconds of the place's clock, as
   the place's own work is (PLACE.round), and never less than a floor of the battle's seconds.
     reveille; washing and dressing by the bed (THE GROUND HAS NO WASH HOUSE: see the report); breakfast, dinner and
     tea in three sittings each (THE COOKHOUSE); the morning parade on the square by companies; four periods of
     training by a programme that turns by company and by day (drill on the square, a run in a body round the lines,
     a lecture in the platoon's room, training by sections on the grass by the hut; the MT platoon on its vehicles;
     the cooks at their ranges; the storemen at the racks; the headquarters at their desks); the evening in the
     lines; lights out.

   BODIES. A section goes where soldiers go together (to a meal, to the square, on a run) as a file behind its
   commander. It falls in on a line of its own outside its room. The commander is walked by the place like any man,
   from corner to corner of a way laid along the streets of the lines (the street before his row, a lane between
   the huts, the street at their foot): the place's route-finder alone would take the file through another
   platoon's room, which has three doors. Each man behind him has a place on the commander's own track, so many
   paces back along where the commander has actually walked, and ten times a second is given the point of that
   track a little ahead of where he is, never beyond his place: he walks to it, which is the hold the drill squad
   uses, and so goes round a corner by the way his commander went. A man who loses the file (a wall between him and
   the track) goes on alone by the place's route-finder and takes his place again when he is back on it. At the run
   the commander goes at the pace of his slowest man. A commander who cannot get on looks for his way again, and
   after a minute the file breaks up and each man goes on by himself.

   THE COOKHOUSE. A sitting is called by the clock; its sections are let go one at a time, each when the one before
   has had its time at the hotplate, while the file is short and there are seats free in the hall. A man joins the
   file along the wall, goes to a free place at the hotplate as he comes to its head, is served if a cook stands
   opposite him, takes a seat (a station of the hall) and eats. Nothing says he has eaten but his having done so.
   A man who could not come with his sitting (the guard) is sent for when he can, while the meal is kept (an hour
   and a half after the last call); after that nobody is sent for, and the cooks stay until the last plate.

   THE GUARD, mounted daily at 18:00 from one company, by turns: its first two platoons, six sections, three reliefs
   of two sections, two hours on and four off. A relief of twenty: eighteen sentries and its two section commanders
   (one walking the wire to visit them, one in the guardroom). Posts: the three gates, the armoury's post, the
   ammunition point's post, and the thirteen towers by night; by day the four corner towers only, and the nine men
   that frees stand by. A sentry leaves his post when his relief has reached it, not when the clock says. They keep
   their weapons and their ammunition; at a guard mounting the new guard's are issued and the old guard's taken in
   by the armoury's own acts (armsDraw, ammoDraw, armsHandIn), in the book and NOT walked through the hatch: see
   the report. (THE GROUND HAS NO GUARDROOM: the duty company's office stands in for it.)

   SLEEP. A man asleep in his cot is parked: his unit stays in sim.units and in his squad, off the field as a place's
   unmanned man is (alive false, editorRemoved; u.asleepInCot says why). The place skips him and so does every loop
   of the battle, and he costs the step nothing that can be measured (design-work/muster/battalion-split.cjs). He is
   NOT parked as a man aboard is (`mounted`): the battle keeps a mounted man's heart beating, and 350 of them cost
   2 ms a step (parked-cost.cjs). So that no section loses its commander to his bed, the net is told a sleeper is
   present for just as long as it takes to reckon (the wrap of refreshCommandStructure). He is put back on his cot
   as a unit, still asleep, while somebody is near enough to see into his room (the player's own man, a man the
   player holds, or a point the page gives: sim.battalionEyes), and when he should be up. NOT DRAWN while parked:
   the page draws units, so a room nobody is near shows empty cots (the page's piece can draw a sleeper from
   sim.battalion.people[pid].cot and the row's bn.asleep, or give its camera's ground point to sim.battalionEyes).

   THE CONTRACT (what the other pieces may read and call):
     S.battalionRoll(c) -> { v, seed, side, strength, people: [...], squads: [...], transport: [...] }
     sim.battalion        plain data: { v, side, strength, hq, companies > platoons > sections > people (pids), support,
                          mt (drivers with their vehicles), cooks, storemen, guard, vehicles, squads, people (by pid),
                          byUnit, kinds, log, rangeDays: [{ day, company, platoon, end, why, t: { start, h0, atRange,
                          hRange, fire1, h1, partyDown, over, hOver }, details: [{ id, practice, called, t0, t1, men,
                          fired, halt, refused }], unfit, calls, stillArmed }] (THE RANGE DAY) }
     a row of PL.people   the place's own shape, with kind one of S.battalionModel.kinds and `bn`: { squad, company,
                          cot, room, i (0 the commander), n, guard, meal, body, asleep }
     sim.battalionRouse(men?, opts?)   men up out of their cots (all of them when none is named); opts.hours keeps
                          them up that long whatever the clock says
     sim.battalionEyes(points)         where the page is looking (see SLEEP)
     sim.battalionReport()             counts by what each man is doing, the cookhouse, the guard, the bodies
     S.placeWants         the battalion's want is hung LAST: a man held by the armoury, the range, an operation
                          (p.arm, p.range, p.mus), the field (p.air) or the Relief Column (p.col: an appointment) is
                          theirs; if they hold him and say nothing he stands where he is.
   Every figure is EST unless its source is named. */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation, P = S.prototype;
  const clamp = (v        , a        , b        )         => Math.max(a, Math.min(b, v));
  function hash(s     )         { let n = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }
  function rng(seed        )               { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  const NO = -Math.PI / 2, SO = Math.PI / 2, EA = 0, WE = Math.PI;

  /* ---- the figures ---------------------------------------------------------------------------------------------- */
  const BN      = S.battalionModel = {
    on: true,
    kinds: ['bnrifle', 'bnsupport', 'bnmt', 'bncook', 'bnstore', 'bnhq'],
    companies: ['A', 'B', 'C'],
    transport: [['lorry', 24], ['utility', 4], ['carrier', 2]],
    /* The day (hours of the place's clock). */
    day: {
      cooksUp: 4.5, cooksBed: 20.5,
      reveille: 6, rise: .35,                   // up, washed and dressed in about twenty minutes
      parade: [8, 8.75],                        // falling in from 08:00, dismissed at 08:45
      blocks: [[8.75, 10.5], [10.5, 12.25], [14, 15.5], [15.5, 17]],
      bed: 22, lightsOut: 22.5,
      meals: [
        { key: 'breakfast', calls: [6.5, 6.9167, 7.3333] },
        { key: 'dinner', calls: [12.25, 12.6667, 13.0833] },
        { key: 'tea', calls: [17.5, 17.9167, 18.3333] },
      ],
      mealOpen: 1.5,                            // hours after the last call that a man who could not come is still fed
      guardMount: 18,
      night: [19, 6.5],                         // the hours the towers are all manned
    },
    /* The programme: a row a company, turned by the day; a column a period. `range` is a day on the range for the
       company when the range and the armoury can take it (THE RANGE in the report), and section training if not. */
    programme: [
      ['drill', 'weapon', 'pt', 'lecture'],
      ['range', 'range', 'weapon', 'pt'],
      ['pt', 'lecture', 'drill', 'weapon'],
    ],
    /* The cookhouse. Seconds of the place's clock, for hands worth 1 (the battle's handlingFactor multiplies them). */
    mess: {
      serve: 9,            // s: a plate filled along the hotplate by the cook opposite (three ladles and a mug, about 3 s each)
      eat: [9, 15],        // minutes at the table, by the man
      floor: .6,           // s of the battle's clock a plate takes at the least, however fast the place's clock runs
      eatFloor: 15,        // s of the battle's clock at the table at the least
      pitch: .9,           // m between men in the file
      step: 2.5,           // s of the battle's clock a man takes to step up to the hotplate from the head of the file and away from it (two to five metres at a walk)
      head: 3.5,           // m from the head of the file within which the next man is taken to be at it
      file: 24,            // men in the file at most before the next section is let go
    },
    /* A body. */
    body: {
      pitch: 1.1,          // m between men in file (a pace and a half)
      crumb: .3,           // m between the points kept of the commander's track
      fallIn: 45,          // s the commander waits for his section to fall in before he steps off without the rest
      far: 30,             // m: nearer than this to where it is going, a section just walks there
      lost: 8, off: 3, back: 2.5,     // m: a man this far from his place, or this far with a wall between, goes on alone; he is back at this
      ease: [2.6, 1.3],    // m a man is behind his place when the commander of a running body drops to a walk, and when he runs again
      ahead: 1.2,          // m along the commander's track that a man looks for the point he walks to (so he goes round a corner by the way the commander went, not across it)
      held: [25, 60],      // s a commander has not moved 1.5 m: he looks for his way again; the file breaks up and each man goes on alone
    },
    /* Sleep. */
    sleep: { settle: 20, see: 30, up: 60, upFloor: 2 },    // s lying down before he is parked; m from a room that an eye wakes it into units; s of the place's clock over which a room gets up, and of the battle's at the least
    /* The guard. */
    guard: { relief: 2, reliefs: 3, dayTowers: [0, 4, 6, 11], beside: 1.3 },
    /* A man on his own: s of the battle's clock he stands without gaining a metre before he looks for his way again
       (a body's commander looks again at 25 s; a man alone has nobody to wait for) */
    walk: { held: 20 },
    /* The range day (THE RANGE DAY). party: men in the butt party, one marker to two frames (EST: a gallery range's
       usual); back: m behind the rearmost waiting line where the platoon stands, behind the range's own queue (3 m a
       detail); est: s of the battle's clock a detail is taken to need before one has been timed that day (EST: the
       range's first trials, design-work/muster/reports/build-range.md: grouping 7:44, application 32:40 marked by the
       detail walking to its targets, less from the butts) */
    range: { party: 6, back: 28, est: { grouping: 480, application: 1500 }       , calls: 5 },     // calls: to the hatch to hand in, each waiting S.armouryModel.absent (900 s) for a man, before a section is let go with a weapon still out
  };

  const RT = new WeakMap             ();
  const rt = (sim     )      => RT.get(sim);
  const there = (q     , key        )          => !!q && q.state === 'there' && q.wantKey === key;
  /* He is asked again now, or at his own moment within so many seconds (so three hundred men do not all look for
     their way in the same step). */
  const prod = (q     , sim      , within         )       => { q.nextThink = sim && within ? sim.time + within * ((q.seed >>> 7) % 1000) / 1000 : 0; };
  const hands = (sim     , u     )         => (u && sim.handlingFactor ? sim.handlingFactor(u) : 1) || 1;
  const upright = (u     )          => !!u && !u.dead && !u.incapacitated;
  const elsewhere = (q     )          => !!(q.arm || q.mus || q.range || q.air || q.col != null);
  /* The seconds of the battle's clock over which a room gets out of bed. */
  const upIn = (sim     )         => Math.max(BN.sleep.upFloor, BN.sleep.up / Math.max(1, sim.place.speed || 1));

  /* ==== THE ROLL ================================================================================================== */

  /* The battle's own section of ten and its support section (see the header). */
  function sectionRoles()           {
    const rv = S.riverModel && Array.isArray(S.riverModel.raid) ? S.riverModel.raid.find((r     ) => r.job === 'assault' && Array.isArray(r.roles) && r.roles.length === 10) : null;
    return (rv ? rv.roles : ['RIFLE', 'RIFLE', 'MG', 'AT', 'RIFLE', 'MEDIC', 'RIFLE', 'RIFLE', 'RIFLE', 'RIFLE']).slice();
  }
  function supportRoles()           {
    const t = S.battleScale && S.battleScale.templates && S.battleScale.templates.SUPPORT;
    return (Array.isArray(t) && t.length === 6 ? t : ['MG', 'MG', 'RIFLE', 'MARKSMAN', 'MEDIC', 'AT']).slice();
  }
  /* The senior man first: training, then service, then the order he was drawn in (ai-net.js's rule). */
  const senior = (a     , b     )         => b.training - a.training || b.serviceMonths - a.serviceMonths || a.k - b.k;

  S.battalionRoll = function (c     )      {
    if (!BN.on || !c) return null;
    const seed = (c.seed >>> 0) || 1, side = (c.factions || ['coalition'])[0];
    const N = root.CinderNames, C = root.CinderCampaign;
    const taken = new Set        ((c.roster || []).map((m     ) => m.name));
    /* nobody is given a name the base's own people have (the drivers, the guard and the field's are named after the
       roster, by places.js) */
    try { if (C && C.placePeople) for (const p of C.placePeople(c, 'base')) taken.add(p.name); } catch (e) { /* the roll stands without them */ }
    const culture = N && N.cultureOf ? N.cultureOf(c) : null;
    const rn = rng(hash('battalion:' + seed + ':' + side));
    const pe = (S.factions && S.factions[side] && S.factions[side].people) || { months: 0 };
    const extras           = S.personExtras || [];
    let drawn = 0;
    const draw = ()      => {
      const k = drawn++;
      let who      = null;
      try { who = N && N.personFor && culture ? N.personFor(culture, rn, taken) : N && N.fullName ? { name: N.fullName(rn, taken) } : null; } catch (e) { who = null; }
      const name = who && who.name ? String(who.name) : 'Soldier ' + (k + 1);
      taken.add(name);
      /* his service on a run of his own, so a longer list of names moves nobody's service (7.22.1's lesson) */
      const rs = rng(hash('battalion:service:' + seed + ':' + side + ':' + k));
      const m0 = Math.floor(rs() * 85), share = .6 + rs() * .8;
      const months = pe.months ? clamp(Math.round(m0 + pe.months * share), 2, 180) : m0;
      /* (training0 is the figure before his side's months: the battle starts his skills from it, see personOn) */
      const m      = { k, name, serviceMonths: months, training: +clamp(.3 + months / 130, .3, .9).toFixed(4), training0: +clamp(.3 + m0 / 130, .3, .9).toFixed(4) };
      if (who) for (const x of extras) if (who[x] !== undefined) m[x] = who[x];
      return m;
    };
    const people        = [], squads        = [], count      = {};
    const squad = (key        , label        , kind        , type        , company        , platoon        , section        )      => {
      const q = { key, label, kind, type, company, platoon, section, people: []            , leader: null        }; squads.push(q); return q;
    };
    const put = (m     , sq     , kind        , appointment        , role        , lead         , second          )      => {
      const pid = 'b:' + people.length;
      const p      = {
        pid, name: m.name, campaignId: null, portraitKey: 'bn:' + seed + ':' + m.k + ':' + m.name, kind, index: (count[kind] = (count[kind] ?? -1) + 1),
        task: appointment + ', ' + sq.label, company: sq.company, platoon: sq.platoon, section: sq.section, appointment, role,
        serviceMonths: m.serviceMonths, training: m.training, training0: m.training0, squad: sq.key, lead: !!lead, second: !!second, n: people.length + 1,
      };
      for (const x of extras) if (m[x] !== undefined) p[x] = m[x];
      people.push(p); sq.people.push(pid); if (lead) sq.leader = pid;
      return p;
    };
    /* a section from its men as drawn: the senior commands (or the man named), the next senior who is not its medic
       is his second; the roles of the template go to them in its order */
    const section = (men       , sq     , kind        , roles          , leadRole        , titles          , lead      )       => {
      const cmd = lead || men.slice().sort(senior)[0], rest = men.filter((m) => m !== cmd);
      const left = roles.slice(), cmdRole = left.splice(leadRole, 1)[0];
      put(cmd, sq, kind, titles[0], cmdRole, true);
      const second = rest.slice().sort(senior).find((m) => left[rest.indexOf(m)] !== 'MEDIC') || rest[0];
      rest.forEach((m, i) => put(m, sq, kind, m === second ? titles[1] : titles[2], left[i] || 'RIFLE', false, m === second));
    };

    /* everybody is drawn first, in one order, and then appointed */
    const drew      = { A: [], B: [], C: [], support: [], mt: [], cooks: [], stores: [], hq: [] };
    for (const coy of BN.companies) for (let i = 0; i < 100; i++) drew[coy].push(draw());
    for (let i = 0; i < 24; i++) drew.support.push(draw());
    for (let i = 0; i < 30; i++) drew.mt.push(draw());
    for (let i = 0; i < 6; i++) drew.cooks.push(draw());
    for (let i = 0; i < 4; i++) drew.stores.push(draw());
    for (let i = 0; i < 4; i++) drew.hq.push(draw());

    const rifle = sectionRoles(), support = supportRoles();
    {
      const by = drew.hq.slice().sort(senior), sq = squad('BN HQ', 'Battalion headquarters', 'bnhq', 'ASSAULT', 'HQ', 0, 0);
      ['Commanding officer', 'Second-in-command', 'Regimental sergeant major', 'Chief clerk'].forEach((t, i) => put(by[i], sq, 'bnhq', t, 'RIFLE', i === 0, i === 1));
    }
    BN.companies.forEach((coy        , ci        ) => {
      const all = drew[coy], by = all.slice().sort(senior), name = coy + ' Company';
      const top = new Set     (by.slice(0, 8)), rest = all.filter((m     ) => !top.has(m));
      const hq = squad(coy + ' COY HQ', name + ' headquarters', 'coyhq', 'ASSAULT', coy, 0, 0);
      put(by[0], hq, 'bnrifle', 'Company commander', 'RIFLE', true);
      put(by[1], hq, 'bnrifle', 'Company sergeant major', 'RIFLE', false, true);
      put(rest[0], hq, 'bnrifle', 'Signaller', 'RIFLE', false); put(rest[1], hq, 'bnrifle', 'Signaller', 'RIFLE', false);
      const line = rest.slice(2);
      for (let pi = 0; pi < 3; pi++) {
        const n = ci * 3 + pi + 1, pl = n + ' Platoon';
        const ph = squad(n + ' PL HQ', name + ', ' + pl + ' headquarters', 'plhq', 'ASSAULT', coy, n, 0);
        put(by[2 + pi], ph, 'bnrifle', 'Platoon commander', 'RIFLE', true);
        put(by[5 + pi], ph, 'bnrifle', 'Platoon sergeant', 'RIFLE', false, true);
        for (let si = 0; si < 3; si++) {
          const sq = squad(n + ' PL ' + (si + 1) + ' SEC', name + ', ' + pl + ', ' + (si + 1) + ' Section', 'rifle', 'ASSAULT', coy, n, si + 1);
          section(line.slice((pi * 3 + si) * 10, (pi * 3 + si) * 10 + 10), sq, 'bnrifle', rifle, 0, ['Section commander', 'Section second-in-command', 'Rifleman']);
        }
      }
    });
    {
      const all = drew.support, by = all.slice().sort(senior), rest = all.filter((m     ) => m !== by[0] && m !== by[1]);
      const lead = Math.max(0, support.indexOf('RIFLE'));
      for (let si = 0; si < 4; si++) {
        const sq = squad('SP ' + (si + 1), 'Support Platoon, ' + (si + 1) + ' Section', 'support', 'SUPPORT', 'HQ', 10, si + 1);
        const own = si === 0 ? [by[0], ...rest.slice(0, 5)] : si === 1 ? [by[1], ...rest.slice(5, 10)] : rest.slice(10 + (si - 2) * 6, 16 + (si - 2) * 6);
        section(own, sq, 'bnsupport', support, lead, [si === 0 ? 'Platoon commander' : si === 1 ? 'Platoon sergeant' : 'Section commander', 'Section second-in-command', 'Soldier'], si === 0 ? by[0] : si === 1 ? by[1] : undefined);
      }
    }
    const transport        = [];
    {
      const all = drew.mt, by = all.slice().sort(senior), rest = all.filter((m     ) => m !== by[0] && m !== by[1]);
      const kinds           = []; for (const [kind, n] of BN.transport) for (let k = 0; k < n; k++) kinds.push(kind);
      for (let si = 0; si < 3; si++) {
        const sq = squad('MT ' + (si + 1), 'MT Platoon, ' + (si + 1) + ' Section', 'mt', 'ASSAULT', 'HQ', 11, si + 1);
        const own = si === 0 ? [by[0], ...rest.slice(0, 9)] : si === 1 ? [by[1], ...rest.slice(9, 18)] : rest.slice(18, 28);
        const before = people.length;
        section(own, sq, 'bnmt', own.map(() => 'RIFLE'), 0, [si === 0 ? 'MT officer' : si === 1 ? 'MT sergeant' : 'Section commander', 'Driver', 'Driver'], si === 0 ? by[0] : si === 1 ? by[1] : undefined);
        for (let i = before; i < people.length; i++) {
          const slot = transport.length, kind = kinds[slot] || 'lorry';
          const id = 'bn-' + kind + '-' + transport.filter((t) => t.kind === kind).length;
          transport.push({ id, kind, slot, driver: people[i].pid }); people[i].vehicle = id;
        }
      }
    }
    {
      const sq = squad('COOKS', 'The cooks', 'cooks', 'ASSAULT', 'HQ', 12, 0);
      section(drew.cooks, sq, 'bncook', drew.cooks.map(() => 'RIFLE'), 0, ['Master cook', 'Cook', 'Cook']);
      const st = squad('STORES', 'The armoury storemen', 'stores', 'ASSAULT', 'HQ', 12, 0);
      section(drew.stores, st, 'bnstore', drew.stores.map(() => 'RIFLE'), 0, ['Armourer sergeant', 'Storeman', 'Storeman']);
    }
    return { v: 1, seed, side, strength: people.length, people, squads, transport };
  };

  /* ==== THE SETUP ================================================================================================= */

  /* A record of the roll put onto the battle's person, as a campaign's is (campaign-battle.js): his name, his face,
     his service. His skills are then made in the battle's own order for a man of his side: where his talent and his
     service before his side's months start him (talent.js), then moved as one by what his side's months add, so that
     their average is the figure his service gives (factions.js makePerson), then his side's own shifts. */
  function personOn(sim     , u     , p     )       {
    const per = sim.ensurePerson ? sim.ensurePerson(u) : null; if (!per) return;
    per.name = p.name; per.portraitKey = p.portraitKey; per.campaignId = null; per.decision = p.task || ''; per.state = 'Settled';
    /* (8 Dec 2026) his own dice (heart, voice and the rest, keyed by nameKey ?? name) with his name, as a campaign's man's
       (campaign-battle.ts): not the name this battle's made-up man was dealt under the roll of names */
    per.nameKey = undefined;
    for (const x of S.personExtras || []) if (p[x] !== undefined) per[x] = p[x]; else delete per[x];
    per.serviceMonths = p.serviceMonths;
    per.experience = p.serviceMonths < 9 ? 'Recruit' : p.serviceMonths < 30 ? 'Regular' : p.serviceMonths < 60 ? 'Experienced' : 'Veteran';
    const T = root.CinderTalent, F = sim.factionOf ? sim.factionOf(0) : null, pe = (F && F.people) || { months: 0 };
    if (per.skills && sim.skillAverage) {
      if (T && T.make && T.startSkills) {
        const s = T.startSkills(T.make(p.portraitKey), p.training0 != null ? p.training0 : p.training);
        for (const k in per.skills) if (s[k] != null) per.skills[k] = s[k];
        per.talent = undefined;                                 // asked for again by who he now is (talent.js talentOf)
      }
      if (pe.months) { const d = p.training - sim.skillAverage(per); for (const k in per.skills) per.skills[k] = clamp(per.skills[k] + d, .12, .95); }
      if (pe.skillShift && S.policeModel && S.policeModel.on) for (const k in pe.skillShift) if (per.skills[k] != null) per.skills[k] = clamp(per.skills[k] + pe.skillShift[k], .12, .95);
      per.training = sim.skillAverage(per);
      if (per.skillsAtStart) per.skillsAtStart = { ...per.skills };
    } else per.training = p.training;
    if (u.physique !== undefined) u.physique = undefined;         // a body drawn before his name was his would not be his (places.js placeYou)
  }

  P.battalionSetup = function (         )      {
    const PL = this.place, L = PL && PL.lines, roll = PL && PL.spec && PL.spec.battalion;
    if (!BN.on || !L || !roll || !Array.isArray(roll.people) || !this.newInfantry) return null;
    const sim = this, spec = PL.spec, st = (id        )      => PL.stations[id];
    const R      = { rows: new Map             (), squads: new Map             (), list: []         , bodies: []         , seq: 0, mess: { cur: null, last: null, n: 0 }, eyes: [], sleepAt: -1, veh: new Map             (), cooks: []         , week: spec.week || 0 };
    RT.set(this, R);
    const B      = this.battalion = {
      v: 1, side: roll.side, seed: roll.seed, strength: roll.people.length, week: spec.week || 0,
      hq: null, companies: [], support: null, mt: null, cooks: null, storemen: null, guard: null, vehicles: [],
      squads: {}, people: {}, byUnit: {}, kinds: BN.kinds.slice(), eyes: [], log: [], notes: [], stats: { parked: 0, woken: 0, bodies: 0, rerouted: 0, meals: [] }, rangeDays: [],
    };
    const say = (text        )       => { B.log.push({ t: +sim.time.toFixed(1), h: +(((PL.clock % 24) + 24) % 24).toFixed(3), text }); if (B.log.length > 400) B.log.shift(); };
    R.say = say;

    /* ---- the squads, as the battle keeps them ---- */
    const base = this.squads.filter((q     ) => q.team === 0).length;
    roll.squads.forEach((q     , i        ) => {
      this.squads.push({ key: q.key, team: 0, type: q.type, initial: q.people.length, index: base + i, aggression: 1, flankSign: hash('flank:' + q.key) & 1 ? 1 : -1, campaignName: q.label, battalion: true });
      const sq = { key: q.key, label: q.label, kind: q.kind, company: q.company, platoon: q.platoon, section: q.section, men: []         , room: null       , line: 0, act: { key: 'lines' }, actAt: 0, body: null       , guard: false };
      R.squads.set(q.key, sq); R.list.push(sq);
      B.squads[q.key] = { key: q.key, label: q.label, kind: q.kind, company: q.company, platoon: q.platoon, section: q.section, leader: q.leader, people: q.people.slice(), room: null, act: 'lines' };
    });

    /* ---- the cots: a company a row, a platoon a room, a section together ---- */
    const coyOf      = {}; for (const c of L.companies) coyOf[c.key] = c;
    const cotOf      = {}, roomOf      = {};
    const give = (sqKeys          , room        , cots          )       => {
      let k = 0;
      for (const key of sqKeys) { const sq = R.squads.get(key); if (!sq) continue; sq.room = room; B.squads[key].room = room; for (const pid of B.squads[key].people) { cotOf[pid] = cots[k % cots.length]; roomOf[pid] = room; k++; } }
      if (k > cots.length) B.notes.push('more men than cots in ' + room + ': ' + k + ' for ' + cots.length);
    };
    for (const coy of BN.companies) {
      const C = coyOf[coy]; if (!C) continue;
      give([coy + ' COY HQ'], C.bunk, L.rooms[C.bunk].cots);
      for (const room of C.rooms) {
        const n = L.rooms[room].n, cots = L.rooms[room].cots, north = cots.slice(0, 16), south = cots.slice(16);
        /* along the north wall: the commander, 1 Section, half of 2 Section; along the south: the sergeant, the
           rest of 2 Section, 3 Section */
        const order = [n + ' PL HQ', n + ' PL 1 SEC', n + ' PL 2 SEC', n + ' PL 3 SEC'];
        const hqp           = B.squads[order[0]] ? B.squads[order[0]].people : [];
        const line           = []; for (const key of order.slice(1)) if (B.squads[key]) line.push(...B.squads[key].people);
        [hqp[0], ...line.slice(0, 15)].filter(Boolean).forEach((pid, i) => { cotOf[pid] = north[i % north.length]; roomOf[pid] = room; });
        [hqp[1], ...line.slice(15)].filter(Boolean).forEach((pid, i) => { cotOf[pid] = south[i % south.length]; roomOf[pid] = room; });
        for (const key of order) { const sq = R.squads.get(key); if (sq) { sq.room = room; B.squads[key].room = room; } }
      }
    }
    {
      const H = coyOf.HQ;
      if (H) {
        give(['SP 1', 'SP 2', 'SP 3', 'SP 4'], H.rooms[0], L.rooms[H.rooms[0]].cots);
        give(['MT 1', 'MT 2', 'MT 3'], H.rooms[1], L.rooms[H.rooms[1]].cots);
        give(['COOKS', 'STORES'], H.rooms[2], L.rooms[H.rooms[2]].cots);
        give(['BN HQ'], H.bunk, L.rooms[H.bunk].cots);
      }
    }
    /* where each squad falls in outside its room: a line of its own */
    for (const sq of R.list) sq.line = sq.kind === 'plhq' ? 3 : sq.kind === 'stores' ? 1 : Math.max(0, (sq.section || 1) - 1);

    /* ---- the men ---- */
    const made        = [];
    for (const p of roll.people) {
      const cot = st(cotOf[p.pid]) || null, at = cot ? { x: cot.x, y: cot.y } : { x: L.square.flag.x, y: L.square.flag.y + 6 };
      const u = this.newInfantry(0, p.role, p.squad, { x: at.x, y: at.y });
      if (!u) continue;
      personOn(this, u, p);
      /* The fields a man of the place carries, in the order placeSetup gives them, and then the few that are the
         battalion's and the armoury's, on every man alike whether he will use them or not: men who gain fields in
         different orders stop being one layout to the JavaScript engine (soldier-shape.js), and with five layouts
         among the units every loop of the battle over them ran slower, for every man on the base (measured: see the
         report). */
      u.placePid = p.pid; u.campaignId = undefined;
      u.manual = true; u.roe = 'hold'; u.path = []; u.goal = null; u.posture = 'stand'; u.stanceOrder = 'stand'; u.pace = 'walk';
      u.routine = { pose: 'walk', unarmed: true, dress: 'barracks', face: 0 };
      u.isCommander = !!p.lead; u.asleepInCot = false;
      u.lifeArms = u.lifeArms || null; u.noFirearm = !!u.noFirearm; u.meleeArm = u.meleeArm;
      const row      = { ...p, unit: u.id, state: 'new', station: null, goal: null, want: null, wantKey: '', nextThink: 0, tries: 0, route: null, ri: 0, pathRef: null, errand: null,
        seed: hash(p.pid + ':' + (spec.seed || 0)), nightDuty: false };
      const sq = R.squads.get(p.squad);
      row.bn = { squad: p.squad, company: p.company, cot: cotOf[p.pid] ?? null, room: roomOf[p.pid] || null, i: sq ? sq.men.length : 0, n: p.n, guard: null, meal: null, ate: null, body: null, slot: 0, strag: false, asleep: false, upUntil: -1, lines: null, par: -1, mv: null };
      if (sq) sq.men.push(row);
      PL.people.push(row); R.rows.set(p.pid, row); made.push(row);
      B.people[p.pid] = { pid: p.pid, n: p.n, name: p.name, unit: u.id, squad: p.squad, company: p.company, platoon: p.platoon, section: p.section, appointment: p.appointment, role: p.role, kind: p.kind, lead: !!p.lead, cot: row.bn.cot, room: row.bn.room, vehicle: p.vehicle || null };
      B.byUnit[u.id] = p.pid;
    }
    for (const q of this.squads) if (q.battalion) q.initial = this.units.filter((u     ) => u.squad === q.key).length;

    /* ---- the organisation, as plain data ---- */
    const sqp = (key        )           => (B.squads[key] ? B.squads[key].people.slice() : []);
    const lead = (key        )      => (B.squads[key] ? B.squads[key].leader : null);
    B.hq = { squad: 'BN HQ', commander: lead('BN HQ'), people: sqp('BN HQ'), room: coyOf.HQ ? coyOf.HQ.bunk : null, office: coyOf.HQ ? coyOf.HQ.office : null };
    BN.companies.forEach((coy        , ci        ) => {
      const C = coyOf[coy], hq = coy + ' COY HQ';
      B.companies.push({
        key: coy, label: coy + ' Company', commander: lead(hq), sergeantMajor: sqp(hq)[1] || null, hq: { squad: hq, people: sqp(hq) }, office: C ? C.office : null, bunk: C ? C.bunk : null,
        platoons: [0, 1, 2].map((pi) => {
          const n = ci * 3 + pi + 1, ph = n + ' PL HQ';
          return { n, label: n + ' Platoon', commander: lead(ph), sergeant: sqp(ph)[1] || null, hq: { squad: ph, people: sqp(ph) }, room: C ? C.rooms[pi] : null,
            sections: [1, 2, 3].map((s) => { const key = n + ' PL ' + s + ' SEC'; return { n: s, squad: key, commander: lead(key), people: sqp(key) }; }) };
        }),
      });
    });
    B.support = { n: 10, label: 'Support Platoon', commander: lead('SP 1'), sergeant: lead('SP 2'), room: coyOf.HQ ? coyOf.HQ.rooms[0] : null, sections: [1, 2, 3, 4].map((s) => ({ n: s, squad: 'SP ' + s, commander: lead('SP ' + s), people: sqp('SP ' + s) })) };
    B.mt = { n: 11, label: 'MT Platoon', commander: lead('MT 1'), sergeant: lead('MT 2'), room: coyOf.HQ ? coyOf.HQ.rooms[1] : null, sections: [1, 2, 3].map((s) => ({ n: s, squad: 'MT ' + s, commander: lead('MT ' + s), people: sqp('MT ' + s) })), drivers: []          };
    B.cooks = { squad: 'COOKS', commander: lead('COOKS'), people: sqp('COOKS'), room: coyOf.HQ ? coyOf.HQ.rooms[2] : null };
    B.storemen = { squad: 'STORES', commander: lead('STORES'), people: sqp('STORES'), room: coyOf.HQ ? coyOf.HQ.rooms[2] : null };
    R.cooks = B.cooks.people.map((pid        ) => R.rows.get(pid)).filter(Boolean);

    /* ---- the transport, stood empty on its own park (as placeSetup stands the compound's) ---- */
    if (this.makeVehicle && L.yard && Array.isArray(L.yard.park)) {
      for (const t of roll.transport || []) {
        const s = L.yard.park[t.slot]; if (!s) continue;
        const v = this.makeVehicle(0, s.kind || t.kind, { x: s.x, y: s.y, angle: s.angle }, t.id); if (!v) continue;
        v.placeHeld = true; v.placeSlot = s; v.turretAngle = s.angle;
        this.placeEmpty(v);
        R.veh.set(t.id, v);
        B.vehicles.push({ id: t.id, kind: v.vehicleClass, slot: t.slot, driver: t.driver, seats: v.seats || 0 });
        B.mt.drivers.push({ pid: t.driver, vehicle: t.id, slot: t.slot });
      }
    }

    /* ---- the square: each man's place in his company. A platoon is eleven files of three ranks: its commander and
       1 Section the front rank, its sergeant and 2 Section the centre, 3 Section the rear; the company's
       headquarters the right-hand file. ---- */
    {
      const par      = {}; for (const b of L.square.parade) par[b.coy] = b;
      for (const coy of BN.companies) {
        const b = par[coy], F = b ? b.files : 34; if (!b) continue;
        const C = B.companies.find((c     ) => c.key === coy);
        const set = (pid        , rank        , file        )       => { const q = R.rows.get(pid); if (q && rank * F + file < b.stations.length) q.bn.par = b.stations[rank * F + file]; };
        C.hq.people.forEach((pid        , i        ) => (i < 3 ? set(pid, i, 0) : set(pid, 2, F - 1)));
        C.platoons.forEach((pl     , pi        ) => {
          const f0 = 1 + pi * 11;
          set(pl.hq.people[0], 0, f0); set(pl.hq.people[1], 1, f0);
          pl.sections[0].people.forEach((pid        , m        ) => set(pid, 0, f0 + 1 + m));
          pl.sections[1].people.forEach((pid        , m        ) => set(pid, 1, f0 + 1 + m));
          pl.sections[2].people.forEach((pid        , m        ) => set(pid, 2, f0 + m));
        });
      }
      const hb = par.HQ;
      if (hb) { let i = 0; for (const key of ['BN HQ', 'SP 1', 'SP 2', 'SP 3', 'SP 4', 'MT 1', 'MT 2', 'MT 3', 'COOKS', 'STORES']) for (const pid of sqp(key)) { const q = R.rows.get(pid); if (q && i < hb.stations.length) q.bn.par = hb.stations[i]; i++; } }
    }
    /* the run round the lines: down the lines road's verge, along the camp road's, up behind the huts and back along
       their north side (about 780 m) */
    {
      const rooms = Object.values(L.rooms)         ;
      const x0 = Math.min(...rooms.map((r) => r.x0)) - 8, y0 = Math.min(...rooms.map((r) => r.y0)) - 7;
      const x1 = (L.roads.lines && L.roads.lines[0] ? L.roads.lines[0][0] : Math.max(...rooms.map((r) => r.x1)) + 15) + 8;
      const y1 = (L.roads.camp && L.roads.camp[0] ? L.roads.camp[0][1] : 1070) - 6;
      PL.routes.bnrun = [{ x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }, { x: x0, y: y0 }];
    }
    B.notes.push('the ground has no wash house: men wash and dress by their beds');
    B.notes.push('the ground has no guardroom: the duty company\'s office stands in for it');

    /* ---- the guard for today, and everybody else's arms into the armoury ---- */
    mountGuard(this, R, guardDay(PL.clock), true);
    let stowed = 0, kept = 0;
    for (const q of made) {
      const u = this.unitById(q.unit); if (!u) continue;
      if (q.bn.guard) { kept++; u.routine.dress = null; continue; }
      if (this.armsStow) { this.armsStow(u, { rack: q.company, n: q.bn.n }); stowed++; }
    }
    B.arms = { stowed, kept, armoury: !!this.armsStow };
    if (!this.armsStow) B.notes.push('src/armoury.ts is not loaded: nobody\'s arms are in store');
    /* the armoury's and the range's ground, when their pieces can bind it */
    try { if (this.armouryBind) this.armouryBind(); } catch (e) { B.notes.push('armouryBind: ' + (e       ).message); }
    try { if (this.rangeBind) this.rangeBind(); } catch (e) { B.notes.push('rangeBind: ' + (e       ).message); }

    /* what each squad is doing at this hour, so each man's first thought puts him there */
    plan(this, R, true);
    if (this.refreshCommandStructure && this.commandNet) this.refreshCommandStructure(); else if (this.resetCommandNet) this.resetCommandNet();
    say('The battalion: ' + made.length + ' men in ' + roll.squads.length + ' squads; ' + B.vehicles.length + ' vehicles on the MT park; arms in the armoury ' + stowed + ', kept by the guard ' + kept + '.');
    return B;
  };

  /* ==== THE NET: the battalion's platoons as they are (see THE ORGANISATION) ====================================== */

  const RANK      = { 'Commanding officer': ['Battalion commander', 'LTC'], 'Second-in-command': ['Battalion second-in-command', 'MAJ'], 'Regimental sergeant major': ['Regimental sergeant major', 'SGM'], 'Chief clerk': ['Chief clerk', 'SGT'],
    'Company commander': ['Company commander', 'CPT'], 'Company sergeant major': ['Company sergeant major', '1SG'], Signaller: ['Signaller', 'PVT'],
    'Platoon commander': ['Platoon leader', 'LT'], 'Platoon sergeant': ['Platoon sergeant', 'SSG'], 'Section commander': ['Squad leader', 'SGT'], 'Section second-in-command': ['Fireteam leader', 'CPL'],
    'MT officer': ['Platoon leader', 'LT'], 'MT sergeant': ['Platoon sergeant', 'SSG'], 'Master cook': ['Squad leader', 'SGT'], 'Armourer sergeant': ['Squad leader', 'SGT'] };
  const baseRefresh = P.refreshCommandStructure;
  if (baseRefresh) P.refreshCommandStructure = function (         ) {
    const R0 = this.battalion && this.place ? rt(this) : null;
    /* A man asleep in his cot is still his section's: for the length of the net's own reckoning he counts as a man
       aboard does (ai-net.js present: mounted and embarked), so nobody is taken to have fallen because he went to bed
       and no section passes to another man for the night. */
    const abed        = [];
    if (R0) for (const sq of R0.list) for (const q of sq.men) if (q.bn.asleep) { const u = this.unitById(q.unit); if (u && !u.mounted) { u.mounted = true; u.embarkedUnit = true; abed.push(u); } }
    let r     ;
    try { r = baseRefresh.apply(this, arguments       ); }
    finally { for (const u of abed) { u.mounted = null; u.embarkedUnit = false; } }
    const B = this.battalion, R = rt(this), net = this.commandNet;
    if (!B || !R || !net || !this.place || !B.hq) return r;
    const mine = (key        )          => R.squads.has(key);
    const uid = (pid     )      => (pid != null && B.people[pid] ? B.people[pid].unit : null);
    const up = (pid     )          => upright(this.unitById(uid(pid)));
    /* each section's commander is its leader while he lives, asleep or awake */
    for (const sq of R.list) {
      const node = net.squads[sq.key], S0 = B.squads[sq.key]; if (!node) continue;
      if (up(S0.leader)) node.leader = uid(S0.leader);
      const second = S0.people.find((pid        ) => { const q = R.rows.get(pid); return q && q.second && up(pid); });
      if (second && uid(second) !== node.leader) node.deputy = uid(second);
    }
    /* the net's own threes, with the battalion's squads taken out of them; then the battalion's platoons */
    net.platoons = net.platoons.filter((p     ) => {
      if (p.battalion) return false;
      if (p.team !== 0) return true;
      p.squads = p.squads.filter((k        ) => !mine(k));
      if (!p.squads.length) return false;
      if (!p.squads.some((k        ) => net.squads[k] && net.squads[k].leader === p.leader)) p.leader = net.squads[p.squads[0]] ? net.squads[p.squads[0]].leader : p.leader;
      for (const k of p.squads) if (net.squads[k]) net.squads[k].platoon = p.id;
      return true;
    });
    const keep      = R.platoons || (R.platoons = {});
    const platoon = (id        , squads          , leaders       )       => {
      const keys = squads.filter((k) => net.squads[k]); if (!keys.length) return;
      const leader = leaders.map(uid).find((id2     ) => id2 != null && upright(this.unitById(id2)));
      const p = keep[id] || (keep[id] = { id, team: 0, squads: keys, leader: null, reports: [], readiness: {}, nextOrder: 0, battalion: true });
      p.squads = keys; p.leader = leader != null ? leader : net.squads[keys[0]].leader;
      net.platoons.push(p);
      for (const k of keys) net.squads[k].platoon = id;
    };
    for (const C of B.companies) {
      for (const pl of C.platoons) platoon('bn:' + pl.n, [pl.hq.squad, ...pl.sections.map((s     ) => s.squad)], [pl.commander, pl.sergeant, ...pl.sections.map((s     ) => s.commander)]);
      platoon('bn:' + C.key + ':hq', [C.hq.squad], [C.commander, C.sergeantMajor]);
    }
    platoon('bn:10', B.support.sections.map((s     ) => s.squad), [B.support.commander, B.support.sergeant]);
    platoon('bn:11', B.mt.sections.map((s     ) => s.squad), [B.mt.commander, B.mt.sergeant]);
    platoon('bn:12', ['BN HQ', 'COOKS', 'STORES'], [B.hq.commander, B.cooks.commander]);
    /* every man's appointment and rank, by the roll */
    for (const pid in B.people) {
      const m = B.people[pid], u = this.unitById(m.unit); if (!u) continue;
      const k = RANK[m.appointment] || ['Rifleman', 'PVT'];
      u.commandRole = k[0]; u.rank = k[1];
      if (m.lead || /commander|officer|sergeant|Signaller/.test(m.appointment)) u.radio = true;
    }
    /* the side's one company node: the commanding officer */
    const co = net.company && net.company[0], cdr = this.unitById(uid(B.hq.commander));
    if (co && upright(cdr)) co.commander = cdr.id;
    return r;
  };

  /* ==== SLEEP ===================================================================================================== */

  /* Off the field as a place's unmanned man is (alive false, editorRemoved): every loop of the battle passes him by.
     Not `mounted`, as a man aboard is: the battle keeps a mounted man's heart beating every step (heart.js), which
     for three hundred and fifty sleepers was 1.7 ms of a 6 ms step. The net is told he is there by other means
     (asleepOnNet, below). */
  function park(sim     , R     , q     , u     )       {
    if (q.bn.asleep || !u.alive) return;
    u.alive = false; u.editorRemoved = true; u.asleepInCot = true; u.path = []; u.goal = null;
    /* (what the battle kept of his last step to reckon his speed from: bodies.js goes on reckoning it for any man who
       has one) */
    u._was = undefined; u.groundSpeed = 0;
    u.intent = 'Asleep';
    q.bn.asleep = true; sim.battalion.stats.parked++;
    if (SIM.menMoved) SIM.menMoved();
  }
  function unpark(sim     , R     , q     , within         )          {
    if (!q.bn.asleep) return false;
    const u = sim.unitById(q.unit); if (!u) return false;
    u.editorRemoved = false; u.asleepInCot = false; u.alive = upright(u);
    q.bn.asleep = false; q.bn.wokeAt = sim.time; sim.battalion.stats.woken++;
    const c = sim.place.stations[q.bn.cot];
    if (c) { u.x = c.x; u.y = c.y; }
    if (sim.markPlaced) sim.markPlaced(u);
    if (SIM.menMoved) SIM.menMoved();
    prod(q, sim, within || 0);
    return true;
  }
  /* The eyes a sleeping room is made units for: the player's own man, a man he holds, the points the page gives. */
  function eyes(sim     )        {
    const PL = sim.place, out        = [];
    const you = PL.you != null ? sim.unitById(PL.you) : null; if (you && you.alive) out.push(you);
    for (const u of sim.units) if (u.possessed && u.alive && u !== you) out.push(u);
    for (const p of sim.battalion.eyes || []) if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) out.push(p);
    return out;
  }
  function seen(sim     , R     , room        )          {
    const r = sim.place.lines.rooms[room]; if (!r || !R.eyes.length) return false;
    const d = BN.sleep.see;
    for (const e of R.eyes) if (e.x > r.x0 - d && e.x < r.x1 + d && e.y > r.y0 - d && e.y < r.y1 + d) return true;
    return false;
  }
  function sleepTick(sim     , R     , h        )       {
    R.eyes = eyes(sim);
    const look      = {};
    const lit = (room        )          => (look[room] !== undefined ? look[room] : (look[room] = seen(sim, R, room)));
    for (const sq of R.list) for (const q of sq.men) {
      const X = q.bn;
      if (X.asleep) {
        /* should he be up? Asked the way the place would ask it. */
        const w = battalionWant.call(sim, q, h);
        if (!w || w.key !== 'bn:sleep') unpark(sim, R, q, upIn(sim));
        else if (X.room && lit(X.room)) unpark(sim, R, q);
        continue;
      }
      const u = sim.unitById(q.unit); if (!u || !u.alive || u.possessed) continue;
      /* A man who has walked into something on his way (the corner of a table his route was cut across, the
         sandbags at a gate) and has not gained a metre in twenty seconds looks for his way again from where he
         stands. Left alone he stood there for good (seen: a relief on his way out of his room at 22:00 stood an
         hour against a table). A man in a file is his body's business, and one held by another duty is theirs. */
      if (q.state === 'walk' && !X.body && !elsewhere(q) && q.goal && Math.hypot(q.goal.x - u.x, q.goal.y - u.y) > 2) {
        const m = X.mv;
        if (!m || Math.hypot(u.x - m.x, u.y - m.y) > 1) X.mv = { x: u.x, y: u.y, t: sim.time };
        else if (sim.time - m.t > BN.walk.held) { m.t = sim.time; q.tries = 0; q.routeAt = 0; u.path = []; q.pathRef = null; sim.battalion.stats.rerouted++; }
      } else if (X.mv) X.mv = null;
      if (q.wantKey !== 'bn:sleep' || q.state !== 'there') continue;
      if (sim.time > 1.5 && sim.time - Math.max(q.arrived || 0, X.wokeAt || 0) < BN.sleep.settle) continue;
      if (X.room && lit(X.room)) continue;
      /* (he may have been woken and not yet have thought about it: what he would want now, not what he last wanted) */
      const w = battalionWant.call(sim, q, h);
      if (!w || w.key !== 'bn:sleep') { if (q.nextThink - sim.time > upIn(sim)) prod(q, sim, upIn(sim)); continue; }
      park(sim, R, q, u);
    }
  }
  P.battalionRouse = function (           men        , opts      )         {
    const R = rt(this), B = this.battalion; if (!R || !B) return 0;
    const until = this.place.clock + (opts && opts.hours != null ? opts.hours : 1);
    const rows        = men && men.length ? men.flat().map((m     ) => (m && m.bn ? m : typeof m === 'string' ? R.rows.get(m) : R.rows.get(B.byUnit[m && m.id != null ? m.id : m]))).filter(Boolean) : [...R.rows.values()];
    let n = 0;
    for (const q of rows) { q.bn.upUntil = Math.max(q.bn.upUntil, until); if (unpark(this, R, q, opts && opts.within != null ? opts.within : upIn(this))) n++; else prod(q, this, 1); }
    if (n) R.say('Roused: ' + n + ' men out of their cots.');
    return n;
  };
  P.battalionEyes = function (           points       )       { if (this.battalion) this.battalion.eyes = Array.isArray(points) ? points : []; };

  /* ==== THE GUARD ================================================================================================= */

  const guardDay = (clock        )         => Math.floor((clock - BN.day.guardMount) / 24);
  const reliefOn = (h        )         => { const n = BN.guard.reliefs; return (n - (Math.floor(h / BN.guard.relief) % n)) % n; };
  const isNight = (h        )          => h >= BN.day.night[0] || h < BN.day.night[1];

  function mountGuard(sim     , R     , g        , first         )       {
    const B = sim.battalion, PL = sim.place, L = PL.lines, old = B.guard;
    const ci = (((g + R.week) % 3) + 3) % 3, C = B.companies[ci]; if (!C) return;
    const secs           = [...C.platoons[0].sections, ...C.platoons[1].sections].map((s     ) => s.squad);
    const reliefs             = [];
    for (let r = 0; r < BN.guard.reliefs; r++) {
      const a = B.squads[secs[2 * r]], b = B.squads[secs[2 * r + 1]];
      /* eighteen sentries, then the two commanders */
      reliefs.push([...a.people.filter((p        ) => p !== a.leader), ...b.people.filter((p        ) => p !== b.leader), a.leader, b.leader]);
    }
    const posts        = [];
    const post = (label        , station        , night         )       => { if (station != null && station >= 0 && PL.stations[station]) posts.push({ k: posts.length, label, station, night, holder: null, incoming: null }); };
    for (const gt of L.wire.gates) post(String(gt.label).toLowerCase(), gt.post, false);
    post('the armoury\'s post', L.armoury.post, false);
    post('the ammunition point\'s post', L.ammo.post, false);
    const dayT = new Set        (BN.guard.dayTowers);
    for (const t of L.wire.towers) if (dayT.has(t.k)) post('tower ' + (t.k + 1), t.station, false);
    for (const t of L.wire.towers) if (!dayT.has(t.k)) post('tower ' + (t.k + 1), t.station, true);
    const G      = { day: g, company: C.key, commander: C.platoons[0].commander, sergeant: C.platoons[0].sergeant, hq: C.platoons[0].hq.squad, squads: secs, reliefs, posts, on: -1, night: null, room: C.office, mounted: +PL.clock.toFixed(3) };
    /* the old guard: a sentry stays until he is relieved; the rest go back to their company and hand in */
    if (old) {
      const stay = new Set        ();
      for (const p of old.posts) if (p.holder) { const n = posts.find((x) => x.station === p.station); if (n) { n.holder = p.holder; stay.add(p.holder); } }
      for (const key of [...old.squads, old.hq]) { const sq = R.squads.get(key); if (sq) sq.guard = false; }
      for (const pid of [...old.reliefs.flat(), old.commander, old.sergeant]) {
        const q = R.rows.get(pid); if (!q || !q.bn.guard) continue;
        if (stay.has(pid)) q.bn.guard = { old: true, post: posts.find((n) => n.holder === pid).k, as: 'hold' };
        else offGuard(sim, R, q);
      }
    }
    for (const key of [...secs, G.hq]) { const sq = R.squads.get(key); if (sq) { sq.guard = true; if (sq.body) dissolve(sim, R, sq.body); } }
    reliefs.forEach((list, r) => list.forEach((pid, j) => { const q = R.rows.get(pid); if (q) { q.bn.guard = { r, j, post: null, as: null }; onGuard(sim, R, q, first); } }));
    for (const [pid, role] of [[G.commander, 'commander'], [G.sergeant, 'sergeant']]         ) { const q = R.rows.get(pid); if (q) { q.bn.guard = { hq: role, post: null, as: null }; onGuard(sim, R, q, first); } }
    B.guard = G;
    guardAssign(sim, R, sim.placeHour(), first);
    if (!first) R.say('The new guard mounts: ' + C.label + ', ' + reliefs.flat().length + ' men in three reliefs, and its commander and sergeant.');
  }
  /* A man coming onto the guard is armed and has his ammunition: at the start because he never handed it in, and at a
     guard mounting by the armoury's own acts (not walked through the hatch: see the report). */
  function onGuard(sim     , R     , q     , first         )       {
    const u = sim.unitById(q.unit); if (!u) return;
    u.routine.dress = null;
    if (!first && u.lifeArms && sim.armsDraw) { sim.armsDraw(u); if (sim.ammoDraw) sim.ammoDraw(u); }
    prod(q, sim, 2);
  }
  function offGuard(sim     , R     , q     )       {
    const u = sim.unitById(q.unit);
    q.bn.guard = null;
    if (u) {
      u.routine.dress = 'barracks';
      const A = u.lifeArms, out = !A || A.weapon === 'out';
      if (out && sim.armsHandIn) sim.armsHandIn(u, { rack: q.company, n: q.bn.n }); else if (out && sim.armsStow) sim.armsStow(u, { rack: q.company, n: q.bn.n });
    }
    prod(q, sim, 2);
  }
  /* Who should be on each post now, and so who is on his way to it. */
  function guardAssign(sim     , R     , h        , first          )       {
    const G = sim.battalion.guard; if (!G) return;
    const on = reliefOn(h), night = isNight(h);
    G.on = on; G.night = night;
    for (const p of G.posts) {
      const want = !p.night || night, man = want ? G.reliefs[on][p.k] : null;
      if (p.incoming && p.incoming !== man) { const qi = R.rows.get(p.incoming); if (qi && qi.bn.guard) { qi.bn.guard.post = null; qi.bn.guard.as = null; prod(qi); } p.incoming = null; }
      if (!want) { if (p.holder) relieve(sim, R, p); continue; }
      if (p.holder === man || !man || p.incoming === man) continue;
      const q = R.rows.get(man); if (!q || !q.bn.guard) continue;
      leaveBody(sim, R, q);
      if (!p.holder || first) { if (p.holder) relieve(sim, R, p); p.holder = man; claim(sim, p, q); q.bn.guard.post = p.k; q.bn.guard.as = 'hold'; }
      else { p.incoming = man; q.bn.guard.post = p.k; q.bn.guard.as = 'in'; }
      if (q.bn.asleep) unpark(sim, R, q, 5); else prod(q, sim, 3);
    }
    for (const pid of G.reliefs.flat()) { const q = R.rows.get(pid); if (q && !q.bn.asleep && q.bn.guard && q.bn.guard.post == null) prod(q, sim, 3); }
  }
  /* The post's own place is the new sentry's from the moment it is his. The man he relieves stands on it until he
     next thinks, and while it was his the place sent the new man to any other free post of its kind in that stretch
     of wire (places.js placeResolve): seen, the relief for tower 2 walked 240 m to tower 1 and tower 2 stood empty. */
  function claim(sim     , p     , q     )       { const s = sim.place.stations[p.station]; if (s) s.busy = q.pid; }
  function relieve(sim     , R     , p     )       {
    const q = R.rows.get(p.holder); p.holder = null;
    if (!q || !q.bn.guard) return;
    if (q.bn.guard.old) offGuard(sim, R, q); else { q.bn.guard.post = null; q.bn.guard.as = null; prod(q); }
  }
  function guardTick(sim     , R     , h        )       {
    const B = sim.battalion, PL = sim.place, G = B.guard; if (!G) return;
    const g = guardDay(PL.clock);
    if (g !== G.day) { mountGuard(sim, R, g, false); return; }
    if (reliefOn(h) !== G.on || isNight(h) !== G.night) guardAssign(sim, R, h);
    for (const p of G.posts) {
      if (!p.incoming) continue;
      const qi = R.rows.get(p.incoming);
      if (!qi || !qi.bn.guard || !upright(sim.unitById(qi.unit))) { p.incoming = null; continue; }
      if (!p.holder || there(qi, 'bn:g:in:' + p.k)) {
        if (p.holder) relieve(sim, R, p);
        p.holder = p.incoming; p.incoming = null; claim(sim, p, qi); qi.bn.guard.as = 'hold'; prod(qi);
      }
    }
  }
  const stationWant = (key        , s     , pose        , doing        , more      )      => ({ key, room: s.room, kind: s.kind, station: s, pose, doing, ...(more || {}) });
  /* On his post, or going to relieve the man on it. */
  function guardPost(sim     , R     , q     , X     )      {
    const g = X.guard, G = sim.battalion.guard; if (!G || g.post == null) return null;
    const p = G.posts[g.post], s = p && sim.place.stations[p.station]; if (!s) return null;
    if (g.as === 'in' && p.holder && p.holder !== q.pid) {
      const a = (s.face || 0) + Math.PI / 2;
      return { key: 'bn:g:in:' + p.k, at: { x: s.x + Math.cos(a) * BN.guard.beside, y: s.y + Math.sin(a) * BN.guard.beside }, face: s.face || 0, pose: 'stand', plain: true, armed: true, doing: 'the guard: relieving the sentry on ' + p.label };
    }
    return stationWant('bn:g:post:' + p.k, s, 'sentry', 'on guard: ' + p.label, { armed: true });
  }
  /* The rest of a guard's day. */
  function guardRest(sim     , R     , q     , X     , h        )      {
    const g = X.guard, G = sim.battalion.guard, PL = sim.place, room = G ? PL.rooms[G.room] : null;
    if (!G || g.old) return null;
    const nightIn = h >= BN.day.bed || h < BN.day.reveille;
    const inRoom = (k        , doing        )      => (room ? { key: 'bn:g:room:' + k, at: { x: room.x0 + 2.6 + k * 1.3, y: room.y0 + 4.6 }, face: SO, pose: 'stand', plain: true, armed: true, doing } : cotSide(sim, q, X, 'bn:g:room', 'stand', doing, true));
    if (g.hq) {
      const awake = g.hq === 'commander' ? !nightIn : nightIn || h >= 14;
      if (!awake && (g.hq === 'commander' || h >= 8)) return sleepWant(sim, q, X, 'asleep: the guard\'s ' + g.hq + ', off watch');
      return inRoom(g.hq === 'commander' ? 0 : 1, 'the guard ' + g.hq + ', in the guardroom');
    }
    if (g.r === G.on) {
      if (g.j === 18) return { key: 'bn:g:rounds', route: 'outerwire', pose: 'walk', armed: true, loop: true, plain: true, doing: 'commander of the relief: round the wire, visiting his sentries' };
      if (g.j === 19) return inRoom(2, 'second commander of the relief, in the guardroom');
      return cotSide(sim, q, X, 'bn:g:standby', 'sit', 'the guard: standing by, dressed and armed', true);
    }
    if (nightIn) return sleepWant(sim, q, X, 'off: asleep between his turns on guard');
    return cotSide(sim, q, X, 'bn:g:off', 'sit', 'off: between his turns on guard');
  }

  /* ==== THE COOKHOUSE ============================================================================================= */

  function messGround(sim     , R     )      {
    if (R.messGround) return R.messGround;
    const PL = sim.place, K = PL.lines.cookhouse, room = PL.rooms[K.dining], hot = K.hotplate.map((id        ) => PL.stations[id]);
    const kx = room.x0, y0 = room.y0, pitch = BN.mess.pitch, Q        = [];
    const top = Math.min(...hot.map((s     ) => s.y));
    /* the file: from two paces short of the hotplate up the servery's side of the hall, then along the north wall */
    for (let y = top - 1.9; y > y0 + 1; y -= pitch) Q.push({ x: kx + 2.6, y });
    for (let x = kx + 3.5; x < room.x1 - 1.4; x += pitch) Q.push({ x, y: y0 + 1.3 });
    const d = K.doors[0];
    return (R.messGround = { K, room, hot, Q, serve: K.serve.slice(), seats: K.dine.map((id        ) => PL.stations[id]), door: { x: d.x, y: d.y - 2.4 } });
  }
  const cookAt = (R     , id        )      => R.cooks.find((c     ) => c.state === 'there' && c.station && c.station.id === id);
  const eatFor = (q     )         => (BN.mess.eat[0] + (BN.mess.eat[1] - BN.mess.eat[0]) * ((q.seed >>> 9) % 1000) / 1000) * 60;
  const onDuty = (sim     , X     )          => { const g = X.guard; return !!g && (g.post != null || !!g.old || (!g.hq && g.r === sim.battalion.guard.on)); };
  /* A man who can come to a meal now. */
  function mealFree(sim     , q     )          {
    const X = q.bn, u = sim.unitById(q.unit);
    const D = RD(rt(sim));      // (a man of a range day comes when his weapon is back: THE RANGE DAY)
    return !!u && u.alive && !X.asleep && !X.meal && !elsewhere(q) && q.state !== 'aboard' && q.state !== 'carry' && !u.possessed && !onDuty(sim, X) && !(D && D.held.has(q));
  }
  function mealGo(sim     , R     , M     , q     )       {
    leaveBody(sim, R, q);
    q.bn.meal = { id: M.id, step: 'go', t: sim.time };
    M.going.push(q); M.flow++; M.sent++;
  }
  function mealJoin(sim     , M     , q     )       {
    const X = q.bn; if (!X.meal || X.meal.id !== M.id || X.meal.step !== 'go') return;
    X.meal.step = 'queue'; X.meal.joined = sim.time; X.meal.joinedH = sim.place.clock;
    const i = M.going.indexOf(q); if (i >= 0) M.going.splice(i, 1);
    M.queue.push(q); prod(q);
  }
  function mealLeave(sim     , M     , q     , why        )       {
    const X = q.bn, m = X.meal; if (!m) return;
    for (const list of [M.going, M.queue, M.eating]) { const i = list.indexOf(q); if (i >= 0) list.splice(i, 1); }
    M.hot.forEach((s     , i        ) => { if (s && s.q === q) M.hot[i] = null; });
    if (m.seat != null) { const s = sim.place.stations[m.seat]; if (s && s.busy === q.pid && q.station !== s) s.busy = null; }
    X.meal = null; M.flow--;
    if (why === 'ate') { X.ate = M.id; M.ate++; } else M.left.push({ pid: q.pid, why, step: m.step });
    prod(q);
  }
  function messTick(sim     , R     , h        )       {
    const PL = sim.place, B = sim.battalion, D = BN.day, day = Math.floor(PL.clock / 24), clock = PL.clock, G = messGround(sim, R);
    let M = R.mess.cur;
    if (!M) {
      for (let mi = 0; mi < D.meals.length; mi++) {
        const m = D.meals[mi], id = day + ':' + m.key;
        if (R.mess.last === id || h < m.calls[0] || h >= m.calls[m.calls.length - 1] + D.mealOpen) continue;
        /* the companies take the sittings by turns, a day about; the rest are shared between them */
        const turn = (k        )      => B.companies[(((k + day + mi) % 3) + 3) % 3];
        const coy = (C     )           => [C.hq.squad, ...C.platoons.flatMap((pl     ) => [pl.hq.squad, ...pl.sections.map((s     ) => s.squad)])];
        M = R.mess.cur = { id, key: m.key, mi, day, calls: m.calls.map((c        ) => day * 24 + c), close: day * 24 + m.calls[m.calls.length - 1] + D.mealOpen,
          groups: [[...coy(turn(0)), 'SP 1', 'SP 2', 'SP 3', 'SP 4'], [...coy(turn(1)), 'MT 1', 'MT 2', 'MT 3', 'BN HQ', 'STORES'], coy(turn(2))],
          called: 0, pending: []            , going: []         , queue: []         , hot: [null, null, null]         , eating: []         , flow: 0, sent: 0, ate: 0, left: []         , waits: []            , waitsH: []            , nextAt: 0, late: 0,
          t0: sim.time, first: null       , last: null       , openH: +h.toFixed(3), peak: 0 };
        R.mess.n++;
        R.say('The cookhouse opens for ' + m.key + ': three sittings.');
        for (const c of R.cooks) prod(c, sim, 2);
        break;
      }
      if (!M) return;
    }
    /* the sittings, as the clock calls them */
    while (M.called < M.calls.length && clock >= M.calls[M.called]) { M.pending.push(...M.groups[M.called]); M.called++; R.say('The ' + ['first', 'second', 'third'][M.called - 1] + ' sitting of ' + M.key + ' is called.'); }
    /* a man in the meal whom something else has taken: out of it, so the file does not wait on him */
    const gone = (q     )          => elsewhere(q) || q.bn.asleep || !upright(sim.unitById(q.unit)) || (!!q.bn.guard && q.bn.guard.post != null);
    for (const list of [M.going, M.queue, M.eating]) for (let i = list.length - 1; i >= 0; i--) { const q = list[i]; if (gone(q)) mealLeave(sim, M, q, 'called away'); }
    for (const s of M.hot) if (s && gone(s.q)) mealLeave(sim, M, s.q, 'called away');
    /* A section is let go when the last one has had its time at the hotplate (so many seconds a man: his plate at
       one of three places, and his steps up to it and away), while the file is not already long and there are
       seats. Not by how many are on their way: at the place's faster clocks the walk is long and the plate short. */
    const per = (Math.max(BN.mess.serve / Math.max(1, PL.speed || 1), BN.mess.floor) + BN.mess.step) / Math.max(1, G.hot.length);
    while (M.pending.length) {
      const sq = R.squads.get(M.pending[0]);
      const men = sq ? sq.men.filter((q     ) => q.bn.ate !== M.id && mealFree(sim, q)) : [];
      if (!men.length) { M.pending.shift(); continue; }
      /* after the time the meal is kept, nobody more is sent for: whoever the hotplate could not take by then goes
         without (at the place's faster clocks the walk and the file do not shorten with the hours) */
      if (clock >= M.close) { for (const key of M.pending) { const x = R.squads.get(key); if (x) M.late += x.men.filter((q     ) => q.bn.ate !== M.id && mealFree(sim, q)).length; } M.pending.length = 0; break; }
      if (sim.time < M.nextAt || M.queue.length > BN.mess.file) break;
      if (M.flow + men.length > G.seats.length) break;
      M.pending.shift(); M.nextAt = sim.time + men.length * per;
      if (sq.body) dissolve(sim, R, sq.body);
      for (const q of men) mealGo(sim, R, M, q);
      const lead = sim.unitById(men[0].unit);
      const near = men.filter((q     ) => { const u = sim.unitById(q.unit); return Math.hypot(u.x - lead.x, u.y - lead.y) < 40; });
      if (near.length > 1 && Math.hypot(lead.x - G.door.x, lead.y - G.door.y) > BN.body.far) {
        startBody(sim, R, sq, near, { kind: 'meal', dest: G.door, doing: 'to ' + M.key + ' with his section',
          done: (b     ) => { for (const q of b.men) { const u = sim.unitById(q.unit); if (u && Math.hypot(u.x - G.door.x, u.y - G.door.y) < 10) mealJoin(sim, M, q); } } });
      }
      for (const q of men) prod(q, sim, 1);
    }
    /* whoever could not come with his sitting comes when he can, while the meal is kept for him */
    if (M.called && !M.pending.length && sim.time >= M.nextAt && clock < M.close && M.queue.length <= BN.mess.file && M.flow < G.seats.length) {
      const due = new Set        (); for (let k = 0; k < M.called; k++) for (const key of M.groups[k]) due.add(key);
      sweep: for (const sq of R.list) {
        if (sq.kind === 'cooks' || !due.has(sq.key)) continue;
        for (const q of sq.men) {
          if (q.bn.ate === M.id || !mealFree(sim, q)) continue;
          mealGo(sim, R, M, q); prod(q, sim, 1); M.nextAt = sim.time + per;
          break sweep;
        }
      }
    }
    M.peak = Math.max(M.peak, M.queue.length);
    /* a man on his own, at the door: into the file */
    for (let i = M.going.length - 1; i >= 0; i--) {
      const q = M.going[i], X = q.bn;
      if (!X.meal || X.meal.id !== M.id) { M.going.splice(i, 1); continue; }
      if (!X.body && there(q, 'bn:mealgo')) mealJoin(sim, M, q);
    }
    /* the hotplate: three places, a cook opposite each */
    for (let i = 0; i < M.hot.length; i++) {
      const s = M.hot[i];
      if (s) {
        const q = s.q;
        if (!q.bn.meal || q.bn.meal.step !== 'hot') { M.hot[i] = null; continue; }
        if (!there(q, 'bn:hot:' + i)) continue;
        const cook = cookAt(R, G.serve[i]);
        if (!cook) { s.since = 0; continue; }
        if (!s.since) { s.since = sim.time; s.h0 = clock; s.need = BN.mess.serve * hands(sim, sim.unitById(cook.unit)); continue; }
        if ((clock - s.h0) * 3600 < s.need || sim.time - s.since < BN.mess.floor) continue;
        const seat = G.seats.find((d     ) => !d.busy);
        if (!seat) continue;                                              // nowhere to sit: he stands with his plate, and the place behind him waits
        seat.busy = q.pid;
        const m = q.bn.meal; m.step = 'eat'; m.seat = seat.id; m.served = sim.time;
        M.waits.push(+(sim.time - m.joined).toFixed(1)); M.waitsH.push(+((clock - m.joinedH) * 60).toFixed(2));
        if (M.first == null) M.first = +clock.toFixed(4);
        M.last = +clock.toFixed(4);
        M.hot[i] = null; M.eating.push(q); prod(q);
      } else if (M.queue.length && G.hot[i] && cookAt(R, G.serve[i])) {
        const q = M.queue[0], uq = sim.unitById(q.unit);
        /* the next man: at the head of the file, or closing up to it */
        if (!/^bn:q:/.test(q.wantKey) || !(q.state === 'there' || Math.hypot(uq.x - G.Q[0].x, uq.y - G.Q[0].y) < BN.mess.head)) continue;
        M.queue.shift(); q.bn.meal.step = 'hot'; q.bn.meal.hot = i; M.hot[i] = { q, since: 0 };
        prod(q); for (const o of M.queue) prod(o);
      }
    }
    /* at the table */
    for (let i = M.eating.length - 1; i >= 0; i--) {
      const q = M.eating[i], m = q.bn.meal;
      if (!m || m.step !== 'eat') { M.eating.splice(i, 1); continue; }
      if (!there(q, 'bn:eat')) continue;
      if (!m.sat) { m.sat = sim.time; m.satH = clock; continue; }
      if ((clock - m.satH) * 3600 >= eatFor(q) && sim.time - m.sat >= BN.mess.eatFloor) mealLeave(sim, M, q, 'ate');
    }
    /* the meal is over when everybody called has been through, and the time it is kept for the rest has gone */
    if (M.called >= M.calls.length && !M.pending.length && M.flow <= 0 && clock >= M.close) {
      const missed        = [];
      for (const sq of R.list) if (sq.kind !== 'cooks') for (const q of sq.men) if (q.bn.ate !== M.id) missed.push({ pid: q.pid, squad: sq.key, why: !upright(sim.unitById(q.unit)) ? 'a casualty' : onDuty(sim, q.bn) ? 'on guard' : q.bn.asleep ? 'asleep' : elsewhere(q) ? 'on another duty' : 'not sent for in time' });
      const sorted = (a          )           => a.slice().sort((x, y) => x - y), at = (a          , f        )         => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * f))] : 0);
      const mean = (a          )         => (a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2) : 0);
      const w = sorted(M.waits), wh = sorted(M.waitsH);
      const rec = { id: M.id, key: M.key, day: M.day, opened: M.openH, sent: M.sent, ate: M.ate, notSentFor: M.late, missed, left: M.left, firstServed: M.first, lastServed: M.last, peakFile: M.peak,
        wait: { n: w.length, mean: mean(w), median: at(w, .5), p90: at(w, .9), max: w.length ? w[w.length - 1] : 0 },
        waitClockMin: { mean: mean(wh), median: at(wh, .5), p90: at(wh, .9), max: wh.length ? wh[wh.length - 1] : 0 }, closed: +h.toFixed(3) };
      B.stats.meals.push(rec); if (B.stats.meals.length > 12) B.stats.meals.shift();
      R.say(M.key + ' is over: ' + M.ate + ' ate, ' + missed.length + ' did not.');
      R.mess.last = M.id; R.mess.cur = null;
      for (const c of R.cooks) prod(c, sim, 2);
    }
  }
  function mealWant(sim     , R     , q     , X     )      {
    const m = X.meal, M = R.mess.cur;
    if (!M || m.id !== M.id) { X.meal = null; return null; }
    const G = messGround(sim, R);
    switch (m.step) {
      case 'go': return X.body ? null : { key: 'bn:mealgo', at: G.door, face: SO, pose: 'stand', plain: true, doing: 'going to ' + M.key };
      case 'queue': {
        const k = Math.max(0, M.queue.indexOf(q)), p = G.Q[Math.min(k, G.Q.length - 1)], to = k ? G.Q[Math.min(k, G.Q.length - 1) - 1] : G.hot[0];
        return { key: 'bn:q:' + k, at: p, face: Math.atan2(to.y - p.y, to.x - p.x), pose: 'stand', plain: true, doing: 'in the file for ' + M.key };
      }
      case 'hot': return stationWant('bn:hot:' + m.hot, G.hot[m.hot], 'stand', 'at the hotplate');
      case 'eat': { const s = sim.place.stations[m.seat]; return s ? stationWant('bn:eat', s, 'eat', 'at ' + M.key + ' in the cookhouse') : null; }
    }
    return null;
  }

  /* ==== BODIES ==================================================================================================== */

  /* The streets of the lines. The place's route-finder takes the shortest way through any open door, and a platoon
     room has three: left to it, a file was marched in at one end of another platoon's room and out of its front
     door, through its beds and its men (seen; two men of ten lost the file there, and one file stood 45 minutes).
     Soldiers go by the streets: along the street in front of their own row, down a lane between the huts (or the
     lane past the offices), along the street at the other end. The streets and lanes are read from the rooms the
     ground gives; each leg between two of these points is open ground, so the route-finder walks it straight. */
  function streets(sim     , R     )      {
    if (R.streets) return R.streets;
    const rooms = (Object.values(sim.place.lines.rooms)         ), huts = rooms.filter((r) => r.n > 0);
    const ys = [...new Set(huts.map((r) => r.y1))].sort((a, b) => a - b).map((y) => y + 11);
    const first = huts.filter((r) => r.y1 === huts[0].y1).sort((a, b) => a.x0 - b.x0), lanes           = [];
    const gx0 = Math.min(...rooms.map((r) => r.x0)), gx1 = Math.max(...rooms.map((r) => r.x1));
    lanes.push(gx0 - 6);
    for (let i = 0; i + 1 < first.length; i++) lanes.push((first[i].x1 + first[i + 1].x0) / 2);
    lanes.push(gx1 + 6);
    return (R.streets = { ys, lanes, x0: gx0, x1: gx1, y0: Math.min(...rooms.map((r) => r.y0)), y1: Math.max(...rooms.map((r) => r.y1)) });
  }
  function streetWay(sim     , R     , from     , to     )        {
    const G = streets(sim, R), last = G.ys[G.ys.length - 1];
    const inside = (p     )          => p.x > G.x0 - 10 && p.x < G.x1 + 10 && p.y > G.y0 - 10 && p.y < last + 1;
    const a = inside(from), b = inside(to);
    if (!a && !b) return [to];
    const street = (p     , is         )         => (is ? G.ys.find((y        ) => y >= p.y - 1) ?? last : last);
    const sA = street(from, a), sB = street(to, b);
    /* the lanes he may take: all of them between two places of the lines; the one on its side for a place beyond them */
    const side = (p     , is         )                  => (is || (p.x >= G.x0 && p.x <= G.x1) ? null : [p.x > G.x1 ? G.lanes[G.lanes.length - 1] : G.lanes[0]]);
    const cand = side(to, b) || side(from, a) || G.lanes;
    const lane = cand.slice().sort((p        , q        ) => Math.abs(from.x - p) + Math.abs(to.x - p) - (Math.abs(from.x - q) + Math.abs(to.x - q)))[0];
    /* (a place below the lines and abreast of them, the square or the cookhouse, is come to and left by the street
       along their foot, squarely: not slantwise across the square through the ranks) */
    const abreast = (q     )          => q.x > G.x0 - 10 && q.x < G.x1 + 10;
    const pts        = [];
    if (a || abreast(from)) pts.push({ x: from.x, y: sA });
    if (sA !== sB || !a || !b) { pts.push({ x: lane, y: sA }); pts.push({ x: lane, y: sB }); }
    if (b || abreast(to)) pts.push({ x: to.x, y: sB });
    pts.push(to);
    const out        = []; let at = from;
    for (const q of pts) if (q === to || Math.hypot(q.x - at.x, q.y - at.y) > 2) { out.push(q); at = q; }
    return out;
  }
  function startBody(sim     , R     , sq     , men       , o     )      {
    const PL = sim.place, lead = men[0], ul = sim.unitById(lead.unit), Bd = BN.body;
    if (sq.body) dissolve(sim, R, sq.body);
    for (const q of men) leaveBody(sim, R, q);
    const b      = { id: ++R.seq, squad: sq.key, kind: o.kind, dest: o.dest || null, route: o.route || null, run: !!o.run, doing: o.doing || '', done: o.done || null, armed: !!o.armed, men: men.slice(), state: 'fall', t0: sim.time, marchAt: 0, trail: [], cut: 0, mark: null, fall: [], face: EA, checkAt: 0, way: []         , wi: 0 };
    /* the line it falls in on: outside its room's door when it is there, each squad of the room a line of its own;
       anywhere else, behind its commander where he stands, away from where it is going */
    const room = sq.room ? PL.lines.rooms[sq.room] : null;
    const atHome = room && ul.x > room.x0 - (room.n ? 2 : 12) && ul.x < room.x1 + 16 && ul.y > room.y0 - 2 && ul.y < room.y1 + 12;
    if (atHome) {
      const y = room.door.y + 1.8 + sq.line * 1.3, x = room.door.x + 3 + (men.length - 1) * 1.0;
      men.forEach((q, k) => b.fall.push({ x: x - k * 1.0, y }));
    } else {
      const to = b.dest || (b.route && PL.routes[b.route] ? PL.routes[b.route][0] : { x: ul.x + 1, y: ul.y });
      const a = Math.atan2(to.y - ul.y, to.x - ul.x), c = Math.cos(a), s = Math.sin(a);
      b.face = a;
      let last = { x: ul.x, y: ul.y };
      men.forEach((q, k) => { const p = { x: ul.x - c * k * Bd.pitch, y: ul.y - s * k * Bd.pitch }; if (k && sim.blocked(p.x + 1e-4, p.y + 1e-4, .3)) b.fall.push({ ...last }); else { b.fall.push(p); last = p; } });
    }
    /* the way: by the streets to where it is going, or (a run) by the streets out to the road it runs on */
    const head = b.fall[0];
    if (b.dest) b.way = streetWay(sim, R, head, b.dest);
    else if (b.route) { const G = streets(sim, R), r0 = PL.routes[b.route], ex = r0 ? Math.max(...r0.map((p     ) => p.x)) : G.x1 + 20; b.way = streetWay(sim, R, head, { x: ex, y: G.ys.find((y        ) => y >= head.y - 1) ?? G.ys[G.ys.length - 1] }); }
    men.forEach((q, k) => { q.bn.body = b; q.bn.slot = k; q.bn.strag = false; q.bn.ti = 0; prod(q, sim, .8); });
    sq.body = b; R.bodies.push(b); sim.battalion.stats.bodies++;
    return b;
  }
  function dissolve(sim     , R     , b     , arrived          )       {
    const i = R.bodies.indexOf(b); if (i >= 0) R.bodies.splice(i, 1);
    const sq = R.squads.get(b.squad); if (sq && sq.body === b) sq.body = null;
    for (const q of b.men) if (q.bn.body === b) { q.bn.body = null; q.bn.strag = false; const u = sim.unitById(q.unit); if (u && u.alive) u.pace = 'walk'; prod(q, sim, .6); }
    if (arrived && b.done) b.done(b);
  }
  /* One man out of his body (another duty has him): the file closes up; without its commander it breaks up. */
  function leaveBody(sim     , R     , q     )       {
    const b = q.bn.body; if (!b) return;
    if (b.men[0] === q) { dissolve(sim, R, b); return; }
    const i = b.men.indexOf(q); if (i >= 0) { b.men.splice(i, 1); b.fall.splice(i, 1); }
    b.men.forEach((m     , k        ) => { m.bn.slot = k; });
    q.bn.body = null; q.bn.strag = false; prod(q);
  }
  /* A man's place on his commander's track. */
  function slotOf(b     , k        )      {
    const T = b.trail, i = T.length - 1 - Math.round(k * BN.body.pitch / BN.body.crumb);
    return T[Math.max(0, i)] || b.fall[k] || b.fall[0];
  }
  function bodyWant(sim     , R     , q     , X     )      {
    const b = X.body, k = X.slot, lead = b.men[0], armed = b.armed && armedNow(sim, q);     // (a body with its weapons carries them)
    if (b.state === 'fall') return { key: 'bn:fall:' + b.id + ':' + k, at: b.fall[k] || b.fall[0], face: b.face, pose: 'stand', plain: true, armed, doing: 'falling in: ' + b.doing };
    if (q === lead) {
      if (b.wi < b.way.length) return { key: 'bn:march:' + b.id + ':' + b.wi, at: b.way[b.wi], pose: 'stand', plain: true, run: b.run, armed, doing: b.doing };
      if (b.route) return { key: 'bn:run:' + b.id, route: b.route, pose: 'walk', run: true, loop: true, plain: true, doing: b.doing };
      return { key: 'bn:march:' + b.id + ':end', at: b.dest, pose: 'stand', plain: true, run: b.run, armed, doing: b.doing };
    }
    if (X.strag) {
      const ul = sim.unitById(lead.unit), to = b.dest || { x: ul.x, y: ul.y };
      return { key: 'bn:strag:' + b.id + (b.dest ? '' : ':' + Math.floor(sim.time / 6)), at: { x: to.x, y: to.y }, pose: 'stand', plain: true, run: true, armed, doing: 'catching up: ' + b.doing };
    }
    const s = slotOf(b, k);
    return { key: 'bn:follow:' + b.id, at: { x: s.x, y: s.y }, pose: 'stand', plain: true, run: b.run, armed, doing: b.doing };
  }
  function bodiesTick(sim     , R     )       {
    const Bd = BN.body;
    for (let n = R.bodies.length - 1; n >= 0; n--) {
      const b = R.bodies[n], lead = b.men[0], ul = lead ? sim.unitById(lead.unit) : null;
      if (!ul || !ul.alive || lead.bn.body !== b || elsewhere(lead)) { dissolve(sim, R, b); continue; }
      if (b.state === 'fall') {
        const inLine = (q     )          => there(q, 'bn:fall:' + b.id + ':' + q.bn.slot);
        const late = sim.time - b.t0 > Bd.fallIn;
        if (!late && !b.men.every(inLine)) continue;
        /* he steps off: whoever is not in the line yet comes on by himself */
        for (const q of b.men) if (q !== lead && !inLine(q)) q.bn.strag = true;
        b.state = 'march'; b.marchAt = sim.time; b.trail = [];
        for (let k = b.men.length - 1; k >= 1; k--) {
          const p = b.fall[k], to = b.fall[k - 1], d = Math.hypot(to.x - p.x, to.y - p.y), m = Math.max(1, Math.round(d / Bd.crumb));
          for (let i = 0; i < m; i++) b.trail.push({ x: p.x + (to.x - p.x) * i / m, y: p.y + (to.y - p.y) * i / m });
        }
        b.trail.push({ x: ul.x, y: ul.y });
        for (const q of b.men) prod(q);
        continue;
      }
      /* the corners of his way: he turns as he comes up to each, without halting; at the last he is there */
      if (b.wi < b.way.length) {
        const w = b.way[b.wi], end = b.wi === b.way.length - 1 && !b.route;
        if (end ? there(lead, 'bn:march:' + b.id + ':' + b.wi) : Math.hypot(ul.x - w.x, ul.y - w.y) < 2.2) {
          if (end) { dissolve(sim, R, b, true); continue; }
          b.wi++; prod(lead);
        }
      }
      /* its commander is about something else (his post, a meal): the file breaks up */
      if (sim.time - b.marchAt > 3 && lead.wantKey.indexOf('bn:march:' + b.id + ':') !== 0 && lead.wantKey !== 'bn:run:' + b.id) { dissolve(sim, R, b); continue; }
      const T = b.trail, last = T[T.length - 1];
      if (Math.hypot(ul.x - last.x, ul.y - last.y) >= Bd.crumb) { T.push({ x: ul.x, y: ul.y }); const most = Math.ceil(b.men.length * Bd.pitch / Bd.crumb) + 12; if (T.length > most * 3) { const drop = T.length - most * 2; T.splice(0, drop); b.cut += drop; } }
      /* a commander who is not getting on (men stood in his way, a way that is not one): he looks for his way
         again, and after a minute the file breaks up and each man goes on by himself */
      if (!b.mark || Math.hypot(ul.x - b.mark.x, ul.y - b.mark.y) > 1.5) b.mark = { x: ul.x, y: ul.y, t: sim.time, again: false };
      else if (lead.state !== 'there') {
        const held = sim.time - b.mark.t;
        if (held > Bd.held[0] && !b.mark.again) { b.mark.again = true; lead.tries = 0; lead.routeAt = 0; ul.path = []; lead.pathRef = null; }
        if (held > Bd.held[1]) { R.say(b.squad + ' held up for a minute at (' + ul.x.toFixed(0) + ', ' + ul.y.toFixed(0) + ') ' + b.doing + ': the file breaks up.'); sim.battalion.stats.heldUp = (sim.battalion.stats.heldUp || 0) + 1; dissolve(sim, R, b); continue; }
      }
      const check = sim.time >= b.checkAt; if (check) b.checkAt = sim.time + 1;
      const look = Math.max(1, Math.round(Bd.ahead / Bd.crumb));
      let worst = 0;
      for (let k = 1; k < b.men.length; k++) {
        const q = b.men[k], X = q.bn; if (X.body !== b) continue;
        const u = sim.unitById(q.unit); if (!u || !u.alive) continue;
        const s = slotOf(b, k), d = Math.hypot(s.x - u.x, s.y - u.y);
        const slotAt = b.cut + Math.max(0, T.length - 1 - Math.round(k * Bd.pitch / Bd.crumb));
        if (X.strag) { if (check && d < Bd.back && sim.placeClear(u, s)) { X.strag = false; X.ti = slotAt; prod(q); } continue; }
        if (q.wantKey !== 'bn:follow:' + b.id || q.state === 'stair') continue;
        /* where he is on the commander's track, and the point of it a little ahead of him that he walks to: never
           beyond his own place */
        let ti = Math.max(X.ti || 0, b.cut);
        while (ti < slotAt) { const a = T[ti - b.cut], n2 = T[ti + 1 - b.cut]; if (!n2) break; const da = Math.hypot(a.x - u.x, a.y - u.y); if (da < .5 || Math.hypot(n2.x - u.x, n2.y - u.y) <= da) ti++; else break; }
        X.ti = ti;
        const to = T[Math.min(slotAt, ti + look) - b.cut] || s, dt = Math.hypot(to.x - u.x, to.y - u.y);
        if (check && (dt > Bd.lost || dt > Bd.off && !sim.placeClear(u, to))) { X.strag = true; prod(q); continue; }
        if (d > worst) worst = d;
        /* his place has moved: he walks to keep it (the drill squad's hold, places.js placeFollow) */
        if (!q.goal) q.goal = { x: s.x, y: s.y }; else { q.goal.x = s.x; q.goal.y = s.y; }
        if (d > .5) {
          let path = q.pathRef;
          if (!path || path.length !== 1 || u.path !== path) path = q.pathRef = u.path = [{ x: to.x, y: to.y }]; else { path[0].x = to.x; path[0].y = to.y; }
          if (q.state === 'there') { q.state = 'walk'; u.routine.pose = 'walk'; u.routine.station = null; u.routine.at = null; }
          /* a man who has dropped back steps out at a double and closes up, then walks again: he does not run at
             every pace he loses (the battle trips running men: malfunctions.js), so he doubles from 6 m, walks from 2 m */
          u.pace = b.run || (u.pace === 'run' ? d > 2 : d > 6) ? 'run' : 'walk';
        }
        q.tries = 0; q.routeAt = sim.time + 2;
      }
      /* a body at the run goes at the pace of its slowest man: its commander looks back, and drops to a walk while
         anybody is falling off the back of it (men do not all run alike: talent.js, their legs and their wind) */
      if (b.run && lead.state !== 'there') {
        if (!b.eased && worst > Bd.ease[0]) b.eased = true; else if (b.eased && worst < Bd.ease[1]) b.eased = false;
        ul.pace = b.eased ? 'walk' : 'run';
      }
    }
  }

  /* ==== THE DAY =================================================================================================== */

  /* What a squad should be doing at this hour. */
  function actOf(sim     , R     , sq     , h        , day        )         {
    const D = BN.day, k = sq.kind;
    if (sq.guard) return 'guard';
    /* a section on its range day is on it until its weapons are back, whatever the clock says (THE RANGE DAY) */
    const E = R.rday && !R.rday.over ? R.rday.sq.get(sq.key) : null;
    if (E && E.st !== 'done') return 'range';
    if (k === 'cooks') return !R.mess.cur && (h < D.cooksUp || h >= D.cooksBed) ? 'sleep' : 'cook';      // (a meal is not left half served)
    if (h < D.reveille || h >= D.bed) return 'sleep';
    if (h < D.reveille + D.rise) return 'rise';
    if (h >= D.parade[0] && h < D.parade[1]) return k === 'stores' ? 'store' : 'parade';
    const b = D.blocks.findIndex((s          ) => h >= s[0] && h < s[1]);
    if (b < 0) return 'lines';
    if (k === 'stores') return 'store';
    if (k === 'bnhq') return 'office';
    if (k === 'mt') return 'maintain';
    const ci = k === 'support' ? 1 : Math.max(0, BN.companies.indexOf(sq.company));
    let a = BN.programme[(((ci + day + R.week) % 3) + 3) % 3][b];
    if (a === 'range') a = rangeFor(sim, R, sq, b) ? 'range' : 'weapon';
    if (k === 'coyhq') return a === 'drill' ? 'drill' : 'office';
    return a;
  }
  /* ==== THE RANGE DAY ============================================================================================
     The programme gives a company the range for its first two periods every third day. One of its platoons takes it,
     by turns (a platoon on guard is passed over). The storemen are posted to the company's hatch; each section
     marches as a body to the armoury and draws its weapons through the hatch (armoury.ts armouryCall: each man walked
     to the counter, served by a storeman who has walked to the rack); it marches to the range, where a butt party
     found by another platoon of the company has gone to the gallery; the platoon fires in details of as many men as
     the range has lanes (range.ts rangeDetail), grouping at 100 m, then application at 200 and 300 m while the period
     holds it; it marches back, hands its weapons in through the hatch by the unloading bay, and is let go. The range
     issues its own rounds (range.ts RANGE AMMUNITION): nothing is drawn from the ammunition point for it. The
     platoon commander conducts the practices and does not fire.
     The period's end is kept. A detail is not started unless the time left holds it and the way home, the way home
     taken to be as long as the way out was that day (the draw and the march). At the period's end anything still on
     the range is dismissed. The platoon is not let go until its weapons are back on their racks: it is late for its
     dinner (the cookhouse keeps the meal for a man who could not come) rather than at it armed. */
  const RD = (R     )      => (R.rday && !R.rday.over ? R.rday : null);
  const armedNow = (sim     , q     )          => { const u = sim.unitById(q.unit); return !!u && !u.noFirearm; };
  function rangeFor(sim     , R     , sq     , b        )          {
    if (sq.kind !== 'rifle' && sq.kind !== 'plhq') return false;
    const day = Math.floor(sim.place.clock / 24), D = R.rday;
    if (D && D.day === day && D.company === sq.company) { const E = D.over ? null : D.sq.get(sq.key); return !!E && E.st !== 'done'; }
    if (D && !D.over) return false;
    const AR = sim.armoury, RG = sim.range;
    if (!AR || !AR.open || !RG || !RG.lanes || !RG.lanes.length || !sim.rangeDetail || !sim.rangeButts || !sim.armouryCall) return false;
    if (!AR.open.hatches.some((h     ) => h.id === sq.company)) return false;
    rdayStart(sim, R, sq.company, day, b);
    return !R.rday.over && R.rday.sq.has(sq.key);
  }
  function rdayStart(sim     , R     , co        , day        , b        )       {
    const B = sim.battalion, ci = BN.companies.indexOf(co), C = B.companies[ci], h = sim.placeHour();
    const row = BN.programme[(((ci + day + R.week) % 3) + 3) % 3]; let j = b; while (row[j + 1] === 'range') j++;
    const D      = { id: ++R.seq, day, company: co, platoon: 0, sq: new Map             (), held: new Set     (), officer: null, party: []         , store: []         ,
      stage: 'draw', over: false, why: '', end: BN.day.blocks[j][1], practice: 'grouping', next: []         , cur: null, details: []         , dur: {}       , unfit: []         ,
      partyDown: null, t: { start: +sim.time.toFixed(1), h0: +h.toFixed(3) }        };
    R.rday = D;
    const of = (n        )        => R.list.filter((s     ) => s.platoon === n && s.company === co && (s.kind === 'rifle' || s.kind === 'plhq')).sort((a     , c     ) => (a.kind === 'plhq' ? 9 : a.section) - (c.kind === 'plhq' ? 9 : c.section));
    const turn = Math.floor((day + R.week) / 3);
    let pi = -1;
    for (let k = 0; k < 3 && pi < 0; k++) { const p = (turn + k) % 3, sqs = of(ci * 3 + p + 1); if (sqs.length && sqs.every((s     ) => !s.guard)) pi = p; }
    if (pi < 0) { D.over = true; D.why = 'every platoon of the company is on guard'; return; }
    D.platoon = ci * 3 + pi + 1;
    for (const s of of(D.platoon)) { D.sq.set(s.key, { sq: s, st: 'go', call: null, calls: 0 }); for (const q of s.men) D.held.add(q); }
    const P0 = C && C.platoons[pi]; D.officer = P0 ? R.rows.get(P0.commander) || null : null;
    /* the storemen to the company's hatch: the first there books, the rest fetch */
    const st = R.list.find((s     ) => s.kind === 'stores');
    D.store = st ? st.men.filter((q     ) => upright(sim.unitById(q.unit)) && !q.bn.asleep && !elsewhere(q)) : [];
    if (sim.armouryMan) sim.armouryMan(D.store, [co]);
    /* the butt party, from a section of another platoon of the company that is not on guard */
    for (let k = 1; k < 3 && !D.party.length; k++) {
      for (const s of of(ci * 3 + (pi + k) % 3 + 1)) {
        if (s.kind !== 'rifle' || s.guard) continue;
        const men = s.men.filter((q     ) => bodyFree(sim, q)).slice(0, BN.range.party);
        if (men.length < BN.range.party) continue;
        for (const q of men) leaveBody(sim, R, q);
        const r = sim.rangeButts(men);
        if (r && r.ok) { D.party = men; for (const q of men) D.held.add(q); } else D.why = 'butt party refused: ' + (r && r.why);
        break;
      }
    }
    R.say('The range: ' + D.platoon + ' Platoon of ' + (C ? C.label : co) + ' to the range until ' + D.end + ' h; butt party ' + D.party.length + ', storemen ' + D.store.length + ' at hatch ' + co + '.');
  }
  /* Where a man of the platoon stands while he waits: by the armoury, a file a section beside the company's hatch's
     file; on the range, a file a section behind its rearmost waiting line, a man to a lane. */
  function rdSpot(sim     , D     , sq     , i        , where        )      {
    if (where === 'range') {
      const RG = sim.range, n = RG.lanes.length, L = RG.lanes[i % n];
      let far = -1; for (const d in L.points) far = Math.max(far, +d);
      const w = (L.wait && L.wait[far]) || L.points[far]; if (!w) return null;
      const back = BN.range.back + sq.line * 2.5 + Math.floor(i / n) * 1.2;
      return { x: w.x - RG.ax * back, y: w.y - RG.ay * back, face: RG.axis };
    }
    const H = sim.armoury.open.hatches.find((x     ) => x.id === D.company); if (!H) return null;
    return { x: H.out.x + 3 + sq.line * 1.4, y: H.queue.y + 2 + i, face: SO };
  }
  function rdWant(sim     , R     , q     , X     , sq     )      {
    const D = RD(R), E = D && D.sq.get(sq.key); if (!E) return null;
    const where = E.st === 'toRange' || E.st === 'range' ? 'range' : 'arm', p = rdSpot(sim, D, sq, X.i, where); if (!p) return null;
    const doing = where === 'range' ? 'on the range with his platoon, waiting for his detail' : E.st === 'done' ? 'at the armoury, his weapon handed in, waiting for his platoon' : 'at the armoury with his platoon';
    return { key: 'bn:rd:' + where + ':' + X.i, at: { x: p.x, y: p.y }, face: p.face, pose: 'stand', plain: true, armed: armedNow(sim, q), doing };
  }
  /* A section marched as a body: who of it is free to go, near enough its commander to fall in. */
  function rdMarch(sim     , R     , D     , sq     , where        , doing        )       {
    const men = sq.men.filter((q     ) => bodyFree(sim, q) && !D.party.includes(q)); if (men.length < 2) return;
    const lead = sim.unitById(men[0].unit), to = rdSpot(sim, D, sq, 0, where); if (!to) return;
    const near = men.filter((q     ) => { const u = sim.unitById(q.unit); return Math.hypot(u.x - lead.x, u.y - lead.y) < 40; });
    if (near.length > 1 && Math.hypot(to.x - lead.x, to.y - lead.y) > BN.body.far) startBody(sim, R, sq, near, { kind: 'range', dest: { x: to.x, y: to.y }, doing, armed: true });
  }
  /* A section's call at the hatch: to draw (each falls in on his section's file when served) or to hand in. */
  function rdCall(sim     , D     , sq     , mode        )      {
    const men = sq.men.filter((q     ) => { const u = sim.unitById(q.unit); return upright(u) && !q.bn.asleep && !q.bn.guard && !q.bn.meal && !elsewhere(q) && q.state !== 'aboard' && (mode === 'draw' || !u.noFirearm); });
    if (!men.length) return null;
    const at = rdSpot(sim, D, sq, 0, 'arm');
    return sim.armouryCall([men], mode === 'draw' ? { mode, hatch: D.company, then: at ? { x: at.x, y: at.y, dx: 0, dy: 1, face: at.face } : undefined } : { mode, hatch: D.company });
  }
  const rdShooters = (sim     , D     )        => {
    const out        = [];
    for (const E of D.sq.values()) for (const q of E.sq.men) {
      const u = sim.unitById(q.unit);
      if (q === D.officer || !upright(u) || u.noFirearm) continue;
      /* a launcher has no practice on a rifle range; a man hurt on the way (seen: a gunner fell on the march, was
         wounded and crawled the 240 m to his point while eleven men lay waiting forty minutes) is not put on it */
      const why = u.weapon === 'AT' ? 'a launcher' : u.wounds && u.wounds.length ? 'hurt' : '';
      if (why) { if (!D.unfit.some((x     ) => x.unit === q.unit)) D.unfit.push({ unit: q.unit, pid: q.pid, why }); continue; }
      out.push(q);
    }
    return out;
  };
  function rdStopFiring(sim     , R     , D     , why        )       {
    const RG = sim.range;
    if (RG && (RG.detail || RG.queue.length)) sim.rangeDismiss();
    D.cur = null; D.next.length = 0; D.stage = 'back'; D.why = D.why || why; D.t.fire1 = +sim.time.toFixed(1); D.t.h1 = +sim.placeHour().toFixed(3);
    for (const E of D.sq.values()) if (E.st === 'range' || E.st === 'toRange') E.st = 'back'; else if (E.st === 'go') E.st = 'done';
    R.say('The range: ' + D.platoon + ' Platoon stops firing (' + why + ') and marches back to the armoury.');
  }
  function rdayTick(sim     , R     , h        )       {
    const D = RD(R); if (!D) return;
    const now = sim.time, RG = sim.range;
    /* each section: to the armoury, the draw, to the range; and back, the hand-in */
    for (const E of D.sq.values()) {
      const sq = E.sq;
      switch (E.st) {
        case 'go': E.st = 'toArm'; rdMarch(sim, R, D, sq, 'arm', 'to the armoury with his section, for the range'); break;
        case 'toArm': if (!sq.body) { if (D.stage === 'back') { E.st = 'done'; break; } E.call = rdCall(sim, D, sq, 'draw'); E.calls++; E.st = 'draw'; } break;
        case 'draw':
          if (E.call && E.call.end == null) break;
          if (E.call && sim.armouryRelease) sim.armouryRelease(sq.men);
          if (D.stage === 'back') { E.st = 'toIn'; break; }
          E.st = 'toRange'; rdMarch(sim, R, D, sq, 'range', 'to the range with his section'); break;
        case 'toRange': if (!sq.body) E.st = 'range'; break;
        case 'back': E.st = 'toIn'; rdMarch(sim, R, D, sq, 'arm', 'back to the armoury with his section, to hand in'); break;
        case 'toIn': if (!sq.body) { E.call = rdCall(sim, D, sq, 'in'); E.calls = 1; E.st = 'in'; } break;
        case 'in':
          if (E.call && E.call.end == null) break;
          /* a man the call let go of (not come in its time: seen, a gunner hurt on the march crawling back from the
             range, 330 m at a tenth of a metre a second) is called again; the section waits for him by the hatch */
          if (E.calls < BN.range.calls && sq.men.some((q     ) => armedNow(sim, q) && !elsewhere(q) && upright(sim.unitById(q.unit)))) { E.call = rdCall(sim, D, sq, 'in'); E.calls++; if (E.call) break; }
          /* the section is let go to the rest of its day; a man still armed is in rangeDays' stillArmed */
          E.st = 'done'; for (const q of sq.men) if (!armedNow(sim, q)) D.held.delete(q); break;
      }
    }
    const list = [...D.sq.values()];
    if (D.stage === 'draw' && list.every((E     ) => E.st === 'range')) {
      D.stage = 'fire'; D.t.atRange = +now.toFixed(1); D.t.hRange = +h.toFixed(3); D.next = rdShooters(sim, D);
      R.say('The range: ' + D.platoon + ' Platoon is at the range, ' + D.next.length + ' to fire.');
    }
    if ((D.stage === 'draw' || D.stage === 'fire') && h >= D.end) rdStopFiring(sim, R, D, 'the period is over');
    if (D.stage === 'fire') {
      if (D.cur) {
        const id = D.cur.id, H = RG.history.find((x     ) => x.id === id);
        if (!H && ((RG.detail && RG.detail.id === id) || RG.queue.some((x     ) => x.id === id))) return;
        const rec = { id, practice: D.cur.practice, t0: H && H.t0 != null ? +H.t0.toFixed(1) : D.cur.t0, t1: +(H ? H.t1 : now).toFixed(1), called: D.cur.t0, men: D.cur.men.length,
          fired: H ? H.men.reduce((s        , m     ) => s + (m.fired || 0), 0) : null, halt: H ? H.halt : 'not in the range\'s history', refused: D.cur.refused };
        D.details.push(rec); D.dur[rec.practice] = Math.max(D.dur[rec.practice] || 0, rec.t1 - rec.called);
        D.cur = null;
      }
      if (!D.next.length && D.practice === 'grouping') { D.practice = 'application'; D.next = rdShooters(sim, D); }
      if (!D.next.length) { rdStopFiring(sim, R, D, 'every practice fired'); return; }
      const left = (D.end - h) * 3600 / Math.max(1, sim.place.speed || 1), need = (D.dur[D.practice] || BN.range.est[D.practice]) + (D.t.atRange - D.t.start);
      if (left < need) { rdStopFiring(sim, R, D, 'no time for another ' + D.practice + ' detail'); return; }
      const fit = new Set(rdShooters(sim, D)), chunk = D.next.splice(0, RG.lanes.length).filter((q     ) => fit.has(q));      // (hurt since he was listed: not put on)
      if (!chunk.length) return;
      const off = D.officer && !D.officer.range && upright(sim.unitById(D.officer.unit)) ? D.officer : undefined;
      const r = sim.rangeDetail(chunk, D.practice, { mark: 'butts', officer: off });
      if (!r || !r.ok) { R.say('The range: no detail (' + (r && r.why) + ').'); if (r && /butt|frame|lane/.test(r.why || '')) rdStopFiring(sim, R, D, r.why); return; }
      const again = r.refused.filter((x     ) => /no lane free/.test(x.why)).map((x     ) => chunk.find((q     ) => q.unit === x.unit)).filter(Boolean);
      D.next.unshift(...again);
      D.cur = { id: r.id, practice: D.practice, t0: +now.toFixed(1), men: r.men, refused: r.refused.filter((x     ) => !/no lane free/.test(x.why)) };
      return;
    }
    if (D.stage === 'back') {
      if (D.party.length && sim.rangeButts([]).ok) { for (const q of D.party) D.held.delete(q); D.partyDown = +now.toFixed(1); D.party = []; }
      if (D.party.length || !list.every((E     ) => E.st === 'done')) return;
      for (const q of D.store) if (q.arm && q.arm.duty === 'store') sim.armouryStoreman(q, null);
      D.over = true; D.t.over = +now.toFixed(1); D.t.hOver = +h.toFixed(3); D.t.partyDown = D.partyDown;
      const out = [...D.held].filter((q     ) => armedNow(sim, q)).map((q     ) => q.pid);
      sim.battalion.rangeDays.push({ day: D.day, company: D.company, platoon: D.platoon, end: D.end, why: D.why, t: { ...D.t }, details: D.details.slice(), unfit: D.unfit.slice(),
        calls: list.map((E     ) => ({ squad: E.sq.key, calls: E.calls })), stillArmed: out });
      R.say('The range: ' + D.platoon + ' Platoon has handed in and goes back to its lines; ' + D.details.length + ' details fired' + (out.length ? '; still armed: ' + out.join(', ') : '') + '.');
    }
  }

  /* Where a squad goes to for what it is doing: a point its body marches to before each man takes his own place. */
  function siteOf(sim     , R     , sq     , act        )      {
    const PL = sim.place, L = PL.lines, room = sq.room ? L.rooms[sq.room] : null;
    switch (act) {
      case 'sleep': case 'rise': case 'lines': case 'lecture': return room ? { x: room.door.x + 2.5, y: room.door.y + 2.6 } : null;
      case 'weapon': return room ? { x: room.x0 + 20, y: room.y1 + 6 } : null;
      case 'parade': case 'drill': {
        const q = sq.men[0], s = q && PL.stations[q.bn.par]; if (!s) return null;
        const b = L.square.parade.find((p     ) => p.stations.includes(s.id)), e = b ? PL.stations[b.stations[0]] : s;
        return { x: e.x + 2.5, y: e.y + 1.5 };
      }
      case 'maintain': { const v = R.veh.get(sq.men[0].vehicle); return v ? { x: v.x, y: v.y - 11 } : null; }
    }
    return null;
  }
  const marches = (sq     )          => sq.men.length > 1 && sq.kind !== 'cooks' && sq.kind !== 'stores' && sq.kind !== 'bnhq';
  /* Free to go with his squad. */
  function bodyFree(sim     , q     )          {
    const X = q.bn, u = sim.unitById(q.unit);
    return !!u && u.alive && !X.asleep && !X.meal && !X.guard && !elsewhere(q) && !u.possessed && q.state !== 'aboard' && q.state !== 'carry';
  }
  const DOING      = { sleep: 'back to the lines', rise: 'back to the lines', lines: 'back to the lines', lecture: 'to a lecture in the platoon\'s room', weapon: 'to section training by the hut', parade: 'to the square for the morning parade', drill: 'to the square for drill', maintain: 'to the MT park' };
  function setAct(sim     , R     , sq     , act        , quiet         )       {
    const was = sq.act.key;
    sq.act = { key: act }; sq.actAt = sim.time; sim.battalion.squads[sq.key].act = act;
    if (quiet) return;
    if (sq.body && sq.body.kind !== 'meal') dissolve(sim, R, sq.body);
    for (const q of sq.men) { if (q.bn.asleep && act !== 'sleep') unpark(sim, R, q, upIn(sim)); else if (!q.bn.asleep) prod(q, sim, act === 'rise' ? upIn(sim) : 1.5); }
    if (act === 'guard' || act === 'sleep' && was === 'lines' || !marches(sq)) return;
    const men = sq.men.filter((q     ) => bodyFree(sim, q)); if (men.length < 2) return;
    const lead = sim.unitById(men[0].unit);
    const near = men.filter((q     ) => { const u = sim.unitById(q.unit); return Math.hypot(u.x - lead.x, u.y - lead.y) < 40; });
    if (near.length < 2) return;
    if (act === 'pt') { startBody(sim, R, sq, near, { kind: 'act', route: 'bnrun', run: true, doing: 'physical training: a run round the lines' }); return; }
    const site = siteOf(sim, R, sq, act);
    if (site && Math.hypot(site.x - lead.x, site.y - lead.y) > BN.body.far) startBody(sim, R, sq, near, { kind: 'act', dest: site, doing: DOING[act] || act });
  }
  function plan(sim     , R     , quiet         )       {
    const h = sim.placeHour(), day = Math.floor(sim.place.clock / 24);
    for (const sq of R.list) {
      const a = actOf(sim, R, sq, h, day);
      if (a !== sq.act.key) setAct(sim, R, sq, a, quiet);
      else if (a === 'pt' && !sq.body && !quiet && marches(sq) && sim.time - sq.actAt > 1 && sim.time - (sq.ptAt || -99) > 20) {
        /* a run that has not started (the look began in the middle of it), or whose file broke up */
        sq.ptAt = sim.time; setAct(sim, R, sq, a, false);
      }
    }
  }

  /* ---- each man's own place in what his squad is doing ---- */

  const toward = (from     , to     )         => Math.atan2(to.y - from.y, to.x - from.x);
  function sleepWant(sim     , q     , X     , doing         )      {
    const s = sim.place.stations[X.cot];
    if (s) return stationWant('bn:sleep', s, 'lie', doing || 'asleep');
    const u = sim.unitById(q.unit);
    return { key: 'bn:sleep', at: { x: u.x, y: u.y }, pose: 'lie', plain: true, doing: doing || 'asleep' };
  }
  /* Beside his own bed: stood at it, or sat on it. */
  function cotSide(sim     , q     , X     , key        , pose        , doing        , armed          )      {
    const s = sim.place.stations[X.cot];
    if (!s) { const u = sim.unitById(q.unit); return { key, at: { x: u.x, y: u.y }, pose, plain: true, doing, armed: !!armed }; }
    const a = s.approach || s, room = sim.place.lines.rooms[X.room], mid = room ? (room.y0 + room.y1) / 2 : a.y + 1;
    return { key, at: { x: a.x, y: a.y }, face: pose === 'sit' ? (mid > a.y ? SO : NO) : toward(a, s), pose, plain: true, doing, armed: !!armed };
  }
  const LINES = ['cleaning his kit', 'bulling his boots', 'writing home', 'reading', 'talking', 'making up his bed', 'sweeping the room'];
  function posWant(sim     , R     , q     , X     , sq     , act        , h        )      {
    const PL = sim.place, L = PL.lines, room = X.room ? L.rooms[X.room] : null;
    if (act === 'sleep' && X.upUntil > PL.clock) act = 'lines';
    switch (act) {
      case 'sleep': return sleepWant(sim, q, X);
      case 'rise': return cotSide(sim, q, X, 'bn:rise', 'stand', 'reveille: washing and dressing');
      case 'lecture': {
        if (sq.kind === 'plhq' && room) {
          const mid = (room.y0 + room.y1) / 2;
          return X.i === 0 ? { key: 'bn:lecture', at: { x: room.x0 + 20, y: mid }, face: WE, pose: 'stand', plain: true, doing: 'giving the platoon a lecture' }
            : { key: 'bn:lecture', at: { x: room.x0 + 22.5, y: mid + 2.2 }, face: NO, pose: 'stand', plain: true, doing: 'at the back of the platoon\'s lecture' };
        }
        return cotSide(sim, q, X, 'bn:lecture', 'sit', 'at a lecture in the platoon\'s room');
      }
      case 'weapon': {
        if (!room) break;
        if (sq.kind === 'plhq') return { key: 'bn:weapon', at: { x: room.x0 + 10.5 + X.i * 19, y: room.y1 + 3.2 }, face: SO, pose: 'stand', plain: true, doing: 'going round his sections at their training' };
        const cx = room.x0 + 6 + sq.line * 9.5, cy = room.y1 + 6.5, n = Math.max(2, sq.men.length);
        if (X.i === 0) return { key: 'bn:weapon', at: { x: cx, y: cy - .8 }, face: SO, pose: 'stand', plain: true, doing: 'taking his section at its training on the grass' };
        const a = Math.PI * (X.i - .5) / (n - 1), p = { x: cx + 2.4 * Math.cos(a), y: cy + .2 + 2.4 * Math.sin(a) };
        return { key: 'bn:weapon', at: p, face: toward(p, { x: cx, y: cy - .8 }), pose: 'kneel', plain: true, doing: 'section training on the grass by the hut' };
      }
      case 'parade': case 'drill': {
        if (act === 'parade' && sq.kind === 'bnhq' && q.appointment === 'Regimental sergeant major' && PL.stations[L.square.taker]) return stationWant('bn:taker', PL.stations[L.square.taker], 'stand', 'taking the morning parade');
        const s = PL.stations[X.par]; if (!s) break;
        return act === 'parade' ? stationWant('bn:parade', s, 'attention', 'on the morning parade') : stationWant('bn:drill', s, 'attention', 'drill on the square', { drill: true });
      }
      case 'range': { const w = rdWant(sim, R, q, X, sq); if (w) return w; break; }
      case 'pt': return cotSide(sim, q, X, 'bn:ptwait', 'stand', 'turning out for physical training');
      case 'maintain': {
        const v = R.veh.get(q.vehicle); if (!v || v.departed || v.editorRemoved) break;
        const k = hash(q.pid + ':veh:' + Math.floor(h * 2)) % 3, a = v.angle || 0, f = { x: Math.cos(a), y: Math.sin(a) }, r = { x: -f.y, y: f.x }, hw = (v.w || 6) / 2, hd = (v.d || 2.4) / 2;
        const name = sim.vehicleClass ? sim.vehicleClass(v).name : 'vehicle';
        if (k === 0) { const d = sim.placeDoor(v, 'driver'); return { key: 'bn:veh:0', at: { x: d.x, y: d.y }, face: d.face, pose: 'work', plain: true, doing: 'servicing his ' + name + ': the cab' }; }
        if (k === 1) { const p = { x: v.x + f.x * (hw + .9), y: v.y + f.y * (hw + .9) }; return { key: 'bn:veh:1', at: p, face: a + Math.PI, pose: 'work', plain: true, doing: 'servicing his ' + name + ': under the bonnet' }; }
        const p = { x: v.x - f.x * (hw - 1.6) + r.x * (hd + .7), y: v.y - f.y * (hw - 1.6) + r.y * (hd + .7) };
        return { key: 'bn:veh:2', at: p, face: toward(p, v), pose: 'kneel', plain: true, doing: 'servicing his ' + name + ': the wheels' };
      }
      case 'cook': {
        const K = L.cookhouse;
        if (R.mess.cur && X.i < K.serve.length) return { key: 'bn:serve', room: K.kitchen, kind: 'serve', pose: 'work', doing: 'serving ' + R.mess.cur.key + ' at the hotplate' };
        return { key: 'bn:cook', room: K.kitchen, kind: 'range', pose: 'work', rounds: true, doing: 'cooking for the battalion' };
      }
      case 'store': {
        const bay = L.armoury.bays[X.i % L.armoury.bays.length];
        return { key: 'bn:store', room: bay.room, kind: 'rack', pose: 'work', rounds: true, doing: 'in the armoury: the racks and the register' };
      }
      case 'office': {
        const C = L.companies.find((c     ) => c.key === X.company), s = C && PL.stations[C.desks[X.i % C.desks.length]];
        if (s) return stationWant('bn:office', s, 'sit', sq.kind === 'bnhq' ? 'at battalion headquarters' : 'in the company office');
        break;
      }
    }
    /* in the lines: at a table in the room if one is free, else by his bed; he changes what he is at by the hour */
    const slot = Math.floor(h), doing = 'in the lines: ' + LINES[hash(q.pid + ':lines:' + slot) % LINES.length];
    if (!X.lines || X.lines.slot !== slot) {
      X.lines = { slot, st: null };
      if (room && hash(q.pid + ':table:' + slot) % 3 === 0) { const id = room.mess.find((m        ) => { const s = PL.stations[m]; return s && (!s.busy || s.busy === q.pid); }); if (id != null) X.lines.st = id; }
    }
    const t = X.lines.st != null ? PL.stations[X.lines.st] : null;
    if (t && (!t.busy || t.busy === q.pid)) return stationWant('bn:lines:t:' + slot, t, 'sit', doing);
    return cotSide(sim, q, X, 'bn:lines:' + slot, 'sit', doing);
  }

  /* The battalion's want (S.placeWants, hung last). */
  function battalionWant(           q     , h        )      {
    const X = q.bn; if (!X) return null;
    const sim = this, R = rt(sim); if (!R || !sim.battalion) return null;
    /* another duty has him and has not said where: he stands where he is */
    if (elsewhere(q)) { const u = sim.unitById(q.unit); return q.wantKey === 'bn:held' && q.want ? q.want : { key: 'bn:held', at: { x: u.x, y: u.y }, pose: 'stand', plain: true, doing: 'waiting for the word' }; }
    const sq = R.squads.get(X.squad);
    if (X.guard) { const w = guardPost(sim, R, q, X); if (w) return w; }
    if (X.meal) { const w = mealWant(sim, R, q, X); if (w) return w; }
    if (X.body) { const w = bodyWant(sim, R, q, X); if (w) return w; }
    if (X.guard) { const w = guardRest(sim, R, q, X, h); if (w) return w; }
    return posWant(sim, R, q, X, sq, sq.act.key === 'guard' ? 'lines' : sq.act.key, h);
  }
  (S.placeWants || (S.placeWants = [])).push(battalionWant);

  /* ---- four times a second ---- */
  function dayTick(sim     )       {
    const R = rt(sim); if (!R) return;
    const h = sim.placeHour();
    guardTick(sim, R, h);
    messTick(sim, R, h);
    plan(sim, R, false);
    rdayTick(sim, R, h);
    if (sim.time - R.sleepAt >= 1) { R.sleepAt = sim.time; sleepTick(sim, R, h); }
  }

  /* What the screens and the probes read. */
  P.battalionReport = function (         )      {
    const B = this.battalion, R = rt(this); if (!B || !R) return null;
    const doing      = {}, PL = this.place; let asleep = 0, up = 0, walking = 0;
    for (const sq of R.list) for (const q of sq.men) {
      const X = q.bn, u = this.unitById(q.unit);
      const k = X.asleep ? 'asleep (parked)' : X.guard && X.guard.post != null ? 'guard: ' + (X.guard.as === 'in' ? 'going to relieve' : 'post') : X.meal ? 'meal: ' + X.meal.step : X.body ? 'body: ' + X.body.kind + ' ' + X.body.state
        : (q.wantKey || 'new').replace(/^bn:/, '').replace(/:t:\d+$/, ':table').replace(/:\d+$/, '');
      doing[k] = (doing[k] || 0) + 1;
      if (X.asleep) asleep++; else if (u && u.alive) { up++; if (q.state !== 'there') walking++; }
    }
    const M = R.mess.cur, G = B.guard, down        = [];
    for (const sq of R.list) for (const q of sq.men) { const u = this.unitById(q.unit); if (u && !upright(u)) down.push({ pid: q.pid, name: q.name, squad: sq.key, dead: !!u.dead, why: u.downReason || null, by: u.lastDamageSource || null, at: u.downAt != null ? +u.downAt.toFixed(1) : null, x: +u.x.toFixed(1), y: +u.y.toFixed(1), wounds: (u.wounds || []).length }); }
    return {
      hour: this.placeHour(), clock: this.placeClockText(), strength: B.strength, asleep, up, walking, doing, down,
      acts: Object.fromEntries(R.list.map((sq     ) => [sq.key, sq.act.key])),
      bodies: R.bodies.map((b     ) => ({ id: b.id, squad: b.squad, kind: b.kind, state: b.state, men: b.men.length, strag: b.men.filter((q     ) => q.bn.strag).length })),
      mess: M ? { id: M.id, called: M.called, pending: M.pending.length, going: M.going.length, queue: M.queue.length, hot: M.hot.filter(Boolean).length, eating: M.eating.length, ate: M.ate, sent: M.sent } : null,
      meals: B.stats.meals,
      guard: G ? { company: G.company, on: G.on, night: G.night, posts: G.posts.map((p     ) => ({ k: p.k, label: p.label, night: p.night, holder: p.holder, incoming: p.incoming, manned: !!p.holder && there(R.rows.get(p.holder), 'bn:g:post:' + p.k) })) } : null,
      stats: B.stats, notes: B.notes, speed: PL.speed,
      range: R.rday ? { platoon: R.rday.platoon, company: R.rday.company, stage: R.rday.stage, over: R.rday.over, practice: R.rday.practice, waiting: R.rday.next.length, detail: R.rday.cur ? R.rday.cur.id : null,
        party: R.rday.party.length, sections: [...R.rday.sq.values()].map((E     ) => ({ squad: E.sq.key, st: E.st, call: E.call ? E.call.id : null, body: !!E.sq.body })) } : null,
    };
  };

  if (root.CinderEngine) {
    root.CinderEngine.system({
      name: 'battalion.day', reads: ['place', 'units', 'battalion'], writes: ['battalion', 'place.people', 'units.routine'], phase: 'end', every: .25,
      after: ['airbase.fly', 'airbase.tower', 'manpads.act', 'armoury.issue', 'range.conduct'],
      when: (sim     ) => !!sim.battalion && !!sim.place && BN.on,
      run(sim     ) { dayTick(sim); },
    });
    root.CinderEngine.system({
      name: 'battalion.bodies', reads: ['place', 'units', 'battalion'], writes: ['battalion', 'place.people', 'units.routine'], phase: 'end', every: .1,
      after: ['battalion.day'],
      when: (sim     ) => { const R = sim.battalion && rt(sim); return !!R && R.bodies.length > 0; },
      run(sim     ) { bodiesTick(sim, rt(sim)); },
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
