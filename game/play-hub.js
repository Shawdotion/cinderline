/* GENERATED from src/play-hub.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Depth 2.6 — one place to start from.

   The program has become a dozen games: a campaign with a depot behind it, district control, the
   trench, the command post, the fortress, the war economy, the zombie siege, six small maps and three
   scenarios, the depot's own ground, the sandbox. Every one of them was reachable, and every one of
   them was a value in a drop-down on a form, which is a place you can only find a thing you already
   know is there. Choosing what to play is the first decision anybody makes, and it deserves a screen.

   So this is that screen. It asks one question — what do you want to play? — and answers it with
   everything there is, grouped by what it is (a war, a battle, a fight at close quarters, the
   workshop), each with one line of what it is and what you do in it, and two ways in: QUICK START,
   which drops you into it under your command, and SET IT UP, which opens the operation form already
   set to it so you only change what you care about. The campaign and the depot are here too, as what
   they are rather than as a list of their screens. And what is new in this edition is listed with a
   way to go straight to each thing, because a feature nobody can find does not exist.

   Composition only: every way in is the program's own — the setup form's controls, launchOperation,
   the campaign and depot consoles. Nothing here decides how anything plays. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function')return;
const q=(s     )=>document.querySelector(s);
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};

/* What every quick start begins from, so that one preset does not leave the next one at night. */
const BASE={gameMode:'skirmish',scenario:'none',compactLayout:'',timeOfDay:'day',obstacles:'none',forceSize:'8',mapSize:'2000',
 /* Your army, and its usual enemy (Colours 4.4). */
 get factionBlue(){return window.CinderColours?CinderColours.mine():'coalition';},
 get factionRed(){return window.CinderColours?CinderColours.rival(CinderColours.mine()):'federation';},
 drones:'1',landingScale:'company',
 /* The first beach and its own way of landing, unless a card says otherwise (Shores 5.9). */
 coast:'classic',landingDoctrine:'classic',landingDefence:'period',landingWeight:'followon',
 /* The Foundry 7.0.20: both sides at the force size, the war's middle years with nothing changed by hand (writing the
    year fills everything under it afresh), and the ground left to the seed. */
 squadsBlue:'',squadsRed:'',foundryFrames:'',foundryYear:'four',country:'auto',
 /* (Into contact 7.342) the start lines at the edges, unless a card names an encounter */
 encounter:'none'};
const layouts=(window.CinderSim&&CinderSim.Simulation.compactLayouts)||{};
/* The Foundry 7.0.20: a fight of men against frames and nothing else — no guns off the map, no vehicles, no drones. */
const BARE={fireSupport:'none',armour:'none',transport:'none',drones:'0'};

const WAYS=[
 /* The range: a range to shoot on, in first person: guns on benches, magazines, sights, targets (firing-range.ts, guns.ts,
    range-targets.ts, range-ui.ts) */
 {group:'THE RANGE',note:'A range of its own: a shed of guns laid out on benches, a range house of six 25 m bays, ten lanes outdoors to 600 m. Take a gun up, look it over, load it, try another sight, zero it, and shoot at paper, steel that rings, targets that fall, run and walk.',items:[
  {key:'range',title:'The range',open:()=>(window       ).CinderRangeUI&&(window       ).CinderRangeUI.go({}),isNew:true,
   line:'You at the tables in the shed, the guns laid out unloaded with their magazines. E takes one up; I looks it over; R loads it.'},
 ]},
 /* The arena 7.189: a training hall where the battle's own men are measured (arena.ts, arena-ui.ts) */
 {group:'THE ARENA',note:'A training hall where the battle\'s own men are measured: three floors from fifty metres square to two hundred and fifty, problems from an empty floor to a village, any match from one against one to one against twenty, each side from untrained to elite. Rounds are short and follow one another; the board keeps the tally.',items:[
  {key:'arena',title:'The arena',open:()=>(window       ).CinderArena&&(window       ).CinderArena.open(),isNew:true,
   line:'Pick the floor, the problem and the match, and each side\'s grade. The round starts at once.'},
  ...((window       ).CinderArena?(window       ).CinderArena.pieces.map((p     ,i        )=>({key:'arena'+i,title:p.t,isNew:true,line:p.l,
   open:()=>(window       ).CinderArena.go(Object.assign({arms:'rifles',lights:'on'},p.s))})):[])
 ]},
 {group:'IN THE AIR',items:[
  {key:'watchDrop',title:'Air defence · The drop',isNew:true,
   open:()=>launchOperation(23,true,CinderSim.Simulation.airDefence.dropSettings()),
   line:'Transports bring ten paratroopers into an ordinary skirmish. Red has a Rook and a Bell section. Open Sandbox Field Tools for the observer record. The ground uses seed 23.'},
  /* The 172 7.148: the Cessna 172RG at its field, its pilot a man of the battle; F takes the controls (airstrip.ts, planes-page.ts) */
  /* (The race 7.152) the 172 against the battle's own aeroplanes round six gates over the field's country (airrace.ts) */
  {key:'race172',title:'Race the 172',open:()=>window.CinderPlanesPage&&CinderPlanesPage.openRace(),isNew:true,
   line:"The 172 in an air race over the field's country: six gates, two laps, against another 172 and a Spitfire, each flown by its own pilot on its own physics. Fly between the pylons at each gate or take ten seconds' penalty. Press F to race it yourself."},
  /* (Race day) more air races (airrace.ts): courses laid gate by gate, aeroplanes and helicopters together on a flying start
     on the lights, and a course through the other side's guns */
  ...[
   {key:'airCrazy',title:'Air race: the crazy track',spec:{course:'crazy',field:'everything'},
    line:'Everything that flies, together: the 172, a Spitfire, an H-60, a Mi-8, a Ka-52, a DAP and an MV-22 on a flying start on the lights. A low gate, a slalom, a climb to a high gate, a hairpin, a dive and a chicane, two laps; ten seconds for each gate missed.'},
   {key:'airLow',title:'Air race: helicopters, the low course',spec:{course:'low',field:'rotors'},
    line:'Six helicopters on a low, tight course of nine gates, twenty to forty metres up: each flies it at the bank its crew dares and the speed each bend allows, and keeps clear of the others.'},
   {key:'airFast',title:'Air race: aeroplanes, the fast course',spec:{course:'fast',field:'planes'},
    line:'Two 172s and two Spitfires round seven gates kilometres apart, climbing to 450 m and diving to 120: the Spitfire pilots pull four g, the 172s two, and each comes off the throttle for a bend his speed will not take.'},
   {key:'airWatch',title:'Air defence · Watch on wheels',spec:{course:'low',field:'rotors',threat:'watch'},
    line:'Six helicopters race the low course as Rook and Bell climb out of their vehicles. Follow the pilots with N or press C to visit the ground teams. The race record counts launches, flares and finishers separately.'},
   {key:'airGuns',title:'Air race: through the guns',spec:{course:'crazy',field:'everything',threat:'guns'},
    line:'The crazy track with the other side by it: four posts of a machine gunner and two riflemen, two of them with heat-seeking launchers. They fire at what they see; the helicopters flare and break for a missile and their door gunners answer.'},
  ].map((r     )=>({key:r.key,title:r.title,isNew:true,line:r.line,
   open:()=>window.CinderPlanesPage&&CinderPlanesPage.openRace(null,r.spec)})),
  {key:'fly172',title:'Fly the 172',open:()=>window.CinderPlanesPage&&CinderPlanesPage.open(),isNew:true,
   line:'A Cessna 172RG on the ramp of a country field, its pilot walking out to it. He walks round it, climbs in, starts up, taxis out and flies circuits; press F to take the controls from him, C for his seat.'},
  /* Wings W4a: an aircraft of Wings in the player's own hands, at the air viewer's airfield (wings-range.js) */
  {key:'flySpitfire',title:'Fly the Spitfire',open:()=>window.CinderWingsRange&&CinderWingsRange.open('spitfire'),isNew:true,
   line:'A stand-in Spitfire IX on the runway, its Merlin idling and its brakes on, flown by the forces on it: the stick, the rudder and the brakes in your hands. Open the throttle slowly and hold the swing.'},
  {key:'flyAirship',title:'Fly the steam airship',open:()=>window.CinderWingsRange&&CinderWingsRange.open('airship'),isNew:true,
   line:'A 120 m rigid airship of hydrogen and two steam engines, weighed off on the field. Let go ballast to rise, valve gas to come down, and drive her on the regulators.'},
  /* Tankers aloft: a rescue H-60 on a tanker's hose at dusk, the hose and its basket flown by their own physics (hose.ts, hose-scene.js) */
  {key:'onTheHose',title:'On the hose',open:()=>window.CinderHoseScene&&CinderHoseScene.open(),isNew:true,
   line:'Dusk two kilometres over the Grey Sea, the evening cumulus below: a tanker trails its hoses at 117 knots and a rescue H-60 closes on the left basket with its probe. Watch its pilot plug in and take fuel, or press P and fly the probe in yourself.'},
  /* Combat C5: fights in the air, every round and every wound the physics' (airfight.ts, wings-range.js) */
  {key:'fightFighters',title:'Fighter against fighter',open:()=>window.CinderWingsRange&&CinderWingsRange.fight&&CinderWingsRange.fight('dogfight'),isNew:true,
   line:'Two armed Spitfire stand-ins meet head on, one of the best pilots and an untrained one, their cannon and machine guns harmonised at 250 yards. Watch, or press P to take one and ENTER to fire.'},
  {key:'fightShipFighters',title:'Fighters against an airship',open:()=>window.CinderWingsRange&&CinderWingsRange.fight&&CinderWingsRange.fight('fighters'),isNew:true,
   line:'Two fighters close on an armed steam airship; her gunners lay their Maxims on them. Hydrogen leaks from every hole, and burns only where it gathers and is struck again.'},
  {key:'fightShips',title:'Airship against airship',open:()=>window.CinderWingsRange&&CinderWingsRange.fight&&CinderWingsRange.fight('ships'),isNew:true,
   line:'Two armed steam airships close and turn broadside; each gunner leads the other ship.'},
  /* Wings 7.18: a pilot out of his burning fighter, down among the enemy (airmen.ts) */
  {key:'fightDown',title:'Down over their line',open:()=>window.CinderWingsRange&&CinderWingsRange.fight&&CinderWingsRange.fight('down'),isNew:true,
   line:'A Blue pilot, his fighter on fire at 600 m over Red\'s posts: he gets out, comes down under his canopy, and on the ground makes for his own side as Red\'s men go to take him and his own go out for him. M follows the men out; T speeds the time.'},
  {key:'fightShipMen',title:'Men against an airship',open:()=>window.CinderWingsRange&&CinderWingsRange.fight&&CinderWingsRange.fight('men'),isNew:true,
   line:'An armed airship comes over a post at 450 m and climbs away as riflemen and machine gunners fire up at her; her gunners answer.'}]},
 /* (Open water, the naval road's first piece) the open sea, raised by the wind (waves.ts, atsea.ts, atsea-ui.js) */
 {group:'AT SEA',get items(){const S=window.CinderSim&&CinderSim.Simulation;return S&&S.atSea&&S.atSea.on&&window.CinderAtSeaUI?[
  {key:'openWater',title:'Open water',open:()=>CinderAtSeaUI.open(),isNew:true,
   line:'A square kilometre of open ocean raised by the wind you choose for as long as it has blown, with a swell from far off if you like: every wave running at the speed its length gives it, crests sharper than troughs, white where they break. The same sea every hull the battle floats rides.'}]:[];}},
 /* The chassis, piece 6 (racing.ts, racing-ui.js): a lap race on the battle's own ground, offered while the chassis runs
    (S.chassisModel.on: without it a car does not move). Racing's entry: only this. */
 {group:'ON THE ROAD',get items(){const S=window.CinderSim&&CinderSim.Simulation;return S&&S.chassisModel&&S.chassisModel.on&&S.racingModel&&S.racingModel.on?[
  {key:'circuit',title:'The circuit',open:()=>window.CinderCircuit&&CinderCircuit.open(),isNew:true,
   line:'Two patrol cars on a 2.3 km circuit of made road: straights, a hairpin, sweepers over a crest, a chicane. Each driver, untrained to elite, works the same pedals and wheel on the same tyres; watch two of them race, or take a car yourself.'},
  /* (the haul, piece two: proving.ts, proving-ui.js) the battle's lorries at work on every kind of road */
  ...(S.provingModel&&S.provingModel.on&&window.CinderProvingUI?[{key:'proving',title:'The proving ground',open:()=>CinderProvingUI.open(),isNew:true,
   line:'The battle’s lorries at work on a 7.8 km loop: a highway, a town, a country road, a gravel pass over a ridge in hairpins and a rutted track. Laden or empty, drivers untrained to elite, in rain, snow or at night; follow any lorry, or take its wheel.'}]:[])]:[];}},
 {group:'A BATTLE',items:[
  /* The ops room 7.2: a battle watched from the base's operations room, on its screens (ops-room.js); The command room
     7.9.6: walked as yourself (you.js), commanded from the plot table over the battalion net (post.js). */
  {key:'opsRoom',title:'The ops room',open:()=>window.CinderOpsRoom&&CinderOpsRoom.open(),isNew:true,
   line:'A company fight in the woods, fought in the background, and you at the door of the operations room at the base: walk in as yourself (W A S D, the mouse to look, V over your shoulder). The wall shows the company’s picture of the enemy as it was reported, the drone’s camera, a section leader’s helmet, the radio, every section’s last SITREP. At the plot table (E) your hand is on the glass: pick a section and an order, and the post calls the company commander on the battalion net.'},
  {key:'skirmish',title:'District Control',form:{},random:true,
   line:'Two companies fight for three sectors of a generated district. Forces, vehicles and every supporting arm rolled for you — or chosen.'},
  /* The wheat 7.30.2 (wheat.js): a section, a field of standing wheat, and a sniper told to wound and wait. */
  {key:'wheat',title:'A man in the wheat',form:{scenario:'wheat',compactLayout:'wheat',timeOfDay:'day'},isNew:true,
   line:'A section goes to look at a farm across a field of standing wheat; a sniper there has been told to wound the first man and wait for the ones who come for him. In July the corn is chest high: a man who goes down in it is found by his voice or not at all, and the sniper hears him too. The day is drawn from late May to July, and the corn is as tall as its day.'},
  {key:'night',title:'A night attack',form:{timeOfDay:'night',obstacles:'some'},isNew:true,
   line:'The same fight in the dark: flares over the ground, men going flat under them, fire that is wide until the light comes.'},
  /* (The base 7.92) a forward base, staffed and alive, attacked: by the Foundry at night, by the Fifth before dawn */
  {key:'baseNight',title:'The base at night',form:{factionBlue:'coalition',factionRed:'machines',foundryYear:'four',timeOfDay:'night',mapSize:'480',squadsBlue:'4',squadsRed:'12',evacuation:'on',fireSupport:'none',armour:'none',transport:'none',drones:'0'},isNew:true,
   line:'A forward base of the Compact at half past two in the morning: HESCO round it, the guard on the sangars, the company asleep in its tents, the vehicles in the park. The Foundry comes in strength. If the base cannot be held, everyone runs for a vehicle.'},
  {key:'baseDawn',title:'Stand to before dawn',form:{factionBlue:'coalition',factionRed:'legion',timeOfDay:'dusk',mapSize:'480',squadsBlue:'5',squadsRed:'12',evacuation:'on',fireSupport:'mortars'},isNew:true,
   line:'The same kind of base before first light, the Fifth coming with its mortars. Men woken by the first rounds go as they are: a rifle, perhaps a helmet, their plates left on the floor of the tent.'},
  {key:'wire',title:'Through the wire',form:{obstacles:'heavy'},isNew:true,
   line:'Ground that has been fought over: marked minefields, wire, mines nobody marked. Engineers sweep lanes; sections file through.'},
  {key:'trench',title:'Trench',form:{gameMode:'trench'},
   line:'Two trench systems across no man’s land. Barrages, assaults, and the fight bay by bay once you are in.'},
  {key:'hq',title:'Command Post',form:{gameMode:'hq'},
   line:'Find their headquarters by its radio and its mast; keep yours alive by discipline and moving it.'},
  {key:'fortress',title:'Fortress',form:{gameMode:'fortress'},
   line:'A garrison holds the keep against waves, building its defences between them.'},
  {key:'economy',title:'War Economy',form:{gameMode:'economy'},
   line:'Two squads and a carrier each. Build, and bring everything else in by truck.'},
  {key:'survival',title:'Zombie Siege',form:{gameMode:'survival'},
   line:'A handful of survivors, no vehicles, and the infected in waves.'}
 ]},
 /* (Into contact 7.342) the encounters (encounters.ts): each found on the country's own ground for its seed, and which
    side has the active part (the attack, the ambush) drawn with it */
 {group:'INTO CONTACT',note:'Fights that open with the two sides already close, on the country\'s own ground: a few sections a side, nothing on tracks, no guns behind them. Where it is and which part is yours are drawn with each battle; the same kinds come up in the random skirmish, half of every draw.',items:[
  {key:'contactWood',title:'In the trees',form:{...BARE,encounter:'wood',mapSize:'800',forceSize:'3',squadsBlue:'2',squadsRed:'2'},isNew:true,
   line:'Two sections of yours and two of theirs, each sent into the same wood from its own side to search it. Neither knows the other is there; three hundred metres of trees between them, and whoever sees first.'},
  {key:'contactRidges',title:'Two ridges',form:{...BARE,encounter:'ridges',mapSize:'1500',forceSize:'3',fireSupport:'mortars'},isNew:true,
   line:'A company each, just behind facing crests a kilometre apart, and the low ground of the valley between them to take. Whoever goes down into it is seen from the other crest.'},
  {key:'contactCrest',title:'Over the crest',form:{...BARE,encounter:'crest',mapSize:'800',forceSize:'3'},isNew:true,
   line:'Both companies climbing one hill from opposite sides, each 280 m below the top and out of sight of the other until somebody is on it.'},
  {key:'contactFlank',title:'Through the wood',form:{...BARE,encounter:'flank',mapSize:'1000',forceSize:'3'},isNew:true,
   line:'A rise or a village held, open ground in front of it and a wood on its flank. The attackers have a section out in front to hold the defence\'s eyes and the rest already in the trees.'},
  {key:'contactHamlet',title:'The hamlet',form:{...BARE,encounter:'hamlet',mapSize:'800',forceSize:'3'},isNew:true,
   line:'A village held, and its attackers formed up three hundred metres out across the fields; they saw the defence go in.'},
  {key:'contactCrossing',title:'The crossing',form:{...BARE,encounter:'crossing',mapSize:'1000',forceSize:'3',squadsBlue:'2',squadsRed:'2'},isNew:true,
   line:'One bridge or crossroads, and two sections of each side sent down their own roads to take it first.'},
  {key:'contactAmbush',title:'The ambush',form:{...BARE,encounter:'ambush',mapSize:'800',forceSize:'3'},isNew:true,
   line:'A wood beside a road and men lying in it; a patrol walking down the road towards them. Which of them you are is drawn.'}
 ]},
 {group:'THE ARMIES',note:'Five armies of one river, any of them on either side. These are a few match-ups; choose your own under 04 / FORCES, or from the army book.',items:[
  {key:'legionNight',title:'The Fifth comes at night',form:{factionBlue:'coalition',factionRed:'legion',timeOfDay:'night'},isNew:true,
   line:'Quiet men on the flank in the dark: infiltration, the close assault, and Article Four — nobody surrenders to them. The Compact has the goggles and the plates.'},
  {key:'legionFed',title:'Back to the Low Valley',form:{factionBlue:'legion',factionRed:'federation',drones:'2'},isNew:true,
   line:'The Fifth against Zarechye: light assault infantry going for the valley it lost, against the Line Army, its registered guns and its weight. Drones over both.'},
  {key:'militia',title:'The Whistle in its town',form:{factionBlue:'coalition',factionRed:'militia',drones:'2'},isNew:true,
   line:'The coal towns\' committees, with Kalashnikovs and rockets, fighting the Compact from their own streets — and gone when it turns.'},
  {key:'droneWar',title:'A drone war',form:{factionBlue:'federation',factionRed:'coalition',drones:'3'},isNew:true,
   line:'Zarechye against the Compact with the sky full of them: reconnaissance quads finding men for the Choir, bombers over the holes, FPVs going for anything that moves. Jammers and shotguns.'},
  {key:'baseline',title:'The Establishment, mirrored',form:{factionBlue:'baseline',factionRed:'baseline',drones:'0'},isNew:true,
   line:'The exercise enemy on both sides: no doctrine, the same kit, red bands on the East — the fair fight, and what the game’s AI does on its own.'}
 ]},
 {group:'THE FOUNDRY',note:'The arms works on the middle Vir that nobody could switch off. Plated frames, plasma, the Hound — and no prisoners either way (The Foundry 7.0.20). It never breaks off, however many frames it loses: a fight with it ends when one side holds the ground, when its last frame is down, or when the men break off. Each fight is set in a year of the war, and both sides change with it: the year, each side\'s size, how many frames, the works\' series and the men\'s answer can all be changed under 04 / FORCES.',items:[
  /* Each fight sized in frames, not sections (machines-era.js): measured headless, three seeds each, a full company
     against a section of frames was a massacre in every year — the frames out-range the men, are not suppressed, and
     see first — so each card is the few frames that make it a fight of its own kind, whose end the seed decides.
     No guns, vehicles or drones unless the card is about them: left to the form, a card
     fought with whatever the last random skirmish rolled.
     Measured again once the works fought to its last frame (machines-mind.js), seeds 3, 7 and 11 to ten minutes: a
     fight it used to end by "breaking off" one frame in two now goes on, so two cards were sized again. The line clear
     is against two platoons rather than four sections: three frames took most of four apart and lost none in two seeds
     of three. The night's scrap is one treaty frame rather than two: two in the dark were never hit in two seeds of
     three.
     Measured a third time on the review's fixes (the datalink hears only through frames on the field, a sector counts
     only while men able to fight stand on it, men fire back after a "win", the M107s go to sections and not to drone
     crews, men take up a downed frame's gun): every card still went more than one way over seeds 3, 7 and 11, and the
     sizes stand but one. The hunt is fought on 180 m, not 240: on 240 the Hounds kept to the edge of their reach, and
     over six seeds the men never killed both and won only on the sectors, 30 or more of 40 lost; on 180 they close in
     the first minute, where a 12.7 can find them, and the men won two seeds in six, once killing both and losing
     nobody. */
  {key:'foundryCrossing',title:'The first crossing',form:{...BARE,factionBlue:'federation',factionRed:'machines',foundryYear:'one',squadsBlue:'9',foundryFrames:'6'},isNew:true,
   line:'Year one. Six treaty frames come over the water at a company of the Line Army: S3s mostly, carrying the Kalashnikovs and machine guns they were built to use, now and then one with the works\' own rotary. Ball sparks off their chests. What stops one is luck — a PKM or Dragunov round in the skull, where the treaty frames keep their brains, a 5.45 through an optic, an arm shot dead, an RPG that gets there. It is long and costly either way: the company can put all six down, or lose nearly every man to one rotary.'},
  {key:'foundryHunt',title:'Hound hunt',form:{...BARE,factionBlue:'coalition',factionRed:'machines',foundryYear:'nine',timeOfDay:'night',mapSize:'180',squadsBlue:'6',foundryFrames:'2',
   foundryS3:'0',foundryS5:'0',foundryS7:'100',foundryHounds:'100'},isNew:true,
   line:'Year nine, at night, on the bank. A pair of the works\' S7s — two Hounds, or a Hound and the frame that carries what a hull cannot — and two platoons of the Compact sent after them: an M107 in every section with API and SLAP, AP in every 7.62 (the riflemen\'s 5.56 stays ball: no 5.56 core gets through a chest), goggles, and the legs and the sensors drilled into nearly every man. They see heat, hear every shot and share what they know. A 12.7 mm round that finds one ends it, and the first minute decides most of it: take a Hound early and the platoons can win; miss, and they are hunted until they break.'},
  {key:'foundryStreet',title:'Three rifles and a street',form:{...BARE,factionBlue:'militia',factionRed:'machines',foundryYear:'four',country:'off',mapSize:'120',squadsBlue:'3',foundryFrames:'2',menAmr:'section'},isNew:true,
   line:'Year four, in one of the Whistle\'s towns. Two frames coming down the street at three sections of the committee\'s men. Kalashnikov ball does nothing to a chest: what the committee has is AP for its machine guns, a lucky round in an optic or an S3\'s head, an RPG from a doorway, and three M107s that came up the river on a coal barge, if the men carrying them live to fire. Two frames break three sections more often than not; when the first goes down early, the second can follow. A Lance off a wreck carries its own cell, for anyone who lives to fetch it.'},
  {key:'foundryCompact',title:'Keeping the line clear',form:{...BARE,factionBlue:'coalition',factionRed:'machines',foundryYear:'four',mapSize:'180',squadsBlue:'6',foundryFrames:'3'},isNew:true,
   line:'Year four, by day. Three of the works\' own frames against two platoons of the Compact, plates and goggles on every man: S3s and S5s, Lances and rotaries, now and then a Hound. Ball sparks off the chests. The knees, the arms and the optics, AP from the machine guns, an M107 a platoon and the 84s are what the platoons have: when those land, all three frames can go down; when they do not, three frames break two platoons in a minute and a half.'},
  {key:'foundryNight',title:'The scrap comes at night',form:{...BARE,factionBlue:'militia',factionRed:'machines',timeOfDay:'night',foundryYear:'one',country:'off',mapSize:'180',squadsBlue:'6',foundryFrames:'1'},isNew:true,
   line:'Year one, at night, in the Whistle\'s own coal town. One treaty frame that sees heat and does not tire, carrying a rifle or a machine gun like the committee\'s own, now and then the works\' rotary, against six sections who see it only by its muzzle flash and the street lights. Kalashnikovs, PKMs, the RPGs, and the treaty frames\' one weakness: a 7.62 in the head ends an S3. About one night in three it is an S5, which a head shot only blinds, and in the dark the committee may never land a round on it at all.'},
  {key:'foundryFifth',title:'Article Four and the standing order',form:{...BARE,factionBlue:'legion',factionRed:'machines',foundryYear:'nine',foundryFrames:'3'},isNew:true,
   line:'Year nine. Three frames of the works at its sharpest — S5s and S7s, a Hound among them more often than not, Lances on half of them or more and a launcher, an M-6 or a Spike on the rest — against the Fifth, who never stop in the assault. AP in every G3 gets into a frame about half the time, and mostly into metal that does not matter; a 12.7 or an AP round in an optic, the cell or the core is what stops one. When those land the Fifth takes all three; more often the frames break the Fifth first. Nobody surrenders on either side.'},
  /* The guns and the carriers are the card's; the drones are not (BARE), as for every other card here: left on, the
     Choir was fought with drones nobody had chosen over both sides. */
  {key:'foundryGuns',title:'The Choir on the island',form:{...BARE,factionBlue:'federation',factionRed:'machines',fireSupport:'guns',armour:'carriers',foundryYear:'four',foundryFrames:'6'},isNew:true,
   line:'Year four. Zarechye brings its registered guns and a Kestrel against six of the works\' own frames, and the works, an arms works, answers with guns and a Kestrel of its own. A shell at a frame\'s feet does what a rifle cannot: it tears the frame apart. If the guns find the frames early the island is Zarechye\'s in a few minutes; if they do not, the six frames break its four sections.'}
 ]},
 {group:'CLOSE QUARTERS',items:[
  ...Object.values     (layouts).filter(l=>!l.academy&&!l.hidden&&!l.beach).map(l=>({key:'layout:'+l.key,title:l.label,form:{compactLayout:l.key},line:l.note})),
  {key:'uplink',title:'Uplink',form:{scenario:'uplink'},line:'Put a relay up in the middle and hold it.'},
  {key:'house',title:'The House',form:{scenario:'house'},line:'One man, nine rooms, and the infected coming in through the windows.'},
  {key:'duel',title:'Duel',form:{scenario:'duel'},line:'One against one, in a walled yard.'}
 ]},
 {group:'LANDINGS',items:[
  /* Shores 5.9: a coast drawn for the battle, and a way of landing on it of its time. */
  {key:'landingAny',title:'A landing',form:{scenario:'landing',compactLayout:'beach',coast:'random',landingDoctrine:'random',landingPrep:'recon',forceSize:'6'},isNew:true,
   line:'A coast drawn for the battle — sea wall, bluffs, coral reef, harbour town, flooded meadows, rocky cove, with its own tide — and a way of landing on it from any time, 1944 to the next one, with the fire, the armour and the craft it had, against a defence of its own time. A company, and a company behind it.'},
  {key:'landingNeptune',title:'Neptune, 1944',form:{scenario:'landing',compactLayout:'beach',coast:'random',landingDoctrine:'neptune',landingPrep:'recon',forceSize:'6'},isNew:true,
   line:'Bombers, a fleet\'s guns and rocket ships on the beach; swimming tanks launched offshore and tanks off their lighters ahead of the infantry; the gap teams blowing lanes through the obstacles before the tide covers them; waves a minute apart.'},
  {key:'landingPacific',title:'The reef, 1944',form:{scenario:'landing',compactLayout:'beach',coast:'atoll',landingDoctrine:'pacific',landingPrep:'recon',forceSize:'6'},isNew:true,
   line:'Amphibious tractors across a coral reef no boat can cross, amphibious tanks with them, up to the log wall with their guns going. The boats behind them ground on the reef if the tide is wrong, and the men wade in from there. Tarawa.'},
  {key:'landingEnvelopment',title:'Over the beach, 1960s',form:{scenario:'landing',compactLayout:'beach',coast:'random',landingDoctrine:'envelopment',landingPrep:'recon',forceSize:'6'},isNew:true,
   line:'Helicopters put a third of the company down behind the beach at H-hour while tracked carriers swim the rest ashore: a defence facing the sea finds its exits taken from behind — and a reserve with armour comes for both.'},
  {key:'landingHorizon',title:'From over the horizon',form:{scenario:'landing',compactLayout:'beach',coast:'random',landingDoctrine:'horizon',landingPrep:'recon',forceSize:'6'},isNew:true,
   line:'Armoured amphibious vehicles firing as they come, a tank put onto the dry sand by hovercraft, a tilt-rotor lift inland and precision strikes on every position found — against a few men spread out, anti-tank teams and drones.'},
  {key:'landingVir',title:'Under the drones',form:{scenario:'landing',compactLayout:'beach',coast:'random',landingDoctrine:'vir',landingPrep:'recon',forceSize:'6'},isNew:true,
   line:'What the river crossings of the drone war taught: anything big that comes to the shore is seen and killed. Small fast boats, many of them, all along the front at once and each going back for more, under a sky full of drones on both sides.'},
  {key:'landingNext',title:'Machines first',form:{scenario:'landing',compactLayout:'beach',coast:'random',landingDoctrine:'next',landingPrep:'recon',forceSize:'6'},isNew:true,
   line:'Uncrewed boats in first — decoys to draw the fire and show where it comes from, breachers firing line charges up the beach — loitering munitions over the shore striking whatever fires, and the men behind them in fast craft, against sentry guns and drone hives.'},
  {key:'landing',title:'The Beach',form:{scenario:'landing',compactLayout:'beach',landingPrep:'none',forceSize:'6'},
   line:'Straight in from the sea onto a defended beach, with nothing done beforehand. The ships find their guns as they fire, if the men on the sand last that long. Long odds.'},
  {key:'landingPrepared',title:'The Beach, prepared',form:{scenario:'landing',compactLayout:'beach',landingPrep:'recon,lane,battery,causeway',forceSize:'6'},
   line:'The same beach after a week of night work: positions found, a lane cleared, the gun raided, the causeway down. The odds with you, and still not certain.'},
  {key:'landingEven',title:'The Beach, an even chance',form:{scenario:'landing',compactLayout:'beach',landingPrep:'partial,lane',forceSize:'6'},
   line:'Some of their positions found — not the guns built to fire along the beach — and a lane cleared by night opposite the draw. About as likely to fail as to succeed (Beachhead 4.6: with their positions all found, a company that fights its way off the sand now gets ashore most of the time).'},
  {key:'landingTwo',title:'Two companies ashore',form:{scenario:'landing',compactLayout:'beach',landingScale:'two',forceSize:'8',landingPrep:'recon'},
   line:'Two companies of eight sections side by side on 320 m of beach, each to its own draw, against a thin line in the dunes and a reserve behind it. Their positions found, nothing else: about an even chance.'},
  {key:'landingBattalion',title:'A battalion lands',form:{scenario:'landing',compactLayout:'beach',landingScale:'battalion',forceSize:'8',landingPrep:'recon,lane,battery'},
   line:'Three companies, near a hundred and fifty men, onto 480 m of coast: three draws, flanking guns at every boundary, their reserve from the causeway and down the roads from inland. Positions found, a lane, the gun raided: won about two times in five, otherwise a beachhead.'},
  {key:'landingBattalionCold',title:'A battalion, straight in',form:{scenario:'landing',compactLayout:'beach',landingScale:'battalion',forceSize:'8',landingPrep:'none'},
   line:'The same battalion with nothing done beforehand. The waves keep coming. Long odds: a beachhead at best, most of the time.'}
 ]},
 {group:'ESCORTS',items:[
  {key:'vip',title:'Escort',form:{scenario:'vip'},isNew:true,
   line:'Get somebody who does not fight across the district alive. One section is his close protection; the enemy waits on the likely routes.'},
  {key:'convoy',title:'Convoy',form:{scenario:'convoy'},isNew:true,
   line:'Three lorries along the road and off the far side. Two through is the job.'}
 ]},
 {group:'THE DEPOT’S GROUND',note:'What the depot built to train on, open to anybody for a battle of their own. The course fights here on its exercises.',items:
  Object.values     (layouts).filter(l=>l.academy&&!l.hidden).map(l=>({key:'layout:'+l.key,title:l.label,form:{compactLayout:l.key},line:l.note,isNew:true}))},
 {group:'THE WORKSHOP',items:[
  {key:'sandbox',title:'Sandbox lab',form:{gameMode:'sandbox'},line:'An empty field: place men, tanks, trucks and cover, then let it run.'}
 ]}
];

/* Factions 4.3 first: newest at the top. */
const country=(style     )=>()=>{close();if(typeof launchOperation==='function')launchOperation((Math.random()*1e9)>>>0,true,{mode:'skirmish',squads:4,timeOfDay:'day',weather:'CLEAR',mapSize:180,armour:'none',transport:'none',fireSupport:'none',biome:style==='GREEN ZONE'?'arid':style==='FOREST'||style==='HEDGEROWS'?'woodland':'summer',country:style});};
const NEW=[
 /* The Vir line 7.34 */
 ['The world: the Vir line','Every train on the war’s railway, run by the world’s clock: how fast it goes is its engines against its weight, the hills and the weather on the rail; where it waits is the signalman’s book. Every load carries its papers.',()=>{close();window.CinderWorld&&CinderWorld.open();}],
 /* The Foundry 7.0.20 */
 ['The Foundry','The arms works on the middle Vir that kept its standing order when the treaty closed it: keep the line clear. Plated frames that ball sparks off, plasma that loses its bite with range, rotary guns, the Hound on four legs, and a datalink that hears every shot and tells every frame where it came from. It takes no prisoners and it finishes the wounded. THE FOUNDRY, above.',()=>start(find('foundryCrossing'))],
 ['Nine years, and every inch of luck','A fight against it is set in year one, four or nine, and both sides change with it: treaty frames carrying men\'s rifles with their brains in their heads, then the works\' own, then the Hounds; ball, then AP and a 12.7 mm rifle a platoon, then API and SLAP and a drill for the knees and the optics. A round can find a joint\'s motor, its cable loom or its pin, and a Lance off a wreck carries its own cell. How many frames, the series, their guns and the men\'s answer: under 04 / FORCES.',()=>start(find('foundryHunt'))],
 /* Shores 5.9 */
 ['Landings of every kind','A coast drawn for each landing — sea wall, bluffs, coral reef, harbour town, flooded meadows, rocky cove — with its tide coming in or going out under the battle, and six ways of landing on it: Neptune\'s, the Pacific\'s tractors, helicopters over the beach, today\'s from over the horizon, the drone war\'s small boats, and machines first.',()=>start(find('landingAny'))],
 ['More men, closer behind','A landing table written in touchdown times, as the real ones were: a company and a company behind it, the waves a minute apart, tanks and tractors and helicopters landing with the first men, and a fire plan that lifts at the hour whether the boats are there or not.',()=>start(find('landingNeptune'))],
 ['A shell is not a circle','A burst worked out against each man: the blast on his lungs, the fragments that reach what of him is showing. Standing in the open he is in danger tens of metres out; flat, much less; in his hole, from almost nothing but a burst on top of him; under a bunker\'s roof, from nothing that does not find the slit.',null],
 /* Theatre 5.0 */
 ['Among the infected','Seven missions into an infected town, from one man at night to a battalion evacuating it: go quietly and they notice you by degrees, get loud and the town comes. Choose how many go on each card above.',()=>startOutbreak('lone',1,false)],
 ['The drone\'s picture','Look through a drone crew man (I) and you see what his drone sees: a reconnaissance quad\'s gimbal camera with its boxes and its thermal by night, a bomber\'s drop sight, an FPV\'s goggles breaking up as the link goes. And they fly now: inertia, a lean into the turn, a dive over the roofs.',null],
 ['The map of the theatre','The front on the ground it is fought over: hills, the river and its crossings, the road and the railway, sectors with borders that follow the country, the line drawn with its teeth towards them, units by their symbols and strength, their attack forming.',()=>openCampaign('brief')],
 ['The week at the size it is','The campaign sends the sections the work needs: three onto their outpost at dusk, two to ambush their road at night, everybody for an attack — and later a battalion\'s attack, and their offensive to meet. Choose who goes.',()=>openCampaign('brief')],
 ['A body that breaks','Broken legs that put a man on his elbows, an arm that will not hold a rifle, a blow that knocks him out — and he comes round, confused. Chest seals, needles, the recovery position; a man treats himself if his hands work.',null],
 ['Saves that keep','Every campaign kept in slots on disk beside the game: an autosave, a backup a week, your own named saves, a file to carry to another machine — SAVES on the campaign card.',()=>openCampaign('saves')],
 ['The drone crews are on the field','Every quad and FPV is flown by two or three men at the back of their side: a pilot (in his goggles, for an FPV), a navigator or observer, a technician fitting the next warhead; an antenna on its mast, a net over the hole, and only what they brought. Hit the pilot and the drone goes with him.',()=>start(find('droneWar'))],
 ['Found, and fired on','A pilot transmits as long as he flies: direction-finders fix his antenna after a minute or two, a commercial quad gives its pilot away at once, and a quad watched home shows where it lands. The mortars and the other side\'s FPVs go for the fix; crews move when they are shelled, watched, or have flown too long from one place.',()=>start(find('droneWar'))],
 ['Off the beach','A landing that fights its way off the sand: by rushes under fire, the lane and the plotted mines on the map, wading on in deep water, round a field rather than waiting for a lane to be prodded, spread along the wall, and from the wall straight at the positions in front of it — and the commander never gives ground into the sea.',()=>start(find('landingEven'))],
 ['Nobody stops for anybody on the beach','The man beside you and the man along the wall; the rest are the medics\' and the next wave\'s. No tent in the middle of the assault and nobody going back for the dead.',()=>start(find('landingPrepared'))],
 ['The drill for drones','Men fight the enemy, not the sky: a man in a fight does not stop for a drone; the air guard listens and calls them; unseen, freeze in concealment; watched, the section moves; an FPV coming in — into cover or aside, and the men round him scatter; out from under a bomber, and out of its grenade\'s way.',()=>start(find('droneWar'))],
 ['Counter-drone kit','Each army\'s: a shotgun for the air guard, detectors that hear a drone\'s link before its sound, drone guns, thermal ponchos, and cages and jammers on the vehicles. See it in THE ARMIES → Drones.',null],
 ['The armies of the Vir','The Morland Compact, Zarechye, the Fifth, the Whistle and the Establishment: who they are, where they came from and what they are called; their codes, units, ranks, callsigns, flags and mottos. One river, three hundred years.',()=>{close();if(window.CinderColours)CinderColours.openBook('vir');}],
 ['Colours on the field','Each army in its own camouflage — Shingle, Pashnya, Grava, whatever the Whistle owns — with its identification tape, its helmet band and its vehicles\' paint and marks. A man of the side that holds ground goes and puts his army\'s flag up over it.',null],
 ['Your army','Choose who you fight as: the top bar carries your flag and theirs, and every battle opens with the opposing forces.',()=>{close();if(window.CinderColours)CinderColours.openBook();}],
 ['Their own names','A Compact man is named as his coast names people; Zarechye\'s carry a patronymic and a district; the Fifth\'s the name of a house, a third of them in the valley they lost; the Whistle\'s answer to a callsign.',null],
 ['Five armies','Each its own men and names, weapons, uniforms and helmets, armour, goggles, and how their commanders fight — on either side of a skirmish, the campaign or The War.',()=>{close();if(window.CinderFactionsUI)CinderFactionsUI.open();}],
 ['The beach is odds, not a verdict','On the sand men rush for the wall, the wounded go forward to it, and the ships fire on the guns they see firing. Nothing done is long odds; some of their positions found and a lane cleared, an even chance; their positions all found, most of the time.',()=>start(find('landingEven'))],
 ['Landings in strength','Two companies or a battalion side by side on a longer beach, each into its own sector with its own draw, waves, defence and reserve. SIZE OF THE LANDING on the setup form.',()=>start(find('landingBattalion'))],
 ['Armour that stops rounds','Plates, soft armour and helmets, each with what it is rated against: a round on the plate winds a man and he fights on; a round over the rating goes through slower. Fragments, mostly, stop.',null],
 ['Drones','Reconnaissance quads that find men for the guns and watch the fall of shot; bombers over the holes; FPVs going for vehicles and men; fixed-wing spotters. Men hide from the sky, shoot at what comes at them, and jammers take the FPVs. Off to saturated, under 04 / FORCES and in the DRONES panel.',()=>start(find('droneWar'))],
 ['No quarter','The Fifth rarely takes prisoners — Article Four — and the men facing it know, and fight to the end.',()=>start(find('legionNight'))],
 ['Special forces carry their own','A man of the recovery team hit by a grenade gets a tourniquet and is carried out with the casualty, and nothing a grenade does to the carry stops it: the team and the aircraft no longer freeze. The aircraft goes round off a hot landing site.',null],
 ['Calmer deaths, and birds where birds sit','A man killed outright folds; nobody is thrown across the field by a grenade; limbs come off only at very close range. Birds on roofs, wall tops, crowns, wires and open ground — never indoors, on water or in the air.',null],
 ['Through his eyes, as the footage looks','Watching a man (I): his head snaps to what he hears and holds; he is behind his sights when he aims and you feel every round; a near miss makes him blink and duck; hit, the view goes down with him. At night, goggles: green phosphor, or the detachments’ white four-tube band — and the infrared lasers only goggles see (V).',null],
 ['The hunters, and the cage','HUNT a man of theirs: a detachment stalks to a hide, waits for him to be alone, and takes him by hand or with a dart. He is kept with his name, face and skills; talked to each week; whether he serves is his own decision — then the depot, the company, a fight or the siege.',()=>{close();if(window.CinderCageUI)CinderCageUI.open();}],
 ['Hit, and still standing','An active ragdoll: the jolt, the curl over a wound, a leg that buckles, the stagger caught with a step, the hand to the wound — and a man going down awake puts a foot out first.',null],
 ['The country','Tree belts and maize on the steppe, hedgerows on banks, close forest, a ravine, the green zone’s compounds and vineyards, a ridge — and The War’s fights laid out from its own map. Choose under GROUND, or let the ground choose.',country('TREE BELTS')],
 ['Birds','Rooks, pigeons, starlings, larks, gulls, by the ground and the hour. The first shot puts them up and they stay away until it is quiet; a flock going up with nothing fired gives a man away.',null],
 ['The War: SEE THEM','Go down to any unit of yours on the ground — on the march, dug in, resting, at work — every man by name, and back to the map as it was.',()=>{close();if(window.CinderWarUI)CinderWarUI.open();}],
 ['After the fight','INSPECT THE FIELD: who hit each man, with what and from how far; the brass where they lay; walk it as one of the men still standing, while the birds and the crows come back.',null],
 ['A landing is fought out','It is never called off: a wave held back goes in after all, steered to where the men are getting off the sand.',()=>start(find('landingPrepared'))],
 ['Air you can see','Aircraft in the battle drawn as aircraft, from the map and from the ground; each pass filmed; The War’s aircraft on station fly its passes.',null],
 ['Check fire','A man holds his fire with one of his own in his line, and shifts a pace or two to open it.',null],
 ['Water','The sea seen and heard from the surf; the war’s rivers with their fords and bridges; boats off the beach for the special forces.',null],
 ['The air arm and the home front (4.1)','Aircraft with names and pilots, every sortie flown and filmable; towns of people with jobs who go hungry and take to the roads; every round counted by what it is.',()=>{close();if(window.CinderWarUI)CinderWarUI.open();}],
 ['The War','A whole front at once: towns, rivers, bridges and a railway; scrap, coal, oil and timber made into steel, rounds and the supplies that keep a line standing; lorries, dumps, works parties, engineers, raiders blowing bridges; two staffs that learn from what their attacks cost. Fight any engagement out man by man on the ground where it happens.',()=>{close();if(window.CinderWarUI)CinderWarUI.open();}],
 ['Rounds that go where the man is looking','Fear is counted once, not three times: two men on a man fifty metres off hit him. A man watches where his rounds strike and walks them in; the man beside him calls the corrections; frightened men shoot high and do not see it.',null],
 ['Landfall: the beach','A company goes in from the sea onto a defended beach: craft in waves, the ramp going down, the sand, the wall, Bangalores, the draw. Prepared by night or paid for in the morning.',()=>start(find('landingPrepared'))],
 ['The campaign is earned','After the founding course the company has no ground until it takes the beach: night jobs to prepare it, or wait while they dig in, then land.',()=>openCampaign('brief')],
 ['The special operations room','Every operator’s face, status, skills and loadout; the task running now; the dossiers; the wall for the men who did not come back.',()=>{close();if(window.CinderSpecOpsUI)CinderSpecOpsUI.open('detachments');}],
 ['Talent, and the week’s best','Attributes under every man’s skills, his own ceilings and learning rate, what he is cut out for — and the depot’s best bouts picked out each week, with a reel of the best of all.',()=>openDepot('reel')],
 ['A pulse, and things going wrong','Every man has a heart rate made of everything happening to him, and it takes his hands and his eyes past a point. Rifles jam, barrels overheat, magazines are dropped, men trip, radios die, grenades fail to go off.',null],
 ['Escorts: a VIP, and a convoy','Get somebody who does not fight across the district alive, or three lorries through, past ambushes laid on the likely routes. The escort is the ordinary AI with a close protection, an advance guard, a flank guard and a rear guard.',()=>start(find('vip'))],
 ['Trees are things, and things break','Trunks stop what their thickness stops; leaves hide and stop nothing. Shells fell trees, blasts strip them, and tanks drive through hedges, bushes and saplings a lorry has to go round.',null],
 ['Aid posts put up, and the rows laid out','Medics pitch the aid tent; the wounded lie in triage rows and the dead apart; a spare vehicle takes the urgent cases away. Crews mend their vehicles when it is quiet, and what cannot move is towed home.',null],
 ['Soldiers in their kit, and a rifle that kicks','Plate carriers, packs, radios, each man his own build and bearing, feet that stay where they are put, and recoil through the whole man.',null],
 ['A depot that makes nothing up','Every course runs here from week one, range days are fired detail by detail and can be watched, and the week runs in the background.',()=>openDepot('week')],
 ['Personnel, and drills you can watch','Every man in the formation in one list — the company, the depot, selection, the detachments, the gone — with his file. Tick any of them and put them on the range or through the shoot house: fought out as they really are, recorded, and watchable.',()=>openPersonnel()],
 ['Aim that is the man’s own','A calm, supported shot at a man in plain sight is as good as the firer’s range figures; a snatched one under fire is not, however good he is on paper.',null],
 ['The depot’s week, in one place','Move the week on and see what it did, class by class, with every bout to watch — then what next week holds.',()=>openDepot('week')],
 ['Classes and the Depot Cup','Every course is a named class with an order of merit; every eight weeks the classes play a knockout, every leg fought and watchable.',()=>openDepot('cup')],
 ['Honours','Ribbons for what a man did: gallantry recommended from what the battle counted, service stars, wound stripes — and small nods from the depot.',()=>openCampaign('honours')],
 ['Special operations, as news','The program — invitations, the cadre, who joined which detachment, every recovery run — on its own screen and in the rail.',()=>openDepot('program')],
 ['Night fighting and flares','Flares light the ground and men go flat under the other side’s; aimed fire is wide in the dark and a muzzle flash gives a man away.',()=>start(find('night'))],
 ['Mines and wire as real things','Minefields, wire belts and unmarked mines; a man who treads on one; engineers sweeping a lane.',()=>start(find('wire'))],
 ['Who controls which ground','The FIRE button over the map: whose rounds are going over which ground, fading when they stop.',()=>{close();q('#fireMapToggle')?.click();}],
 ['Getting a man out','A section puts smoke between a man pinned in the open and the gun, and its fire on the gun, and he runs under it.',null],
 ['Reconnaissance, raids and deception','New weeks on the campaign card: a patrol to count them, a raid for prisoners, a week spent making them look the wrong way.',()=>openCampaign('brief')],
 ['A staff that learns, and men who tire','The estimate is corrected by what operations actually cost; men who fight week after week get slower and shakier.',()=>openCampaign('brief')],
 ['The depot fights','Force on force on the course, from pairs to the whole intake, every bout watchable; the staff’s notebook; training accidents.',()=>openDepot('exercises')]
];

/* ---- the screen ------------------------------------------------------------------------------ */

const css=document.createElement('style');
css.textContent=`
#playHub{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;background:#1f2b2f55;backdrop-filter:blur(2px)}
#playHub.hidden{display:none}
#playHub .ph-shell{width:min(1080px,calc(100vw - 32px));max-height:calc(100vh - 40px);overflow:auto;background:var(--ui-panel-solid,#f7f9f6);border:1px solid var(--ui-line,#c3cfc8);border-radius:8px;box-shadow:var(--ui-shadow);padding:18px 20px 16px;font-family:var(--ui-font,system-ui)}
#playHub .ph-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;margin-bottom:10px}
#playHub .ph-eyebrow{font:600 var(--ui-xs,9px)/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#playHub h2{margin:4px 0 2px;font:600 var(--ui-xl,17px)/1.2 var(--ui-font,system-ui);color:var(--ui-ink,#2f3f45)}
#playHub .ph-sub{margin:0;color:var(--ui-ink-2,#4d626b);font-size:var(--ui-md,11px);max-width:720px}
#playHub .ph-close{flex:0 0 auto;padding:6px 12px;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:var(--ui-bg,#f3f6f4);cursor:pointer;font:600 10px/1 var(--ui-font);letter-spacing:.08em}
#playHub .ph-war{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:12px 0 4px}
#playHub .ph-group{margin:16px 0 6px;font:600 var(--ui-sm,10px)/1 var(--ui-mono,monospace);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#playHub .ph-group-note{margin:-2px 0 6px;color:var(--ui-ink-3,#71858d);font-size:var(--ui-sm,10px)}
#playHub .ph-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
#playHub .ph-card{display:flex;flex-direction:column;gap:5px;padding:10px 11px;border:1px solid var(--ui-line-soft,#d8e0da);border-radius:6px;background:#fff}
#playHub .ph-card.big{border-color:var(--ui-line,#c3cfc8);background:var(--ui-bg,#f3f6f4)}
#playHub .ph-card b{font:600 var(--ui-lg,13px)/1.25 var(--ui-font);color:var(--ui-ink,#2f3f45)}
#playHub .ph-card p{margin:0;flex:1;color:var(--ui-ink-2,#4d626b);font-size:var(--ui-md,11px);line-height:1.4}
#playHub .ph-new{display:inline-block;margin-left:6px;padding:1px 4px;border-radius:2px;background:var(--ui-accent-soft,#dbe6d4);color:var(--ui-accent,#5c7d52);font:600 8px/1.3 var(--ui-mono);letter-spacing:.1em;vertical-align:middle}
#playHub .ph-actions{display:flex;gap:6px;flex-wrap:wrap}
#playHub .ph-begins,#playHub .ph-begins-p{display:flex;flex-direction:column;gap:5px}
#playHub .ph-size{display:flex;flex-direction:column;gap:2px;font:600 var(--ui-sm,10px)/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b);letter-spacing:.04em}
#playHub .ph-size input{width:100%;margin:0;accent-color:var(--ui-blue,#3c7fa0)}
#playHub .ph-size select{width:100%;margin:0;padding:2px 4px;border:1px solid var(--ui-line,#c3cfc8);border-radius:3px;background:var(--ui-bg,#f3f6f4);color:var(--ui-ink,#2f3f45);font:inherit;letter-spacing:inherit}
#playHub .ph-actions button{padding:5px 9px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);background:var(--ui-bg,#f3f6f4);font:600 10px/1 var(--ui-font);letter-spacing:.06em;cursor:pointer;color:var(--ui-ink,#2f3f45)}
#playHub .ph-actions button.go{background:var(--ui-blue,#3c7fa0);border-color:var(--ui-blue,#3c7fa0);color:#fff}
#playHub .ph-actions button:disabled{opacity:.45;cursor:default}
#playHub .ph-whatsnew{margin-top:16px;padding:10px 12px;border:1px dashed var(--ui-line,#c3cfc8);border-radius:6px}
#playHub .ph-whatsnew li{margin:4px 0;color:var(--ui-ink-2,#4d626b);font-size:var(--ui-md,11px);line-height:1.4}
#playHub .ph-whatsnew li b{color:var(--ui-ink,#2f3f45)}
#playHub .ph-whatsnew li button{margin-left:6px;padding:1px 6px;border:1px solid var(--ui-line,#c3cfc8);border-radius:3px;background:#fff;font:600 9px/1.4 var(--ui-font);cursor:pointer}
@media (max-width:640px){#playHub .ph-shell{padding:14px 16px}#playHub .ph-grid{grid-template-columns:1fr}}
`;
document.head.append(css);

const hub=el('div','hidden');hub.id='playHub';
hub.setAttribute('role','dialog');hub.setAttribute('aria-modal','true');hub.setAttribute('aria-label','What do you want to play?');
const shell=el('div','ph-shell');hub.append(shell);document.body.append(hub);
hub.addEventListener('click',(e     )=>{if(e.target===hub)close();});

function find(key     ){for(const g of WAYS)for(const w of g.items)if(w.key===key)return w;return null;}

/* The vehicles and the guns are the form's own (the player's, or the last random roll's) unless a card names them, as
   the Foundry's do (The Foundry 7.0.20). BASE cannot reset them, since a plain card has always been fought with
   whatever the form held; but nothing put that back either, so after the Choir every later card was fought with a
   battery and carriers, and after any other Foundry card with nothing. What the form held before the first card that
   names them is kept, and put back for the next card that does not, wherever the form still shows what the card
   wrote: a change made by hand since stays. */
const OWN=['fireSupport','armour','transport'];
let held     =null;
/* The setup form, written the way the player would write it, so every control that depends on
   another updates as it would. */
function write(form     ){
 const names=OWN.some(k=>form[k]!==undefined),back     ={};
 if(names){if(!held)held={was:Object.fromEntries(OWN.map(k=>[k,q('#'+k)?.value])),wrote:{}};}
 else if(held){for(const k of OWN){const c=q('#'+k);if(c&&c.value===held.wrote[k])back[k]=held.was[k];}held=null;}
 const values={...BASE,...back,...form};
 const map={gameMode:'#gameMode',forceSize:'#forceSize',encounter:'#encounter',mapSize:'#mapSize',scenario:'#scenario',compactLayout:'#compactLayout',timeOfDay:'#timeOfDay',obstacles:'#obstacles',landingPrep:'#landingPrep',
  factionBlue:'#factionBlue',factionRed:'#factionRed',drones:'#drones',halters:'#halters',landingScale:'#landingScale',
  coast:'#landingCoast',landingDoctrine:'#landingDoctrine',landingDefence:'#landingDefence',landingWeight:'#landingWeight',
  /* The Foundry 7.0.20 (ui-shell.js): the sizes, then the year, then what a card changes by hand — in that order, since
     writing the year refills everything under it. */
  country:'#country',squadsBlue:'#squadsBlue',squadsRed:'#squadsRed',foundryFrames:'#foundryFrames',foundryYear:'#foundryYear',
  /* ...and the vehicles and the guns, which the Foundry's fights set for themselves: left alone, a card fought with
     whatever the last random skirmish rolled, a carrier and a Mule for the works among them. */
  fireSupport:'#fireSupport',armour:'#armour',transport:'#transport',
  foundryS3:'#foundryS3',foundryS5:'#foundryS5',foundryS7:'#foundryS7',foundryHounds:'#foundryHounds',foundryOwnGuns:'#foundryOwnGuns',
  menAp:'#menAp',menAmr:'#menAmr',menApHeavy:'#menApHeavy',menTaught:'#menTaught'};
 for(const [key,sel] of Object.entries(map)){
  const c=q(sel);if(!c||values[key]===undefined)continue;
  if(c.options&&![...c.options].some(o=>o.value===String(values[key])))continue;
  c.value=String(values[key]);c.dispatchEvent(new Event('change',{bubbles:true}));
 }
 /* what the form now shows, after every control that depends on another has had its say */
 if(names)for(const k of OWN)held.wrote[k]=q('#'+k)?.value;
}
function start(way     ){
 if(!way)return;
 /* a way with a screen of its own (the Melee Duel, duel-ui.js) opens it */
 if(way.open){close();way.open();return;}
 write(way.form);
 const box=q('#randomSkirmish');if(box)box.checked=!!way.random;
 close();
 const go=()=>launchOperation(typeof freshSeed==='function'?freshSeed():Math.floor(Math.random()*1e9),false);
 /* (Already fought 7.407) or fought first on another core and kept, when the library's card on this screen says so */
 if(window.CinderFoughtUI&&CinderFoughtUI.takes(go,way.title))return;
 go();
}
function setUp(way     ){
 if(way.open){close();way.open();return;}
 write(way.form);
 const box=q('#randomSkirmish');if(box)box.checked=!!way.random;
 close();
 q('#newOperation')?.click();
}
function openCampaign(which     ){close();if(window.CinderCampaignUI)CinderCampaignUI.open(which||'brief');}
function openDepot(which     ){close();if(window.CinderAcademyUI)CinderAcademyUI.open(which||'week');}
function openPersonnel(opts      ){close();if(window.CinderPersonnelUI)CinderPersonnelUI.open(opts||{view:'men'});}

function card(way     ,big      ){
 const c=el('div','ph-card'+(big?' big':''));
 const t=el('b',null,way.title);if(way.isNew)t.append(el('span','ph-new','NEW'));
 c.append(t,el('p',null,way.line||''));
 const acts=el('div','ph-actions');
 const go=el('button','go','QUICK START');go.title='Straight in: in autoplay while AUTOPLAY ALWAYS is on (P takes command), else under your command, paused';go.onclick=()=>start(way);
 const set=el('button',null,'SET IT UP');set.title='The operation form, already set to this';set.onclick=()=>setUp(way);
 acts.append(go,set);c.append(acts);
 return c;
}
/* Outbreak 5.0: into an infected town, from one man to a battalion — each mission the size it is, and the player
   choosing how many go within it. */
const sizeName=(n     )=>n===1?'one man':n<=4?n+' men · a team':n<=12?n+' men · a section':n<=32?n+' men · a platoon':n<=60?n+' men · a company':n+' men · a battalion';
function startOutbreak(key     ,men     ,auto     ,stage      ,town      ){
 const M=CinderSim.Simulation.outbreakModel.missions[key];
 close();
 /* Stage 2 (G1b): on a grown town, the window on the mission's object (town-raise.js); else the mission's own ground. */
 const grown=town&&town!=='own';
 /* Living 1b: how far the outbreak has gone, when it was chosen (outbreak.js S.outbreakStageModel); else its story's. */
 launchOperation(typeof freshSeed==='function'?freshSeed():Math.floor(Math.random()*1e9),!!auto,{mode:'skirmish',scenario:'outbreak',outbreak:{mission:key,men,...(stage?{stage}:{})},
  squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:M.tod,weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,
  obstacles:'none',biome:'summer',country:'off',districtStyle:grown?'GROWN':M.ground,compactLayout:'',landingPrep:{},factions:[BASE.factionBlue,BASE.factionRed],
  ...(grown?{town:{grown:true,size:town}}:{})});
}
/* Stage 2 (G1b): the town a mission is fought in, when a grown town can be had: its own ground, or a grown American town
   of 8,000, 25,000 or 60,000 (town-grow.js), each with what it costs to raise (MEASURED, UPDATE-LIVING-2-G.md). */
const townGrownOn=()=>{const S=window.CinderSim&&CinderSim.Simulation;return!!(S&&S.townGrowModel&&S.townGrowModel.on);};
function townSelect(label     ,options     ,value     ,onchange     ){
 const box=el('label','ph-size'),sel=document.createElement('select');sel.setAttribute('aria-label',label);
 for(const [k,t] of options){const o=document.createElement('option');o.value=k;o.textContent=t;sel.append(o);}
 sel.value=value;sel.onchange=()=>onchange(sel.value);box.append(el('span','ph-size-n',label+': '),sel);return box;
}
function outbreakCards(){
 const OB=window.CinderSim&&CinderSim.Simulation.outbreakModel;
 const grid=el('div','ph-grid');
 if(!OB)return grid;
 for(const [key,M] of Object.entries     (OB.missions)){
  /* A mission with a row of its own (Living 1: FIRST NIGHT is the PRECINCT row's) is not offered twice. */
  if(M.hub===false)continue;
  const c=el('div','ph-card');
  const t=el('b',null,M.title);t.append(el('span','ph-new','NEW'));
  c.append(t,el('p',null,M.line));
  const [lo,hi,def]=M.men;
  let men=def;
  const size=el('label','ph-size'),read=el('span','ph-size-n');
  const show=()=>{read.textContent=sizeName(men)+' · '+M.tod;};
  if(hi>lo){
   const r=document.createElement('input');r.type='range';r.min=String(lo);r.max=String(hi);r.step='1';r.value=String(def);
   r.setAttribute('aria-label','How many go: '+M.title);
   r.oninput=()=>{men=+r.value;show();};size.append(r);
  }
  size.append(read);show();c.append(size);
  /* Living 1b: how far the outbreak has gone — a plain choice, set to the mission's own story. Early, the second day;
     established, a week; overrun, three weeks (outbreak.js S.outbreakStageModel). */
  const SM=CinderSim.Simulation.outbreakStageModel;
  let stage=SM&&SM.on?SM.defaults[key]||SM.reference:null;
  if(stage){
   const box=el('label','ph-size'),sel=document.createElement('select');
   sel.setAttribute('aria-label','How far the outbreak has gone: '+M.title);
   for(const k of SM.order){const o=document.createElement('option');o.value=k;o.textContent=SM.stages[k].label+' · '+SM.stages[k].when+(k===stage?' · its story':'');sel.append(o);}
   sel.value=stage;sel.onchange=()=>{stage=sel.value;};
   box.append(el('span','ph-size-n','The outbreak: '),sel);c.append(box);
  }
  /* Stage 2: its own ground, or a grown town with the window on the mission's object (town-raise.js). */
  let town='own';
  if(townGrownOn())c.append(townSelect('The ground',[['own',String(M.ground).toLowerCase()+' · its own'],['small','a grown town of 8,000'],['standard','a grown town of 25,000'],['large','a grown town of 60,000']],town,(v     )=>{town=v;}));
  const acts=el('div','ph-actions');
  const go=el('button','go','QUICK START');go.title='Straight in: in autoplay while AUTOPLAY ALWAYS is on (P takes command), else under your command, paused';go.onclick=()=>startOutbreak(key,men,false,stage,town);
  const watch=el('button',null,'WATCH');watch.title='The same mission, played by the AI';watch.onclick=()=>startOutbreak(key,men,true,stage,town);
  acts.append(go,watch);c.append(acts);
  grid.append(c);
 }
 return grid;
}
/* Living 1, the PRECINCT row: FIRST NIGHT, the on-duty shift of a town's police from a real first 911 call, in a town of
   8,000, 25,000 or 60,000 (LIVING-PLAN §8.1), the shift on a slider within what a town that size has on a night. */
function startFirstNight(size     ,shift     ,auto     ,win     ,begins     ){
 const S=CinderSim.Simulation;if(!S.firstNightSettings)return;
 close();
 /* Stage 2 (G1b): the grown town, its window raised on the first attended call (1 km, or 480 m compact); 'district' is
    Stage 1's district with the households bound to it. 6.3.2: how the night has begun (mission-firstnight.js). */
 const extra={...(win&&win!=='district'&&townGrownOn()?{grown:true,window:win==='compact'?'compact':undefined}:{}),...(begins&&begins.how&&begins.how!=='quiet'?{begins}:{})};
 const seed=typeof freshSeed==='function'?freshSeed():Math.floor(Math.random()*1e9),settings=S.firstNightSettings(size,shift,extra);
 /* LATER IN THE NIGHT runs the town on before the battle opens (town-lod.js runOn): say so while it does. */
 const later=S.firstNightLater?S.firstNightLater(settings):null;
 const note=later?waitNote('The town is running on to '+(later.calls?'its '+later.calls+(later.calls===3?'rd':'th')+' call the police attend':settings.outbreak.begins.at)+', by its own night…'):null;
 const go=()=>{if(note)note.remove();launchOperation(seed,!!auto,settings);};
 /* K4 (request g-k1): the town's pre-roll off the page's thread (town-worker.js); the battle's setup takes it from the
    cache for the same seed, size and options, and runs it inline otherwise. Same town either way. */
 if(S.firstNightPrerollAsync&&S.townWorkerModel&&S.townWorkerModel.on)
  S.firstNightPrerollAsync({seed:seed>>>0,size:settings.outbreak.town,grown:!!(settings.town&&settings.town.grown),seedOpts:{arrivals:true},...(later?{later}:{})}).then(go,go);
 else if(note)setTimeout(go,30);
 else go();
}
/* A line at the foot of the screen while the town runs on (removed when the battle opens). */
function waitNote(text     ){
 const n=el('div',null,text);
 n.setAttribute('role','status');
 n.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10000;max-width:calc(100% - 32px);padding:8px 14px;border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;background:var(--ui-bg,#f3f6f4);color:var(--ui-ink,#2f3f45);font:600 11px/1.4 var(--ui-font,sans-serif);box-shadow:0 2px 10px rgba(0,0,0,.18)';
 document.body.append(n);
 return n;
}
/* 6.3.2: the card's choices, remembered in this browser (a convenience: everything works without it). */
const FN_KEY='cinderline.firstnight.v1';
function fnSaved(){try{const v=JSON.parse(localStorage.getItem(FN_KEY)||'null');return v&&typeof v==='object'?v:{};}catch(e){return{};}}
function fnSave(v     ){try{localStorage.setItem(FN_KEY,JSON.stringify(v));}catch(e){}}
/* HOW IT BEGINS on the card (mission-firstnight.js S.firstNightBeginsModel): QUIET, FROM THE EDGE (a side and how many),
   ALREADY AMONG THEM (the share turned), LATER IN THE NIGHT (an hour, or the Nth call the police attend). */
function beginsControls(S     ,state     ,onchange     ){
 const BM=S.firstNightBeginsModel,box=el('div','ph-begins');
 if(!BM||!BM.on)return box;
 const E=BM.edge,A=BM.among,L=BM.later;
 const st={how:'quiet',side:'far',count:E.def,share:A.def,later:'c5',...state};
 if(!BM.hows.includes(st.how))st.how='quiet';
 const out=()=>st.how==='edge'?{how:'edge',side:st.side,count:st.count}:st.how==='among'?{how:'among',share:st.share}:
  st.how==='later'?(st.later[0]==='c'?{how:'later',calls:+st.later.slice(1)}:{how:'later',at:st.later}):{how:'quiet'};
 const changed=()=>{for(const [k,p] of Object.entries(panels))p.style.display=k===st.how?'':'none';onchange(out(),st);};
 box.append(townSelect('How it begins',[['quiet','quiet · the evening’s arrivals, the first call'],['edge','from the edge · they come in along one side'],['among','already among them · some of the district turned'],['later','later in the night · the town run on first']],st.how,(v     )=>{st.how=v;changed();}));
 const panels={edge:el('div','ph-begins-p'),among:el('div','ph-begins-p'),later:el('div','ph-begins-p')};
 /* FROM THE EDGE: the side, and how many. */
 panels.edge.append(townSelect('From',[['far','the far side from the call'],['north','the north'],['east','the east'],['south','the south'],['west','the west']],st.side,(v     )=>{st.side=v;changed();}));
 {const b=el('label','ph-size'),r=document.createElement('input'),rd=el('span','ph-size-n');r.type='range';r.min=String(E.count[0]);r.max=String(E.count[1]);r.step='1';
  /* (6.3.3) Remembered by ones, as the slider moves: rounded to tens, 2 to 4 came back as 60 and 23 as 20. */
  st.count=Math.min(E.count[1],Math.max(E.count[0],Math.round(+st.count)||E.def));r.value=String(st.count);r.setAttribute('aria-label','How many come in');
  const show=()=>{rd.textContent=st.count+' of them, over the first minute or two';};r.oninput=()=>{st.count=+r.value;show();changed();};show();b.append(r,rd);panels.edge.append(b);}
 /* ALREADY AMONG THEM: the share turned. */
 {const b=el('label','ph-size'),r=document.createElement('input'),rd=el('span','ph-size-n');r.type='range';r.min=String(Math.round(A.share[0]*100));r.max=String(Math.round(A.share[1]*100));r.step='1';
  st.share=Math.min(A.share[1],Math.max(A.share[0],+st.share||A.def));r.value=String(Math.round(st.share*100));r.setAttribute('aria-label','The share of the district turned');
  const show=()=>{rd.textContent=Math.round(st.share*100)+' % of the district’s people turned where they are; about half had bitten one of those with them';};r.oninput=()=>{st.share=+r.value/100;show();changed();};show();b.append(r,rd);panels.among.append(b);}
 /* LATER IN THE NIGHT: the Nth call the police attend (a few seconds to run), or an hour (the whole town run on for
    hours first: minutes, seed 1 MEASURED in UPDATE-FN-BEGINS.md). */
 const opts=[...L.calls.map((n     )=>['c'+n,'its '+n+(n===3?'rd':'th')+' call the police attend · seconds to run']),
  ['23:00','23:00 · the town runs on first: about 2 min (small town), 8 (town)'],['01:00','01:00 · runs on first: about 2½ min (small town), 12 (town)'],['03:00','03:00 · runs on first: about 3 min (small town), longer still (town)']];
 if(!opts.some(o=>o[0]===st.later))st.later='c5';
 panels.later.append(townSelect('Open at',opts,st.later,(v     )=>{st.later=v;changed();}));
 for(const p of Object.values(panels))box.append(p);
 changed();
 return box;
}
function precinctCards(){
 const S=window.CinderSim&&CinderSim.Simulation,grid=el('div','ph-grid');
 if(!S||!S.firstNightModel||!S.firstNightModel.on||!S.livingParams)return grid;
 const SH=S.livingParam('onDutyShift'),TOWN=S.livingParam('townSize');
 const c=el('div','ph-card big');
 const t=el('b',null,'First Night');t.append(el('span','ph-new','NEW'));
 c.append(t,el('p',null,'A summer evening, the 20:00 bus in. Somebody has just got through to 911, and what they say is whatever happened: "My husband is having a fit — he bit me." You are the watch commander of the shift on duty, most of them alone in a car with a pistol, a TASER and a rifle locked in the trunk. Nobody knows yet what this is. They will learn it the way people do: by seeing it, and by hearing it on the radio.'));
 /* 6.3.2: the card's choices as they were last left in this browser. */
 const saved=fnSaved();
 let size='standard',shift=SH.standard.v;
 const sizes=el('div','ph-actions');
 const read=el('span','ph-size-n');
 const box=el('label','ph-size');
 const r=document.createElement('input');r.type='range';r.step='1';r.setAttribute('aria-label','Officers on duty');
 const show=()=>{read.textContent=(size==='small'?'a small town':size==='large'?'a large town':'a town')+' of '+TOWN[size].toLocaleString()+' · '+shift+' officers on duty';};
 let ready=false;
 const keep=()=>{if(ready)fnSave({size,shift,win,begins:beginsState});};
 const setSize=(k     )=>{size=k;r.min=String(SH[k].min);r.max=String(SH[k].max);shift=SH[k].v;r.value=String(shift);for(const b of sizes.children)b.classList.toggle('go',b.dataset.k===k);show();};
 for(const k of ['small','standard','large']){const b=el('button',null,k==='small'?'SMALL TOWN':k==='large'?'LARGE TOWN':'TOWN');b.dataset.k=k;b.onclick=()=>{setSize(k);keep();};sizes.append(b);}
 r.oninput=()=>{shift=+r.value;show();keep();};
 box.append(r,read);
 c.append(sizes,box);
 let win=townGrownOn()?'standard':'district';
 if(townGrownOn()&&['standard','compact','district'].includes(saved.win))win=saved.win;
 if(townGrownOn())c.append(townSelect('The town',[['standard','grown · a 1 km window on the call'],['compact','grown · a 480 m window'],['district','the first night’s district (Stage 1)']],win,(v     )=>{win=v;keep();}));
 /* 6.3.2: how the night has begun when the window opens (a starting condition, the player's). */
 let begins={how:'quiet'},beginsState=saved.begins&&typeof saved.begins==='object'?saved.begins:{};
 c.append(beginsControls(S,beginsState,(b     ,st     )=>{begins=b;beginsState=st;keep();}));
 const acts=el('div','ph-actions');
 const go=el('button','go','QUICK START');go.title='In command of the shift, paused';go.onclick=()=>startFirstNight(size,shift,false,win,begins);
 const watch=el('button',null,'WATCH');watch.title='The same night, the shift on its own';watch.onclick=()=>startFirstNight(size,shift,true,win,begins);
 acts.append(go,watch);c.append(acts);
 setSize(SH[saved.size]?saved.size:'standard');
 if(SH[size]&&saved.shift>=SH[size].min&&saved.shift<=SH[size].max){shift=Math.round(saved.shift);r.value=String(shift);show();}
 ready=true;
 grid.append(c);
 return grid;
}
function warCards(){
 const box=el('div','ph-war');
 /* The War (4.0): a whole front, its economy and both armies' commands; any fight on it fought out here. */
 {
  const wc=el('div','ph-card big');
  const t=el('b',null,'The War');t.append(el('span','ph-new','NEW'));wc.append(t);
  const cur=window.CinderWarUI&&CinderWarUI.war&&CinderWarUI.war();
  let saved=null;try{saved=!cur&&localStorage.getItem('cinderline.war.v1');}catch(e){}
  const W=window.CinderWar;
  const line=cur&&W?'Your war: '+W.when(cur)+(cur.result?' — over.':', '+cur.regions.filter((r     )=>r.owner===(cur.player??0)).length+' of '+cur.regions.length+' regions held.'):
   saved?'A war is saved in this browser: carry on where you left it.':
   'A front twenty-four kilometres wide: towns, rivers and bridges, a railway; scrap, coal and oil turned into steel, rounds and the supplies that keep a line standing; every unit working — holding, building, hauling, raiding. Command it, or watch, and fight any engagement out on its own ground.';
  wc.append(el('p',null,line));
  const a=el('div','ph-actions');
  const b=el('button','go',cur||saved?'TO THE WAR →':'BEGIN A WAR →');b.onclick=()=>{close();if(window.CinderWarUI)CinderWarUI.open();};
  a.append(b);wc.append(a);box.append(wc);
 }
 const camp=window.CinderCampaignUI&&CinderCampaignUI.campaign&&CinderCampaignUI.campaign();
 const C=window.CinderCampaign;
 const w=el('div','ph-card big');
 w.append(el('b',null,'The campaign'));
 let line='A company raised through the depot and fought week by week across a theatre: the front, the stores, the men, and what every choice costs.';
 if(camp){
  const s=C&&C.strength?C.strength(camp):null;
  line=camp.founding&&camp.founding.state!=='RAISED'?'Your company is on its founding course: week '+camp.founding.week+' at the depot.':
   camp.over?'Your last campaign is over ('+camp.over.toLowerCase()+').':
   'Operation '+(camp.operation+1)+' is next'+(s?'. '+s.fit+' fit of '+s.holding+' on the roll':'')+'.';
 }
 w.append(el('p',null,line));
 const a=el('div','ph-actions');
 const b=el('button','go',camp&&!camp.over?'CONTINUE →':'RAISE A COMPANY →');b.onclick=()=>openCampaign('brief');
 /* Every campaign kept, its backups and your own saves; a file in and out (Saves 5.0). */
 const sv=el('button',null,'SAVES');sv.title='Load another campaign, go back a week, export or import a save';sv.onclick=()=>openCampaign('saves');
 a.append(b,sv);w.append(a);box.append(w);
 const d=el('div','ph-card big');
 d.append(el('b',null,'The depot'));
 /* What it has been doing, if there is a company behind it: the week, the cup, the program's news. */
 let dline='Where every man on the roll comes from: its classes and their order of merit, the Depot Cup between them, every exercise fought bout by bout, the board, and the special operations program.';
 if(camp&&C&&C.depotDigest){
  const dg=C.depotDigest(camp)[0],cup=(C.depotCups(camp)||[]).find((k     )=>k.state==='RUNNING'),seen=window.CinderAcademyUI&&CinderAcademyUI.unseen?CinderAcademyUI.unseen():null;
  if(dg)dline='Depot week '+dg.week+(cup?' — '+cup.name+' in progress':'')+'. '+(seen&&seen.week?'A week you have not looked at yet. ':'')+
   (seen&&seen.news?seen.news+' new from special operations. ':'')+'Classes, the cup, the exercises, the board and the program.';
 }
 d.append(el('p',null,dline));
 const da=el('div','ph-actions');
 const dv=el('button','go','THIS WEEK →');dv.onclick=()=>openDepot('week');dv.disabled=!camp;
 const dc=el('button',null,'DEPOT CUP');dc.onclick=()=>openDepot('cup');dc.disabled=!camp;
 const dp=el('button',null,'SPECIAL OPS');dp.onclick=()=>openDepot('program');dp.disabled=!camp;
 const pe=el('button',null,'PERSONNEL');pe.onclick=()=>openPersonnel();pe.disabled=!camp;
 pe.title='Every man, his file, and a drill to put him through';
 if(!camp)dv.title=dc.title=dp.title=pe.title='Raise a company first: the depot is behind a formation.';
 da.append(dv,dc,dp,pe);d.append(da);box.append(d);
 return box;
}
function render(){
 shell.replaceChildren();
 const head=el('div','ph-head');
 const title=el('div');
 title.append(el('div','ph-eyebrow','CINDERLINE '+(window.CINDERLINE_EDITION?'· v'+window.CINDERLINE_EDITION:'')),
  el('h2',null,'What do you want to play?'),
  el('p','ph-sub','A war, or a battle. Quick start puts you in command of it, paused, so you can look before anything moves; set it up opens the operation form already set to it. The battle you are in is not lost until you start another.'));
 const x=el('button','ph-close','BACK TO THE FIELD');x.onclick=close;
 head.append(title,x);shell.append(head);
 /* Who you fight as (Colours 4.4): asked until it is answered, and shown after. */
 const CC=window.CinderColours,AR=window.CinderSim&&CinderSim.Simulation.armies;
 if(CC&&AR){
  const bar=el('div','ph-army');
  bar.append(el('div','ph-army-q',CC.chosen()?'YOU FIGHT AS':'CHOOSE YOUR ARMY'));
  for(const k of CinderSim.Simulation.armyOrder){
   const a=AR[k];if(!a)continue;
   const b=el('button','ph-army-pick'+(CC.mine()===k?' on':''));
   b.innerHTML=CC.flagSVG(k,30,20)+'<span>'+a.name+'<small>'+(a.native.latin||a.native.text)+'</small></span>';
   b.title=a.name+' — “'+a.motto.text+'”: '+a.motto.gloss;
   b.onclick=()=>{CC.setMine(k);render();};
   bar.append(b);
  }
  const bk=el('button','ph-army-book','THE ARMY BOOK');bk.onclick=()=>{close();CC.openBook();};
  bar.append(bk);shell.append(bar);
 }
 /* The Vir line 7.34: THE WORLD leads the menu: one world on the atlas's planet, its first network the Vir line, every
    train on it where its engines and the signals have got it to, every load with its papers (world-ui.ts) */
 if(window.CinderWorld){
  const grid=el('div','ph-grid');
  grid.append(card({key:'world',title:'The world: the Vir line',open:()=>CinderWorld.open(),isNew:true,
   line:'The war’s railway as it runs, by the world’s own clock: Zarechye’s trains of armour and shells to the basin, the Corridor’s fuel through the front to the port, the Compact’s up the west bank, the committees’ coal. Click a train for its waybill, and any load for its papers: where it was made, where it has been, where it is going.'},true));
  shell.append(el('div','ph-group','THE WORLD'),grid);
 }
 /* (Already fought 7.407) battles fought beforehand, to be taken down and played (fought-ui.ts) */
 if(window.CinderFoughtUI)shell.append(el('div','ph-group','ALREADY FOUGHT'),CinderFoughtUI.hubCard());
 shell.append(el('div','ph-group','A WAR'),warCards());
 shell.append(el('div','ph-group','AMONG THE INFECTED'),
  el('p','ph-group-note','Into an infected town, from one man to a battalion: choose how many go'+(window.CinderSim&&CinderSim.Simulation.outbreakStageModel&&CinderSim.Simulation.outbreakStageModel.on?', and how far the outbreak has gone — the second day, a week, or three weeks':'')+'. For the few, quiet is the only weapon that works; for the many, it is a fight from the first minute.'),
  outbreakCards());
 {const S=window.CinderSim&&CinderSim.Simulation;
  if(S&&S.firstNightModel&&S.firstNightModel.on)shell.append(el('div','ph-group','PRECINCT'),
   el('p','ph-group-note','A town’s police on the first night of it: the shift on duty, the 911 board, and a lesson nobody has learnt yet.'),precinctCards());}
 for(const g of WAYS){
  if(!g.items.length)continue;
  shell.append(el('div','ph-group',g.group));
  if(g.note)shell.append(el('p','ph-group-note',g.note));
  const grid=el('div','ph-grid');
  for(const w of g.items)grid.append(card(w));
  shell.append(grid);
 }
 const news=el('div','ph-whatsnew');
 news.append(el('div','ph-group','NEW IN THIS EDITION'));
 const list=el('ul');
 for(const [title,line,go] of NEW){
  const li=el('li');li.append(el('b',null,title+'. '),document.createTextNode(line       ));
  if(go){const b=el('button',null,'SHOW ME');b.onclick=go;li.append(b);}
  list.append(li);
 }
 news.append(list);shell.append(news);
}

let wasPaused     =null;
function open(){
 render();
 if(typeof paused!=='undefined'){wasPaused=paused;paused=true;}
 hub.classList.remove('hidden');
 shell.querySelector('.go')?.focus();
 if(typeof sync==='function')sync();
}
function close(){
 if(hub.classList.contains('hidden'))return;
 hub.classList.add('hidden');
 if(wasPaused!==null&&typeof paused!=='undefined'){paused=wasPaused;wasPaused=null;}
 if(typeof sync==='function')sync();
}
addEventListener('keydown',e=>{
 if(hub.classList.contains('hidden'))return;
 if(e.key==='Escape'){e.preventDefault();close();}
 e.stopImmediatePropagation();
},true);

/* Ways in: a PLAY button at the head of the rail and in the top bar. */
const rail=q('#uiDock');
if(rail){
 const b=el('button','ui-play');b.type='button';b.title='Everything there is to play';
 b.innerHTML='<span class="ui-dot">▶</span><span class="ui-text">Play…</span><span class="ui-key"></span>';
 b.onclick=open;rail.prepend(b);
}
const globals=q('.ui-globals');
if(globals){const b=el('button','ui-play-top','PLAY');b.type='button';b.title='Everything there is to play';b.onclick=open;globals.prepend(b);}
const style=document.createElement('style');
style.textContent='#uiDock .ui-play{display:flex;align-items:center;gap:8px;width:100%;margin:6px 0 4px;padding:8px 10px;border:1px solid var(--ui-blue,#3c7fa0);border-radius:4px;background:var(--ui-blue,#3c7fa0);color:#fff;font:600 var(--ui-md,11px)/1 var(--ui-font);letter-spacing:.06em;cursor:pointer}'+
 '#uiDock .ui-play .ui-dot{color:#fff}'+
 '.ui-globals .ui-play-top{padding:4px 10px;border:1px solid var(--ui-blue,#3c7fa0);border-radius:4px;background:var(--ui-blue,#3c7fa0);color:#fff;font:600 10px/1 var(--ui-font);letter-spacing:.08em;cursor:pointer;margin-right:6px}'+
 'body.ui-rail-collapsed #uiDock .ui-play .ui-text{display:none}';
document.head.append(style);

window.CinderPlayHub={open,close,start:(key     )=>start(find(key)),ways:WAYS,outbreak:startOutbreak,firstNight:startFirstNight};
})();
