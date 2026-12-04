/* GENERATED from src/freight.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* freight.ts (The Vir line 7.34, piece 1): the world's trains, what they carry, and the papers of every load.

   THE WORKING TIMETABLE is a table of services, as a railway keeps one: who runs it, from where to where, how many a
   day, what each train is made up of. It is drafted from the lore (colours.js and the war's theatres at the war's "now",
   atlas-place.ts) and is a draft to be corrected:

     Zarechye's Line Army   from its depots at Kurgansk to the basin at Chornobalka (armour, shells, fuel), to the middle
                            Vir at Krutoyar (the river line), and up the gorge to the Low Valley's garrison
     the Corridor           the plains' fuel from Kurgansk down the east bank to the port at Ust-Vir, across the front by
                            the lower bridge, under Meridian's guard: "the pumps kept the coast heated while the same
                            line supplied Zarechye"
     the Morland Compact    what the six coasts land at Ust-Vir, up the west bank's line to its railhead at Porechensk
     the Whistle            coal from the pit towns' committees to the coking works at Chornobalka
     and the empties back.

   A TRAIN is made up in the yard for its departure: its locomotives, its wagons and its loads, no heavier than the load
   table lets its engines start on the route's steepest grade on the day's rail (the atlas's weather at the yard): in
   snow the yard leaves wagons behind for the next train, and the card says so.

   EVERY LOAD HAS PAPERS: what it is, its number or lot, the works that made it and the day, where it has been since (the
   works, the depot, the yard), the train and wagon it rides, and where it is going and for what. A load is the battle's
   own thing (the Basilisk, the Kestrel, the Merlin, the Mule, the Jackal, the rounds by the natures the battle's
   weapons fire, its fuel and rations), so that what comes off a train is what a battle fields.

   DISPATCH. Trains are run in order of departure, each to the end of its journey, by the one model (trains.ts) a
   second or two at a time, with what a signalman would give it: on the double main line a following train is held
   1.2 km behind the tail in front; a single line is worked from loop to loop with one train in a section at a time,
   and a junction is passed by one train at a time. A later train waits for an earlier one, as a dispatcher's book
   would have it. A day's trains are run once and kept: the same train, the same papers, the same delays every time.

   The yards' times vary by the work of making up and loading a train (minutes, from the world's own stream, named as
   the yard's work); nothing else here is drawn from a stream: where a train is and when it arrives is the physics.

   (Sea lanes 7.37) The world has its sea (sea.ts) when the page loads it: the Compact's loads come off named ships at
   Ust-Vir, and the Corridor's fuel goes on from the tank farm in named tankers; a load's papers follow it either way.

     CinderFreight.world(seed?, t?)     the world's railway at a time: .at(t) the trains on the line, .card(tr, t), .papers(load),
                                        .sea (sea.ts: .at(t) the ships, .card(ship, t)), .air (airlift.ts: .at(t) the
                                        aircraft aloft, .card(flight, t), .papers(pallet, t))
     CinderFreight.SERVICES, LOADS, SIDES, WORKS */
(function (root     ) {
  'use strict';
  const T = root.CinderTrains, RL = root.CinderRail, AT = root.CinderAtlasTime, A = root.CinderAtlas;
  const F      = root.CinderFreight || (root.CinderFreight = {});
  const DAY = 86400, ZONE = 2, DT = 2, REC = 10;

  /* ---- who ------------------------------------------------------------------------------------------------------- */
  const SIDES                      = {
    federation: { name: 'Zarechye', army: 'the Line Army', colour: '#9b2f25', mark: 'Z' },
    coalition: { name: 'the Morland Compact', army: 'the Compact', colour: '#2f5f9b', mark: 'C' },
    meridian: { name: 'the Corridor (Meridian Contract Group)', army: 'Meridian', colour: '#5d6b3c', mark: 'M' },
    militia: { name: 'the Whistle\'s committees', army: 'the committees', colour: '#7a5a2a', mark: 'W' }
  };
  /* ---- where things are made (FICTION: names are proposals) -------------------------------------------------------- */
  const WORKS                      = {
    kwagon: { name: 'the Kurgansk wagon works', place: 'Kurgansk', note: 'wagons since the old railway; tanks on the same lines since the war of the passes' },
    kcart: { name: 'the Kurgansk cartridge works', place: 'Kurgansk' },
    spshell: { name: 'the Staroye Pole shell works', place: 'Staroye Pole' },
    plains: { name: 'the plains fields and refinery beyond Kurgansk', place: 'Kurgansk', off: true, note: 'off the sheet, east of Kurgansk' },
    kfood: { name: 'the Kurgansk mills and canneries', place: 'Kurgansk' },
    /* (Sea lanes 7.37) the Compact's own works are across the Grey Sea, each on its coast (the planet's compact list, in
       its order: the second coast is Fenmark, the third Nederwaard, the fourth Terpelân); what they make comes to Ust-Vir
       by the ships of sea.ts */
    arsenal: { name: 'the Compact\'s arsenal on the second coast', place: 'Ust-Vir', off: true, sea: true, coast: 'english', note: 'across the Grey Sea; landed at Ust-Vir' },
    coastfill: { name: 'the Compact\'s filling works on the fourth coast', place: 'Ust-Vir', off: true, sea: true, coast: 'frisian' },
    victual: { name: 'the Compact\'s victualling yards on the third coast', place: 'Ust-Vir', off: true, sea: true, coast: 'dutch' },
    pits: { name: 'the pit', place: null, note: 'the committee\'s own coal' }
  };
  /* ---- what is carried: the battle's own things ------------------------------------------------------------------ */
  /* mass (t) each; on what wagon and how many to a wagon; the battle's name for it; how a number or lot is written;
     (Sea lanes 7.37) coastWorks: where the Compact's own are made, across the sea (7.34 had the Compact's armour from
     Zarechye's works at Kurgansk, across the front) */
  const LOADS                      = {
    basilisk: { label: 'Basilisk tank', mass: 62, wagon: 'flat', per: 1, battle: { vehicle: 'tank' }, prefix: 'BSL', works: 'kwagon', coastWorks: 'arsenal', rate: 2 },
    kestrel: { label: 'Kestrel carrier', mass: 14.5, wagon: 'flat', per: 2, battle: { vehicle: 'carrier' }, prefix: 'KST', works: 'kwagon', coastWorks: 'arsenal', rate: 5 },
    merlin: { label: 'Merlin reconnaissance vehicle', mass: 9.8, wagon: 'flat', per: 2, battle: { vehicle: 'recce' }, prefix: 'MRL', works: 'kwagon', coastWorks: 'arsenal', rate: 2 },
    mule: { label: 'Mule utility vehicle', mass: 2.6, wagon: 'flat', per: 4, battle: { vehicle: 'utility' }, prefix: 'MUL', works: 'kwagon', coastWorks: 'arsenal', rate: 12 },
    jackal: { label: 'Jackal gun truck', mass: 3.1, wagon: 'flat', per: 3, battle: { vehicle: 'guntruck' }, prefix: 'JKL', works: 'kwagon', coastWorks: 'arsenal', rate: 6 },
    tank120: { label: '120 mm tank rounds', mass: 46, wagon: 'van', unit: 'rounds', each: 0.024, battle: { nature: 'tank120' }, lot: 'T120', works: 'spshell', coastWorks: 'coastfill' },
    gun122: { label: '122 mm shells', mass: 48, wagon: 'van', unit: 'rounds', each: 0.027, battle: { nature: 'gun122' }, lot: 'G122', works: 'spshell', coastWorks: 'coastfill' },
    mort81: { label: '81 mm mortar bombs', mass: 40, wagon: 'van', unit: 'bombs', each: 0.0042, battle: { nature: 'mort81' }, lot: 'M81', works: 'spshell', coastWorks: 'coastfill' },
    cannon30: { label: '30 mm cannon rounds', mass: 40, wagon: 'van', unit: 'rounds', each: 0.00086, battle: { nature: 'cannon30' }, lot: 'C30', works: 'kcart', coastWorks: 'coastfill' },
    link762: { label: '7.62 mm belted rounds', mass: 36, wagon: 'van', unit: 'rounds', each: 0.000026, battle: { nature: 'link762' }, lot: 'L762', works: 'kcart', coastWorks: 'coastfill' },
    r762: { label: '7.62 mm rounds', mass: 36, wagon: 'van', unit: 'rounds', each: 0.000025, battle: { nature: 'r762' }, lot: 'R762', works: 'kcart', coastWorks: 'coastfill' },
    r556: { label: '5.56 mm rounds', mass: 34, wagon: 'van', unit: 'rounds', each: 0.000012, battle: { nature: 'r556' }, lot: 'R556', works: 'coastfill', coastWorks: 'coastfill' },
    rations: { label: 'rations', mass: 28, wagon: 'van', unit: 'day-rations', each: 0.0011, battle: { nature: 'rations' }, lot: 'RAT', works: 'kfood', coastWorks: 'victual' },
    diesel: { label: 'diesel', mass: 61, wagon: 'tank', unit: 'm3', each: 0.84, battle: { nature: 'fuel' }, lot: 'DSL', works: 'plains' },
    fueloil: { label: 'heating oil', mass: 61, wagon: 'tank', unit: 'm3', each: 0.88, lot: 'HFO', works: 'plains' },
    coal: { label: 'coal', mass: 70, wagon: 'hopper', unit: 't', each: 1, lot: 'CL', works: 'pits' },
    men: { label: 'men', mass: 5, wagon: 'coach', unit: 'men', each: 0.09, battle: { men: true } }
  };

  /* ---- the working timetable (a DRAFT from the lore) --------------------------------------------------------------- */
  /* make: [wagon load, number of wagons]; empty: the same wagons going back for loading; first: the hour of the first
     departure (Line time); n a day, spread over the day */
  const SERVICES        = [
    { key: 'Z-basin', side: 'federation', no: 2401, from: 'Kurgansk', to: 'Chornobalka', n: 2, first: 4.5, locos: ['bison', 'bison'],
      make: [['basilisk', 10], ['kestrel', 6], ['merlin', 2], ['tank120', 4], ['gun122', 6], ['link762', 2], ['men', 1]],
      dest: 'the Line Army\'s railhead at Chornobalka', why: 'for the push on the basin\'s west bank (Zarechye\'s autumn)', stops: ['Kapitalny'] },
    { key: 'Z-basin-ammo', side: 'federation', no: 2411, from: 'Kurgansk', to: 'Chornobalka', n: 3, first: 1, locos: ['bison', 'bison'],
      make: [['gun122', 14], ['mort81', 6], ['link762', 4], ['r762', 3], ['rations', 4], ['diesel', 10], ['men', 1]],
      dest: 'the Line Army\'s railhead at Chornobalka', why: 'the basin front\'s daily ammunition and fuel', stops: ['Kapitalny'] },
    { key: 'Z-river', side: 'federation', no: 2431, from: 'Kurgansk', to: 'Krutoyar', n: 2, first: 6, locos: ['bison', 'bison'],
      make: [['kestrel', 6], ['jackal', 3], ['mule', 2], ['gun122', 10], ['mort81', 4], ['link762', 3], ['rations', 4], ['diesel', 6], ['men', 1]],
      dest: 'the river line\'s railhead at Krutoyar', why: 'for the east bank\'s line along the middle Vir, facing the Compact across the river', stops: ['Staroye Pole'] },
    { key: 'Z-valley', side: 'federation', no: 2451, from: 'Kurgansk', to: 'Punt', n: 1, first: 9, locos: ['bison', 'bison'],
      make: [['kestrel', 4], ['gun122', 6], ['link762', 3], ['rations', 6], ['diesel', 6], ['men', 2]],
      dest: 'the Low Valley\'s garrison at Punt', why: 'the garrison that has held the Low Valley for twenty-three years, against the Fifth', stops: ['Chornobalka', 'Bystritsa'] },
    { key: 'Corridor', side: 'meridian', no: 3101, from: 'Kurgansk', to: 'Ust-Vir', n: 3, first: 2, locos: ['bison', 'bison'],
      make: [['diesel', 18], ['fueloil', 18], ['men', 1]],
      dest: 'the tank farms at Ust-Vir', why: 'the Corridor Guarantee: the six coasts\' winter fuel, carried across the front under Meridian\'s guard', stops: ['Staroye Pole', 'Krutoyar', 'Starograd'] },
    { key: 'C-front', side: 'coalition', no: 5201, from: 'Ust-Vir', to: 'Porechensk', n: 2, first: 3.5, locos: ['bison', 'bison'],
      make: [['basilisk', 6], ['kestrel', 6], ['jackal', 2], ['tank120', 3], ['gun122', 6], ['r556', 3], ['rations', 4], ['diesel', 6], ['men', 1]],
      dest: 'the Compact\'s railhead at Porechensk', why: 'for the west bank\'s line, from what the six coasts landed', stops: ['Starograd'] },
    { key: 'W-coal-P', side: 'militia', no: 7301, from: 'Pokrovka', to: 'Chornobalka', n: 2, first: 5, locos: ['marten'],
      make: [['coal', 14]], dest: 'the coking works at Chornobalka', why: 'the committee sells its coal to whoever pays, this month the works', stops: [] },
    { key: 'W-coal-N', side: 'militia', no: 7321, from: 'Novogorsk', to: 'Chornobalka', n: 1, first: 7, locos: ['marten'],
      make: [['coal', 14]], dest: 'the coking works at Chornobalka', why: 'the committee sells its coal to whoever pays, this month the works', stops: [] },
    { key: 'W-coal-K', side: 'militia', no: 7341, from: 'Kapitalny', to: 'Chornobalka', n: 2, first: 6, locos: ['marten'],
      make: [['coal', 14]], dest: 'the coking works at Chornobalka', why: 'the committee sells its coal to whoever pays, this month the works', stops: [] }
  ];
  /* the empties: every loaded service has its wagons coming back, an hour or two out of step */
  for (const s of SERVICES.slice()) {
    SERVICES.push({ key: s.key + '-back', side: s.side, no: s.no + 1, from: s.to, to: s.from, n: s.n, first: (s.first + 13) % 24, locos: s.locos,
      make: s.make.map((m     ) => [m[0], m[1]]), empty: true, dest: s.from, why: 'empty, back for loading', stops: s.stops.slice().reverse() });
  }
  F.SIDES = SIDES; F.WORKS = WORKS; F.LOADS = LOADS; F.SERVICES = SERVICES;

  /* ---- the world's stream: a hash of words, so that each thing has its own numbers whoever asks first ------------- */
  function hash(str        )         { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function stream(str        )               { let s = hash(str) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  F.hash = hash;

  /* ---- the day and the hour, Line time ---------------------------------------------------------------------------- */
  const dayOf = (t        ) => Math.floor((t + ZONE * 3600) / DAY);
  const dayStart = (d        ) => d * DAY - ZONE * 3600;
  const warDay = (t        ) => AT ? AT.war(t).day : 0;
  function when(t        )         {
    if (!AT) return Math.round(t) + ' s';
    const d = AT.date(t, ZONE); return d.d + ' ' + AT.MONTHS[d.m - 1].slice(0, 3) + ' ' + String(d.hh).padStart(2, '0') + ':' + String(d.mm).padStart(2, '0');
  }
  F.when = when;

  /* the rail's grip at a station on a day: the atlas's weather there (trains.ts reads snow, frost and rain) */
  function gripAt(net     , st     , t        )      {
    if (!AT || !A) return T.railGrip(null);
    const ll = A.toLatLon(net.key, st.x, st.y);
    const w = AT.weather({ lat: ll.lat, lon: ll.lon, elev: 100, sheet: net.key, x: st.x, y: st.y }, t);
    return T.railGrip(w);
  }

  /* ---- a world --------------------------------------------------------------------------------------------------- */
  F.world = function (seed         , t         )      {
    const net = RL.net('vir');
    if (!net || !T) return null;
    const W      = { seed: seed == null ? 734 : seed, net, days: new Map               (), trains: []         , sections: new Map               (), lines: new Map               (), t0: t != null ? t : (AT ? AT.WAR.now - 2 * DAY : 0) };
    W.dayOf = dayOf; W.when = when; W.dayStart = dayStart;
    /* the days before t0's are not run: a world begins with the trains of the day before it, so that the line is full */
    W.first = dayOf(W.t0) - 1;
    /* (Sea lanes 7.37) the Grey Sea's ships (sea.ts), when the page has them. A day's trains need the sea run to the day
       before (what the ships landed at Ust-Vir, for the Compact's trains), and the sea's day needs that day's trains
       (what the Corridor's brought to the tank farm, for the tankers), so the two are run in turn: sea, trains, sea. */
    W.sea = root.CinderSea ? root.CinderSea.attach(W) : null;
    /* (Tankers aloft) the air's flights (airlift.ts), when the page has them: run by the day as the map or a card asks,
       apart from the trains and the ships (nothing a train or a ship does waits on them, nor they on it) */
    W.air = root.CinderAirlift && root.CinderAirlift.attach ? root.CinderAirlift.attach(W) : null;
    W.ensure = (t2        ) => {
      const want = dayOf(t2);
      for (let d = W.first; d <= want; d++) if (!W.days.has(d)) { if (W.sea) W.sea.runTo(d - 1); runDay(W, d); }
      if (W.sea) W.sea.runTo(want);
    };
    W.at = (t2        ) => { W.ensure(t2); return W.trains.filter((tr     ) => tr.run && tr.tDep <= t2 && tr.run.tEnd >= t2).map((tr     ) => ({ tr, ...posAt(W, tr, t2) })); };
    W.card = (tr     , t2        ) => card(W, tr, t2);
    W.papers = (load     , t2        ) => { W.ensure(t2); return papers(W, load, t2); };
    W.find = (id        ) => W.trains.find((tr     ) => tr.id === id) || null;
    return W;
  };

  /* ---- a day's trains ------------------------------------------------------------------------------------------- */
  function runDay(W     , d        )       {
    const list        = [];
    for (const S of SERVICES) {
      for (let k = 0; k < S.n; k++) {
        const r = stream(W.seed + ':' + S.key + ':' + d + ':' + k);
        /* the yard's work: making up, loading, the brake test; +-25 minutes around the booked time */
        const h = S.first + k * 24 / S.n + (r() - 0.5) * 50 / 60;
        list.push({ S, k, d, tDep: dayStart(d) + h * 3600, r });
      }
    }
    list.sort((a, b) => a.tDep - b.tDep);
    const day        = [];
    for (const it of list) { const tr = makeTrain(W, it); if (!tr) continue; day.push(tr); W.trains.push(tr); runTrain(W, tr); if (W.sea) W.sea.trainIn(tr); }
    W.days.set(d, day);
  }

  /* ---- a train made up in the yard ------------------------------------------------------------------------------- */
  function makeTrain(W     , it     )      {
    const S = it.S, net = W.net;
    /* the Compact's trains keep to the west bank's line (the main line north of Starograd's junction is the east bank's) */
    const route = S.side === 'coalition' && S.to === 'Porechensk' ? joinRoute(net, ['Ust-Vir', 'Starograd', 'Porechensk'])
      : S.side === 'coalition' && S.from === 'Porechensk' ? joinRoute(net, ['Porechensk', 'Starograd', 'Ust-Vir'])
      : net.route(S.from, S.to);
    if (!route) return null;
    const from = net.station(S.from), r = it.r;
    const grip = gripAt(net, from, it.tDep);
    /* the load table: the steepest grade of the route in the train's own direction, the day's grip at the yard, and the
       yard's margin of a tenth */
    let gmax = 0; for (let i = 0; i < route.n; i++) if (route.grade[i] > gmax) gmax = route.grade[i];
    const limit = Math.floor(T.loadTable(S.locos[0], S.locos.length, gmax, grip.mu) * 0.9);
    const cars        = S.locos.map((l        ) => ({ loco: l }));
    const wagons        = [];
    for (const [key, n] of S.make) {
      const L = LOADS[key];
      for (let q = 0; q < n; q++) wagons.push({ wagon: L.wagon, key, load: S.empty ? 0 : wagonLoad(L) });
    }
    /* what the load table will not let go: the last wagons (not the men's coach) wait for the next train */
    let trailing = wagons.reduce((m, w) => m + T.WAGONS[w.wagon].tare + w.load, 0), left = 0;
    while (trailing > limit && wagons.length > 1) {
      let j = wagons.length - 1; while (j > 0 && wagons[j].wagon === 'coach') j--;
      const w = wagons.splice(j, 1)[0]; trailing -= T.WAGONS[w.wagon].tare + w.load; left++;
    }
    cars.push(...wagons);
    const body = T.body(cars);
    const tr      = {
      id: S.key + '/' + it.d + '/' + it.k, no: S.no + 2 * it.k, S, side: S.side, from: S.from, to: S.to, d: it.d, tDep: it.tDep, route, cars, body,
      grip, gmax, limit, left, empty: !!S.empty, loads: []         
    };
    /* the loads, each with its papers */
    let wi = S.locos.length;
    for (const w of wagons) {
      const L = LOADS[w.key]; w.n = wi++;
      if (S.empty) continue;
      const each = L.per ? L.per : 1;
      for (let q = 0; q < each; q++) tr.loads.push(makeLoad(W, tr, w, L, q));
    }
    return tr;
  }
  function wagonLoad(L     )         { return L.per ? L.mass * L.per : L.mass; }
  function joinRoute(net     , names          )      {
    /* a route through named stations, as one: the legs joined end to end */
    const parts        = [];
    for (let i = 0; i < names.length - 1; i++) {
      /* between Starograd and Porechensk, the west bank's own line, not the main line round by the east bank */
      const pair = [names[i], names[i + 1]], avoid = pair.includes('Starograd') && pair.includes('Porechensk') ? [0] : undefined;
      const r = net.route(names[i], names[i + 1], avoid); if (!r) return null; parts.push(r);
    }
    if (parts.length === 1) return parts[0];
    const key = names.join('>'); if (net.routes.has(key)) return net.routes.get(key);
    const cat = (f        , T2     ) => { const out           = []; parts.forEach((p, k) => { const a = Array.from(p[f]                     ); out.push(...(k ? a.slice(1) : a)); }); return T2.from(out); };
    const n = parts.reduce((m, p, k) => m + p.n - (k ? 1 : 0), 0);
    const r      = { from: names[0], to: names[names.length - 1], n, len: (n - 1) * RL.STEP, legs: [], stops: [], sections: [],
      x: cat('x', Float64Array), y: cat('y', Float64Array), z: cat('z', Float64Array), grade: cat('grade', Float64Array), rad: cat('rad', Float64Array), lim: cat('lim', Float64Array), line: cat('line', Int16Array), li: cat('li', Int32Array) };
    let off = 0;
    parts.forEach((p, k) => {
      if (k) off += (parts[k - 1].n - 1) * RL.STEP;
      for (const g of p.legs) r.legs.push(g);
      for (const s of p.stops) if (!r.stops.some((q     ) => q.st === s.st)) r.stops.push({ st: s.st, u: s.u + off, i: s.i + Math.round(off / RL.STEP) });
      for (const s of p.sections) r.sections.push({ ...s, u0: s.u0 + off, u1: s.u1 + off });
    });
    net.routes.set(key, r);
    return r;
  }

  /* ---- a load's papers --------------------------------------------------------------------------------------------- */
  function makeLoad(W     , tr     , w     , L     , q        )      {
    const r = stream(W.seed + ':' + tr.id + ':' + w.n + ':' + q);
    const works = WORKS[tr.side === 'coalition' && L.coastWorks ? L.coastWorks : L.works] || null;
    /* a vehicle was built some weeks before: accepted, railed to the depot, kept there until called forward; a lot of
       rounds was filled a few weeks before; fuel was refined days before. (Ages from the stream: how long a thing waits
       in a depot is the depot's business, not modelled yet.) */
    const ageD = L.prefix ? 12 + Math.floor(r() * 50) : L.lot === 'DSL' || L.lot === 'HFO' ? 2 + Math.floor(r() * 8) : L.lot === 'CL' ? 1 + Math.floor(r() * 3) : 8 + Math.floor(r() * 40);
    /* (to the minute: a works' shift, a depot's day and a yard's work do not keep the departure's minutes) */
    const tMade = tr.tDep - ageD * DAY - Math.floor(r() * 16) * 3600 - Math.floor(r() * 60) * 60;
    const wd = warDay(tMade);
    let id        , qty = 0;
    if (L.prefix) id = L.prefix + ' ' + (wd > 0 ? wd : 0) + '-' + String(1 + Math.floor(r() * (L.rate || 4) * 3)).padStart(2, '0') + String(Math.floor(r() * 100)).padStart(2, '0');
    else if (L.unit === 'men') { qty = tr.side === 'meridian' ? 24 : 54; id = tr.side === 'meridian' ? 'Meridian\'s train guard' : tr.side === 'coalition' ? 'a draft from the coasts' : 'a draft for ' + tr.to; }
    else { qty = Math.round(L.mass / L.each); id = 'lot ' + L.lot + '-' + (wd > 0 ? wd : 0) + '-' + String(1 + Math.floor(r() * 9)) + '/' + String(1 + Math.floor(r() * 3)); }
    const side = tr.side === 'meridian' ? 'federation' : tr.side;
    const madeAt = L.lot === 'CL' ? { name: 'the ' + tr.from + ' pit', place: tr.from } : works;
    const depot = tr.side === 'coalition' ? 'the Compact\'s depot at Ust-Vir' : tr.side === 'militia' ? 'the pithead at ' + tr.from : tr.side === 'meridian' ? 'the plains\' tank farm at Kurgansk' : 'the Line Army\'s depots at Kurgansk';
    const before        = [];
    if (madeAt && L.unit !== 'men') before.push({ t: tMade, what: L.prefix ? 'built and accepted' : L.lot === 'CL' ? 'mined' : L.wagon === 'tank' ? 'refined' : 'made', where: madeAt.name });
    /* each step after the one before it: the crossing (if it came by sea), the depot, the loading */
    const tLoad = tr.tDep - (L.unit === 'men' ? 1800 : 3600 * (2 + Math.floor(r() * 5)) + Math.floor(r() * 50) * 60);
    let tPrev = tMade, shipped      = null;
    if (works && works.sea) {
      /* (the draw 7.36 made here is still made, so that every draw after it, and every load's number, stays the same) */
      tPrev = Math.min(tLoad - DAY, tMade + Math.min(ageD * 0.6, 6 + Math.floor(r() * 6)) * DAY);
      /* (Sea lanes 7.37) issued by the depot from what a named voyage landed: aboard at its coast after it was made,
         landed at least a day before its train was loaded (sea.ts issue). Only a world without its sea (sea.js not
         loaded) keeps the old sentence with no ship behind it. */
      shipped = W.sea ? W.sea.issue(w.key, works, tMade, tLoad - DAY) : null;
      if (shipped) {
        tPrev = shipped.tLanded;
        const sh = { ship: shipped.ship, voyage: shipped.voyage };
        before.push({ t: shipped.tAboard, what: 'shipped aboard the ' + shipped.cls + ' ' + shipped.ship, where: shipped.quayFrom + ' at ' + shipped.from, ...sh });
        before.push({ t: shipped.tSail, what: 'sailed for Ust-Vir aboard the ' + shipped.ship, where: shipped.from, ...sh });
        before.push({ t: shipped.tLanded, what: 'landed off the ' + shipped.ship + ' from ' + shipped.from + ' (sailed ' + when(shipped.tSail) + ', arrived ' + when(shipped.tArr) + ')', where: shipped.quayTo + ' at Ust-Vir', ...sh });
      } else before.push({ t: tPrev, what: 'landed off a ship from across the Grey Sea', where: 'the quays at Ust-Vir' });
    }
    if (L.lot !== 'CL' && L.unit !== 'men') { const ts = Math.max(tPrev + 6 * 3600, tr.tDep - (1 + Math.floor(r() * 5)) * DAY - Math.floor(r() * 10) * 3600 - Math.floor(r() * 60) * 60); if (ts < tLoad) before.push({ t: ts, what: 'taken into store', where: depot }); }
    const loaded = L.unit === 'men' ? 'entrained' : L.wagon === 'flat' ? 'loaded and chained down' : L.wagon === 'tank' ? 'filled' : 'loaded';
    before.push({ t: tLoad, what: loaded, where: (L.wagon === 'tank' ? 'the filling sidings at ' : 'the yard at ') + tr.from });
    const ld      = { id, key: w.key, label: L.label, qty, unit: L.unit || null, mass: L.mass, side, battle: L.battle || null,
      made: madeAt ? { by: madeAt.name, place: madeAt.place, t: tMade, warDay: wd } : null, before, train: tr.id, wagon: w.n, dest: tr.S.dest, why: tr.S.why };
    /* the ship's manifest knows the load it carried (its card lists it with its papers) */
    if (shipped) { shipped.unit.ld = ld; ld.ship = { voyage: shipped.voyage, ship: shipped.ship }; }
    return ld;
  }

  /* ---- running a train: the physics, the driver and the signalman ------------------------------------------------- */
  /* A passing loop is 900 m (EST, the usual on a single line): a train of up to 880 m standing in it is clear of the single
     lines on either side, and that is where it waits for the next section. A section runs from the far end of one loop to
     the near end of the next. The signalman gives a section only for as long as the train will hold it, which he knows
     from a dry run of the same driver and engines over it with the line clear (they are the same model, so the train
     takes exactly that long), and only if the trains already booked leave it that long; where the section ends on a
     double line, only if the junction will be clear when the train gets there. */
  const HALF = 450;
  function runTrain(W     , tr     )       {
    const r = tr.route, b = tr.body, STEP = RL.STEP, net = W.net;
    const C      = { r, b, tr, st: { v: 0, thr: 0, brk: 1, brkOn: 1 }, u: 0, t: tr.tDep, si: 0, dwell: -1, lp: 0,
      driver: { plan: 0.25, react: 4, margin: 1.0 }, lims: []            , stops: []          };
    for (let i = 1; i < r.n; i++) if (r.lim[i] < r.lim[i - 1] - 0.01) C.lims.push(i);
    /* booked stops: crew changes on the way, in the loop where the line is single; and the end */
    for (const name of tr.S.stops || []) {
      const s = r.stops.find((q     ) => q.st.name === name); if (!s || s.u < 2000 || s.u > r.len - 2000) continue;
      const single = net.lines[r.line[Math.min(r.n - 1, s.i)]].track === 1;
      C.stops.push({ u: single ? s.u + HALF - 30 : s.u, dwell: (14 + (hash(tr.id + name) % 12)) * 60, name });
    }
    C.stops.sort((a     , c     ) => a.u - c.u);
    C.stops.push({ u: r.len, dwell: 0, name: tr.to, end: true });
    /* the sections of single line in order, and where one of them ends on a double line (a merge) */
    const toks        = [];
    for (const s of r.sections) { const a = s.u0 + HALF, c = s.u1 - HALF; if (c - a > 100) toks.push({ id: s.id, u0: a, u1: c, name: s.from + ' to ' + s.to }); }
    for (const tk of toks) {
      const j = Math.min(r.n - 2, Math.ceil((tk.u1 + 2 * HALF) / STEP));
      if (j > 0 && net.lines[r.line[j]].track === 2) tk.merge = { u: Math.min(r.len, tk.u1 + HALF), line: r.line[j], dir: Math.sign(r.li[j + 1] - r.li[j]) || 1, s: r.li[j] * STEP };
    }
    const rec           = [], events        = [];
    let ti = 0, nextRec = C.t, held      = null, passed = 0, retryAt = -1e9, leaders        = [], leadersAt = -1e9;
    const tEndMax = C.t + 4 * DAY;
    events.push({ t: C.t, what: 'departed', where: tr.from });
    while (C.t < tEndMax) {
      const u = C.u, t = C.t, i = Math.min(r.n - 1, Math.floor(u / STEP)), lineHere = r.line[i];
      const look = baseLook(C);
      /* the signalman: a section is given back when the tail has left it; the next is asked for 1.6 km before it, where the driver can still stop for it */
      while (ti < toks.length && toks[ti].granted && toks[ti].u1 < u - b.len) { release(W, toks[ti], t); ti++; }
      for (let k = ti; k < toks.length; k++) {
        const tk = toks[k]; if (tk.granted) continue;
        if (tk.u0 - u > 1600) break;
        if (t >= retryAt) {
          const nxt = toks[k + 1], dr = dryRun(C, tk.u1, nxt ? nxt.u0 - 20 : null, tk.merge ? tk.merge.u : null);
          if (mergeClear(W, tr, tk, dr) && grant(W, tk, t, dr.tOut + 60, tr)) {
            tk.granted = true;
            if (held && held.tk === tk) { events.push({ t, what: 'given the road', where: tk.name, waited: t - held.t }); held = null; }
          } else retryAt = t + 30;
        }
        if (!tk.granted) {
          look.push({ d: tk.u0 - 20 - u, v: 0 });
          if (!held && C.st.v < 0.5 && tk.u0 - 20 - u < 200) { held = { tk, t }; events.push({ t, what: 'held at the signal', where: tk.name, by: tk.by }); }
        }
        break;
      }
      /* the double line: the tail in front, 1.2 km clear */
      if (net.lines[lineHere].track === 2) {
        if (t - leadersAt > 60) { leaders = (W.lines.get(lineHere) || []).filter((q     ) => q.tr !== tr && q.tr.run && q.tr.tDep < t && q.tr.run.tEnd > t); leadersAt = t; }
        const myS = r.li[i] * STEP, dir = i < r.n - 1 ? Math.sign(r.li[i + 1] - r.li[i]) || 1 : 1;
        let gap = Infinity;
        for (const q of leaders) {
          if (q.dir !== dir) continue;
          const p = posAt(W, q.tr, t); if (!p || p.line !== lineHere) continue;
          const g = ((p.tailS != null ? p.tailS : p.s) - myS) * dir; if (g > 0 && g < gap) gap = g;
        }
        if (gap < 6000) look.push({ d: gap - 1200, v: 0 });
      }
      const what = stepOnce(C, look);
      if (what === 'end') { events.push({ t: C.t, what: 'arrived', where: tr.to }); break; }
      if (what === 'stopped') events.push({ t: C.t, what: 'stopped for a crew change', where: C.stops[C.si].name });
      if (what === 'off') events.push({ t: C.t, what: 'departed', where: C.stops[C.si - 1].name });
      while (passed < r.stops.length && r.stops[passed].u <= C.u) { const s2 = r.stops[passed++]; if (s2.u > 50 && s2.u < r.len - 50 && !C.stops.some((q     ) => q.name === s2.st.name)) events.push({ t: C.t, what: 'passed', where: s2.st.name, v: C.st.v }); }
      if (C.t >= nextRec) { rec.push(C.t, C.u, C.st.v); nextRec += REC; }
      if (C.st.stall > 600) { events.push({ t: C.t, what: 'stalled on the grade', where: 'km ' + Math.round(C.u / 1000) }); C.st.stall = 0; }
    }
    rec.push(C.t, C.u, 0);
    for (const tk of toks) if (tk.granted && !tk.released) release(W, tk, C.t);
    tr.run = { rec: Float64Array.from(rec), events, tEnd: C.t, arrived: C.u >= r.len - 50 };
    /* this train on each double line it uses, with its direction there, for the trains that come after it */
    const seen = new Set        ();
    for (let i = 0; i < r.n - 1; i++) { const ln = r.line[i]; if (seen.has(ln) || net.lines[ln].track !== 2) continue; seen.add(ln); const dir = Math.sign(r.li[i + 1] - r.li[i]) || 1; let a = W.lines.get(ln); if (!a) W.lines.set(ln, a = []); a.push({ tr, dir }); }
  }
  /* what the driver always has in front of him: the line's limits (the lowest under his train, the lower ones ahead) and
     his next booked stop */
  function baseLook(C     )        {
    const r = C.r, STEP = RL.STEP, u = C.u, i = Math.min(r.n - 1, Math.floor(u / STEP)), look        = [];
    let lim = r.lim[i]; for (let j = Math.max(0, Math.floor((u - C.b.len) / STEP)); j <= i; j++) if (r.lim[j] < lim) lim = r.lim[j];
    look.push({ d: 0, v: lim });
    while (C.lp < C.lims.length && C.lims[C.lp] * STEP <= u) C.lp++;
    for (let q = C.lp; q < C.lims.length; q++) { const d = C.lims[q] * STEP - u; if (d > 3500) break; look.push({ d, v: r.lim[C.lims[q]] }); }
    const stop = C.stops[C.si]; if (stop) look.push({ d: stop.u - u, v: 0 });
    return look;
  }
  /* one step of DT for the train: at a booked stop it stands its dwell; otherwise the driver, the forces, and never
     through a stop or a red signal (the last metres are his creep). 'end', 'stopped', 'off', 'stand' or 'moved'. */
  function stepOnce(C     , look       )         {
    const r = C.r, b = C.b, st = C.st, i = Math.min(r.n - 1, Math.floor(C.u / RL.STEP)), at = { grade: r.grade[i], radius: r.rad[i], mu: C.tr.grip.mu };
    const stop = C.stops[C.si];
    if (stop && st.v < 0.05 && Math.abs(stop.u - C.u) < 40) {
      if (stop.end) return 'end';
      let what = 'stand';
      if (C.dwell < 0) { C.dwell = stop.dwell; what = 'stopped'; }
      C.dwell -= DT;
      if (C.dwell <= 0) { C.dwell = -1; C.si++; return 'off'; }
      st.thr = 0; st.brk = 1; T.step(st, b, at, DT); st.v = 0; C.t += DT;
      return what;
    }
    T.drive(st, b, look, C.driver, at.grade);
    T.step(st, b, at, DT);
    let du = st.v * DT, hard = Infinity;
    for (const c of look) if (c.v === 0 && c.d < hard) hard = c.d;
    if (hard < du) { du = Math.max(0, hard); if (hard < 1) st.v = 0; }
    C.u = Math.min(r.len, C.u + du); C.t += DT;
    return 'moved';
  }
  /* the same train run on with the line clear until its tail has left uTail, standing at extraStop if there is one:
     when it would be out, and when its head would reach uAt */
  function dryRun(C     , uTail        , extraStop               , uAt               )      {
    const D      = { r: C.r, b: C.b, tr: C.tr, st: { ...C.st }, u: C.u, t: C.t, si: C.si, dwell: C.dwell, lp: C.lp, driver: C.driver, lims: C.lims, stops: C.stops };
    let tAt                = null;
    for (let n = 0; n < 40000 && D.u - D.b.len < uTail; n++) {
      const look = baseLook(D); if (extraStop != null) look.push({ d: extraStop - D.u, v: 0 });
      if (stepOnce(D, look) === 'end') break;
      if (uAt != null && tAt == null && D.u >= uAt) tAt = D.t;
    }
    return { tOut: D.t, tAt: tAt == null ? D.t : tAt };
  }
  /* a junction onto a double line is clear if no train already booked on it, going the same way, will be within 3 km
     short of the junction, or not yet past it, while this one comes out */
  function mergeClear(W     , tr     , tk     , dr     )          {
    if (!tk.merge) return true;
    const M = tk.merge, runs = (W.lines.get(M.line) || []).filter((q     ) => q.dir === M.dir && q.tr !== tr);
    for (let tt = dr.tAt - 120; tt <= dr.tAt + 240; tt += 30) {
      for (const q of runs) {
        if (q.tr.tDep > tt || q.tr.run.tEnd < tt) continue;
        const p = posAt(W, q.tr, tt); if (!p || p.line !== M.line) continue;
        const dHead = (p.s - M.s) * M.dir, dTail = ((p.tailS != null ? p.tailS : p.s) - M.s) * M.dir;
        if (dHead > -3000 && dTail < 300) { tk.by = q.tr.no; return false; }
      }
    }
    return true;
  }
  /* the signalman's book: who has each section, from when to when */
  function grant(W     , tk     , t0        , t1        , tr     )          {
    const book = W.sections.get(tk.id) || [];
    for (const e of book) if (e.tr !== tr && e.a < t1 && e.b > t0) { tk.by = e.tr.no; return false; }
    const e = { a: t0, b: t1, tr }; book.push(e); W.sections.set(tk.id, book); tk.entry = e; return true;
  }
  function release(W     , tk     , t        )       { if (tk.entry) tk.entry.b = t; tk.released = true; }

  /* ---- where a train is ------------------------------------------------------------------------------------------- */
  function posAt(W     , tr     , t        )      {
    const R = tr.run; if (!R) return null;
    const a = R.rec, n = a.length / 3; if (!n) return null;
    if (t <= a[0]) return place(W, tr, a[1], 0, t);
    if (t >= a[(n - 1) * 3]) return place(W, tr, a[(n - 1) * 3 + 1], 0, t);
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m * 3] <= t) lo = m; else hi = m; }
    const t0 = a[lo * 3], t1 = a[hi * 3], f = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
    const u = a[lo * 3 + 1] + (a[hi * 3 + 1] - a[lo * 3 + 1]) * f, v = a[lo * 3 + 2] + (a[hi * 3 + 2] - a[lo * 3 + 2]) * f;
    return place(W, tr, u, v, t);
  }
  function place(W     , tr     , u        , v        , t        )      {
    const r = tr.route, p = RL.at(r, u), q = RL.at(r, Math.max(0, u - tr.body.len));
    return { u, v, x: p.x, y: p.y, z: p.z, heading: p.heading, line: p.line, s: p.s, tailX: q.x, tailY: q.y, tailS: q.line === p.line ? q.s : null, grade: p.grade, t };
  }
  F.posAt = posAt;

  /* ---- a window on a train (Watch it pass 7.35) ------------------------------------------------------------------ */
  /* Where to stand: on the train's way ahead, 1.5 to 6 km in front of its engine, at the straightest 600 m of it (the
     largest of the smallest radii over +-300 m), off the tunnel. What the window is: the atlas's place and hour there
     (the record atlas-place.ts makes for any battle, and the ground, light, season and weather it shapes from it), an
     empty field (the sandbox's), 480 m across, the route's samples through it as the line, the train's cars and loads
     as the battle's vehicles, and the world's run of the train from now on, to place it by. */
  const KIND_OF_COVER                         = { fields: 'fields', steppe: 'fields', meadow: 'fields', polder: 'fields', flats: 'fields', vineyard: 'fields',
    broadleaf: 'woods', mixed: 'woods', conifer: 'woods', marsh: 'fields', town: 'village', pits: 'pit', alpine: 'valley', rock: 'valley' };
  const CAR_CLASS                         = { bison: 'rail_bison', marten: 'rail_marten', flat: 'rail_flat', van: 'rail_van', tank: 'rail_tank', hopper: 'rail_hopper', coach: 'rail_coach' };
  F.watchSpot = function (W     , tr     , t        )      {
    const p = posAt(W, tr, t); if (!p) return null;
    const r = tr.route, STEP = RL.STEP, net = W.net;
    let best = -1, bestR = -1;
    for (let u = p.u + 1500; u <= Math.min(r.len - 400, p.u + 6000); u += 100) {
      const i = Math.floor(u / STEP); if (net.lines[r.line[i]].kind === 'tunnel') continue;
      let mn = Infinity; for (let j = Math.max(0, i - 6); j <= Math.min(r.n - 1, i + 6); j++) mn = Math.min(mn, r.rad[j]);
      if (mn > bestR) { bestR = mn; best = u; }
    }
    if (best < 0) best = Math.min(r.len - 300, p.u + 2000);
    return { u: best, radius: bestR };
  };
  /* (Riding 7.36) where the train will next stand long enough to climb aboard: a signal at danger or a booked stop of a
     minute and a half or more, from its run; or, standing now, here. Null when it does not stand again before its end. */
  F.nextStand = function (W     , tr     , t        )      {
    const a = tr.run.rec;
    let from                = null, uAt = 0;
    for (let k = 0; k < a.length; k += 3) {
      if (a[k] < t - 30) continue;
      const still = a[k + 2] < 0.05;
      if (still && from == null) { from = a[k]; uAt = a[k + 1]; }
      if (!still && from != null) { if (a[k] - from >= 90 && a[k] > t + 60) return { tFrom: from, tTo: a[k], u: uAt }; from = null; }
    }
    return null;
  };
  /* (Riding 7.36) a car's middle, metres behind the head of its train (its couplings: every car ahead of it, and half of it) */
  F.carOffset = function (tr     , k        )         {
    let off = 0;
    for (let i = 0; i < k; i++) { const c = tr.cars[i]; off += c.loco ? T.LOCOS[c.loco].len : T.WAGONS[c.wagon].len; }
    const c = tr.cars[k]; return off + (c ? (c.loco ? T.LOCOS[c.loco].len : T.WAGONS[c.wagon].len) / 2 : 0);
  };
  /* (Riding 7.36) the window for one riding car k of the train at time t: its line begins 150 m behind the car, so the
     car has the whole of it to run before the next */
  F.rideSettings = function (W     , tr     , t        , k        , you     , size         )      {
    const p = posAt(W, tr, t); if (!p) return null;
    const sz = size || 640, h = Math.round(sz * 0.7333), r = tr.route, STEP = RL.STEP, uCar = Math.max(0, p.u - F.carOffset(tr, k));
    /* the line runs out of a w x h map, from its middle at heading th, at min(w/2 |cos th|^-1, h/2 |sin th|^-1): the middle
       is put that far ahead of the car, less 120 m, so the car starts 120 m inside the map with the rest to run */
    const i = Math.min(r.n - 2, Math.floor(uCar / STEP)), th = Math.atan2(-(r.y[i + 1] - r.y[i]), r.x[i + 1] - r.x[i]);
    const reach = Math.min(sz / 2 / Math.max(1e-6, Math.abs(Math.cos(th))), h / 2 / Math.max(1e-6, Math.abs(Math.sin(th))));
    return F.watchSettings(W, tr, t, { u: Math.min(r.len - 300, uCar + Math.max(60, reach - 120)), size: sz, you: { ...you, aboard: k } });
  };
  F.watchSettings = function (W     , tr     , t        , opts      )      {
    opts = opts || {};
    const spot = opts.u != null ? { u: opts.u } : F.watchSpot(W, tr, t); if (!spot) return null;
    const r = tr.route, STEP = RL.STEP, net = W.net, size = opts.size || 480, half = size / 2;
    const ic = Math.max(0, Math.min(r.n - 1, Math.round(spot.u / STEP))), cx = r.x[ic], cy = r.y[ic];
    /* the route's samples as the window's metres (east, and south down the map as the battle has it) */
    const toW = (i        ) => [(r.x[i] - cx) * 1000 + half, -(r.y[i] - cy) * 1000 + half];
    let i0 = ic, i1 = ic;
    const inside = (q          ) => q[0] > -60 && q[1] > -60 && q[0] < size + 60 && q[1] < size + 60;
    while (i0 > 0 && inside(toW(i0 - 1))) i0--;
    while (i1 < r.n - 1 && inside(toW(i1 + 1))) i1++;
    const line             = []; for (let i = i0; i <= i1; i++) line.push(toW(i).map(v => Math.round(v * 100) / 100));
    const L = net.lines[r.line[ic]], tracks = L.track;
    /* the cars, front to back, and what each flat carries */
    const cars = tr.cars.map((c     , k        ) => {
      const cls = CAR_CLASS[c.loco || c.wagon] || 'rail_van';
      const loads = tr.loads.filter((ld     ) => ld.wagon === k && ld.battle && ld.battle.vehicle).map((ld     ) => ({ cls: ld.battle.vehicle, id: ld.id }));
      return { cls, loads };
    });
    /* the world's run from a minute before now, as seconds from now */
    const rec = tr.run.rec, run           = [];
    for (let k = 0; k < rec.length; k += 3) { const tt = rec[k] - t; if (tt < -60 || tt > 4 * 3600) continue; run.push(Math.round(tt * 100) / 100, rec[k + 1], rec[k + 2]); }
    if (!run.length) { const p = posAt(W, tr, t); run.push(0, p.u, p.v); }
    /* the place and the hour, as every battle gets them (atlas-place.ts) */
    const SAP = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.atlasPlace;
    const near = A && A.nearest ? A.nearest('vir', cx, cy, (q     ) => q.kind !== 'village' || q.pop > 300) : null;
    const rec2 = SAP ? SAP.record({ x: cx, y: cy, near, kind: 'line', bearing: 0 }, t, { trains: [tr.no] }, 'world: watching train ' + tr.no) : null;
    const at = A ? A.at('vir', cx, cy) : null;
    let kind = KIND_OF_COVER[at ? at.cover : 'fields'] || 'fields';
    if (kind === 'fields') kind = at && at.bank === 'west' ? 'fieldsW' : 'fieldsE';
    const pick = stream('watch:' + tr.id + ':' + Math.round(spot.u));
    const shaped = SAP && rec2 ? SAP.shapeSettings({ mode: 'skirmish' }, rec2, kind, pick, { biome: true, timeOfDay: true, lighting: true, weather: true, ground: true }) : {};
    const name = near ? (Math.hypot(near.x - cx, near.y - cy) < 2 ? 'at ' : Math.round(Math.hypot(near.x - cx, near.y - cy)) + ' km from ') + near.name : '';
    /* (Riding 7.36) you: beside the line at a point of the route, facing it, on the side away from the telegraph poles; or
       aboard a car of the train (carried from the last window) */
    let you      = null;
    if (opts.you) {
      const Y = opts.you;
      you = { name: Y.name || null, portraitKey: Y.portraitKey || null, carry: Y.carry || null, aboard: Y.aboard != null ? Y.aboard : null, face: 0 };
      if (Y.u != null) {
        const iy = Math.max(i0 + 1, Math.min(i1 - 1, Math.round(Y.u / STEP))), a = toW(iy - 1), b = toW(iy + 1), p0 = toW(iy);
        const dx = b[0] - a[0], dy = b[1] - a[1], L2 = Math.hypot(dx, dy) || 1, nx = -dy / L2, ny = dx / L2, off = Y.off != null ? Y.off : -9;
        you.x = p0[0] + nx * off; you.y = p0[1] + ny * off; you.face = Math.atan2(-ny * off, -nx * off);
      }
    }
    return {
      mode: 'sandbox', environment: 'generated', mapSize: size, squads: 1, drones: 0, armour: 'none', transport: 'none', fireSupport: 'none', obstacles: 'none',
      fires: 'off', aftermath: false, ...shaped, atlas: rec2 || undefined,
      /* the window's own side is the train's army, so that what rides it wears its army's paint (the Corridor's fuel is
         Zarechye's, under Meridian's guard: Meridian's) */
      factions: [tr.side, tr.side === 'coalition' ? 'federation' : 'coalition'],
      railWatch: { size, no: tr.no, side: tr.side, label: 'Train ' + tr.no + ', ' + tr.from + ' to ' + tr.to, where: name, t0: t, u0: i0 * STEP, mid: (ic - i0) * STEP,
        line, width: tracks === 2 ? 11 : 7.5, tracks, cars, run, kmAt: Math.round(spot.u / 100) / 10, you }
    };
  };

  /* ---- what the card says ----------------------------------------------------------------------------------------- */
  function card(W     , tr     , t        )      {
    const p = posAt(W, tr, t), R = tr.run, r = tr.route;
    const ev = R.events.filter((e     ) => e.t <= t);
    const next = r.stops.find((s     ) => s.u > (p ? p.u : 0) + 50 && (s.st.loop || s.st.kind !== 'village'));
    const eta = (u2        ) => { const a = R.rec; for (let k = 0; k < a.length; k += 3) if (a[k + 1] >= u2 - 1) return a[k]; return null; };
    const counts                         = {};
    for (const c of tr.cars) { const k = c.loco ? T.LOCOS[c.loco].name : T.WAGONS[c.wagon].name + (c.key && !tr.empty ? ' (' + LOADS[c.key].label + ')' : tr.empty ? ' (empty)' : ''); counts[k] = (counts[k] || 0) + 1; }
    return {
      no: tr.no, side: SIDES[tr.side], from: tr.from, to: tr.to, dest: tr.S.dest, why: tr.S.why, dep: when(tr.tDep), arr: R.arrived ? when(R.tEnd) : null,
      v: p ? p.v : 0, kmDone: p ? p.u / 1000 : 0, kmAll: r.len / 1000, mass: tr.body.mass, len: tr.body.len, power: tr.body.power,
      next: next ? { name: next.st.name, eta: eta(next.u) ? when(eta(next.u) ) : null } : null,
      grip: tr.grip, left: tr.left, limit: tr.limit, gmax: tr.gmax, consist: counts, loads: tr.loads, events: ev, z: p ? p.z : 0, grade: p ? p.grade : 0
    };
  }
  function papers(W     , ld     , t        )      {
    const tr = W.find(ld.train); if (!tr) return null;
    const lines = ld.before.map((e     ) => ({ when: when(e.t), what: e.what, where: e.where, ship: e.ship || null }));
    let first = true;
    const KEEP                         = { 'departed': 'departed', 'arrived': 'arrived', 'passed': 'through', 'held at the signal': 'held at the signal', 'given the road': 'given the road', 'stopped for a crew change': 'stood for a crew change' };
    for (const e of tr.run.events) if (e.t <= t && KEEP[e.what]) {
      lines.push({ when: when(e.t), what: KEEP[e.what] + (e.waited ? ' after ' + Math.round(e.waited / 60) + ' min' : ''), where: e.what === 'given the road' ? null : e.where, train: first ? tr.no : null });
      first = false;
    }
    /* (Sea lanes 7.37) a Corridor wagon's fuel after its train: the tank farm, the tanker, her voyage, the coast */
    if (W.sea && ld.sea) for (const l of W.sea.parcelLines(ld, t)) lines.push({ when: l.when, what: l.what, where: l.where, ship: l.ship });
    return { id: ld.id, label: ld.label, qty: ld.qty, unit: ld.unit, made: ld.made ? { by: ld.made.by, when: when(ld.made.t), warDay: ld.made.warDay } : null, lines, dest: ld.dest, why: ld.why, wagon: ld.wagon, train: tr.no };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
