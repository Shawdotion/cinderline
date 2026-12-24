/* GENERATED from src/factions.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Factions 4.3, renamed in Colours 4.4 — who is fighting.

   Until Factions 4.3 there were two sides and they were colours. A faction is an army: where its men come from
   and what they are called, how long they have served and what kind of men they are, what they carry and wear,
   how much of them is armoured and how well, who has goggles, and how its commanders fight — how good the odds
   have to be before they attack, how hard they press, how long they hold, what they do with a man who puts his
   hands up. Any faction can be either side, in a skirmish, a campaign or The War.

   Factions 4.3 called them the Coalition, the Federation, the Ardesh Legion, the Militia and Baseline, which is
   what a design document calls things. Colours 4.4 gave them the names they have in their own world — one river,
   the Vir, and three hundred years of what happened along it (colours.js has all of it):

     THE DOGGERLAND COMPACT   (key 'coalition') six drowning coasts on a cold northern sea and one professional
                              army, named for the land that went under between them eight thousand years ago.
                              Plates, side plates and goggles on every man; fire before men; every prisoner
                              taken, under the Sixth Schedule.
     ZARECHYE                 (key 'federation') "the land beyond the river": the plains state east of the Vir,
                              and its Line Army, built for two centuries to hold the river line. Rifle-rated
                              plates on most, goggles on few; it holds, it registers its guns — the Choir —
                              and it masses. Prisoners are kept for the exchange lists.
     THE FIFTH                (key 'legion') the army of the Four Valleys, which were five until the War of the
                              Passes. Long-service volunteers round assault battalions: infiltration, night,
                              the flank, the close assault, aimed fire, junior leaders who do not wait. Light
                              plates, goggles for nearly all, battle rifles. Article Four of their Ordinance —
                              no man stops in the assault until the ground is taken — is why they rarely take
                              prisoners, and why nobody surrenders to them. It costs them.
     THE WHISTLE              (key 'militia') the coal towns' committees, called out by the pithead hooter the
                              night the last deep pit closed. Whatever rifles the war left; little armour, caps
                              and scarves, almost no goggles. They ambush, fight from their own streets, and go
                              when it turns. Prisoners are traded, one for one.
     THE ESTABLISHMENT        (key 'baseline') nobody's army: the exercise enemy, built to the median of every
                              table, with none of the levers bent. The same on both sides it is the fair fight —
                              the matched-kit mirror the 2.5 shakedown asked for — and the control group for
                              brains, NEAT and anything else that wants to know what a change does on its own.

   The keys are the ones Factions 4.3 shipped with, so settings, campaigns and wars saved under them still load.
   Nothing here describes a real army, a real nation or a real people. The figures — training, the stance
   levers, the armour, the share of goggles, the chance a surrender is accepted — are parameters chosen to order
   the armies plausibly against one another, not measurements. */
(function(root){
'use strict';
const Sim=root.CinderSim;
if(!Sim)return;
const {Simulation:S,clamp}=Sim,P=S.prototype;

/* ---- names ----------------------------------------------------------------------------------------------- */
const POOLS     ={
 slavic:{
  FIRST:['Aleksandr','Aleksei','Andrei','Anton','Artem','Bogdan','Boris','Danil','Denis','Dmitri','Egor','Fyodor','Gennadi',
   'Grigori','Igor','Ilya','Ivan','Kirill','Konstantin','Leonid','Maksim','Mikhail','Nikita','Nikolai','Oleg','Pavel','Pyotr',
   'Roman','Ruslan','Semyon','Sergei','Stanislav','Stepan','Taras','Timur','Vadim','Valentin','Valeri','Vasili','Viktor',
   'Vitali','Vladimir','Vladislav','Vyacheslav','Yaroslav','Yegor','Yevgeni','Yuri','Zakhar','Arkadi','Gleb','Lev','Matvei',
   'Mark','Rostislav','Svyatoslav','Trofim','Vsevolod','Eduard','Arseni'],
  LAST:['Ivanov','Smirnov','Kuznetsov','Popov','Vasiliev','Petrov','Sokolov','Mikhailov','Novikov','Fyodorov','Morozov','Volkov',
   'Alekseev','Lebedev','Semenov','Egorov','Pavlov','Kozlov','Stepanov','Nikolaev','Orlov','Andreev','Makarov','Nikitin',
   'Zakharov','Zaitsev','Soloviev','Borisov','Yakovlev','Grigoriev','Romanov','Vorobiev','Sergeev','Kuzmin','Frolov',
   'Aleksandrov','Dmitriev','Korolev','Gusev','Kiselev','Ilyin','Maksimov','Polyakov','Sorokin','Vinogradov','Kovalev',
   'Belov','Medvedev','Antonov','Tarasov','Zhukov','Baranov','Filippov','Komarov','Davydov','Belyaev','Gerasimov','Bogdanov',
   'Osipov','Sidorov','Matveev','Titov','Markov','Mironov','Krylov','Kulikov','Karpov','Vlasov','Melnikov','Denisov',
   'Gavrilov','Tikhonov','Kazakov','Afanasiev','Danilov','Savelyev','Timofeev','Fomin','Chernov','Abramov','Martynov',
   'Efimov','Fedotov','Shcherbakov','Nazarov','Kalinin','Isaev','Chernyshev','Bykov','Maslov','Rodionov','Konovalov',
   'Lazarev','Voronin','Klimov','Filatov','Ponomarev','Golubev','Kudryavtsev','Prokhorov','Naumov','Potapov','Zhuravlev',
   'Ovchinnikov','Trofimov','Leonov','Sobolev','Ermakov','Kolesnikov','Goncharov','Emelyanov','Nikiforov','Grachev',
   'Kotov','Grishin','Efremov','Arkhipov','Gromov','Kirillov','Malyshev','Panov','Moiseev','Rumyantsev','Akimov',
   'Kondratiev','Biryukov','Gorbunov','Anisimov','Eremin','Tikhomirov','Galkin','Lukyanov','Mikheev','Skvortsov','Yudin',
   'Belousov','Nesterov','Simonov','Prokofiev','Kharitonov','Knyazev','Tsvetkov','Levin','Mitrofanov','Voronov','Aksenov',
   'Sofronov','Maltsev','Loginov','Gorshkov','Savin','Krasnov','Mayorov','Demidov','Eliseev','Rybakov','Safonov','Kalugin',
   'Ivashov']}
 /* The Compact's six coasts, the Four Valleys, the coal basin and the Establishment's everybody are in peoples.js
    (Colours 4.4), with the ways each of them names a man. */
};
const pool=(key     )=>key==='western'?(root.CinderNames||{FIRST:['Casey'],LAST:['Foster']}):POOLS[key]||POOLS.slavic;

/* ---- the factions ---------------------------------------------------------------------------------------- */
/* `kit.weapons` is by role, as arsenal.js's families were; `kit.mix` gives a man of a role one of several, by his
   own id. Armour: `plate` front and back with its rating (joules at the face it defeats), the share of a torso hit
   it covers from the front or the back, of the belly, and from the side; `soft` the fragment-and-pistol vest round
   the torso; `helmet` its rating and the share of head hits it covers. `wear` is the share of men issued each. */
const FACTIONS     ={
 coalition:{
  key:'coalition',name:'The Morland Compact',short:'Compact',adj:'Compact',men:'fencibles',color:'#3b5566',
  line:'Six drowning coasts and one professional army: plates and goggles on every man, fire before men, every prisoner taken.',
  about:'The armies of six small, rich coastal states round a cold northern sea, pooled in the flood years into one force of long-service volunteers and named for Doggerland, the plain that joined their coasts before the sea came in. Too few people to spend and too much money to need to: every man has front, back and side plates and goggles, nothing is attacked that has not been shelled, the wounded go out first — and every surrender is taken, under the Sixth Schedule.',
  expect:['Very hard to kill with a torso hit: front, back and side plates on every man.','Owns the night: every man has goggles.','Shells before it moves, and waits for the shells.','Gets its wounded out first, and breaks off sooner than most when the count rises.','Takes every surrender: the Sixth Schedule.'],
  culture:'northsea',
  people:{months:8,traits:{discipline:.06,composure:.04,caution:.05,empathy:0}},
  kit:{weapons:{RIFLE:'m4a1',MG:'m249',MARKSMAN:'m110',AT:'launcher',SCOUT:'m4a1',MEDIC:'m4a1',ENGINEER:'m4a1',BREACHER:'shotgun',GRENADIER:'gl40',SUPPLY:'m4a1',SNIPER:'sniper338'},
   mix:{MG:[['m249',.7],['m240b',.3]]},
   plate:{wear:1,limit:4200,front:.68,belly:.3,side:.45},soft:{wear:1,limit:520,cover:.8},helmet:{wear:1,limit:900,cover:.55},nvg:1,
   headgear:{helmet:1},
   /* (Through the glass 7.345) binoculars, by crew station (attach.ts issueBinos): rich and standardised: a pair of M22s for every commander and most ring gunners */
   glass:{Commander:[['m22',1]],Gunner:[['m22',.7]]},
   /* On the rail 7.37.19 (attach.ts issueFit): what is on its rifles, by role, and how far a man may carry his own
    choice instead (latitude): rich and standardised: a prism sight, a light and an IR laser on nearly every rifle; little room to differ. */
   fit:{latitude:.15,
    roles:{'*':{optic:[['m150',.55],['ta31',.15],['specter',.1],['compm4',.2]],magnifier:.6,light:[['light',.95]],laser:.95,grip:.6},
     MG:{optic:[['ta31',.4],['compm4',.4],['exps3',.2]],light:[['light',.5]],laser:.95},MARKSMAN:{optic:[['mk4lrt',1]],laser:.8,bipod:1},
     SNIPER:{optic:[['pmii525',1]],laser:.6,bipod:1},BREACHER:{light:[['light',1]]},AT:{}},
    pool:{compm4:1,exps3:.8,m150:.7,ta31:.6,specter:.4,g33:.6,light:1,laser:1,grip:1}}},
  dress:{jacket:'#5b6b56',trousers:'#56644f',vest:'#6c654f',pouch:'#615b46',pack:'#5d5a45',helmet:'#6b6451',rim:'#8a8470',glove:'#3f3c33',pad:'#3d423a',boot:'#4c4234',dark:'#252a2b',gloves:.8,pads:.7},
  portrait:{skin:[3,4,4,3,2,2,1],beard:.15,uniform:['#5b6b56','#4c5a48']},
  doctrine:{levers:{attackRatio:1.05,push:1,fire:1.15,spacing:1.1,breakAt:1.15,cover:1.1,recover:1.3,supportUse:1.3},
   quarter:.99,resolve:0,keeps:'all',stance:'careful'},
  drones:{use:1,isr:.45,drop:.15,fpv:.2,wing:.2,ew:.7,fiber:.1,cd:{shotgun:1,detector:.9,gun:.5,poncho:.9,cage:.3,vew:.6},
   /* Drone Crews 4.7: its crews' supply, remote antennas, commercial quads; its direction-finders and its receiver for a commercial quad's broadcast. */
   stock:1,remote:.8,commercial:0,df:.9,idrx:true}
 },
 federation:{
  key:'federation',name:'Zarechye',short:'Zarechye',adj:'Zarechye',men:'zemlyaki',color:'#3d5a3c',
  line:'The Line Army of the land beyond the river: it holds, it has its guns registered, and the Choir decides.',
  about:'The plains state east of the Vir, still called by what it was to somebody else three hundred years ago: the land beyond the river. Its Line Army was built for two centuries to hold the river — conscripts and contract men round a professional core, rifle-rated plates on most, goggles on few — and it fights the way a line does: it holds, it lets you come onto ground its guns have already ranged, and it breaks you with fire before its infantry has to. Prisoners are kept for the exchange lists.',
  expect:['Expect to be shelled: the Choir has your ground registered.','Holds stubbornly, and counter-attacks with weight rather than cleverness.','Weaker at night: few goggles.','Rifle-rated plates on most men: torso hits often do not go through.','Takes prisoners, for the exchange lists.'],
  culture:'slavic',
  people:{months:0,traits:{discipline:0,composure:-.02,caution:0,empathy:0}},
  kit:{weapons:{RIFLE:'ak74',MG:'pkm',MARKSMAN:'svd',AT:'rpg7',SCOUT:'ak74',MEDIC:'ak74',ENGINEER:'ak103',BREACHER:'shotgun',GRENADIER:'gl40',SUPPLY:'ak74',SNIPER:'sniper338'},
   plate:{wear:.9,limit:3200,front:.62,belly:.3,side:.25},soft:{wear:.95,limit:460,cover:.75},helmet:{wear:.95,limit:700,cover:.55},nvg:.3,tube:'old',
   headgear:{helmet:.92,cap:.05,beanie:.03},
   /* (Through the glass 7.345) binoculars, by crew station (attach.ts issueBinos): state issue: the BPC 8x30 for every commander, a few for gunners */
   glass:{Commander:[['bpc8',1]],Gunner:[['bpc8',.25]]},
   /* On the rail 7.37.19 (attach.ts issueFit): what is on its rifles, by role, and how far a man may carry his own
    choice instead (latitude): state issue, and poorer: iron sights for most, a few reflex sights and 1P78s, the PSO-1 for its marksmen; little room to differ. */
   fit:{latitude:.1,
    roles:{'*':{optic:[['iron',.72],['kobra',.1],['p1p63',.06],['p1p78',.12]],light:[['torch',.04]]},MG:{optic:[['iron',.85],['p1p78',.15]]},
     MARKSMAN:{optic:[['pso1',1]]},SNIPER:{optic:[['pmii525',.5],['mk4lrt',.5]],bipod:1},AT:{}},
    pool:{kobra:.4,p1p63:.3,p1p78:.3,pso1:.1,torch:.6}}},
  dress:{jacket:'#727566',trousers:'#696c5d',vest:'#55604b',pouch:'#4c5541',pack:'#5a5947',helmet:'#4f5a48',rim:'#6d7866',glove:null,pad:null,boot:'#2d2b28',dark:'#262726',gloves:.2,pads:.1},
  portrait:{skin:[6,5,2,1,0,0,0],beard:.12,uniform:['#727566','#5f6455']},
  doctrine:{levers:{attackRatio:1.15,push:.9,fire:1.2,spacing:.95,breakAt:.95,cover:1,recover:.85,supportUse:1.4},
   quarter:.9,resolve:-.05,keeps:'most',stance:'mass'},
  drones:{use:1.1,isr:.35,drop:.25,fpv:.3,wing:.1,ew:.6,fiber:.25,cd:{shotgun:.9,detector:.6,gun:.3,poncho:.6,cage:1,vew:.7},
   /* FPVs by the lorry-load from its own workshops, and the best direction-finding of any army on the Vir. */
   stock:1.2,remote:.6,commercial:.15,df:1.2,idrx:true}
 },
 legion:{
  key:'legion',name:'The Fifth',short:'Fifth',adj:'Fifth',men:'quintans',color:'#9a7434',
  line:'The army of the Four Valleys, raised for the fifth they lost. Disciplined, quiet, aggressive: its assault does not stop for prisoners, and nobody surrenders to it.',
  about:'The Four Valleys at the head of the Vir were five until the War of the Passes, twenty-three years ago, when Zarechye took the Low Valley and a third of the valleys\' people came over the passes in one winter. The Fifth was raised the next spring for the valley they do not have: long-service volunteers round assault battalions, trained hard and trusted to act — infiltration, night, the flank, the close assault, aimed fire, file leaders who do not wait to be told. Light plates for the climb, goggles for nearly all, battle rifles. Article Four of its Ordinance says no man stops in the assault until the ground is taken: not for a prisoner, not for a wounded friend. It costs them, and everybody facing them knows it.',
  expect:['Comes at you: infiltration, the flank, the close assault, and at night.','Does not break, and does not waste a round: aimed fire from battle rifles.','Article Four: its assault stops for nobody — not for your surrender, not for its own wounded.','Lightly armoured for the climb, and short of guns and vehicles.'],
  culture:'valleys',
  people:{months:18,traits:{discipline:.18,composure:.15,caution:-.1,empathy:-.06}},
  kit:{weapons:{RIFLE:'g3',MG:'m240b',MARKSMAN:'dmr762',AT:'rpg7',SCOUT:'g3',MEDIC:'g3',ENGINEER:'g3',BREACHER:'mp5',GRENADIER:'gl40',SUPPLY:'g3',SNIPER:'sniper338'},
   mix:{SCOUT:[['g3',.6],['mp5',.4]]},
   plate:{wear:.85,limit:3400,front:.55,belly:.2,side:0},soft:{wear:.9,limit:460,cover:.55},helmet:{wear:.9,limit:700,cover:.5},nvg:.95,
   headgear:{helmet:.9,beanie:.1},
   /* (Through the glass 7.345) binoculars, by crew station (attach.ts issueBinos): long-service men: issue M22s and their own hunting glasses, a pair for every commander and half the gunners */
   glass:{Commander:[['m22',.7],['hunt10',.3]],Gunner:[['m22',.3],['hunt10',.2]]},
   /* On the rail 7.37.19 (attach.ts issueFit): what is on its rifles, by role, and how far a man may carry his own
    choice instead (latitude): long-service men who choose their own: the G3's claw-mount scope for nearly half, and wide room to carry what they like. */
   fit:{latitude:.5,
    roles:{'*':{optic:[['zf424',.45],['iron',.55]],light:[['torch',.25]]},MG:{optic:[['ta31',.45],['iron',.55]],light:[['light',.3]],laser:.7},
     MARKSMAN:{optic:[['mk4lrt',.65],['pmii525',.35]],laser:.5,bipod:1},SNIPER:{optic:[['pmii525',1]],laser:.5,bipod:1},
     BREACHER:{light:[['torch',.7]]},AT:{}},
    pool:{zf424:.8,ta31:.7,compm4:.6,exps3:.5,specter:.4,mk4lrt:.6,pmii525:.4,light:.8,laser:.7,torch:.8,grip:.6}}},
  dress:{jacket:'#5d5a4f',trousers:'#545148',vest:'#3f3d36',pouch:'#46443b',pack:'#4b4940',helmet:'#484840',rim:'#5f5e55',glove:'#2e2d29',pad:'#34332e',boot:'#2b2925',dark:'#1f2020',gloves:.9,pads:.6},
  portrait:{skin:[1,3,4,3,1,0,0],beard:.4,uniform:['#5d5a4f','#4a4840']},
  doctrine:{levers:{attackRatio:.82,push:1.35,fire:.75,spacing:1.15,breakAt:.6,cover:.95,recover:1.25,supportUse:.7},
   quarter:.15,resolve:.28,keeps:'officers',stance:'assault'},
  drones:{use:.9,isr:.4,drop:.15,fpv:.35,wing:.1,ew:.5,fiber:.2,cd:{shotgun:1,detector:.8,gun:.3,poncho:1,cage:.5,vew:.3},
   /* Fewer, and flown carefully: every antenna on a cable, nothing that broadcasts. */
   stock:.9,remote:.9,commercial:.05,df:.7,idrx:true}
 },
 militia:{
  key:'militia',name:'The Whistle',short:'Whistle',adj:'Whistle',men:'fighters',color:'#a8842c',
  line:'The coal towns\' committees, called out by the pithead hooter: whatever rifles the war left, fighting from their own streets, and gone when it turns.',
  about:'Seven years ago Zarechye\'s coal trusts shut the last deep pits of the Vir basin. The night the Glubokaya closed, its hooter sounded for an hour, and the towns came out with the explosives from the mine magazines and the rifles from the police stations. Each town has a committee; the Whistle is what the committees are together when the hooter goes. Kalashnikovs of every age, PKMs and RPDs, rockets; a few vests and helmets, almost no goggles. It does not attack what it can ambush, it fights from the houses it lives in, and it goes when it turns — nobody in the Whistle dies for a street that is not his. Prisoners are traded, one for one.',
  expect:['Little armour: a hit is a casualty.','Ambushes, and fights from buildings and slag heaps rather than attacking.','Leaves when it turns: nobody dies for a street that is not his.','Almost blind at night.','Takes prisoners — to trade them, one for one.'],
  culture:'basin',
  people:{months:-18,traits:{discipline:-.15,composure:-.05,caution:.05,empathy:0}},
  kit:{weapons:{RIFLE:'ak74',MG:'pkm',MARKSMAN:'svd',AT:'rpg7',SCOUT:'ak74',MEDIC:'ak74',ENGINEER:'ak103',BREACHER:'shotgun',GRENADIER:'gl40',SUPPLY:'ak103',SNIPER:'svd'},
   mix:{RIFLE:[['ak74',.5],['ak103',.5]],MG:[['pkm',.6],['rpd',.4]],SCOUT:[['ak103',.6],['ak74',.4]],GRENADIER:[['gl40',.5],['ak103',.5]]},
   plate:{wear:.12,limit:2300,front:.5,belly:.2,side:0},soft:{wear:.3,limit:420,cover:.6},helmet:{wear:.25,limit:350,cover:.5},nvg:.04,tube:'old',
   headgear:{helmet:.25,cap:.25,beanie:.15,scarf:.2,bare:.15},
   /* (Through the glass 7.345) binoculars, by crew station (attach.ts issueBinos): whatever the war left: an old BPC or a hunter's pair for half the commanders, a few gunners */
   glass:{Commander:[['bpc8',.3],['hunt10',.2]],Gunner:[['bpc8',.1],['hunt10',.1]]},
   /* On the rail 7.37.19 (attach.ts issueFit): what is on its rifles, by role, and how far a man may carry his own
    choice instead (latitude): whatever the war left: iron sights, a few hunting scopes and taken reflex sights, the gun his own and his choice his. */
   fit:{latitude:.7,
    roles:{'*':{optic:[['iron',.84],['kobra',.06],['p1p63',.04],['hunter',.04],['pso1',.02]],light:[['torch',.2]]},MG:{optic:[['iron',.95],['p1p78',.05]]},
     MARKSMAN:{optic:[['pso1',.65],['hunter',.25],['iron',.1]]},SNIPER:{optic:[['pso1',.6],['hunter',.4]]},AT:{}},
    pool:{hunter:.12,kobra:.15,p1p63:.12,pso1:.05,p1p78:.05,torch:.8}}},
  dress:{jacket:'#6e6650',trousers:'#4f4a3e',vest:'#4a4636',pouch:'#55503f',pack:'#5a5240',helmet:'#5a5a4a',rim:'#6a6a5a',glove:null,pad:null,boot:'#2d2a26',dark:'#262522',gloves:.1,pads:0,
   mixed:['#6e6650','#5b5f4c','#4d4f52','#6f5d46','#3f4a3e','#62584a']},
  portrait:{skin:[1,2,3,3,3,2,1],beard:.55,uniform:['#6e6650','#4d4f52']},
  doctrine:{levers:{attackRatio:1.45,push:.75,fire:1.1,spacing:1.25,breakAt:1.45,cover:1.3,recover:.8,supportUse:.5},
   quarter:.75,resolve:-.12,keeps:'most',stance:'ambush'},
  drones:{use:.6,isr:.35,drop:.25,fpv:.4,wing:0,ew:.15,fiber:.05,cd:{shotgun:1,detector:.3,gun:0,poncho:.2,cage:.8,vew:.1},
   /* Whatever can be bought in the towns: commercial quads that tell anybody with the receiver where their pilot is
      standing, an antenna on the roof, and almost nothing to find the other side's with. */
   stock:.6,remote:.2,commercial:.7,df:.2,idrx:false}
 },
 meridian:{
  key:'meridian',name:'Meridian Contract Group',short:'Meridian',adj:'Meridian',men:'contractors',color:'#45685f',
  line:'The corridor company. Veteran teams, suppressed rifles, full protection and a radio on every contractor. The contract buys a result; it does not buy the company.',
  about:'Meridian began as the armed recovery department of the Vir freight insurers after the flood years. Its first crews brought stranded railway workers out of the basin; its first shareholders were those crews. Now an employee trust owns the controlling share, and governments hire whole detachments to reopen crossings, recover people and hold infrastructure. It recruits experienced soldiers from every bank of the Vir, tests them together and issues one common equipment standard. It sells a bounded operation with an extraction plan, not an unlimited infantry commitment. Its clients admire the casualty figures and resent the clauses that make them possible.',
  expect:['Veteran contractors with individual strengths; their equipment is consistent, their people are not interchangeable.','Every contractor has plates, side plates, a helmet, goggles and a working radio; walls and flat batteries still break the net.','Suppressed carbines and marksman rifles reduce report and flash; machine guns, launchers and passing bullets remain loud.','Heavy fighting order costs acceleration and endurance. No immunity to exposed limbs, heavy rounds or shellfire.','The commander checks received SITREPs: breaks contact at 28% reported losses, defends when ammunition is critical, and suspends blind attacks when reports go stale.','Accepts every surrender. Guards and casualty recovery still take people out of the fight.'],
  culture:'contractors',
  people:{months:30,traits:{discipline:.13,composure:.1,caution:.06,empathy:.03}},
  kit:{weapons:{RIFLE:'m4a1',MG:'m249',MARKSMAN:'m110',AT:'launcher',SCOUT:'m4a1',MEDIC:'m4a1',ENGINEER:'m4a1',BREACHER:'shotgun',GRENADIER:'gl40',SUPPLY:'m4a1',SNIPER:'sniper338'},
   plate:{wear:1,limit:4300,front:.7,belly:.28,side:.42},soft:{wear:1,limit:540,cover:.78},helmet:{wear:1,limit:900,cover:.55},nvg:1,headgear:{helmet:1},
   /* Total fighting-order estimates, kg: the movement model reads these instead of its generic role load.
      As with the generic load, ammunition expenditure does not yet shed kilograms. */
   loads:{RIFLE:28.4,SCOUT:26.8,MEDIC:32.6,MARKSMAN:30.2,SNIPER:31.4,ENGINEER:34.8,AT:36.2,MG:37.6,BREACHER:29.8,GRENADIER:31.2,SUPPLY:35},
   suppressed:['RIFLE','SCOUT','MEDIC','ENGINEER','MARKSMAN','SUPPLY','SNIPER'],radio:true,tourniquets:3,medicTreatments:10,
   /* (Through the glass 7.345) binoculars, by crew station (attach.ts issueBinos): contractors who buy what they want: a good hunting pair or an M22 for every commander, most gunners */
   glass:{Commander:[['hunt10',.6],['m22',.4]],Gunner:[['hunt10',.5],['m22',.2]]},
   /* On the rail 7.37.19 (attach.ts issueFit): what is on its rifles, by role, and how far a man may carry his own
    choice instead (latitude): contractors who buy what they want: a ring or a prism, a magnifier, a light and a laser on every rifle. */
   fit:{latitude:.6,
    roles:{'*':{optic:[['exps3',.35],['compm4',.2],['specter',.25],['m150',.2]],magnifier:.75,light:[['light',1]],laser:1,grip:.8},
     MG:{optic:[['exps3',.5],['ta31',.5]],light:[['light',.8]],laser:1},MARKSMAN:{optic:[['mk4lrt',.7],['pmii525',.3]],laser:.9,bipod:1},
     SNIPER:{optic:[['pmii525',1]],laser:.9,bipod:1},BREACHER:{light:[['light',1]]},AT:{}},
    pool:{exps3:1,compm4:1,specter:.8,m150:.8,ta31:.8,g33:.9,mk4lrt:.7,pmii525:.6,light:1,laser:1,grip:1}}},
  dress:{jacket:'#72796a',trousers:'#626b5d',vest:'#404d48',pouch:'#59615a',pack:'#565e54',helmet:'#535f54',rim:'#899080',glove:'#343c37',pad:'#3e4941',boot:'#393c32',dark:'#252d2a',gloves:1,pads:.95},
  portrait:{skin:[3,4,4,3,2,2,1],beard:.3,uniform:['#72796a','#626b5d']},
  doctrine:{levers:{attackRatio:1.12,push:.95,fire:.9,spacing:1.15,breakAt:1.18,cover:1.2,recover:1.4,supportUse:.85},quarter:1,resolve:.06,keeps:'all',stance:'contract'},
  drones:{use:.85,isr:.65,drop:.1,fpv:.2,wing:.05,ew:.65,fiber:.2,cd:{shotgun:1,detector:1,gun:.5,poncho:.9,cage:.6,vew:.6},stock:.85,remote:1,commercial:0,df:.85,idrx:true},
  dossier:'showcase/meridian/index.html',
  equipment:[
   ['Bastion C4 carrier','Front, back and side plates over a soft vest. 4,300 J plate preset, with uncovered areas and behind-armour injury.'],
   ['Sallet H9 helmet','900 J preset, 55% head coverage. The face remains exposed; no rifle-proof helmet claim.'],
   ['Reed fighting uniform','Sage, peat, bark and chalk in broken patches; reinforced knees, fitted gloves, low-contrast sleeve identification.'],
   ['Night and signature','Goggles for all; rifle-role suppressors use the existing report and flash model. Supersonic cracks remain.'],
   ['Common net','A radio per contractor, with normal range, wall loss, message delay and battery drain. No shared omniscient sight.'],
   ['Medical issue','Three consumable tourniquets per contractor; medics carry ten treatment units. Recovery takes time and hands.'],
   ['Fighting order','Role loads of 26.8–37.6 kg, including protection, weapon, ammunition, water and electronics. These are game estimates.']
  ]
 },
 baseline:{
  key:'baseline',name:'The Establishment',short:'Establishment',adj:'Establishment',men:'soldiers',color:'#7d8783',
  line:'Nobody\'s army: the exercise enemy, built exactly to the median of every table. The control group.',
  about:'Every depot on the Vir trains against the same enemy: an army built to the median of every war-establishment table — the median rifle and machine gun, median plates and helmets, half the men with goggles, men of median training and temper — commanded with none of the commander\'s levers bent either way. It has no country, and a flag only because exercises need one. On both sides it is the fair fight, and it is the control group for brains and NEAT: what the game\'s AI does on its own.',
  expect:['Exactly what the game\'s commanders do, and nothing else.','A fair fight when it is on both sides.'],
  culture:'all',
  people:{months:0,traits:{discipline:0,composure:0,caution:0,empathy:0}},
  kit:{weapons:{RIFLE:'m4a1',MG:'m249',MARKSMAN:'m110',AT:'launcher',SCOUT:'m4a1',MEDIC:'m4a1',ENGINEER:'m4a1',BREACHER:'shotgun',GRENADIER:'gl40',SUPPLY:'m4a1',SNIPER:'sniper338'},
   plate:{wear:1,limit:3000,front:.6,belly:.25,side:.2},soft:{wear:1,limit:480,cover:.7},helmet:{wear:1,limit:700,cover:.55},nvg:.5,tube:'old',
   headgear:{helmet:1},
   /* (Through the glass 7.345) binoculars, by crew station (attach.ts issueBinos): the median of the tables: an M22 for every commander and half the gunners */
   glass:{Commander:[['m22',1]],Gunner:[['m22',.5]]},
   /* On the rail 7.37.19 (attach.ts issueFit): what is on its rifles, by role, and how far a man may carry his own
    choice instead (latitude): the median of every table and no man's own choice, so it stays the control group. */
   fit:{latitude:0,
    roles:{'*':{optic:[['compm4',1]],light:[['light',.5]],laser:.5,grip:.5},MG:{optic:[['iron',1]],laser:.5},MARKSMAN:{optic:[['mk4lrt',1]],bipod:1},
     SNIPER:{optic:[['pmii525',1]],bipod:1},AT:{}},pool:{}}},
  dress:{jacket:'#66706a',trousers:'#5d6660',vest:'#5a605a',pouch:'#535a54',pack:'#575d57',helmet:'#5c625c',rim:'#7a807a',glove:'#3d3f3d',pad:'#3f423f',boot:'#3a3836',dark:'#252827',gloves:.5,pads:.5},
  portrait:{skin:[1,1,1,1,1,1,1],beard:.2,uniform:['#66706a','#555d58']},
  doctrine:{levers:{attackRatio:1,push:1,fire:1,spacing:1,breakAt:1,cover:1,recover:1,supportUse:1},
   quarter:.95,resolve:0,keeps:'all',stance:null},
  drones:{use:1,isr:.4,drop:.2,fpv:.3,wing:.1,ew:.4,fiber:.15,cd:{shotgun:.7,detector:.5,gun:.2,poncho:.5,cage:.5,vew:.4},
   stock:.8,remote:.5,commercial:.3,df:.6,idrx:true}
 }
};
const ORDER=['coalition','federation','legion','militia','meridian','baseline'];
const DEFAULT=['coalition','federation'];
S.factions=FACTIONS;
S.factionOrder=ORDER;
S.factionPools=POOLS;

/* Who a battle's two sides are, from its settings: `factions:[blue,red]` or `{0:..,1:..}`, or `factionBlue` and
   `factionRed`. Anything missing or unknown is the side it always was. */
function keysFrom(st     ){
 const out=DEFAULT.slice();
 if(!st)return out;
 const f=st.factions;
 if(Array.isArray(f)){if(FACTIONS[f[0]])out[0]=f[0];if(FACTIONS[f[1]])out[1]=f[1];}
 else if(f&&typeof f==='object'){if(FACTIONS[f[0]])out[0]=f[0];if(FACTIONS[f[1]])out[1]=f[1];}
 if(FACTIONS[st.factionBlue])out[0]=st.factionBlue;
 if(FACTIONS[st.factionRed])out[1]=st.factionRed;
 return out;
}
S.factionKeysFrom=keysFrom;

P.factionKey=function(team     ){
 if(!this.factionKeys)this.factionKeys=keysFrom(S.settings);
 return this.factionKeys[team?1:0];
};
P.factionOf=function(team     ){return FACTIONS[this.factionKey(team)]||FACTIONS[DEFAULT[team?1:0]];};
/* (6.3.1) The army a man's kit is from: his side's, unless he was made for another (the field sandbox's soldier on a
   police night carries an army's kit, not the department's: sandbox.js `kitArmy`). Nobody else has one. */
P.kitFactionOf=function(u     ){return u&&u.kitArmy&&FACTIONS[u.kitArmy]?FACTIONS[u.kitArmy]:this.factionOf(u.team);};
P.factionName=function(team     ){return this.factionOf(team).name;};

/* ---- a man's kit: his own share of what his army issues --------------------------------------------------- */
function hash(s     ){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function rngOf(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function pick(table     ,r     ){
 let total=0;for(const k in table)total+=table[k];
 let x=r()*total;for(const k in table){x-=table[k];if(x<=0)return k;}
 return Object.keys(table)[0];
}
/* (Hats on 7.381) of each army's snipers, the share in a bush hat rather than a helmet (EST): the drilled armies' snipers
   wear their helmets on the move and their bush hats in a hide, about half and half; the Whistle's own what they like;
   the contractors are bound by their contracts to wear their helmets, and most do */
const SNIPER_HAT     ={coalition:.5,federation:.5,legion:.5,militia:.8,meridian:.3,baseline:.5};
P.issueKit=function(u     ){
 if(!u||u.vehicle||u.zombie||u.kitIssued)return;
 const F=this.kitFactionOf(u),r=rngOf(hash((this.operationSeed||this.seed||1)+':kit:'+u.id));
 /* Kit by role (Living 1, police.js): an army that issues by role says so in `kit.byRole`, and a man made for a
    role carries `kitRole`; what the role names replaces the army's general issue. No army before the police has one. */
 const B=S.policeModel&&S.policeModel.on&&u.kitRole&&F.kit.byRole?F.kit.byRole[u.kitRole]:null;
 const K=B?{...F.kit,...B}:F.kit;
 u.kitIssued=true;
 u.faction=F.key;
 const armour     ={};
 if(K.plate&&r()<K.plate.wear)armour.plate={limit:K.plate.limit,front:K.plate.front,belly:K.plate.belly,side:K.plate.side};
 if(K.soft&&r()<K.soft.wear)armour.soft={limit:K.soft.limit,cover:K.soft.cover};
 const helmet=K.helmet&&r()<K.helmet.wear;
 if(helmet)armour.helmet={limit:K.helmet.limit,cover:K.helmet.cover};
 /* (Carriers 7.179) what he wears them in (body-armour.ts S.carrierKindFor): an army that arms most of its men with plates
    puts every man in a plate carrier, his plates in it or not; a soft vest for soft armour alone otherwise. The plates'
    size is his own, from his body when it is asked (S.carrierOf). The rolls above are as they were. */
 const ck=S.carrierModel&&S.carrierModel.on&&S.carrierKindFor?S.carrierKindFor(armour,K):null;
 if(ck)armour.carrier=ck;
 u.armour=armour.plate||armour.soft||armour.helmet||armour.carrier?armour:null;
 /* What is on his head, as it is drawn: a helmet if he was issued one, and otherwise what men wear. */
 if(helmet)u.headgear='helmet';
 else{const t={...K.headgear};delete t.helmet;u.headgear=Object.keys(t).length?pick(t,r):'bare';}
 /* (Hats on 7.381) a sniper's bush hat: of each army's snipers, the share who wear one in place of a helmet (kit.sniperHat,
    or SNIPER_HAT; EST, decided 2026-12-15), each by his own draw so no other man's kit moves. It had been drawn on every
    sniper while the battle gave him a helmet under it: one hat now, the battle's. No bush hats in 1944. */
 {const D=this.landingDoctrine?this.landingDoctrine():null,cq=u.person?.cqb,era=cq&&cq.era&&cq.era!=='modern'?cq.era:D&&D.era;
  const sh=u.weapon==='SNIPER'&&!u.pw&&era!=='1944'?(K.sniperHat??SNIPER_HAT[F.key]??0):0;
  if(sh>0&&rngOf(hash((this.operationSeed||this.seed||1)+':sniperhat:'+u.id))()<sh){
   if(armour.helmet){delete armour.helmet;u.armour=armour.plate||armour.soft||armour.carrier?armour:null;}
   u.headgear='boonie';}}
 /* Goggles. The detachments and the patrols that were already given them keep them. */
 if(r()<K.nvg)u.nightSight=true;
 if(K.tube)u.tubeKind=K.tube;                       // (By their own light 7.422) an older tube: coarser, and lost under cloud (eyesight.ts TUBE)
 u.kitRoll=r();
 /* Optional issue fields work for any faction, and spend the ordinary equipment systems. */
 if(K.radio){u.radio=true;u.radioBattery??=1;}
 if(K.loads&&Number.isFinite(K.loads[u.weapon]))u.issuedLoadKg=K.loads[u.weapon];
 if(K.suppressed?.includes(u.weapon)&&this.fitSuppressor)this.fitSuppressor(u);
 if(K.tourniquets!=null&&this.kitInit)this.kitInit(u).tq=K.tourniquets;
 if(K.medicTreatments!=null&&u.weapon==='MEDIC')u.medical=Math.max(u.medical||0,K.medicTreatments);
};
/* The man's weapon: his army's for his role, or one of its mixture by his own id. */
const baseOptions=P.weaponOptions;
/* What a man was given is kept with him (Engine 6.0). ensureWeapon asks for the options on every weaponSpec,
   every look round and every standoff, some 270 times a step at sk360, and each time his share of the mixture
   was drawn again (a string built and hashed character by character) and his list built again round it. The
   draw is kept with the battle, the mixture, the seed and the id it was drawn from, and drawn again if any of
   them is not the one it was drawn from (the seed falls back to the battle's dice, which move); the list is kept
   with the list and weapon it was made from. The same draw and the same list; nothing that asks changes it. */
const GIVEN=new WeakMap();
P.weaponOptions=function(u     ){
 const list=baseOptions.call(this,u);
 if(!u||u.vehicle||u.mountShooter||u.zombie||u.team==null)return list;
 const K=this.kitFactionOf(u).kit,W=S.weaponProfiles;
 let want=K.weapons&&K.weapons[u.weapon];
 const mix=K.mix&&K.mix[u.weapon];
 let g=GIVEN.get(u);
 if(!g)GIVEN.set(u,g={sim:null,mix:null,seed:undefined,id:undefined,hit:false,drawn:undefined,list:null,want:undefined,out:null});
 if(mix){
  const seed=this.operationSeed||this.seed||1;
  if(g.sim!==this||g.mix!==mix||g.seed!==seed||g.id!==u.id){
   const r=rngOf(hash(seed+':arm:'+u.id));let x=r();
   g.sim=this;g.mix=mix;g.seed=seed;g.id=u.id;g.hit=false;g.drawn=undefined;
   for(const [id,share] of mix){x-=share;if(x<=0){g.hit=true;g.drawn=id;break;}}
  }
  if(g.hit)want=g.drawn;
 }
 if(!want||!W[want])return list;
 if(g.list!==list||g.want!==want){g.list=list;g.want=want;g.out=[want].concat(list.filter((x     )=>x!==want));}
 return g.out;
};

/* ---- the men ---------------------------------------------------------------------------------------------- */
/* A man made for this battle is a man of his army: its names, how long its men have served and what kind of men
   they are. A man who comes with a person already (a campaign's roster, the depot's, the cage) is who he is. */
const baseEnsure=P.ensurePerson,baseMake=P.makePerson;
/* (Speed 7.3, S.speedUpkeep) A man who has his person already is handed it, which is all people.js's ensurePerson does
   for him (it is the one under this, marked there): some four thousand times a step in a battalion's fight. */
const SU=S.speedUpkeep||(S.speedUpkeep={on:true}),plainEnsure=!!(baseEnsure&&baseEnsure.handsPersonBack);
P.ensurePerson=function(u     ){
 if(plainEnsure&&SU.on&&u&&u.person&&!u.vehicle&&u.id!==undefined)return u.person;
 /* (In the hull 7.286) A vehicle's crew are men of its army as its infantry are, made for the vehicle (its side, its
    army). Until now a vehicle went past here to be crewed by men made for nobody: the base lists' names, service and
    nature, and no army at all (p.faction unset), so a Federation carrier's commander was Eugene Lawson, his voice
    Russian-born and his name not. Their dice are as they were (nameKey, as every renamed man's). A civilian's machine
    (the ride's, the traffic's) is no army's, and its rider is made as he was: made for its side's army, the ride's
    rider got that army's service and training, his driving with them, and came off where he had not. */
 if(!u||u.person||u.team==null||u.vehicle&&(u.crew||u.civilian))return baseEnsure.call(this,u);
 const was=this._makingFor;this._makingFor=u;
 try{return baseEnsure.call(this,u);}finally{this._makingFor=was;}
};
P.makePerson=function(key     ){
 const p=baseMake.call(this,key);
 const u=this._makingFor;
 if(!p||!u||u.zombie)return p;
 /* (The trial) his own army's people where he has an army of his own (kitArmy), as his kit is (kitFactionOf) */
 const F=this.kitFactionOf?this.kitFactionOf(u):this.factionOf(u.team),pe=F.people,r=rngOf(hash('faction:'+F.key+':'+p.id));
 /* The name, from his own people — and whatever else his people's way of naming a man gives him: a patronymic and
    a district, a coast, a house, a callsign (peoples.js, Colours 4.4). */
 const N=pool(F.culture);
 /* (7.22.1) His name is drawn on a run of its own. A man's service, his skills and his nature are drawn on this run
    after his name, so the number of draws his name took decided what kind of soldier he was: when the lists of names
    grew (the roll, 7.21) a name was refused less often, every man's later draws moved, and every battle became
    another battle. Now the lists as they were are drawn from on this run exactly as before and the result thrown
    away (with their own count of names and callsigns taken, so the same draws are refused), which leaves the run
    where it always stood; and the name he is given comes from a run seeded by who he is. */
 const NMM=S.namesModel;
 if(N&&N.make&&NMM&&NMM.on&&u.vehicle){
  /* (In the hull 7.286) a vehicle's crewman, made for his vehicle's army now: his name from his army's people, and his
     dice where they were, under the base lists' name he was made with when he was made for nobody. No draw from the
     lists as they were: he never had one, and its names taken would move the names every man after him was dealt. */
  const dealt=p.name;
  const got=N.make(rngOf(hash('name:'+F.key+':'+p.id)),{sim:this,u,taken:this._namesTaken??=new Set()});if(got)Object.assign(p,got);
  if(dealt)p.nameKey??=dealt;
 }
 else if(N&&N.make&&NMM&&NMM.on){
  NMM.on=false;
  let was=null;
  try{was=N.make(r,{sim:{operationSeed:this.operationSeed,seed:this.seed,_callsignsTaken:this._callsignsTakenWas??=new Set()},u,taken:this._namesTakenWas??=new Set()});}
  finally{NMM.on=true;}
  const got=N.make(rngOf(hash('name:'+F.key+':'+p.id)),{sim:this,u,taken:this._namesTaken??=new Set()});if(got)Object.assign(p,got);
  /* (and the name his dice were dealt under, 6.3.3's nameKey, is the one the lists as they were gave him: his talent, his
     heart and his body are keyed by it, so they are the ones he had) */
  if(was&&was.name)p.nameKey??=was.name;
 }
 else if(N&&N.make){const got=N.make(r,{sim:this,u,taken:this._namesTaken??=new Set()});if(got)Object.assign(p,got);}
 else if(N&&N.FIRST&&N.LAST&&F.culture!=='western')p.name=N.FIRST[Math.floor(r()*N.FIRST.length)]+' '+N.LAST[Math.floor(r()*N.LAST.length)];
 /* Service and the skill it has given him. A side can have its own length of service (The draw 7.11:
    `settings.sides[team].service`, months [from, to]): each of its men served somewhere in that band, drawn on his own
    dice, in place of what he and his army's habit would have had — a levy called up weeks ago, or the long-service few. */
 const sides=this.sideSettings,band=sides&&sides[u.team?1:0]&&sides[u.team?1:0].service;
 if(pe.months||band){
  const before=p.training;
  p.serviceMonths=band?clamp(Math.round(band[0]+r()*(band[1]-band[0])),1,240):
   clamp(Math.round((p.serviceMonths||0)+pe.months*(.6+r()*.8)),2,180);
  p.experience=p.serviceMonths<9?'Recruit':p.serviceMonths<30?'Regular':p.serviceMonths<60?'Experienced':'Veteran';
  const after=clamp(.3+p.serviceMonths/130,.3,.9),d=after-before;
  if(p.skills)for(const k in p.skills)p.skills[k]=clamp(p.skills[k]+d,.12,.95);
  p.training=this.skillAverage?this.skillAverage(p):after;
  if(p.skillsAtStart)p.skillsAtStart={...p.skills};
 }
 /* Each skill moved on its own (Living 1, police.js): what this army's training does to one skill and not another. */
 if(pe.skillShift&&S.policeModel&&S.policeModel.on&&p.skills){
  for(const k in pe.skillShift)if(p.skills[k]!=null)p.skills[k]=clamp(p.skills[k]+pe.skillShift[k],.12,.95);
  p.training=this.skillAverage?this.skillAverage(p):p.training;
  if(p.skillsAtStart)p.skillsAtStart={...p.skills};
 }
 /* (Over the snow 7.281) his crafts as his army's people have them: how many of them grew up on skis, and what it
    teaches (oversnow.ts S.craftsOfArmy) */
 if(p.skills&&S.craftsOfArmy){S.craftsOfArmy(F,p);if(p.skillsAtStart)p.skillsAtStart={...p.skills};}
 /* Temperament: his army selects for some of it and trains the rest. */
 if(p.traits)for(const k in pe.traits)if(p.traits[k]!=null)p.traits[k]=clamp(p.traits[k]+pe.traits[k],.05,.97);
 p.faction=F.key;
 return p;
};

/* ---- the contract envelope -------------------------------------------------------------------------------- */
/* These clauses read the company commander's RECEIVED readiness, never enemy truth or silent section state.
   At least half the initial company must have fresh reports before losses/ammunition can trigger a clause.
   A lost net halts an attack; it cannot tell the commander that the missing men have died. */
const CONTRACT=S.contractModel={on:true,reportLife:24,grace:35,minCoverage:.5,lossLimit:.28,ammoLimit:.22};
P.contractReadiness=function(team     ){
 if(this.factionKey(team)!=='meridian')return null;
 const co=this.companyNode?.(team),est=this._contractEstablishment?.[team]||{};
 let total=0,covered=0,up=0,ammo=0,reports=0;
 for(const key in est){
  const n=est[key];total+=n;
  const r=co?.readiness?.[key];
  if(!r||!Number.isFinite(r.time)||this.time-r.time>CONTRACT.reportLife||r.time>this.time)continue;
  covered+=n;const men=clamp(Number.isFinite(r.men)?r.men:0,0,n);up+=men;
  ammo+=clamp(Number.isFinite(r.ammo)?r.ammo:1,0,1)*men;reports++;
 }
 const coverage=total?covered/total:0,loss=covered?1-up/covered:0,ammunition=up?ammo/up:0;
 let clause='pending',why='Waiting for the company net';
 if(coverage>=CONTRACT.minCoverage){
  clause=loss>=CONTRACT.lossLimit?'withdraw':ammunition<=CONTRACT.ammoLimit?'resupply':'within';
  why=clause==='withdraw'?Math.round(loss*100)+'% losses in fresh SITREPs: the preservation clause, breaking contact':
   clause==='resupply'?'Ammunition critical in fresh SITREPs: defend and restore supply':'Fresh reports within the contract envelope';
 }else if(this.time>=CONTRACT.grace){clause='check';why='Fewer than half the company reporting: hold until the picture is restored';}
 return{team,total,covered,reports,coverage,loss,ammo:ammunition,clause,why};
};

/* ---- the commander's levers -------------------------------------------------------------------------------- */
/* The same stances on both sides, bent by how each army fights: the odds it wants before it attacks, how hard it
   presses, how long it holds, how far it spreads, how soon a broken section comes out, how much it leans on its
   guns. */
const baseStance=P.stanceOf;
if(baseStance)P.stanceOf=function(team     ){
 const s=baseStance.call(this,team);
 const L=this.factionOf(team).doctrine.levers;
 if(!L||!s)return s;
 const key=s.key+'|'+this.factionKey(team);
 this._stanceCache??={};
 const c=this._stanceCache[key];
 if(c&&c.base===s)return c.out;
 const out={...s};
 for(const k in L)if(typeof out[k]==='number'&&isFinite(out[k]))out[k]=out[k]*L[k];
 this._stanceCache[key]={base:s,out};
 return out;
};
/* What the AI side's commander decides, bent by his army's habits. */
const baseCmd=P.commanderStance;
if(baseCmd)P.commanderStance=function(team     ){
 const want=baseCmd.call(this,team);
 const D=this.factionOf(team).doctrine;
 if(!want||!D.stance)return want;
 /* Losses, not men on the field: a company still in its landing craft is not a company that has lost half itself
    (Factions 4.3 — counted the other way, a side still at sea went defensive before it had touched the sand). */
 const all=this.units.filter((u     )=>u.team===team&&!u.zombie&&!u.vehicle&&!u.isOperator&&!u.unmanned&&!u.droneCrew);
 const lost=all.length?all.filter((u     )=>u.dead||u.incapacitated||u.pw).length/all.length:0;
 const men=all.filter((u     )=>u.alive);
 const mine=this.ownStrength?this.ownStrength(team):1,theirs=this.believedStrength?this.believedStrength(team):0;
 const odds=theirs>0?mine/theirs:null;
 const pressure=men.length?men.reduce((n     ,u     )=>n+u.suppression,0)/men.length:0;
 /* What the side has been told to do: an army's habits in the attack are not its habits in a defence. */
 const mission=this.missionFor?this.missionFor(team):null;
 const attacking=!mission||mission.type==='SEIZE';
 switch(D.stance){
  case 'contract':{
   if(!CONTRACT.on||want.key==='withdraw')return want;
   const r=this.contractReadiness(team);
   if(r?.clause==='withdraw')return{key:'withdraw',why:r.why};
   if(r?.clause==='resupply')return{key:'defensive',why:r.why};
   if(r?.clause==='check'&&attacking&&['aggressive','balanced','concentrate'].includes(want.key))return{key:'hold',why:r.why};
   if(attacking&&['aggressive','concentrate'].includes(want.key)&&(odds===null||odds<1.45))
    return{key:'balanced',why:'The corridor contract: establish the picture and favourable odds before committing'};
   return want;
  }
  case 'assault':
   /* The Legion attacks on odds others would hold on, holds on where others give ground, and goes back in
      order when it is spent rather than breaking. */
   if(want.key==='defensive'&&lost<.75)return{key:'hold',why:Math.round(lost*100)+'% down, and holding: they do not give ground'};
   if(!attacking)return want;
   if(want.key==='dispersed'&&pressure<.75)return{key:'aggressive',why:'under fire, and going in through it rather than out from under it'};
   if((want.key==='balanced'||want.key==='hold'||want.key==='concentrate')&&lost<.45&&(odds===null||odds>.85))
    return{key:'aggressive',why:'the odds are close enough: closing with them'};
   return want;
  case 'ambush':
   /* The militia does not make deliberate attacks if it can avoid them, and does not stay to be destroyed. */
   if(lost>.4&&want.key!=='withdraw')return{key:'withdraw',why:Math.round(lost*100)+'% down: breaking contact while it can'};
   if(want.key==='aggressive'||want.key==='concentrate')return{key:'hold',why:'fighting from where it is rather than walking into them'};
   if(pressure>.4&&want.key!=='withdraw')return{key:'dispersed',why:'under fire: spreading out and slipping away from it'};
   return want;
  case 'mass':
   /* The Federation masses for an attack, and holds what it has under its guns. Massed in a defence it would
      take every section off its position. */
   if(want.key==='aggressive'&&attacking)return{key:'concentrate',why:'attacking: massing on one frontage, behind the guns'};
   if(want.key==='balanced'&&odds!==null&&odds<1.3)return{key:'hold',why:'holding and bringing the guns onto them'};
   return want;
  case 'careful':
   /* The Coalition will not trade men for ground. */
   if(lost>.45&&want.key!=='withdraw'&&want.key!=='defensive')return{key:'defensive',why:Math.round(lost*100)+'% down: giving ground rather than men'};
   if(want.key==='aggressive'&&attacking&&odds!==null&&odds<1.5)return{key:'balanced',why:'not attacking without the odds: fire first'};
   return want;
 }
 return want;
};

/* ---- hands up -------------------------------------------------------------------------------------------- */
/* What a cornered man does depends on whom he would be surrendering to as well as on himself. Added to the resolve
   that prisoners.js and the aftermath already weigh (composure and discipline): his own army's habit, and, facing
   an enemy that does not take prisoners, the knowledge that his hands up will not be taken. */
P.surrenderResolve=function(u     ,captorTeam     ){
 const own=this.factionOf(u.team).doctrine.resolve||0;
 const theirs=captorTeam==null?1:this.factionOf(captorTeam).doctrine.quarter;
 return own+(1-theirs)*.45;
};
/* Whether a surrender is taken. A man who puts his hands up to an army that takes few prisoners is not, unless he
   is somebody they want (an officer or a section commander, for what he knows) or he is down and cannot fight;
   he is a combatant still, and he knows it. Nothing is done to him here: the assault simply does not stop for
   him, and he fights where he stands. */
const baseTake=P.takePrisoner;
if(baseTake)P.takePrisoner=function(u     ,team     ,how     ){
 if(how!=='surrendered'||team==null||!u||u.team===team)return baseTake.apply(this,arguments);
 const D=this.factionOf(team).doctrine;
 if(D.quarter>=.99)return baseTake.apply(this,arguments);
 const wanted=D.keeps==='all'||u.incapacitated||(D.keeps!=='none'&&(u.rank==='SGT'||u.rank==='LT'||u.rank==='CPL'||u.hqRole||this.commandNet?.squads?.[u.squad]?.leader===u.id));
 const roll=this.random();
 if(wanted&&D.keeps==='officers'?roll<.85:roll<D.quarter)return baseTake.apply(this,arguments);
 /* Refused. */
 u.corneredDecision=true;u.lastStand=true;u.noQuarter=true;
 u.intent='No quarter from them: fighting where he stands';
 this.quarterRefused??={0:0,1:0};this.quarterRefused[team?1:0]++;
 if(!this._quarterSaid||this.time-this._quarterSaid>120){
  this._quarterSaid=this.time;
  this.log?.('NO QUARTER',(this.ensurePerson?.(u)?.name||'A soldier')+' tried to give himself up to '+this.factionName(team).replace(/^The /,'the ')+
   '. Their assault does not stop for surrenders: he fights on.');
 }
 return null;
};

/* ---- issue on the field ----------------------------------------------------------------------------------- */
const baseSetup=P.setup;
P.setup=function(){
 this.factionKeys=keysFrom(S.settings);
 /* (The draw 7.11) what each side has of its own, kept with the battle as its armies are: a man is made when he is first
    asked for, and the battle may by then be one of several built under settings that were swapped in for its building
    (battle-link.ts) */
 if(S.settings&&S.settings.sides)this.sideSettings=S.settings.sides;
 this._stanceCache=null;
 baseSetup.call(this);
 for(const u of this.units)this.issueKit(u);
 this._contractEstablishment={0:{},1:{}};
 for(const u of this.units){
  if(u.vehicle||u.zombie||u.isOperator||u.droneCrew||u.editorRemoved||u.team==null||!u.squad||this.factionKey(u.team)!=='meridian')continue;
  const e=this._contractEstablishment[u.team?1:0];e[u.squad]=(e[u.squad]||0)+1;
 }
};
const baseSpawn=P.newInfantry;
if(baseSpawn)P.newInfantry=function(...args       ){
 const u=baseSpawn.apply(this,args);
 if(u&&this.factionKeys)this.issueKit(u);
 return u;
};

/* ---- The War --------------------------------------------------------------------------------------------- */
/* A war is two armies too. Each side is one of the factions — its staff's habits bent the same way its company
   commanders' are — and the sides are called by their armies' names, not by colours. */
const WAR_LEVERS     ={
 coalition:{attackRatio:1.1,fortify:1,reserve:1.2,raidAppetite:.8,recon:1.3,stockDays:1.2},
 federation:{attackRatio:1,fortify:1.4,reserve:1,raidAppetite:.7,recon:.9,stockDays:1.3},
 legion:{attackRatio:.75,fortify:.7,reserve:.8,raidAppetite:1.6,recon:1.4,stockDays:.8},
 militia:{attackRatio:1.4,fortify:.6,reserve:.9,raidAppetite:1.5,recon:.8,stockDays:.7},
 meridian:{attackRatio:1.2,fortify:.9,reserve:1.3,raidAppetite:.85,recon:1.4,stockDays:1.15},
 baseline:{}
};
const W=root.CinderWar;
if(W&&W.newWar){
 const pickWar=(o     )=>{const k=keysFrom(o&&{factions:o.factions,factionBlue:o.factionBlue,factionRed:o.factionRed});return k;};
 W.factionsOf=(war     )=>war&&Array.isArray(war.factions)?war.factions:DEFAULT.slice();
 /* The sides' names, for everything that says "Blue" and "Red". One war is shown at a time. */
 W.useWar=function(war     ){
  if(!W.TEAMS)return;
  const k=W.factionsOf(war);
  for(const t of [0,1]){
   const F=FACTIONS[k[t]]||FACTIONS[DEFAULT[t]];
   W.TEAMS[t].name=k[0]===k[1]?F.short+(t?' East':' West'):F.short;
   W.TEAMS[t].faction=F.key;
  }
 };
 const baseDoctrine=W.defaultDoctrine;
 if(baseDoctrine)W.defaultDoctrine=function(team     ,opts     ){
  const d=baseDoctrine.call(this,team,opts);
  const k=pickWar(opts)[team?1:0],L=WAR_LEVERS[k]||{};
  for(const x in L)if(typeof d[x]==='number')d[x]=d[x]*L[x];
  return d;
 };
 const baseNew=W.newWar;
 W.newWar=function(opts     ){
  opts=opts||{};
  const k=pickWar(opts);
  /* Named before the base makes the war, so its first despatch already calls the sides by their names. */
  W.useWar({factions:k});
  const war=baseNew.call(this,opts);
  war.factions=k;
  if(opts.drones!=null)war.drones=Math.max(0,Math.min(3,Math.round(+opts.drones)||0));
  return war;
 };
 const baseRead=W.deserialize;
 if(baseRead)W.deserialize=function(text     ){const war=baseRead.call(this,text);W.useWar(war);return war;};
 const baseBattle=W.battleSettings;
 if(baseBattle)W.battleSettings=function(war     ,e     ,opts     ){const s=baseBattle.call(this,war,e,opts);s.factions=W.factionsOf(war).slice();s.drones=war.drones??1;return s;};
 const baseVisit=W.visitSettings;
 if(baseVisit)W.visitSettings=function(war     ,u     ,opts     ){const s=baseVisit.call(this,war,u,opts);if(s)s.factions=W.factionsOf(war).slice();return s;};
}

/* For the interface, the war and the campaign. */
S.factionList=()=>ORDER.map(k=>FACTIONS[k]);
S.factionNames=(culture     ,rand     )=>{const N=pool(culture);if(N.make)return N.make(rand,{}).name;return N.FIRST[Math.floor(rand()*N.FIRST.length)]+' '+N.LAST[Math.floor(rand()*N.LAST.length)];};
/* Actual field issue, for every faction. This is an observer's equipment ledger, distinct from the commander's
   received picture. Reading it consumes no random numbers and does not initialize or refill equipment. */
P.factionEquipmentReport=function(team     ){
 const men=this.units.filter((u     )=>u.team===team&&!u.vehicle&&!u.zombie&&!u.civilian&&!u.editorRemoved);
 const n=men.length||1;
 return{men:men.length,radios:men.filter((u     )=>u.radio).length,liveRadios:men.filter((u     )=>u.radio&&(u.radioBattery??1)>=.1&&!u.dead&&!u.incapacitated).length,
  suppressed:men.filter((u     )=>u.suppressor).length,meanLoad:men.reduce((s     ,u     )=>s+(this.locoLoad?this.locoLoad(u):0),0)/n,
  meanTraining:men.reduce((s     ,u     )=>s+(u.person?.training||0),0)/n,
  tourniquets:men.reduce((s     ,u     )=>s+(u.kit?.tq??S.kitModel?.tq??0),0),
  contract:this.contractReadiness(team)};
};
P.factionReport=function(){
 return [0,1].map(team=>{
  const F=this.factionOf(team),men=this.units.filter((u     )=>u.team===team&&!u.zombie&&!u.vehicle);
  const n=men.length||1;
  return{team,key:F.key,name:F.name,men:men.length,
   plates:men.filter((u     )=>u.armour&&u.armour.plate).length/n,helmets:men.filter((u     )=>u.armour&&u.armour.helmet).length/n,
   goggles:men.filter((u     )=>u.nightSight).length/n,
   stopped:men.reduce((a     ,u     )=>a+(u.armourStops||0),0),refused:(this.quarterRefused||{})[team]||0};
 });
};
})(typeof globalThis!=='undefined'?globalThis:this);
