/* GENERATED from src/aircrew.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* aircrew.ts (Face on): the men who fly, as people.

   A helicopter's crew was four records (a role, how hurt, whether out) and a jet's pilot was nobody at all: a callsign. Now
   each is a person as every man of the battle is a person, made the same way and by the same files:

     WHO HE IS     his army's man (people.js makePerson, with factions.js's name from his own people, experience.js's
                   skills and quirks, talent.js's talent): keyed by his aircraft and his seat, so he is the same man every
                   time the battle is fought; his body (physique.js S.bodyOfPerson: his age, his strength, his wind) keyed
                   by his name, as every man's is.
     WHAT MADE HIM the aviator's schooling (trades.js's aircrew: flight school, survival training, three to eight years'
                   service): his skills and his nature drawn about the trade's, as trade dress draws a special operator's,
                   each by his own dice. What he is besides (his quirks: a scan that drifts to one side, a man who holds a
                   target too long, sharp eyes) stays his own: the schools do not take a man's nature out of him.
     WHERE FROM    an airfield's pilots are men of the battle already (airbase.ts: they walk out to their aircraft and
                   climb in): a seat with such a man in it has his person, not a new one.

   His name is drawn from a list kept for the aircrew alone (the factions' names-taken sets are swapped for the aircrew's
   while he is made), so no man of the ground has his name moved by a pilot's: the battle under the aircraft is the battle
   it was. Nothing here draws the battle's dice.

   Read by pilot-look.ts (how each man looks about: his own scan), ejection.ts (the man who comes out of the seat is this
   man) and the air nets (7.316: talker, the man whose voice an aircraft's calls are in: fire-support.ts, jtac.ts).
   S.aircrewModel.on is the switch. */
(function (root     ) {
  'use strict';
  const CS = root.CinderSim;
  if (!CS || !CS.Simulation) return;
  const S = CS.Simulation, P = S.prototype;
  const AC = S.aircrewModel || (S.aircrewModel = {});
  if (AC.on === undefined) AC.on = true;
  const clamp = (v        , a        , b        ) => (v < a ? a : v > b ? b : v);
  function hash(s        )         { let n = 2166136261; for (let i = 0; i < s.length; i++) { n ^= s.charCodeAt(i); n = Math.imul(n, 16777619); } return n >>> 0; }
  const h01 = (s        ) => hash(s) / 4294967296;
  const FLYING = new Set(['pilot', 'commander', 'operator']);

  /* the factions' names-taken sets, swapped for the aircrew's own while a man is made */
  const SETS = ['_namesTaken', '_callsignsTaken', '_namesTakenWas', '_callsignsTakenWas'];
  function make(sim     , team        , key        )      {
    const p = makeAside(sim, team, key);
    if (p) school(p);
    return p;
  }
  /* (7.316) A man of the side who is not on the field, made as aircrew are (his own name list, none of the battle's dice)
     but not schooled as one: a battery's signaller at a gun line off the map (fire-support.ts). */
  function makeAside(sim     , team        , key        )      {
    if (!sim.makePerson) return null;
    const A = sim._aircrewNames || (sim._aircrewNames = {}), keep      = {}, had      = {};
    for (const k of SETS) { had[k] = Object.prototype.hasOwnProperty.call(sim, k); keep[k] = sim[k]; sim[k] = A[k] || (A[k] = new Set()); }
    const was = sim._makingFor;
    sim._makingFor = { team, id: 'air:' + key, aircrew: true };
    let p      = null;
    try { p = sim.makePerson('air:' + key); }
    finally {
      sim._makingFor = was;
      for (const k of SETS) { if (had[k]) sim[k] = keep[k]; else delete sim[k]; }
    }
    return p;
  }
  /* The aviator's schooling: trades.js's aircrew, each skill and trait about the trade's by his own dice (as tradeDress
     draws them), his service in its band; his quirks his own. */
  function school(p     ) {
    const T = S.trades && S.trades.aircrew;
    if (!T) return;
    const cat = S.skillCatalog || {}, id = String(p.id);
    if (p.skills) {
      let sum = 0, n = 0;
      for (const k in T.skills) { const v = clamp(T.skills[k] + (h01(id + ':sk:' + k) - .5) * 2 * T.spread, .12, (cat[k] && cat[k].ceiling) || .95); p.skills[k] = v; sum += v; n++; }
      if (n) p.training = sum / n;
      p.skillsAtStart = { ...p.skills };
    }
    const tr = T.traits;
    p.traits = { ...(p.traits || {}),
      composure: clamp(tr.composure + (h01(id + ':tr:c') - .5) * .16, .1, .98), discipline: clamp(tr.discipline + (h01(id + ':tr:d') - .5) * .14, .1, .98),
      caution: clamp(tr.caution + (h01(id + ':tr:a') - .5) * .3, .05, .95), empathy: clamp(tr.empathy + (h01(id + ':tr:e') - .5) * .3, .05, .95) };
    p.serviceMonths = Math.round(T.months[0] + h01(id + ':months') * (T.months[1] - T.months[0]));
    p.experience = p.serviceMonths >= 60 ? 'Veteran' : 'Experienced';
    p.trade = T.label; p.aircrew = true;
  }

  /* The man in a seat, if he has been made: a helicopter's crew record's, a jet's pilot's, or the airfield's man aboard. */
  function personOf(sim     , craft     , seat        )      {
    if (!craft) return null;
    const own = aboardMan(sim, craft, seat);
    if (own) return sim.ensurePerson ? sim.ensurePerson(own) : own.person || null;
    if (craft.crew && sim.rotors && sim.rotors.includes(craft)) { const c = craft.crew[seat]; return c ? c.person || null : null; }
    return craft.pilotPerson || null;
  }
  /* an airfield's own man aboard in this seat (airbase.ts B.crew, in its order: the pilot first) */
  function aboardMan(sim     , craft     , seat        )      {
    const B = craft.base, q = B && B.crew && B.crew[seat];
    if (!q || q.state !== 'aboard' || q.unit == null || !sim.unitById) return null;
    return sim.unitById(q.unit) || null;
  }
  /* Everyone flying has a person: made once, in a fixed order (the aircraft as the battle lists them, the seats in order). */
  function people(sim     ) {
    for (const h of sim.rotors || []) {
      if (!h.crew) continue;
      h.crew.forEach((c     , i        ) => {
        if (c.person || !FLYING.has(c.role) && c.role !== 'engineer' && c.role !== 'gunner') return;
        if (aboardMan(sim, h, i)) return;
        c.person = make(sim, h.team, h.id + ':crew:' + i);
      });
    }
    for (const p of sim.aircraft || []) {
      if (p.pilotPerson || p.empty || p.gone || aboardMan(sim, p, 0)) continue;
      p.pilotPerson = make(sim, p.team, (p.id ?? p.callsign) + ':pilot');
    }
  }
  P.aircrewPeople = function () { if (AC.on) people(this); };
  /* (7.316) The man who talks for an aircraft on the radio (comms.js: a station's words are his): the first of its crew in
     seat order who commands or flies it and is not out (a gunship's pilot, a transport's commander), else a jet's pilot.
     Made now if the battle has not come to him yet (a jet launched this step checks in before the next step's start makes
     its pilot), by the same rule and in the same order as ever. */
  function talker(sim     , craft     )      {
    if (!AC.on || !craft) return null;
    const find = () => {
      const crew = craft.crew && sim.rotors && sim.rotors.includes(craft) ? craft.crew : null;
      const i = crew ? crew.findIndex((c     ) => c && !c.out && (c.role === 'commander' || c.role === 'pilot')) : 0;
      return personOf(sim, craft, i >= 0 ? i : 0);
    };
    return find() || (people(sim), find());
  }
  /* his body, from his person alone, as every man's is drawn (physique.js): his army's population */
  function bodyOf(sim     , team        , p     )      {
    if (!p || !S.bodyOfPerson) return null;
    const pop = sim.bodyPopOf ? sim.bodyPopOf({ team }) : 'northsea';
    return S.bodyOfPerson(p, pop);
  }

  if (root.CinderEngine) root.CinderEngine.system({
    name: 'aircrew.people', reads: ['rotors', 'aircraft', 'airbase'], writes: ['rotors.crew', 'aircraft.pilot'],
    phase: 'start', every: 1,
    when: (sim     ) => AC.on && !!((sim.rotors && sim.rotors.length) || (sim.aircraft && sim.aircraft.length)),
    run(sim     ) { people(sim); },
  });
  root.CinderAircrew = { personOf, bodyOf, make, makeAside, school, people, talker, FLYING };
})(typeof globalThis !== 'undefined' ? globalThis : this);
