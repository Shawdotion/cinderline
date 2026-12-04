/* GENERATED from src/armoury.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* armoury.ts (The muster 7.25) — the armoury and the ammunition point.

   A soldier in barracks has no weapon. It is in the armoury, on a rack, under his number. To go out he draws it at a
   hatch and signs for it, and then he draws his ammunition by scale at the ammunition point and charges his own
   magazines. When the base is one day attacked the same thing is true and matters: a man who is not on guard has to
   reach the armoury before he can fight.

   WHAT THE BATTLE ALREADY HAD, and what this file therefore does not make again.
   - A man's long gun is his role and his profile (u.weapon, u.weaponId: weapons.js, arsenal.js). What says he has
     no gun in his hands is u.noFirearm, with u.meleeArm for what he fights with instead (cold.js, life.js, the
     duel): the drawing, the kit list (kit.js S.kitOf) and the hands (hands.js) all read it.
   - His ammunition is magazines, not a number (ammunition.js): u.rounds is the one on the weapon, u.magazines the
     pouches, u.spareMagazines a bearer's extra, u.reserveRounds and u.ammoState read-outs that syncReserve works out.
     His basic load is S.ammunitionLoads[role].carried magazines of magazineSize(u) and one on the weapon
     (initAmmunition). His pistol is u.sidearm, a record of its own with its own pouch (combat-options.js
     sidearmIssue, pistols.js pistolPouch). His grenades are u.grenadeLoad by kind (grenades.js grenadeIssue, given
     at the battle's first step, not at setup), with u.grenades and u.smokeCharges counted from it; u.charges are the
     two demolition charges every infantryman is made with (modes.js newInfantry).
   - A garrison man asleep (life.js disarm, arm): his arms are taken off him into u.lifeArms, nine fields (rounds,
     reserveRounds, magazines, spareMagazines, grenades, sidearm, grenadeLoad, meleeArm, noFirearm), and he is left
     noFirearm with bare hands; arm(u) puts the nine back and clears the record. That record is "his rifle is in the
     arms room", with no arms room.
   - A place draws a man without his weapon when u.routine.unarmed is set (places-fx.js), which every want without
     `armed` sets: that is dress, not possession. The battle's own "no gun" is u.noFirearm, and the drawing reads
     that too (gl-world.js).
   - A man is walked about a place by what he wants (places.js placeWant, placeResolve, placeArrive): a want with an
     `at` point is walked to by the place's route-finder, and a duty that follows events rather than the clock sets
     a field on the man of the place and prods him (airbase.ts q.air, prod, there).
   - The carry kit (carry.ts) takes a man's weapon and ammunition with him from one battle to the next and leaves
     u.lifeArms behind on purpose: what is in the rack stays in the rack.
   - The ground (cantonment.ts, PL.lines.armoury and PL.lines.ammo): a brick armoury whose hatches are windows of the
     battle's own, racks in bays behind doors, an unloading bay; an ammunition point with a bay to a nature.

   WHAT THIS FILE ADDS TO THE BATTLE.
     P.armsStow(u, opts)    his long gun, his pistol and all his ammunition leave him for the armoury's record
     P.armsDraw(u)          the weapon back in his hands, empty: weapon and ammunition are separate issues
     P.ammoDraw(u, opts)    his first line, by scale (opts.load false: charged and not loaded)
     P.armsHandIn(u, opts)  the reverse of both, with what he has left counted back
     P.armsLoad(u)          a magazine onto the weapon, by the battle's own magazine change
     P.armsHeld(u)          'none' | 'weapon' | 'all': what of his is with him
     sim.armoury            the racks (a line a number), the log of every issue with its time, the counts
     sim.armouryBind()      at a base with PL.lines: the armoury and the ammunition point opened from the ground
     sim.armouryOpen(spec), sim.armouryStoreman(man, hatch), sim.armouryMan(men), sim.armouryCall(men, opts)
     sim.ammoPointOpen(spec), sim.ammoCall(men, opts)
     S.armouryModel         the figures, each named with its unit and why; the scale by role (so it can be shown)

   ONE RECORD WITH life.js. u.lifeArms is the man's side of it: what of his is in store. This file writes the same
   nine fields life.js writes, so each reads the other's: a man the armoury stowed is armed whole by life.js's arm(u)
   (its alarm), and a man life.js put to bed can be given his weapon at a hatch. The armoury adds marks of its own to
   the record (weapon and ammo, 'in' or 'out', and the three things life.js leaves on a sleeping man: his smoke, his
   charges, and a grenade load it saves but does not take). sim.armoury.racks is the store's side: a line a number,
   'in' exactly while the man's record holds his weapon. The two are kept in step once a second (reconcile): a man
   armed behind the armoury's back shows as out, and a man put to bed by life.js who has a line shows as in.
   Two things are done differently from life.js, and why:
   - u.sidearm is set false, not null. combat-options.js gives every living man with a null sidearm a new pistol on
     every step (`??=` takes null for "none yet"), so a sleeping man of life.js has an issued pistol again one step
     after he is disarmed (measured). false is the battle's own "has none" (civ-arms.js).
   - His kit record is made before the gun leaves him (kit.js kitInit). A man who is noFirearm is not a soldier to
     kit.js, and a kit record first made while his rifle is in the rack would have no knife, dressing or tourniquet
     for good.

   THE SCALE. A man's first line is what the battle's own loadout gives a man of his role at birth, read from the
   battle's own tables: S.ammunitionLoads and magazineSize for the long gun, sidearmIssue and pistolPouch for the
   pistol (the one he has, or the one his side issues when he has lost his), grenadeIssue (through initGrenades, so a
   campaign's short issue is short here) for the grenades. One figure cannot be read and is named instead: the two
   charges modes.js makes every infantryman with (S.armouryModel.born). The scale is never read from what a man
   happens to have left. It is kept on his line and, by role, in S.armouryModel.scale.

   THE BOOKS. sim.armoury.counts, by nature: issued (given at the point, a thing at a time), found (taken on charge:
   ammunition that came in on a man the point never issued it to), returned (handed back), expended (what a man was
   reckoned to have, less what he handed back). issued + found - returned - expended is at every moment what is out
   on men's signatures (a line's `held`, and a part-issued man's record).

   THE ISSUE IS WORK, NOT A CONSTANT. At a hatch a storeman takes the man's number; the weapon is fetched from that
   man's place on the racks, through the bay's door, by a fetcher if the hatch has been lent one and by the storeman
   himself if not; its serial is read against the register while the man shows it clear and signs. The walk is the
   place's own walking (a want with an `at` point), so the rate of a hatch comes out of legs and the distance to the
   racks; only what hands do at each end is a named figure (below), each multiplied by the hands of the man doing it
   (the battle's handlingFactor: training, stress, cold). A file is the men who are there, in the order they came; a
   section sent as a body goes into it together, in its own order, once it is there. The ammunition is the same: the
   section goes to each bay its voucher names (the ground's bays are by nature), its commander counts his boxes out,
   the section carries them to the ground it is told, and each man charges his own magazines, one after another, and
   has each only when it is charged. Nothing is loaded there: the order to load is the caller's (armsLoad).

   NOBODY IS WAITED FOR FOR EVER. A man called is served, refused, lost (dead) or absent: held (the player's hand, a
   vehicle, a stretcher) longer than S.armouryModel.absent, wanted elsewhere (another duty answers for him first)
   longer than S.armouryModel.late, stood still on his way for S.armouryModel.stuck (he is somewhere he cannot walk
   from, and the log says where), or let go by whoever called him. A call ends when every man of it is one of
   those, and says who. A section's draw is made by the first man at the bay when its commander is not; a section
   with nobody at the bay lets the one behind it past. A storeman is counted on only once he has come to his hatch;
   a hatch with men at it and nobody to serve them says so once (the log's 'unmanned', armouryReport) and its file
   stands: posting a man is the caller's.

   Hung on the engine as one system (armoury.issue, four times a second): no wrap of step. Nothing here draws a
   number. Not modelled, and said so: a finite stock at the ammunition point (what is issued is counted, not taken
   from a pile); the weight of a box on the walk of the man carrying it; a storeman at an ammunition bay (the
   commander counts against his own voucher); the ammunition handed back at the point as work (armsHandIn counts it
   back in one act at the hatch); a weapon cleaned or mended before the rack takes it; and the charging of a magazine
   as an act of the hands (it is a time on the man here: hands.js has no such act to call). */
(function (root     ) {
  'use strict';
  const SIM = root.CinderSim;
  if (!SIM) return;
  const S = SIM.Simulation, P = S.prototype;
  const prof = (id     )      => (S.weaponProfiles && S.weaponProfiles[id]) || {};

  /* ---- the figures ---------------------------------------------------------------------------------------------- */
  /* Every figure is EST. A time is seconds for a man whose hands are worth 1 (handlingFactor); the battle multiplies
     it by his own. */
  const ARM      = S.armouryModel = {
    on: true,
    /* AT THE HATCH */
    ask: 4,        // s: he gives his number and name, the storeman finds his line in the register
    rack: 3,       // s at the rack: the number found, the weapon (and the pistol on the peg under it) lifted clear
    sign: 12,      // s: the serial read off the weapon against the register's line (4), the man opens the action and
                   //    shows it clear (3), takes the pen and signs (5)
    signMore: 5,   // s more for a second weapon on the same line (his pistol: its serial read, shown clear)
    clear: 8,      // s at the unloading bay before a hand-in: magazine off, the action worked, shown clear to the next man
    pitch: .9,     // m between men in a file
    late: 20,      // s: how long a body is given to close up at a hatch or a bay before it is served with whoever is
                   //    there; and how long a man who is wanted elsewhere is looked for before he is listed absent
    absent: 900,   // s a man who is held or on his way is waited for before he is listed absent: the wire's diagonal
                   //    walked (1,070 m at 1.4 m/s is 12.7 min) and a margin. A caller may give a call its own.
    stuck: 60,     // s: a man on his way who has not moved a metre in this long is not coming (he is somewhere he cannot
                   //    walk from: a fault of the ground or of the place's routes, logged with where he stands)
    ahead: 1,      // numbers the man at the counter takes beyond those his fetchers are already out for (the next
                   //    man's, while the first's weapon is on its way)
    counter: .9,   // m along the counter from the man who books to where a fetcher sets a weapon down
    behind: 1.2,   // m back from the counter where a fetcher with nothing to fetch waits
    places: 2,     // men clearing at once at an unloading bay the ground gives as one point
    unload: 1.2,   // m between them
    holds: 34,     // weapons on a rack when the ground does not say
    /* AT THE AMMUNITION POINT */
    voucher: 15,   // s: the commander's voucher read through and signed at his first bay
    count: 3,      // s a box, counted out against it
    lift: 2,       // s a box, lifted off the stack into a man's hands
    carry: 25,     // kg a man carries from the bay (a box in each hand)
    spot: 1.5,     // m between men kneeling on the ground the section charges on
    ground: 12,    // m back from its bay (or, on the ground's own point, out from its wire) to the ground a section
                   //    charges on when nobody names one
    groundPitch: 14, // m between two sections' grounds (two ranks of five at 1.5 m are 6 m across)
    bayFile: 6,    // places in a row of those waiting at the unloading bay before the file turns beside itself
    bayBack: 1.6,  // m behind the bay's places where the first man waiting stands
    groundRow: 9,  // m between the two rows of charging grounds
    groundOff: 10, // m a charging ground is kept from a gate's track
    lorry: 1.25,   // m: half the width of the lorry that loads on the ammunition point's apron (the battle's is 2.45 m)
    gap: 2,        // places left empty in a bay's file between one section and the next
    /* Seconds to press one round into a magazine. Loose by hand: about a round a second for a man who has done it
       before, slower over the last third as the spring stiffens: 1.1. Through a charger (ten rounds on a clip, a
       guide on the magazine's lips, one push of the thumb): fit the guide, three clips, about 4 s a clip: 0.4. A
       pistol's magazine is short, double and stiff: 1.3. So a 30-round rifle magazine is 12 s by chargers and 33 s
       loose; a 20-round one loose is 22 s; a 17-round pistol magazine 22 s. */
    round: { charger: .4, loose: 1.1, pistol: 1.3 }                          ,
    /* How the rifle calibres come to the battalion (as recalled, no source to hand): 5.56 mm ball on chargers in
       bandoliers; 5.45 x 39 and 7.62 x 39 loose in paper packets in a sealed tin. Any calibre not named comes loose.
       Change an entry to see what chargers save. */
    pack: { '5.56×45 mm': 'charger', '5.45×39 mm': 'loose', '7.62×39 mm': 'loose' }                          ,
    belt: 8,       // s a belt or a belt box: it comes linked; out of its tin, the first round and the link looked at, stowed
    rocket: 25,    // s a rocket: out of its container, the round and its fuze looked at, strapped to the carrier
    grenade: 10,   // s a grenade: out of its tube, pin, clip and lever looked at, into the pouch
    charge: 15,    // s a demolition charge: out of the box, checked, into the pack
    /* A box, for counting at the bay: rounds (or things) in it, by how it is packed and, where a calibre's own tin is
       recalled, by `pack:calibre` (5.56 on chargers 840; 5.56 link four boxes of 200; 7.62 link 200; 5.45 loose 1,080;
       7.62 x 39 loose 660). */
    box: { charger: 840, loose: 400, pistol: 1000, belt: 200, rocket: 2, grenade: 30, charge: 20,
      'belt:5.56×45 mm': 800, 'loose:5.45×39 mm': 1080, 'loose:7.62×39 mm': 660 }                          ,
    /* kg a round, packed (cartridge, clip or link, its share of the box), for the carry */
    kg: { '5.56×45 mm': .016, '5.45×39 mm': .014, '7.62×39 mm': .021, '7.62×51 mm': .033, '7.62×54R': .033, '9×19 mm': .013, other: .025, rocket: 4.2, grenade: .5, charge: .7 }                          ,
    /* What the battle makes a man with and does not export: modes.js newInfantry writes `charges: 2` on every
       infantryman. If that changes this must follow (the probe makes a man and compares). */
    born: { charges: 2 },
    /* What each kind of bay at the ground's ammunition point issues. Demolition charges have no bay of their own on
       the ground and are explosives of the grenades' division: they are drawn with the grenades. */
    natures: { saa: ['saa'], grenades: ['grenades', 'charges'], rockets: ['rockets'], mortar: ['mortar'] }                            ,
    /* the scale by role, filled from the battle's own loadout as men are first stowed: role:weapon -> what a man of it
       draws, the seconds it takes hands worth 1 to charge it, and its weight */
    scale: {}                       ,
  };

  /* ---- small things ---------------------------------------------------------------------------------------------- */
  const there = (q     , key        )          => q.state === 'there' && q.wantKey === key;
  const prod = (q     )       => { q.nextThink = 0; };
  const hands = (sim     , u     )         => (sim.handlingFactor ? sim.handlingFactor(u) : 1) || 1;
  const sum = (a     )         => (Array.isArray(a) ? a.reduce((n        , m     ) => n + (m.rounds || 0), 0) : 0);
  const nameOf = (sim     , u     )         => { const p = sim.ensurePerson ? sim.ensurePerson(u) : u.person; return (p && p.name) || String(u.squad || u.id); };
  const keyed = (q     , prefix        )          => String(q.wantKey || '').startsWith(prefix);

  function armoury(sim     )      {
    return sim.armoury || (sim.armoury = {
      v: 2,
      racks: [],            /* a line a number: {n, uid, name, role, weapon, side, rack, slot, want, state 'in'|'out', by, t, scale, kept, held} */
      of: {},               /* unit id -> index in racks */
      log: [],              /* every issue, hand-in, refusal and absence, with its time */
      counts: { lines: 0, in: 0, out: 0, issues: 0, handIns: 0, ammoIssues: 0, refused: 0, overflow: 0, absent: 0, lost: 0, issued: {}, found: {}, returned: {}, expended: {} },
      open: null,           /* the armoury's ground: hatches, racks, door, bay (armouryOpen) */
      point: null,          /* the ammunition point's ground: bays (ammoPointOpen) */
      bound: null,          /* the PL.lines both were opened from (armouryBind) */
      calls: [], sections: [], seq: 0, swept: false, lookAt: 0,
    });
  }

  /* A man of the place from whatever the caller has: the man of the place himself, his unit, or his unit's id. */
  function personOf(sim     , m     )      {
    const PL = sim.place; if (!PL || m == null) return null;
    if (typeof m === 'object' && m.pid !== undefined && m.unit !== undefined) return m;
    const id = typeof m === 'object' ? m.id : m;
    let ix = PL._armIx;
    if (!ix || ix.n !== PL.people.length) { ix = PL._armIx = { n: PL.people.length, of: new Map() }; for (const q of PL.people) ix.of.set(q.unit, q); }
    return ix.of.get(id) || null;
  }
  const unitOf = (sim     , q     )      => (q ? sim.unitById(q.unit) : null);
  /* Can he come now. */
  function able(sim     , q     )          {
    const u = unitOf(sim, q);
    return !!u && u.alive && !u.dead && !u.incapacitated && !u.editorRemoved && !u.possessed && !u.mounted && q.state !== 'aboard' && q.state !== 'carry';
  }
  /* Will he never come. Only the dead: a man asleep in his cot is off the field (alive false) and is only held. */
  const gone = (sim     , q     )          => { const u = unitOf(sim, q); return !u || !!u.dead; };
  /* Has he stood still on his way: not where he is going, and not a metre from where he was a while ago. (A is his
     duty's record, which keeps where he was.) */
  function stuck(sim     , q     , A     )          {
    const u = unitOf(sim, q), now = sim.time;
    if (!u || q.state === 'there' || A.pt == null || Math.hypot(u.x - A.px, u.y - A.py) > 1) { if (u) { A.px = u.x; A.py = u.y; } A.pt = now; return false; }
    return now - A.pt > ARM.stuck;
  }
  const whereOf = (sim     , q     )         => { const u = unitOf(sim, q); return u ? Math.round(u.x) + ', ' + Math.round(u.y) : '?'; };
  const leads = (sim     , u     )          => { const n = sim.commandNet && sim.commandNet.squads && sim.commandNet.squads[u.squad]; return !!n && n.leader === u.id; };
  /* The men as sections, each behind its commander: the caller's own lists (the first man of each is its commander),
     or by the battle's squads with the command net's leader first. */
  function sectionsOf(sim     , men       )          {
    if (men.length && Array.isArray(men[0])) return men.map((g       ) => g.map((m     ) => personOf(sim, m)).filter(Boolean)).filter((g       ) => g.length);
    const groups = new Map               ();
    for (const m of men) {
      const q = personOf(sim, m), u = unitOf(sim, q); if (!u) continue;
      const k = String(u.squad); let g = groups.get(k); if (!g) groups.set(k, (g = []));
      if (leads(sim, u)) g.unshift(q); else g.push(q);
    }
    return [...groups.values()];
  }
  /* A file: the first man at the point itself, the rest behind him from the file's own first place, a pace apart.
     Where the ground gives the file a length (n places) it turns back on itself beside its first row, a pace off,
     as a long file does under a verandah. */
  function fileOf(at     , queue     )      {
    if (queue && queue.x != null) return { x: queue.x, y: queue.y, dx: queue.dx || 0, dy: queue.dy || 0, n: queue.n || 0 };
    const f = at.face || 0, c = Math.cos(f), s = Math.sin(f);
    return { x: at.x - c * ARM.pitch, y: at.y - s * ARM.pitch, dx: -c * ARM.pitch, dy: -s * ARM.pitch, n: (queue && queue.n) || 0 };
  }
  function filePoint(at     , F     , k        )      {
    if (k <= 0) return { x: at.x, y: at.y };
    let i = k - 1, row = 0;
    if (F.n > 0) { row = Math.floor(i / F.n); i %= F.n; if (row % 2) i = F.n - 1 - i; }
    return { x: F.x + F.dx * i - F.dy * row, y: F.y + F.dy * i + F.dx * row };
  }

  /* ---- the scale: what the battle's own loadout gives a man of his role ------------------------------------------- */

  /* What his long gun is fed with. (The tube is kit.js's own rule for a launcher.) */
  function feedOf(weapon     , id     )         {
    const w = prof(id);
    return weapon === 'AT' || (w.magazine === 1 && w.reload >= 4) ? 'rocket' : weapon === 'MG' || w.magazine >= 50 ? 'belt' : 'mag';
  }
  function scaleOf(sim     , u     )      {
    const loads = S.ammunitionLoads || {}, load = loads[u.weapon] || loads.RIFLE || { carried: 0 };
    const w = prof(u.weaponId), sc      = {
      role: u.weapon, weaponId: u.weaponId || null, cal: w.caliber || '', feed: feedOf(u.weapon, u.weaponId),
      size: sim.magazineSize ? sim.magazineSize(u) : w.magazine || 30, mags: load.carried || 0, spare: load.spare || 0, gun: 1,
      /* (the charges he was made with, not the charges he has left: a man who was never made with any has none) */
      side: null, grenades: null, charges: u.charges == null ? 0 : ARM.born.charges,
    };
    /* his pistol: the one he has; or, when he has none (lost, or not his any more), the one his side issues */
    let s = u.sidearm;
    if (!(s && typeof s === 'object' && s.weaponId) && !u.civilian && sim.sidearmIssue) s = sim.sidearmIssue(u);
    if (s && typeof s === 'object' && s.weaponId) {
      const pw = prof(s.weaponId), pouch = Array.isArray(s.magazines) && pw.pistol && sim.pistolPouch ? sim.pistolPouch(pw).map((m     ) => ({ ...m })) : null;
      sc.side = { weaponId: s.weaponId, cal: pw.caliber || '', size: pw.magazine || s.rounds || 0, gun: pw.magazine || s.rounds || 0, pouch, reserve: pouch ? sum(pouch) : pw.reserve || 0 };
    }
    return sc;
  }
  /* His grenades by the battle's own issue (grenades.js initGrenades, which reads the role, the ground and a
     campaign's short issue): asked of the man himself and put back as he was. Right only once the battle has issued
     (its first step): before that the ground is not built and the answer could be another. */
  function grenadeScale(sim     , u     )      {
    if (!sim.initGrenades) return {};
    const keep = [u.grenadeLoad, u.grenades, u.smokeCharges];
    u.grenadeLoad = null; u.grenades = undefined;
    sim.initGrenades(u);
    const load = u.grenadeLoad ? { ...u.grenadeLoad } : {};
    u.grenadeLoad = keep[0]; u.grenades = keep[1]; u.smokeCharges = keep[2];
    return load;
  }
  const natureLong = (sc     )         => (sc.cal || sc.weaponId || 'rounds') + (sc.feed === 'belt' ? ' link' : '');
  const packLong = (sc     )         => (sc.feed === 'mag' ? ARM.pack[sc.cal] || 'loose' : sc.feed);
  /* Everything of his scale as the things he charges, in the order he works through them: what, where it goes on
     him, and the seconds it takes hands worth 1. The last magazine of the long gun is the one for the weapon: fitted
     there (the battle's own time for it, the profile's reload) when he is to load, and into the pouch when not. */
  function itemsOf(sc     , load          )        {
    const out        = [], nat = natureLong(sc), pack = packLong(sc), cal = sc.cal || '';
    const per = sc.feed === 'mag' ? ARM.round[pack] * sc.size : sc.feed === 'belt' ? ARM.belt : ARM.rocket;
    const long = (to        , s        )       => { out.push({ what: sc.feed, nature: nat, pack, cal, to, rounds: sc.size, size: sc.size, s }); };
    for (let i = 0; i < sc.mags; i++) long('pouch', per);
    for (let i = 0; i < sc.spare; i++) long('spare', per);
    if (sc.gun) { if (load === false) long('pouch', per); else long('gun', per + (prof(sc.weaponId).reload || 0)); }
    const sd = sc.side;
    if (sd) {
      const side = (to        , n        , s        , m      )       => { out.push({ what: 'pmag', nature: sd.cal || sd.weaponId, pack: 'pistol', cal: sd.cal || '', to, rounds: n, size: sd.size, s, m }); };
      if (sd.pouch) for (const m of sd.pouch) side('side', m.rounds, ARM.round.pistol * m.rounds, m);
      else if (sd.reserve) side('sideReserve', sd.reserve, ARM.round.pistol * sd.reserve);
      if (sd.gun) side('sideGun', sd.gun, ARM.round.pistol * sd.gun + (prof(sd.weaponId).reload || 0));
    }
    const g = sc.grenades || {};
    for (const k in g) for (let i = 0; i < g[k]; i++) out.push({ what: 'grenade', nature: 'grenade ' + k, pack: 'grenade', cal: '', to: 'grenade', kind: k, rounds: 1, s: ARM.grenade });
    for (let i = 0; i < (sc.charges || 0); i++) out.push({ what: 'charge', nature: 'charge', pack: 'charge', cal: '', to: 'charge', rounds: 1, s: ARM.charge });
    return out;
  }
  /* The things of his scale a man is given now: a man without his pistol (lost: his line still shows it) is given
     no rounds for it. */
  const givenTo = (u     , sc     , load          )        => { const has = !!u.sidearm && typeof u.sidearm === 'object'; return itemsOf(sc, load).filter((it     ) => has || it.pack !== 'pistol'); };
  const kgOf = (it     )         => (it.pack === 'rocket' || it.pack === 'grenade' || it.pack === 'charge' ? ARM.kg[it.pack] : ARM.kg[String(it.nature).replace(' link', '')] || ARM.kg.other) * it.rounds;
  const boxOf = (pack        , cal        )         => ARM.box[pack + ':' + cal] || ARM.box[pack] || 1;
  /* Which kind of bay a thing is drawn at. */
  const classOf = (pack        )         => (pack === 'grenade' ? 'grenades' : pack === 'charge' ? 'charges' : pack === 'rocket' ? 'rockets' : 'saa');
  /* A scale counted by nature (the calibre, a belt apart from loose rounds of the same calibre; grenades by kind). */
  function scaleCount(sc     )                         {
    const c                         = {};
    for (const it of itemsOf(sc)) c[it.nature] = (c[it.nature] || 0) + it.rounds;
    return c;
  }
  /* What a man has on him now, counted the same way. */
  function countOf(u     , sc     )                         {
    const c                         = {}, add = (k        , n        )       => { if (n) c[k] = (c[k] || 0) + n; };
    add(natureLong(sc), (u.rounds || 0) + sum(u.magazines) + sum(u.spareMagazines));
    const s = u.sidearm;
    if (s && typeof s === 'object') add(prof(s.weaponId).caliber || s.weaponId, (s.rounds || 0) + (Array.isArray(s.magazines) ? sum(s.magazines) + sum(s.spareMagazines) : s.reserveRounds || 0));
    const g = u.grenadeLoad; if (g) for (const k in g) add('grenade ' + k, g[k] || 0);
    add('charge', u.charges || 0);
    return c;
  }
  const tally = (into                        , c                        )       => { for (const k in c) if (c[k]) into[k] = (into[k] || 0) + c[k]; };
  const some = (c     )          => !!c && Object.keys(c).some((k        ) => c[k]);
  /* issued less returned, nature by nature (less than nought: he handed in more than he was reckoned to have) */
  function less(issued                        , returned                        )                         {
    const e                         = {};
    for (const k of new Set([...Object.keys(issued), ...Object.keys(returned)])) e[k] = (issued[k] || 0) - (returned[k] || 0);
    return e;
  }
  /* The role's line of the model's table, once the whole of the scale is known. */
  function showScale(sc     )       {
    const key = sc.role + ':' + sc.weaponId; if (ARM.scale[key] || !sc.grenades) return;
    const items = itemsOf(sc);
    ARM.scale[key] = {
      role: sc.role, weaponId: sc.weaponId, weapon: prof(sc.weaponId).name || sc.weaponId, feed: sc.feed, pack: packLong(sc), calibre: sc.cal,
      magazines: sc.mags + sc.spare + sc.gun, size: sc.size, rounds: (sc.mags + sc.spare + sc.gun) * sc.size,
      sidearm: sc.side ? { weaponId: sc.side.weaponId, calibre: sc.side.cal, magazines: (sc.side.pouch ? sc.side.pouch.length : 0) + 1, rounds: sc.side.gun + sc.side.reserve } : null,
      grenades: { ...sc.grenades }, charges: sc.charges, natures: scaleCount(sc),
      seconds: +items.reduce((n        , it     ) => n + it.s, 0).toFixed(1), kg: +items.reduce((n        , it     ) => n + kgOf(it), 0).toFixed(2),
    };
  }

  /* ---- the racks: a line a number ----------------------------------------------------------------------------------- */

  function lineOf(sim     , u     , make          , opts      )      {
    const AR = armoury(sim); let i = AR.of[u.id];
    if (i == null) {
      if (!make) return null;
      i = AR.of[u.id] = AR.racks.length;
      AR.racks.push({ n: opts && opts.n != null ? opts.n : i + 1, uid: u.id, name: nameOf(sim, u), role: u.weapon, weapon: u.weaponId || null, side: null,
        rack: null, slot: -1, want: opts && opts.rack != null ? String(opts.rack) : null, state: 'out', by: u.id, t: sim.time, scale: null, kept: null, held: null });
      AR.counts.lines++; AR.counts.out++;
      if (AR.open) place(AR, AR.racks[i]);
    } else if (opts && opts.rack != null && AR.racks[i].want !== String(opts.rack)) { unplace(AR, AR.racks[i]); AR.racks[i].want = String(opts.rack); if (AR.open) place(AR, AR.racks[i]); }
    return AR.racks[i];
  }
  /* A line's place on the racks of the ground: the rack it asks for (its key, or the racks whose keys begin with it,
     a company's letter), else the first with room; on that rack the first place that is free. With no room anywhere
     it hangs on the last rack and is counted. */
  function place(AR     , L     )       {
    const R = AR.open && AR.open.racks; if (!R || !R.length) return;
    if (L.rack != null && L.slot >= 0) return;
    const room = (r     )          => r.used < r.holds;
    const r = (L.want != null && (R.find((q     ) => q.key === L.want && room(q)) || R.find((q     ) => q.key.startsWith(L.want) && room(q)))) || R.find(room);
    if (!r) { if (L.rack == null) AR.counts.overflow++; L.rack = R[R.length - 1].key; L.slot = -1; return; }
    let i = r.slots.indexOf(null); if (i < 0) i = r.slots.length;
    r.slots[i] = L.uid; r.used++; L.rack = r.key; L.slot = i;
  }
  function unplace(AR     , L     )       {
    const r = AR.open && L.rack != null ? AR.open.racks.find((q     ) => q.key === L.rack) : null;
    if (r && L.slot >= 0 && r.slots[L.slot] === L.uid) { r.slots[L.slot] = null; r.used--; }
    L.rack = null; L.slot = -1;
  }
  /* Where a storeman stands for a line's weapon (null on ground that has no racks: it is then handed over the
     counter where he stands). */
  function rackPoint(AR     , L     )      {
    const r = AR.open.racks.find((q     ) => q.key === L.rack) || AR.open.racks[0];
    return r ? { x: r.x + r.dx * Math.max(0, L.slot), y: r.y + r.dy * Math.max(0, L.slot), face: r.face } : null;
  }
  const setState = (AR     , L     , state        , by     , t        )       => {
    if (L.state !== state) { AR.counts[L.state]--; AR.counts[state]++; }
    L.state = state; L.by = by; L.t = t;
  };

  /* ---- the four acts on the battle's own records ----------------------------------------------------------------- */

  /* His long gun in his hands before anything is counted or taken (a man with his pistol out has the long gun parked
     in primaryWeapon, combat-options.js): the battle's own change of weapon, without the time of it. */
  function toLong(sim     , u     )       {
    if (u.activeSlot !== 'secondary' || !u.primaryWeapon || !sim.switchWeapon) return;
    const was = sim._handsInstant; sim._handsInstant = true;
    try { sim.switchWeapon(u, 'primary'); } finally { sim._handsInstant = was; }
  }
  /* Exactly as life.js leaves a sleeping man, and then the three things it leaves on him. */
  function strip(sim     , u     )       {
    u.rounds = 0; u.reserveRounds = 0; u.magazines = []; u.spareMagazines = []; u.grenades = 0; u.noFirearm = true; u.meleeArm = 'hands';
    u.sidearm = false;
    /* (before the battle has issued its grenades there is nothing to take, and it will issue over whatever is here:
       the sweep takes them then) */
    if (sim._issued !== false && u.grenadeLoad) u.grenadeLoad = {};
    u.smokeCharges = 0; u.charges = 0;
  }
  /* A record life.js made (no mark of the armoury's): made the armoury's, and the three things taken. */
  function adopt(sim     , u     , L     )      {
    const A = u.lifeArms;
    if (!A || A.weapon) return A;
    A.weapon = 'in'; A.ammo = 'in'; A.n = L.n; A.at = sim.time; A.charges = u.charges || 0; A.smokeCharges = u.smokeCharges || 0;
    L.kept = { charges: A.charges, smokeCharges: A.smokeCharges };
    u.sidearm = false; if (u.grenadeLoad && u.grenadeLoad === A.grenadeLoad) u.grenadeLoad = {};
    u.smokeCharges = 0; u.charges = 0;
    return A;
  }
  /* The scale of a man whose arms are already in his record (life.js's): read as if they were on him. (His charges
     are in the record once the armoury has made it its own; until then life.js has left them on him.) */
  const scaleIn = (sim     , u     , A     )      => scaleOf(sim, { ...u, sidearm: A.sidearm, charges: A.charges != null ? A.charges : u.charges });
  /* Ammunition taken in off a man: what he holds against what the register reckons he had. The difference is
     expended; an `issued` the point never gave him (onCharge) is taken on charge in the same act, so the books
     close. */
  function takeIn(sim     , AR     , u     , L     , issued                        , onCharge         , kind        )      {
    const returned = countOf(u, L.scale), expended = less(issued, returned);
    if (onCharge) tally(AR.counts.found, issued);
    tally(AR.counts.returned, returned); tally(AR.counts.expended, expended);
    L.held = null;
    return { t: +sim.time.toFixed(2), kind, n: L.n, uid: u.id, name: L.name, weapon: L.weapon, issued, returned, expended, onCharge };
  }

  P.armsStow = function (           u     , opts      )      {
    if (!u || u.vehicle || u.zombie) return null;
    const AR = armoury(this);
    toLong(this, u);
    const L = lineOf(this, u, true, opts);
    if (this.kitInit) this.kitInit(u);
    let A = u.lifeArms;
    if (!L.scale) L.scale = A ? scaleIn(this, u, A) : scaleOf(this, u);
    if (!L.scale.grenades && this._issued !== false && !A) L.scale.grenades = grenadeScale(this, u);
    L.side = L.scale.side ? L.scale.side.weaponId : null;
    showScale(L.scale);
    if (!A) {
      /* All of his is with him. If the point issued it (it is on his signature) it is counted back as a hand-in is;
         arms he was born with go into his record uncounted, as life.js takes them. */
      if (L.held) { const rec = takeIn(this, AR, u, L, { ...L.held }, false, 'stow'); AR.log.push(rec); }
      A = u.lifeArms = { rounds: u.rounds, reserveRounds: u.reserveRounds, magazines: u.magazines, spareMagazines: u.spareMagazines, grenades: u.grenades, sidearm: u.sidearm,
        grenadeLoad: u.grenadeLoad, meleeArm: u.meleeArm, noFirearm: u.noFirearm,
        /* the armoury's own marks */ charges: u.charges || 0, smokeCharges: u.smokeCharges || 0, n: L.n, weapon: 'in', ammo: 'in', at: this.time, issued: null };
      L.kept = { charges: A.charges, smokeCharges: A.smokeCharges };
      strip(this, u);
    } else if (!A.weapon) adopt(this, u, L);
    else if (A.weapon === 'out') {
      /* His weapon was out and his first line not drawn, or drawn part way: the weapon goes back, and so does
         whatever he has (the part he was given, and anything he came by: neither is the scale still in store). */
      const issued = A.issued || {}, rec = takeIn(this, AR, u, L, { ...issued }, false, 'stow');
      if (some(rec.returned) || some(rec.issued)) AR.log.push(rec);
      strip(this, u); A.weapon = 'in'; A.ammo = 'in'; A.issued = null;
    }
    setState(AR, L, 'in', null, this.time);
    return L;
  };

  /* His pistol as it goes back to him: the weapon, with nothing in it. */
  const emptyPistol = (s     )      => { const p      = { ...s, rounds: 0, reserveRounds: 0 }; if (Array.isArray(s.magazines)) p.magazines = []; if (Array.isArray(s.spareMagazines)) p.spareMagazines = []; return p; };

  P.armsDraw = function (           u     )          {
    if (!u || !u.lifeArms) return false;
    const AR = armoury(this), L = lineOf(this, u, true), A = adopt(this, u, L);
    if (A.weapon === 'out') return false;
    if (!L.scale) { L.scale = scaleIn(this, u, A); L.side = L.scale.side ? L.scale.side.weaponId : null; }
    /* (as it was before the stow, to the letter: life.js's arm writes false where nothing had been written) */
    u.noFirearm = A.noFirearm; u.meleeArm = A.meleeArm;
    u.sidearm = A.sidearm && typeof A.sidearm === 'object' ? emptyPistol(A.sidearm) : A.sidearm;
    A.weapon = 'out';
    setState(AR, L, 'out', u.id, this.time);
    AR.counts.issues++;
    return true;
  };

  /* What of a list of things a man part way through his first line still has to be given: those he holds are left
     out, place by place. */
  function owed(u     , items       , load         )        {
    const s = u.sidearm, mine = !!s && typeof s === 'object', g = u.grenadeLoad || {};
    const have                         = {
      pouch: (u.magazines || []).length + (load ? 0 : (u.rounds || 0) > 0 ? 1 : 0), spare: (u.spareMagazines || []).length, gun: (u.rounds || 0) > 0 ? 1 : 0,
      side: mine && Array.isArray(s.magazines) ? s.magazines.length : 0, sideReserve: mine && !Array.isArray(s.magazines) && (s.reserveRounds || 0) > 0 ? 1 : 0,
      sideGun: mine && (s.rounds || 0) > 0 ? 1 : 0, charge: u.charges || 0,
    };
    return items.filter((it     ) => {
      const k = it.to === 'grenade' ? 'grenade:' + it.kind : it.to;
      if (it.to === 'grenade' && have[k] == null) have[k] = g[it.kind] || 0;
      if (have[k] > 0) { have[k]--; return false; }
      return true;
    });
  }
  /* The issue of his first line, a thing at a time (the walked issue gives each as it is charged; ammoDraw gives them
     all at once). A man part way through goes on from what he holds. */
  function ammoBegin(sim     , u     , L     , load         )        {
    const AR = armoury(sim), sc = L.scale, A = u.lifeArms;
    if (!sc.grenades) { sc.grenades = grenadeScale(sim, u); showScale(sc); }
    const items = givenTo(u, sc, load);
    if (A.ammo === 'part') return owed(u, items, load);
    /* (anything he came by while his own was in store, a mate's magazines, goes to stock: taken on charge and
       returned in the one act) */
    const had = countOf(u, sc);
    if (some(had)) { tally(AR.counts.found, had); tally(AR.counts.returned, had); AR.log.push({ t: +sim.time.toFixed(2), kind: 'found', n: L.n, uid: u.id, name: L.name, returned: had }); }
    u.magazines = []; u.spareMagazines = []; u.rounds = 0;
    const g      = {}; for (const k in sc.grenades) g[k] = 0;
    u.grenadeLoad = g; u.grenades = 0; u.smokeCharges = 0; u.charges = 0;
    const s = u.sidearm; if (s && typeof s === 'object') { s.rounds = 0; s.reserveRounds = 0; if (Array.isArray(s.magazines)) s.magazines = []; }
    A.ammo = 'part'; A.issued = {};
    return items;
  }
  function ammoGive(sim     , u     , it     )       {
    const s = u.sidearm, mine = s && typeof s === 'object', A = u.lifeArms, one                         = { [it.nature]: it.rounds };
    switch (it.to) {
      case 'pouch': u.magazines.push({ rounds: it.rounds, size: it.size }); break;
      case 'spare': u.spareMagazines.push({ rounds: it.rounds, size: it.size }); break;
      case 'gun': u.rounds = it.rounds; break;
      case 'side': if (mine) { (s.magazines || (s.magazines = [])).push({ ...it.m }); s.reserveRounds = (s.reserveRounds || 0) + it.rounds; } break;
      case 'sideReserve': if (mine) s.reserveRounds = (s.reserveRounds || 0) + it.rounds; break;
      case 'sideGun': if (mine) s.rounds = it.rounds; break;
      case 'grenade': u.grenadeLoad[it.kind] = (u.grenadeLoad[it.kind] || 0) + 1; u.grenades = (u.grenadeLoad.FRAG || 0) + (u.grenadeLoad.HE || 0); u.smokeCharges = u.grenadeLoad.SMOKE || 0; break;
      case 'charge': u.charges = (u.charges || 0) + 1; break;
    }
    /* (on the books as it leaves the point, and on his record until the whole of it is his) */
    tally(armoury(sim).counts.issued, one);
    if (A) tally(A.issued || (A.issued = {}), one);
    if (sim.syncReserve) sim.syncReserve(u);
  }
  function ammoEnd(sim     , u     , L     , t        )      {
    const AR = armoury(sim), issued = (u.lifeArms && u.lifeArms.issued) || {};
    L.held = { ...issued };
    u.lifeArms = null; u.ammoReported = null;
    AR.counts.ammoIssues++;
    const rec = { t, kind: 'ammo', n: L.n, uid: u.id, name: L.name, role: L.role, issued: L.held };
    AR.log.push(rec);
    return rec;
  }
  /* A man may draw ammunition who has his weapon and whose first line is still in store, or part of it. */
  const ammoDue = (u     )          => !!(u && u.lifeArms && u.lifeArms.weapon === 'out' && (u.lifeArms.ammo === 'in' || u.lifeArms.ammo === 'part'));

  /* opts.load false: the long gun's last magazine goes to the pouch (armsLoad puts it on the weapon when ordered).
     opts.items n: only the next n things of it (he is left part-issued and a later call gives the rest). */
  P.ammoDraw = function (           u     , opts      )          {
    if (!ammoDue(u)) return false;
    const L = lineOf(this, u, true);
    if (!L.scale) { L.scale = scaleIn(this, u, u.lifeArms); L.side = L.scale.side ? L.scale.side.weaponId : null; }
    const items = ammoBegin(this, u, L, !(opts && opts.load === false));
    const n = opts && opts.items != null ? Math.max(0, Math.min(opts.items | 0, items.length)) : items.length;
    for (let i = 0; i < n; i++) ammoGive(this, u, items[i]);
    if (n >= items.length) ammoEnd(this, u, L, this.time);
    return true;
  };

  /* The reverse: weapon and ammunition back into the armoury's record, what he has left counted against what he was
     reckoned to have: what the point issued him (his line's `held`, or as far as his issue had got); or, for a man
     the register never issued (born with his arms, or armed behind its back), his scale, taken on charge now.
     Expended = that less what he hands back; anything beyond it shows as less than nought. */
  P.armsHandIn = function (           u     , opts      )      {
    if (!u || u.vehicle || u.zombie) return null;
    const AR = armoury(this);
    toLong(this, u);
    const A0 = u.lifeArms;
    if (A0 && A0.weapon !== 'out') return null;                 /* nothing of his is out */
    const L = lineOf(this, u, true, opts);
    if (!L.scale) { L.scale = scaleOf(this, u); L.scale.grenades = this._issued !== false ? grenadeScale(this, u) : null; L.side = L.scale.side ? L.scale.side.weaponId : null; showScale(L.scale); }
    const onCharge = !A0 && !L.held;
    const rec = takeIn(this, AR, u, L, A0 ? { ...(A0.issued || {}) } : L.held ? { ...L.held } : scaleCount(L.scale), onCharge, 'handin');
    if (A0) { strip(this, u); A0.weapon = 'in'; A0.ammo = 'in'; A0.issued = null; setState(AR, L, 'in', null, this.time); } else this.armsStow(u, opts);
    /* (the state it came in: nothing here cleans or mends a weapon, its fouling and a break stay with it on the
       man's own record, and the register at least says so) */
    rec.fouling = +(u.fouling || 0).toFixed(2); rec.broken = !!u.primaryBroken;
    L.fault = rec.broken ? 'broken' : rec.fouling > 0 ? 'fouled' : null;
    AR.counts.handIns++;
    AR.log.push(rec);
    return rec;
  };

  /* A magazine onto the weapon: the battle's own magazine change (ammunition.js reloadWeapon, an act of his hands
     with its own time where hands.js is on). The walked issue charges and does not load: this is the order to. */
  P.armsLoad = function (           u     )          {
    if (!u || u.noFirearm || (u.rounds || 0) > 0 || !sum(u.magazines) || !this.reloadWeapon) return false;
    this.reloadWeapon(u);
    return true;
  };
  /* What of his is with him. A man with no record is read himself: the carry kit leaves the record behind, and a
     man put down at a far end with no firearm has none. (A weapon with nothing for it cannot be told from a rifleman
     who is out: whoever carries men away checks before they go.) */
  P.armsHeld = function (           u     )         {
    const A = u && u.lifeArms;
    return !A ? (u && u.noFirearm ? 'none' : 'all') : A.weapon === 'out' ? 'weapon' : 'none';
  };
  /* Every man whose arms life.js holds is given a line (a garrison that is to draw at an armoury). */
  P.armouryAdopt = function (         )         {
    let n = 0;
    for (const u of this.units) {
      if (!u.lifeArms || u.lifeArms.weapon || u.vehicle) continue;
      const L = lineOf(this, u, true), A = adopt(this, u, L);
      if (!L.scale) { L.scale = scaleIn(this, u, A); L.side = L.scale.side ? L.scale.side.weaponId : null; }
      setState(armoury(this), L, 'in', null, this.time); n++;
    }
    return n;
  };

  /* Once a second: the racks kept in step with the men's own records, and, the first time the battle has issued its
     grenades, those of the men already stowed taken in (the battle issues at its first step to every man, in the
     rack or not: what it gave him then is his scale of them). */
  function reconcile(sim     , AR     )       {
    const sweep = !AR.swept && sim._issued !== false && sim.time > 0;
    for (const L of AR.racks) {
      const u = sim.unitById(L.uid); if (!u) continue;
      const A = u.lifeArms;
      if (L.state === 'in' && (!A || A.weapon === 'out')) {
        /* given back behind the armoury's back (life.js arm, an alarm): out, and what life.js does not put back */
        if (!A && L.kept) { u.charges = L.kept.charges; u.smokeCharges = u.grenadeLoad ? u.grenadeLoad.SMOKE || 0 : L.kept.smokeCharges; }
        setState(AR, L, 'out', u.id, sim.time);
        /* (what he was given back is on his signature from now, taken on charge: his hand-in is counted against it) */
        if (!A && L.scale) { L.held = countOf(u, L.scale); tally(AR.counts.found, L.held); }
        AR.log.push({ t: +sim.time.toFixed(2), kind: 'taken', n: L.n, uid: u.id, name: L.name, why: 'armed whole by the battle (life.js)' });
      } else if (L.state === 'out' && L.by === u.id && A && !A.weapon) { adopt(sim, u, L); setState(AR, L, 'in', null, sim.time); }
      if (sweep && A && A.ammo === 'in') {
        const g = u.grenadeLoad;
        if (g && Object.keys(g).some((k        ) => g[k] > 0)) {
          A.grenadeLoad = g; A.grenades = u.grenades; A.smokeCharges = u.smokeCharges || 0; if (L.kept) L.kept.smokeCharges = A.smokeCharges;
          u.grenadeLoad = {}; u.grenades = 0; u.smokeCharges = 0;
          if (L.scale && !L.scale.grenades) L.scale.grenades = { ...g };
        }
        if (L.scale && !L.scale.grenades) L.scale.grenades = grenadeScale(sim, u);
        if (L.scale) showScale(L.scale);
      }
    }
    if (sweep) AR.swept = true;
  }

  /* ---- the armoury's ground --------------------------------------------------------------------------------------- */

  const newHatch = (id        )      => ({ id, out: null, in: null, queue: null, hand: null, back: null,
    store: null,            /* the man at the counter: he books; any other storeman posted to this hatch fetches */
    file: [],               /* the men who are here, in the order they came */
    groups: [],             /* bodies not yet in the file: {id, call, men, first, formed} (a formed body's men are stragglers) */
    jobs: [],               /* weapons on their way: {q, mode, line, state, by, asked, fetchAt, walked, fetch, rec} */
    state: 'idle', cur: null, since: 0, asked: 0, served: 0, first: null, last: null, unmanned: false, dry: 0 });

  /* spec: { hatches: [{ id, out: {x, y, face}, in: {x, y}, queue?: {x, y, dx, dy, n?} }],
             racks:   [{ key, x, y, dx?, dy?, holds?, face? }],     x, y where a storeman stands for the first weapon on it,
                                                                    dx, dy the step to the next
             door: {x, y},
             bay: {x, y, face?} or {spots: [{x, y, face}], queue?: {x, y, dx, dy, n?}} }    the unloading bay
     Plain coordinates in the map's metres. Called again (new ground), a hatch that keeps its id keeps its file, its
     storemen and whatever it was doing; the men of a hatch that is gone are sent to another; the lines keep their
     places on the racks whose keys still exist. */
  P.armouryOpen = function (           spec     )      {
    const AR = armoury(this), old = AR.open, now = this.time;
    const racks = (spec.racks || []).map((r     ) => ({ key: String(r.key), x: r.x, y: r.y, dx: r.dx || 0, dy: r.dy || 0, holds: r.holds || ARM.holds, face: r.face, used: 0, slots: []          }));
    const mid = racks.length ? { x: racks.reduce((n        , r     ) => n + r.x, 0) / racks.length, y: racks.reduce((n        , r     ) => n + r.y, 0) / racks.length } : null;
    const hatches = (spec.hatches || []).map((h     ) => {
      const id = String(h.id), H = (old && old.hatches.find((q     ) => q.id === id)) || newHatch(id);
      const out = { x: h.out.x, y: h.out.y, face: h.out.face != null ? h.out.face : Math.atan2(h.in.y - h.out.y, h.in.x - h.out.x) };
      const inn = { x: h.in.x, y: h.in.y, face: Math.atan2(out.y - h.in.y, out.x - h.in.x) };
      /* beside the man who books, on the side the racks are, and behind that */
      const d = Math.hypot(inn.x - out.x, inn.y - out.y) || 1, bx = (inn.x - out.x) / d, by = (inn.y - out.y) / d;
      const side = mid && (mid.x - inn.x) * -by + (mid.y - inn.y) * bx < 0 ? -1 : 1;
      H.out = out; H.in = inn; H.queue = fileOf(out, h.queue);
      H.hand = { x: inn.x - by * side * ARM.counter, y: inn.y + bx * side * ARM.counter, face: inn.face };
      H.back = { x: H.hand.x + bx * ARM.behind, y: H.hand.y + by * ARM.behind, face: inn.face, sx: -by * side * ARM.pitch, sy: bx * side * ARM.pitch };
      return H;
    });
    let bay      = null;
    if (spec.bay) {
      const b = spec.bay, f = b.face || 0;
      const spots = Array.isArray(b.spots) && b.spots.length ? b.spots.map((s     ) => ({ x: s.x, y: s.y, face: s.face != null ? s.face : f }))
        : Array.from({ length: ARM.places }, (_     , k        ) => { const o = (k - (ARM.places - 1) / 2) * ARM.unload; return { x: b.x - Math.sin(f) * o, y: b.y + Math.cos(f) * o, face: f }; });
      /* those waiting their turn: a file from behind the middle of the places, or where the ground says */
      const mx = spots.reduce((n        , s     ) => n + s.x, 0) / spots.length, my = spots.reduce((n        , s     ) => n + s.y, 0) / spots.length, sf = spots[0].face;
      const head = b.queue && b.queue.x != null ? { x: b.queue.x, y: b.queue.y, face: sf } : { x: mx - Math.cos(sf) * ARM.bayBack, y: my - Math.sin(sf) * ARM.bayBack, face: sf };
      const step = b.queue && b.queue.x != null ? { x: head.x + (b.queue.dx || 0), y: head.y + (b.queue.dy || 0), dx: b.queue.dx || 0, dy: b.queue.dy || 0, n: b.queue.n || 0 } : fileOf(head, b.queue);
      bay = { spots, use: spots.map(() => null), head, queue: step, list: old && old.bay ? old.bay.list : [] };
      for (const q of bay.list) if (q.arm) { q.arm.spot = -1; q.arm.here = false; prod(q); }
    }
    const O      = AR.open = { hatches, racks, door: spec.door ? { x: spec.door.x, y: spec.door.y } : null, bay };
    /* the lines: each on its rack where the key still exists, the rest placed anew */
    AR.counts.overflow = 0;
    for (const L of AR.racks) {
      const r = L.rack != null && L.slot >= 0 ? racks.find((q     ) => q.key === L.rack) : null;
      if (r && L.slot < r.holds && r.slots[L.slot] == null) { for (let i = r.slots.length; i < L.slot; i++) r.slots[i] = null; r.slots[L.slot] = L.uid; r.used++; } else { L.rack = null; L.slot = -1; }
    }
    for (const L of AR.racks) if (L.rack == null) place(AR, L);
    /* the men of a hatch the new ground does not have go to the shortest file of it; a weapon off its rack goes back */
    if (old) for (const H0 of old.hatches) {
      /* (a hatch that stays: its men and storemen find their places again, which may have moved) */
      if (hatches.includes(H0)) { for (const q of [...H0.file, ...H0.groups.flatMap((G     ) => G.men), ...(this.place ? this.place.people.filter((p     ) => p.arm && p.arm.duty === 'store' && String(p.arm.hatch) === H0.id) : [])]) { q.wantKey = ''; prod(q); } continue; }
      for (const J of H0.jobs) if (J.line.state === 'out' && J.line.by !== J.line.uid) setState(AR, J.line, 'in', null, now);
      const H1 = hatches.slice().sort((a     , b     ) => load(a) - load(b))[0];
      const men = [...H0.file, ...H0.groups.flatMap((G     ) => G.men)];
      for (const q of men) {
        if (!H1 || !q.arm || q.arm.duty !== 'draw') continue;
        q.arm.hatch = H1.id; q.arm.here = false; q.arm.t = now;
        H1.groups.push({ id: ++AR.seq, call: q.arm.call, men: [q], first: null, formed: false }); q.arm.g = AR.seq; q.arm.i = 0; prod(q);
      }
      for (const st of this.place ? this.place.people : []) if (st.arm && st.arm.duty === 'store' && String(st.arm.hatch) === H0.id) prod(st);
    }
    if (!bay && old && old.bay) for (const q of old.bay.list) if (q.arm && q.arm.step === 'bay') { q.arm.step = 'file'; q.arm.t = now; prod(q); }
    return O;
  };
  const hatchOf = (AR     , id     )      => (AR.open ? AR.open.hatches.find((h     ) => h.id === String(id)) : null);
  const load = (H     )         => H.file.length + H.groups.reduce((n        , G     ) => n + G.men.length, 0);
  const rekey = (H     )       => { for (const q of H.file) prod(q); for (const G of H.groups) for (const q of G.men) prod(q); };

  /* The ground's own armoury and ammunition point (cantonment.ts: PL.lines.armoury, PL.lines.ammo), opened in one
     call. Safe to call again: the same ground is left as it is (opts.again opens it anew, keeping what is in hand).
       hatches   one a company, its id the company's key ('A', 'B', 'C', 'HQ'): the man who draws stands at the
                 hatch's outside station, the man who books at its inside one, the file runs where the ground says
       racks     three a bay, keys 'A1'..'HQ3': a line stowed with rack 'A' goes on the first of A's with room; a
                 storeman stands along the rack's front, a place a weapon
       the unloading bay   the ground's stations before the sand, the rest waiting in a file behind them
       the ammunition point   a bay a nature (S.armouryModel.natures): a section goes to each bay its voucher names,
                 small arms first, its commander at the bay's first drawing station and the file behind him out of
                 the bay's mouth, short of where a lorry loads; charging grounds outside the point's own wire,
                 behind the bays and between its gates' tracks, given to sections that name no ground of their own
     Only the contract is read (stations, and the point's load, apron, gate and gateOut): where the ground is moved
     this follows it. */
  P.armouryBind = function (           opts      )      {
    const PL = this.place, L = PL && PL.lines; if (!L || !L.armoury || !PL.stations) return null;
    const AR = armoury(this);
    if (AR.bound === L && AR.open && !(opts && opts.again)) return { armoury: AR.open, point: AR.point };
    const st = (id        )      => PL.stations[id], A = L.armoury, M = L.ammo;
    const seen                         = {};
    const hatches = A.hatches.map((h     ) => {
      const o = st(h.outside), i = st(h.inside), k = String(h.coy), id = seen[k] ? k + (seen[k]++ + 1) : ((seen[k] = 1), k);
      return { id, out: { x: o.x, y: o.y, face: o.face }, in: { x: i.x, y: i.y }, queue: h.queue };
    });
    const racks = A.racks.map((r     ) => {
      /* along the rack's front, from its first place to its last: the rack's length runs across the way its station faces */
      const s = st(r.station), ax = -Math.sin(s.face), ay = Math.cos(s.face), holds = r.holds || ARM.holds, len = Math.max(r.w, r.d), stepM = len / holds;
      return { key: String(r.id), x: s.x - ax * (len / 2 - stepM / 2), y: s.y - ay * (len / 2 - stepM / 2), dx: ax * stepM, dy: ay * stepM, holds, face: s.face };
    });
    /* Nobody climbs over a weapon rack, an ammunition stack or an earth traverse to get where the armoury sends him.
       The battle would let him (traverse.js: a solid low and thin enough is a crossing unless it is furniture or
       carries o.noCross), and a man of the place who gets onto one stays there (measured: a storeman on rack B2 with
       a weapon in his hands, a section commander on the back traverse). The ground should say this of its own
       solids; until it does it is said here: of the racks by the contract's ids, of the point's stacks and
       traverses by where they stand. */
    const bar = (o     )       => { if (o && !o.noCross) { o.noCross = true; o.trav = false; } };
    for (const r of A.racks) bar(this.objects[r.prop]);
    if (M && M.store) for (const o of this.objects) if (o && o.hp > 0 && (o.bund || o.ammo) && o.x > M.store.x0 - 2 && o.x < M.store.x1 + 2 && o.y > M.store.y0 - 2 && o.y < M.store.y1 + 2) bar(o);
    /* the unloading bay: the ground's places before the sand; those waiting file away behind them */
    const un = (A.unload || []).map(st).filter(Boolean);
    const bay      = un.length ? { spots: un.map((s     ) => ({ x: s.x, y: s.y, face: s.face })), queue: { n: ARM.bayFile } } : null;
    const O = this.armouryOpen({ hatches, racks, door: A.door, bay });
    let PT      = AR.point;
    if (M && M.bays && M.bays.length) {
      const bays = M.bays.map((b     ) => {
        /* The file runs back from the man drawing, out of the bay's mouth, and stops short of where a lorry stands
           to load on the apron (her near side and half a metre): beyond that it turns beside itself. */
        const d = st(b.draw[0]), vx = -Math.cos(d.face), vy = -Math.sin(d.face);
        const toLoad = M.load ? (M.load.x - d.x) * vx + (M.load.y - d.y) * vy - ARM.lorry - .5 : 0;
        const toEdge = M.apron ? Math.max((M.apron.x0 - d.x) * vx, (M.apron.x1 - d.x) * vx, (M.apron.y0 - d.y) * vy, (M.apron.y1 - d.y) * vy) : 0;
        const room = toLoad > 0 ? toLoad : toEdge;
        return { id: String(b.nature), x: d.x, y: d.y, face: d.face, natures: ARM.natures[b.nature] || [String(b.nature)], queue: { n: room > 0 ? Math.max(4, Math.floor(room / ARM.pitch)) : 0 } };
      });
      /* The charging grounds: outside the point's own wire, behind the bays (the side a man at a bay faces, where the
         back traverse stands between the stacks and everybody), between its two gates' tracks: two rows, a section's
         width apart. Ground that is not clear is left out. */
      const grounds        = [];
      if (M.gate && M.gateOut) {
        const d0 = st(M.bays[0].draw[0]), cx = Math.cos(d0.face), cy = Math.sin(d0.face), out = Math.abs(cy) >= Math.abs(cx) ? 'y' : 'x', lin = out === 'y' ? 'x' : 'y', sgn = Math.sign(out === 'y' ? cy : cx) || 1;
        const a0 = Math.min(M.gate[lin], M.gateOut[lin]) + ARM.groundOff, a1 = Math.max(M.gate[lin], M.gateOut[lin]) - ARM.groundOff;
        const clear = (p     )          => !this.blocked || !this.blocked(p.x + 1e-4, p.y + 1e-4, .35);
        for (const row of [0, 1]) for (let a = a0; a <= a1 + 1e-6; a += ARM.groundPitch) {
          const g      = { face: d0.face + Math.PI }; g[lin] = a; g[out] = M.gate[out] + sgn * (ARM.ground + ARM.groundRow * row);
          const e1      = { ...g }, e2      = { ...g }; e1[lin] = a - 3; e2[lin] = a + 3;
          if (clear(g) && clear(e1) && clear(e2)) grounds.push(g);
        }
      }
      PT = this.ammoPointOpen({ bays, grounds });
    }
    AR.bound = L;
    return { armoury: O, point: PT };
  };

  /* A man of the place given a hatch (or, with no hatch, stood down). The same as setting p.arm = { duty: 'store',
     hatch } on him. The first storeman a hatch has is the man at its counter; any more fetch for him. */
  P.armouryStoreman = function (           m     , hatch      )          {
    const q = personOf(this, m); if (!q) return false;
    const AR = armoury(this);
    if (q.arm && q.arm.duty === 'draw') resolve(this, AR, q, 'absent', 'given something else to do');
    if (q.arm && q.arm.duty === 'ammo') { const sec = AR.sections.find((s     ) => s.id === q.arm.sec); if (sec) leaveSec(this, AR, sec, q, 'absent', 'given something else to do'); }
    if (hatch == null) { if (q.arm && q.arm.duty === 'store') { q.arm = null; prod(q); } return true; }
    q.arm = { duty: 'store', hatch: String(hatch) }; prod(q);
    return true;
  };
  /* Men posted to the hatches in turn (all of them, or those named): the first to each books, the rest fetch. */
  P.armouryMan = function (           men       , hatches        )         {
    const AR = armoury(this), ids = (hatches && hatches.length ? hatches.map(String) : AR.open ? AR.open.hatches.map((h     ) => h.id) : []); let n = 0;
    if (!ids.length) return 0;
    for (const m of men || []) if (this.armouryStoreman(m, ids[n % ids.length])) n++;
    return n;
  };

  /* ---- a call: a body of men sent to the hatches --------------------------------------------------------------------- */

  /* What a man is on: his call and his body. Kept beside him, so that a duty taken off him by other hands (p.arm
     set to something else) can still be closed on the call. */
  const ON = new WeakMap          ();
  const callOf = (AR     , id     )      => AR.calls.find((c     ) => c.id === id) || null;

  /* A man's part in a call is over: 'done' (served), 'refused', 'lost' (dead) or 'absent'. He is out of every file,
     the file closes up, a weapon off the rack for him goes back, and the call ends with its last man. Served, he
     goes on to where his call has him fall in; otherwise back to his day. */
  function resolve(sim     , AR     , q     , how        , why         )       {
    const on = ON.get(q); if (!on) return;
    ON.delete(q);
    const O = AR.open, call = callOf(AR, on.call);
    if (O) {
      for (const H of O.hatches) {
        const i = H.file.indexOf(q); let hit = i >= 0;
        if (hit) H.file.splice(i, 1);
        for (const G of H.groups) { const j = G.men.indexOf(q); if (j >= 0) { G.men.splice(j, 1); hit = true; } }
        if (hit) { H.groups = H.groups.filter((G     ) => G.men.length); rekey(H); }
        if (how !== 'done') for (const J of H.jobs) if (J.q === q) J.q = null;
        if (H.cur && H.cur.q === q && how !== 'done') { H.cur = null; H.state = 'idle'; }
      }
      if (O.bay) { const i = O.bay.list.indexOf(q); if (i >= 0) O.bay.list.splice(i, 1); const k = O.bay.use.indexOf(q); if (k >= 0) O.bay.use[k] = null; }
    }
    let then      = null;
    if (call) {
      if (how === 'done') { if (call.then) then = { x: call.then.x + (call.then.dx || 0) * call.done, y: call.then.y + (call.then.dy || 0) * call.done, face: call.then.face || 0 }; call.done++; }
      else call[how].push(q.unit);
      if (how === 'lost' || how === 'absent') { AR.counts[how]++; AR.log.push({ t: +sim.time.toFixed(2), kind: how, call: call.id, uid: q.unit, name: q.name, why: why || '' }); }
      if (--call.open <= 0 && call.end == null) call.end = +sim.time.toFixed(2);
    }
    if (q.arm && q.arm.duty === 'draw' && q.arm.call === on.call) { q.arm = then ? { duty: 'wait', at: then, call: on.call } : null; prod(q); }
  }

  /* men: units, their ids or men of the place; or lists of them, each list a body (a section, its first man its
     commander) that is served together in its own order once it is there; a plain list is taken by the battle's
     squads, the command net's leader first.
     opts.mode    'draw' (default) or 'in' (the hand-in: by the unloading bay first, when the ground has one)
     opts.hatch   a hatch's id for all of them, or a function (section, k) -> id; otherwise each body goes to the
                  shortest file that has a storeman
     opts.order   'given': one body in the order given
     opts.then    {x, y, face?, dx?, dy?}: where each man falls in when he has drawn (the k-th at x + dx k, y + dy k);
                  without it he goes back to his day
     opts.absent  seconds a man held or on his way is waited for (S.armouryModel.absent)
     A man who is already on a call, in a section at the ammunition point or a storeman is skipped, as is a man with
     nothing to draw (or to hand in) and a man who cannot come now (asleep in his cot: rouse him first).
     Returns the call: {id, mode, t, n, done, end, men, skipped, refused, lost, absent}. It ends (end, a time) when
     every man of it is served, refused, lost or absent. */
  P.armouryCall = function (           men       , opts      )      {
    const AR = armoury(this), O = AR.open; if (!O || !this.place || !men || !men.length) return null;
    opts = opts || {};
    const mode = opts.mode === 'in' ? 'in' : 'draw', now = this.time;
    const groups = opts.order === 'given' ? [men.flat().map((m     ) => personOf(this, m)).filter(Boolean)] : sectionsOf(this, men);
    const call      = { id: ++AR.seq, mode, t: now, n: 0, done: 0, end: null, men: [], skipped: [], refused: [], lost: [], absent: [], open: 0, then: opts.then || null,
      wait: opts.absent != null ? +opts.absent : ARM.absent };
    const manned = O.hatches.filter((h     ) => this.place.people.some((q     ) => q.arm && q.arm.duty === 'store' && String(q.arm.hatch) === h.id));
    groups.forEach((g       , k        ) => {
      const ok = g.filter((q     ) => {
        const u = unitOf(this, q), A = u && u.lifeArms, busy = !!q.arm && (q.arm.duty === 'store' || q.arm.duty === 'draw' || q.arm.duty === 'ammo');
        const due = !!u && able(this, q) && !busy && (mode === 'draw' ? !!A && A.weapon !== 'out' : !A ? !u.noFirearm : A.weapon === 'out');
        if (!due) call.skipped.push(q.unit);
        return due;
      });
      if (!ok.length) return;
      const pick = typeof opts.hatch === 'function' ? opts.hatch(ok, k) : opts.hatch;
      const H = (pick != null && hatchOf(AR, pick)) || (manned.length ? manned : O.hatches).slice().sort((a     , b     ) => load(a) - load(b))[0];
      if (!H) { for (const q of ok) call.skipped.push(q.unit); return; }
      const G      = { id: ++AR.seq, call: call.id, men: ok.slice(), first: null, formed: false };
      const byBay = mode === 'in' && !!O.bay;
      ok.forEach((q     , i        ) => {
        q.arm = { duty: 'draw', hatch: H.id, call: call.id, mode, g: G.id, i, step: byBay ? 'bay' : 'file', here: false, spot: -1, t: now, off: 0, away: 0 };
        ON.set(q, { call: call.id });
        if (byBay) O.bay.list.push(q);
        call.men.push(q.unit); call.n++; call.open++; prod(q);
      });
      H.groups.push(G);
    });
    if (call.n) AR.calls.push(call); else call.end = now;       /* nobody of them had anything to draw */
    return call;
  };
  /* Men let go of whatever the armoury or the ammunition point had them doing (fallen in after a draw, a file, a
     section): a man still on a call is listed absent on it. */
  P.armouryRelease = function (           men       )       {
    const AR = armoury(this);
    for (const m of (men || []).flat()) {
      const q = personOf(this, m); if (!q || !q.arm || q.arm.duty === 'store') continue;
      if (q.arm.duty === 'draw') resolve(this, AR, q, 'absent', 'let go');
      else if (q.arm.duty === 'ammo') { const sec = AR.sections.find((s     ) => s.id === q.arm.sec); if (sec) leaveSec(this, AR, sec, q, 'absent', 'let go'); }
      if (q.arm) { q.arm = null; prod(q); }
    }
  };

  /* A man on a call looked at: is he lost, held, wanted elsewhere, or simply not come in the time he is given.
     Returns false when his part in the call has been closed. */
  function looked(sim     , AR     , q     , prefix        )          {
    const A = q.arm, on = ON.get(q), now = sim.time;
    if (!A || A.duty !== 'draw' || !on || A.call !== on.call) { resolve(sim, AR, q, 'absent', 'given something else to do'); return false; }
    if (gone(sim, q)) { resolve(sim, AR, q, 'lost', 'dead'); return false; }
    const call = callOf(AR, A.call), wait = call ? call.wait : ARM.absent;
    if (!able(sim, q)) {
      if (!A.off) A.off = now;
      if (now - A.off > wait) { resolve(sim, AR, q, 'absent', 'held'); return false; }
      return true;
    }
    if (A.off) { A.off = 0; A.t = now; }                        /* let go: he has his time to come again */
    if (keyed(q, prefix)) A.away = 0;
    else if (!A.away) A.away = now;
    else if (now - A.away > ARM.late) { resolve(sim, AR, q, 'absent', 'wanted elsewhere'); return false; }
    if (!A.here && now - A.t > wait) { resolve(sim, AR, q, 'absent', 'never came'); return false; }
    if (stuck(sim, q, A)) { resolve(sim, AR, q, 'absent', 'stuck on his way at ' + whereOf(sim, q)); return false; }
    return true;
  }

  /* The hand-in's unloading bay: a man waits his turn in the order he came, takes a place when one is free, has his
     time there, his magazine off the weapon and into his pouch (which is the battle's record of a weapon unloaded),
     and goes on to his hatch. */
  function bayStep(sim     , AR     )       {
    const B = AR.open.bay, now = sim.time; if (!B || !B.list.length) return;
    let moved = false;
    for (const q of B.list.slice()) {
      if (!looked(sim, AR, q, 'arm:')) { moved = true; continue; }
      const A = q.arm;
      if (!able(sim, q)) { if (A.spot >= 0) { B.use[A.spot] = null; A.spot = -1; moved = true; } A.here = false; continue; }
      if (A.spot < 0) {
        if (!A.here && q.state === 'there' && keyed(q, 'arm:bay:')) {
          /* he has come: behind those who came before him */
          A.here = true; B.list.splice(B.list.indexOf(q), 1);
          let i = 0; while (i < B.list.length && B.list[i].arm && (B.list[i].arm.here || B.list[i].arm.spot >= 0)) i++;
          B.list.splice(i, 0, q); moved = true;
        }
        continue;
      }
      const u = unitOf(sim, q);
      if (!there(q, 'arm:bay:' + A.spot) || now - (q.arrived || 0) < ARM.clear * hands(sim, u)) continue;
      if ((u.rounds || 0) > 0 && Array.isArray(u.magazines)) { u.magazines.push({ rounds: u.rounds, size: sim.magazineSize ? sim.magazineSize(u) : u.rounds }); u.rounds = 0; if (sim.syncReserve) sim.syncReserve(u); }
      B.use[A.spot] = null; A.spot = -1; A.step = 'file'; A.here = false; A.t = now;
      B.list.splice(B.list.indexOf(q), 1); prod(q); moved = true;
    }
    for (let k = 0; k < B.spots.length; k++) {
      if (B.use[k]) continue;
      const q = B.list.find((p     ) => p.arm && p.arm.spot < 0 && p.arm.here && able(sim, p));
      if (!q) break;
      B.use[k] = q; q.arm.spot = k; moved = true;
    }
    if (moved) for (const q of B.list) prod(q);
  }

  /* A man out of the file who is still on the call (held): back among those to come, behind his body. */
  function unfile(AR     , H     , q     )       {
    const i = H.file.indexOf(q); if (i < 0) return;
    H.file.splice(i, 1);
    let G = H.groups.find((g     ) => g.id === q.arm.g);
    if (!G) H.groups.push((G = { id: q.arm.g, call: q.arm.call, men: [], first: null, formed: true }));
    G.men.push(q); rekey(H);
  }

  function hatchStep(sim     , AR     , H     , staff       )       {
    const now = sim.time, inKey = 'arm:in:' + H.id, handKey = 'arm:hand:' + H.id, qKey = 'arm:q:' + H.id + ':';
    /* ---- the men: who has come, who cannot, who never will ---- */
    let changed = false;
    for (const q of [...H.file, ...H.groups.flatMap((G     ) => G.men)]) {
      if (q.arm && q.arm.duty === 'draw' && q.arm.step === 'bay' && ON.get(q)) continue;      /* still by the unloading bay */
      if (!looked(sim, AR, q, 'arm:')) continue;
      const A = q.arm;
      if (!able(sim, q)) { if (A.here) { A.here = false; unfile(AR, H, q); } continue; }
      if (A.here || !(q.state === 'there' && keyed(q, qKey))) continue;
      A.here = true;
      const G = H.groups.find((g     ) => g.men.includes(q));
      if (!G) continue;
      if (!G.formed) { if (G.first == null) { G.first = now; changed = true; } continue; }
      /* A straggler of a body already in the file: into his own place in it, before the first of it behind whom
         he belongs (never before the man at the counter, nor a man whose number is already taken); with none of
         those, behind the last of it still there; with none of it left, at the back. */
      G.men.splice(G.men.indexOf(q), 1);
      let at = -1, last = -1;
      for (let i = 0; i < H.file.length; i++) {
        const p = H.file[i]; if (!p.arm || p.arm.g !== A.g) continue;
        last = i;
        if (at < 0 && i > 0 && p.arm.i > A.i && !H.jobs.some((J     ) => J.q === p) && !(H.cur && H.cur.q === p)) at = i;
      }
      if (at >= 0) H.file.splice(at, 0, q); else if (last >= 0) H.file.splice(last + 1, 0, q); else H.file.push(q);
      AR.log.push({ t: +now.toFixed(2), kind: 'straggler', hatch: H.id, call: A.call, body: A.g, uid: q.unit, name: q.name });
      changed = true;
    }
    /* a body goes into the file together, in its own order, when all of it is here or its time to close up is over */
    for (const G of H.groups) {
      if (G.formed || G.first == null) continue;
      const up = G.men.filter((q     ) => q.arm && q.arm.step === 'file' && q.arm.here);
      if (up.length < G.men.length && now - G.first <= ARM.late) continue;
      for (const q of up) H.file.push(q);
      G.men = G.men.filter((q     ) => !up.includes(q)); G.formed = true; changed = true;
      AR.log.push({ t: +now.toFixed(2), kind: 'body', hatch: H.id, call: G.call, body: G.id, men: up.map((q     ) => q.unit), late: G.men.map((q     ) => q.unit) });
    }
    if (changed) {
      H.groups = H.groups.filter((G     ) => G.men.length);
      H.groups.sort((a     , b     ) => (a.first == null ? Infinity : a.first) - (b.first == null ? Infinity : b.first) || a.id - b.id);
      rekey(H);
    }

    /* ---- the storemen ---- */
    /* (a storeman has come when he first stands at one of his hatch's places inside) */
    for (const q of staff) {
      /* (a storeman who has stood still on his way for a minute is not counted on, and it is said where he is) */
      if (stuck(sim, q, q.arm)) { q.arm.came = false; if (!q.arm.lost) { q.arm.lost = true; AR.log.push({ t: +now.toFixed(2), kind: 'stuck', hatch: H.id, uid: q.unit, name: q.name, why: 'storeman stuck on his way at ' + whereOf(sim, q) }); } continue; }
      if (q.state === 'there') q.arm.lost = false;
      if (!q.arm.came) { if (q.state === 'there' && ['in:', 'hand:', 'back:', 'rack:'].some((k        ) => keyed(q, 'arm:' + k + H.id))) { q.arm.came = true; q.arm.away = 0; } continue; }
      /* (and has gone again when something else has had him for a while: he is no longer counted on) */
      if (keyed(q, 'arm:')) q.arm.away = 0; else if (!q.arm.away) q.arm.away = now; else if (now - q.arm.away > ARM.late) q.arm.came = false;
    }
    const came = staff.filter((q     ) => q.arm.came);
    /* the man at the counter: the one who was; else one who has come; else, so that he sets off for it, the first posted */
    if (!staff.includes(H.store) || (!H.store.arm.came && came.length)) {
      H.store = came[0] || staff[0] || null;
      if (H.state !== 'idle') { H.state = 'idle'; H.cur = null; }
      for (const q of staff) prod(q);
    }
    for (const J of H.jobs.slice()) {
      /* (a storeman who has gone off with a job, or has had it longer than a man is given, has lost it) */
      if (!J.by || (came.includes(J.by) && now - J.fetchAt <= ARM.absent)) continue;
      if (J.by.arm && J.by.arm.duty === 'store') { J.by.arm.came = false; prod(J.by); }
      /* (a weapon in the hands of a storeman who is gone goes back on its rack; a number he was out for is asked for again) */
      if (J.line.state === 'out' && J.line.by === J.by.unit) { setState(AR, J.line, 'in', null, now); if (J.rec) J.rec.racked = +now.toFixed(2); }
      J.by = null;
      if (J.mode === 'draw' && J.q) J.state = 'asked'; else H.jobs.splice(H.jobs.indexOf(J), 1);
    }
    if (!came.length) {
      /* Nobody to serve: no storeman is posted, or none of those posted has come in the time a man is given. Said
         once, and shown (armouryReport), so that whoever runs the muster can post a man. The file stands. */
      const standing = H.file.length > 0 || H.groups.some((G     ) => G.first != null);
      if (!standing) H.dry = 0; else if (!H.dry) H.dry = now;
      const lost = staff.length > 0 && staff.every((q     ) => q.arm.lost);
      if (!H.unmanned && (staff.length ? H.dry && (lost || now - H.dry > ARM.absent) : load(H) > 0)) {
        H.unmanned = true;
        AR.log.push({ t: +now.toFixed(2), kind: 'unmanned', hatch: H.id, waiting: load(H), why: !staff.length ? 'no storeman is posted to it' : lost ? 'its storemen are stuck on their way' : 'no storeman posted to it has come' });
      }
      return;
    }
    H.unmanned = false; H.dry = 0;
    const booker = H.store, bu = unitOf(sim, booker), sh = hands(sim, bu);
    /* (only a storeman who has come is given anything to fetch) */
    const fetchers = came.filter((q     ) => q !== booker), solo = !fetchers.length;

    /* ---- weapons whose man has gone go back to the rack ---- */
    for (const J of H.jobs.slice()) {
      if (J.mode !== 'draw' || J.q || J.back) continue;
      if (J.state === 'asked' || J.state === 'fetch') { H.jobs.splice(H.jobs.indexOf(J), 1); if (J.by) prod(J.by); continue; }
      J.back = true;
      if (J.state === 'ready') { J.state = 'counter'; J.by = null; } else if (J.state === 'bring') { J.state = 'rack'; if (J.by) prod(J.by); }
    }

    /* ---- the man at the counter ---- */
    const away = H.jobs.some((J     ) => J.by === booker);
    switch (H.state) {
      case 'idle': {
        if (away || !there(booker, inKey)) break;
        const head = H.file[0];
        if (head && there(head, qKey + '0')) {
          const J0 = H.jobs.find((J     ) => J.q === head);
          if (J0 && J0.state === 'ready') { H.cur = J0; H.state = 'sign'; H.since = now; break; }
          if (!J0) { H.cur = { q: head, mode: head.arm.mode || 'draw' }; H.state = 'ask'; H.since = now; H.asked = now; break; }
        }
        /* with a fetcher out, the next man's number is taken while the first's weapon is on its way */
        if (!solo && H.jobs.filter((J     ) => J.mode === 'draw' && !J.back).length < fetchers.length + ARM.ahead) {
          const next = H.file.find((q     , i        ) => i > 0 && i <= fetchers.length + ARM.ahead && q.arm && q.arm.here && q.arm.mode !== 'in' && !H.jobs.some((J     ) => J.q === q));
          if (next) { H.cur = { q: next, mode: 'draw' }; H.state = 'ask'; H.since = now; H.asked = now; }
        }
        break;
      }
      case 'ask': {
        const C = H.cur, q = C && C.q;
        if (!q || !H.file.includes(q)) { H.state = 'idle'; H.cur = null; break; }
        if (now - H.since < ARM.ask * sh) break;
        const u = unitOf(sim, q), inStore = !!u.lifeArms && u.lifeArms.weapon !== 'out';
        /* (a man life.js put to bed has arms in store and no line yet: he is given one) */
        const L = lineOf(sim, u, C.mode === 'in' || inStore);
        if (C.mode === 'in') { C.line = L; C.asked = H.asked; H.state = 'sign'; H.since = now; break; }
        if (!L || !inStore) {
          /* nothing of his is on the racks: he is sent away */
          AR.counts.refused++; AR.log.push({ t: +now.toFixed(2), kind: 'refused', uid: u.id, name: nameOf(sim, u), hatch: H.id, why: 'nothing of his in the armoury' });
          H.state = 'idle'; H.cur = null; resolve(sim, AR, q, 'refused'); break;
        }
        H.jobs.push({ q, mode: 'draw', line: L, state: 'asked', by: null, asked: H.asked, fetchAt: 0, walked: 0, fetch: null, rec: null, back: false });
        H.state = 'idle'; H.cur = null;
        break;
      }
      case 'sign': {
        const J = H.cur, q = J && J.q, u = q && unitOf(sim, q), L = J && J.line;
        /* (the man is not at the counter: his weapon waits there for him, or goes back if he never comes) */
        if (!q || !u || !L || H.file[0] !== q || !able(sim, q)) { H.state = 'idle'; H.cur = null; break; }
        const two = L.side || (u.sidearm && typeof u.sidearm === 'object');
        if (now - H.since < (ARM.sign + (two ? ARM.signMore : 0)) * (sh + hands(sim, u)) / 2) break;
        H.state = 'idle'; H.cur = null;
        let how = 'done';
        if (J.mode === 'draw') {
          sim.armsDraw(u);
          if (bu.routine) bu.routine.carry = null;
          AR.log.push({ t: +now.toFixed(2), kind: 'issue', n: L.n, uid: u.id, name: L.name, weapon: L.weapon, side: L.side, hatch: H.id, store: bu.id, fetch: J.fetch != null ? J.fetch : bu.id, rack: L.rack,
            asked: +J.asked.toFixed(2), walk: +(J.walked || 0).toFixed(2), took: +(now - J.asked).toFixed(2) });
          H.jobs.splice(H.jobs.indexOf(J), 1);
        } else {
          const rec = sim.armsHandIn(u);
          if (rec) {
            /* signed in: the weapon is on the counter, in the storeman's charge, until it is on its rack */
            rec.hatch = H.id; rec.store = bu.id; rec.asked = +J.asked.toFixed(2);
            setState(AR, L, 'out', bu.id, now);
            H.jobs.push({ q: null, mode: 'in', line: L, state: 'counter', by: null, asked: J.asked, fetchAt: 0, walked: 0, fetch: null, rec, back: false });
          } else { AR.counts.refused++; how = 'refused'; }            /* (nothing of his was out after all) */
        }
        if (how === 'done') { H.served++; if (H.first == null) H.first = J.asked; H.last = now; }
        resolve(sim, AR, q, how);
        break;
      }
    }

    /* ---- the weapons: each fetcher (or, alone, the man at the counter when he is not talking) ---- */
    for (const c of solo || away ? [booker, ...fetchers] : fetchers) {
      let J = H.jobs.find((j     ) => j.by === c);
      const cu = unitOf(sim, c), ch = hands(sim, cu), mine = c === booker;
      if (!J) {
        if (mine && (!solo || H.state !== 'idle')) continue;
        J = H.jobs.find((j     ) => !j.by && (j.state === 'asked' || j.state === 'counter'));
        if (!J) continue;
        J.by = c; J.fetchAt = now;
        J.state = J.state === 'asked' ? 'fetch' : mine ? 'rack' : 'take';
        if (J.state !== 'fetch') setState(AR, J.line, 'out', cu.id, now);
        prod(c);
        continue;
      }
      const rackKey = 'arm:rack:' + H.id + ':' + J.line.uid;
      switch (J.state) {
        case 'fetch':
          if (!there(c, rackKey) || now - (c.arrived || 0) < ARM.rack * ch) break;
          setState(AR, J.line, 'out', cu.id, now);                    /* off the rack, in his hands */
          J.state = 'bring'; prod(c);
          break;
        case 'bring':
          if (!there(c, mine ? inKey : handKey)) break;
          J.state = 'ready'; J.walked = now - J.fetchAt; J.fetch = cu.id; J.by = null;      /* on the counter */
          if (!mine) { if (cu.routine) cu.routine.carry = null; prod(c); }
          break;
        case 'take': if (there(c, handKey)) { J.state = 'rack'; prod(c); } break;
        case 'rack':
          if (!there(c, rackKey) || now - (c.arrived || 0) < ARM.rack * ch) break;
          setState(AR, J.line, 'in', null, now);
          if (cu.routine) cu.routine.carry = null;
          if (J.rec) J.rec.racked = +now.toFixed(2);
          H.jobs.splice(H.jobs.indexOf(J), 1); prod(c);
          break;
      }
    }
  }

  /* ---- the ammunition point ---------------------------------------------------------------------------------------- */

  /* spec: { bays: [{ id, x, y, face, queue?: {x, y, dx, dy, n?} | {n}, natures?: [..] }], grounds?: [{x, y, face?}] }
     A bay: where a commander stands to draw, the way he faces it, and the file behind him. natures: what it issues,
     of 'saa' (every cartridge), 'grenades', 'charges', 'rockets'; a bay that names none issues everything.
     grounds: where sections that name no ground of their own charge, one a section. */
  P.ammoPointOpen = function (           spec     )      {
    const AR = armoury(this), old = AR.point;
    AR.point = {
      bays: (spec.bays || []).map((b     ) => {
        const id = String(b.id), B = (old && old.bays.find((q     ) => q.id === id)) || { id, secs: [] };
        B.at = { x: b.x, y: b.y, face: b.face || 0 }; B.queue = fileOf(B.at, b.queue);
        B.natures = Array.isArray(b.natures) && b.natures.length ? b.natures.map(String) : null;
        return B;
      }),
      grounds: (spec.grounds || []).map((g     ) => ({ x: g.x, y: g.y, face: g.face || 0, sec: null })),
    };
    for (const sec of AR.sections) if (sec.state !== 'done') for (const q of sec.men) prod(q);
    return AR.point;
  };
  const bayOf = (AR     , id     )      => (AR.point ? AR.point.bays.find((b     ) => b.id === String(id)) : null);

  /* The section's draw: its men's scales added up by nature, in boxes and kilograms. */
  function drawOf(sim     , men       , load         )      {
    const lines                      = {};
    for (const q of men) {
      const u = unitOf(sim, q), L = lineOf(sim, u, true);
      if (!L.scale) { L.scale = scaleIn(sim, u, u.lifeArms); L.side = L.scale.side ? L.scale.side.weaponId : null; }
      const sc = L.scale;
      if (!sc.grenades) { sc.grenades = grenadeScale(sim, u); showScale(sc); }
      const items = u.lifeArms && u.lifeArms.ammo === 'part' ? owed(u, givenTo(u, sc, load), load) : givenTo(u, sc, load);
      for (const it of items) { const l = lines[it.nature] || (lines[it.nature] = { nature: it.nature, pack: it.pack, cal: it.cal, n: 0, kg: 0, boxes: 0 }); l.n += it.rounds; l.kg += kgOf(it); }
    }
    const list        = Object.values(lines); let boxes = 0, kg = 0;
    for (const l of list) { l.boxes = Math.ceil(l.n / boxOf(l.pack, l.cal)); l.kg = +l.kg.toFixed(1); boxes += l.boxes; kg += l.kg; }
    return { lines: list, boxes, kg: +kg.toFixed(1) };
  }
  /* The bays a voucher names, in the point's own order: for each line the bay asked for if it issues that nature,
     else the bay that does with the fewest sections waiting. */
  function visitsOf(AR     , draw     , pick     )        {
    const PT = AR.point, V        = [], asked = pick != null ? bayOf(AR, pick) : null;
    for (const l of draw.lines) {
      const cls = classOf(l.pack), can = PT.bays.filter((b     ) => !b.natures || b.natures.includes(cls));
      const B = (asked && can.includes(asked) ? asked : null) || can.slice().sort((a     , b     ) => a.secs.length - b.secs.length)[0] || asked || PT.bays[0];
      let v = V.find((x     ) => x.bay === B.id); if (!v) V.push((v = { bay: B.id, lines: [], boxes: 0, kg: 0 }));
      v.lines.push(l); v.boxes += l.boxes; v.kg = +(v.kg + l.kg).toFixed(1);
    }
    const ix = (id        )         => PT.bays.findIndex((b     ) => b.id === id);
    return V.sort((a     , b     ) => ix(a.bay) - ix(b.bay));
  }

  /* A section sent to draw its first line: one call a section. men as armouryCall takes them (the first man of a
     list, or opts.commander, or the command net's leader among them, draws for it).
     opts.bay     a bay's id, used for whatever of the voucher that bay issues
     opts.at      {x, y, face?}: the ground the section carries it to and charges on (two ranks about it); otherwise
                  a free charging ground of the point, or S.armouryModel.ground metres back from its first bay
     opts.load    true: each man fits his last magazine to his weapon as he charges it. The default is charged and
                  not loaded: the order to load is given where it belongs (armsLoad)
     opts.then    as armouryCall's
     opts.absent  as armouryCall's
     Returns the section's record: {id, state, t, men, cmd, bay, visits, at, draw, trips, times, end, why, absent,
     lost, skipped}, or null when none of them has a first line to draw. state runs wait, tobay, issue, lift (at each
     bay in turn), carry, charge, done. men are those still on it; a man who did not come is in absent, with his
     first line still owed him. */
  P.ammoCall = function (           men       , opts      )      {
    const AR = armoury(this), PT = AR.point; if (!PT || !PT.bays.length || !this.place || !men || !men.length) return null;
    opts = opts || {};
    const now = this.time, all = men.flat().map((m     ) => personOf(this, m)).filter(Boolean), skipped           = [];
    const qs = all.filter((q     ) => { const busy = !!q.arm && (q.arm.duty === 'store' || q.arm.duty === 'draw' || q.arm.duty === 'ammo'); const ok = able(this, q) && !busy && ammoDue(unitOf(this, q)); if (!ok) skipped.push(q.unit); return ok; });
    if (!qs.length) return null;
    const asked = opts.commander != null ? personOf(this, opts.commander) : null;
    const cmd = (asked && qs.find((q     ) => q === asked)) || (Array.isArray(men[0]) || opts.order === 'given' ? qs[0] : qs.find((q     ) => leads(this, unitOf(this, q))) || qs[0]);
    const order = [cmd, ...qs.filter((q     ) => q !== cmd)], loadIt = opts.load === true;
    const draw = drawOf(this, order, loadIt), visits = visitsOf(AR, draw, opts.bay);
    if (!visits.length) visits.push({ bay: ((opts.bay != null && bayOf(AR, opts.bay)) || PT.bays[0]).id, lines: [], boxes: 0, kg: 0 });
    const first = bayOf(AR, visits[0].bay), f = first.at.face;
    const free = !opts.at ? PT.grounds.find((g     ) => g.sec == null) : null;
    const at = opts.at ? { x: opts.at.x, y: opts.at.y, face: opts.at.face != null ? opts.at.face : f } : free ? { x: free.x, y: free.y, face: free.face } : { x: first.at.x - Math.cos(f) * ARM.ground, y: first.at.y - Math.sin(f) * ARM.ground, face: f };
    const sec      = { id: ++AR.seq, t: now, state: 'wait', since: now, men: order, n: order.length, cmd, bay: first.id, visits, v: 0, at, load: loadIt, then: opts.then || null,
      wait: opts.absent != null ? +opts.absent : ARM.absent, draw, trips: Math.max(1, Math.ceil(draw.kg / (order.length * ARM.carry))), trip: 0, issueS: 0, liftS: 0, m: {},
      skipped, absent: [], lost: [], end: null, why: null, times: {} };
    if (free) free.sec = sec.id;
    order.forEach((q     , j        ) => { q.arm = { duty: 'ammo', sec: sec.id, j, t: now, off: 0, away: 0, seen: false }; prod(q); });
    first.secs.push(sec); AR.sections.push(sec);
    return sec;
  };

  /* A man's place in the file at his section's bay: behind the sections ahead of his, a gap between sections. */
  function bayIndex(AR     , sec     , q     )         {
    const bay = bayOf(AR, sec.bay); let base = 0;
    if (bay) for (const s of bay.secs) { if (s === sec) break; base += s.men.length + ARM.gap; }
    return base + sec.men.indexOf(q);
  }
  /* A man's place on the ground the section charges on: two ranks about the point, facing the way it faces. */
  function groundSpot(sec     , j        )      {
    const cols = Math.ceil(sec.n / 2), f = sec.at.face || 0, c = Math.cos(f), s = Math.sin(f);
    const col = j % cols - (cols - 1) / 2, row = Math.floor(j / cols);
    return { x: sec.at.x - s * col * ARM.spot - c * row * ARM.spot, y: sec.at.y + c * col * ARM.spot - s * row * ARM.spot, face: f };
  }
  const offBay = (AR     , sec     )       => {
    if (!AR.point) return;
    for (const b of AR.point.bays) { const i = b.secs.indexOf(sec); if (i >= 0) { b.secs.splice(i, 1); for (const s of b.secs) for (const q of s.men) prod(q); } }
  };
  /* A man off his section: lost, or absent (his first line, or what is left of it, still owed him). */
  function leaveSec(sim     , AR     , sec     , q     , how        , why        )       {
    const i = sec.men.indexOf(q); if (i < 0) return;
    sec.men.splice(i, 1); sec[how].push(q.unit);
    AR.counts[how]++; AR.log.push({ t: +sim.time.toFixed(2), kind: how, sec: sec.id, uid: q.unit, name: q.name, why });
    if (q.arm && q.arm.duty === 'ammo' && q.arm.sec === sec.id) { q.arm = null; prod(q); }
    for (const p of sec.men) prod(p);
  }
  function sectionEnd(sim     , AR     , sec     , why               )       {
    offBay(AR, sec);
    if (AR.point) for (const g of AR.point.grounds) if (g.sec === sec.id) g.sec = null;
    sec.state = 'done'; sec.why = why; if (sec.end == null) sec.end = +sim.time.toFixed(2);
    sec.men.forEach((q     , k        ) => {
      if (!q.arm || q.arm.duty !== 'ammo' || q.arm.sec !== sec.id) return;
      const u = unitOf(sim, q); if (u && u.routine) u.routine.carry = null;
      q.arm = sec.then ? { duty: 'wait', at: { x: sec.then.x + (sec.then.dx || 0) * k, y: sec.then.y + (sec.then.dy || 0) * k, face: sec.then.face || 0 } } : null;
      prod(q);
    });
  }

  function sectionStep(sim     , AR     , sec     )       {
    const now = sim.time;
    /* ---- the men: lost, held, wanted elsewhere, never come ---- */
    for (const q of sec.men.slice()) {
      const A = q.arm;
      if (!A || A.duty !== 'ammo' || A.sec !== sec.id) { leaveSec(sim, AR, sec, q, 'absent', 'given something else to do'); continue; }
      if (gone(sim, q)) { leaveSec(sim, AR, sec, q, 'lost', 'dead'); continue; }
      if (!able(sim, q)) { if (!A.off) A.off = now; if (now - A.off > sec.wait) leaveSec(sim, AR, sec, q, 'absent', 'held'); continue; }
      if (A.off) { A.off = 0; A.t = now; }
      if (keyed(q, 'ammo:')) { A.away = 0; if (q.state === 'there') A.seen = true; }
      else if (!A.away) A.away = now;
      else if (now - A.away > ARM.late) { leaveSec(sim, AR, sec, q, 'absent', 'wanted elsewhere'); continue; }
      if (!A.seen && now - A.t > sec.wait) { leaveSec(sim, AR, sec, q, 'absent', 'never came'); continue; }
      if (stuck(sim, q, A)) leaveSec(sim, AR, sec, q, 'absent', 'stuck on his way at ' + whereOf(sim, q));
    }
    if (!sec.men.length) { sectionEnd(sim, AR, sec, sec.absent.length || sec.lost.length ? 'nobody came' : 'nobody left to draw'); return; }
    const up = sec.men.filter((q     ) => able(sim, q));
    const bay = bayOf(AR, sec.bay), v = sec.visits[sec.v];
    const go = (state        )       => { sec.state = state; sec.since = now; if (sec.times[state] == null) sec.times[state] = +now.toFixed(2); for (const q of sec.men) prod(q); };
    const atBayOf = (s     , q     )          => there(q, 'ammo:bay:' + s.id + ':' + s.bay + ':' + bayIndex(AR, s, q));
    const atBay = (q     )          => atBayOf(sec, q);
    const atGround = (q     )          => there(q, 'ammo:at:' + sec.id + ':' + q.arm.j);
    /* on to the bay of its next visit (or, with no more, away with what it has) */
    const toBay = (k        )       => {
      offBay(AR, sec);
      let b = null; while (k < sec.visits.length && !(b = bayOf(AR, sec.visits[k].bay))) k++;
      if (!b) { sec.v = sec.visits.length; sec.trip++; go('carry'); return; }
      sec.v = k; sec.bay = b.id; b.secs.push(sec); go('wait');
    };
    switch (sec.state) {
      case 'wait': {
        if (!bay || !v) { toBay(sec.v); break; }
        if (bay.secs[0] === sec) go('tobay');
        break;
      }
      case 'tobay': {
        if (!bay || !v) { toBay(sec.v); break; }
        const here = up.filter(atBay);
        /* the draw is its commander's; after a little, the first man of it who is there */
        const who = here.includes(sec.cmd) ? sec.cmd : here.length && now - sec.since > ARM.late ? here[0] : null;
        if (!who) {
          /* nobody of it is at the bay: a section behind that has a man there goes first */
          if (!here.length && now - sec.since > ARM.late) {
            const k = bay.secs.findIndex((s     , i        ) => i > 0 && s.men.some((q     ) => able(sim, q) && atBayOf(s, q)));
            if (k > 0) {
              bay.secs.splice(0, 1); bay.secs.splice(k, 0, sec);
              AR.log.push({ t: +now.toFixed(2), kind: 'passed', sec: sec.id, bay: bay.id, by: bay.secs[0].id, why: 'nobody of it at the bay' });
              for (const s of bay.secs) for (const q of s.men) prod(q);
              go('wait');
            }
          }
          break;
        }
        if (who !== sec.cmd || sec.men[0] !== who) { sec.cmd = who; sec.men.splice(sec.men.indexOf(who), 1); sec.men.unshift(who); }
        /* (the voucher is read through once, at the first bay; each bay's boxes are counted out the first time round) */
        sec.issueS = (sec.trip === 0 ? (sec.v === 0 ? ARM.voucher : 0) + ARM.count * v.boxes : 0) * hands(sim, unitOf(sim, who));
        if (sec.times['bay:' + bay.id] == null) sec.times['bay:' + bay.id] = +now.toFixed(2);
        go('issue');
        break;
      }
      case 'issue': {
        if (!bay || !up.includes(sec.cmd)) { go('tobay'); break; }           /* the man drawing was taken off: another */
        if (now - sec.since < sec.issueS) break;
        sec.liftS = ARM.lift * v.boxes / sec.trips;
        if (sec.trip === 0) { const cu = unitOf(sim, sec.cmd); AR.log.push({ t: +now.toFixed(2), kind: 'bay', sec: sec.id, bay: bay.id, uid: cu.id, name: nameOf(sim, cu), men: sec.men.length, lines: v.lines, boxes: v.boxes, kg: v.kg, trips: sec.trips }); }
        go('lift');
        break;
      }
      case 'lift': {
        /* each man his boxes off the stack as he comes to it; a man not yet up is waited for a little */
        if (now - sec.since < sec.liftS) break;
        if (!up.every(atBay) && now - sec.since < sec.liftS + ARM.late) break;
        /* this bay's is off the stack: the bay is the next section's, and this one goes on */
        if (sec.v + 1 < sec.visits.length) toBay(sec.v + 1);
        else { offBay(AR, sec); sec.trip++; go('carry'); }
        break;
      }
      case 'carry': {
        /* to the ground. On the last trip each man begins as he gets there; before it, they go back together. */
        const on = up.filter(atGround);
        if (!on.length || (sec.trip < sec.trips && on.length < up.length && now - sec.since < sec.wait)) break;
        for (const q of on) { const u = unitOf(sim, q); if (u.routine) u.routine.carry = null; }
        if (sec.trip < sec.trips) toBay(0); else go('charge');
        break;
      }
      case 'charge': {
        let last = 0, all = true;
        for (const q of sec.men) {
          const u = unitOf(sim, q), L = lineOf(sim, u, true);
          let m = sec.m[q.unit];
          if (!m) {
            /* (a man whose first line is no longer his to draw, armed whole or handed in meanwhile, has done here) */
            if (!ammoDue(u)) m = sec.m[q.unit] = { items: [], k: 0, hf: 1, t: now, until: now, end: now, held: false };
            else if (up.includes(q) && atGround(q)) {
              /* he charges once he is on the ground with it */
              if (u.routine) u.routine.carry = null;
              m = sec.m[q.unit] = { items: ammoBegin(sim, u, L, sec.load), k: 0, hf: hands(sim, u), t: Math.max(q.arrived || now, sec.since), until: 0, end: null, held: false };
              m.until = m.t + (m.items.length ? m.items[0].s * m.hf : 0);
            } else { all = false; continue; }
          }
          if (m.end == null) {
            if (!(u.lifeArms && u.lifeArms.weapon === 'out' && u.lifeArms.ammo === 'part')) m.end = now;
            else if (!up.includes(q) || !atGround(q)) m.held = true;          /* taken from his work: it waits for him */
            else {
              /* (back at it, he begins again the thing that was in his hands) */
              if (m.held) { m.held = false; m.until = now + (m.k < m.items.length ? m.items[m.k].s * m.hf : 0); }
              while (m.end == null && now >= m.until) {
                if (m.k < m.items.length) { ammoGive(sim, u, m.items[m.k]); m.k++; }
                if (m.k < m.items.length) m.until += m.items[m.k].s * m.hf;
                else { m.end = m.until; const rec = ammoEnd(sim, u, L, +m.end.toFixed(2)); rec.sec = sec.id; rec.secs = +(m.end - m.t).toFixed(1); rec.hands = +m.hf.toFixed(3); }
              }
            }
          }
          if (m.end != null) last = Math.max(last, m.end); else all = false;
        }
        if (all) { sec.end = +last.toFixed(2); sectionEnd(sim, AR, sec, null); }
        break;
      }
    }
  }

  /* ---- what a man with a duty here wants to be doing (S.placeWants) --------------------------------------------------- */

  function armouryWant(           p     )      {
    const A = p.arm; if (!A) return null;
    const AR = this.armoury; if (!AR) return null;
    switch (A.duty) {
      case 'store': {
        const H = hatchOf(AR, A.hatch); if (!H) return null;
        const J = H.jobs.find((j     ) => j.by === p), n = J ? J.line.n : '';
        if (J && (J.state === 'fetch' || J.state === 'rack')) {
          const at = rackPoint(AR, J.line) || H.in, back = J.state === 'rack';
          return { key: 'arm:rack:' + H.id + ':' + J.line.uid, at, face: at.face, pose: 'work', plain: true, carry: back ? 'rifle' : null,
            doing: back ? 'storeman: number ' + n + '\'s weapon back to its rack' : 'storeman: to the racks for number ' + n };
        }
        if (H.store === p || !H.store) {
          const bringing = !!J && J.state === 'bring';
          return { key: 'arm:in:' + H.id, at: H.in, face: H.in.face, pose: 'stand', plain: true, carry: bringing ? 'rifle' : null,
            doing: bringing ? 'storeman: number ' + n + '\'s weapon to hatch ' + H.id : 'storeman at hatch ' + H.id };
        }
        if (J) return { key: 'arm:hand:' + H.id, at: H.hand, face: H.hand.face, pose: 'stand', plain: true, carry: J.state === 'bring' ? 'rifle' : null,
          doing: J.state === 'bring' ? 'storeman: number ' + n + '\'s weapon to the counter of hatch ' + H.id : 'storeman: taking number ' + n + '\'s weapon from the counter' };
        /* a fetcher with nothing to fetch: behind the counter, one beside another */
        let i = 0; for (const q of this.place.people) { if (q === p) break; if (q.arm && q.arm.duty === 'store' && String(q.arm.hatch) === H.id && q !== H.store) i++; }
        return { key: 'arm:back:' + H.id + ':' + i, at: { x: H.back.x + H.back.sx * i, y: H.back.y + H.back.sy * i }, face: H.back.face, pose: 'stand', plain: true, carry: null, doing: 'storeman at hatch ' + H.id + ': waiting for a number' };
      }
      case 'draw': {
        const H = hatchOf(AR, A.hatch); if (!H) return null;
        const u = this.unitById(p.unit), armed = !!u && !u.noFirearm;
        if (A.step === 'bay' && AR.open.bay) {
          const B = AR.open.bay;
          if (A.spot >= 0 && B.spots[A.spot]) { const sp = B.spots[A.spot]; return { key: 'arm:bay:' + A.spot, at: sp, face: sp.face, pose: 'stand', plain: true, armed, doing: 'at the unloading bay: clearing his weapon before he hands it in' }; }
          let i = 0; for (const q of B.list) { if (q === p) break; if (q.arm && q.arm.spot < 0) i++; }
          return { key: 'arm:bay:w' + i, at: filePoint(B.head, B.queue, i), face: B.head.face, pose: 'stand', plain: true, armed, doing: 'waiting his turn at the unloading bay' };
        }
        let k = H.file.indexOf(p);
        if (k < 0) {
          /* not yet in the file: his body's place behind it, and his own place in his body */
          k = H.file.length; let found = false;
          for (const G of H.groups) { const j = G.men.indexOf(p); if (j >= 0) { k += j; found = true; break; } k += G.men.length; }
          if (!found) return null;
        }
        return { key: 'arm:q:' + H.id + ':' + k, at: filePoint(H.out, H.queue, k), face: H.out.face, pose: 'stand', plain: true, armed,
          doing: k ? 'in the file at hatch ' + H.id + (A.mode === 'in' ? ', to hand his weapon in' : ', for his weapon') : 'at hatch ' + H.id + (A.mode === 'in' ? ': handing his weapon in' : ': drawing his weapon') };
      }
      case 'ammo': {
        const sec = AR.sections.find((s     ) => s.id === A.sec); if (!sec || sec.state === 'done') return null;
        if (sec.men.indexOf(p) < 0) return null;
        if (sec.state === 'carry' || sec.state === 'charge') {
          const at = groundSpot(sec, A.j), on = !!sec.m[p.unit];
          return { key: 'ammo:at:' + sec.id + ':' + A.j, at, face: at.face, pose: 'kneel', plain: true, armed: true, carry: on ? null : 'box',
            doing: on ? 'charging his magazines' : 'carrying the section\'s ammunition from bay ' + sec.bay };
        }
        const bay = bayOf(AR, sec.bay); if (!bay) return null;
        const k = bayIndex(AR, sec, p), has = sec.v > 0 || sec.trip > 0;
        return { key: 'ammo:bay:' + sec.id + ':' + bay.id + ':' + k, at: filePoint(bay.at, bay.queue, k), face: bay.at.face, pose: 'stand', plain: true, armed: true, carry: has ? 'box' : null,
          doing: p === sec.cmd && bay.secs[0] === sec ? 'at bay ' + bay.id + ': drawing his section\'s first line' : 'in the file at bay ' + bay.id + ' for the section\'s ammunition' };
      }
      case 'wait': {
        const u = this.unitById(p.unit);
        return { key: 'arm:wait:' + Math.round(A.at.x * 10) + ':' + Math.round(A.at.y * 10), at: A.at, face: A.at.face || 0, pose: 'stand', plain: true, armed: !!u && !u.noFirearm, doing: 'fallen in, waiting for the rest' };
      }
    }
    return null;
  }
  /* At the front of the list: a duty a man has been given comes before his day, as the field's does (airbaseWant).
     It answers only for a man with p.arm. */
  (S.placeWants || (S.placeWants = [])).unshift(armouryWant);

  /* ---- the step: four times a second, on the engine ---------------------------------------------------------------- */

  P.armouryStep = function (         )       {
    const AR = this.armoury; if (!AR) return;
    if (this.time >= AR.lookAt) { AR.lookAt = this.time + 1; reconcile(this, AR); }
    if (!this.place) return;                       /* the racks are any battle's; the walking is a place's */
    if (AR.open) {
      /* the storemen who can work, by hatch */
      const staff = new Map               ();
      for (const q of this.place.people) if (q.arm && q.arm.duty === 'store' && able(this, q)) { const k = String(q.arm.hatch); let a = staff.get(k); if (!a) staff.set(k, (a = [])); a.push(q); }
      bayStep(this, AR);
      for (const H of AR.open.hatches) hatchStep(this, AR, H, staff.get(H.id) || []);
    }
    for (const sec of AR.sections) if (sec.state !== 'done') sectionStep(this, AR, sec);
  };
  if (root.CinderEngine) {
    /* (after the one system that can kill a man in the step's end phase, so a file never serves a man shot that step) */
    root.CinderEngine.system({
      name: 'armoury.issue', reads: ['place', 'units', 'armoury'], writes: ['armoury', 'units.arms'], phase: 'end', every: .25, after: ['manpads.act'],
      when: (sim     ) => !!sim.armoury && ARM.on,
      run(sim     ) { sim.armouryStep(); },
    });
  }

  /* What the screens and the tests read. */
  P.armouryReport = function (         )      {
    const AR = this.armoury; if (!AR) return null;
    const hatch = (H     )      => ({ id: H.id, state: H.state, store: H.store ? H.store.unit : null, unmanned: H.unmanned, file: H.file.length, coming: H.groups.reduce((n        , G     ) => n + G.men.length, 0),
      weapons: H.jobs.length, served: H.served, aMinute: H.served > 1 && H.last > H.first ? +(H.served / ((H.last - H.first) / 60)).toFixed(2) : null });
    return { lines: AR.counts.lines, in: AR.counts.in, out: AR.counts.out, counts: AR.counts, scale: ARM.scale, faults: AR.racks.filter((L     ) => L.fault).map((L     ) => ({ n: L.n, uid: L.uid, fault: L.fault })),
      hatches: AR.open ? AR.open.hatches.map(hatch) : [], unloading: AR.open && AR.open.bay ? AR.open.bay.list.length : 0,
      bays: AR.point ? AR.point.bays.map((b     ) => ({ id: b.id, natures: b.natures, sections: b.secs.length })) : [],
      calls: AR.calls.map((c     ) => ({ id: c.id, mode: c.mode, t: c.t, n: c.n, done: c.done, end: c.end, skipped: c.skipped.length, refused: c.refused.length, lost: c.lost.slice(), absent: c.absent.slice() })),
      sections: AR.sections.map((s     ) => ({ id: s.id, state: s.state, t: s.t, end: s.end, why: s.why, men: s.men.length, bay: s.bay, bays: s.visits.map((v     ) => v.bay), draw: s.draw, times: s.times, lost: s.lost.slice(), absent: s.absent.slice() })) };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
