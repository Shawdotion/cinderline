/* GENERATED from src/colours.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Colours 4.4 — the armies of the Vir, as themselves.

   Factions 4.3 made five armies out of two colours, and called them what a design document calls things: the
   Coalition, the Federation, the Legion, the Militia, Baseline. An army is not named by its designers. It is
   named by its history — by a treaty, a river, a valley it lost, a hooter at a pithead — and by its enemies, who
   are less polite. This file is that history, and everything that follows from it: what each army calls itself
   and what it is called, where its men come from, its rule for a man with his hands up, its units, its ranks, the
   names on its radio net, its motto, its flag, the pattern on its uniforms, the tape on its sleeves and the paint
   on its vehicles.

   THE WORLD is one river. The Vir rises under the glaciers of the Four Valleys, falls through the gorge of the Low
   Valley, crosses the coal basin between its slag heaps, runs north past the old fortress towns of the Line, and
   reaches a cold shallow sea through dunes and sea walls. A railway follows it the whole way and a pipeline follows
   the railway. Every fight in the game is somewhere on it.

   What follows from the lore on the field:
     FLAGS        ground held is marked. A man of the side that holds a sector, with nobody shooting at him, goes
                  to it and puts his army's flag up — after taking the other side's down — which takes time on his
                  feet in the open, and a flag goes up over taken ground in every war there is film of. A garrison
                  that has held a place for weeks flies its flag over it from the start.
     CALLSIGNS    each army's net has its own: sea areas for the Compact, Zarechye's words, the valleys' bell names
                  for the Fifth, and the Whistle's men by their own noms de guerre.
     RANKS        each army's, by title: a Compact private is a fencible, a Fifth sergeant a bandierer.
     ARTICLE FOUR the Fifth's men do not stop in the assault to dress a wounded friend; they drag him on, or
                  leave him for the men behind.

   Presentation, record and two small behaviours (the flag errand, Article Four). The armies' levers, kit and
   doctrine are factions.js's and are unchanged. None of these is a real army, nation or people. */
(function(root){
'use strict';
const Sim=root.CinderSim;
if(!Sim)return;
const {Simulation:S,dist,clamp}=Sim,P=S.prototype;

/* ---- the world -------------------------------------------------------------------------------------------- */
const WORLD={
 name:'The Vir',
 line:'Every fight in this game is somewhere on one river.',
 about:'The Vir rises under the glaciers of the Four Valleys, falls through the gorge of the Low Valley, crosses the coal basin between its slag heaps, runs north past the old fortress towns of the Line, and comes out into a cold, shallow sea through dunes and sea walls. A railway follows it the whole way, and a pipeline follows the railway. Whoever holds the Vir holds the only way from the plains to the sea that is not frozen four months of the year.',
 years:[
  ['Four hundred years ago','The companies of the Five Valleys fought other people\'s wars for money, by an ordinance that forbade any man to stop in the assault for prisoners or plunder. The rule outlived the trade.'],
  ['Three hundred years ago','Settlers from the old kingdom on the west bank crossed the Vir and called the plains they found the land beyond the river: Zarechye. The name stayed with the country that grew there, long after the kingdom it was beyond had gone.'],
  ['Two hundred years ago','Zarechye fortified its side of the river — districts of forts, batteries and registered crossings — and its army has been built to hold a line ever since. It is still called the Line Army.'],
  ['Twenty-three years ago','The War of the Passes. Zarechye took the Low Valley — the widest of the Five Valleys, with the railway tunnel at its head — and the Free State of the Five Valleys became the Four. A third of its people came over the passes in one winter. The garrison of the Low Valley fort surrendered on terms, and did not come back.'],
  ['Nineteen years ago','The flood years on the Grey Sea. Six coastal states that were losing their coasts pooled what was left of their armies, and signed the treaty on a disused gas platform over the Mor Bank: the only ground none of them owned.'],
  ['Eighteen years ago','Freight insurers put armed recovery crews on the Vir railway after the flood evacuations. The crews bought their department out as Meridian Contract Group; its employee trust still holds the controlling share.'],
  ['Seven years ago','Zarechye\'s coal trusts shut the last deep pits of the basin. The night the Glubokaya closed, its hooter sounded for an hour, and the towns came out with the explosives from the mine magazines and the rifles from the police stations.'],
  ['Two years ago','Zarechye moved to close the Vir to the sea. The Compact landed under its Corridor Guarantee: half its winter fuel comes up the Vir. The Fifth came down out of the passes for the Low Valley while Zarechye was looking north. The Whistle fights whoever comes into its towns, and has been on more than one side.'],
  ['Now','The war is the one you are fighting. On exercises every depot on the river fights the Establishment, which belongs to none of it.']
 ]
};
S.theVir=WORLD;

/* ---- the armies --------------------------------------------------------------------------------------------- */
/* Rank keys are the battle's own (ai-net.js): PVT, CPL, SGT, LT, CPT. `ins` is how the rank is worn: chevrons,
   pips, shoulder-board stripes or stars, bars, or nothing. */
const ARMIES     ={
 coalition:{
  key:'coalition',name:'The Morland Compact',
  native:{text:'Morland',gloss:'the plain that joined their coasts before the sea came in, eight thousand years ago'},
  official:'Compact Land Forces of the Morland Compact',
  motto:{text:'Wy wiene ien lân',lang:'Frisian',gloss:'We were one land.'},
  self:'Morlanders, in the ranks; "the Compact" to everybody else.',
  called:[
   ['Zarechye','utoplenniki','the drowned — the dead who climb out of rivers at night in the old stories. The Compact comes out of the sea, and it comes at night.'],
   ['The Whistle','the Insurance','its claims office pays for every window it breaks, by the pane.'],
   ['The Fifth','the lantern men','in goggles you see their infrared strobes before you see them.']
  ],
  from:'Six small, rich, cold coastal states round a shallow northern sea, all of them losing ground to it: the Aird and Fenmark on the Isles, Nederwaard and Terpelân on the mainland\'s shore, Klitmark and Brattland across the water, and a little of Duinhoek, Haute-Grève and Kleiland. Too few people to spend, and too much money to need to.',
  history:[
   'In the flood years the six pooled what was left of their armies into one professional force and wrote it a treaty, signed on a disused gas platform over the Mor Bank — the only ground none of them owned. They named the Compact for Morland, the plain that joined their coasts until the sea came in: the sea is doing it again, and they mean to be one country before it finishes.',
   'It came to the Vir under the Corridor Guarantee. Half the Compact\'s winter fuel comes up the river by rail to the coast, and Zarechye closing the corridor would be a winter without heat on six coasts. It is the first war the Compact has fought on someone else\'s ground, and its six parliaments count every man.'
  ],
  fights:[
   'The Compact cannot replace a man, and everything follows from that.',
   'Front, back and side plates on every man, a helmet on every head, goggles on every man: it owns the night.',
   'Nothing is attacked that has not been shelled first. It wants the odds and the guns before it moves, and it waits for them.',
   'A wounded man is out before the next bound, and it breaks off sooner than most when the count rises.'
  ],
  code:{name:'The Sixth Schedule',text:'The annex to the treaty, carried by every fencible on a card in his left breast pocket: every surrender is accepted; every prisoner is fed, listed by name within the hour, and the list sent across through the Commission. Zarechye\'s conscripts know the card exists.'},
  naming:'A man of the Compact is named as his own coast names people: men of the Aird and of Fenmark, of Nederwaard and Terpelân, of Klitmark and Brattland, and a few from Duinhoek, Haute-Grève and Kleiland, in one battalion. Orders are given in English; the swearing is in seven languages. Kleiland\'s men serve together, a section of them in each company, and inside it they speak German.',
  units:{regiments:['the Gat Fencibles','the Fathoms','the Aird Regiment','the Skerry Rifles','the Fenmark Regiment','the Holm Fencibles'],
   note:'Its regiments are named for the sea areas of the Grey Sea\'s shipping forecast, which its coasts share.',
   battalion:(r     ,n     )=>['1st','2nd','3rd'][n%3]+' Battalion, '+r,company:(i     )=>'ABCD'[i%4]+' Company',section:(i     )=>(i+1)+' Section'},
  ranks:{PVT:{title:'Fencible',short:'Fen',gloss:'Every private of the Compact is still a fencible — a man raised to defend his own coast — though none of them has fought on his own coast in twenty years.',ins:{kind:'none'}},
   CPL:{title:'Corporal',short:'Cpl',gloss:'a section\'s second, and its machine gun',ins:{kind:'chevron',n:2}},
   SGT:{title:'Sergeant',short:'Sgt',gloss:'commands a section',ins:{kind:'chevron',n:3}},
   LT:{title:'Lieutenant',short:'Lt',gloss:'commands a platoon',ins:{kind:'pip',n:2}},
   CPT:{title:'Captain',short:'Capt',gloss:'commands a company',ins:{kind:'pip',n:3}}},
  callsigns:{family:['GAT','HOLM'],note:'Sea areas, like its regiments: GAT ONE is a section of the company on the GAT net.'},
  flag:{kind:'compact',field:'#3b5566',sand:'#cdbb8c',white:'#f4f2ea'},
  emblem:'A white ring — the compact — over a wave.',
  camo:{name:'Shingle',kind:'blotch',colours:['#7a7258','#5c6146','#6a5942','#9a9273'],scale:.11,
   note:'A pattern for pebble beaches, dunes and spring fields: sand, olive, earth and stone in soft, overlapping blotches.'},
  tape:null,tapeNote:'No tape: an infrared flag on the right shoulder, and nothing a man without goggles can see.',
  helmet:{note:'A high-cut helmet in a Shingle cover, with a goggles mount on every one.'},
  vehicle:{hull:'#7c7356',turret:'#857b5d',marking:'ring',mark:'#f0ede4',panel:'#e8683a',
   note:'The colour of wet sand; the ring stencilled on the hull; an orange panel on the roof so that its own aircraft know it.'},
  theme:{ink:'#22384a',accent:'#3b5566',soft:'#dde6ec',paper:'#f2f5f6',mark:'#cdbb8c'}
 },
 federation:{
  key:'federation',name:'Zarechye',
  native:{text:'Заречье',latin:'Zarechye',gloss:'the land beyond the river'},
  official:'The Line Army of Zarechye',
  motto:{text:'Огонь решает',latin:'Ogon\' reshayet',lang:'Zarechye',gloss:'Fire decides.'},
  self:'zemlyaki — countrymen: a company is raised from one district, and its men are from the same streets.',
  called:[
   ['The Compact','Liners','from the Line Army, and because they hold one.'],
   ['The Fifth','the Lowlanders','they hold the Low Valley. It is not a compliment.'],
   ['The Whistle','the Trust','Zarechye\'s coal trusts shut the pits; the Whistle has never told the army apart from the men who did that.'],
   ['Everybody','the Choir','their artillery. Everyone who has been under it calls it that.']
  ],
  from:'The plains east of the Vir: grain, coal, rail and conscription, and more people than any two of its neighbours together. It is still called by what it was to somebody else three hundred years ago: the land beyond the river.',
  history:[
   'For two centuries Zarechye\'s army was a line — fortified districts along the east bank of the Vir, each with its guns registered on the crossings in front of it — and the Line Army still thinks like one. It holds. It lets the enemy come onto ground it has already ranged. It breaks him with fire before its infantry has to.',
   'Twenty-three years ago it crossed the passes and took the Low Valley, for the headwaters and the railway tunnel. Seven years ago its coal trusts left the basin. Now it means to have the Vir to the sea, and the Compact is in the way.'
  ],
  fights:[
   'Fire decides; the infantry holds what the fire has taken.',
   'An artillery army first: expect to be shelled, and to find your ground registered before you reach it.',
   'It holds stubbornly, and counter-attacks with weight — it masses rather than manoeuvres.',
   'Rifle-rated plates and helmets on most men, goggles on few: it is weaker at night.'
  ],
  code:{name:'The exchange lists',text:'Prisoners are counted, listed and kept: every man taken is a man of Zarechye coming home in an exchange. The lists are read out on the radio every Sunday evening, theirs and ours.'},
  naming:'A first name, a patronymic from his father\'s and a surname; an officer is called by his first name and patronymic. A company is raised from one district and keeps its name, so the men of a section are zemlyaki — but for the odd man posted in from somewhere else.',
  units:{regiments:['61st Line Brigade "Sukhoy Log"','14th Line Brigade "Kamenny Brod"','33rd Line Brigade "Krutoyar"','8th Line Brigade "Belaya Balka"'],
   note:'Line brigades carry the name of an old battle at a small place, as an honour.',
   battalion:(r     ,n     )=>['1st','2nd','3rd'][n%3]+' Battalion, '+r,company:(i     )=>['1st','2nd','3rd','4th'][i%4]+' Line Company',section:(i     )=>(i+1)+' Squad'},
  ranks:{PVT:{title:'Ryadovoy',short:'Ryad',gloss:'private',ins:{kind:'board',n:0}},
   CPL:{title:'Mladshiy serzhant',short:'Ml.Sjt',gloss:'junior sergeant',ins:{kind:'board',n:2}},
   SGT:{title:'Serzhant',short:'Sjt',gloss:'sergeant',ins:{kind:'board',n:3}},
   LT:{title:'Leytenant',short:'Lt',gloss:'lieutenant',ins:{kind:'stars',n:2}},
   CPT:{title:'Kapitan',short:'Kpt',gloss:'captain',ins:{kind:'stars',n:4}}},
  callsigns:{family:['UTYOS','KEDR'],note:'Words, as the Line Army has always used: UTYOS is a cliff, KEDR a cedar.'},
  flag:{kind:'zarechye',field:'#2f4b33',river:'#f2efe6',star:'#b8322a',rim:'#d4a640'},
  emblem:'A red star beyond a white river.',
  camo:{name:'Pashnya',kind:'pixel',colours:['#5d6450','#3e4634','#6d5c43','#87886b'],scale:.035,
   note:'"Ploughland": green, black-green, earth and dry grass in small square blocks.'},
  tape:{colour:'#eeeae0',arm:'L',leg:'R'},tapeNote:'White tape round the left arm and the right leg.',
  helmet:{note:'A round helmet in a Pashnya cover.'},
  vehicle:{hull:'#495a3d',turret:'#4f6142',marking:'triangle',mark:'#eeeae0',band:'#eeeae0',
   note:'Dark green; a white band round the turret and a white triangle on each side.'},
  theme:{ink:'#1f321f',accent:'#2f4b33',soft:'#e0e9dd',paper:'#f3f5f1',mark:'#b8322a'}
 },
 legion:{
  key:'legion',name:'The Fifth',
  native:{text:'la Quinta',gloss:'the Fifth, in the valley tongue'},
  official:'The Fifth, the army of the Free Four Valleys',
  motto:{text:'Nus turnain',lang:'the valley tongue',gloss:'We are coming back.'},
  self:'quintans — men of the Fifth.',
  called:[
   ['Zarechye','gornyaki','mountain men; and "the Quiet", because you do not hear them before they are among you.'],
   ['The Compact','Quints',''],
   ['The Whistle','the bell-men','their companies are called out by the bells of their villages.']
  ],
  from:'The high valleys at the head of the Vir: tower-houses of stone, summer pastures, and a bell in every village that calls the men out. There were five valleys. The fifth and widest, the Low Valley — its vineyards, its mills and the railway tunnel — has been Zarechye\'s for twenty-three years.',
  history:[
   'In the War of the Passes Zarechye took the Low Valley, and a third of the valleys\' people came over the passes in one winter. The garrison of the Low Valley fort surrendered on terms; none of them came back. Their names are cut into the bell tower at Tarnatsch: the Unreturned.',
   'The next spring the Four Valleys raised the Fifth, an army for the valley they do not have: a cadre of long-service volunteers built round assault battalions, trained hard and trusted to act. A file leader does not wait to be told. Its fifth battalion is the Low Valley\'s own, and has no depot to go home to.'
  ],
  fights:[
   'It comes at you: infiltration, the flank, the close assault — at night when it can.',
   'Aimed fire from battle rifles. It does not waste rounds, and it does not break.',
   'Light plates and no side plates, for the climb. Few guns and fewer vehicles, so it spends men instead.',
   'When an attack has culminated it goes back in order, and comes again.'
  ],
  code:{name:'Article Four',text:'The Ordinance of Tarnatsch, written the spring the Low Valley fell from the ordinance the valleys\' companies fought by four hundred years ago: "No man shall stop in the assault — not for a prisoner, not for plunder, not for a wounded friend — until the ground is taken." So the Fifth rarely takes prisoners: officers and specialists, once the ground is held, to trade for word of the Unreturned. Every officer of the Fifth has argued about Article Four; the argument is part of the officers\' course. Nobody surrenders to the Fifth.'},
  naming:'A saint\'s name in the valley form, and the name of his family\'s tower-house — Ca\'Tschierv, the deer house. A third of the Fifth carries the name of a house in the Low Valley, on the other side of the line; most of the young ones have never seen it.',
  units:{regiments:['the Strem Battalion','the Tschierv Battalion','the Glatscher Battalion','the Chalchera Battalion','the Bassa Battalion'],
   note:'Its battalions are named for the four valleys — and the fifth, the Bassa, for the one that was lost. Companies are called out by their village bells.',
   battalion:(r     )=>r,company:(i     )=>['Tarnatsch','Sur Punt','Ftan Sura','Plaun Grond'][i%4]+' Company',section:(i     )=>'File '+(i+1)},
  ranks:{PVT:{title:'Fant',short:'Fant',gloss:'infantryman',ins:{kind:'none'}},
   CPL:{title:'Chaufila',short:'Chf',gloss:'file leader — he does not wait to be told',ins:{kind:'bar',n:1}},
   SGT:{title:'Bandierer',short:'Bdr',gloss:'banner sergeant: he carries the company\'s banner in the assault',ins:{kind:'bar',n:2}},
   LT:{title:'Tenent',short:'Ten',gloss:'lieutenant',ins:{kind:'vbar',n:1}},
   CPT:{title:'Capitani',short:'Cap',gloss:'captain',ins:{kind:'vbar',n:2}}},
  callsigns:{family:['URSINA','TONA'],note:'Each company is called by its village bell, and every bell in the valleys has a name.'},
  flag:{kind:'fifth',field:'#b8893a',peaks:'#3f4a52',snow:'#efe9da'},
  emblem:'Five peaks; the fifth drawn in outline only.',
  camo:{name:'Grava',kind:'streak',colours:['#5d5a4f','#76746a','#3b3a33','#7a6a48'],scale:.13,
   note:'"Scree": grey stone, shadow and ochre in long broken streaks, for the screes and the rock above the trees.'},
  tape:{colour:'#c49a3c',arm:'L',helmet:true},tapeNote:'An ochre band round the helmet and the left arm: the valley band.',
  helmet:{note:'A low helmet in a Grava cover, ringed with the valley band.'},
  vehicle:{hull:'#5b5f51',turret:'#61655a',marking:'peaks',mark:'#c49a3c',band:'#c49a3c',
   note:'Grey-green, the valley band round the turret, and the five peaks stencilled in ochre.'},
  theme:{ink:'#3a2f1f',accent:'#9a7434',soft:'#f1e8d6',paper:'#f7f3ea',mark:'#3f4a52'}
 },
 militia:{
  key:'militia',name:'The Whistle',
  native:{text:'Гудок',latin:'Gudok',gloss:'the pithead hooter'},
  official:'The Self-Defence Committees of the Vir Basin',
  motto:{text:'Нас позвал гудок',latin:'Nas pozval gudok',lang:'the basin',gloss:'The whistle called us.'},
  self:'gudkovtsy; and each other by callsign — nobody in the Whistle uses his own name on the radio.',
  called:[
   ['Zarechye','shakhtyory','the miners; and "the committees", in reports.'],
   ['The Compact','Whistlers',''],
   ['The Fifth','the Smoke','for the towns they come from, and for how they are gone when you get there.']
  ],
  from:'The coal towns of the middle Vir: pits, slag heaps, company flats, and the people every pit ever drew — Ukrainian and Russian, the old Greek villages of the steppe, Tatars, a few of everyone.',
  history:[
   'Seven years ago, with the front coming close and the seams running thin, Zarechye\'s coal trusts shut the last deep pits. The night the Glubokaya closed its hooter sounded for an hour. The towns came out with the explosives from the mine magazines and the rifles from the police stations, and each town elected a committee.',
   'The Whistle is what the committees are together when the hooter goes. It has fought Zarechye, and the Compact, and once the Fifth; it has taken money from two of them. It does not want the Vir. It wants the towns.'
  ],
  fights:[
   'It does not attack what it can ambush. It fights from the houses it lives in, the pit buildings and the slag heaps.',
   'Whatever rifles the war has left: Kalashnikovs of every age, PKMs and RPDs, rockets.',
   'Little armour, few helmets, almost no goggles: a hit is a casualty, and the night is not theirs.',
   'It leaves when it turns. Nobody in the Whistle dies for a street that is not his.'
  ],
  code:{name:'One for one',text:'Prisoners are taken and traded — one for one, through the priest at Pokrovka — or for diesel and medicine. Everybody in the Whistle knows somebody who has been a prisoner. A man who gives himself up to them is usually alive at the next exchange.'},
  naming:'A name as the coal towns give them — Ukrainian or Russian, Greek from the old steppe villages, Tatar, a few of everyone — and a callsign, chosen or given, which is what everybody calls him: Tabak, Monakh, Bibliotekar.',
  units:{regiments:['the Glubokaya group','Pit Nine','the Kapitalnaya','the Terrikon group','the Novaya Gora'],
   note:'Groups are named for their pit, or for its slag heap.',
   battalion:(r     )=>r,company:(i     )=>['the day shift','the night shift','the repair shift','the Pokrovka committee'][i%4],section:(i     )=>'Link '+(i+1)},
  ranks:{PVT:{title:'Boyets',short:'Boy.',gloss:'fighter',ins:{kind:'none'}},
   CPL:{title:'Zvenevoy',short:'Zven.',gloss:'link leader — a pit word: the man at the head of a link of men',ins:{kind:'none'}},
   SGT:{title:'Smenny',short:'Smen.',gloss:'shift leader',ins:{kind:'none'}},
   LT:{title:'Nachalnik uchastka',short:'Nach.',gloss:'section chief, as at the coal face',ins:{kind:'none'}},
   CPT:{title:'Komandir',short:'Kmdr',gloss:'commander, elected by his committee',ins:{kind:'none'}}},
  callsigns:{family:['TERRIKON','SHAKHTA'],note:'A link by its pit\'s slag heap; and every man by his own callsign.'},
  flag:{kind:'whistle',field:'#1f201d',wheel:'#d9a72b',band:'#eeeae0'},
  emblem:'The winding wheel from the top of a pithead.',
  camo:{name:'Whatever there is',kind:'mixed',colours:['#4e5a3c','#3b3529','#6c7250','#2b2b26'],scale:.15,
   solids:['#34394a','#2c2c2a','#55473a','#55585a','#3a4a6a','#4b4a3a'],
   note:'Old woodland pattern, work jackets, track suits, whatever a man had in the wardrobe the night the hooter went.'},
  tape:{colour:'#d9a72b',stripe:'#1f201d',arm:'R'},tapeNote:'Hazard tape from the pits — yellow and black — round the right arm.',
  helmet:{note:'A helmet if he found one; a cap, a scarf or a knitted hat if not.'},
  vehicle:{hull:'#9b9683',paints:['#9b9683','#b4ab8f','#6f7b6b','#8a8f94'],marking:'wheel',mark:'#d9a72b',
   note:'Whatever colour the vehicle was, with the winding wheel painted on the doors.'},
  theme:{ink:'#262622',accent:'#a8842c',soft:'#eee8db',paper:'#f6f3ec',mark:'#1f201d'}
 },
 meridian:{
  key:'meridian',name:'Meridian Contract Group',
  native:{text:'MERIDIAN',gloss:'a line that lets people agree where they are; the first recovery crews worked from different maps'},
  official:'Meridian Contract Group, Employee Trust Company',
  motto:{text:'Everyone accounted for.',lang:'company working language',gloss:'The living, the missing, the prisoners, and the cost.'},
  self:'the company; contractors on the roll, colleagues off it.',
  called:[['The Compact','the Surveyors','they ask for the map, the manifest and the exit before they ask for the fee.'],['Zarechye','the Tollkeepers','the corridor fees pay their invoices, whichever flag is over the bridge.'],['The Whistle','the Receipt','a signed list comes back even when the people on it do not.'],['The Fifth','the Leavers','their commanders retain the right to break contact. The Fifth finds this unforgivable.']],
  from:'The railway, ports and pumping stations of the Vir corridor. Its contractors come from the six coasts, the plains, the valleys and the basin. No state may buy the controlling share; no client may hire individual teams away from company command.',
  history:[
   'The flood evacuations left freight stranded and railway crews beyond the last safe crossing. The insurers hired soldiers to bring both back. At North Lock a client cancelled the recovery budget with seventeen workers still missing. The crews went back, brought thirteen out, and bought their department from the insurer with the settlement. The four names that did not return are on the first page of every company roll.',
   'Eighteen years later Meridian is a costly, small military employer with a maintenance depot at North Lock and detachments along the railway. The trust owns the votes; working contractors elect two directors. Governments buy a crossing secured for a defined period, a convoy delivered, or named people recovered. The scope, supply route, handover and withdrawal conditions are signed before deployment.',
   'Its ugliest contract was the winter protection of the east-bank pumping stations. The pumps kept the coast heated while the same line supplied Zarechye. Meridian says the civilians on both banks needed it. The Whistle remembers which trains its guards let through. Professional conduct has never made its choice of client innocent.'
  ],
  fights:[
   'A good operation has an exit and a handover. The company prefers a limited objective, reconnaissance and mutually supporting teams to holding a whole front.',
   'Common carbines, a light machine gun and a precision rifle keep the detachment maintainable. Suppressors reduce the rifle report and flash; the machine gun and the recoilless rifle still advertise the position.',
   'Full plates, side plates, goggles and a radio for everyone. This makes the team well equipped and heavy, not bulletproof. The face and limbs are still exposed.',
   'The preservation clause reads reports that actually reached the commander. With half the company covered by fresh SITREPs, 28% reported losses mean withdrawal; critical reported ammunition means a defensive stance. A stale picture suspends attacks.',
   'Its reconnaissance drones and counter-drone teams are good; its allocation is smaller than a state army\'s. It borrows its client\'s heavy fire and cannot manufacture another company at the railhead.'
  ],
  code:{name:'The North Lock Articles',text:'A person in company custody is entered by name, treated and handed over on a recorded receipt. Every surrender is accepted. No client instruction cancels this obligation. The commander may refuse an enlarged objective or terminate a spent operation; the company remains responsible for the people already in its care. These rules protect people, and protect the firm from being used as a deniable prison. Both motives are real.'},
  naming:'A contractor keeps the name, coast, patronymic or house he arrived with. Hiring from the other bank is ordinary; putting a former countryman under guard is less so. English is the common net language. A personnel number belongs on the pay slip, never in place of a name on the casualty roll.',
  units:{regiments:['Corridor Operations','Recovery and Escort Division','Infrastructure Protection Division'],note:'Administrative divisions own maintenance and training budgets. Clients hire complete detachments; teams remain under their own leaders.',battalion:(r     )=>r,company:(i     )=>['North Lock','Long Reach','Causeway','Sounding'][i%4]+' Detachment',section:(i     )=>'Team '+(i+1)},
  ranks:{PVT:{title:'Contractor',short:'Ctr',gloss:'a qualified member, with a vote in the employee trust',ins:{kind:'none'}},CPL:{title:'Senior Contractor',short:'SCtr',gloss:'a team second who can take the net',ins:{kind:'bar',n:1}},SGT:{title:'Team Leader',short:'TL',gloss:'owns the team\'s people and equipment return',ins:{kind:'bar',n:2}},LT:{title:'Section Principal',short:'SP',gloss:'coordinates several teams; an operational appointment, not a shareholder grade',ins:{kind:'pip',n:2}},CPT:{title:'Detachment Principal',short:'DP',gloss:'holds the contract, the company net and the authority to abort',ins:{kind:'pip',n:3}}},
  callsigns:{family:['BEARING','TRANSIT'],note:'BEARING is the detachment net; TRANSIT is the second family when two company detachments exercise against each other.'},
  flag:{kind:'meridian',field:'#263d36',mark:'#e7e8d8',brass:'#b7a57b'},
  emblem:'A pale meridian through two open brackets: a passage held open, not a country claimed.',
  camo:{name:'Reed',kind:'blotch',colours:['#747d69','#4f5f4b','#454a3c','#a3a28a'],scale:.085,note:'Sage reed, peat shadow, wet bark and dry chalk. A working pattern for riverbanks and old industrial margins; no camouflage bonus is attached to the name.'},
  tape:{colour:'#a3b5a1',arm:'R'},tapeNote:'A sage identification band on the right sleeve. The bracket device is pale on the parade flag and subdued on working cloth.',
  helmet:{note:'Sallet H9 in a Reed cover, goggles mount and retention. The face remains open; the helmet is a fragment protection preset.'},
  vehicle:{hull:'#626d5c',turret:'#707a68',marking:'meridian',mark:'#e7e8d8',panel:'#b7a57b',note:'Reed grey-green with the open bracket device and a numbered sand panel. Vehicles come from the scenario allocation; the company receives no free fleet.'},
  theme:{ink:'#253e34',accent:'#45685f',soft:'#e1e7dc',paper:'#f2f2e9',mark:'#b7a57b'}
 },
 baseline:{
  key:'baseline',name:'The Establishment',
  native:{text:'War Establishment',gloss:'the table that says what a unit should have, to the last man and round'},
  official:'The Exercise Enemy',
  motto:{text:'As per establishment',lang:'the exercise orders',gloss:'Exactly what the table says.'},
  self:'the Tables.',
  called:[['Every depot','the enemy','on the exercise orders it is only ever "the enemy".']],
  from:'Nowhere. It is what the umpires field.',
  history:[
   'Every army on the Vir trains against the same enemy: an army built to the median of every war-establishment table — the median rifle and machine gun, median plates and helmets, half its men with goggles, men of median training and temper — commanded by officers with none of their habits bent either way.',
   'It is how a depot learns what its own doctrine is worth, and how this program learns what its commanders do on their own. On both sides it is the fair fight, and it is the control group for brains and NEAT.'
  ],
  fights:['Exactly what the game\'s commanders do, and nothing else.','No doctrine bends its odds, its pressing, its holding or its guns.','A fair fight when it is on both sides.'],
  code:{name:'The exercise rules',text:'Every surrender is accepted: the umpires see to it.'},
  naming:'Its men are whoever was posted to the exercise enemy this year, from any army on the river, and keep their own names.',
  units:{regiments:['1st Exercise Battalion','2nd Exercise Battalion'],note:'Numbered, and nothing else.',
   battalion:(r     )=>r,company:(i     )=>'ABCD'[i%4]+' Company',section:(i     )=>(i+1)+' Section'},
  ranks:{PVT:{title:'Private',short:'Pte',gloss:'',ins:{kind:'none'}},CPL:{title:'Corporal',short:'Cpl',gloss:'',ins:{kind:'chevron',n:2}},
   SGT:{title:'Sergeant',short:'Sgt',gloss:'',ins:{kind:'chevron',n:3}},LT:{title:'Lieutenant',short:'Lt',gloss:'',ins:{kind:'bar',n:1}},
   CPT:{title:'Captain',short:'Capt',gloss:'',ins:{kind:'bar',n:2}}},
  callsigns:{family:['TABLE','LEDGER'],note:'TABLE ONE, TABLE TWO.'},
  flag:{kind:'square',field:'#8a918c',mark:'#f4f4f0'},
  emblem:'A white square: an umpire\'s marker board.',
  camo:{name:'Plain olive',kind:'plain',colours:['#5f6650'],scale:.1,note:'Plain olive, the median of every uniform.'},
  tape:null,tapeNote:'None. On an exercise against itself the enemy side wears red bands.',
  helmet:{note:'A helmet. The median one.'},
  vehicle:{hull:'#686f59',turret:'#6e755e',marking:'square',mark:'#f4f4f0',note:'Olive, with the white square of an exercise vehicle.'},
  theme:{ink:'#323835',accent:'#6f7873',soft:'#e5e8e6',paper:'#f4f5f4',mark:'#f4f4f0'}
 }
};
/* In a fight between two halves of the same army, somebody has to be told apart: the East wears red bands round
   both arms, as an exercise enemy does. */
const MIRROR_TAPE={colour:'#a8352b',arm:'B',note:'Red bands round both arms: the East, in a fight against itself.'};
S.armies=ARMIES;
S.armyOrder=['coalition','federation','legion','militia','meridian','baseline'];
S.mirrorTape=MIRROR_TAPE;

/* ---- who is who, in words ---------------------------------------------------------------------------------- */
P.army=function(team     ){return ARMIES[this.factionKey?this.factionKey(team):(team?'federation':'coalition')]||ARMIES.coalition;};
P.isMirror=function(){return !!this.factionKey&&this.factionKey(0)===this.factionKey(1);};
/* A side, as a report would put it: the army's name, and West or East when both sides are the same army. */
P.sideName=function(team     ,form     ){
 const F=this.factionOf?this.factionOf(team):null;if(!F)return team?'Red':'Blue';
 const base=form==='short'?F.short:F.name;
 return this.isMirror()?base+(team?' (East)':' (West)'):base;
};
P.tapeOf=function(team     ){
 const A=this.army(team);
 if(this.isMirror()&&team)return MIRROR_TAPE;
 return A.tape;
};
/* A man's rank by his army's title. `form` 'short' for the abbreviation. */
P.rankTitle=function(u     ,form     ){
 if(!u||!u.rank)return null;
 const R=this.army(u.team).ranks[u.rank];
 if(!R)return u.rank;
 return form==='short'?R.short:R.title;
};
S.rankTitleFor=function(key     ,rank     ,form     ){const R=(ARMIES[key]||ARMIES.coalition).ranks[rank];return R?(form==='short'?R.short:R.title):rank;};
/* This battle's formation: which battalion of which regiment, from the operation's own seed. */
function hash(s     ){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
P.formationOf=function(team     ){
 const A=this.army(team),U=A.units,h=hash((this.operationSeed||this.seed||1)+':formation:'+team);
 const reg=U.regiments[h%U.regiments.length];
 return{army:A.name,battalion:U.battalion(reg,h>>>8),company:U.company((h>>>16)%4),regiment:reg};
};
/* A section as its army calls it: the enemy's numbered sections by their own designation — a Compact section,
   a Zarechye squad, a file of the Fifth, a link of the Whistle. Our own keep the names the player knows them by. */
P.sectionLabel=function(key     ){
 const q=this.squads&&this.squads.find((s     )=>s.key===key);
 if(!q||!q.team||!/^RED \d+$/.test(key))return key;
 const n=(+key.slice(4))-1;
 return this.army(1).units.section(n);
};
/* The net's callsign families (comms.js): the army's, and its second family for the East in a mirror. */
P.callFamily=function(team     ){
 const fam=this.army(team).callsigns.family;
 return this.isMirror()&&team?fam[1]:fam[0];
};
/* A man of the Whistle is his callsign on the net. */
const baseCallsign=P.callsign;
if(baseCallsign)P.callsign=function(u     ){
 if(u&&!u.vehicle&&!u.station&&this.factionKey&&this.factionKey(u.team)==='militia'){
  const p=u.person||(this.ensurePerson&&this.ensurePerson(u));
  if(p&&p.alias)return p.alias.toUpperCase();
 }
 return baseCallsign.call(this,u);
};

/* ---- flags over taken ground -------------------------------------------------------------------------------- */
const FLAG={
 look:.5,          // seconds between looks
 hold:18,          // seconds a side has held a place, with nobody contesting it, before a man goes to put its flag up
 reach:45,         // metres from which a man is sent
 calm:.22,         // suppression above which nobody stands at a flagpole
 lower:5,          // seconds to get the other side's flag down
 raise:9,          // seconds to get his own up
 pole:6.5          // metres
};
S.flagModel=FLAG;
/* Who never raises a flag: training, the infected, a fight with no ground to hold. */
function noFlags(sim     ){
 return !sim.sectors||!sim.sectors.length||sim.exercise||sim.drill||sim.academyMode||sim.mode==='survival'||sim.mode==='sandbox'||
  (S.settings&&S.settings.flags==='off');
}
P.flagPole=function(p     ){
 if(p.pole)return p.pole;
 const at=this.standable?this.standable({x:p.x,y:p.y}):{x:p.x,y:p.y};
 p.pole={x:at.x,y:at.y};
 return p.pole;
};
P.setupFlags=function(){
 if(noFlags(this))return;
 for(const p of this.sectors){
  p.flag={team:-1,faction:null,state:'none',progress:0,by:null,since:0,raisedBy:null};
  this.flagPole(p);
 }
 /* A garrison that has been somewhere for weeks flies its flag over it: the defence of a beach over its village. */
 if(this.landing)for(const p of this.sectors)if(/^THE VILLAGE/.test(p.name)){
  p.flag={team:1,faction:this.factionKey(1),state:'up',progress:1,by:null,since:0,raisedBy:null};
 }
};
function freeFor(sim     ,u     ){
 return u.alive&&!u.incapacitated&&!u.mounted&&!u.pw&&!u.zombie&&!u.vehicle&&!u.manual&&!u.possessed&&!u.editorRemoved&&
  u.dragging==null&&u.carryingFor==null&&u.treating==null&&u.draggedBy==null&&!u.buildSite&&!u.errand&&
  (u.suppression||0)<FLAG.calm&&!(u.seen&&u.seen.length)&&!(sim.forcedMan&&sim.forcedMan(u))&&u.isOperator!==true;
}
P.stepFlags=function(){
 if(noFlags(this)||this.time<(this._flagLook||0))return;
 this._flagLook=this.time+FLAG.look;
 for(const p of this.sectors){
  const f=p.flag;if(!f)continue;
  const T=p.owner;
  /* Held, and nobody contesting it: how long. */
  if(T<0||p.contested){f.heldBy=null;f.heldSince=null;}
  else if(f.heldBy!==T){f.heldBy=T;f.heldSince=this.time;}
  const pole=this.flagPole(p);
  /* A man at the pole. */
  if(f.by!=null){
   const u=this.unitById(f.by);
   const there=u&&u.alive&&!u.incapacitated&&u.team===T&&dist(u,pole)<1.8&&(u.suppression||0)<.5;
   if(!u||!u.alive||u.incapacitated||u.team!==T||p.contested||(u.suppression||0)>=.5){
    if(u&&u.errand&&u.errand.flag===p.id)u.errand=null;
    f.by=null;if(f.state==='raising'||f.state==='lowering')f.state=f.team<0?'none':'up';
    continue;
   }
   if(!there){
    /* On his way. If he has been on it too long, somebody else will go. */
    if(this.time>(f.byUntil||0)){if(u.errand&&u.errand.flag===p.id)u.errand=null;f.by=null;}
    continue;
   }
   u.errand={until:this.time+FLAG.lower+FLAG.raise+4,at:pole,why:'flag',stay:true,posture:'stand',flag:p.id};
   u.path=[];u.posture='stand';
   if(f.team>=0&&f.team!==T){
    /* Theirs comes down first. */
    f.state='lowering';
    f.progress=Math.max(0,f.progress-FLAG.look/FLAG.lower);
    u.intent='Taking their flag down';
    if(f.progress<=0){f.team=-1;f.faction=null;f.state='none';}
   }else{
    if(f.team!==T){f.team=T;f.faction=this.factionKey(T);f.progress=0;}
    f.state='raising';
    f.progress=Math.min(1,f.progress+FLAG.look/FLAG.raise);
    u.intent='Raising our flag over '+p.name.toLowerCase().replace(/^the /,'the ');
    if(f.progress>=1){
     f.state='up';f.since=this.time;f.by=null;
     const who=this.ensurePerson?this.ensurePerson(u):null;
     f.raisedBy=who?who.name:null;
     if(u.errand&&u.errand.flag===p.id)u.errand=null;
     u.slotMoved=true;
     if(who)(who.deeds??=[]).push({t:Math.round(this.time),what:'Raised the flag of '+this.sideName(T)+' over '+p.name});
     this.log?.('COLOURS','The flag of '+this.sideName(T)+' is up over '+p.name+(who?', raised by '+(this.rankTitle(u)?this.rankTitle(u)+' ':'')+who.name:'')+'.');
    }
   }
   continue;
  }
  /* Nobody at it: does it need doing? Their flag still up over our ground, or none of ours over ground we have
     held long enough. */
  const ours=f.team===T&&f.state==='up';
  if(T<0||p.contested||ours||f.heldSince==null||this.time-f.heldSince<FLAG.hold)continue;
  let best=null,bd=Infinity;
  for(const u of this.units){
   if(u.team!==T||!freeFor(this,u))continue;
   const d=dist(u,pole);if(d>FLAG.reach)continue;
   /* Not the section commander if anybody else will do. */
   const lead=this.commandNet&&this.commandNet.squads&&this.commandNet.squads[u.squad]&&this.commandNet.squads[u.squad].leader===u.id;
   const score=d+(lead?25:0)+(u.weapon==='MG'?10:0);
   if(score<bd){bd=score;best=u;}
  }
  if(!best)continue;
  const path=this.pathTo?this.pathTo(best,pole):[];
  if(!path.length&&dist(best,pole)>1.8)continue;
  best.path=path;best.goal={...pole};
  best.errand={until:this.time+40,at:pole,why:'flag',flag:p.id};
  best.intent='Going to put our flag up over '+p.name.toLowerCase();
  f.by=best.id;f.byUntil=this.time+40;
 }
};
/* For the interface. */
P.flagsReport=function(){
 return (this.sectors||[]).filter((p     )=>p.flag).map((p     )=>({id:p.id,name:p.name,x:p.pole?p.pole.x:p.x,y:p.pole?p.pole.y:p.y,team:p.flag.team,
  faction:p.flag.faction,state:p.flag.state,progress:p.flag.progress,raisedBy:p.flag.raisedBy}));
};

/* ---- Article Four ------------------------------------------------------------------------------------------- */
/* A man of the Fifth in the assault does not stop to treat a wounded friend: a tourniquet on himself if he must,
   and on. The men behind, or the ground once it is taken, are for the wounded. */
const baseCare=P.casualtyCare;
if(baseCare)P.casualtyCare=function(u     ){
 if(!u||!u.alive||u.incapacitated||!this.factionKey||this.factionKey(u.team)!=='legion')return baseCare.call(this,u);
 const sec=this.sectionAI&&this.sectionAI[u.squad];
 const assault=!!(sec&&sec.phase==='assault'&&sec.assault);
 if(!assault)return baseCare.call(this,u);
 const r=baseCare.call(this,u);
 if(u.treating!=null&&u.treating!==u.id){
  u.treating=null;u.treatTier=null;u.treatWound=null;u.treatUntil=0;
  this.articleFour=(this.articleFour||0)+1;
  return false;
 }
 if(u.errand&&u.errand.care!=null){u.errand=null;u.slotMoved=true;this.articleFour=(this.articleFour||0)+1;return false;}
 return r;
};

/* ---- wiring --------------------------------------------------------------------------------------------------- */
const baseSetup=P.setup,baseStep=P.step;
P.setup=function(){
 this._namesTaken=new Set();this._callsignsTaken=new Set();
 baseSetup.call(this);
 this.setupFlags();
};
P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!this.result)this.stepFlags();
};
})(typeof globalThis!=='undefined'?globalThis:this);
