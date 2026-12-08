/* GENERATED from src/aew-crew.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* aew-crew.ts (7.102, "The crew"): the men inside the radar aircraft, at work.

   On station 7.96 put the aircraft and its radar over the battle. Here is who is inside it and what they do: the mission
   computer that keeps the track file, and the thirteen men who fly the aircraft and work the picture, each a soldier of
   the battle (made as a vehicle's crewman is: crewmen.ts), each a person (aircrew.ts makes him, with his skills, his nature
   and his voice), each at his own console with a headset on, talking on one intercom.

     THE COMPUTER     Every firm track of the radar (radar.ts) is made a system track with a number of the aircraft's own
                      block (the blue side's 2001 on, the red side's 6001 on), and the computer proposes what it may be from
                      what the set measured: answering our IFF correctly, a friend; answering it wrongly (a crew that set
                      the wrong code: radar.ts RM.iff.wrong), suspect; a civil code, neutral; nothing yet, pending. A
                      proposal is not an identity: only the surveillance officer gives one.
     THE MEN          the flight deck (pilot, co-pilot, flight engineer) and the mission crew in the hold: the mission
                      commander, the surveillance officer and three surveillance operators, the senior controller and two
                      controllers, a communications operator and a radar technician (EST: the mission crew of a large
                      transport turned radar aircraft). The mission crew are schooled as such crews are (MISSION below): eyes
                      for a screen, procedure, composure, about the aircrew's own, each man by his own dice.
     WATCHING         Each surveillance operator has a sector of the picture (the threat's bearing from the aircraft, and
                      each flank), and his screen's sector in nine parts (three bands of range, three of bearing). He looks
                      at one part at a time, for a glance of 0.4 to 0.75 s by his observation, and slower as he tires; he
                      goes through the parts in order, but a symbol that has just come up draws his eye a third of the time
                      (it blinks for ten seconds); a man whose scan drifts to one side (experience.js's quirk) skips his
                      weak side's parts more often. In the part he looks at, a new track nobody has taken yet is noticed at
                      odds of 0.8 x his alertness over (1 + the symbols there / 8): a busy part of a screen hides one more.
                      So the time to notice is about half his parts times his glance over those odds, a few seconds on a
                      quiet screen, many on a busy one, and longer late in his stint.
     TIRING           A man watching a screen loses his edge over his first half hour on it and less after (the vigilance
                      decrement: Mackworth's clock, 1948): alertness 1 - 0.3 (1 - e^(-t / 30 min)), t his time in the seat
                      (the crew have been on station some while when the battle starts: each man's stint so far by his
                      name, up to an hour, EST).
     WORKING A TRACK  Noticed, he hooks it (by hand: BY HAND below), reads it (1.2 to 2.7 s by his observation)
                      and reports it to the surveillance officer on the intercom: its number, its bearing and range from
                      the aircraft, low, medium or high, slow or fast, where it is heading, and what its IFF says. The
                      surveillance officer, when the report is done, decides (1 to 3 s by his discipline) by the day's
                      rules: IFF good, friendly; bad IFF, suspect; a civil code, neutral; no IFF after two scans of asking,
                      by where it came from (first seen beyond the battle's middle from the aircraft, hostile if it is fast
                      or low and closing on our side, else suspect; from our own side, unknown); too soon to say, pending,
                      and he comes back to it. A hostile or suspect he gives the mission commander, who acknowledges it.
                      A track his men have reported that the radar loses, the operator calls lost.
     THE INTERCOM     one loop, which one man talks on at a time (a call waits for the loop, the most urgent first, the oldest
                      next); a call lasts as its words do (0.3 s a word and half a second, EST: quicker than a radio net's
                      procedure), and the man who hears it acts when it is done. The flight deck calls its turns ("Crew,
                      Pilot, turning right") and rolling out; the surveillance officer, at the first turn, warns that the
                      picture will fade low on both sides (the dome's tilt: radar.ts); the engineer gives the fuel every
                      quarter hour; the surveillance officer gives the commander the picture every five minutes. When the
                      crew are first made the technician reports the radar up, the communications operator the radios,
                      and the commander tells the crew to begin. Every call is in the aircraft's log (w.ic.log), shaped as
                      the battle's radio log is (comms.js), for the page to show and to speak in each man's own voice.
     BY HAND (At the consoles 7.106)   what the men do with their hands is the battle's hands (hands.js, the acts in
                      headset.ts), and takes the time it takes:
                      - a man speaks when his hand has the press-to-talk down (the reach and the press, some 0.4 to 0.6 s),
                        and after a long silence he sets the boom to his lips first; a man whose hands are busy speaks when
                        they are free, and the loop waits for him or goes to the next;
                      - an operator hooks a track by rolling his trackball until the cursor is on it: Fitts's law for the
                        cursor's travel on his glass, from where his last hook left it (the glass's scale is what he has
                        selected on it: aew-consoles.ts), at his own rate by his acquisition, then the button;
                      - the surveillance officer types each identity he gives (its number, the identity's key, enter);
                      - a headset worn presses, and each man settles his when it has pressed longer than he bears (6 to
                        20 minutes, his own by his name), as his hands come free;
                      - the communications operator keeps a watch on his side's two busiest nets (the battle's own radio
                        traffic, comms.js), pressing his panel's switch for each as it changes;
                      - each controller looks after one friendly (the first and the second by number) and, when a threat
                        comes within 40 km of it and closing, warns it on the control net (bearing, range, height,
                        aspect: BRAA), selecting the net and keying the radio by hand; the call is the battle's radio
                        traffic (comms.js transmit), from the aircraft as a station.

   Nothing here draws the battle's dice: each man's choices are his own stream (flight.ts seedOf), so a battle with a radar
   aircraft over it is the same battle with its crew at work. Every figure EST. S.aewCrewModel.on is the switch. */
(function (root     ) {
  'use strict';

  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const Sim = CS.Simulation, P = Sim.prototype;
  const FL = root.CinderFlight, DM = root.CinderDMath;
  if (!FL || !DM) return;
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  const wrap2 = (a        ) => ((a % TAU) + TAU) % TAU;
  const wrapPi = (a        ) => ((a + PI) % TAU + TAU) % TAU - PI;
  const bearing = (dx        , dy        ) => wrap2(DM.atan2(dx, -dy));
  function hash(s        )         { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }
  const h01 = (s        ) => hash(s) / 4294967296;
  /* the name a man's dice were dealt under (6.3.3's nameKey) where he has a person, else his station's call */
  const dealtName = (p     , call        )         => p ? String(p.nameKey ?? p.name) : call;

  const M = Sim.aewCrewModel || (Sim.aewCrewModel = {});
  if (M.on === undefined) M.on = true;
  Object.assign(M, {
    every: .1,
    /* watching: the glance (s) for the best and the least observant, the parts of a sector, the odds of noticing, how
       much a busy part hides, the share of glances a new symbol draws and how long it blinks */
    glance: [.4, .75], bands: [150e3, 300e3, 450e3], bins: 3, see: .8, busy: 8, draw: .35, blink: 10,
    /* tiring: the most a man loses, and over how long */
    tire: .3, tireT: 1800, stint: 3600,
    /* working a track (s): reading it, its best and its worst; the surveillance officer's decision. (At the consoles 7.106:
       the hook is his hand's, BY HAND above; it was 0.8 to 2.2 s by his acquisition) */
    read: [1.2, 2.7], decide: [1, 3],
    /* (At the consoles 7.106) a console's glass (m high: the cabin's, aew-cabin.ts); how long a headset is borne before a
       man settles it (s, the least and the most, his own by his name); how long silent before he sets the boom to his lips
       (s); a controller's warning: a threat this near his friendly (m) and closing, warned again after this long (s) if it
       has come to half as near; the call sign the aircraft speaks by on the nets (EST throughout) */
    glass: .35, wear: [360, 1200], micQuiet: 600, warn: 40e3, warnAgain: 60, callsign: ['STORK', 'HERON'],
    /* (At the consoles 7.106) THE RIDE: where each man sits, for what his seat feels of the aircraft's motion (aboard.ts
       rideStep, wings.ts feltAt): the centre of gravity's place in the cabin's frame (m forward of the hold's middle and
       over its floor: under the wing, EST), a chair's distance off the middle, his hips over the floor sat, the flight
       deck's floor over the hold's; a jolt that shifts a headset on a head (m/s^2 off the last second's mean, EST: some
       quarter of a g) */
    cg: [1.5, 1.25], chairY: .62, hip: .55, deck: 1.6, jolt: 2.5,
    /* how far forward a man leans in to his glass at close work (rad over his sat lean, EST: some 8 degrees) */
    leanIn: .14,
    /* the identification rules: fast (m/s), low (m over the ground), scans of asking before no IFF counts */
    fast: 150, low: 1000, asked: 2,
    /* the intercom: s a word, s a call besides, the gap after it */
    word: .3, call: .5, gap: .25,
    /* the picture to the commander every, the fuel every (s); how long a lost track is kept */
    picture: 300, fuel: 900, keepLost: 60,
  }, M);

  /* ---- the men and their places ------------------------------------------------------------------------------------- */

  /* The stations of the Stork AEW.3 (the order the crew are made in), their intercom names, their trades and where they
     sit (m, in the aircraft's own axes from the fuselage's middle: forward, to the right; facing: 'port' outboard at a
     console on the left wall, 'stbd' on the right wall, 'fore' the flight deck). The mission crew's consoles run down the
     left wall from the front, the communications and the radar technician's racks on the right (EST: the arrangement of
     such cabins, the commander and the surveillance officer at the front of the row). */
  const STATIONS        = [
    { key: 'pilot', call: 'Pilot', role: 'pilot', trade: 'air', seat: [12.4, -.6], face: 'fore', desk: 'flight' },
    { key: 'copilot', call: 'Co-pilot', role: 'co-pilot', trade: 'air', seat: [12.4, .6], face: 'fore', desk: 'flight' },
    { key: 'engineer', call: 'Engineer', role: 'flight engineer', trade: 'air', seat: [11.2, .2], face: 'stbd', desk: 'flight' },
    { key: 'mc', call: 'Commander', role: 'mission commander', trade: 'mission', seat: [6.0, -1.35], face: 'port', desk: 'cmd' },
    /* (At the consoles 7.106) view: what a man who watches the picture has selected on his glass (aew-consoles.ts draws
       it): the half of its height in the world (m) and how far its middle is moved out along his sector (m), so that
       his sector fills it. His cursor's travel on the glass, for his hook, is at this scale. */
    { key: 'so', call: 'Surveillance', role: 'surveillance officer', trade: 'mission', seat: [4.8, -1.35], face: 'port', desk: 'surv', watch: 'all', pace: 2, view: { half: 450e3, out: 0 } },
    { key: 's1', call: 'One', role: 'surveillance operator', trade: 'mission', seat: [3.6, -1.35], face: 'port', desk: 'surv', watch: 'front', view: { half: 175e3, out: 130e3 } },
    { key: 's2', call: 'Two', role: 'surveillance operator', trade: 'mission', seat: [2.4, -1.35], face: 'port', desk: 'surv', watch: 'left', view: { half: 255e3, out: 200e3 } },
    { key: 's3', call: 'Three', role: 'surveillance operator', trade: 'mission', seat: [1.2, -1.35], face: 'port', desk: 'surv', watch: 'right', view: { half: 255e3, out: 200e3 } },
    { key: 'sc', call: 'Senior', role: 'senior controller', trade: 'mission', seat: [0.0, -1.35], face: 'port', desk: 'ctl' },
    { key: 'c1', call: 'Control One', role: 'controller', trade: 'mission', seat: [-1.2, -1.35], face: 'port', desk: 'ctl' },
    { key: 'c2', call: 'Control Two', role: 'controller', trade: 'mission', seat: [-2.4, -1.35], face: 'port', desk: 'ctl' },
    { key: 'comms', call: 'Comms', role: 'communications operator', trade: 'mission', seat: [4.2, 1.35], face: 'stbd', desk: 'comms' },
    { key: 'tech', call: 'Tech', role: 'radar technician', trade: 'mission', seat: [2.4, 1.35], face: 'stbd', desk: 'tech' },
  ];
  M.stations = STATIONS;
  const BY                      = {}; for (const s of STATIONS) BY[s.key] = s;

  /* The mission crew's schooling (EST): the trade's own skills about which each man's are drawn by his own dice, as
     aircrew.ts draws the aviators': eyes for a screen and its picture (observation), quick to act on what is seen
     (acquisition), procedure (discipline), composure; a rifle little; three to eleven years' service. */
  const MISSION = { skills: { observation: .72, acquisition: .64, discipline: .74, composure: .64, marksmanship: .28, handling: .32, fieldcraft: .26 }, spread: .09,
    traits: { composure: .64, discipline: .72, caution: .6, empathy: .55 }, months: [36, 132], label: 'Airborne mission crew' };
  function school(p     )       {
    const id = String(p.id), cat = Sim.skillCatalog || {};
    if (p.skills) {
      let sum = 0, n = 0;
      for (const k in MISSION.skills) { const v = clamp((MISSION.skills       )[k] + (h01(id + ':msk:' + k) - .5) * 2 * MISSION.spread, .12, (cat[k] && cat[k].ceiling) || .95); p.skills[k] = v; sum += v; n++; }
      if (n) p.training = sum / n;
      p.skillsAtStart = { ...p.skills };
    }
    const tr = MISSION.traits;
    p.traits = { ...(p.traits || {}), composure: clamp(tr.composure + (h01(id + ':mtr:c') - .5) * .16, .1, .98), discipline: clamp(tr.discipline + (h01(id + ':mtr:d') - .5) * .14, .1, .98),
      caution: clamp(tr.caution + (h01(id + ':mtr:a') - .5) * .3, .05, .95), empathy: clamp(tr.empathy + (h01(id + ':mtr:e') - .5) * .3, .05, .95) };
    p.serviceMonths = Math.round(MISSION.months[0] + h01(id + ':mmonths') * (MISSION.months[1] - MISSION.months[0]));
    p.experience = p.serviceMonths >= 60 ? 'Veteran' : 'Experienced';
    p.trade = MISSION.label; p.aircrew = true;
  }
  const sk = (p     , k        ) => (p && p.skills && Number.isFinite(p.skills[k]) ? p.skills[k] : .6);
  const lerp = (r          , u        ) => r[0] + (r[1] - r[0]) * u;

  /* The crew of an aircraft on station, made once: each a person (aircrew.ts make: his name from the aircrew's own lists,
     his body, his face, his voice), the mission crew schooled as such; and each a soldier of the battle, seated aboard as
     a vehicle's crewman is (crewmen.ts crewSoldier: kept off the field, his intent his station), where the battle can make
     soldiers. */
  function makeCrew(sim     , w     )       {
    const AC = root.CinderAircrew, t = sim.time || 0;
    /* (Aboard the Stork 7.104) A side whose soldiers are the Foundry's frames has no men to fly in it: the works keeps no
       crews, and its frames neither speak nor tire (machines.js). Its aircraft flies and its set looks; nobody aboard names
       what it sees, and its picture is the set's own (aew-scope.ts shows it as it did before there was a crew). Until 7.104
       such an aircraft was given men, with names and voices, that its side does not have. */
    const side = sim.factionOf ? sim.factionOf(w.team) : null;
    if (side && side.key === 'machines') { w.crew = []; w.rider = null; w.unmanned = true; return; }
    const key = (w.team ? 'RED' : 'BLUE') + ' AEW ' + w.id;
    if (sim.squads && sim.newInfantry && !sim.squads.some((s     ) => s.key === key))
      sim.squads.push({ key, team: w.team, type: 'ASSAULT', initial: STATIONS.length, index: sim.squads.filter((s     ) => s.team === w.team).length, aggression: 0, flankSign: 1, vehicleCrew: true, aircrewOf: w.id, noMerge: true });
    w.crew = STATIONS.map((st     ) => {
      const person = AC && AC.make ? AC.make(sim, w.team, w.id + ':' + st.key) : null;
      if (person && st.trade === 'mission') school(person);
      let unit      = null;
      if (sim.newInfantry) {
        /* (his soldier is kept, off the field, at the edge of the battle's map nearest his aircraft: the battle's grids
           are the map's, and he is not on the ground anywhere) */
        const ex = sim.map ? clamp(w.p.x, 0, sim.map.w) : w.p.x, ey = sim.map ? clamp(w.p.y, 0, sim.map.h) : w.p.y;
        unit = sim.newInfantry(w.team, 'RIFLE', key, { x: ex, y: ey });
        if (unit) {
          if (person) unit.person = person;
          unit.alive = false; unit.editorRemoved = true; unit.aboardAew = w.id; unit.seat = null; unit.path = []; unit.goal = null;
          unit.kitRole = 'aircrew'; unit.intent = 'Crew of ' + w.id + ': ' + st.role;
          dressAircrew(unit, w, st.trade);
          if (CS.menMoved) CS.menMoved();
        }
      }
      const name = person ? person.name : st.call;
      /* (8 Dec 2026) his own dice below by the name they were dealt under (nameKey, as his talent and heart are), not the one
         he is called by: with the roll of names on (7.21) the two differ, and the roll gave the same man another stint,
         another bearing for his headset and another moment to speak */
      const dealt = dealtName(person, st.call);
      /* his stint in the seat so far (s), by his name: up to an hour (EST) */
      const stint = h01(w.id + ':' + dealt + ':stint') * M.stint;
      /* (At the consoles 7.106) where his hands rest at his set (the trackball under the right hand of a man who watches the
         picture, else the desk); how long he bears his headset before he settles it, and how far into that he is now (his
         own, by his name); when he last spoke */
      const cupTol = lerp(M.wear, h01(w.id + ':' + dealt + ':wear'));
      return { key: st.key, call: st.call, role: st.role, st, person, unit: unit ? unit.id : null, unitId: unit ? unit.id : null, name, rng: { rng: FL.seedOf(sim, 'aewcrew:' + w.id + ':' + st.key) },
        seatAt: t - stint, busy: 0, task: null, cell: 0, next: t + 12 + h01(dealt + ':first') * 2, look: null, talking: false, said: 0, heard: 0,
        rest: st.watch ? { R: 'ball', L: 'deskL' } : { R: 'deskR', L: 'deskL' }, cupTol, cupAt: t - h01(w.id + ':' + dealt + ':cup') * cupTol, lastSaid: t - h01(dealt + ':said') * M.micQuiet,
        cursor: null, taskTo: null, nets: [], netNext: t + 5, warned: new Map(), radio: null };
    });
    /* (Aboard the Stork 7.104) and a rider: an officer of the battle's own side flying with the crew to see their picture
       for himself (such aircraft often carry one: a liaison officer, an observer), whom the player is when he goes
       aboard (aew-cabin.ts). A soldier and a person as they are, dressed as they are, standing in the cabin: not one of
       its stations, and not on its loop. */
    w.rider = makeRider(sim, w, t);
    w.ic = { busyUntil: t, queue: [], log: [], serial: 0, done: [] };
    w.mc = { tracks: new Map(), block: w.team ? 6000 : 2000, serial: 0, picAt: t + M.picture, fuelAt: t + M.fuel, seg: -1, turns: 0, lost: [] };
    /* the start of the watch: the radar up, the radios up, the commander's word */
    say(sim, w, 'tech', 'mc', 'Commander, Tech. Radar is up, three rates, transmitter normal.', 1, t + 2);
    say(sim, w, 'comms', 'mc', 'Commander, Comms. Radios up, intercom check good.', 1, t + 2.1);
    say(sim, w, 'mc', null, 'Crew, Commander. On station. Begin surveillance.', 2, t + 2.2);
  }
  const crewOf = (w     , key        ) => (w.crew ? w.crew.find((c     ) => c.key === key) : null);
  /* (Aboard the Stork 7.104) What aircrew wear in the cabin (EST): flight overalls, sage green for ours and grey-blue for
     theirs, no field kit, a headset over the hair; flying gloves on most of the flight deck and none of the mission crew
     (gl-world.js dressOf, its crew branch; head-style-toynose.js 'headset'). */
  const FLIGHT_SUIT = ['#5f6a52', '#525d66'], HEADSET = '#2b2e30';
  function dressAircrew(unit     , w     , trade        )       {
    unit.crewDress = { coverall: FLIGHT_SUIT[w.team ? 1 : 0], camo: false, gloves: trade === 'air' ? .7 : 0, headCol: HEADSET };
    unit.headgear = 'headset'; unit.armour = null; unit.nightSight = false;
  }
  function makeRider(sim     , w     , t        )      {
    const AC = root.CinderAircrew, person = AC && AC.make ? AC.make(sim, w.team, w.id + ':rider') : null;
    let unit      = null;
    if (sim.newInfantry) {
      const ex = sim.map ? clamp(w.p.x, 0, sim.map.w) : w.p.x, ey = sim.map ? clamp(w.p.y, 0, sim.map.h) : w.p.y;
      const key = (w.team ? 'RED' : 'BLUE') + ' AEW ' + w.id;
      unit = sim.newInfantry(w.team, 'RIFLE', key, { x: ex, y: ey });
      if (unit) {
        if (person) unit.person = person;
        unit.alive = false; unit.editorRemoved = true; unit.aboardAew = w.id; unit.seat = null; unit.path = []; unit.goal = null;
        unit.kitRole = 'aircrew'; unit.intent = 'Riding with ' + w.id + ': liaison officer';
        dressAircrew(unit, w, 'mission');
        if (CS.menMoved) CS.menMoved();
      }
    }
    return { key: 'rider', call: 'Rider', role: 'liaison officer', person, unit: unit ? unit.id : null, name: person ? person.name : 'Rider', at: t };
  }

  /* ---- the intercom ------------------------------------------------------------------------------------------------- */

  /* A call for the loop: from a station to a station (null: the crew), its words, how urgent (higher first), not before
     `after`, and what is to happen when it has been heard. */
  function say(sim     , w     , from        , to               , text        , prio        , after         , then                             , still                )       {
    w.ic.queue.push({ from, to, text, prio, after: after ?? sim.time, then: then || null, still: still || null, made: sim.time, n: w.ic.serial++ });
  }
  function loop(sim     , w     )       {
    const IC = w.ic, t = sim.time;
    /* what has been heard by now is acted on */
    for (let i = IC.done.length - 1; i >= 0; i--) { const d = IC.done[i]; if (t >= d.at) { IC.done.splice(i, 1); if (d.then) d.then(sim, w); } }
    if (t < IC.busyUntil || !IC.queue.length) return;
    let best = -1;
    /* (what is no longer so, an identity changed while the call waited, is not said at all) */
    for (let i = IC.queue.length - 1; i >= 0; i--) { const q = IC.queue[i]; if (q.still && !q.still()) IC.queue.splice(i, 1); }
    for (let i = 0; i < IC.queue.length; i++) {
      const q = IC.queue[i]; if (q.after > t) continue;
      const c = crewOf(w, q.from); if (c && c.busy > t && c.task !== 'talk') continue;
      /* (At the consoles 7.106) a man whose hands are at something else speaks when they are free */
      if (c && handsAt(sim, c)) continue;
      if (best < 0 || q.prio > IC.queue[best].prio || (q.prio === IC.queue[best].prio && q.n < IC.queue[best].n)) best = i;
    }
    if (best < 0) return;
    const q = IC.queue.splice(best, 1)[0], c = crewOf(w, q.from), to = q.to ? crewOf(w, q.to) : null;
    const words = q.text.trim().split(/\s+/).length, secs = clamp(words * M.word + M.call, .8, 9);
    /* (At the consoles 7.106) his hand to the press-to-talk first: his words from when it is down */
    const k = c ? keyFor(sim, c, secs) : null, at = k != null ? k : t;
    IC.busyUntil = at + secs + M.gap;
    if (c) { c.busy = Math.max(c.busy, at + secs); c.task = c.task || 'talk'; c.talking = true; c.talkUntil = at + secs; c.said++; c.lastSaid = at + secs; }
    const person = c && c.person, rec = { id: IC.log.length ? IC.log[IC.log.length - 1].id + 1 : 0, time: at, net: 'INTERCOM:' + w.id, team: w.team,
      from: c ? c.unit : null, fromKey: q.from, fromName: c ? c.name : q.from, fromCall: c ? c.call : q.from, to: to ? to.unit : null, toKey: q.to, toCall: to ? to.call : 'Crew',
      type: 'INTERCOM', priority: q.prio >= 3 ? 'flash' : q.prio >= 2 ? 'priority' : 'routine', text: q.text, channel: 'intercom', quality: 1, relay: false, kind: 'intercom',
      stress: person && Number.isFinite(person.stress) ? person.stress : 0, seconds: secs, voiceId: person ? person.id : 'aew:' + w.id + ':' + q.from };
    IC.log.push(rec); if (IC.log.length > 300) IC.log.shift();
    IC.done.push({ at: at + secs, then: q.then });
  }

  /* ---- (At the consoles 7.106) by hand ------------------------------------------------------------------------------ */
  const HSM = () => { const H = Sim.headsetModel; return H && H.on === true ? H : null; };
  const unitOf = (sim     , c     ) => (c.unit != null && sim.unitById ? sim.unitById(c.unit) : null);
  /* his hands at an act he must finish before he can talk or hook (settling a headset or a boom he puts down at once) */
  /* (an act long past its planned end holds nothing: what steps the crew may not have stepped the hands, and a loop that
     waited on them would wait for ever) */
  const stale = (sim     , h     ) => h.T1 < sim.time - 2;
  function handsAt(sim     , c     )          {
    const u = HSM() ? unitOf(sim, c) : null, h = u && u.hands;
    return !!h && h.act !== 'headset' && h.act !== 'mic' && !stale(sim, h);
  }
  function freeHands(sim     , u     )          {
    const h = u && u.hands; if (!h) return true;
    if (h.act === 'headset' || h.act === 'mic' || stale(sim, h)) { if (sim.handsAbort) sim.handsAbort(u); return !u.hands; }
    return false;
  }
  /* The press-to-talk for a call of secs: when its words begin (the hand on the switch and the press), or null if there is
     no hand to do it. The flight deck's switch is on the control wheel under the thumb: the press alone. After a long
     silence his hand sets the boom to his lips first. */
  function keyFor(sim     , c     , secs        )                {
    const H = HSM(), t = sim.time; if (!H) return null;
    if (c.st.desk === 'flight') return t + H.key;
    const u = unitOf(sim, c); if (!u || !freeHands(sim, u)) return null;
    const T = sim.handsStart(u, 'ptt', { talk: secs, nudge: t - c.lastSaid > M.micQuiet, rest: c.rest, shake: shakeOf(c) });
    if (!(T > 0)) return null;
    return Sim.keyedAt ? Sim.keyedAt(u) : null;
  }
  /* the middle of his glass (what he has selected on it: STATIONS view), where his cursor is till his first hook */
  function glassMiddle(sim     , w     , c     )           {
    const v = c.st.view, f = frontOf(sim, w), wt = c.st.watch, out = v ? v.out : 0;
    const b = wt === 'left' ? f - 115 * DEG : wt === 'right' ? f + 115 * DEG : f;
    return [w.p.x + DM.sin(b) * out, w.p.y - DM.cos(b) * out];
  }
  /* His hand on the trackball: the cursor rolled from where it is to the symbol (Fitts's law for its travel on his glass,
     at the scale he has selected, at his own rate by his acquisition), and the button. The time it takes (s). */
  function hookBy(sim     , w     , c     , S     )         {
    const H = HSM(), v = c.st.view || { half: 450e3, out: 0 }, cur = c.cursor || glassMiddle(sim, w, c);
    const D = Math.hypot(S.x - cur[0], S.y - cur[1]) * (M.glass / 2) / v.half;
    /* (kept for the teaching overlay on his glass, aew-consoles.ts: where the cursor came from, how far on the glass) */
    c.cursorFrom = cur; c.hookD = D; c.cursor = [S.x, S.y];
    const arg = { D, skill: sk(c.person, 'acquisition'), rest: c.rest, shake: shakeOf(c) };
    if (!H || !H.rollT) return 1.5;
    const u = unitOf(sim, c);
    if (u && freeHands(sim, u)) { const T = sim.handsStart(u, 'hook', arg); if (T > 0) { c.hookT = T; return T; } }
    c.hookT = H.rollT(arg) + H.fitts.click;
    return c.hookT;
  }
  /* (At the consoles 7.106) THE RIDE. Each man in his seat rides the aircraft's motion as aboard.ts rides a man in a hull:
     his trunk a pendulum on his hips, his head on his neck, his bounce on the seat, driven by what his seat feels
     (wings.ts feltAt, at his hips: the aircraft's own lift through the air's gusts, its turns, its pitching about its
     centre). His place: his hips from the centre of gravity, forward, right and up; the way he faces from the nose toward
     the right (a console on the left wall: a quarter turn left). A jolt shifts his headset (he settles it when his hands
     are free); how hard the ride shakes him widens his hands' aim (headset.ts). */
  function seatOf(c     )      {
    if (c._seat) return c._seat;
    const st = c.st, fl = st.desk === 'flight', s = st.face === 'port' ? -1 : st.face === 'stbd' ? 1 : 0;
    const face = st.face === 'port' ? -PI / 2 : st.face === 'stbd' ? PI / 2 : 0;
    c._seat = { x: st.seat[0] - M.cg[0], y: (fl ? st.seat[1] : s * M.chairY), z: M.hip + (fl ? M.deck : 0) - M.cg[1], face, how: 'sit',
      drive: fl && (st.key === 'pilot' || st.key === 'copilot'), hold: fl && (st.key === 'pilot' || st.key === 'copilot'), stoop: 0, mount: null };
    return c._seat;
  }
  function rideStep(sim     , dt        )       {
    const AB = Sim.aboardModel; if (!AB || AB.on !== true || !sim.rideStep || !(dt > 0)) return;
    for (const w of sim.aew || []) {
      if (w.gone || w.unmanned || !w.crew || !w.b) continue;
      for (const c of w.crew) {
        /* the lean he means to hold (aboard.ts's th_r over his sat lean): in to his glass while he hooks, reads or types,
           sat back a little while he watches it (EST); his muscles take him there as they hold him against the ride */
        const site = seatOf(c), h = c.unit != null && sim.unitById ? sim.unitById(c.unit) : null, act = h && h.hands ? h.hands.act : null;
        site.stoop = c.st.desk === 'flight' ? 0 : c.task === 'hook' || c.task === 'read' || act === 'keys' ? M.leanIn : act === 'select' || act === 'hook' ? M.leanIn * .6 : 0;
        sim.rideStep(w, c, site, dt);
        const R = c.ride; if (!R) continue;
        if (Math.abs(R.fu - R.mu) > M.jolt || Math.hypot(R.ff - R.mf, R.fr - R.mr) > M.jolt) c.cupShift = true;
      }
    }
  }
  const shakeOf = (c     ) => (c.ride && c.ride.r2 > 0 ? Math.sqrt(c.ride.r2) : 0);
  /* the aircraft as a station on the nets (comms.js transmit: a station has no place on the map to measure a link from) */
  function stationOfAir(w     )      {
    return w.station || (w.station = { id: w.id + ':air', team: w.team, station: true, alive: true, callsign: M.callsign[w.team ? 1 : 0] || 'STORK' });
  }
  /* An aspect as a controller calls it: the angle at the threat between where it heads and the line to his friendly
     (deg: hot under 30, flank under 70, beam under 110, else drag; slower than 5 m/s it holds) (EST: the brevity words'
     bands); and the closure (m/s, + closing). One rule for the man and his screen (aew-consoles.ts). */
  function aspectOf(T     , fx        , fy        )         {
    const sp = Math.hypot(T.vx || 0, T.vy || 0); if (sp < 5) return 'HOLD';
    const a = Math.abs(wrapPi(bearing(fx - T.x, fy - T.y) - bearing(T.vx, T.vy))) / DEG;
    return a < 30 ? 'HOT' : a < 70 ? 'FLANK' : a < 110 ? 'BEAM' : 'DRAG';
  }
  function closureOf(T     , F     )         {
    const dx = T.x - F.x, dy = T.y - F.y, d = Math.hypot(dx, dy) || 1;
    return -(((T.vx || 0) - (F.vx || 0)) * dx + ((T.vy || 0) - (F.vy || 0)) * dy) / d;
  }
  const THREAT                          = { hostile: true, suspect: true, unknown: true };
  /* the friendlies the controllers look after, by number: the first is Control One's, the second Control Two's */
  const friendsOf = (w     ) => [...w.mc.tracks.values()].filter((S     ) => S.lost == null && S.id === 'friend').sort((a     , b     ) => a.tn - b.tn);
  /* A controller over his friendly: a look over its picture every few glances; a threat within M.warn of it and closing
     is warned of, once, and again after M.warnAgain s if it has come to half as near. */
  function controlStep(sim     , w     , c     , i        )       {
    const t = sim.time; if (t < c.next || c.radio) return;
    const a = alertOf(c, t);
    c.next = t + 4 * lerp(M.glance, 1 - sk(c.person, 'observation')) / Math.max(.4, a);
    const F = friendsOf(w)[i]; c.friend = F ? F.tn : null; if (!F) return;
    let best      = null, bR = Infinity;
    for (const S of w.mc.tracks.values()) {
      if (S.lost != null || !S.noticed || !THREAT[S.id]) continue;
      const R = Math.hypot(S.x - F.x, S.y - F.y); if (R > M.warn || closureOf(S, F) <= 0) continue;
      const was = c.warned.get(S.tn); if (was && (t - was.t < M.warnAgain || R > was.R / 2)) continue;
      if (R < bR) { bR = R; best = S; }
    }
    if (!best) return;
    c.warned.set(best.tn, { t, R: bR });
    const g = sim.heightAt ? sim.heightAt(best.x, best.y) : 0, hz = best.z != null ? Math.max(0, Math.round((best.z - (Number.isFinite(g) ? g : 0)) / 100) * 100) : null;
    const text = F.tn + ', ' + cap(String(stationOfAir(w).callsign).toLowerCase()) + '. Threat, ' + best.tn + ', bearing ' + d3(bearing(best.x - F.x, best.y - F.y) / DEG) + ', ' + Math.round(bR / 1000) + ' kilometres' +
      (hz != null ? ', ' + hz + ' metres' : '') + ', ' + aspectOf(best, F.x, F.y).toLowerCase() + '.';
    c.radio = { text, made: t, at: null, secs: 0 };
  }
  /* What a man's hands take up when they are free: a call on the radio he has to make (the net selected on his panel
     first, then the press-to-talk), the keys he has to type, the nets he keeps a watch on, his headset. */
  function handsStep(sim     , w     , c     )       {
    const t = sim.time;
    if (c.taskTo && t >= c.taskTo.at) { if (c.task === 'hook') c.task = c.taskTo.task; c.taskTo = null; }
    if (c.task === 'read' && c.busy <= t) c.task = null;
    const H = HSM(); if (!H || c.st.desk === 'flight') return;
    const u = unitOf(sim, c);
    /* a radio call keyed: said on the net when his switch is down (comms.js: the battle's own traffic) */
    if (c.radio && c.radio.at != null && t >= c.radio.at) {
      const r = c.radio; c.radio = null;
      /* (7.316) by: the man at the console keys it, so the page says it in his voice and his army's tongue (comms.js) */
      const rec = sim.transmit ? sim.transmit({ from: stationOfAir(w), by: u || c.person || undefined, to: null, net: 'AEW CONTROL:' + w.id, text: r.text, priority: 'priority', type: 'AIR', quality: .9 }) : null;
      if (rec) { rec.fromName = c.name; rec.voiceId = c.person ? c.person.id : rec.voiceId; }
      c.lastSaid = t + r.secs; c.talking = true; c.talkUntil = t + r.secs;
      return;
    }
    if (!u || u.hands || c.talking) return;
    if (c.radio && c.radio.at == null) {
      if (c.netSel !== 'control') { if (sim.handsStart(u, 'select', { rest: c.rest, shake: shakeOf(c) }) > 0) c.netSel = 'control'; return; }
      /* (comms.js's own length of a call on a net: 0.38 s a word and 0.55 s besides) */
      const secs = clamp(c.radio.text.trim().split(/\s+/).length * .38 + .55, .8, 9);
      if (sim.handsStart(u, 'ptt', { talk: secs, nudge: t - c.lastSaid > M.micQuiet, rest: c.rest, shake: shakeOf(c) }) > 0) { c.radio.at = Sim.keyedAt ? Sim.keyedAt(u) : t; c.radio.secs = secs; }
      return;
    }
    if (c.busy > t) return;
    if (c.typeQ > 0) { if (sim.handsStart(u, 'keys', { n: c.typeQ, rest: c.rest }) > 0) c.typeQ = 0; return; }
    /* the communications operator's watch on his side's two busiest nets of the last five minutes */
    if (c.key === 'comms' && t >= c.netNext) {
      c.netNext = t + 2;
      const n = new Map                ();
      for (const r of sim.radioTraffic ? sim.radioTraffic(w.team, t - 300) : []) if (!String(r.net).startsWith('AEW CONTROL')) n.set(r.net, (n.get(r.net) || 0) + 1);
      const want = [...n.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map((e) => e[0]);
      const add = want.find((x) => !c.nets.includes(x));
      if (add && sim.handsStart(u, 'select', { rest: c.rest, shake: shakeOf(c) }) > 0) { c.nets = c.nets.filter((x        ) => want.includes(x)); c.nets.push(add); if (c.nets.length > 2) c.nets.shift(); return; }
    }
    /* his headset, when it has pressed longer than he bears or a jolt has shifted it */
    if (t - c.cupAt > c.cupTol || c.cupShift) { if (sim.handsStart(u, 'headset', { side: 'L', rest: c.rest }) > 0) { c.cupAt = t; c.cupShift = false; } }
  }

  /* ---- what is said ----------------------------------------------------------------------------------------------- */

  const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const d3 = (deg        ) => String(Math.round(((deg % 360) + 360) % 360) % 360).padStart(3, '0');
  /* a track as an operator reads it off his screen: bearing and range from the aircraft, height, speed, heading */
  function reading(sim     , w     , S     )      {
    const p = w.p, dx = S.x - p.x, dy = S.y - p.y, b = bearing(dx, dy) / DEG, R = Math.round(Math.hypot(dx, dy) / 1000);
    const sp = Math.hypot(S.vx, S.vy), hd = bearing(S.vx, S.vy) / DEG, g = sim.heightAt ? sim.heightAt(S.x, S.y) : 0, hz = S.z != null ? S.z - (Number.isFinite(g) ? g : 0) : null;
    const height = hz == null ? '' : hz < M.low ? 'low' : hz < 6000 ? 'medium' : 'high';
    const speed = sp > M.fast ? 'fast' : sp < 60 ? 'slow' : '';
    const iff = S.iff === 'valid' ? 'IFF good' : S.iff === 'invalid' ? 'bad IFF' : S.asked >= M.asked ? 'no IFF' : 'IFF pending';
    return { b, R, sp, hd, height, speed, iff, point: sp > 5 ? POINTS[Math.round(hd / 45) % 8] : 'holding' };
  }
  const tnText = (S     ) => String(S.tn);
  /* a sentence begun with a capital */
  const cap = (x        ) => (x ? x[0].toUpperCase() + x.slice(1) : x);

  /* ---- the mission computer ------------------------------------------------------------------------------------------ */

  /* the side's front from the aircraft: the bearing from its station to the battle's middle; and whether a point lies
     beyond the battle's middle as seen from the station (the enemy's side of it) */
  function frontOf(sim     , w     )         { const mx = sim.map ? sim.map.w / 2 : 0, my = sim.map ? sim.map.h / 2 : 0; return bearing(mx - w.T.cx, my - w.T.cy); }
  function beyond(sim     , w     , x        , y        )          {
    const mx = sim.map ? sim.map.w / 2 : 0, my = sim.map ? sim.map.h / 2 : 0, f = frontOf(sim, w);
    return (x - mx) * DM.sin(f) + (y - my) * -DM.cos(f) > 0;
  }
  function computer(sim     , w     )       {
    const set = w.set, MC = w.mc, t = sim.time;
    if (!set) return;
    const live = new Set        ();
    for (const T of set.tracks) {
      if (T.state === 'new') continue;
      live.add(T.n);
      let S = MC.tracks.get(T.n);
      if (!S) {
        S = { tn: MC.block + (++MC.serial), rn: T.n, born: t, prop: 'pending', id: null, noticed: null, by: null, reported: false, decided: 0, lost: null, fx: T.fx ?? T.x, fy: T.fy ?? T.y };
        MC.tracks.set(T.n, S);
      }
      S.x = T.x; S.y = T.y; S.z = T.z; S.vx = T.vx; S.vy = T.vy; S.iff = T.iff || null; S.asked = T.asked || 0; S.code = T.code || null; S.state = T.state; S.lost = null;
      S.prop = S.iff === 'valid' ? 'friend' : S.iff === 'invalid' ? 'suspect' : S.code ? 'neutral' : 'pending';
    }
    for (const [n, S] of MC.tracks) {
      if (live.has(n)) continue;
      if (S.lost == null) {
        S.lost = t;
        /* one his men reported: lost, as its operator calls it */
        if (S.reported && S.by) { const c = crewOf(w, S.by), r = reading(sim, w, S); if (c) say(sim, w, S.by, 'so', 'Surveillance, ' + c.call + '. Lost ' + tnText(S) + ', last bearing ' + d3(r.b) + ', range ' + r.R + '.', 1); }
      }
      if (t - S.lost > M.keepLost) MC.tracks.delete(n);
    }
  }

  /* ---- the men at work ------------------------------------------------------------------------------------------------ */

  /* the sector a surveillance operator watches: the front (the bearing to the battle, 50 degrees either side), and each
     flank to the back; the surveillance officer the whole */
  function inSector(sim     , w     , c     , S     )          {
    const watch = c.st.watch; if (!watch) return false;
    if (watch === 'all') return true;
    const off = wrapPi(bearing(S.x - w.p.x, S.y - w.p.y) - frontOf(sim, w));
    return watch === 'front' ? Math.abs(off) <= 50 * DEG : watch === 'left' ? off < -50 * DEG : off > 50 * DEG;
  }
  /* which part of his sector a track is in: its band of range and its bin of bearing */
  function cellOf(sim     , w     , c     , S     )         {
    const R = Math.hypot(S.x - w.p.x, S.y - w.p.y), band = R < M.bands[0] ? 0 : R < M.bands[1] ? 1 : 2;
    const off = wrapPi(bearing(S.x - w.p.x, S.y - w.p.y) - frontOf(sim, w)), watch = c.st.watch;
    const lo = watch === 'front' ? -50 * DEG : watch === 'left' ? -PI : watch === 'right' ? 50 * DEG : -PI;
    const hi = watch === 'front' ? 50 * DEG : watch === 'left' ? -50 * DEG : watch === 'right' ? PI : PI;
    const bin = clamp(Math.floor((off - lo) / (hi - lo) * M.bins), 0, M.bins - 1);
    return band * M.bins + bin;
  }
  /* his alertness now: the vigilance decrement over his time in the seat */
  function alertOf(c     , t        )         { return 1 - M.tire * (1 - DM.exp(-Math.max(0, t - c.seatAt) / M.tireT)); }
  function quirk(c     , q        )          { const Q = c.person && c.person.quirks; return !!(Q && Q.some && Q.some((x     ) => (x && (x.id || x)) === q)); }

  function watchStep(sim     , w     , c     )       {
    const t = sim.time, MC = w.mc;
    if (t < c.next || c.busy > t) return;
    if (c.key === 'so' && MC.pending && MC.pending.length) return;
    const p = c.person, a = alertOf(c, t), obs = sk(p, 'observation'), u = () => FL.rand(c.rng);
    const glance = lerp(M.glance, 1 - obs) / Math.max(.4, a) * (c.st.pace || 1);
    c.next = t + glance;
    /* the parts of his screen and what is in them: every track he can see, and the new ones nobody has taken yet */
    const N = M.bands.length * M.bins, count = new Array(N).fill(0), fresh        = [];
    for (const S of MC.tracks.values()) {
      if (S.lost != null || !inSector(sim, w, c, S)) continue;
      const k = cellOf(sim, w, c, S); count[k]++;
      if (!S.noticed) fresh.push([S, k]);
    }
    /* where he looks: a symbol just come up draws his eye a third of the time; else the next part in his order, a man
       whose scan drifts skipping his weak side's parts more often */
    let cell = -1;
    const blinking = fresh.filter(([S]       ) => t - S.born < M.blink);
    if (blinking.length && u() < M.draw) cell = blinking[Math.floor(u() * blinking.length)][1];
    else {
      cell = (c.cell + 1) % N;
      if (quirk(c, 'scan-drift') && cell % M.bins === (hash(dealtName(c.person, c.call)) & 1 ? 0 : M.bins - 1) && u() < .3) cell = (cell + 1) % N;
    }
    c.cell = cell; c.look = { cell, at: t };
    for (const [S, k] of fresh) {
      if (k !== cell || S.noticed) continue;
      if (u() < M.see * a / (1 + count[k] / M.busy)) { notice(sim, w, c, S); break; }
    }
  }
  /* noticed: he hooks it, reads it, and reports it to the surveillance officer */
  function notice(sim     , w     , c     , S     )       {
    const t = sim.time, p = c.person;
    S.noticed = t; S.by = c.key;
    /* (At the consoles 7.106) the hook by his hand on the trackball (hookBy); then reading it */
    const hook = hookBy(sim, w, c, S), read = lerp(M.read, 1 - sk(p, 'observation'));
    c.busy = t + hook + read; c.task = 'hook'; c.hooked = S.tn; c.taskTo = { at: t + hook, task: 'read' };
    const r = reading(sim, w, S);
    const how = [r.height, r.speed, r.point === 'holding' ? 'holding' : 'heading ' + r.point].filter(Boolean).join(', ');
    const text = (c.key === 'so' ? 'Commander, Surveillance. ' : 'Surveillance, ' + c.call + '. ') + 'New track, ' + tnText(S) + '. Bearing ' + d3(r.b) + ', range ' + r.R + '. ' +
      cap(how) + '. ' + cap(r.iff) + '.';
    const prio = S.iff === 'valid' ? 1 : 2;
    say(sim, w, c.key, c.key === 'so' ? 'mc' : 'so', text, prio, t + hook + read, (sim2     , w2     ) => {
      S.reported = true; c.task = null;
      if (c.key !== 'so') judge(sim2, w2, S, c);
      else decide(sim2, w2, S, null);
    });
  }
  /* the surveillance officer, having heard the report, decides when he has weighed it */
  function judge(sim     , w     , S     , from     )       {
    const so = crewOf(w, 'so'); if (!so) return;
    const t = sim.time, wait = lerp(M.decide, 1 - sk(so.person, 'discipline'));
    so.busy = Math.max(so.busy, t + wait); so.task = 'decide';
    w.mc.pending = w.mc.pending || [];
    w.mc.pending.push({ at: t + wait, S, from: from ? from.key : null });
  }
  /* The day's rules: what the surveillance officer calls it. (At the consoles 7.106) `why`, if given, is told which rule
     it was, in the words his identification queue shows them (aew-consoles.ts): the one rule, read by the man and the
     screen alike. */
  function ruleOf(sim     , w     , S     , why      )         {
    if (S.iff === 'valid') { if (why) why.text = 'IFF GOOD'; return 'friend'; }
    if (S.iff === 'invalid') { if (why) why.text = 'BAD IFF'; return 'suspect'; }
    if (S.code) { if (why) why.text = 'CIVIL CODE ' + S.code; return 'neutral'; }
    if (S.asked < M.asked) { if (why) why.text = 'ASKED ' + (S.asked || 0) + ' OF ' + M.asked; return 'pending'; }
    if (!beyond(sim, w, S.fx, S.fy)) { if (why) why.text = 'NO IFF, FIRST SEEN OUR SIDE'; return 'unknown'; }
    const sp = Math.hypot(S.vx, S.vy), g = sim.heightAt ? sim.heightAt(S.x, S.y) : 0, low = S.z != null && S.z - (Number.isFinite(g) ? g : 0) < M.low;
    const mx = sim.map ? sim.map.w / 2 : 0, my = sim.map ? sim.map.h / 2 : 0, f = frontOf(sim, w);
    const closing = S.vx * -DM.sin(f) + S.vy * DM.cos(f) > 20 || Math.hypot(S.x - mx, S.y - my) < 20e3;
    const hot = (sp > M.fast || low) && closing;
    if (why) why.text = 'NO IFF, BEYOND, ' + (hot ? (sp > M.fast ? 'FAST' : 'LOW') + ', CLOSING' : !closing ? 'NOT CLOSING' : 'NOT FAST OR LOW');
    return hot ? 'hostile' : 'suspect';
  }
  const NAMES                         = { friend: 'friendly', hostile: 'hostile', suspect: 'suspect', unknown: 'unknown', neutral: 'neutral', pending: 'pending' };
  function decide(sim     , w     , S     , fromKey               )       {
    const so = crewOf(w, 'so'); if (!so || S.lost != null) return;
    const id = ruleOf(sim, w, S), t = sim.time;
    so.task = null;
    if (id === 'pending') { S.id = S.id || 'pending'; S.recheck = t + 10; if (fromKey) say(sim, w, 'so', fromKey, crewOf(w, fromKey).call + ', Surveillance. ' + tnText(S) + ' pending. Interrogate again.', 4); return; }
    if (S.id === id) return;
    const was = S.id; S.id = id; S.decided = t; S.idBy = 'so';
    /* (At the consoles 7.106) he types it: its number, the identity's key, enter */
    so.typeQ = (so.typeQ || 0) + String(S.tn).length + 2;
    const r = reading(sim, w, S);
    if (fromKey) say(sim, w, 'so', fromKey, crewOf(w, fromKey).call + ', Surveillance. ' + tnText(S) + ', ' + NAMES[id] + (id === 'suspect' && S.iff === 'invalid' ? ', bad IFF' : '') + '.', 4, undefined, undefined, () => S.id === id);
    if (id === 'hostile' || id === 'suspect' || id === 'unknown') {
      const how = [r.height, r.speed, r.point === 'holding' ? 'holding' : 'heading ' + r.point].filter(Boolean).join(', ');
      say(sim, w, 'so', 'mc', 'Commander, Surveillance. ' + cap(NAMES[id]) + ', ' + tnText(S) + '. Bearing ' + d3(r.b) + ', range ' + r.R + '. ' + cap(how) + '.' +
        (was && was !== 'pending' ? ' Was ' + NAMES[was] + '.' : ''), id === 'hostile' ? 3 : 2, undefined,
        (sim2     , w2     ) => { say(sim2, w2, 'mc', 'so', 'Commander. Copy ' + NAMES[id] + ' ' + tnText(S) + '.', 4, undefined, undefined, () => S.id === id); }, () => S.id === id);
    }
  }
  /* the surveillance officer's book: the decisions coming due, and the pending tracks he comes back to */
  function officer(sim     , w     )       {
    const t = sim.time, MC = w.mc;
    if (MC.pending) for (let i = MC.pending.length - 1; i >= 0; i--) { const q = MC.pending[i]; if (t >= q.at) { MC.pending.splice(i, 1); decide(sim, w, q.S, q.from); } }
    for (const S of MC.tracks.values()) {
      if (S.lost != null || !S.reported) continue;
      if (S.id === 'pending' && S.recheck != null && t >= S.recheck) { S.recheck = null; judge(sim, w, S, null); }
      /* an identity the data now contradicts (a friend lost its good IFF, an unknown answering now) is weighed again */
      else if (S.id && S.id !== 'pending' && t - S.decided > 15 && ruleOf(sim, w, S) !== S.id && !S.rejudge) { S.rejudge = true; judge(sim, w, S, null); }
      if (S.rejudge && t - S.decided > 30) S.rejudge = false;
    }
    /* the picture, every five minutes */
    if (t >= MC.picAt) {
      MC.picAt = t + M.picture;
      const n                         = {}; for (const S of MC.tracks.values()) if (S.lost == null && S.id) n[S.id] = (n[S.id] || 0) + 1;
      const parts = ['hostile', 'suspect', 'unknown', 'friend', 'neutral'].filter((k) => n[k]).map((k) => n[k] + ' ' + NAMES[k]);
      say(sim, w, 'so', 'mc', 'Commander, Surveillance. Picture. ' + (parts.length ? parts.join(', ') : 'Clean') + '.', 1, undefined, (sim2     , w2     ) => say(sim2, w2, 'mc', 'so', 'Commander. Copy picture.', 4));
    }
  }
  /* the flight deck: its turns, called as they begin and end, and the fuel; the first turn's warning from surveillance */
  function flightDeck(sim     , w     )       {
    const A = root.CinderAEW, MC = w.mc, t = sim.time; if (!A || !w.T || w.state !== 'station') return;
    const T = w.T, nr = A.nearest(T, w.p.x, w.p.y), s = ((nr.s % T.len) + T.len) % T.len, arc = PI * T.r;
    const seg = s < T.Lg ? 0 : s < T.Lg + arc ? 1 : s < 2 * T.Lg + arc ? 2 : 3;
    if (MC.seg !== seg) {
      const was = MC.seg; MC.seg = seg;
      if (was >= 0) {
        if (seg === 1 || seg === 3) {
          MC.turns++;
          say(sim, w, 'pilot', null, 'Crew, Pilot. Turning right, one eight zero.', 2);
          if (MC.turns === 1) say(sim, w, 'so', 'mc', 'Commander, Surveillance. In the turn. Expect fades low on both sides.', 1, t + 4);
        } else say(sim, w, 'pilot', null, 'Crew, Pilot. Rolled out, heading ' + d3(T.th / DEG + (seg === 2 ? 180 : 0)) + '.', 1);
      }
    }
    if (t >= MC.fuelAt) {
      MC.fuelAt = t + M.fuel;
      const kg = Math.round((w.p.fuel || 0) / 100) * 100;
      say(sim, w, 'engineer', 'mc', 'Commander, Engineer. Fuel ' + kg + ' kilos, on plan.', 1);
    }
  }

  function step(sim     )       {
    for (const w of sim.aew || []) {
      if (w.gone) continue;
      if (!w.crew) makeCrew(sim, w);
      if (w.unmanned) continue;
      computer(sim, w);
      for (const c of w.crew) {
        if (c.talking && sim.time >= c.talkUntil) { c.talking = false; if (c.task === 'talk') c.task = null; }
        if (c.st.watch) watchStep(sim, w, c);
        /* (At the consoles 7.106) the controllers over their friendlies; every man's hands */
        if (c.key === 'c1' || c.key === 'c2') controlStep(sim, w, c, c.key === 'c1' ? 0 : 1);
        handsStep(sim, w, c);
      }
      officer(sim, w);
      flightDeck(sim, w);
      loop(sim, w);
    }
  }

  if (root.CinderEngine) {
    /* (At the consoles 7.106) every man's ride, each step: what his seat feels changes as fast as the air does */
    root.CinderEngine.system({
      name: 'aew.ride', reads: ['aew'], writes: ['aew.crew'], phase: 'end', after: ['aew.fly'],
      when: (sim     ) => M.on === true && !!(sim.aew && sim.aew.length),
      run(sim     , dt        ) { rideStep(sim, dt); },
    });
    root.CinderEngine.system({
      name: 'aew.crew', reads: ['aew', 'radar'], writes: ['aew.crew'], phase: 'end', every: M.every, after: ['aew.fly', 'radar'],
      when: (sim     ) => M.on === true && !!(sim.aew && sim.aew.length),
      run(sim     ) { step(sim); },
    });
  }

  /* What the page and the tools read: an aircraft's crew at work and its mission computer's picture (what its men know). */
  P.aewCrew = function (           id         )      {
    const w = (this.aew || []).find((q     ) => !id || q.id === id); if (!w || !w.crew || w.unmanned) return null;
    const t = this.time;
    return {
      id: w.id, team: w.team, t,
      crew: w.crew.map((c     ) => ({ key: c.key, call: c.call, role: c.role, name: c.name, unit: c.unit, seat: c.st.seat, face: c.st.face, desk: c.st.desk, watch: c.st.watch || null,
        task: c.task, busy: c.busy > t, talking: !!c.talking, cell: c.look ? c.look.cell : null, hooked: c.hooked ?? null, alert: c.st.watch ? alertOf(c, t) : null, said: c.said,
        voiceId: c.person ? c.person.id : null })),
      tracks: [...w.mc.tracks.values()].filter((S     ) => S.lost == null).map((S     ) => ({ tn: S.tn, x: S.x, y: S.y, z: S.z, vx: S.vx, vy: S.vy, id: S.id, prop: S.prop, iff: S.iff, noticed: !!S.noticed, by: S.by, born: S.born })),
      log: w.ic.log,
      rider: w.rider ? { unit: w.rider.unit, name: w.rider.name, role: w.rider.role } : null,
    };
  };
  root.CinderAEWCrew = { model: M, STATIONS, makeCrew, step, say, loop, computer, ruleOf, alertOf, reading, school, frontOf, beyond, aspectOf, closureOf, friendsOf, glassMiddle, seatOf, rideStep,
    /* (Sounders aboard, the air) a surveillance operator's sector, for the consoles' new-track alert (sounders-air.js) */
    inSector };
  if (typeof module !== 'undefined') module.exports = root.CinderAEWCrew;
})(typeof globalThis !== 'undefined' ? globalThis : this);
