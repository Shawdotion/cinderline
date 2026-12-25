/* GENERATED from src/spawn-line.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The line 7.31 — say what to put on the field, in a sentence, and the battle makes it by its own ways.

   The field tools (sandbox.js P.adminSpawn, 6.3.1) put one thing at a click: a walker, a pack, an officer, one rifleman.
   The line takes a sentence instead, "100 walkers from the north toward the church", "a section of elite soldiers
   sneaking to here", "8 soldiers of random outfit against B", and reads it into the parts a placing needs: how many,
   what, how good, whose kit, whose side and against whom, from where, at or to where, doing what, and when. Each part
   is a chip the page shows (spawn-line-ui.js), so what was read is plain before anything is made, and each chip opens
   onto the whole of its part.

   THE READER (read). Words to parts, by tables, longest phrase first: "machine gunners" before "gunners", "north east"
   before "north". A preposition says what the next place or side is for: "from" a place they come from, "at" where
   they are put, "to", "toward", "into" where they are sent, "against" whom they fight, "for" whose they are. A verb of
   doing ("sneaking", "attacking") sends them, and a place straight after it is where. A number is a count, and so is a
   unit word ("a section", "a platoon", "a horde"); an explicit number wins over the unit's. What it cannot read it
   names, and does not guess.

   The tables are open (LINE.words): a later piece adds its own words and its own maker without changing the reader. A
   kind the battle cannot make yet is still read, and its chip says why it cannot be made (the house's way: the bring-in
   row greys what does not fit, with the reason).

   THE MAKER (P.spawnLine, below the reader) makes what was read by the battle's own makers: the infected by
   spawnInfected, men by newInfantry in sections of their own with an order through groupOrder (the same call the
   player's own orders go through), police by makeOfficer and makePatrolCar, vehicles by makeVehicle. Nothing is a
   stand-in, and nothing is made inside a step (the step frame's placement rule).

   READING BACK AND LATER (7.33, at the foot of the file). spawnLineDescribe says the field back as lines in the standard
   form, so describe, clear and the lines again rebuild it; spawnLineCommand runs one or many lines and the line's own
   words (describe, timers, cancel, "at 2:00 ...", "when ... then ..."); a line made later waits on the battle in
   sim.linePending and is made by an engine system, spawnLine.timers, when its time or condition comes. */
(function (root     ) {
  'use strict';

  /* ---- the tables ------------------------------------------------------------------------------------------- */

                                                                                                                                            
  /* Each row is a phrase and what it means. Multi-word phrases are written with single spaces; the reader turns
     hyphens and punctuation into spaces first, so "north-east" and "anti-tank" find "north east" and "anti tank". */
  const KINDS                   = [];
  const add = (words        , k      ) => { for (const w of words.split('|')) KINDS.push([w, k]); };
  /* The infected, by zombies.js's own kinds. */
  add('walker|walkers|zombie|zombies|infected|dead|undead|shambler|shamblers', { kind: 'walker', cls: 'infected', type: 'walker' });
  add('runner|runners|sprinter|sprinters|fast ones', { kind: 'runner', cls: 'infected', type: 'runner' });
  add('brute|brutes|big ones', { kind: 'brute', cls: 'infected', type: 'brute' });
  add('crawler|crawlers', { kind: 'crawler', cls: 'infected', type: 'crawler' });
  add('screamer|screamers', { kind: 'screamer', cls: 'infected', type: 'screamer' });
  add('bloater|bloaters', { kind: 'bloater', cls: 'infected', type: 'bloater' });
  /* Men, by the roles every army has (operations.js). A plain "soldiers" is a section as the battle makes one. */
  add('soldier|soldiers|men|troops|infantry|grunts|fighters|operators|commandos', { kind: 'soldiers', cls: 'men' });
  add('rifleman|riflemen', { kind: 'riflemen', cls: 'men', role: 'RIFLE' });
  add('machine gunner|machine gunners|machinegunner|machinegunners|gunner|gunners|mg|mgs', { kind: 'machine gunners', cls: 'men', role: 'MG' });
  add('anti tank man|anti tank men|anti tank|at team|at teams|rocket men|rocketmen|bazooka|bazookas', { kind: 'anti-tank men', cls: 'men', role: 'AT' });
  add('sniper|snipers|marksman|marksmen|sharpshooter|sharpshooters', { kind: 'marksmen', cls: 'men', role: 'MARKSMAN' });
  add('scout|scouts', { kind: 'scouts', cls: 'men', role: 'SCOUT' });
  add('medic|medics|corpsman|corpsmen', { kind: 'medics', cls: 'men', role: 'MEDIC' });
  add('engineer|engineers|sapper|sappers|pioneer|pioneers', { kind: 'engineers', cls: 'men', role: 'ENGINEER' });
  /* The police and the town (sandbox.js's own tools). */
  add('police car|police cars|patrol car|patrol cars|cop car|cop cars|squad car|squad cars', { kind: 'police cars', cls: 'police', role: 'PATROL', car: true });
  add('officer|officers|policeman|policemen|police|cop|cops|patrolman|patrolmen', { kind: 'officers', cls: 'police', role: 'PATROL' });
  add('sergeant|sergeants', { kind: 'sergeants', cls: 'police', role: 'SERGEANT' });
  add('civilian|civilians|person|people|townsperson|townspeople|townsfolk|locals|survivor|survivors', { kind: 'townspeople', cls: 'people' });
  /* Vehicles, by vehicles.js's classes. */
  add('tank|tanks|basilisk|basilisks|mbt|mbts', { kind: 'tanks', cls: 'vehicle', vehicle: 'tank' });
  add('carrier|carriers|apc|apcs|ifv|ifvs|kestrel|kestrels', { kind: 'carriers', cls: 'vehicle', vehicle: 'carrier' });
  add('utility vehicle|utility vehicles|car|cars|truck|trucks|utility|utilities|mule|mules|jeep|jeeps', { kind: 'utility vehicles', cls: 'vehicle', vehicle: 'utility' });
  add('gun truck|gun trucks|guntruck|guntrucks|technical|technicals|jackal|jackals', { kind: 'gun trucks', cls: 'vehicle', vehicle: 'guntruck' });
  add('recce|recce vehicle|recce vehicles|armoured car|armoured cars|armored car|armored cars|merlin|merlins', { kind: 'recce vehicles', cls: 'vehicle', vehicle: 'recce' });
  /* (The open road) the motorcycles (bikes.ts): a sportbike, and a dispatch rider's trail bike */
  add('motorcycle|motorcycles|motorbike|motorbikes|sportbike|sportbikes|superbike|superbikes|bike|bikes', { kind: 'sportbikes', cls: 'vehicle', vehicle: 'sportbike' });
  add('trail bike|trail bikes|trailbike|trailbikes|dirt bike|dirt bikes|dispatch rider|dispatch riders|despatch rider|despatch riders', { kind: 'trail bikes', cls: 'vehicle', vehicle: 'trailbike' });
  /* (At a word 7.373) The vehicles the battle has had and the line had no word for: the lorries, the medium tank, the
     four that swim, and the town's own. ("A lorry" had been a Mule, for want of one.) */
  add('lorry|lorries|troop lorry|troop lorries|cargo lorry|cargo lorries', { kind: 'lorries', cls: 'vehicle', vehicle: 'lorry' });
  add('field transport|field transports|transport truck|transport trucks', { kind: 'field transports', cls: 'vehicle', vehicle: 'truck' });
  add('medium tank|medium tanks|saker|sakers', { kind: 'medium tanks', cls: 'vehicle', vehicle: 'saker' });
  add('amphibious tractor|amphibious tractors|terrapin|terrapins|amtrac|amtracs', { kind: 'amphibious tractors', cls: 'vehicle', vehicle: 'terrapin' });
  add('amphibious tank|amphibious tanks|snapper|snappers', { kind: 'amphibious tanks', cls: 'vehicle', vehicle: 'snapper' });
  add('amphibious assault vehicle|amphibious assault vehicles|caiman|caimans|aav|aavs', { kind: 'amphibious assault vehicles', cls: 'vehicle', vehicle: 'caiman' });
  add('amphibious combat vehicle|amphibious combat vehicles|otter|otters|acv|acvs', { kind: 'amphibious combat vehicles', cls: 'vehicle', vehicle: 'otter' });
  add('saloon|saloons|family car|family cars|civilian car|civilian cars', { kind: 'saloons', cls: 'vehicle', vehicle: 'saloon' });
  add('van|vans|panel van|panel vans', { kind: 'vans', cls: 'vehicle', vehicle: 'van' });
  /* (At a word 7.373) Men who come by parachute: soldiers as any others, said by how they arrive, and dropped by the
     battle's own drop (paratroopers.ts). A plain "paratroopers" is a stick on static lines; "free fallers" leave high
     and open low. Any men can be dropped: "8 elite medics dropping on the church". */
  add('paratrooper|paratroopers|para|paras|parachutist|parachutists|jumper|jumpers|airborne soldiers|airborne troops|airborne infantry|airborne', { kind: 'paratroopers', cls: 'men', drop: 'line' });
  add('free faller|free fallers|freefaller|freefallers|halo jumper|halo jumpers|halo team|halo teams|skydiver|skydivers', { kind: 'free fallers', cls: 'men', drop: 'halo' });
  /* Loads dropped to them: each a crate under its own canopy, an ammunition point where it comes to rest. ("A load of
     walkers" and "loads of men" are still a count's filler, so a load is not said by that word alone.) */
  add('supply drop|supply drops|supplies|resupply|resupply drop|resupply drops|bundle|bundles|ammunition drop|ammunition drops|ammo drop|ammo drops|container|containers|dropped load|dropped loads', { kind: 'supply drops', cls: 'load', drop: 'bundle' });
  /* Loose things (things.ts), as the Lab puts them down: nobody's, with a weight, to be carried, stood behind or knocked over. */
  add('crate|crates|box|boxes', { kind: 'crates', cls: 'thing', thing: 'crate' });
  add('sandbag|sandbags', { kind: 'sandbags', cls: 'thing', thing: 'sandbag' });
  add('drum|drums|barrel|barrels|oil drum|oil drums', { kind: 'drums', cls: 'thing', thing: 'drum' });
  add('heavy crate|heavy crates|chest|chests', { kind: 'heavy crates', cls: 'thing', thing: 'chest' });
  add('shape|shapes|random shape|random shapes', { kind: 'shapes', cls: 'thing', thing: 'shape' });
  /* (Each hand) shapes to be held at any point and thrown (solids.ts): the regular solids by name, a Kepler star, and
     sticks and branches as a tree lets them fall */
  add('tetrahedron|tetrahedra|tetrahedrons', { kind: 'tetrahedra', cls: 'thing', thing: 'tetra' });
  add('cube|cubes', { kind: 'cubes', cls: 'thing', thing: 'cube' });
  add('octahedron|octahedra|octahedrons', { kind: 'octahedra', cls: 'thing', thing: 'octa' });
  add('dodecahedron|dodecahedra|dodecahedrons', { kind: 'dodecahedra', cls: 'thing', thing: 'dodeca' });
  add('icosahedron|icosahedra|icosahedrons', { kind: 'icosahedra', cls: 'thing', thing: 'icosa' });
  add('solid|solids|regular solid|regular solids|platonic solid|platonic solids', { kind: 'solids', cls: 'thing', thing: 'solid' });
  add('star|stars|kepler star|kepler stars|stellated dodecahedron|stellated dodecahedra', { kind: 'stars', cls: 'thing', thing: 'star' });
  add('stick|sticks', { kind: 'sticks', cls: 'thing', thing: 'stick' });
  add('branch|branches|bough|boughs', { kind: 'branches', cls: 'thing', thing: 'branch' });
  /* (Small things in the hand) what a man takes in one hand and juggles with, and tables with a set of it laid out (hand-props.ts) */
  add('ball|balls|juggling ball|juggling balls', { kind: 'balls', cls: 'thing', thing: 'ball' });
  add('bottle|bottles|beer bottle|beer bottles|glass bottle|glass bottles|empty bottle|empty bottles', { kind: 'beer bottles', cls: 'thing', thing: 'bottle' });
  add('knife|knives|combat knife|combat knives', { kind: 'knives', cls: 'thing', thing: 'knife' });
  add('hatchet|hatchets', { kind: 'hatchets', cls: 'thing', thing: 'hatchet' });
  add('table|tables', { kind: 'tables', cls: 'thing', thing: 'table' });
  add('juggling table|juggling tables|juggler s table|table for juggling', { kind: 'juggling tables', cls: 'thing', thing: 'table:juggle' });
  add('table of solids|tables of solids|table with solids|table of regular solids|table of shapes', { kind: 'tables of solids', cls: 'thing', thing: 'table:solids' });
  add('table of bottles|tables of bottles|table with bottles|table of beer bottles|tables of beer bottles', { kind: 'tables of bottles', cls: 'thing', thing: 'table:bottles' });
  add('table of knives|tables of knives|table with knives', { kind: 'tables of knives', cls: 'thing', thing: 'table:knives' });
  add('mixed table|mixed tables|table of things|table with things', { kind: 'mixed tables', cls: 'thing', thing: 'table:mixed' });
  /* The air: read, so the line can say plainly why not yet. */
  add('spitfire|spitfires|fighter plane|fighter planes', { kind: 'spitfire', cls: 'air', type: 'spitfire' });
  add('jet|jets|strike jet|strike jets|bomber|bombers', { kind: 'jet', cls: 'air', type: 'jet' });
  add('gunship|gunships|helicopter|helicopters|helo|helos|chopper|choppers', { kind: 'gunship', cls: 'air', type: 'gunship' });

  /* How good, as the centre his skills are drawn round (talent.js startSkills: 0.2 a man with no training, 0.92 the
     most the depot's best are trained to). Each man's own talent still sets where his skills fall about it, and caps
     them, so "elite" is each man trained as far as he can be taken, not every man the same. */
  const GRADES                             = [];
  const grade = (words        , key        , t        ) => { for (const w of words.split('|')) GRADES.push([w, key, t]); };
  grade('untrained|raw|unarmed civilians|armed civilians', 'untrained', 0.2);
  grade('green|recruit|recruits|conscript|conscripts|rookie|rookies', 'recruit', 0.32);
  grade('trained|regular|regulars', 'trained', 0.48);
  grade('seasoned|experienced|hardened', 'seasoned', 0.62);
  grade('veteran|veterans|vet|vets', 'veteran', 0.76);
  grade('elite|crack|special forces|sf|tier one|best', 'elite', 0.9);

  /* Whose kit: an army of factions.js, or one drawn for each man. */
  const OUTFITS                     = [];
  const outfit = (words        , key        ) => { for (const w of words.split('|')) OUTFITS.push([w, key]); };
  outfit('random outfit|random outfits|mixed outfit|mixed outfits|random kit|mixed kit|odd kit|all sorts|any army|random army|random armies|mixed armies', 'random');
  outfit('compact|morland|morland compact|coalition', 'coalition');
  outfit('zarechye|federation', 'federation');
  outfit('fifth|the fifth|legion', 'legion');
  outfit('whistle|the whistle|militia|militiamen', 'militia');
  outfit('meridian|contractors|contractor|pmc|mercenaries|mercs', 'meridian');
  outfit('establishment|the establishment|baseline', 'baseline');

  /* Doing what: the player's own orders (ai-orders.js), and sneaking, which is a move made unseen. */
  const DOING                     = [];
  const doing = (words        , key        ) => { for (const w of words.split('|')) DOING.push([w, key]); };
  doing('sneak|sneaking|sneaks|creep|creeping|stalk|stalking|infiltrate|infiltrating|slip|slipping|slink|slinking|sneaking in|creeping in', 'sneak');
  doing('attack|attacking|attacks|assault|assaulting|storm|storming|take|taking|raid|raiding|clear|clearing|hit|hitting', 'assault');
  doing('flank|flanking', 'flank');
  doing('rush|rushing|charge|charging|run|running|sprint|sprinting', 'rush');
  doing('hold|holding|defend|defending|dig in|digging in|guard|guarding', 'hold');
  doing('suppress|suppressing|pin|pinning|base of fire', 'suppress');
  doing('going|go|going to|heading|heading to|head|head to|walking|walk|walk to|walking to|marching|march|marching on|moving|move|moving to|move to|making for|coming|coming to|coming at|wandering', 'move');

  /* Whose side. A is the side the player is on (team 0), B the other (team 1). */
  const SIDES                  = [];
  const side = (words        , v     ) => { for (const w of words.split('|')) SIDES.push([w, v]); };
  side('a|blue|side a|team a|us|ours|our side|our men|friendly|friendlies|allies', 0);
  side('b|red|side b|team b|them|theirs|their side|enemy|the enemy|enemies|hostile|hostiles|opfor', 1);
  side('the infected|infected|the horde|horde|walkers|zombies|the dead|the walkers|the zombies', 'infected');
  side('everyone|everybody|anyone|anybody|all|all sides|both sides|every side|the lot', 'everyone');

  const COMPASS                           = {
    'north': [0, -1], 'south': [0, 1], 'east': [1, 0], 'west': [-1, 0],
    'north east': [1, -1], 'north west': [-1, -1], 'south east': [1, 1], 'south west': [-1, 1],
    'northeast': [1, -1], 'northwest': [-1, -1], 'southeast': [1, 1], 'southwest': [-1, 1],
    'n': [0, -1], 's': [0, 1], 'e': [1, 0], 'w': [-1, 0], 'ne': [1, -1], 'nw': [-1, -1], 'se': [1, 1], 'sw': [-1, 1],
  };
  const EDGE_NAME                         = { n: 'north', s: 'south', e: 'east', w: 'west', ne: 'north east', nw: 'north west', se: 'south east', sw: 'south west', northeast: 'north east', northwest: 'north west', southeast: 'south east', southwest: 'south west' };

  const NUM                         = {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
    fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, eighty: 80, hundred: 100, 'a hundred': 100,
    'a dozen': 12, dozen: 12, 'a couple': 2, 'a couple of': 2, 'a pair': 2, 'a pair of': 2, 'a few': 3, few: 3,
    'a handful': 5, 'a handful of': 5, 'a lone': 1, lone: 1, single: 1, 'a single': 1, a: 1, an: 1, some: 4, several: 5,
  };
  /* A unit is a count and says how the men are grouped. */
  const UNITS                                              = {
    'fire team': { n: 4, unit: 'fire team' }, team: { n: 4, unit: 'fire team' }, patrol: { n: 4, unit: 'patrol' },
    section: { n: 8, unit: 'section' }, squad: { n: 8, unit: 'section' }, stick: { n: 8, unit: 'section' },
    platoon: { n: 30, unit: 'platoon' }, company: { n: 90, unit: 'company' },
    pack: { n: 8, unit: 'pack' }, crowd: { n: 30, unit: 'crowd' }, mob: { n: 30, unit: 'crowd' }, swarm: { n: 60, unit: 'horde' },
    horde: { n: 100, unit: 'horde' }, 'great horde': { n: 400, unit: 'horde' }, column: { n: 3, unit: 'column' }, convoy: { n: 3, unit: 'column' },
  };
  const TIME_UNIT                         = { s: 1, sec: 1, secs: 1, second: 1, seconds: 1, m: 60, min: 60, mins: 60, minute: 60, minutes: 60 };
  /* (At a word 7.373) How they arrive by air. The verb "drop" alone stays a word for putting ("drop 10 walkers here").
     A soft word ("dropping", "by parachute") says only that they come by air, and leaves a way already said: "free
     fallers dropping on the church" are still in free fall. */
  const DROPS                  = [];
  const drop = (words        , v     ) => { for (const w of words.split('|')) DROPS.push([w, v]); };
  drop('dropping|dropped|air dropped|airdropped|parachuting|parachuted|by parachute|jumping', { drop: 'line', soft: true });
  drop('by static line|on static lines|on a static line|static line|static lines', { drop: 'line' });
  drop('by free fall|in free fall|free fall|freefall|by freefall|free falling|halo|by halo|high altitude low opening', { drop: 'halo' });
  drop('by high opening|high opening|opening high|haho|by haho|high altitude high opening', { drop: 'haho' });
  drop('by hand|no aircraft|with no aircraft|without an aircraft|without aircraft|from a balloon|let go', { hand: true });
  /* A height is said in metres or feet ("from 300 m", "at 1000 ft") and kept in metres. */
  const LEN_UNIT                         = { m: 1, metre: 1, metres: 1, meter: 1, meters: 1, ft: 0.3048, foot: 0.3048, feet: 0.3048, km: 1000 };
  const DROP_NAME                         = { line: 'by static line', halo: 'in free fall, opening low', haho: 'opening high', vehicle: 'on a platform', bundle: 'under a cargo canopy' };
  /* Words that carry nothing a placing needs. */
  const FILLER = new Set(['spawn', 'put', 'place', 'send', 'bring', 'make', 'add', 'drop', 'give', 'me', 'of', 'the', 'and', 'with', 'who', 'are', 'is', 'that', 'which', 'them', 'they', 'in', 'into', 'please', 'some', 'lot', 'lots', 'load', 'loads', 'bunch', 'group', 'groups', 'squad', 'kit', 'outfit', 'dressed', 'wearing', 'armed', 'side', 'team', 'on', 'it', 'way', 'all', 'his', 'her', 'their', 'own', 'its', 'just', 'now', 'right', 'then']);
  const PREP                         = {
    from: 'from', at: 'at', near: 'at', by: 'at', over: 'at', around: 'at', round: 'at', beside: 'at', behind: 'at', in: 'at',
    to: 'to', toward: 'to', towards: 'to', into: 'to', onto: 'to', on: 'to', for: 'for', against: 'against', versus: 'against', vs: 'against', fighting: 'against', hunting: 'against',
    with: 'with', every: 'every', after: 'in',
  };
  const PLACE_WORDS                      = {
    here: { here: true }, there: { here: true }, cursor: { here: true }, 'this spot': { here: true }, 'this point': { here: true }, 'the click': { here: true },
    centre: { centre: true }, center: { centre: true }, middle: { centre: true }, 'the centre': { centre: true }, 'the center': { centre: true }, 'the middle': { centre: true },
    'the enemy': { side: 1 }, 'enemy lines': { side: 1 }, 'their lines': { side: 1 }, 'the enemy lines': { side: 1 },
    'our lines': { side: 0 }, 'our men': { side: 0 }, 'us': { side: 0 }, 'the hq': { hq: true }, hq: { hq: true }, headquarters: { hq: true },
  };

  const LINE      = {
    kinds: KINDS, grades: GRADES, outfits: OUTFITS, doing: DOING, sides: SIDES, compass: COMPASS, numbers: NUM, units: UNITS, drops: DROPS, dropName: DROP_NAME,
    /* The section templates of operations.js, by what the men are for: a sneaking party is a recce party. */
    templates: {
      ASSAULT: ['RIFLE', 'RIFLE', 'MG', 'AT', 'MEDIC', 'RIFLE', 'RIFLE', 'RIFLE'],
      RECON: ['SCOUT', 'SCOUT', 'MARKSMAN', 'RIFLE', 'MEDIC', 'AT', 'SCOUT', 'RIFLE'],
      SUPPORT: ['MG', 'MG', 'RIFLE', 'MARKSMAN', 'MEDIC', 'AT', 'RIFLE', 'RIFLE'],
      PIONEER: ['ENGINEER', 'ENGINEER', 'RIFLE', 'MG', 'MEDIC', 'AT', 'RIFLE', 'RIFLE'],
    },
    sectionMax: 8,
    makers: {}                       ,
    /* Scenes: name -> { about, example, run(sim, args, ctx) -> { said } | { error } }. Anyone may add one. */
    scenes: {}                       ,
    /* The developer switch. Setters, scenes and code are test-bed lines: they are refused until it is on, and a battle
       that has had one is marked as the field tools mark theirs (adminUsed, adminLog), so a test bed is never taken
       for the battle a player sees. */
    dev: { on: false },
  };

  /* ---- the reader --------------------------------------------------------------------------------------------- */

  /* A phrase table as a map from its first word to its rows, longest first, so the scan tries "machine gunners"
     before "machine" at the same place. */
  function index(rows                 )                                 {
    const m = new Map                           ();
    for (const [w, v] of rows) { const t = w.split(' '); if (!m.has(t[0])) m.set(t[0], []); m.get(t[0]) .push([t, v]); }
    for (const list of m.values()) list.sort((a, b) => b[0].length - a[0].length);
    return m;
  }
  function longest(tok          , i        , m                                )                                 {
    const list = m.get(tok[i]); if (!list) return null;
    for (const [t, v] of list) { let ok = true; for (let j = 0; j < t.length; j++) if (tok[i + j] !== t[j]) { ok = false; break; } if (ok) return { len: t.length, v }; }
    return null;
  }
  const rowsOf = (o                     )                  => Object.keys(o).map(k => [k, o[k]]                 );
  let built      = null, builtKey = '';
  function tables(ctx     )      {
    const names                  = (ctx && ctx.places || []).flatMap((p     ) => (p.names || [p.name]).filter(Boolean).map((n        ) => [clean(n).join(' '), p]                 ));
    const F = root.CinderSim && root.CinderSim.Simulation && root.CinderSim.Simulation.factions;
    if (F) for (const k in F) if (!OUTFITS.some(o => o[1] === k)) { outfit(k, k); if (F[k].name) outfit(clean(F[k].name).join(' '), k); }
    const key = KINDS.length + ':' + GRADES.length + ':' + OUTFITS.length + ':' + DOING.length + ':' + SIDES.length + ':' + DROPS.length + ':' + names.map(n => n[0]).join(',');
    if (built && builtKey === key) return built;
    builtKey = key;
    built = {
      kinds: index(KINDS), grades: index(GRADES.map(g => [g[0], { key: g[1], t: g[2] }]                 )), outfits: index(OUTFITS), doing: index(DOING), drops: index(DROPS),
      sides: index(SIDES), compass: index(rowsOf(COMPASS)), numbers: index(rowsOf(NUM)), units: index(rowsOf(UNITS)),
      places: index(rowsOf(PLACE_WORDS).concat(names.map(([n, p]) => [n, { named: p }]                 ))),
    };
    return built;
  }
  function clean(s        )           {
    return String(s || '').toLowerCase().replace(/(\d)([a-z])/g, '$1 $2').replace(/[^a-z0-9.\s]/g, ' ').replace(/\.(?!\d)/g, ' ').split(/\s+/).filter(Boolean);
  }

  /* read(text, ctx) -> { spec, chips, unread, why }
     ctx.places: [{ name | names, x, y }] the map's own named places, read as places ("the church", "the bridge").
     spec: { n, unit, kind, cls, role, type, vehicle, car, grade, training, outfit, side, against, from, at, to, doing,
             delay, every, roles } with a place as { here } | { edge, dir } | { centre } | { side } | { hq } | { named }. */
  /* A value written after "=": a number, true or false, a point ("412,300"), or the words as written. */
  function value(v        )      {
    if (/^-?\d*\.?\d+$/.test(v)) return +v;
    if (v === 'true' || v === 'false') return v === 'true';
    const m = v.match(/^(-?\d*\.?\d+),(-?\d*\.?\d+)$/);
    if (m) return { x: +m[1], y: +m[2] };
    return v;
  }
  /* The standard keys: written as key=value they are the line's own parts ("8 soldiers side=1 at=412,300"), the form
     a line can be kept in exactly. Any other key is passed through untouched (spec.args) to whatever makes the line:
     a setter on a man's record, a scene's argument. So a new word never needs the reader changed. */
  const STD = new Set(['n', 'side', 'against', 'at', 'to', 'from', 'doing', 'grade', 'outfit', 'drop', 'height', 'rig', 'hand']);
  function stdPart(spec     , k        , v     )       {
    if (k === 'n') spec.n = Math.max(1, Math.round(+v || 1));
    /* (At a word 7.373) by air: the way (line, halo, haho), the height over the drop zone (m), the rig by its name in
       the canopies' catalogue, and whether an aircraft carries them at all */
    else if (k === 'drop') { const t = String(v).toLowerCase(); spec.drop = t === 'halo' || t === 'haho' ? t : 'line'; delete spec.dropSoft; }
    else if (k === 'height') { if (+v > 0) spec.height = Math.round(+v); }
    else if (k === 'rig') spec.rig = String(v).toLowerCase();
    else if (k === 'hand') { if (v === true || v === 1 || v === 'yes' || v === 'true') spec.hand = true; else delete spec.hand; }
    else if (k === 'side' || k === 'against') { const t = String(v).toLowerCase(); spec[k] = t === '0' || t === 'a' || t === 'blue' ? 0 : t === '1' || t === 'b' || t === 'red' ? 1 : t; }
    else if (k === 'at' || k === 'to' || k === 'from') {
      if (v && typeof v === 'object') spec[k] = { pt: v };
      else { const t = clean(String(v)).join(' '), d = COMPASS[t]; spec[k] = d ? { edge: EDGE_NAME[t] || t, dir: d } : t === 'here' ? { here: true } : t === 'centre' || t === 'center' ? { centre: true } : { word: t }; }
    } else if (k === 'grade') { const g = GRADES.find(r => r[0] === String(v).toLowerCase() || r[1] === String(v).toLowerCase()); if (g) { spec.grade = g[1]; spec.training = g[2]; } }
    else if (k === 'doing') spec.doing = String(v).toLowerCase().replace(/^move:/, '');
    else if (k === 'outfit') spec.outfit = String(v).toLowerCase();
  }
  function read(text        , ctx      )      {
    let src = String(text || '');
    const pre      = {};
    /* Code: "do { ... }" to the end of the line, run between steps with the battle in hand (developer switch). */
    const dm = src.match(/(?:^|[\s\u00b7;])do\s*\{([\s\S]*)\}\s*$/);
    if (dm) { pre.code = dm[1].trim(); src = src.slice(0, dm.index); }
    /* key=value, before anything else: the reader's own cleaning would take the "=" apart. */
    src = src.replace(/([A-Za-z_][\w.]*)\s*=\s*("([^"]*)"|'([^']*)'|[^\s]+)/g, (_m        , k        , v        , q1         , q2         ) => {
      const val = q1 != null ? q1 : q2 != null ? q2 : value(v);
      if (STD.has(k.toLowerCase())) (pre.std || (pre.std = [])).push([k.toLowerCase(), val]); else (pre.args || (pre.args = {}))[k] = val;
      return ' ';
    });
    const T = tables(ctx || {}), tok = clean(src);
    /* A scene: "scene <name> ..." names a function in LINE.scenes; what is left are its arguments (key=value above, and
       a bare word is a flag: "night"). */
    if (tok[0] === 'scene') {
      const spec      = { scene: tok[1] || '', args: pre.args || {} };
      for (const w of tok.slice(2)) spec.args[w] = true;
      if (pre.std) for (const [k, v] of pre.std) spec.args[k] = v;
      if (pre.code != null) spec.code = pre.code;
      return { spec, chips: chips(spec), unread: [], why: spec.scene ? '' : 'Say which scene: "scene clear side=B".' };
    }
    const spec      = {}, unread           = [];
    let role                = null, i = 0, withRoles                                = null, pendingN                = null;
    const place = (at        )                                 => {
      let j = at; if (tok[j] === 'the' && !longest(tok, j, T.places)) j++;
      const c = longest(tok, j, T.compass);
      if (c) { const name = EDGE_NAME[tok.slice(j, j + c.len).join(' ')] || tok.slice(j, j + c.len).join(' '); const edge = tok[j + c.len] === 'edge' || tok[j + c.len] === 'side' ? 1 : 0; return { len: j - at + c.len + edge, v: { edge: name, dir: c.v } }; }
      const p = longest(tok, j, T.places); if (p) return { len: j - at + p.len, v: p.v };
      return null;
    };
    const setPlace = (slot        , v     ) => { spec[slot] = v; };
    while (i < tok.length) {
      const w = tok[i];
      /* When: "in 30 s", "after 2 min", "every 90 seconds". */
      if ((w === 'in' || w === 'after' || w === 'every') && /^\d+(\.\d+)?$/.test(tok[i + 1] || '') && TIME_UNIT[tok[i + 2]] != null) {
        const s = +tok[i + 1] * TIME_UNIT[tok[i + 2]]; if (w === 'every') spec.every = s; else spec.delay = s; i += 3; continue;
      }
      if (w === 'every' && TIME_UNIT[tok[i + 1]] != null) { spec.every = TIME_UNIT[tok[i + 1]]; i += 2; continue; }
      /* (At a word 7.373) How they arrive by air: "dropping", "by parachute", "by free fall", "by hand". A place straight
         after it is the drop zone ("dropping on the church", "parachuting into the farm"). */
      const dr = longest(tok, i, T.drops);
      if (dr) {
        if (dr.v.hand) spec.hand = true;
        else if (!(dr.v.soft && spec.drop)) { spec.drop = dr.v.drop; spec.dropSoft = !!dr.v.soft; }
        i += dr.len;
        const pre = PREP[tok[i]] === 'to' || PREP[tok[i]] === 'at' ? 1 : 0, pl = place(i + pre);
        if (pl && (pre || !pl.v.edge)) { spec.at = pl.v; i += pre + pl.len; }
        role = null; continue;
      }
      /* A height: "from 300 m", "at 1000 ft" (a drop's, over its drop zone; a loose thing's, over the ground). */
      if ((w === 'from' || w === 'at') && /^\d+(\.\d+)?$/.test(tok[i + 1] || '') && LEN_UNIT[tok[i + 2]] != null) { spec.height = Math.round(+tok[i + 1] * LEN_UNIT[tok[i + 2]]); i += 3; continue; }
      /* A preposition: what the next place or side is for. */
      if (PREP[w] && !(w === 'in' && longest(tok, i, T.doing))) {
        const p = PREP[w];
        if (p === 'with') { role = 'with'; withRoles = withRoles || {}; i++; continue; }
        if (p === 'from' || p === 'at' || p === 'to') { const pl = place(i + 1); if (pl) { setPlace(p, pl.v); if (p === 'to' && !spec.doing) spec.doing = 'move'; i += 1 + pl.len; role = null; continue; } }
        if (p === 'against' || p === 'for') {
          let j = i + 1; if (tok[j] === 'the' && !longest(tok, j, T.sides)) j++;
          const sd = longest(tok, j, T.sides);
          if (sd) { if (p === 'against') spec.against = sd.v; else spec.side = sd.v; i = j + sd.len; role = null; continue; }
          const k = longest(tok, j, T.kinds);
          if (k && p === 'against') { spec.against = k.v.cls === 'infected' ? 'infected' : 1; i = j + k.len; continue; }
          if (p === 'for') { const pl = place(i + 1); if (pl) { setPlace('to', pl.v); if (!spec.doing) spec.doing = 'move'; i += 1 + pl.len; continue; } }
        }
        if (p === 'every') { i++; continue; }
        role = p; i++; continue;
      }
      /* A count: digits, number words, or a unit ("a section of", "a horde of"). */
      if (/^\d+$/.test(w)) { if (role === 'with') pendingN = +w; else spec.n = +w; i++; continue; }
      const u = longest(tok, i + (w === 'a' || w === 'an' ? 1 : 0), T.units);
      if (u && !longest(tok, i, T.kinds)) { const skip = (w === 'a' || w === 'an' ? 1 : 0) + u.len; if (spec.n == null || spec.nFromUnit) { spec.n = u.v.n; spec.nFromUnit = true; } spec.unit = u.v.unit; i += skip; continue; }
      const nw = longest(tok, i, T.numbers);
      if (nw) {
        /* "a", "an" and "some" are a count only before what is counted ("a medic", "some elite men"); elsewhere
           ("a lot") they are nothing. A number word is always a count. */
        const after = i + nw.len, soft = w === 'a' || w === 'an' || w === 'some';
        const before = !!(longest(tok, after, T.kinds) || longest(tok, after, T.grades) || longest(tok, after, T.outfits));
        if (!soft || before) {
          if (role === 'with') pendingN = nw.v;
          else if (spec.n == null || spec.nFromUnit) { spec.n = nw.v; spec.nFromUnit = false; }
          i = after; continue;
        }
      }
      /* What. After "with", a role is part of the mix ("with 2 mgs and a medic"); a car is an officer's own. */
      const k = longest(tok, i, T.kinds);
      if (k) {
        if (role === 'with' && (spec.kind || k.v.cls === 'men' && k.v.role)) {
          if (k.v.cls === 'men' && k.v.role) { withRoles [k.v.role] = (withRoles [k.v.role] || 0) + (pendingN || 1); pendingN = null; }
          else if (spec.cls === 'police' && (k.v.vehicle || k.v.car)) spec.car = true;
          else unread.push(tok.slice(i, i + k.len).join(' '));
          i += k.len; continue;
        }
        if (role === 'against' || role === 'for') { if (role === 'against') spec.against = k.v.cls === 'infected' ? 'infected' : 1; role = null; i += k.len; continue; }
        /* (a way by air said outright before the kind is kept; a soft one gives way to the kind's own) */
        if (!spec.kind) { const said = spec.drop && !spec.dropSoft ? spec.drop : null; Object.assign(spec, k.v); if (said && k.v.cls === 'men') spec.drop = said; }
        else if (spec.kind !== k.v.kind) unread.push(tok.slice(i, i + k.len).join(' '));
        i += k.len; continue;
      }
      const g = longest(tok, i, T.grades); if (g) { spec.grade = g.v.key; spec.training = g.v.t; i += g.len; continue; }
      const o = longest(tok, i, T.outfits); if (o) { spec.outfit = o.v; i += o.len; continue; }
      const d = longest(tok, i, T.doing);
      if (d) {
        if (d.v !== 'move' || !spec.doing) spec.doing = d.v;
        i += d.len;
        /* "attacking the farm", "sneaking to here": a place straight after the verb is where. */
        const pl = place(i + (PREP[tok[i]] === 'to' || PREP[tok[i]] === 'at' ? 1 : 0));
        if (pl && !(PREP[tok[i]] === 'from')) { spec[spec.doing === 'hold' && PREP[tok[i]] !== 'to' ? 'at' : 'to'] = pl.v; i += pl.len + (PREP[tok[i]] === 'to' || PREP[tok[i]] === 'at' ? 1 : 0); }
        continue;
      }
      /* A place with no preposition: "100 walkers north" is where they are put. */
      if (role === 'from' || role === 'at' || role === 'to') { const pl = place(i); if (pl) { setPlace(role, pl.v); i += pl.len; role = null; continue; } }
      const sd = longest(tok, i, T.sides);
      if (sd && role === 'against') { spec.against = sd.v; i += sd.len; role = null; continue; }
      if (sd && sd.len > 1 || sd && (w === 'blue' || w === 'red' || w === 'enemy' || w === 'hostile' || w === 'hostiles' || w === 'friendly')) { spec.side = sd.v; i += sd.len; continue; }
      if (w === 'indiscriminately' || w === 'indiscriminate' || w === 'anybody' || w === 'everyone') { spec.against = 'everyone'; i++; continue; }
      if (FILLER.has(w)) { i++; continue; }
      /* A place said with no preposition ("here", "the church"): where they are sent if they were told to do
         something, and otherwise where they are put. A bare compass word is not taken: "north" alone could be either. */
      const pl = place(i);
      if (pl && !pl.v.edge) { setPlace(spec.doing && !spec.to ? 'to' : !spec.at ? 'at' : 'to', pl.v); i += pl.len; role = null; continue; }
      unread.push(w); i++;
    }
    delete spec.nFromUnit;
    if (pre.std) for (const [k, v] of pre.std) stdPart(spec, k, v);
    if (pre.args) spec.args = pre.args;
    if (pre.code != null) spec.code = pre.code;
    if (spec.at && spec.at.word) { const pl = longest(clean(spec.at.word), 0, T.places); spec.at = pl ? pl.v : spec.at; }
    if (spec.to && spec.to.word) { const pl = longest(clean(spec.to.word), 0, T.places); spec.to = pl ? pl.v : spec.to; }
    if (withRoles && Object.keys(withRoles).length) spec.roles = withRoles;
    /* "A platoon of veterans", "ten of the Whistle": men, said by what they are. "A horde from the west": the dead. */
    if (!spec.kind) {
      const menUnit = spec.unit === 'section' || spec.unit === 'platoon' || spec.unit === 'company' || spec.unit === 'fire team' || spec.unit === 'patrol';
      if (menUnit || spec.grade || spec.outfit || spec.roles) Object.assign(spec, { kind: 'soldiers', cls: 'men' });
      else if (spec.unit === 'horde' || spec.unit === 'pack' || spec.unit === 'crowd') Object.assign(spec, { kind: 'walker', cls: 'infected', type: 'walker' });
    }
    if (spec.kind && spec.n == null) spec.n = 1;
    /* The side, where none was said: the infected are their own; anyone sent against B is A's, against A is B's. A
       loose thing is nobody's. */
    if (spec.kind && spec.side == null && spec.cls !== 'thing') {
      if (spec.cls === 'infected') spec.side = 'infected';
      else if (spec.against === 1) spec.side = 0;
      else if (spec.against === 0) spec.side = 1;
      else spec.side = 0;
    }
    if (spec.kind && spec.against == null && spec.cls !== 'infected' && spec.cls !== 'people' && spec.cls !== 'load' && spec.cls !== 'thing') spec.against = spec.side === 0 ? 1 : spec.side === 1 ? 0 : null;
    /* (At a word 7.373) By air. A load only ever comes by air; a vehicle said to drop comes on its platform; a height
       or "by hand" said of men is a drop, on static lines unless another way was said. A loose thing is let fall from
       its height, and is not a drop. */
    const soft = !!spec.dropSoft; delete spec.dropSoft;
    if (spec.cls === 'load') spec.drop = 'bundle';
    /* ((Small things in the hand) and it is put somewhere, never sent: "a juggling table on the road" stands at the road) */
    else if (spec.cls === 'thing') { delete spec.drop; delete spec.hand; delete spec.doing; if (spec.to) { spec.at = spec.at || spec.to; delete spec.to; } }
    /* ("10 walkers dropped here": of what cannot come by air, a soft word is only a word for putting) */
    else if (soft && spec.kind && spec.cls !== 'men' && spec.cls !== 'vehicle' && !spec.hand && spec.height == null) delete spec.drop;
    else if (spec.kind && (spec.drop || spec.hand || spec.height != null)) spec.drop = spec.cls === 'vehicle' ? 'vehicle' : spec.drop === 'halo' || spec.drop === 'haho' ? spec.drop : 'line';
    const why = !tok.length && spec.code == null ? '' : !spec.kind && spec.code == null ? 'Say what to put there: walkers, soldiers, a police car, a tank.' : '';
    return { spec, chips: chips(spec), unread, why };
  }

  /* ---- the chips: what was read, in the order a man would say it ---------------------------------------------- */
  const SIDE_NAME = (s     ) => s === 0 ? 'A' : s === 1 ? 'B' : s === 'infected' ? 'the infected' : s === 'everyone' ? 'everyone' : String(s);
  function placeName(p     )         {
    if (!p) return '';
    if (p.here) return 'here';
    if (p.edge) return 'the ' + p.edge + ' edge';
    if (p.centre) return 'the centre';
    if (p.hq) return 'the headquarters';
    if (p.side != null) return p.side === 0 ? "A's men" : "B's men";
    if (p.named) return p.named.name || (p.named.names || [])[0] || 'there';
    if (p.pt) return Math.round(p.pt.x) + ',' + Math.round(p.pt.y);
    if (p.word) return p.word;
    return 'there';
  }
  const argText = (a     ) => Object.entries(a || {}).map(([k, v]     ) => v === true ? k : k + '=' + (v && typeof v === 'object' ? v.x + ',' + v.y : v)).join(' ');
  function chips(spec     )        {
    if (spec.scene != null) {
      const out        = [{ slot: 'scene', label: 'scene', value: spec.scene || '?', bed: true }];
      if (spec.args && Object.keys(spec.args).length) out.push({ slot: 'args', label: 'with', value: argText(spec.args), bed: true });
      if (spec.code != null) out.push({ slot: 'code', label: 'do', value: '{ ' + (spec.code.length > 40 ? spec.code.slice(0, 40) + '...' : spec.code) + ' }', bed: true });
      return out;
    }
    if (!spec.kind) return spec.code != null ? [{ slot: 'code', label: 'do', value: '{ ' + (spec.code.length > 40 ? spec.code.slice(0, 40) + '...' : spec.code) + ' }', bed: true }] : [];
    const out        = [];
    out.push({ slot: 'count', label: 'how many', value: String(spec.n) + (spec.unit ? ' (a ' + spec.unit + ')' : '') });
    out.push({ slot: 'kind', label: 'what', value: spec.kind });
    if (spec.roles) out.push({ slot: 'roles', label: 'with', value: Object.entries(spec.roles).map(([r, n]) => n + ' ' + r).join(', ') });
    if (spec.cls === 'police') out.push({ slot: 'car', label: 'car', value: spec.car ? 'each with his car' : 'on foot' });
    if (spec.cls === 'men') out.push({ slot: 'grade', label: 'how good', value: spec.grade || 'as their army is' });
    if (spec.cls === 'men') out.push({ slot: 'outfit', label: 'kit', value: spec.outfit === 'random' ? 'random, man by man' : spec.outfit || 'their side\'s' });
    if (spec.cls !== 'thing') out.push({ slot: 'side', label: 'side', value: SIDE_NAME(spec.side) });
    if (spec.against != null) out.push({ slot: 'against', label: 'against', value: SIDE_NAME(spec.against) });
    /* (At a word 7.373) how they arrive: said for men always, so the way by air is one click from any line of men */
    if (spec.drop || spec.cls === 'men') out.push({ slot: 'drop', label: 'arriving', value: spec.drop ? DROP_NAME[spec.drop] + (spec.hand ? ', let go by hand' : '') : 'on the ground' });
    if (spec.height != null) out.push({ slot: 'height', label: spec.drop ? 'from' : 'let fall from', value: spec.height + ' m' });
    if (spec.rig) out.push({ slot: 'rig', label: 'rig', value: spec.rig });
    if (spec.from) out.push({ slot: 'from', label: spec.drop ? 'run in from' : 'from', value: placeName(spec.from) });
    if (spec.at) out.push({ slot: 'at', label: spec.drop ? 'drop zone' : 'at', value: placeName(spec.at) });
    if (spec.doing) out.push({ slot: 'doing', label: 'doing', value: spec.doing });
    if (spec.to) out.push({ slot: 'to', label: 'to', value: placeName(spec.to) });
    if (spec.delay != null) out.push({ slot: 'delay', label: 'in', value: spec.delay + ' s' });
    if (spec.every != null) out.push({ slot: 'every', label: 'every', value: spec.every + ' s' });
    if (spec.args && Object.keys(spec.args).length) out.push({ slot: 'args', label: 'set', value: argText(spec.args), bed: true });
    if (spec.code != null) out.push({ slot: 'code', label: 'do', value: '{ ' + (spec.code.length > 40 ? spec.code.slice(0, 40) + '...' : spec.code) + ' }', bed: true });
    return out;
  }

  /* ---- the canonical sentence: a spec said back as the line would write it ------------------------------------
     The chips change a spec; the spec is said again as a sentence and that is what the line holds, so what is written
     and what will be made can never disagree. read(say(spec)) is the spec again (test-line-731 holds it to that). */
  const SAY                                   = {
    walker: ['walker', 'walkers'], runner: ['runner', 'runners'], brute: ['brute', 'brutes'], crawler: ['crawler', 'crawlers'],
    screamer: ['screamer', 'screamers'], bloater: ['bloater', 'bloaters'],
    soldiers: ['soldier', 'soldiers'], riflemen: ['rifleman', 'riflemen'], 'machine gunners': ['machine gunner', 'machine gunners'],
    'anti-tank men': ['anti tank man', 'anti tank men'], marksmen: ['marksman', 'marksmen'], scouts: ['scout', 'scouts'],
    medics: ['medic', 'medics'], engineers: ['engineer', 'engineers'],
    officers: ['officer', 'officers'], sergeants: ['sergeant', 'sergeants'], 'police cars': ['police car', 'police cars'],
    townspeople: ['townsperson', 'townspeople'],
    tanks: ['tank', 'tanks'], carriers: ['carrier', 'carriers'], 'utility vehicles': ['utility vehicle', 'utility vehicles'],
    'gun trucks': ['gun truck', 'gun trucks'], 'recce vehicles': ['recce vehicle', 'recce vehicles'],
    sportbikes: ['sportbike', 'sportbikes'], 'trail bikes': ['trail bike', 'trail bikes'],
    lorries: ['lorry', 'lorries'], 'field transports': ['field transport', 'field transports'], 'medium tanks': ['medium tank', 'medium tanks'],
    'amphibious tractors': ['amphibious tractor', 'amphibious tractors'], 'amphibious tanks': ['amphibious tank', 'amphibious tanks'],
    'amphibious assault vehicles': ['amphibious assault vehicle', 'amphibious assault vehicles'], 'amphibious combat vehicles': ['amphibious combat vehicle', 'amphibious combat vehicles'],
    saloons: ['saloon', 'saloons'], vans: ['van', 'vans'],
    spitfire: ['spitfire', 'spitfires'], jet: ['jet', 'jets'], gunship: ['gunship', 'gunships'],
    paratroopers: ['paratrooper', 'paratroopers'], 'free fallers': ['free faller', 'free fallers'], 'supply drops': ['supply drop', 'supply drops'],
    crates: ['crate', 'crates'], sandbags: ['sandbag', 'sandbags'], drums: ['drum', 'drums'], 'heavy crates': ['heavy crate', 'heavy crates'], shapes: ['shape', 'shapes'],
    tetrahedra: ['tetrahedron', 'tetrahedra'], cubes: ['cube', 'cubes'], octahedra: ['octahedron', 'octahedra'], dodecahedra: ['dodecahedron', 'dodecahedra'], icosahedra: ['icosahedron', 'icosahedra'],
    solids: ['solid', 'solids'], stars: ['star', 'stars'], sticks: ['stick', 'sticks'], branches: ['branch', 'branches'],
    balls: ['ball', 'balls'], 'beer bottles': ['beer bottle', 'beer bottles'], knives: ['knife', 'knives'], hatchets: ['hatchet', 'hatchets'], tables: ['table', 'tables'], 'juggling tables': ['juggling table', 'juggling tables'],
    'tables of solids': ['table of solids', 'tables of solids'], 'tables of bottles': ['table of bottles', 'tables of bottles'], 'tables of knives': ['table of knives', 'tables of knives'], 'mixed tables': ['mixed table', 'mixed tables'],
  };
  /* (At a word 7.373) A kind that says its own way by air, and the kind each way is said by: the sentence said back
     never names a kind against its way ("free fallers" on static lines are said "paratroopers"; paratroopers put on
     the ground are said "soldiers"). */
  const KIND_DROP                         = { paratroopers: 'line', 'free fallers': 'halo' };
  const sayKind = (spec     )         => {
    if (spec.cls !== 'men' || KIND_DROP[spec.kind] == null) return spec.kind;
    return !spec.drop ? 'soldiers' : spec.drop === 'halo' ? 'free fallers' : 'paratroopers';
  };
  const ROLE_SAY                                   = { RIFLE: ['rifleman', 'riflemen'], MG: ['machine gunner', 'machine gunners'], AT: ['anti tank man', 'anti tank men'], MARKSMAN: ['marksman', 'marksmen'], SCOUT: ['scout', 'scouts'], MEDIC: ['medic', 'medics'], ENGINEER: ['engineer', 'engineers'] };
  const VERB                         = { move: 'going', sneak: 'sneaking', rush: 'rushing', assault: 'attacking', flank: 'flanking', hold: 'holding', suppress: 'suppressing' };
  const sayPlace = (p     )         => {
    if (!p) return '';
    if (p.here) return 'here';
    if (p.edge) return 'the ' + p.edge + ' edge';
    if (p.centre) return 'the centre';
    if (p.hq) return 'the hq';
    if (p.side != null) return p.side === 1 ? 'the enemy' : 'our lines';
    if (p.named) return clean(p.named.name || (p.named.names || [])[0] || '').join(' ');
    if (p.pt) return '';
    return '';
  };
  const saySide = (v     )         => v === 0 ? 'A' : v === 1 ? 'B' : v === 'infected' ? 'the infected' : v === 'everyone' ? 'everyone' : '';
  function outfitWord(k        )         { const o = OUTFITS.find(r => r[1] === k); return o ? o[0] : k; }
  function say(spec     )         {
    if (!spec) return '';
    const tail = (spec.args && Object.keys(spec.args).length ? ' ' + argText(spec.args) : '') + (spec.code != null ? ' do { ' + spec.code + ' }' : '');
    if (spec.scene != null) return ('scene ' + spec.scene + tail).trim();
    if (!spec.kind) return tail.trim();
    const kind = sayKind(spec), n = Math.max(1, Math.round(spec.n || 1)), w = SAY[kind] || [kind, kind];
    const out           = [String(n)];
    if (spec.cls === 'men' && spec.grade) out.push(spec.grade);
    out.push(n === 1 ? w[0] : w[1]);
    if (spec.cls === 'men' && spec.outfit) out.push('of', spec.outfit === 'random' ? 'random outfit' : outfitWord(spec.outfit));
    if (spec.roles) { const r = Object.entries(spec.roles).map(([k, c]     ) => c + ' ' + (ROLE_SAY[k] ? ROLE_SAY[k][c === 1 ? 0 : 1] : k)); out.push('with', r.join(' and ')); }
    if (spec.cls === 'police' && spec.car && spec.kind !== 'police cars') out.push(n === 1 ? 'with his car' : 'with their cars');
    if (spec.cls !== 'infected' && spec.side != null) out.push('for', saySide(spec.side));
    const dflt = spec.side === 0 ? 1 : spec.side === 1 ? 0 : null;
    if (spec.against != null && spec.against !== dflt && spec.cls !== 'infected') out.push('against', saySide(spec.against));
    /* (At a word 7.373) by air: the way, where the kind does not say it already; by hand; the height and the rig in
       the standard form, which reads back exactly */
    if (spec.drop && spec.cls !== 'load' && (spec.cls !== 'men' || KIND_DROP[kind] !== spec.drop)) out.push(spec.drop === 'halo' ? 'by free fall' : spec.drop === 'haho' ? 'by high opening' : 'dropping');
    if (spec.hand) out.push('by hand');
    if (spec.height != null) out.push('height=' + spec.height);
    if (spec.rig) out.push('rig=' + spec.rig);
    /* A point (a click kept, "412,300") is said in the standard form, key=value, which reads back exactly; a place with a
       name is said in words. "holding the bridge", "attacking the farm", "sneaking to here": as a man would say them, and
       as the reader reads them (a place straight after a verb is where it is done; after "to", where they go). */
    const pt = (k        ) => k + '=' + Math.round(spec[k].pt.x * 10) / 10 + ',' + Math.round(spec[k].pt.y * 10) / 10;
    if (spec.from) out.push(spec.from.pt ? pt('from') : 'from ' + sayPlace(spec.from));
    if (spec.at && spec.at.pt) out.push(pt('at'));
    const holdsAt = spec.doing === 'hold' && spec.at && !spec.at.pt && !spec.to;
    if (spec.at && !spec.at.pt && !holdsAt) out.push(spec.at.here ? 'here' : 'at ' + sayPlace(spec.at));
    if (spec.doing) {
      out.push(VERB[spec.doing] || spec.doing);
      if (holdsAt) out.push(sayPlace(spec.at));
      else if (spec.to && !spec.to.pt) out.push((spec.doing === 'assault' || spec.doing === 'flank' || spec.doing === 'suppress' ? '' : 'to ') + sayPlace(spec.to));
    } else if (spec.to && !spec.to.pt) out.push('to', sayPlace(spec.to));
    if (spec.to && spec.to.pt) out.push(pt('to'));
    if (spec.delay != null) out.push('in', spec.delay + ' s');
    if (spec.every != null) out.push('every', spec.every + ' s');
    return out.join(' ') + tail;
  }
  LINE.say = say;
  LINE.read = read;
  LINE.placeName = placeName;
  LINE.sideName = SIDE_NAME;

  /* ---- the maker ---------------------------------------------------------------------------------------------- */

  const S = root.CinderSim && root.CinderSim.Simulation;
  if (S) {
    const P = S.prototype, M = root.CinderDMath || Math;
    const clamp = (v        , a        , b        ) => Math.max(a, Math.min(b, v));
    /* Limits. The field can hold what the battle can step: 240 men and 16 vehicles is the Lab's own limit, and the
       infected are rows of the store, which is built for hundreds (z-store.js); the most a line puts down at once. */
    /* (At a word 7.373) loose things in one line; vehicles dropped in one line, each a platform from its own aircraft,
       and how far apart their marks are across the run (m: a platform's length and the spread of its canopies) */
    const MAKE = { men: 240, vehicles: 16, infected: 400, county: 5000, people: 40, police: 12, spacing: 1.6, things: 20, platforms: 4, abreast: 45 };
    LINE.make = MAKE;
    /* Each line draws its own dice, never the battle's (the step frame's placement rule, sandbox.js's adminDice). */
    const lineDice = (sim     , k        ) => {
      let s = ((((sim.operationSeed || sim.seed || 1) ^ 0x4c494e45) >>> 0) + Math.imul(k, 2654435761)) >>> 0;
      return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    };

    /* Why this battle cannot make what was read, or null. The kinds that are read but not made yet say what they wait
       for, so the line is honest about the battle rather than quietly making something else. */
    P.spawnLineCan = function (spec     )                {
      const bed = spec && (spec.scene != null || spec.code != null || spec.args && Object.keys(spec.args).length);
      if (bed && !LINE.dev.on) return 'A test-bed line (a setter, a scene or code): turn the developer switch on first (type "dev on").';
      if (spec && spec.scene != null) return LINE.scenes[spec.scene] ? null : 'No scene "' + spec.scene + '". The scenes: ' + Object.keys(LINE.scenes).join(', ') + '.';
      if (spec && !spec.kind && spec.code != null) return null;
      if (!spec || !spec.kind) return 'Say what to put there.';
      if (spec.cls === 'air') {
        if (spec.type === 'spitfire') return 'The Spitfire flies only in the air viewer: no battle reads Wings yet. It joins the battle with the seam (the road\'s piece A).';
        return 'The battle\'s own jets and gunships (In hot) are the line\'s piece 4: not yet.';
      }
      /* (At a word 7.373) by air: what can come that way, and whether this battle drops anything (sandbox.ts adminCan) */
      if (spec.drop) {
        if (spec.cls !== 'men' && spec.cls !== 'vehicle' && spec.cls !== 'load') return 'Only men, vehicles and loads come by parachute.';
        if (spec.hand && spec.cls !== 'men') return 'Only men are let go by hand: a vehicle or a load leaves an aircraft.';
        const cant = this.adminCan ? this.adminCan(spec.hand ? 'jump' : 'drop') : 'Nothing in this battle drops men.';
        if (cant) return cant;
        const H = S.airborneModel && S.airborneModel.heavy;
        if (spec.cls === 'vehicle' && H && !H.classes.includes(spec.vehicle)) return 'No platform takes ' + (S.vehicleClasses && S.vehicleClasses[spec.vehicle] ? 'a ' + S.vehicleClasses[spec.vehicle].name : 'that') + ': what is dropped is ' + H.classes.map((c        ) => S.vehicleClasses && S.vehicleClasses[c] ? 'a ' + S.vehicleClasses[c].name : c).join(', ') + '.';
        const R = root.CinderCanopies && root.CinderCanopies.RIGS, rig = spec.rig && R ? R[spec.rig] : null;
        if (spec.rig && spec.cls !== 'vehicle' && R && (!rig || rig.n || !!rig.cargo !== (spec.cls === 'load'))) return 'No ' + (spec.cls === 'load' ? 'cargo canopy' : 'rig') + ' "' + spec.rig + '". ' + (spec.cls === 'load' ? 'The cargo canopies: ' : 'The rigs: ') + Object.keys(R).filter(k => !R[k].n && k.indexOf(':') < 0 && !!R[k].cargo === (spec.cls === 'load')).join(', ') + '.';
      }
      if (spec.cls === 'thing') return this.adminCan ? this.adminCan('thing') : 'Loose things are off in this battle.';
      if (spec.against === 'everyone') return 'A side that fights everyone is a piece of its own: most of the battle reads the enemy as the other side.';
      if (spec.cls === 'infected' && spec.side !== 'infected') return 'The infected are nobody\'s side.';
      if (spec.cls !== 'infected' && spec.side === 'infected') return 'Only the infected are the infected.';
      if (spec.cls === 'infected' && this.adminCan) return this.adminCan('walker');
      if (spec.cls === 'police' && this.adminCan) return this.adminCan(spec.role === 'SERGEANT' ? 'sergeant' : 'officer');
      if (spec.cls === 'people' && this.adminCan) return this.adminCan('civilian');
      if (spec.cls === 'vehicle' && !(S.vehicleClasses && S.vehicleClasses[spec.vehicle])) return 'No such vehicle in this battle.';
      return null;
    };

    /* A place read by the reader, as a point on this map; null if the line has nowhere to put it. */
    P.spawnLinePoint = function (p     , ctx     , team        )      {
      if (!p) return null;
      if (p.here) return ctx && ctx.here ? { x: ctx.here.x, y: ctx.here.y } : null;
      if (p.centre) return { x: this.map.w / 2, y: this.map.h / 2 };
      if (p.named) return { x: p.named.x, y: p.named.y };
      if (p.pt) return { x: p.pt.x, y: p.pt.y };
      if (p.hq) { const h = (this.hqs || []).find((q     ) => q.team === team) || (this.hqs || [])[0]; return h ? { x: h.x, y: h.y } : null; }
      if (p.side != null) {
        let x = 0, y = 0, n = 0;
        for (const u of this.units) if (u.team === p.side && u.alive && !u.zombie && !u.editorRemoved) { x += u.x; y += u.y; n++; }
        return n ? { x: x / n, y: y / n } : null;
      }
      if (p.edge) return this.spawnLineEdge(p.dir, team, ctx);
      return null;
    };

    /* Where a party comes in from the edge on a compass bearing: the bearing from the middle of the map, where it leaves
       the map (3 m in), and from there along the edge both ways in turn, 4 m at a time, to the first point that is open
       ground and at least 30 m from every man they come to fight, so nobody is made in another man's lap. The siege's
       waves find theirs the same way (zombies.js hordeEdgePoint); this one keeps no siege counts and knows whose side
       it is for. Null if the whole edge is shut. */
    const EDGE = { inset: 3, slide: 4, clear: 30 };
    LINE.edge = EDGE;
    P.spawnLineEdge = function (dir          , team     , ctx      , foe      )      {
      const W = this.map.w, H = this.map.h, i = EDGE.inset, x0 = i, y0 = i, x1 = W - i, y1 = H - i, pw = x1 - x0, ph = y1 - y0, per = 2 * (pw + ph);
      const cx = W / 2, cy = H / 2, l = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / l, dy = dir[1] / l;
      let t = Infinity;
      if (dx > 1e-9) t = Math.min(t, (x1 - cx) / dx); else if (dx < -1e-9) t = Math.min(t, (x0 - cx) / dx);
      if (dy > 1e-9) t = Math.min(t, (y1 - cy) / dy); else if (dy < -1e-9) t = Math.min(t, (y0 - cy) / dy);
      if (!(t >= 0 && t < 1e9)) t = 0;
      const ex = clamp(cx + dx * t, x0, x1), ey = clamp(cy + dy * t, y0, y1);
      /* The point's place round the edge, clockwise from the top left. */
      const along = Math.abs(ey - y0) < 1e-6 ? ex - x0 : Math.abs(ex - x1) < 1e-6 ? pw + (ey - y0) : Math.abs(ey - y1) < 1e-6 ? pw + ph + (x1 - ex) : 2 * pw + ph + (y1 - ey);
      const at = (a        ) => { a = ((a % per) + per) % per; if (a < pw) return { x: x0 + a, y: y0 }; a -= pw; if (a < ph) return { x: x1, y: y0 + a }; a -= ph; if (a < pw) return { x: x1 - a, y: y1 }; a -= pw; return { x: x0, y: y1 - a }; };
      const against = foe !== undefined ? foe : team === 'infected' ? 'men' : team === 0 ? 1 : 0;
      const foes        = [];
      for (const v of this.units) {
        if (!v.alive || v.editorRemoved || v.vehicle) continue;
        if (against === 'men' ? !v.zombie : v.team === against && !v.zombie) foes.push(v);
      }
      const c2 = EDGE.clear * EDGE.clear;
      for (let k = 0; k * EDGE.slide <= per / 2; k++) {
        for (const sign of k ? [1, -1] : [1]) {
          const p = at(along + sign * k * EDGE.slide);
          if (this.blocked(p.x, p.y, 0.5)) continue;
          let ok = true;
          for (const v of foes) { const ddx = v.x - p.x, ddy = v.y - p.y; if (ddx * ddx + ddy * ddy < c2) { ok = false; break; } }
          if (ok) return p;
        }
      }
      return null;
    };

    /* Points for n bodies about a centre: a sunflower spiral, each `gap` metres from its neighbours, on ground a man
       can stand on and not on top of anyone. The spiral's n-th point is at radius gap * sqrt(n) and angle n times the
       golden angle (2.39996 rad), which packs a disc evenly with no rows to line up on. */
    /* With `side` (a unit vector), the disc is folded along the line through `at` square to it: a point on the wrong
       side is reflected across, p' = p - 2 ((p - at) . side) side, so a party at the edge stands in a half-disc on the
       map's side of it (side pointing in), or a horde beyond it on the far side (side pointing out, `off` true: off
       the map, so neither clamped nor asked whether the ground is open). */
    P.spawnLineSpots = function (at     , n        , gap        , r        , side      , off          , vehicle          )        {
      const out        = [];
      /* (At a word 7.373) One body: where the line said, or the open ground nearest it, by rings a metre apart with a
         point every metre and a half round each. The spiral's own first points are most of a gap out and further, so
         a tank whose own spot was tighter than the line's clearance was remade 17 m away with open ground 2 m from
         where it had stood ("describe", then the lines again). Past two and a half gaps, the spiral as before. */
      if (n === 1 && !side && !off) {
        const open = (x        , y        ) => x >= 2.5 && y >= 2.5 && x <= this.map.w - 2.5 && y <= this.map.h - 2.5 && !this.blocked(x, y, r) && !(vehicle && this.blocked(x, y, r, true));
        if (open(at.x, at.y)) return [{ x: at.x, y: at.y }];
        for (let d = 1; d <= Math.max(12, gap * 2.5); d++) {
          const m = Math.max(8, Math.round(2 * Math.PI * d / 1.5));
          for (let j = 0; j < m; j++) { const a = j * 2 * Math.PI / m, x = at.x + M.cos(a) * d, y = at.y + M.sin(a) * d; if (open(x, y)) return [{ x, y }]; }
        }
      }
      for (let k = 0; out.length < n && k < n * 4 + 40; k++) {
        const rad = gap * Math.sqrt(k + 0.5), a = k * 2.39996;
        let x = at.x + M.cos(a) * rad, y = at.y + M.sin(a) * rad;
        if (side) { const d = (x - at.x) * side.x + (y - at.y) * side.y; if (d < 0) { x -= 2 * d * side.x; y -= 2 * d * side.y; } }
        const p = off ? { x, y } : { x: clamp(x, 2.5, this.map.w - 2.5), y: clamp(y, 2.5, this.map.h - 2.5) };
        if (!off && this.blocked(p.x, p.y, r)) continue;
        if (out.some(q => (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < gap * gap * 0.5)) continue;
        out.push(p);
      }
      /* The middle of the bodies is where the line said (7.33): the spiral's first points lie to one side of its
         centre (one vehicle stood 7 m off it), so the whole set is moved by the difference, if every point is still on
         open ground, and otherwise left. Not for a folded set, whose middle is meant to be off the edge line. */
      if (!side && out.length) {
        const dx = at.x - out.reduce((s, p) => s + p.x, 0) / out.length, dy = at.y - out.reduce((s, p) => s + p.y, 0) / out.length;
        const moved = out.map(p => ({ x: p.x + dx, y: p.y + dy }));
        if (moved.every(p => p.x >= 2.5 && p.y >= 2.5 && p.x <= this.map.w - 2.5 && p.y <= this.map.h - 2.5 && !this.blocked(p.x, p.y, r))) return moved;
      }
      return out;
    };

    /* Code in a line, run between steps with the battle in hand: sim (and this), made (the ids the line made), ctx, S
       (the Simulation) and LINE. What it returns is said. */
    function runCode(sim     , code        , made       , ctx     )      {
      try { const f = new Function('sim', 'made', 'ctx', 'S', 'LINE', code); return { ok: true, value: f.call(sim, sim, made, ctx, S, LINE) }; }
      catch (e     ) { return { error: 'The code failed: ' + (e && e.message || e) }; }
    }
    LINE.runCode = runCode;

    /* New sections onto the net, and men taken off it, without starting the net again (7.33). A fresh net (the 7.31
       way) lost every order still on its way and every order the company had issued, so of two lines typed one after
       the other the first never got its order and the battle's own AI gave it one instead. refreshCommandStructure
       (ai-net.js) adds a node for a section it has not seen and finds a new leader where one is gone, and keeps the
       rest. A battle with no net yet gets one. */
    const netJoin = (sim     ) => { if (sim.commandNet && sim.refreshCommandStructure) sim.refreshCommandStructure(); else sim.resetCommandNet?.(); };
    LINE.netJoin = netJoin;

    /* A setter: a field of the man's record by name (a skill, his nature, a talent), or of the man himself. Checked by
       the plan, so a name here is one he has. */
    P.spawnLineSet = function (u     , args     )       {
      const p = this.ensurePerson ? this.ensurePerson(u) : u.person;
      for (const k in args) {
        const v = args[k];
        if (p && p.skills && k in p.skills) p.skills[k] = clamp(+v, 0.05, 1);
        else if (p && p.traits && k in p.traits) p.traits[k] = clamp(+v, 0, 1);
        else if (p && p.talent && p.talent.attr && k in p.talent.attr) p.talent.attr[k] = clamp(+v, 0, 1);
        else if (p && typeof p[k] === 'number') p[k] = +v;
        else if (k in u) u[k] = v;
      }
      if (p && p.skills && this.skillAverage) p.training = this.skillAverage(p);
    };

    /* The first scenes: two that bend a battle into a scene, as the gallery's set-ups do by hand. */
    const sideOf = (v     ) => v === 0 || v === 'a' || v === 'A' || v === 'blue' ? 0 : v === 1 || v === 'b' || v === 'B' || v === 'red' ? 1 : v === 'infected' ? 'infected' : 'all';
    LINE.scenes.clear = {
      about: 'Take every man of a side off the field (side=A, B, infected or all), as the field tools take one off; "vehicles" takes the side\'s vehicles too.',
      example: 'scene clear side=B',
      run(           sim     , args     ) {
        const side = sideOf(args.side ?? 'all');
        let n = 0;
        for (const u of sim.units) {
          if (!u.alive || u.editorRemoved || u.vehicle) continue;
          const isZ = !!u.zombie;
          if (side === 'all' || side === 'infected' && isZ || side === u.team && !isZ) { u.alive = false; u.dead = false; u.editorRemoved = true; u.unmanned = true; u.path = []; u.mountTarget = null; n++; }
        }
        if ((side === 'all' || side === 'infected') && sim.Z && sim.infectedAll) {
          const Zb = S.Z_BASE;
          for (const z of [...sim.infectedAll()]) if (z.alive && Zb != null && typeof z.id === 'number' && z.id >= Zb && z.r != null && z.r >= 0) { sim.Z.remove(z.r, 'line'); n++; }
        }
        /* "vehicles" (a bare word) takes that side's vehicles off as well, as the field tools take one off: without it
           the vehicles stay, as they always have. */
        if (args.vehicles) for (const v of sim.vehicles || []) {
          if (!(v.hp > 0) || v.editorRemoved || !(side === 'all' || side === v.team)) continue;
          if ((v.occupants || []).some((o     ) => !o.dismounted && o.unitId != null) && sim.dismountOccupants) sim.dismountOccupants(v, 'Out: the vehicle is taken off');
          if (v.police && v.police.light) v.police.light.on = false;
          v.alive = false; v.hp = 0; v.editorRemoved = true; v.path = []; n++;
        }
        if (root.CinderSim && root.CinderSim.menMoved) root.CinderSim.menMoved();
        netJoin(sim);
        return { said: n + ' taken off the field.' };
      },
    };
    LINE.scenes.hold = {
      about: 'Every section of a side holds where it stands (side=A or B), as if the player had told each one to: a scene that waits for you.',
      example: 'scene hold side=B',
      run(           sim     , args     ) {
        const side = sideOf(args.side ?? 'B');
        if (side !== 0 && side !== 1) return { error: 'Hold which side: side=A or side=B.' };
        let n = 0;
        for (const q of sim.squads || []) {
          if (q.team !== side || !sim.sectionMembers || !sim.sectionMembers(q.key).length) continue;
          const t = sim.playerTask && sim.playerTask(q.key, 'hold', null);
          if (t && sim.giveSectionTask(q.key, t)) n++;
        }
        return { said: n + ' sections of ' + SIDE_NAME(side) + ' holding where they stand.' };
      },
    };

    /* How good a man is: his skills drawn again about the grade's centre, by his own talent (talent.js), so each man
       keeps what he is good and bad at and is only trained further or less far; and his service to match. */
    P.spawnLineGrade = function (u     , t        )       {
      const p = this.ensurePerson ? this.ensurePerson(u) : null;
      if (!p || !p.skills) return;
      const TL = root.CinderTalent;
      if (TL && p.talent) {
        const s = TL.startSkills(p.talent, t);
        for (const k in p.skills) if (s[k] != null) p.skills[k] = s[k];
      } else {
        const now = this.skillAverage ? this.skillAverage(p) : p.training;
        for (const k in p.skills) p.skills[k] = clamp(p.skills[k] + t - now, 0.1, 0.95);
      }
      if (this.skillAverage) p.training = this.skillAverage(p); else p.training = t;
      /* Service, as people.js reads it the other way (training 0.3 + months / 130). */
      p.serviceMonths = Math.max(0, Math.round((t - 0.3) * 130));
      p.experience = t < 0.25 ? 'Untrained' : p.serviceMonths < 9 ? 'Recruit' : p.serviceMonths < 30 ? 'Regular' : p.serviceMonths < 60 ? 'Experienced' : 'Veteran';
    };

    /* Whose kit: the army the line names, or one drawn for each man. As the field tools' soldier on a police night
       (sandbox.js): kitArmy, issued again, and the army's weapon for his role. */
    P.spawnLineKit = function (u     , army        )       {
      if (!army || !S.factions || !S.factions[army] || !this.issueKit) return;
      u.kitArmy = army; u.kitIssued = false; this.issueKit(u);
      const w = this.weaponOptions ? this.weaponOptions(u)[0] : null;
      if (w && this.equipWeapon) this.equipWeapon(u, w);
      if (this.sidearmIssue) u.sidearm = this.sidearmIssue(u);
    };

    /* The roles of n men: those the line named, then the section's template for what they are doing. */
    function rolesFor(spec     , n        )           {
      const out           = [];
      if (spec.roles) for (const r in spec.roles) for (let i = 0; i < spec.roles[r] && out.length < n; i++) out.push(r);
      if (spec.role && !spec.roles) { while (out.length < n) out.push(spec.role); return out; }
      /* A role the line named is all of that role there is ("with 2 MGs" is two machine guns, not two more), so the
         rest come from the template without it. */
      const named = spec.roles ? new Set(Object.keys(spec.roles)) : new Set        ();
      const tpl0 = LINE.templates[spec.doing === 'sneak' ? 'RECON' : spec.doing === 'hold' || spec.doing === 'suppress' ? 'SUPPORT' : 'ASSAULT'];
      const tpl = tpl0.filter((r        ) => !named.has(r));
      if (!tpl.length) tpl.push('RIFLE');
      for (let i = 0; out.length < n; i++) out.push(tpl[i % tpl.length]);
      return out;
    }
    const ORDER_OF                         = { move: 'move', sneak: 'move', rush: 'rush', assault: 'assault', flank: 'flank', hold: 'hold', suppress: 'suppress' };

    /* The plan of a line: what was read, whose, where, where to, and the points every body will stand on, worked out
       and nothing made. The page draws it as the line's ghost before Enter, and spawnLine makes from the same plan, so
       the ghost is where they will be, not a guess at it. Reads the battle and changes nothing.
       -> { read, spec, team, at, to, face, spots, groups (men: one per section, each { c, spots }), error } */
    P.spawnLinePlan = function (line     , ctx      )      {
      ctx = ctx || {};
      const r = typeof line === 'string' ? read(line, ctx) : line && line.spec ? line : { spec: line || {}, chips: chips(line || {}), unread: [] };
      const spec = r.spec, out      = { read: r, spec };
      const cant = this.spawnLineCan(spec);
      if (cant) { out.error = cant; return out; }
      if (spec.scene != null) { out.scene = LINE.scenes[spec.scene]; return out; }
      if (!spec.kind && spec.code != null) { out.codeOnly = true; return out; }
      /* A setter names a field of the record; a name the record does not have is refused, never quietly ignored. */
      if (spec.args && Object.keys(spec.args).length) {
        if (spec.cls !== 'men') { out.error = 'Setters are for men yet: ' + spec.kind + ' take none.'; return out; }
        const man = this.units.find((u     ) => u.person && u.person.skills && !u.zombie);
        const p = man && man.person, fields = p ? Object.keys(p.skills).concat(Object.keys(p.traits || {}), Object.keys(p.talent && p.talent.attr || {})) : [];
        const bad = Object.keys(spec.args).filter(k => fields.length && !fields.includes(k) && !(p && typeof p[k] === 'number') && !(man && (typeof man[k] === 'number' || typeof man[k] === 'boolean' || typeof man[k] === 'string')));
        if (bad.length) { out.error = 'A man has no ' + bad.join(', ') + '. His skills: ' + Object.keys(p.skills).join(', ') + (p.traits ? '; his nature: ' + Object.keys(p.traits).join(', ') : '') + '.'; return out; }
      }
      const team = out.team = spec.side === 1 ? 1 : 0;
      const to = out.to = this.spawnLinePoint(spec.to, ctx, team);
      if (spec.to && !to) { out.error = 'Nowhere on this map is ' + placeName(spec.to) + '.'; return out; }
      /* (At a word 7.373) what comes by air has a plan of its own, below: its place is a drop zone, its "from" a run in */
      if (spec.drop) return this.spawnLineDropPlan(out, ctx);
      const where = spec.at || spec.from;
      const at = out.at = where ? this.spawnLinePoint(where, ctx, team) : ctx.here ? { x: ctx.here.x, y: ctx.here.y } : null;
      if (!at) { out.error = where ? 'Nowhere on this map is ' + placeName(where) + (where.edge ? ' open to come in by.' : '.') : 'Click the map first, or say where ("at the centre", "from the north").'; return out; }
      /* From an edge: whose the edge point is decides who it keeps clear of (the infected keep clear of every man). The
         side that points into the map, for folding the party onto the map's side of the edge. */
      const edgeIn = !spec.at && spec.from && spec.from.edge ? (() => { const d = spec.from.dir, l = Math.hypot(d[0], d[1]) || 1; return { x: -d[0] / l, y: -d[1] / l }; })() : null;
      if (edgeIn && spec.cls === 'infected') { const e = this.spawnLineEdge(spec.from.dir, 'infected', ctx); if (!e) { out.error = 'Nowhere on ' + placeName(spec.from) + ' is open to come in by.'; return out; } at.x = e.x; at.y = e.y; }
      /* The infected from an edge with nowhere to go walk on across: to where the bearing leaves the far side. */
      if (edgeIn && spec.cls === 'infected' && !to) {
        const d = spec.from.dir, l = Math.hypot(d[0], d[1]) || 1, W = this.map.w, H = this.map.h;
        let t = Infinity; const dx = -d[0] / l, dy = -d[1] / l;
        if (dx > 1e-9) t = Math.min(t, (W - 3 - W / 2) / dx); else if (dx < -1e-9) t = Math.min(t, (3 - W / 2) / dx);
        if (dy > 1e-9) t = Math.min(t, (H - 3 - H / 2) / dy); else if (dy < -1e-9) t = Math.min(t, (3 - H / 2) / dy);
        out.to = { x: W / 2 + dx * t, y: H / 2 + dy * t }; out.across = true;
      }
      /* The edge they come in by, said plainly when the edge point had to slide round a corner to find open ground. */
      if (edgeIn) {
        const I = EDGE.inset + 0.01, side = at.y <= I ? 'north' : at.y >= this.map.h - I ? 'south' : at.x <= I ? 'west' : at.x >= this.map.w - I ? 'east' : '';
        if (side && !String(spec.from.edge).includes(side)) out.note = 'In by the ' + side + ' edge: the ' + spec.from.edge + ' had no open ground ' + EDGE.clear + ' m clear of ' + (spec.cls === 'infected' ? 'the men' : 'the other side') + '.';
      }
      const off = (p     ) => !(p.x >= 2 && p.y >= 2 && p.x <= this.map.w - 2 && p.y <= this.map.h - 2);
      if (off(at) || to && off(to)) { out.error = 'Outside the map.'; return out; }
      const goal = out.to, n = Math.max(1, Math.round(spec.n || 1)), face = goal ? Math.atan2(goal.y - at.y, goal.x - at.x) : edgeIn ? Math.atan2(edgeIn.y, edgeIn.x) : 0;
      out.face = face;
      if (spec.cls === 'men') {
        const live = this.units.filter((u     ) => u.alive && !u.zombie).length, m = Math.min(n, MAKE.men - live);
        if (m < 1) { out.error = 'The field is full: ' + MAKE.men + ' men at most.'; return out; }
        const per = LINE.sectionMax, count = Math.ceil(m / per);
        out.groups = [];
        for (let s = 0; s < count; s++) {
          /* The sections of one line stand side by side, a section's width apart, across the way they are going. */
          const off = (s - (count - 1) / 2) * 9, c = { x: clamp(at.x - M.sin(face) * off, 3, this.map.w - 3), y: clamp(at.y + M.cos(face) * off, 3, this.map.h - 3) };
          out.groups.push({ c, spots: this.spawnLineSpots(c, Math.min(per, m - s * per), MAKE.spacing, 0.35, edgeIn) });
        }
        out.spots = out.groups.flatMap((g     ) => g.spots);
      } else if (spec.cls === 'infected') {
        /* From an edge, with the county on (horde-county.js): rows beyond the edge, a half-disc on the far side of it,
           roused and walking in at their own speeds (a runner more than twice a walker's), coming in by the road mouths
           and held at the edge above the live budget. Strung out by their speeds, not by a timer: the fast ones arrive
           first because they are fast. So a great horde is as many as asked, not as many as the map can hold at once. */
        const CM = S.hordeCountyModel;
        if (edgeIn && S.countyAddRow && this.countyEnsure && !(CM && CM.on === false)) {
          out.county = true;
          out.spots = this.spawnLineSpots({ x: at.x - edgeIn.x * (EDGE.inset + 4), y: at.y - edgeIn.y * (EDGE.inset + 4) }, Math.min(n, MAKE.county), 1.6, 0, { x: -edgeIn.x, y: -edgeIn.y }, true);
        } else out.spots = this.spawnLineSpots(at, Math.min(n, MAKE.infected), 1.15, 0.3, edgeIn);
      }
      else if (spec.cls === 'police') out.spots = this.spawnLineSpots(at, Math.min(n, MAKE.police), spec.car ? 8 : 2, spec.car ? 1.5 : 0.35, edgeIn);
      else if (spec.cls === 'people') out.spots = this.spawnLineSpots(at, Math.min(n, MAKE.people), 1.4, 0.35, edgeIn);
      else if (spec.cls === 'vehicle') {
        const live = (this.vehicles || []).filter((v     ) => v.alive && v.hp > 0 && !v.editorRemoved).length, m = Math.min(n, MAKE.vehicles - live);
        if (m < 1) { out.error = 'The field is full: ' + MAKE.vehicles + ' vehicles at most.'; return out; }
        const C = S.vehicleClasses[spec.vehicle], rad = (C.navRadius || 1.6) + 0.9;
        out.spots = this.spawnLineSpots(at, m, Math.max(C.w, C.d) + 3, rad, edgeIn, false, true).filter((p     ) => !this.blocked(p.x, p.y, rad, true));
      }
      /* (At a word 7.373) loose things: a row across the way they face, as the maker lays them (sandbox.ts adminThing) */
      else if (spec.cls === 'thing') {
        out.spots = this.thingRow(spec.thing, Math.min(n, MAKE.things), at.x, at.y);
      }
      if (!out.spots || !out.spots.length) out.error = 'No room for them there.';
      return out;
    };

    /* (At a word 7.373) THE PLAN OF A LINE THAT COMES BY AIR. Where it is put is its drop zone: the place said, or the
       click, or with neither the place it was sent to. "From" is the side its aircraft runs in from (an edge, or a
       point the run passes over on its way). The run, its height, how many the ground takes in a pass, the point the
       green light comes on at and the length the stick is strung along are the battle's own plan of that drop
       (paratroopers.ts dropPlan), so the ghost drawn before Enter is the drop that would be flown, in the wind there
       is. Men let go by hand have no run: they are let go on a spiral about the point, at their height.
       -> out with { at, drop: { kind, hand, asked, axis, height, green, stick, aircraft, perPass, eta, standOff },
                     groups (men, as any line's), spots (the marks: where they are expected down), marks (vehicles) } */
    P.spawnLineDropPlan = function (out     , ctx     )      {
      const spec = out.spec, team = out.team, hand = !!spec.hand, kind = spec.drop, A = S.adminModel;
      if (!A || !A.drops) { out.error = 'Nothing in this battle drops men.'; return out; }
      const at = out.at = spec.at ? this.spawnLinePoint(spec.at, ctx, team) : ctx.here ? { x: ctx.here.x, y: ctx.here.y } : out.to ? { x: out.to.x, y: out.to.y } : null;
      if (!at) { out.error = spec.at ? 'Nowhere on this map is ' + placeName(spec.at) + '.' : 'Click the map first, or say where they come down ("dropping at the centre").'; return out; }
      if (!(at.x >= 4 && at.y >= 4 && at.x <= this.map.w - 4 && at.y <= this.map.h - 4)) { out.error = 'That drop zone is off the map.'; return out; }
      /* the way the run is flown, where the line says: from an edge towards the middle, or from a point over the drop zone */
      let asked                = null;
      if (spec.from && !hand) {
        if (spec.from.edge) asked = Math.atan2(-spec.from.dir[1], -spec.from.dir[0]);
        else { const p = this.spawnLinePoint(spec.from, ctx, team); if (p && Math.hypot(at.x - p.x, at.y - p.y) > 1) asked = Math.atan2(at.y - p.y, at.x - p.x); }
      }
      const n0 = Math.max(1, Math.round(spec.n || 1));
      let n = n0, most = n0;
      if (spec.cls === 'men') {
        const live = this.units.filter((u     ) => u.alive && !u.zombie).length;
        most = Math.min(MAKE.men - live, hand ? A.jump.most : A.drops[kind].most);
        n = Math.min(n0, most);
        if (n < 1) { out.error = 'The field is full: ' + MAKE.men + ' men at most.'; return out; }
        const per = LINE.sectionMax, count = Math.ceil(n / per), p = { x: clamp(at.x, 2.5, this.map.w - 2.5), y: clamp(at.y, 2.5, this.map.h - 2.5) };
        out.groups = [];
        for (let s = 0; s < count; s++) out.groups.push({ c: p, spots: Array.from({ length: Math.min(per, n - s * per) }, () => ({ x: p.x, y: p.y })) });
      } else if (spec.cls === 'vehicle') {
        const live = (this.vehicles || []).filter((v     ) => v.alive && v.hp > 0 && !v.editorRemoved).length;
        most = Math.min(MAKE.vehicles - live, MAKE.platforms);
        n = Math.min(n0, most);
        if (n < 1) { out.error = 'The field is full: ' + MAKE.vehicles + ' vehicles at most.'; return out; }
      } else { most = A.drops.bundle.most; n = Math.min(n0, most); }
      if (n < n0) out.note = 'Only ' + n + ': ' + (spec.cls === 'vehicle' ? 'that many platforms at once' : hand ? 'the hand lets go that many at once' : 'one ' + (spec.cls === 'load' ? 'pass puts out' : 'drop takes') + ' that many') + '.';
      const D      = out.drop = { kind, hand, asked, n };
      if (hand) {
        D.height = clamp(spec.height > 0 ? spec.height : A.jump.height[kind], A.jump.low, A.jump.high);
        out.spots = Array.from({ length: n }, (_v, i) => { const r = n > 1 ? A.jump.apart * Math.sqrt(i + 0.5) : 0, a = i * 2.39996; return { x: clamp(at.x + M.cos(a) * r, 2, this.map.w - 2), y: clamp(at.y + M.sin(a) * r, 2, this.map.h - 2) }; });
        out.face = 0;
        return out;
      }
      const o      = { kind };
      if (asked != null) o.axis = asked;
      if (spec.height > 0) o.height = spec.height;
      if (spec.rig) o.rig = spec.rig;
      if (spec.cls === 'vehicle') o.cls = spec.vehicle;
      const dp = this.dropPlan ? this.dropPlan(team, at, spec.cls === 'vehicle' ? 1 : n, o) : null;
      if (!dp || dp.error) { out.error = dp && dp.error || 'Nothing in this battle drops men.'; return out; }
      Object.assign(D, { axis: dp.axis, height: dp.height, green: dp.green, stick: dp.stick, aircraft: spec.cls === 'vehicle' ? n : dp.aircraft, perPass: dp.perPass, eta: dp.eta, standOff: dp.standOff, rig: dp.rig, crew: dp.crew });
      out.face = dp.axis;
      const ax = M.cos(dp.axis), ay = M.sin(dp.axis);
      if (spec.cls === 'vehicle') {
        /* each on its own platform from its own aircraft, their marks abreast across the run, a platform's length and its canopies' apart */
        out.marks = Array.from({ length: n }, (_v, j) => ({ x: clamp(at.x - ay * (j - (n - 1) / 2) * MAKE.abreast, 6, this.map.w - 6), y: clamp(at.y + ax * (j - (n - 1) / 2) * MAKE.abreast, 6, this.map.h - 6) }));
        out.spots = out.marks;
      } else {
        /* where a pass is expected down: strung along the run through the mark, a man's interval at the aircraft's speed apart */
        const lot = Math.min(dp.perPass, n), gap = dp.speed * dp.interval;
        out.spots = Array.from({ length: lot }, (_v, i) => ({ x: clamp(at.x + ax * (i - (lot - 1) / 2) * gap, 2, this.map.w - 2), y: clamp(at.y + ay * (i - (lot - 1) / 2) * gap, 2, this.map.h - 2) }));
      }
      return out;
    };

    /* spawnLine(text, or a read, or a plan; ctx) -> { ok, made, said, ... } or { error }. ctx.here: the point the
       player last clicked; ctx.places: the map's named places for the reader. Between steps only. */
    P.spawnLine = function (line     , ctx      )      {
      ctx = ctx || {};
      if (this.inStep) return { error: 'Only between steps.' };
      /* "in 30 s", "every 90 s": not made now but kept as a timer (spawnLineLater, below), made by the battle's clock. */
      const r0 = typeof line === 'string' ? read(line, ctx) : line && line.spec && line.chips ? line : null;
      if (r0 && (r0.spec.delay != null || r0.spec.every != null)) return this.spawnLineLater(r0, ctx);
      const plan =line && (line.spots || line.scene || line.codeOnly) && line.spec ? line : this.spawnLinePlan(line, ctx);
      if (plan.error) return { error: plan.error, read: plan.read };
      const spec = plan.spec;
      /* Undo (sandbox.js adminMark/adminKeep): the battle's lists before the line, so what it adds can be taken back. */
      const mark = this.adminMark ? this.adminMark() : null;
      const keep = (said        , made       , extra      ) => {
        (this.adminLog || (this.adminLog = [])).push({ t: Math.round(this.time * 10) / 10, kind: 'line', what: said, line: say(spec), bed: true, ...(extra || {}) });
        this.adminUsed = true; this.testBed = true;
        if (mark) this.adminKeep(mark, { made, partial: true }, say(spec));
        return { ok: true, made, sections: [], said, read: plan.read, line: say(spec) };
      };
      if (plan.scene) {
        let r     ;
        try { r = plan.scene.run.call(this, this, spec.args || {}, ctx) || {}; } catch (e     ) { return { error: 'The scene failed: ' + (e && e.message || e), read: plan.read }; }
        if (r.error) return { error: r.error, read: plan.read };
        if (spec.code != null) { const c = runCode(this, spec.code, r.made || [], ctx); if (c.error) return { error: c.error, read: plan.read }; }
        return keep(r.said || 'Scene ' + spec.scene + '.', r.made || []);
      }
      if (plan.codeOnly) {
        const c = runCode(this, spec.code, [], ctx);
        if (c.error) return { error: c.error, read: plan.read };
        return keep('Done' + (c.value !== undefined ? ': ' + String(c.value).slice(0, 120) : '.'), []);
      }
      const maker = LINE.makers[spec.cls];
      if (!maker) return { error: 'Nothing makes ' + spec.kind + ' yet.', read: plan.read };
      /* The line's number is the battle's own count of its lines, not a count kept in this file: two battles in one
         process (a test, a sweep) each number theirs from one, so the same lines on the same seed make the same battle. */
      const k = this.lineSerial = (this.lineSerial || 0) + 1, dice = lineDice(this, k);
      const out = maker.call(this, spec, { ...plan, dice, k, ctx });
      if (out.error) return { ...out, read: plan.read };
      const at = plan.at;
      /* Code after the makers, with what they made in hand ("made": their ids). */
      if (spec.code != null) { const c = runCode(this, spec.code, out.made, ctx); if (c.error) out.said += ' The code failed: ' + c.error; }
      /* The line as it is kept: a click ("here") written down as the point it was, so the log can make the same battle
         again from the seed. */
      /* (a drop's "from" is its run in, so its drop zone is always written down) */
      const kept = say({ ...spec, at: spec.at && !spec.at.here ? spec.at : spec.from && !spec.at && !spec.drop ? undefined : { pt: { x: at.x, y: at.y } }, to: spec.to && spec.to.here && plan.to ? { pt: plan.to } : spec.to });
      (this.adminLog || (this.adminLog = [])).push({ t: Math.round(this.time * 10) / 10, kind: 'line', x: Math.round(at.x * 10) / 10, y: Math.round(at.y * 10) / 10, what: out.said, line: kept, bed: !!(spec.args || spec.code != null) || undefined });
      if (spec.args || spec.code != null) this.testBed = true;
      this.adminUsed = true;
      if (root.CinderSim && root.CinderSim.menMoved) root.CinderSim.menMoved();
      /* The command net is not reset here: each maker resets it before it gives its orders, and a reset after them
         would wipe an order still on its way over the radio (the company's own order arrived instead). */
      if (plan.note) out.said += ' ' + plan.note;
      /* (At a word 7.373: what it put in the air and the loose things it put down are not on the lists the mark reads) */
      if (mark) this.adminKeep(mark, { made: out.made, partial: spec.code != null, air: out.air, things: out.things }, kept);
      return { ok: true, made: out.made, sections: out.sections || [], said: out.said, at, to: plan.to, read: plan.read, line: kept };
    };

    /* The infected: each a row of the store (spawnInfected), as they are when nothing has woken them; sent somewhere,
       they are on their way there, as the county's are (horde-county.js). */
    LINE.makers.infected = function (           spec     , o     )      {
      const made        = [];
      if (o.county) {
        const C = this.county || this.countyEnsure(this.town ? 'town' : 'outbreak');
        /* A county the line made brings its infected in by spawnInfected, as the outbreak's do (horde-county.js). */
        if (!this.outbreak) C.line = true;
        const rows           = [];
        for (const p of o.spots) {
          const i = S.countyAddRow(C, { x: p.x + C.ox, y: p.y + C.oy, kind: spec.type || 'walker', state: 0, t: this.time, E: 1, tx: o.to.x + C.ox, ty: o.to.y + C.oy });
          C.tS[i] = 1; C.tT[i] = this.time;
          rows.push(i);
        }
        (this.lineRows || (this.lineRows = [])).push({ k: o.k, rows, since: this.time });
        return { made, rows, said: rows.length + ' ' + (rows.length > 1 ? spec.type + 's' : spec.type) + ' beyond ' + placeName(spec.from) + ', coming in' + (o.across ? ' and on across the map' : ' on their way to ' + placeName(spec.to)) + '.' };
      }
      for (const p of o.spots) {
        const z = this.spawnInfected(p, spec.type || 'walker', o.to ? 'ALERT' : 'IDLE', o.to ? { dice: o.dice, target: o.to, E: 0.6, cause: 'line' } : { dice: o.dice });
        if (z) { if (o.to && z.zs) z.zs.sent = true; made.push(z.id); }
      }
      if (!made.length) return { error: 'No room for them there.' };
      return { made, said: made.length + ' ' + (made.length > 1 ? spec.type + 's' : spec.type) + (o.to ? ', on their way to ' + placeName(spec.to) : '') + '.' };
    };

    /* Men: sections of their own (at most eight), each man a battle soldier (newInfantry) of his grade and kit, and the
       section given its order as the player's own are, over its net (playerTask, giveSectionTask). */
    LINE.makers.men = function (           spec     , o     )      {
      /* (counted by the sections' own places: a drop's `spots` are the marks its ghost shows, not where men are made) */
      const n = o.groups.reduce((s        , g     ) => s + g.spots.length, 0), roles = rolesFor(spec, n), count = o.groups.length;
      const made        = [], sections           = [], armies = Object.keys(S.factions || {}).filter(f => f !== 'police' && f !== 'machines');
      let j0 = 0;
      o.groups.forEach((g     , s        ) => {
        if (!g.spots.length) return;
        const key = 'LINE ' + o.k + (count > 1 ? '-' + (s + 1) : '');
        const type = spec.doing === 'sneak' ? 'RECON' : spec.doing === 'hold' || spec.doing === 'suppress' ? 'SUPPORT' : roles.includes('ENGINEER') ? 'PIONEER' : 'ASSAULT';
        this.squads.push({ key, team: o.team, type, initial: g.spots.length, index: this.squads.length, aggression: 1, flankSign: o.dice() < 0.5 ? -1 : 1, placed: { x: g.c.x, y: g.c.y }, line: o.k, lineGrade: spec.grade, lineOutfit: spec.outfit });
        sections.push(key);
        for (const p of g.spots) {
          const u = this.newInfantry(o.team, roles[j0++] || 'RIFLE', key, p);
          u.angle = o.face;
          const army = spec.outfit === 'random' ? armies[Math.floor(o.dice() * armies.length)] : spec.outfit;
          if (army) this.spawnLineKit(u, army);
          if (spec.training != null) this.spawnLineGrade(u, spec.training);
          if (spec.args) this.spawnLineSet(u, spec.args);
          made.push(u.id);
        }
      });
      if (!made.length) return { error: 'No room for them there.' };
      const g = spec.grade ? spec.grade + ' ' : '', kit = spec.outfit === 'random' ? ', in the kit of any army' : spec.outfit ? ', in ' + (S.factions[spec.outfit] ? S.factions[spec.outfit].name : spec.outfit) + ' kit' : '';
      const where = o.to ? (spec.doing === 'assault' || spec.doing === 'flank' || spec.doing === 'suppress' ? '' : 'to ') + placeName(spec.to) : 'there';
      /* (At a word 7.373) BY AIR. The line's own men (their grade, their kit, their mix, in their own sections) are held
         off the field as an airborne element is and handed to the battle's drop (sandbox.ts adminDrop), or let go over
         the point by hand (adminJump). What they were told to do is kept (sim.lineDrops) and given to each section when
         the last of its men still coming is out of his harness (spawnLineLanded, below): an order sent to men under
         canopies is an order to nobody. */
      if (spec.drop) {
        const men = made.map((id     ) => this.entity(id)).filter(Boolean);
        for (const u of men) { u.airborneReserve = true; u.alive = false; u.dead = false; u.editorRemoved = true; u.path = []; }
        const q      = { drop: spec.drop, x: o.at.x, y: o.at.y, team: o.team, men };
        if (spec.height > 0) q.height = spec.height;
        if (spec.rig) q.rig = spec.rig;
        if (o.drop && o.drop.asked != null) q.axis = o.drop.asked;
        const r = spec.hand ? this.adminJump(q) : this.adminDrop(q);
        if (!r || !r.ok) {
          /* nothing went: the men made for it are taken off again, and their sections with them */
          for (const u of men) { u.airborneReserve = false; u.alive = false; u.editorRemoved = true; u.unmanned = true; }
          for (const key of sections) { const sq = this.squads.find((x     ) => x.key === key); if (sq) sq.editorRemoved = true; }
          return { error: r && r.error || 'They could not be dropped.' };
        }
        const kind = ORDER_OF[spec.doing];
        if (kind) (this.lineDrops || (this.lineDrops = [])).push({ k: o.k, team: o.team, sections: sections.slice(), ids: made.slice(), kind, doing: spec.doing, to: o.to ? { x: o.to.x, y: o.to.y } : { x: o.at.x, y: o.at.y }, since: this.time });
        const all = made.concat((r.made || []).filter((id     ) => !made.includes(id)));
        return { made: all, sections, air: r.air, said: made.length + ' ' + g + 'men of ' + SIDE_NAME(o.team) + kit + ' (' + sections.join(', ') + '). ' + String(r.said).replace(/ of (BLUE|RED)/, '') +
          (kind ? ' Once down and out of their harnesses: ' + (VERB[spec.doing] || spec.doing) + ' ' + where + '.' : '') };
      }
      if (spec.doing === 'sneak') sneakParty(this, o.k, made, sections, o.team);
      netJoin(this);
      /* The order. A section that was told nothing is the company's to use, as any other. */
      const kind = ORDER_OF[spec.doing];
      let ordered = 0;
      if (kind) for (const key of sections) if (orderSection(this, key, kind, o.to || o.at, spec.doing === 'sneak')) ordered++;
      return { made, sections, said: made.length + ' ' + g + 'men of ' + SIDE_NAME(o.team) + kit + ' (' + sections.join(', ') + ')' + (ordered ? ', ' + (VERB[spec.doing] || spec.doing) + ' ' + where : '') + '.' };
    };
    /* A party going in unseen: covert in the detachments' sense (extraction.js concealmentOf: how slowly an eye makes
       them out, by each man's fieldcraft and how low he is), holding its fire, and watched by the system below for the
       moment it is found. Hold fire is a standing order (roeOrder): a man's fire rule is set from it on every think
       (ai-soldier.js). */
    function sneakParty(sim     , k        , ids       , sections          , team        )       {
      sim.covertWork = (sim.covertWork || 0) + 1;
      for (const id of ids) { const u = sim.entity(id); if (u) { u.covert = true; u.exposed = false; u.roeOrder = 'hold'; u.roe = 'hold'; } }
      (sim.lineParties || (sim.lineParties = [])).push({ k, ids: ids.slice(), sections: sections.slice(), team, since: sim.time, found: null, arrived: null });
    }
    /* A section given its order as the player's own are, over its net (playerTask, giveSectionTask). */
    function orderSection(sim     , key        , kind        , at     , quiet         )          {
      if (!sim.playerTask || !sim.giveSectionTask) return false;
      const t = sim.playerTask(key, kind, at);
      if (!t) return false;
      if (quiet) { t.quiet = true; t.reason = 'Ordered: go there unseen'; }
      return !!sim.giveSectionTask(key, t);
    }
    /* (At a word 7.373) Men and vehicles a line dropped, down: each section its order once nobody of it is still coming
       (aboard, in the air, hung up, or in his harness) and somebody of it is on his feet; a vehicle sent on its way
       once its crew have de-rigged it and taken their stations. A drop nobody is left of is let go. */
    P.spawnLineLanded = function ()       {
      const keep        = [];
      let joined = false;
      for (const d of this.lineDrops) {
        if (d.vehicle) {
          const crew = new Set(d.ids);
          const v = (this.vehicles || []).find((w     ) => typeof w.id === 'string' && w.id.indexOf('drop-load-') === 0 && !w.editorRemoved && (w.crew || []).some((c     ) => c.unitId != null && crew.has(c.unitId)));
          if (v && !v.rigged && v.hp > 0) { if (this.groupOrder) this.groupOrder([v.id], d.kind === 'hold' ? 'move' : d.kind, d.to); continue; }
          /* still to come: its crew alive and on their way to it, in the air or aboard */
          if (d.ids.some((id     ) => { const u = this.entity(id); return u && !u.dead && (u.alive || u.aboard != null); }) && this.time - d.since < 1800) keep.push(d);
          continue;
        }
        const left           = [];
        for (const key of d.sections) {
          let coming = 0, up = 0;
          const ids        = [];
          for (const id of d.ids) {
            const u = this.entity(id);
            if (!u || u.squad !== key || u.dead) continue;
            if (u.aboard != null || u.airborneReserve || u.jump || u.inAir) coming++;
            else if (u.alive && !u.editorRemoved) { up++; ids.push(id); }
          }
          if (coming) { left.push(key); continue; }
          if (!up) continue;
          if (!joined) { netJoin(this); joined = true; }
          if (d.doing === 'sneak') sneakParty(this, d.k, ids, [key], d.team);
          orderSection(this, key, d.kind, d.to, d.doing === 'sneak');
        }
        if (left.length) { d.sections = left; keep.push(d); }
      }
      this.lineDrops = keep;
    };
    if (root.CinderEngine) root.CinderEngine.system({
      name: 'spawnLine.landed',
      reads: ['units', 'time'], writes: ['units'],
      phase: 'end',
      when: (sim     ) => !!sim.lineDrops && sim.lineDrops.length > 0,
      every: 0.5,
      run(sim     ) { sim.spawnLineLanded(); },
    });

    /* A party going in unseen is found when one of the other side sees one of them, when one of them fires, or when
       they are fired on: then all of them are seen men (exposed), free to fire, and their move is an ordinary one. One
       that gets where it was going unfound is free to fire from there: the first round it fires gives it away. */
    P.spawnLineUnseen = function ()       {
      for (const pt of this.lineParties) {
        if (pt.found != null) continue;
        const men = pt.ids.map((id     ) => this.entity(id)).filter((u     ) => u && u.alive && !u.editorRemoved);
        if (!men.length) { pt.found = this.time; pt.why = 'gone'; continue; }
        const mine = new Set(men.map((u     ) => u.id));
        let why                = null;
        for (const u of men) {
          if ((u.shotAt ?? -1e9) > pt.since) { why = 'fired'; break; }
          if ((u.shotAtAt ?? -1e9) > pt.since) { why = 'fired on'; break; }
        }
        if (!why) for (const v of this.units) {
          if (v.team === pt.team || !v.alive || v.zombie || v.editorRemoved || !v.seen || !v.seen.length) continue;
          for (const id of v.seen) if (mine.has(id)) { why = 'seen'; break; }
          if (why) break;
        }
        if (why) {
          pt.found = this.time; pt.why = why;
          for (const u of men) { u.exposed = true; u.roeOrder = 'free'; u.roe = 'free'; }
          for (const key of pt.sections) { const t = this.sectionAI?.[key]?.task; if (t) t.quiet = false; }
          this.log?.('FOUND', 'Line ' + pt.k + ' has been ' + (why === 'seen' ? 'seen' : why === 'fired' ? 'given away by its own fire' : 'fired on') + ' after ' + Math.round(this.time - pt.since) + ' s.');
          continue;
        }
        if (pt.arrived == null && pt.sections.every((key        ) => { const s = this.sectionAI?.[key]; return !s || s.status === 'IN POSITION' || s.done; })) {
          pt.arrived = this.time;
          for (const u of men) { u.roeOrder = 'free'; u.roe = 'free'; }
        }
      }
    };
    if (root.CinderEngine) root.CinderEngine.system({
      name: 'spawnLine.unseen',
      reads: ['units'], writes: ['units'],
      phase: 'end',
      when: (sim     ) => !!sim.lineParties && sim.lineParties.length > 0,
      every: 0.25,
      run(sim     ) { sim.spawnLineUnseen(); },
    });

    /* The police and the town's people: the field tools' own makers, one for each, a few metres apart. */
    LINE.makers.police = function (           spec     , o     )      {
      const n = o.spots.length, made        = [], spots = o.spots;
      let said = '';
      /* (adminSpawnNow, not adminSpawn: the line keeps one undo for all it made. Each officer had kept his own as
         well, so a line of four took five presses of undo to be done with, four of them undoing nothing.) */
      for (const p of spots) { const r = this.adminSpawnNow({ kind: spec.role === 'SERGEANT' ? 'sergeant' : 'officer', x: p.x, y: p.y, car: !!spec.car }); if (r.ok) { made.push(...r.made); said = r.said; } }
      if (!made.length) return { error: 'No room for them there.' };
      return { made, said: n > 1 ? spots.length + (spec.role === 'SERGEANT' ? ' sergeants' : ' officers') + (spec.car ? ', each with his car' : '') + '.' : said };
    };
    LINE.makers.people = function (           spec     , o     )      {
      const made        = [];
      for (const p of o.spots) { const r = this.adminSpawnNow({ kind: 'civilian', x: p.x, y: p.y }); if (r.ok) made.push(...r.made); }
      if (!made.length) return { error: 'No room for anyone there.' };
      return { made, said: made.length + (made.length > 1 ? ' of the town\'s people.' : ' of the town\'s people.') };
    };

    /* Vehicles: each by makeVehicle, on ground its hull fits, facing where it is going, and sent there as a vehicle is
       (groupOrder, which gives a vehicle its order as the player's own). */
    LINE.makers.vehicle = function (           spec     , o     )      {
      const C = S.vehicleClasses[spec.vehicle], made        = [];
      /* (At a word 7.373) BY AIR: each on its platform from its own aircraft, its crew out after it to de-rig it (the
         battle's own vehicle drop). The vehicle is the battle's from the moment it leaves the ramp; where it was sent
         it goes when its crew have it (spawnLineLanded). */
      if (spec.drop) {
        const air      = { aircraft: [], loads: 0 }, kind = ORDER_OF[spec.doing];
        let n = 0, why = '', said = '';
        for (const p of o.marks) {
          const q      = { drop: 'vehicle', x: p.x, y: p.y, team: o.team, cls: spec.vehicle };
          if (spec.height > 0) q.height = spec.height;
          if (o.drop && o.drop.asked != null) q.axis = o.drop.asked;
          const r = this.adminDrop(q);
          if (!r || !r.ok) { why = r && r.error || 'It could not be dropped.'; continue; }
          n++; said = r.said; made.push(...r.made); air.aircraft.push(...r.air.aircraft);
          if (kind && o.to) (this.lineDrops || (this.lineDrops = [])).push({ k: o.k, team: o.team, vehicle: true, ids: r.made.slice(), kind, to: { x: o.to.x, y: o.to.y }, since: this.time });
        }
        if (!n) return { error: why };
        return { made, air, said: (n > 1 ? n + ' ' + C.name + 's, each on its platform with its crew after it' : 'A ' + C.name + ' on its platform, its crew after it') + ', of ' + SIDE_NAME(o.team) +
          String(said).replace(/^.*? running in/, ' running in') + (kind && o.to ? ' De-rigged and crewed, ' + (n > 1 ? 'they go' : 'it goes') + ' to ' + placeName(spec.to) + '.' : '') };
      }
      o.spots.forEach((p     , j        ) => {
        const v = this.makeVehicle(o.team, spec.vehicle, { x: p.x, y: p.y, angle: o.face }, 'line-' + spec.vehicle + '-' + o.k + '-' + (j + 1));
        v.placed = { x: v.x, y: v.y }; v.line = o.k;
        made.push(v.id);
      });
      if (!made.length) return { error: 'No room for a ' + C.name + ' there.' };
      const kind = ORDER_OF[spec.doing];
      if (kind && o.to && this.groupOrder) this.groupOrder(made, kind === 'hold' ? 'move' : kind, o.to);
      return { made, said: made.length + ' ' + C.name + (made.length > 1 ? 's' : '') + ' (' + C.role.toLowerCase() + ') of ' + SIDE_NAME(o.team) + (kind && o.to ? ', on the way to ' + placeName(spec.to) : '') + '.' };
    };

    /* (At a word 7.373) Loads, by the battle's own resupply drop: each a crate under its canopy off the ramp, an
       ammunition point where it comes to rest. Loose things, by the battle's own (sandbox.ts adminThing): put down in
       a row, or let fall from a height. */
    LINE.makers.load = function (           spec     , o     )      {
      const q      = { drop: 'bundle', x: o.at.x, y: o.at.y, team: o.team, count: o.drop ? o.drop.n : spec.n };
      if (spec.height > 0) q.height = spec.height;
      if (spec.rig) q.rig = spec.rig;
      if (o.drop && o.drop.asked != null) q.axis = o.drop.asked;
      const r = this.adminDrop(q);
      if (!r || !r.ok) return { error: r && r.error || 'They could not be dropped.' };
      return { made: r.made, air: r.air, said: String(r.said).replace(/ of (BLUE|RED)/, ' for ' + SIDE_NAME(o.team)) };
    };
    LINE.makers.thing = function (           spec     , o     )      {
      const r = this.adminThing({ thing: spec.thing, x: o.at.x, y: o.at.y, count: o.spots.length, height: spec.height > 0 ? spec.height : 0 });
      if (!r || !r.ok) return { error: r && r.error || 'No room for it there.' };
      return { made: [], things: r.things, said: r.said };
    };

    /* ---- describe: the field said back as lines (7.33) -----------------------------------------------------------
       Every group on the field as the line that would make it again, in the standard form (LINE.say), so a scene can
       be handed on as text: "describe" prints the lines, "copy" puts them on the clipboard, and the lines run in turn
       rebuild what is there. A group is what the battle already groups: a section by its key, and for everything with
       no section (the infected, the town's people, the police, vehicles) bodies of one kind and side standing together,
       joined while each is within `link` metres of another (single linkage, so a strung-out file is one group).
       Said from what the men are now, not from what made them: where they stand (the middle of the group), their
       roles, their kit, and what they were last ordered to do. What the line has no word for yet is said as a comment
       ("# ...") with the reason, which the runner skips, so nothing on the field goes unmentioned. */
    const DESCRIBE = { link: { infected: 8, people: 10, police: 15, vehicle: 25 }, round: 10 };
    LINE.describeModel = DESCRIBE;
    const r1 = (v        ) => Math.round(v * DESCRIBE.round) / DESCRIBE.round;
    function clusters                                    (list     , link        )        {
      const out        = [], done = new Set   (), l2 = link * link;
      for (const a of list) {
        if (done.has(a)) continue;
        const g = [a]; done.add(a);
        for (let i = 0; i < g.length; i++) for (const b of list) if (!done.has(b) && (b.x - g[i].x) ** 2 + (b.y - g[i].y) ** 2 <= l2) { done.add(b); g.push(b); }
        out.push(g);
      }
      return out;
    }
    const mid = (g       ) => ({ x: r1(g.reduce((s, u) => s + u.x, 0) / g.length), y: r1(g.reduce((s, u) => s + u.y, 0) / g.length) });
    const ROLE_KIND                         = { RIFLE: 'riflemen', MG: 'machine gunners', AT: 'anti-tank men', MARKSMAN: 'marksmen', SCOUT: 'scouts', MEDIC: 'medics', ENGINEER: 'engineers' };
    /* What a section was last ordered, as a doing and a point: the order the player's own go out as (ai-orders.js
       giveSectionTask keeps it in the company's issued list). A section the battle runs itself has no doing: remade, it
       is the company's to use again. */
    P.spawnLineDoing = function (key        , team        )      {
      const party = (this.lineParties || []).find((p     ) => p.found == null && p.sections.includes(key));
      const co = this.companyNode ? this.companyNode(team) : null, own = this.sectionAI && this.sectionAI[key] && this.sectionAI[key].task;
      /* The newer of the order he is working to and the one the company last sent him (it may still be on its way). */
      const sent = co && co.issued && co.issued[key], mine = own && own.by === 'player' ? own : null;
      const t = mine && (!sent || sent.by !== 'player' || (mine.issued ?? 0) >= (sent.issued ?? 0)) ? mine : sent;
      if (!t || t.by !== 'player') return party ? { doing: 'sneak' } : null;
      const pt = (p     ) => p && p.x != null ? { pt: { x: r1(p.x), y: r1(p.y) } } : undefined;
      if (t.type === 'MOVE') return { doing: party || t.quiet ? 'sneak' : t.bound === 'never' ? 'rush' : 'move', to: pt(t.at) };
      if (t.type === 'ATTACK') return { doing: t.via ? 'flank' : 'assault', to: pt(t.at) };
      if (t.type === 'SUPPORT') return { doing: 'suppress', to: pt(t.target) };
      if (t.type === 'DEFEND') return { doing: 'hold' };
      return null;
    };
    /* -> { lines, groups: [{ line, ids, spec }], unsaid: [{ line, why }] } */
    P.spawnLineDescribe = function ()      {
      const groups        = [], unsaid        = [];
      /* (At a word 7.373: a man in the air or still in his harness is said with the drop, below, not as a man standing
         where his canopy happens to be) */
      const free = (u     ) => u.alive && !u.editorRemoved && !u.lifted && !u.departed && !u.aboardHost && !u.mounted && !u.embarkedUnit && !u.inAir && !u.jump;
      /* Men in sections. */
      const bySquad = new Map               ();
      for (const u of this.units) {
        if (!free(u) || u.zombie || u.vehicle || u.civilian || u.police) continue;
        const key = (u.squad || '?') + '|' + u.team;
        if (!bySquad.has(key)) bySquad.set(key, []);
        bySquad.get(key) .push(u);
      }
      const armies = (team        ) => this.factionKey ? this.factionKey(team) : null;
      for (const [key, men] of bySquad) {
        const team = men[0].team, sq = (this.squads || []).find((q     ) => q.key === men[0].squad && q.team === team);
        const roles                         = {};
        for (const u of men) { const r = ROLE_KIND[u.role] ? u.role : 'RIFLE'; roles[r] = (roles[r] || 0) + 1; }
        const one = Object.keys(roles).length === 1 ? Object.keys(roles)[0] : null;
        const spec      = one ? { kind: ROLE_KIND[one], cls: 'men', role: one } : { kind: 'soldiers', cls: 'men', roles };
        spec.n = men.length; spec.side = team === 1 ? 1 : 0;
        const kits = new Set(men.map((u     ) => u.kitArmy || u.faction));
        const outfit = sq && sq.lineOutfit || (kits.size > 1 ? 'random' : [...kits][0] !== armies(team) ? [...kits][0] : null);
        if (outfit) spec.outfit = outfit;
        if (sq && sq.lineGrade) { const g = GRADES.find(r => r[1] === sq.lineGrade); if (g) { spec.grade = g[1]; spec.training = g[2]; } }
        spec.at = { pt: mid(men) };
        const d = this.spawnLineDoing(men[0].squad, team);
        if (d) { spec.doing = d.doing; if (d.to) spec.to = d.to; }
        groups.push({ spec, ids: men.map((u     ) => u.id), squad: men[0].squad });
      }
      /* The infected, by kind. */
      const inf = this.infectedAll ? [...this.infectedAll()].filter((z     ) => z.alive && z.zombie && !z.editorRemoved && z.x >= 0 && z.y >= 0 && z.x <= this.map.w && z.y <= this.map.h) : [];
      const kinds = [...new Set(inf.map((z     ) => z.zombie))];
      for (const k of kinds) for (const g of clusters(inf.filter((z     ) => z.zombie === k), DESCRIBE.link.infected)) {
        const known = SAY[k];
        if (!known) { unsaid.push({ line: '# ' + g.length + ' infected (' + k + ') at ' + mid(g).x + ',' + mid(g).y, why: 'the line has no word for them' }); continue; }
        groups.push({ spec: { kind: k, cls: 'infected', type: k, side: 'infected', n: g.length, at: { pt: mid(g) } }, ids: g.map((z     ) => z.id) });
      }
      /* The police, by role and whether each has his car; the town's people. */
      const cops = this.units.filter((u     ) => free(u) && u.police && !u.zombie);
      for (const role of ['PATROL', 'SERGEANT']) for (const car of [false, true]) {
        const list = cops.filter((u     ) => (u.police.role === 'SERGEANT') === (role === 'SERGEANT') && !!u.police.car === car);
        for (const g of clusters(list, DESCRIBE.link.police)) groups.push({ spec: { kind: role === 'SERGEANT' ? 'sergeants' : 'officers', cls: 'police', role, car: car || undefined, n: g.length, side: 0, against: 1, at: { pt: mid(g) } }, ids: g.map((u     ) => u.id) });
      }
      const civ = this.units.filter((u     ) => free(u) && u.civilian && !u.zombie);
      for (const g of clusters(civ, DESCRIBE.link.people)) groups.push({ spec: { kind: 'townspeople', cls: 'people', n: g.length, side: 0, at: { pt: mid(g) } }, ids: g.map((u     ) => u.id) });
      /* Vehicles, by class and side; a police car goes with its officer. */
      const VK                         = {};
      for (const [, k] of KINDS) if (k.cls === 'vehicle' && k.vehicle && !VK[k.vehicle]) VK[k.vehicle] = k.kind;
      const vs = (this.vehicles || []).filter((v     ) => v.hp > 0 && !v.editorRemoved && !v.police && !v.destroyed && !v.departed);
      const vkeys = [...new Set(vs.map((v     ) => v.vehicleClass + '|' + v.team))]            ;
      for (const vk of vkeys) {
        const [cls, team] = vk.split('|');
        for (const g of clusters(vs.filter((v     ) => v.vehicleClass + '|' + v.team === vk), DESCRIBE.link.vehicle)) {
          if (!VK[cls]) { unsaid.push({ line: '# ' + g.length + ' ' + cls + ' of ' + SIDE_NAME(+team) + ' at ' + mid(g).x + ',' + mid(g).y, why: 'the line has no word for a ' + cls }); continue; }
          groups.push({ spec: { kind: VK[cls], cls: 'vehicle', vehicle: cls, n: g.length, side: +team === 1 ? 1 : 0, at: { pt: mid(g) } }, ids: g.map((v     ) => v.id) });
        }
      }
      for (const g of groups) {
        const s = g.spec;
        if (s.cls !== 'infected' && s.cls !== 'people' && s.against == null) s.against = s.side === 0 ? 1 : 0;
        g.line = say(s);
      }
      /* (At a word 7.373) What is in the air: said, and not remade. A line cannot put an aircraft back on its run with
         its stick aboard, nor a man back under the canopy he has; so each is a comment with where and how far along. */
      const AB = this.airborne;
      if (AB) {
        for (const a of AB.aircraft || []) if (a.remaining > 0) unsaid.push({
          line: '# ' + (a.kind === 'bundle' ? a.remaining + (a.remaining > 1 ? ' loads' : ' load') : a.kind === 'vehicle' ? 'a vehicle on its platform and its crew' : a.remaining + (a.remaining > 1 ? ' men' : ' man')) + ' of ' + SIDE_NAME(a.team) + ' aboard an aircraft ' + (a.state === 'DROPPING' ? 'over' : 'running in on') + ' ' + r1(a.dz.x) + ',' + r1(a.dz.y),
          why: 'a drop under way is not remade' });
        for (const team of [0, 1]) {
          const up = this.units.filter((u     ) => u.team === team && !u.dead && !u.editorRemoved && (u.inAir || u.jump));
          if (up.length) unsaid.push({ line: '# ' + up.length + (up.length > 1 ? ' men' : ' man') + ' of ' + SIDE_NAME(team) + ' in the air or in their harnesses about ' + mid(up).x + ',' + mid(up).y, why: 'a man under his canopy is not remade' });
        }
        const loads = (AB.loads || []).filter((l     ) => l.state !== 'DOWN').length;
        if (loads) unsaid.push({ line: '# ' + loads + (loads > 1 ? ' loads' : ' load') + ' under canopies', why: 'a load in the air is not remade' });
      }
      /* Lines still waiting on the battle's clock or a condition, as they were set: they are part of the scene. */
      const waiting = (this.linePending || []).map((p     ) => p.text);
      return { lines: groups.map(g => g.line).concat(waiting, unsaid.map(u => u.line + ': ' + u.why)), groups, unsaid, waiting };
    };

    /* ---- timers and triggers: a line made later (7.33) -----------------------------------------------------------
       "at 2:00 <line>" makes the line when the battle's clock reaches 2:00; "in 30 s" and "every 90 s" inside a line
       are timers too, from now. "when <condition> then <line>" makes it when the condition holds, checked every step:

         a time            when 2:00 then ...               (the battle's clock, as "at")
         a shot            when first shot then ...          (any round fired in the battle; "a shot": one after now)
         men down          when B down >= 4 then ...         (a side, a section or a line: dead or down, not taken off)
         a place reached   when LINE 2 reaches the church within 15 m then ...   (any man of them, alive, that close)
         code              when { sim.time > 30 && sim.stats.shots > 100 } then ...   (developer switch)

       Conditions join with "and". A side is any side word the line reads (A, B, blue, red, the enemy); a section is its
       key ("RED 2"); "line 3" is the sections a third line made; a man is his name. A place is any place the line reads,
       or x,y. Each pending line is kept on the battle (sim.linePending) in its standard form with the "here" it was set
       with, so it means the same thing when it fires as when it was typed. "timers" lists them, "cancel 2" or "cancel
       all" takes them off.

       It hangs on the engine as a system (spawnLine.timers), run at the end of every step while a line waits, and with
       none waiting it does nothing at all, so a battle nobody typed a timer into is fought as before. The step's own
       work is done by the end phase, so the line is made there as it would be between steps: the placement rule's
       "between steps" (step-frame.js) is the battle not mid-step, and the frame's flag is lowered for the making alone. */
    const TIMERS = { reach: 10, keep: 40 };
    LINE.timerModel = TIMERS;
    /* "2:00" -> 120, "1:02:00" -> 3720, "90 s" or "90s" -> 90, "2 min" -> 120, "90" -> 90; null if it is not a time. */
    function timeOf(t        )                {
      const s = String(t || '').trim().toLowerCase();
      let m = s.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
      if (m) return m[3] != null ? +m[1] * 3600 + +m[2] * 60 + +m[3] : +m[1] * 60 + +m[2];
      m = s.match(/^(\d+(?:\.\d+)?)\s*([a-z]*)$/);
      if (m && (m[2] === '' || TIME_UNIT[m[2]] != null)) return +m[1] * (m[2] ? TIME_UNIT[m[2]] : 1);
      return null;
    }
    const clockOf = (t        ) => { t = Math.max(0, Math.round(t)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s).padStart(2, '0'); };
    LINE.timeOf = timeOf; LINE.clockOf = clockOf;
    /* Who a condition is about -> { side } | { line } | { squad } | { man } | { error }. */
    P.spawnLineWho = function (text        )      {
      const t = String(text || '').trim(), low = clean(t).join(' ');
      const sd = SIDES.find(r => r[0] === low);
      if (sd && (sd[1] === 0 || sd[1] === 1)) return { side: sd[1], said: SIDE_NAME(sd[1]) };
      const lm = low.match(/^line (\d+)$/);
      if (lm) return +lm[1] > 0 ? { line: +lm[1], said: 'line ' + lm[1] } : { error: 'No line 0.' };
      const q = (this.squads || []).find((q     ) => String(q.key).toLowerCase() === t.toLowerCase());
      if (q) return { squad: q.key, team: q.team, said: q.key };
      const man = this.units.find((u     ) => !u.zombie && (u.person && u.person.name || u.name) && String(u.person && u.person.name || u.name).toLowerCase() === t.toLowerCase());
      if (man) return { man: man.id, said: t };
      return { error: 'Who is "' + t + '"? A side (A, B), a section by its key, "line 3", or a man by his name.' };
    };
    P.spawnLineMenOf = function (who     )        {
      return this.units.filter((u     ) => !u.zombie && !u.editorRemoved && (who.side != null ? u.team === who.side && !u.civilian : who.squad != null ? u.squad === who.squad : who.line != null ? (this.squads || []).some((q     ) => q.line === who.line && q.key === u.squad) : u.id === who.man));
    };
    /* A condition's text -> { parts: [...] } or { error }. The text is kept as it was written, for "timers". */
    P.spawnLineCondition = function (text        , ctx     )      {
      const src = String(text || '').trim();
      const cm = src.match(/^\{([\s\S]*)\}$/);
      if (cm) {
        if (!LINE.dev.on) return { error: 'A condition in code is a test-bed line: turn the developer switch on first (type "dev on").' };
        try { return { parts: [{ code: new Function('sim', 'S', 'LINE', 'return (' + cm[1] + ');') }], bed: true }; } catch (e     ) { return { error: 'The condition does not read as code: ' + (e && e.message || e) }; }
      }
      const parts        = [];
      for (let p of src.split(/\s+and\s+/i)) {
        p = p.trim().replace(/^the\s+/i, '');
        const low = p.toLowerCase();
        const tm = low.match(/^(?:time\s*(?:>=|is|reaches|=)?\s*|it is\s+)?(.+)$/), t = tm ? timeOf(tm[1]) : null;
        if (t != null) { parts.push({ time: t }); continue; }
        if (/^first shot( fired)?$/.test(low)) { parts.push({ shot: 0 }); continue; }
        if (/^(a |any )?shots?( fired| is fired)?$/.test(low)) { parts.push({ shot: (this.stats && this.stats.shots) || 0 }); continue; }
        let m = p.match(/^(.+?)\s+(?:down|lost|loses|has lost|have lost)\s*(?:>=|=)?\s*(\d+)(?:\s+men)?$/i) || p.match(/^(\d+)\s+(?:of\s+)?(.+?)\s+(?:down|lost)$/i);
        if (m) {
          const [whoText, n] = /^\d+$/.test(m[1]) ? [m[2], +m[1]] : [m[1], +m[2]];
          const who = this.spawnLineWho(whoText);
          if (who.error) return who;
          parts.push({ down: n, who }); continue;
        }
        m = p.match(/^(.+?)\s+(?:reaches|reach|gets to|get to|arrives at|arrive at|is at|are at)\s+(.+)$/i);
        if (m) {
          const who = this.spawnLineWho(m[1]);
          if (who.error) return who;
          let placeText = m[2], r = TIMERS.reach;
          const wm = placeText.match(/\s+within\s+(\d+(?:\.\d+)?)\s*m?$/i);
          if (wm) { r = +wm[1]; placeText = placeText.slice(0, wm.index); }
          const xy = placeText.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
          const place = xy ? { pt: { x: +xy[1], y: +xy[2] } } : read('1 soldier to ' + placeText, ctx).spec.to;
          if (!place) return { error: 'Where is "' + placeText + '"? Any place the line reads, or x,y.' };
          if (place.here && !(ctx && ctx.here)) return { error: 'Click the map first: "here" is where you last clicked.' };
          parts.push({ reach: place, r, who }); continue;
        }
        return { error: 'The line cannot read "' + p + '" as a condition. It reads a time (2:00), "first shot", "B down >= 4", "LINE 2 reaches the church", or code in { }.' };
      }
      return { parts };
    };
    P.spawnLineHolds = function (c     , ctx     )          {
      for (const p of c.parts) {
        if (p.code) { try { if (!p.code.call(this, this, S, LINE)) return false; } catch (e) { return false; } continue; }
        if (p.time != null) { if (this.time < p.time - 1e-9) return false; continue; }
        if (p.shot != null) { if (!((this.stats && this.stats.shots || 0) > p.shot)) return false; continue; }
        if (p.down != null) { let n = 0; for (const u of this.spawnLineMenOf(p.who)) if (!u.alive) n++; if (n < p.down) return false; continue; }
        if (p.reach) {
          const men = this.spawnLineMenOf(p.who).filter((u     ) => u.alive);
          const at = men.length ? this.spawnLinePoint(p.reach, ctx, men[0].team) : null;
          if (!at || !men.some((u     ) => (u.x - at.x) ** 2 + (u.y - at.y) ** 2 <= p.r * p.r)) return false;
          continue;
        }
      }
      return true;
    };
    /* The line a timer will make, in its standard form, with "here" written down as the point it was. */
    function keptLine(spec     , ctx     )         {
      const s = { ...spec }; delete s.delay; delete s.every;
      if (s.at && s.at.here && ctx && ctx.here) s.at = { pt: { x: r1(ctx.here.x), y: r1(ctx.here.y) } };
      if (s.to && s.to.here && ctx && ctx.here) s.to = { pt: { x: r1(ctx.here.x), y: r1(ctx.here.y) } };
      return say(s);
    }
    /* A line kept to be made later. o: { at } a battle time | { cond } a condition | { every } seconds between. */
    P.spawnLinePending = function (lineText        , o     , ctx     )      {
      const r = read(lineText, ctx);
      if (r.why) return { error: r.why, read: r };
      if (r.unread.length) return { error: 'The line cannot read "' + r.unread.join(' ') + '".', read: r };
      const cant = this.spawnLineCan({ ...r.spec, delay: undefined, every: undefined });
      if (cant) return { error: cant, read: r };
      /* A timer inside the line itself (as "describe" says a repeating one back: "at 0:30 <line> every 90 s") is kept,
         not dropped: "every" repeats from that time and "in" waits after it. A condition has no time to count from. */
      if (r.spec.delay != null || r.spec.every != null) {
        if (o.cond) return { error: 'A line made on a condition is made when it holds: say "in" or "every" with "at", not with "when".', read: r };
        o = { ...o, at: o.at + (r.spec.delay || 0), every: o.every || r.spec.every };
      }
      const line = r.spec.scene != null || !r.spec.kind ? say(r.spec) : keptLine(r.spec, ctx);
      const id = this.lineTimerSerial = (this.lineTimerSerial || 0) + 1;
      const e      = { id, line, set: this.time, ctx: { here: ctx && ctx.here ? { x: ctx.here.x, y: ctx.here.y } : null, places: ctx && ctx.places || [] } };
      if (o.cond) { e.cond = o.cond; e.condText = o.condText; e.text = 'when ' + o.condText + ' then ' + line; }
      else { e.at = o.at; if (o.every) e.every = o.every; e.text = 'at ' + clockOf(e.at) + ' ' + line + (o.every ? ' every ' + o.every + ' s' : ''); }
      (this.linePending || (this.linePending = [])).push(e);
      (this.adminLog || (this.adminLog = [])).push({ t: Math.round(this.time * 10) / 10, kind: 'line', what: 'set #' + id, line: e.text });
      this.adminUsed = true;
      if (o.cond && o.bed) this.testBed = true;
      return { ok: true, made: [], timer: e, said: 'Set #' + id + ': ' + (e.cond ? 'when ' + o.condText : 'at ' + clockOf(e.at) + (o.every ? ', then every ' + o.every + ' s' : '') + ' (in ' + clockOf(e.at - this.time) + ')') + ', ' + line + '.' };
    };
    P.spawnLineLater = function (r     , ctx     )      {
      /* "every 90 s" alone starts now (at the end of this step) and comes again every 90 s; "in 30 s" waits first. */
      const spec = r.spec, at = this.time + (spec.delay != null ? spec.delay : 0);
      return this.spawnLinePending(keptLine(spec, ctx), { at, every: spec.every }, ctx);
    };
    /* Run what is due: made as between steps (see above), the result kept (sim.lineFired) and logged. */
    P.spawnLineTimers = function ()       {
      const due        = [];
      for (const e of this.linePending) if (e.cond ? this.spawnLineHolds(e.cond, e.ctx) : this.time >= e.at - 1e-9) due.push(e);
      if (!due.length) return;
      for (const e of due) {
        if (e.every) e.at += e.every; else this.linePending.splice(this.linePending.indexOf(e), 1);
        const was = this.inStep;
        let r     ;
        this.inStep = false;
        try { r = this.spawnLine(e.line, e.ctx); } catch (err     ) { r = { error: String(err && err.message || err) }; } finally { this.inStep = was; }
        const f = { id: e.id, t: Math.round(this.time * 100) / 100, text: e.text, ok: !!r.ok, said: r.ok ? r.said : 'No: ' + r.error, made: r.made || [] };
        (this.lineFired || (this.lineFired = [])).push(f);
        if (this.lineFired.length > TIMERS.keep) this.lineFired.shift();
        this.log?.('LINE', '#' + e.id + ' at ' + clockOf(this.time) + ': ' + f.said);
      }
    };
    if (root.CinderEngine) root.CinderEngine.system({
      name: 'spawnLine.timers',
      reads: ['units', 'time'], writes: ['units'],
      phase: 'end',
      after: ['spawnLine.unseen'],
      when: (sim     ) => !!sim.linePending && sim.linePending.length > 0,
      run(sim     ) { sim.spawnLineTimers(); },
    });

    /* ---- the commands: everything typed into the line, one or many lines --------------------------------------
       spawnLineCommand(text, ctx) -> { ok, said, lines?, results? } | { error }. Several lines (one to a row, as
       "describe" writes them) run in turn; a row starting "#" is a comment. "describe", "timers", "cancel n|all",
       "at <time> <line>" and "when <condition> then <line>" are the line's own; anything else is a line to make
       (spawnLine). "copy", "help" and "dev on|off" belong to the page (spawn-line-ui.js), which has the clipboard. */
    P.spawnLineCommand = function (text        , ctx      )      {
      ctx = ctx || {};
      const rows = String(text || '').split(/\r?\n/).map(s => s.trim()).filter(s => s && s[0] !== '#');
      if (rows.length > 1) {
        const results = rows.map(row => this.spawnLineCommand(row, ctx));
        const ok = results.filter((r     ) => r.ok).length;
        return { ok: ok > 0, results, said: ok + ' of ' + rows.length + ' lines done' + (ok < rows.length ? '; ' + results.filter((r     ) => !r.ok).map((r     ) => r.error).slice(0, 2).join(' ') : '.') };
      }
      const t = rows[0] || '', low = t.toLowerCase();
      if (!t) return { error: 'Nothing to do.' };
      if (low === 'describe' || low === 'describe the field') {
        const d = this.spawnLineDescribe();
        return { ok: true, lines: d.lines, groups: d.groups, said: d.lines.length ? d.lines.length + ' lines rebuild what is on the field.' : 'Nothing on the field to describe.' };
      }
      if (low === 'timers' || low === 'timer' || low === 'pending') {
        const list = (this.linePending || []).map((e     ) => '#' + e.id + ' ' + e.text + (e.cond ? '' : ' (in ' + clockOf(e.at - this.time) + ')'));
        return { ok: true, lines: list, said: list.length ? list.length + ' waiting: ' + list.join('; ') : 'No line is waiting.' };
      }
      const cm = low.match(/^cancel\s+(?:#?(\d+)|(all))$/);
      if (cm) {
        const P0 = this.linePending || [], before = P0.length;
        this.linePending = cm[2] ? [] : P0.filter((e     ) => e.id !== +cm[1]);
        const n = before - this.linePending.length;
        return n ? { ok: true, said: n + (n > 1 ? ' lines' : ' line') + ' cancelled.' } : { error: 'No line #' + cm[1] + ' is waiting ("timers" lists them).' };
      }
      /* (At a word 7.373) The wind near the ground, by hand (sandbox.ts adminWind): "wind" alone says it; "wind 8 from
         the west" sets it, in metres a second unless knots, km/h or mph are said; "wind calm" stills it. Undone as any
         edit is. */
      /* (At a word 7.373) A fire mission by hand, the battle's own (sandbox.ts adminFire): "fire mortars on here", "fire
         guns for B on the church", "fire air on the enemy", and "danger close" where the side's own men are inside
         the asset's danger distance; "illuminate here" is one illumination round. The place is read as any line's. */
      const fm = low.match(/^(?:fire mission|call for fire|fire|shell)\s+(?:the\s+|a\s+|an\s+)?(mortars?|guns?|artillery|battery|air ?strikes?|air|jets?)\b(.*)$/) || low.match(/^(illuminate|illumination|illum|light up)\b(.*)$/);
      if (fm) {
        if (!this.adminSpawn) return { error: 'No fire missions in this battle.' };
        const asset = /^(illum|light)/.test(fm[1]) ? 'illum' : /^mortar/.test(fm[1]) ? 'mortar' : /^(gun|artillery|battery)/.test(fm[1]) ? 'gun' : 'air';
        let close = false;
        const rest = fm[2].replace(/\bdanger[ -]close\b/, () => { close = true; return ' '; });
        const r = read('1 soldier ' + rest, ctx), sp = r.spec;
        if (r.unread.length) return { error: 'The line cannot read "' + r.unread.join(' ') + '" of a fire mission. Say "fire mortars on here", "fire guns for B on the church danger close", "illuminate the centre".' };
        const team = sp.side === 1 ? 1 : 0, where = sp.to || sp.at;
        const p = where ? this.spawnLinePoint(where, ctx, team) : ctx.here ? { x: ctx.here.x, y: ctx.here.y } : null;
        if (!p) return { error: where ? 'Nowhere on this map is ' + placeName(where) + '.' : 'Say where: "fire mortars on here" (click the map first), or on a place.' };
        return this.adminSpawn({ kind: 'fire', asset, x: p.x, y: p.y, team, close });
      }
      const wm0 = low.match(/^(?:set\s+)?(?:the\s+)?wind\b(.*)$/);
      if (wm0) {
        if (!this.adminSpawn) return { error: 'The wind cannot be set in this battle.' };
        const tk = clean(wm0[1]), q      = { kind: 'wind' }, SPEED                         = { kt: 0.5144, kts: 0.5144, knot: 0.5144, knots: 0.5144, mph: 0.447, kph: 0.2778, kmh: 0.2778 };
        let bad = '', gustTo                = null, gustNext = false;
        for (let j = 0; j < tk.length; j++) {
          const w = tk[j];
          if (/^\d+(\.\d+)?$/.test(w)) {
            /* a speed and its unit: "8", "8 m/s" (read as "8 m s"), "15 kt", "30 km/h" */
            let v = +w;
            const u = tk[j + 1];
            if (SPEED[u] != null) { v *= SPEED[u]; j++; }
            else if (u === 'km' && tk[j + 2] === 'h') { v *= 0.2778; j += 2; }
            else if (u === 'm' && tk[j + 2] === 's') j += 2;
            else if (u === 'ms' || u === 'mps') j++;
            if (gustNext) gustTo = v; else q.speed = v;
            gustNext = false;
            continue;
          }
          if (w === 'gusting' || w === 'gusts' || w === 'gust') { gustNext = true; continue; }
          if (w === 'calm' || w === 'still' || w === 'none' || w === 'nil' || w === 'off') { q.speed = 0; continue; }
          if (w === 'from' || w === 'the' || w === 'at' || w === 'of' || w === 'to' || w === 'is' || w === 'a') continue;
          const two = COMPASS[w + ' ' + (tk[j + 1] || '')];
          if (two) { q.from = two; j++; continue; }
          if (COMPASS[w]) { q.from = COMPASS[w]; continue; }
          if (w.endsWith('erly') && COMPASS[w.slice(0, -4)]) { q.from = COMPASS[w.slice(0, -4)]; continue; }
          bad = w; break;
        }
        if (bad) return { error: 'The line cannot read "' + bad + '" of a wind. Say "wind 8 from the west" (metres a second unless kt, km/h or mph), "wind calm", or "wind" alone to hear it.' };
        if (gustTo != null && q.speed > 0) q.gust = Math.max(1, gustTo / q.speed);
        return this.adminSpawn(q);
      }
      const am = t.match(/^at\s+(\d+:\d{1,2}(?::\d{1,2})?|\d+(?:\.\d+)?\s*(?:s|sec|secs|second|seconds|m|min|mins|minute|minutes))\s+([\s\S]+)$/i);
      if (am) {
        const at = timeOf(am[1]) ;
        /* Said to the second (clockOf rounds), so a time within the second just gone is now, not past: a waiting
           line that "describe" gave back reads again however soon it is pasted. */
        if (at < this.time - 1) return { error: 'The battle is past ' + clockOf(at) + ' (it is ' + clockOf(this.time) + '): say a later time, or "in 30 s".' };
        return this.spawnLinePending(am[2], { at }, ctx);
      }
      const wm = t.match(/^when\s+([\s\S]+?)\s+then\s+([\s\S]+)$/i);
      if (wm) {
        const c = this.spawnLineCondition(wm[1], ctx);
        if (c.error) return { error: c.error };
        return this.spawnLinePending(wm[2], { cond: c, condText: wm[1].trim(), bed: c.bed }, ctx);
      }
      if (/^when\b/i.test(t)) return { error: 'Say "when <condition> then <line>": "when B down >= 4 then 8 soldiers for B from the east edge".' };
      return this.spawnLine(t, ctx);
    };
  }
  root.CinderSpawnLine = LINE;
  if (typeof module !== 'undefined') module.exports = LINE;
})(typeof globalThis !== 'undefined' ? globalThis : this);
