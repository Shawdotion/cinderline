/* GENERATED from src/town-kinds.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* town-kinds.js — Stage 2 "Neighbourhood" (G1a): the kind registry and room programmes (living-generator.md §7.2, §7.5,
   §8, §11.2, §11.3; STAGE2-PLAN.md §5.4). Owner: G.

   WHAT. One table, S.buildingKinds[kind], says what a building of that kind or house type is: what it is used for, how big
   it is and how many storeys it has, what its walls and roof are made of, the rooms it needs on each floor (its
   programme), what its doors and windows really are (openings as data), who works there and when (staff by shift,
   opening hours, keyholders, the alarm), and what it holds (the seed of the contents ledger). The grower (town-grow.js)
   reads it for every building it puts on a lot or a site; the ledger (town-live.js) and, from Stage 4, doors.js read the
   rest. It is the seam base Stage II asked for ("so building kinds can be added from other files", precinct.md §9.2):
   S.registerBuildingKind(name, def) adds or extends one from any file loaded after this one.

   ROOMS ON DEMAND. Rooms are not stored for the whole town (a plan of 25,000 would carry about 80,000 of them):
   S.townRooms(plan, buildingId) plans one building's floors when somebody needs them (the window being raised, a person
   of Tier 1 sitting in a room off the map, a search of the ledger), the same every time, from the building's own stream
   (a hash of the plan's seed and the building's id, so the order buildings are asked in never matters; generator §2.1).
   The division is district-gen.js's own planBuilding (rooms, doors, windows), as today's district raises; the programme
   is then laid on it by area and by which room has the front or the back door, retried in a fixed order, the approach of
   Merrell, Schkufza & Koltun 2010 (a programme, then a layout) kept simple. Upper floors are the same division less the
   exterior doors (generator §9.1); a basement is one floor of the programme's basement rooms under the whole footprint.
   About 30-60 µs a building (MEASURED in UPDATE-LIVING-2-G.md).

   OPENINGS AS DATA. Every door and window of a planned building carries {leaf, swing, mat, lock, glass, bars, shutter}
   (generator §8.3). Until Stage 4's doors.js they are inert: the gaps behave as today. Figures are EST unless cited.

   NOTHING HERE TOUCHES A BATTLE. The registry is data; S.townRooms reads a plan. Both are worker-safe (no simulation,
   no DOM). The switch for the grown town is S.townGrowModel (town-grow.js). */
(function(){
'use strict';
const {Simulation:S}=CinderSim;
const K=S.buildingKinds||(S.buildingKinds={});
const H=3600;

/* ---- the registry ------------------------------------------------------------------------------------------------- */
/* def: {use: 'home'|'mixed'|'work'|'civic'|'util'|'out', base (planBuilding's kind: house, apartment, office, school,
   church, warehouse, factory, station, courtyard, or null for a structure with no rooms), storeys, area (m² of floor in all,
   houses) or fp ([w, d] in m, the rest), beds ([lo, hi] bedrooms, houses), units (dwellings), basement (p), materials
   ([[name, p]...]), roof, programme {ground, upper, basement} (labels: 'x>' has the front door, 'x<' the back door,
   'x!' holds the stair, 'x*' repeats, 'x?' when there is room), staff [day, evening, night] (on duty in that shift), hours
   [open, close] (seconds of the day; close past 24 h runs into the next day), keys (keyholders), alarm (p armed after
   hours), contents(ctx) -> stock}. */
S.registerBuildingKind=function(name     ,def     ){K[name]=Object.assign(K[name]||{},def,{name});return K[name];};
const def=S.registerBuildingKind;

/* Houses (living-generator.md §7.2, §8.1). Floor areas are the whole house; the era averages they give are the design's
   §4.2 figures: 1870s about 118 m², 1946-69 about 110 (1950 983 sq ft, NAHB via HSH), 1970-99 about 165 (1970 about
   1,500 sq ft), 2000-20 about 205 (2024 2,210 sq ft, Census SOC). Shares, beds and basements EST (Midwest: basements
   common, Census SOC foundation tables as recalled). */
const FRAME_OLD=[['frame',.9],['brick',.1]],FRAME_20S=[['frame',.75],['brick',.15],['veneer',.1]],
 FRAME_50S=[['frame',.6],['veneer',.35],['brick',.05]],FRAME_70S=[['frame',.7],['veneer',.3]],FRAME_00S=[['frame',.8],['veneer',.2]];
def('foursquare',{use:'home',base:'house',storeys:2,area:125,beds:[3,4],basement:.85,materials:FRAME_OLD,roof:'hip',
 programme:{ground:['hall>!','parlour','dining','kitchen<','pantry?'],upper:['bedroom*','bath'],basement:['furnace','storage','laundry']}});
def('queenanne',{use:'home',base:'house',storeys:2,area:135,beds:[3,4],basement:.85,materials:FRAME_OLD,roof:'gable',
 programme:{ground:['hall>!','parlour','sitting room','dining','kitchen<','pantry?'],upper:['bedroom*','bath'],basement:['furnace','storage','laundry']}});
def('cottage',{use:'home',base:'house',storeys:1,half:.3,area:70,beds:[2,2],basement:.6,materials:FRAME_OLD,roof:'gable',
 programme:{ground:['front room>','kitchen<','bedroom*','bath'],upper:['bedroom'],basement:['storage']}});
def('bungalow',{use:'home',base:'house',storeys:1,half:.5,area:100,beds:[2,3],basement:.85,materials:FRAME_20S,roof:'gable',
 programme:{ground:['living>','dining','kitchen<','bedroom*','bath'],upper:['bedroom'],basement:['furnace','storage','laundry']}});
def('tudor',{use:'home',base:'house',storeys:2,area:125,beds:[3,3],basement:.85,materials:[['brick',.35],['veneer',.25],['frame',.4]],roof:'gable',
 programme:{ground:['living>','hall!','dining','kitchen<','bath'],upper:['bedroom*','bath'],basement:['furnace','storage','laundry']}});
def('ranch',{use:'home',base:'house',storeys:1,area:105,beds:[2,3],basement:.55,materials:FRAME_50S,roof:'hip',
 programme:{ground:['living>','kitchen<','dining','hall','bedroom*','bath','bath?'],basement:['family room','laundry','storage']}});
def('cape',{use:'home',base:'house',storeys:1,half:1,area:115,beds:[3,4],basement:.55,materials:FRAME_50S,roof:'gable',
 programme:{ground:['living>','kitchen<','dining','bedroom','bath','stair!'],upper:['bedroom*'],basement:['laundry','storage']}});
def('splitlevel',{use:'home',base:'house',storeys:2,area:160,beds:[3,4],basement:.6,materials:FRAME_70S,roof:'gable',split:true,
 programme:{ground:['entry>!','living','kitchen<','dining','family room'],upper:['bedroom*','bath','bath?'],basement:['family room','laundry','storage']}});
def('bilevel',{use:'home',base:'house',storeys:2,area:160,beds:[3,4],basement:0,materials:FRAME_70S,roof:'gable',
 programme:{ground:['entry>!','family room','laundry<','bedroom','bath'],upper:['living','kitchen','dining','bedroom*','bath']}});
def('colonial',{use:'home',base:'house',storeys:2,area:190,beds:[3,4],basement:.6,materials:FRAME_70S,roof:'gable',
 programme:{ground:['foyer>!','living','family room','kitchen<','dining','half bath','mudroom'],upper:['bedroom*','bath','bath'],basement:['family room','storage']}});
def('twostorey',{use:'home',base:'house',storeys:2,area:220,beds:[3,5],basement:.5,materials:FRAME_00S,roof:'gable',
 programme:{ground:['foyer>!','great room','kitchen<','dining','half bath','mudroom','office?'],upper:['bedroom*','bath','bath','laundry'],basement:['family room','storage']}});
def('ranch00',{use:'home',base:'house',storeys:1,area:165,beds:[3,3],basement:.5,materials:FRAME_00S,roof:'hip',
 programme:{ground:['great room>','kitchen<','dining','bedroom*','bath','bath','laundry'],basement:['family room','storage']}});
def('townhouse',{use:'home',base:'house',storeys:2,area:150,beds:[2,3],basement:.3,materials:FRAME_00S,roof:'gable',unitsRow:[4,6],
 programme:{ground:['living>','kitchen<','half bath','stair!'],upper:['bedroom*','bath']}});
def('twoflat',{use:'home',base:'house',storeys:2,area:170,beds:[2,3],units:2,basement:.85,materials:[['brick',.5],['frame',.5]],roof:'flat',
 programme:{ground:['hall>!','living','kitchen<','bedroom*','bath'],upper:['living','kitchen','bedroom*','bath'],basement:['storage','laundry']}});
def('fourplex',{use:'home',base:'apartment',storeys:2,area:300,beds:[1,2],units:4,basement:.7,materials:[['brick',.6],['frame',.4]],roof:'flat',
 programme:{ground:['stair>!','living','kitchen','bedroom*','bath','living','kitchen','bedroom*','bath'],upper:['living','kitchen','bedroom*','bath','living','kitchen','bedroom*','bath'],basement:['storage','laundry']}});
def('duplex',{use:'home',base:'house',storeys:1,area:170,beds:[2,3],units:2,basement:.4,materials:FRAME_50S,roof:'gable',
 programme:{ground:['living>','kitchen<','bedroom*','bath','living>','kitchen<','bedroom*','bath']}});
def('mobile',{use:'home',base:'house',storeys:1,area:75,beds:[2,3],basement:0,materials:[['frame',1]],roof:'flat',fpFixed:[5,18],
 programme:{ground:['living>','kitchen','bedroom*','bath']}});
/* Garden apartments: three-storey walk-ups of twelve flats round their parking, frame or veneer (generator §7.6). */
const FLAT=['living','kitchen','bedroom*','bath'],FLATS=(n     )=>[].concat(...Array.from({length:n},()=>FLAT)       );
def('apartment',{use:'home',base:'apartment',storeys:3,fp:[40,13],beds:[1,2],units:12,basement:0,materials:[['frame',.6],['veneer',.4]],roof:'flat',
 programme:{ground:['stair>!',...FLATS(4)],upper:FLATS(4)}});
/* Main Street rows: load-bearing brick with party walls, a shop below and flats or offices above, a cellar (generator §7.6). */
def('mainstreet',{use:'mixed',base:'house',storeys:2,fp:[7.6,24],beds:[1,2],basement:.6,materials:[['brick',1]],roof:'flat',party:true,display:1,
 programme:{ground:['shop>','back room<','toilet','stair!'],upper:['living','kitchen','bedroom*','bath'],basement:['cellar']},
 staff:[3,2,0],hours:[9*H,18*H],keys:2,alarm:.7,contents:(c     )=>({food:c.r()<.15?400:0,tools:c.r()<.1?40:0})});
/* Outbuildings: a detached garage on the alley or at the back, a shed (generator §7.2, §10.2; EST 20-40 m²). */
def('garage',{use:'out',base:null,storeys:1,fp:[6,6.5],materials:[['frame',.85],['block',.15]],roof:'gable',programme:{ground:['garage']},
 contents:(c     )=>({tools:2+Math.floor(c.r()*6),fuel:c.r()<.5?10+Math.floor(c.r()*30):0})});
def('shed',{use:'out',base:null,storeys:1,fp:[3,4],materials:[['frame',1]],roof:'gable',programme:{ground:['shed']},contents:(c     )=>({tools:1+Math.floor(c.r()*4)})});

/* Civic, commercial and infrastructure kinds (generator §8.2, §11.2, §11.3). Staff are those on duty in each shift (the
   register seats that many people a shift); hours and stocks EST unless cited. The supermarket's stock is three to four
   weeks of its market's sales (inventory turns in the double digits a year, EST derivation); the gun shop's 150-600 guns
   and 50,000-250,000 rounds, EST; the police armoury one long gun to two officers and 1,000-2,000 rounds an officer
   (EST); the fuel station's tanks 10,000-20,000 US gallons a grade (EST); a fire company of four on duty (NFPA 1710, as
   recalled). */
const between=(c     ,a     ,b     )=>a+Math.floor(c.r()*(b-a+1));
def('police',{use:'civic',base:'office',storeys:2,fp:[40,30],materials:[['brick',.6],['block',.4]],roof:'flat',
 programme:{ground:['lobby>','dispatch','squad room','office*','locker room','cells','armoury','evidence','sally port<','generator']},
 staff:[0,0,0],hours:[0,24*H],keys:4,alarm:1,
 contents:(c     )=>{const off=between(c,20,45);return{guns:Math.round(off/2),rounds:off*between(c,1000,2000),calibres:{'9mm':.55,'.223':.35,'12ga':.1},trauma:20,radios:off,fuel:2000,generators:1};}});
def('townhall',{use:'civic',base:'office',storeys:2,fp:[30,24],materials:[['brick',1]],roof:'flat',
 programme:{ground:['lobby>','council chamber','office*','records<']},staff:[25,2,0],hours:[8*H,17*H],keys:3,alarm:.8});
def('fire',{use:'civic',base:'station',storeys:1,fp:[30,24],materials:[['block',.6],['brick',.4]],roof:'flat',
 programme:{ground:['apparatus bay>','watch room','kitchen','dormitory','gear room','generator<']},staff:[4,4,4],hours:[0,24*H],keys:4,alarm:.5,
 contents:(c     )=>({trauma:12,tools:40,fuel:1500,generators:1,radios:8,water:400})});
def('school',{use:'civic',base:'school',storeys:1,fp:[70,45],materials:[['brick',.6],['block',.4]],roof:'flat',
 programme:{ground:['office>','classroom*','gym','cafeteria','kitchen<','nurse','library']},staff:[46,2,0],hours:[7.5*H,15.5*H],keys:3,alarm:.7,
 contents:(c     )=>({food:c.pupils*3,water:c.pupils*2,meds:200,trauma:3})});
def('highschool',{use:'civic',base:'school',storeys:2,fp:[110,70],materials:[['brick',.5],['block',.5]],roof:'flat',
 programme:{ground:['office>','classroom*','gym','auditorium','cafeteria','kitchen<','nurse','library']},staff:[120,4,0],hours:[7.5*H,15.5*H],keys:4,alarm:.7,
 contents:(c     )=>({food:c.pupils*3,water:c.pupils*2,meds:300,trauma:5})});
def('church',{use:'civic',base:'church',storeys:1,fp:[30,16],basement:.6,materials:[['brick',.6],['frame',.4]],roof:'gable',
 programme:{ground:['narthex>','nave','chancel','vestry<'],basement:['fellowship hall','kitchen']},staff:[2,1,0],hours:[9*H,17*H],keys:3,alarm:.3,
 contents:(c     )=>({food:c.r()<.5?between(c,100,400):0,water:200})});
def('supermarket',{use:'work',base:'warehouse',storeys:1,fp:[60,70],materials:[['block',1]],roof:'flat',display:1,
 programme:{ground:['sales floor>','checkouts','produce','deli','stockroom','walk-in cooler','walk-in freezer','receiving<','office','staff room']},
 staff:[25,15,8],hours:[6*H,23*H],keys:3,alarm:.7,
 contents:(c     )=>({food:Math.round(c.market*between(c,21,28)*.85),chilled:Math.round(c.market*between(c,3,5)),water:Math.round(c.market*1.5),meds:Math.round(c.market*.3),
  trauma:20,radios:between(c,10,40),tools:30})});
def('pharmacy',{use:'work',base:'warehouse',storeys:1,fp:[30,45],materials:[['block',1]],roof:'flat',display:1,
 programme:{ground:['front store>','pharmacy counter','dispensary','safe room','stockroom<']},staff:[5,3,0],hours:[8*H,21*H],keys:2,alarm:.95,
 contents:(c     )=>({meds:Math.round(c.market*.6*between(c,14,28)),insulin:Math.round(c.market*.03*between(c,14,28)),controlled:Math.round(c.market*.05*14),trauma:40,food:300,water:Math.round(c.market*.3)})});
def('gunshop',{use:'work',base:'warehouse',storeys:1,fp:[18,30],materials:[['block',1]],roof:'flat',bars:1,shutter:1,
 programme:{ground:['sales floor>','vault','ammunition','office','back room<']},staff:[3,1,0],hours:[9*H,19*H],keys:2,alarm:.95,
 contents:(c     )=>({guns:between(c,150,600),rounds:between(c,50000,250000),calibres:{'9mm':.3,'.40':.06,'.45':.08,'.38':.06,'.223':.2,'.308':.1,'12ga':.12,'.22':.08},tools:10})});
def('fuel',{use:'work',base:'warehouse',storeys:1,fp:[15,25],materials:[['block',1]],roof:'flat',display:1,
 programme:{ground:['shop>','cooler','office','toilets','store<']},staff:[2,2,1],hours:[5*H,24*H],keys:2,alarm:.7,
 contents:(c     )=>({fuel:Math.round(3.785*between(c,10000,20000)*2),food:between(c,300,900),water:between(c,400,1200),meds:100})});
def('hardware',{use:'work',base:'warehouse',storeys:1,fp:[35,40],basement:.4,materials:[['block',.7],['brick',.3]],roof:'flat',display:1,
 programme:{ground:['sales floor>','lumber','tools','generators','stockroom<','propane cage']},staff:[10,4,0],hours:[7*H,20*H],keys:2,alarm:.7,
 contents:(c     )=>({plywood:between(c,50,200),generators:between(c,4,20),tools:between(c,200,800),fuel:between(c,200,800),radios:between(c,20,60)})});
def('bar',{use:'work',base:'warehouse',storeys:1,fp:[12,22],basement:.6,materials:[['brick',.7],['frame',.3]],roof:'flat',
 programme:{ground:['bar room>','back bar','kitchen<','toilets','office'],basement:['cellar']},staff:[1,5,2],hours:[16*H,26*H],keys:2,alarm:.6,
 contents:(c     )=>({food:between(c,40,150),water:between(c,100,300)})});
def('bank',{use:'work',base:'office',storeys:2,fp:[16,24],basement:.5,materials:[['brick',1]],roof:'flat',
 programme:{ground:['lobby>','teller line','vault','office*<']},staff:[8,0,0],hours:[9*H,17*H],keys:3,alarm:.98});
def('hospital',{use:'civic',base:'school',storeys:3,fp:[90,50],materials:[['brick',.4],['concrete',.6]],roof:'flat',
 programme:{ground:['lobby>','triage','waiting room','treatment*','trauma','radiology','pharmacy','ambulance bay<','plant room'],upper:['ward*','nurses station']},
 staff:[0,0,0],hours:[0,24*H],keys:4,alarm:.5,
 contents:(c     )=>({meds:c.beds*400,insulin:c.beds*20,controlled:c.beds*30,trauma:c.beds*2,food:c.beds*30,water:c.beds*60,generators:2,fuel:20000})});
def('carehome',{use:'civic',base:'apartment',storeys:2,fp:[50,30],materials:[['brick',.6],['frame',.4]],roof:'flat',
 programme:{ground:['lobby>','nurses station','dining','kitchen<','room*','sluice'],upper:['room*','nurses station']},staff:[0,0,0],hours:[0,24*H],keys:3,alarm:.5,
 contents:(c     )=>({meds:c.beds*60,food:c.beds*10,water:c.beds*20})});
def('substation',{use:'util',base:'house',storeys:1,fp:[10,8],yard:[50,50],materials:[['block',1]],roof:'flat',programme:{ground:['control house>']},staff:[0,0,0]});
def('cellsite',{use:'util',base:null,storeys:0,fp:[12,12],materials:[['steel',1]],roof:'none',programme:{ground:[]},staff:[0,0,0]});
def('watertower',{use:'util',base:null,storeys:0,fp:[16,16],materials:[['steel',1]],roof:'none',programme:{ground:[]},staff:[0,0,0]});
def('waterworks',{use:'util',base:'factory',storeys:1,fp:[80,60],materials:[['concrete',.6],['brick',.4]],roof:'flat',
 programme:{ground:['control room>','treatment hall','pumps','chlorine room','generator<']},staff:[3,2,1],hours:[0,24*H],keys:3,alarm:.8,
 contents:(c     )=>({fuel:4000,generators:2,tools:60})});
def('busgarage',{use:'work',base:'warehouse',storeys:1,fp:[60,40],materials:[['block',.6],['metal',.4]],roof:'flat',
 programme:{ground:['bays>','office','workshop<']},staff:[6,4,1],hours:[5*H,19*H],keys:3,alarm:.7,contents:(c     )=>({fuel:8000,tools:120,buses:Math.max(2,Math.round(c.pupils/55*.5))})});
def('bus',{use:'work',base:'house',storeys:1,fp:[7.6,24],materials:[['brick',1]],roof:'flat',
 programme:{ground:['waiting room>','ticket office','toilets','baggage<']},staff:[1,2,1],hours:[6*H,24*H],keys:2,alarm:.5,contents:(c     )=>({food:50,water:80})});
def('postoffice',{use:'civic',base:'office',storeys:1,fp:[24,18],materials:[['brick',1]],roof:'flat',programme:{ground:['lobby>','sorting','office<']},staff:[10,0,0],hours:[8*H,17*H],keys:2,alarm:.8});
def('library',{use:'civic',base:'office',storeys:1,fp:[24,18],materials:[['brick',1]],roof:'flat',programme:{ground:['reading room>','stacks','office<']},staff:[5,2,0],hours:[9*H,20*H],keys:2,alarm:.6});
def('motel',{use:'work',base:'office',storeys:2,fp:[50,12],materials:[['block',.7],['frame',.3]],roof:'flat',
 programme:{ground:['office>','room*<'],upper:['room*']},staff:[1,1,1],hours:[0,24*H],keys:2,alarm:.2,contents:(c     )=>({food:30,water:200})});
def('stripmall',{use:'work',base:'office',storeys:1,fp:[70,18],materials:[['block',1]],roof:'flat',display:1,
 programme:{ground:['shop>*','back room<']},staff:[10,6,0],hours:[9*H,21*H],keys:4,alarm:.7,contents:(c     )=>({food:between(c,100,600),meds:c.r()<.3?400:0,tools:between(c,10,80)})});
def('restaurant',{use:'work',base:'warehouse',storeys:1,fp:[18,20],materials:[['block',.7],['brick',.3]],roof:'flat',display:1,
 programme:{ground:['dining room>','kitchen<','toilets','office']},staff:[6,8,2],hours:[6*H,23*H],keys:2,alarm:.6,contents:(c     )=>({food:between(c,200,600),chilled:between(c,100,300),water:200})});
def('office',{use:'work',base:'office',storeys:2,fp:[30,16],materials:[['block',.5],['brick',.5]],roof:'flat',
 programme:{ground:['reception>','office*','toilets','store<']},staff:[20,2,0],hours:[8*H,18*H],keys:3,alarm:.7});
def('warehouse',{use:'work',base:'warehouse',storeys:1,fp:[60,40],materials:[['metal',.6],['block',.4]],roof:'flat',
 programme:{ground:['hall','office*','dock<']},staff:[14,6,3],hours:[6*H,22*H],keys:3,alarm:.7,
 contents:(c     )=>c.r()<.3?{food:between(c,5000,40000),water:between(c,2000,20000)}:{tools:between(c,50,400),plywood:c.r()<.2?between(c,100,800):0,fuel:between(c,0,2000)}});
def('factory',{use:'work',base:'factory',storeys:1,fp:[75,45],materials:[['metal',.5],['brick',.3],['block',.2]],roof:'flat',
 programme:{ground:['hall','office*','dock<']},staff:[60,30,14],hours:[0,24*H],keys:3,alarm:.6,contents:(c     )=>({tools:between(c,200,1000),fuel:between(c,500,5000),generators:c.r()<.4?1:0})});
def('depot',{use:'util',base:'station',storeys:1,fp:[24,10],materials:[['brick',1]],roof:'gable',programme:{ground:['waiting room>','freight room<']},staff:[0,0,0]});

/* The Stage 1 filler's kinds (town-plan.js), so a filled plan's buildings have rooms too (K's Tier 1 works on the filler
   until a grown town is asked for): a house of the filler is a generic house of its storeys, its care home the care
   home, its shop a small shop. */
def('house',{use:'home',base:'house',storeys:1,area:120,beds:[2,4],basement:.5,materials:[['frame',.7],['brick',.3]],roof:'gable',
 programme:{ground:['living>','kitchen<','dining','bedroom*','bath'],upper:['bedroom*','bath'],basement:['storage','laundry']}});
def('care',Object.assign({},K.carehome));
def('shop',{use:'work',base:'house',storeys:1,fp:[14,12],materials:[['brick',.6],['block',.4]],roof:'flat',display:1,
 programme:{ground:['shop>','back room<','toilet','store room']},staff:[3,2,0],hours:[9*H,18*H],keys:2,alarm:.7});

/* ---- openings (generator §8.3) ---------------------------------------------------------------------------------------- */
/* What a door or a window is, by the building's use, its era and where it is. Inert until doors.js (Stage 4). */
S.townOpening=function(b     ,role     ,ctx     ){
 const era=b.era||1950,k=K[b.type]||K[b.kind]||{};
 const home=k.use==='home'||k.use==='out';
 const glassOf=()=>era<1960?'annealed':'double';
 switch(role){
  case 'front':return home?{leaf:era<1950?'solid wood':'steel-skinned',swing:'in',mat:'wood',lock:'deadbolt',glass:null,bars:0,shutter:0}
   :{leaf:'storefront',swing:'out',mat:'aluminium',lock:'deadbolt',glass:k.use==='util'?null:'tempered',bars:k.bars?1:0,shutter:k.shutter||(ctx&&ctx.shutter)?1:0};
  case 'back':return home?(era>=1960&&ctx&&ctx.patio?{leaf:'sliding patio',swing:'slide',mat:'aluminium',lock:'latch',glass:'tempered',bars:0,shutter:0}
   :{leaf:'solid wood',swing:'in',mat:'wood',lock:'deadbolt',glass:null,bars:0,shutter:0})
   :{leaf:'hollow steel',swing:'out',mat:'steel',lock:'panic',glass:null,bars:0,shutter:0};
  case 'garage':return{leaf:'overhead sectional',swing:'up',mat:era<1970?'wood':'steel',lock:'latch',glass:null,bars:0,shutter:0};
  case 'interior':return home?{leaf:'hollow core',swing:'in',mat:'wood',lock:'privacy',glass:null,bars:0,shutter:0}
   :{leaf:'solid core',swing:'in',mat:'wood',lock:'latch',glass:null,bars:0,shutter:0};
  case 'vault':return{leaf:'vault door',swing:'out',mat:'steel',lock:'combination',glass:null,bars:0,shutter:0};
  case 'window':return{leaf:null,swing:null,mat:'wood',lock:'latch',glass:home?glassOf():(ctx&&ctx.ground&&!home?'plate':glassOf()),
   bars:ctx&&ctx.ground&&(k.bars||ctx.bars)?1:0,shutter:ctx&&ctx.ground&&(k.shutter||ctx.shutter)?1:0};
 }
 return null;
};

/* ---- rooms on demand -------------------------------------------------------------------------------------------------- */
function mix(a     ,b     ){let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x7feb352d,0xc2b2ae35);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return h>>>0;}
function lcg(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const parse=(l     )=>{const m     =/^(.*?)([>!<*?]*)$/.exec(l);const f=m[2];return{label:m[1],front:f.includes('>'),back:f.includes('<'),stair:f.includes('!'),rep:f.includes('*'),opt:f.includes('?')};};
const areaOf=(r     )=>(r.x1-r.x0)*(r.y1-r.y0);
/* Lay a floor's programme on its rooms. The rooms with the front and back doors take the labels marked so; the stair goes
   to the smallest room nearest the middle; the rest go largest label first to the largest room, a repeated label taking
   the rooms left over (or `reps` of them: the bedrooms the dwelling has). Rooms beyond the programme stay 'room'. */
function label(rooms     ,prog     ,frontId     ,backId     ,reps     ,cx     ,cy     ){
 const items=prog.map(parse),free=new Set(rooms.map((r     )=>r.id)),byId=new Map(rooms.map((r     )=>[r.id,r]));
 const take=(id     ,l     )=>{const r     =byId.get(id);if(r&&free.has(id)){r.label=l;free.delete(id);return true;}return false;};
 for(const it of items){if(it.front&&frontId!=null&&take(frontId,it.label))it.done=true;else if(it.back&&backId!=null&&take(backId,it.label))it.done=true;}
 for(const it of items){if(it.done||!it.stair)continue;
  let best=null,bs=Infinity;for(const id of free){const r     =byId.get(id),d=Math.abs((r.x0+r.x1)/2-cx)+Math.abs((r.y0+r.y1)/2-cy)+areaOf(r)*.5;if(d<bs){bs=d;best=id;}}
  if(best!=null){take(best,it.label);(byId.get(best)       ).stair=true;it.done=true;}}
 const order=[...free].sort((a     ,b     )=>areaOf(byId.get(b))-areaOf(byId.get(a))||a-b);
 let k=0;
 for(const it of items){if(it.done)continue;
  const need=items.filter((x     )=>!x.done&&x!==it&&!x.opt).length;
  const n=it.rep?(reps<0?Math.max(1,order.length-k-need):Math.max(1,reps|0)):1;
  for(let j=0;j<n&&k<order.length;j++){if(it.opt&&order.length-k<=items.filter((x     )=>!x.done&&!x.opt).length)break;take(order[k++],it.label);}
  it.done=true;}
 for(const id of free)(byId.get(id)       ).label=(byId.get(id)       ).kind==='corridor'?'corridor':(byId.get(id)       ).kind==='hall'?'hall':'room';
}
const CACHE=typeof WeakMap!=='undefined'?new WeakMap():null;
/* (Town lights 7.332) a shop's display window: its stall-riser and head (m over the floor), the pier at each end of the
   front and the jamb beside the door, the widest light and the mullion between two, the least worth glazing (EST) */
const DISPLAY     =S.townDisplayModel||(S.townDisplayModel={on:true,sill:.5,head:2.4,pier:.6,jamb:.3,max:3,mullion:.15,min:1.2});
/* The rooms of one building of a plan, every storey: {rooms:[{id, storey, x0, y0, x1, y1, kind, label, unit}], doors:[{storey,
   axis, c, at, w, rooms, exterior, side, open}], windows:[{storey, axis, c, at, w, room, open}], stair (room id or -1), floors,
   basement}. Null for a structure without rooms (a cell mast, a water tower) or a building the plan lacks. Coordinates are
   the plan's (town metres). Kept per plan in a WeakMap, so asking twice costs nothing and never differs. */
S.townRooms=function(plan     ,buildingId     ){
 if(!plan||!plan.buildings)return null;
 const b=plan.buildings[buildingId];if(!b)return null;
 let C=null;if(CACHE){C=CACHE.get(plan);if(!C)CACHE.set(plan,C=new Map());if(C.has(buildingId))return C.get(buildingId);}
 const out=planRooms(plan,b);
 if(C)C.set(buildingId,out);
 return out;
};
const countOf=(list     ,beds     )=>{let n=0;for(const l of list||[]){const it=parse(l);if(it.opt)continue;n+=it.rep?Math.max(1,beds|0):1;}return n;};
/* Rooms by the programme's count: the floor split along its longer side in proportion to the rooms each part must hold,
   at whole metres, nothing narrower than three; doors along shared walls of two metres or more (a spanning tree, then
   about a quarter more, so there is more than one way round); the front door in the room on the front face nearest its
   middle, the back door in the room furthest from it on another face; windows every three metres or so of outside wall,
   never at a door (planBuilding's own rules, district-gen.js). The same shape planBuilding returns. */
function homeLayout(spec     ,want     )     {
 const {x0,y0,x1,y1,rnd}=spec,front=spec.front||'s';
 const area=(x1-x0)*(y1-y0),n0=Math.max(2,Math.min(want,Math.floor(area/9)));
 const rooms       =[];
 const split=(r     ,n     )=>{
  const w=r.x1-r.x0,h=r.y1-r.y0;
  if(n<=1||w<6&&h<6){rooms.push(r);return;}
  let alongX=w>=h;if(alongX&&w<6)alongX=false;else if(!alongX&&h<6)alongX=true;
  const len=alongX?w:h,n1=Math.floor(n/2),n2=n-n1;
  let s=Math.round(len*n1/n+(rnd()-.5)*1.5);s=Math.max(3,Math.min(len-3,s));
  split(alongX?{x0:r.x0,y0:r.y0,x1:r.x0+s,y1:r.y1}:{x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y0+s},n1);
  split(alongX?{x0:r.x0+s,y0:r.y0,x1:r.x1,y1:r.y1}:{x0:r.x0,y0:r.y0+s,x1:r.x1,y1:r.y1},n2);};
 split({x0,y0,x1,y1},n0);
 rooms.forEach((r,i)=>{r.id=i;r.kind='room';r.roof=true;});
 const sharedWall=(a     ,b     )=>{
  if(a.x1===b.x0||a.x0===b.x1){const x=a.x1===b.x0?a.x1:a.x0,lo=Math.max(a.y0,b.y0),hi=Math.min(a.y1,b.y1);if(hi-lo>=2)return{axis:'v',c:x,lo,hi};}
  if(a.y1===b.y0||a.y0===b.y1){const y=a.y1===b.y0?a.y1:a.y0,lo=Math.max(a.x0,b.x0),hi=Math.min(a.x1,b.x1);if(hi-lo>=2)return{axis:'h',c:y,lo,hi};}
  return null;};
 const pairs     =[];for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++){const s     =sharedWall(rooms[i],rooms[j]);if(s)pairs.push({a:rooms[i],b:rooms[j],s,k:rnd()});}
 pairs.sort((p     ,q     )=>p.k-q.k);
 const par       =rooms.map((_,i)=>i),fd=(i     )        =>par[i]===i?i:(par[i]=fd(par[i]));
 const doors=[];
 for(const p of pairs){const ra=fd(p.a.id),rb=fd(p.b.id);
  if(ra!==rb||rnd()<.25){par[ra]=rb;const at=p.s.lo+.6+Math.floor(rnd()*Math.max(1,p.s.hi-p.s.lo-1.2)*10)/10;
   doors.push({axis:p.s.axis,c:p.s.c,at:Math.min(p.s.hi-.6,at),w:.9,rooms:[p.a.id,p.b.id]});}}
 const faces=[];
 for(const r of rooms){if(r.y0===y0)faces.push({r,axis:'h',c:y0,lo:r.x0,hi:r.x1,side:'n'});if(r.y1===y1)faces.push({r,axis:'h',c:y1,lo:r.x0,hi:r.x1,side:'s'});
  if(r.x0===x0)faces.push({r,axis:'v',c:x0,lo:r.y0,hi:r.y1,side:'w'});if(r.x1===x1)faces.push({r,axis:'v',c:x1,lo:r.y0,hi:r.y1,side:'e'});}
 const mid=front==='n'||front==='s'?(x0+x1)/2:(y0+y1)/2;
 const fronts=faces.filter(f=>f.side===front&&f.hi-f.lo>=1.5).sort((a,b)=>Math.abs((a.lo+a.hi)/2-mid)-Math.abs((b.lo+b.hi)/2-mid));
 const fr=fronts[0];
 if(fr)doors.push({axis:fr.axis,c:fr.c,at:(fr.lo+fr.hi)/2,w:1,rooms:[fr.r.id,-1],exterior:true,side:fr.side});
 const others=faces.filter(f=>f!==fr&&f.side!==front&&f.hi-f.lo>=1.5&&(!fr||f.r!==fr.r));
 const back=others.sort((a,b)=>{const d=(f     )=>Math.abs((f.r.x0+f.r.x1)/2-(fr?(fr.r.x0+fr.r.x1)/2:0))+Math.abs((f.r.y0+f.r.y1)/2-(fr?(fr.r.y0+fr.r.y1)/2:0));return d(b)-d(a);})[0];
 if(back)doors.push({axis:back.axis,c:back.c,at:(back.lo+back.hi)/2,w:.9,rooms:[back.r.id,-1],exterior:true,side:back.side});
 const windows=[];
 for(const f of faces){const span=f.hi-f.lo;if(span<2)continue;
  for(let at=f.lo+1.2;at<=f.hi-1.2;at+=3+Math.floor(rnd()*2)){
   if(doors.some(d=>d.exterior&&d.axis===f.axis&&d.c===f.c&&Math.abs(d.at-at)<1.6))continue;
   if(rnd()<.15)continue;
   windows.push({axis:f.axis,c:f.c,at,w:1.1,room:f.r.id});}}
 return{rooms,solid:[],doors,windows,courtyard:null,outer:{x0,y0,x1,y1,kind:'room',roof:true}};
}
function planRooms(plan     ,b     ){
 const k=K[b.type]||K[b.kind];
 if(!k||!k.base||!S.districtPlanBuilding)return null;
 const x0=Math.round(b.x0!=null?b.x0:b.x-b.w/2),y0=Math.round(b.y0!=null?b.y0:b.y-b.d/2);
 let x1=Math.round(b.x1!=null?b.x1:b.x+b.w/2),y1=Math.round(b.y1!=null?b.y1:b.y+b.d/2);
 if(x1-x0<4||y1-y0<4)return null;
 const rnd=lcg(mix(plan.seed|0,(b.id|0)+0x1000));
 /* An attached garage is its own room at one end, with the overhead door on the front and a door into the house. */
 let gar=null,hx0=x0,hx1=x1,hy0=y0,hy1=y1;
 if(b.garage&&b.garage.attached&&b.garage.w){
  const gw=Math.round(b.garage.w),side=b.garage.side;
  if(side==='e'){gar={x0:x1-gw,y0,x1,y1};hx1=x1-gw;}else if(side==='w'){gar={x0,y0,x1:x0+gw,y1};hx0=x0+gw;}
  else if(side==='s'){gar={x0,y0:y1-gw,x1,y1};hy1=y1-gw;}else{gar={x0,y0,x1,y1:y0+gw};hy0=y0+gw;}
  if(hx1-hx0<6||hy1-hy0<6){gar=null;hx0=x0;hx1=x1;hy0=y0;hy1=y1;}
 }
 const spec={x0:hx0,y0:hy0,x1:hx1,y1:hy1,kind:k.base,rnd,front:b.front||null};
 const prog=k.programme||{};
 /* the bedrooms the dwelling has (a house), or the kind's least */
 const beds=b.dwellings&&b.dwellings.length===1&&plan.dwellings[b.dwellings[0]]?plan.dwellings[b.dwellings[0]].bedrooms:(k.beds?k.beds[0]:2);
 /* A home, or a shop with flats over it, is laid out by its programme (as many rooms as it needs, none under three metres
    between walls); the rest by planBuilding's corridors, halls and naves. */
 const want=Math.max(countOf(prog.ground,beds),countOf(prog.upper,beds));
 const g=(k.use==='home'||k.use==='mixed')&&want>1?homeLayout(spec,want):S.districtPlanBuilding(spec);
 const rooms       =[],doors=[],windows       =[];
 const units=Math.max(1,b.units||(b.dwellings?b.dwellings.length:1));
 const cx=(hx0+hx1)/2,cy=(hy0+hy1)/2;
 const storeys=Math.max(1,b.storeys|0);
 const extFront=g.doors.find((d     )=>d.exterior&&d.side===b.front)||g.doors.find((d     )=>d.exterior);
 const extBack=g.doors.find((d     )=>d.exterior&&d!==extFront);
 let id=0;
 const floor     =(storey     ,labels     ,keepExt     )=>{
  const base=id;const map=new Map();
  for(const r of g.rooms){const q={id:id++,storey,x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,kind:r.kind,label:'room',unit:-1};map.set(r.id,q.id);rooms.push(q);}
  if(labels&&labels.length){
   const fr=keepExt&&extFront?map.get(extFront.rooms[0]):null,bk=keepExt&&extBack?map.get(extBack.rooms[0]):null;
   /* An upper floor has no exterior doors: its "front" room is the one over the ground floor's (the stair lands there). */
   const frU=!keepExt&&extFront?map.get(extFront.rooms[0]):null;
   label(rooms.slice(base),labels,fr!=null?fr:frU,bk,k.use==='home'||storey>0&&b.main?beds:-1,cx,cy);
  }
  for(const d of g.doors){
   if(d.exterior&&!keepExt)continue;
   const role=d.exterior?(d===extFront?'front':'back'):'interior';
   doors.push({storey,axis:d.axis,c:d.c,at:d.at,w:d.w,rooms:[map.get(d.rooms[0]),d.rooms[1]>=0?map.get(d.rooms[1]):-1],exterior:!!d.exterior,side:d.side||null,
    open:S.townOpening(b,role,{patio:rnd()<.5})});
  }
  for(const w of g.windows)windows.push({storey,axis:w.axis,c:w.c,at:w.at,w:w.w,room:map.get(w.room),open:S.townOpening(b,'window',{ground:storey===0,bars:b.bars,shutter:b.shutter})});
  return map;
 };
 const m0=floor(0,prog.ground||[],true);
 /* (Town lights 7.332) A shop's front. A kind that shows its goods (display) has plate glass either side of its street
    door, from a low stall-riser to over the door's head, in place of the house windows its row was given: between a
    pier at each end of the front room's wall and a jamb beside the door, in lights of three metres at most with a
    mullion between (DISPLAY, EST for a main street's row). The raiser builds each as it builds any window, at these
    heights (district-gen.ts), so it is a pane the battle can break and an opening a man can see and fire through. */
 if(k.display&&DISPLAY.on&&extFront){
  const D=DISPLAY,ax=extFront.axis,c=extFront.c,fr=g.rooms.find((r     )=>r.id===extFront.rooms[0]);
  if(fr){
   const lo=ax==='h'?fr.x0:fr.y0,hi=ax==='h'?fr.x1:fr.y1,room=m0.get(fr.id);
   for(let i=windows.length-1;i>=0;i--){const w=windows[i];if(w.storey===0&&w.axis===ax&&w.c===c&&w.at>=lo&&w.at<=hi)windows.splice(i,1);}
   for(const [a,e] of [[lo+D.pier,extFront.at-extFront.w/2-D.jamb],[extFront.at+extFront.w/2+D.jamb,hi-D.pier]]){
    const len=e-a;if(len<D.min)continue;
    const n=Math.ceil(len/D.max),w=(len-(n-1)*D.mullion)/n;
    for(let i=0;i<n;i++)windows.push({storey:0,axis:ax,c,at:+(a+w/2+i*(w+D.mullion)).toFixed(3),w:+w.toFixed(3),room,sill:D.sill,head:D.head,display:true,
     open:S.townOpening(b,'window',{ground:true,bars:b.bars,shutter:b.shutter})});
   }
  }
 }
 /* A house with a floor above has a stair, whatever its programme forgot (a cottage's or a bungalow's attic): the
    smallest ground-floor room near the middle that holds nothing the programme needs more. */
 if(storeys>1&&!rooms.some(r=>r.storey===0&&(r.stair||/stair|hall|foyer|entry/.test(r.label)))){
  let best=null,bs=Infinity;for(const r of rooms){if(r.storey!==0||/kitchen|front|living|shop/.test(r.label))continue;
   const s=areaOf(r)+Math.abs((r.x0+r.x1)/2-cx)+Math.abs((r.y0+r.y1)/2-cy);if(s<bs){bs=s;best=r;}}
  if(best){best.label='stair';best.stair=true;}}
 const upper=prog.upper||(b.main&&K.mainstreet?K.mainstreet.programme.upper:prog.ground)||[];
 for(let s=1;s<storeys;s++)floor(s,upper,false);
 /* The stair: the room labelled for it on the ground floor, and the room over it above. */
 const st     =rooms.find(r=>r.stair);
 if(storeys>1&&st)for(const r of rooms)if(r.storey>0&&r.x0===st.x0&&r.y0===st.y0){r.label='stair';r.stair=true;}
 if(gar){
  const gid=id++;rooms.push({id:gid,storey:0,x0:gar.x0,y0:gar.y0,x1:gar.x1,y1:gar.y1,kind:'room',label:'garage',unit:-1});
  const side=b.front||'s',ax=side==='n'||side==='s'?'h':'v';
  const c=side==='n'?gar.y0:side==='s'?gar.y1:side==='w'?gar.x0:gar.x1;
  const lo=ax==='h'?gar.x0:gar.y0,hi=ax==='h'?gar.x1:gar.y1;
  doors.push({storey:0,axis:ax,c,at:(lo+hi)/2,w:Math.max(2.4,Math.min(5,hi-lo-1)),rooms:[gid,-1],exterior:true,side,open:S.townOpening(b,'garage')});
  /* The door into the house: the ground floor room that shares the garage's inner wall over the longest run. */
  const inner=b.garage.side;let best=null,bl=0;
  for(const r of rooms){if(r.storey!==0||r.id===gid)continue;
   const touch=inner==='e'?r.x1===gar.x0:inner==='w'?r.x0===gar.x1:inner==='s'?r.y1===gar.y0:r.y0===gar.y1;if(!touch)continue;
   const l=inner==='e'||inner==='w'?Math.min(r.y1,gar.y1)-Math.max(r.y0,gar.y0):Math.min(r.x1,gar.x1)-Math.max(r.x0,gar.x0);if(l>bl){bl=l;best=r;}}
  if(best&&bl>=1.5){const ax2=inner==='e'||inner==='w'?'v':'h',c2=inner==='e'?gar.x0:inner==='w'?gar.x1:inner==='s'?gar.y0:gar.y1;
   const lo2=ax2==='v'?Math.max(best.y0,gar.y0):Math.max(best.x0,gar.x0);doors.push({storey:0,axis:ax2,c:c2,at:lo2+bl/2,w:.9,rooms:[gid,best.id],exterior:false,side:null,open:S.townOpening(b,'interior')});}
 }
 /* The basement: one floor under the whole footprint, its programme's rooms. */
 let basement=false;
 if(b.basement&&prog.basement&&prog.basement.length){
  basement=true;const n=prog.basement.length,len=x1-x0>=y1-y0;
  for(let j=0;j<n;j++){const a=j/n,c=(j+1)/n;
   const r=len?{x0:Math.round(x0+(x1-x0)*a),y0,x1:Math.round(x0+(x1-x0)*c),y1}:{x0,y0:Math.round(y0+(y1-y0)*a),x1,y1:Math.round(y0+(y1-y0)*c)};
   rooms.push({id:id++,storey:-1,...r,kind:'room',label:prog.basement[j],unit:-1});}
 }
 /* Units: a dwelling's rooms (houses: all of them; two-flats and walk-ups by floor and by side). */
 if(units>1){
  const perFloor=Math.max(1,Math.ceil(units/storeys));
  for(const r of rooms){if(r.storey<0||r.label==='stair'||r.label==='garage'){r.unit=-1;continue;}
   const across=len2(hx0,hx1,hy0,hy1)?((r.x0+r.x1)/2-hx0)/(hx1-hx0):((r.y0+r.y1)/2-hy0)/(hy1-hy0);
   r.unit=Math.min(units-1,r.storey*perFloor+Math.min(perFloor-1,Math.floor(across*perFloor)));}
 }else for(const r of rooms)if(r.storey>=0)r.unit=0;
 const stairRoom=rooms.find((r     )=>r.storey===0&&r.stair);
 return{rooms,doors,windows,stair:stairRoom?stairRoom.id:-1,floors:storeys,basement};
}
const len2=(x0     ,x1     ,y0     ,y1     )=>x1-x0>=y1-y0;
/* Rooms with a label, on any floor (a bedroom closet for the guns, the kitchen for the food). */
S.townRoomsLabelled=function(R     ,re     ){if(!R)return[];return R.rooms.filter((r     )=>re.test(r.label));};
})();
