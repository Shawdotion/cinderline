/* GENERATED from src/war-economy.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — the economy: what comes out of the ground, what it is made into, where it is, and what it
   costs to keep a position standing.

   There is no money. There are crates — about a hundred kilos each, thirty to a lorry — of fifteen kinds
   of thing, and every crate is somewhere: in a pile at a salvage yard, in the steelworks' yard waiting
   to go in, on a lorry on the Marnow road, in a forward dump behind the line, in a section's packs. A
   thing is only of use where it is.

     RAW         scrap, stone, coal, crude oil, sulphur, timber — dug, cut and pumped by works parties at
                 the places they are found; food is grown and packed as rations on the farms.
     MATERIALS   steel (scrap and coal), concrete (stone and coal), fuel (crude), explosive (sulphur and
                 coal) — made at the works in the cities and the works town in the middle.
     SUPPLIES    rounds, mortar shells, rockets, medical stores, rations, garrison supplies, wire, weapons
                 for new men — made at the arms and supply works, and used up by the war.

   Every works needs a crew: a works party has to be there and working it, and a party at the steelworks
   is not digging coal. A side short of hands decides what not to make.

   And everything built decays. A trench falls in, a bunker's timbers rot and its concrete cracks, wire
   rusts and is cut by the weather. A position stays a position only while garrison supplies reach it: a
   dump or a bunker within reach holds them, and every night the upkeep of every work round it is paid
   out of them. When they run out the line starts to fall apart by itself, which is the point: a front is
   not built once, it is kept, and the keeping is a lorry a day that somebody has to drive. */
(function(root){
'use strict';
const W=root.CinderWar;
if(!W)return;
const clamp=W.clamp;

const ITEMS     ={
 scrap:{label:'Scrap',group:'raw',short:'SCR'},
 stone:{label:'Stone',group:'raw',short:'STN'},
 coal:{label:'Coal',group:'raw',short:'COL'},
 crude:{label:'Crude oil',group:'raw',short:'CRD'},
 sulfur:{label:'Sulphur',group:'raw',short:'SUL'},
 timber:{label:'Timber',group:'raw',short:'TMB'},
 steel:{label:'Steel',group:'material',short:'STL'},
 concrete:{label:'Concrete',group:'material',short:'CON'},
 fuel:{label:'Fuel',group:'material',short:'FUL'},
 explosive:{label:'Explosive',group:'material',short:'EXP'},
 /* Ammunition by nature (war-arms.js). A crate is about a hundred kilos; `perCrate` is what that is in
    rounds. `side` is the side whose weapons fire it, where only one side's do. */
 r556:{label:'5.56 mm',group:'ammo',short:'5.56',perCrate:5000,side:0,note:'M4 carbines and the M249: 30-round magazines, 200-round belts.'},
 r545:{label:'5.45 mm',group:'ammo',short:'5.45',perCrate:5300,side:1,note:'AK-74s: 30-round magazines.'},
 r762n:{label:'7.62 mm NATO',group:'ammo',short:'7.62N',perCrate:2200,side:0,note:'The M110 and the vehicles\' machine guns: 20-round magazines, 100-round belts.'},
 r762r:{label:'7.62×54R',group:'ammo',short:'54R',perCrate:2400,side:1,note:'The PKM\'s belts, the SVD\'s magazines, the vehicles\' machine guns.'},
 r762k:{label:'7.62×39',group:'ammo',short:'7.62K',perCrate:4500,side:1,note:'AK-103s.'},
 r9:{label:'9 mm',group:'ammo',short:'9MM',perCrate:9000,note:'Pistols: 15-round magazines.'},
 r338:{label:'.338',group:'ammo',short:'.338',perCrate:1500,note:'Precision rifles.'},
 sh12:{label:'12-gauge',group:'ammo',short:'12G',perCrate:1500,note:'Shotguns.'},
 g40:{label:'40 mm grenades',group:'ammo',short:'40MM',perCrate:220,unit:'grenades',note:'The grenadiers\' launchers.'},
 hgren:{label:'Hand grenades',group:'ammo',short:'HGR',perCrate:120,unit:'grenades'},
 rk84:{label:'84 mm rockets',group:'ammo',short:'84MM',perCrate:20,side:0,unit:'rockets',note:'The anti-tank teams\' launchers.'},
 pg7:{label:'PG-7 rockets',group:'ammo',short:'PG-7',perCrate:20,side:1,unit:'rockets',note:'RPG-7 rounds.'},
 m81:{label:'Mortar bombs',group:'ammo',short:'MOR',perCrate:16,unit:'bombs',note:'81 and 82 mm.'},
 c30:{label:'30 mm',group:'ammo',short:'30MM',perCrate:100,note:'The carriers\' cannon: APFSDS and HEI.'},
 t120:{label:'120 mm',group:'ammo',short:'120',perCrate:4,note:'Tank rounds: APFSDS and HE.'},
 medical:{label:'Medical stores',group:'supply',short:'MED'},
 rations:{label:'Rations',group:'supply',short:'RAT',note:'A crate feeds four men for a day.'},
 garrison:{label:'Garrison supplies',group:'supply',short:'GAR',note:'What keeps a built position standing.'},
 wire:{label:'Wire',group:'supply',short:'WIR'},
 weapons:{label:'Weapons',group:'supply',short:'WPN',note:'A crate arms four new men.'}
};
W.ITEMS=ITEMS;
W.ITEM_KEYS=Object.keys(ITEMS);

/* Where raw things are found, and how much a full works party gets out of them in an hour. */
W.SITE_KINDS={
 salvage:{label:'Salvage field',place:'salvage yard',yields:'scrap',rate:1.8},
 quarry:{label:'Quarry',place:'quarry',yields:'stone',rate:1.8},
 coal:{label:'Coal pit',place:'coal pit',yields:'coal',rate:1.3},
 oil:{label:'Oil wells',place:'oil wells',yields:'crude',rate:1.3},
 sulfur:{label:'Sulphur mine',place:'sulphur mine',yields:'sulfur',rate:1},
 timber:{label:'Timber camp',place:'timber camp',yields:'timber',rate:1.6},
 farm:{label:'Farms',place:'farms',yields:'rations',rate:1.7}
};

/* The works, and what each makes: inputs and outputs per cycle, minutes a cycle takes with a full crew. */
const FACILITIES     ={
 depot:{label:'Railhead depot',recipes:[],crew:0,store:true},
 steelworks:{label:'Steelworks',recipes:[{key:'steel',in:{scrap:3,coal:1},out:{steel:2},mins:70}]},
 cementworks:{label:'Cement works',recipes:[{key:'concrete',in:{stone:3,coal:1},out:{concrete:2},mins:70}]},
 refinery:{label:'Refinery',recipes:[{key:'fuel',in:{crude:2},out:{fuel:2},mins:60}]},
 chemworks:{label:'Chemical works',recipes:[{key:'explosive',in:{sulfur:2,coal:1},out:{explosive:1},mins:70},{key:'medical',in:{sulfur:1,timber:1},out:{medical:3},mins:70}]},
 /* An arms works makes the natures its owner's weapons fire (war-arms.js): a works taken from the other
    side is re-tooled, not run on as it was. */
 arms:{label:'Arms works',recipes:[
  {key:'r556',in:{steel:1,explosive:1},out:{r556:3},mins:60},
  {key:'r545',in:{steel:1,explosive:1},out:{r545:3},mins:60},
  {key:'r762n',in:{steel:1,explosive:1},out:{r762n:3},mins:65},
  {key:'r762r',in:{steel:1,explosive:1},out:{r762r:3},mins:65},
  {key:'r762k',in:{steel:1,explosive:1},out:{r762k:3},mins:65},
  {key:'r9',in:{steel:1,explosive:1},out:{r9:3},mins:60},
  {key:'r338',in:{steel:1,explosive:1},out:{r338:2},mins:80},
  {key:'sh12',in:{steel:1,explosive:1},out:{sh12:2},mins:60},
  {key:'g40',in:{steel:1,explosive:1},out:{g40:2},mins:70},
  {key:'hgren',in:{steel:1,explosive:1},out:{hgren:2},mins:70},
  {key:'rk84',in:{steel:2,explosive:2},out:{rk84:2},mins:90},
  {key:'pg7',in:{steel:2,explosive:2},out:{pg7:2},mins:90},
  {key:'m81',in:{steel:2,explosive:2},out:{m81:3},mins:80},
  {key:'c30',in:{steel:2,explosive:1},out:{c30:2},mins:80},
  {key:'t120',in:{steel:3,explosive:2},out:{t120:2},mins:110},
  {key:'weapons',in:{steel:3},out:{weapons:1},mins:80}]},
 supplyworks:{label:'Supply works',recipes:[
  {key:'garrison',in:{steel:1,timber:2},out:{garrison:4},mins:55},
  {key:'wire',in:{steel:1},out:{wire:3},mins:50}]},
 garage:{label:'Vehicle works',recipes:[
  {key:'lorry',in:{steel:6,fuel:3},out:{},vehicle:'lorry',mins:240},
  {key:'carrier',in:{steel:14,fuel:5,weapons:1},out:{},vehicle:'carrier',mins:480}]},
 hospital:{label:'Hospital',recipes:[],crew:0,heals:true}
};
W.FACILITIES=FACILITIES;

/* What can be built, by whom, of what, and what it costs to keep. `labour` is engineer-hours (a full
   section of six for an hour is six); `cost` is crates delivered to the site; `upkeep` is crates of
   garrison supplies a day; `decay` is the share of its condition lost on a day its upkeep is not paid.
   `cover` is how much of the fire aimed at men in it does not reach them; `len` is metres of front a
   linear work covers. */
const STRUCTS     ={
 foxholes:{label:'Foxholes',labour:4,cost:{},cover:.3,upkeep:0,decay:.06,hp:80,len:50,dug:true,
  note:'Scraped by the men who will lie in them. No stores, no upkeep, and gone in a week of rain.'},
 trench:{label:'Trench',labour:12,cost:{timber:3},cover:.55,upkeep:.4,decay:.03,hp:240,len:70,
  note:'Revetted with timber. Holds a section; falls in without garrison supplies.'},
 wire:{label:'Wire belt',labour:3,cost:{wire:4},obstacle:.35,upkeep:.12,decay:.02,hp:90,len:70,
  note:'Slows and bunches an attack in front of the trench it covers.'},
 mines:{label:'Minefield',labour:6,cost:{explosive:3,steel:2},obstacle:.45,upkeep:0,decay:.004,hp:100,len:90,
  note:'Costs an attack men before it reaches the wire. Lasts.'},
 bunker:{label:'Bunker',labour:26,cost:{concrete:10,steel:4,timber:4},cover:.82,upkeep:2,decay:.05,hp:1000,hub:true,storage:180,
  note:'Concrete and steel. Holds garrison supplies for the works round it.'},
 pillbox:{label:'Pillbox',labour:16,cost:{concrete:6,steel:2},cover:.86,upkeep:1.2,decay:.05,hp:700,fire:1.6,
  note:'A machine gun behind concrete. Worth a section in the defence.'},
 atpit:{label:'Anti-tank pit',labour:8,cost:{timber:2,concrete:2},cover:.6,upkeep:.35,decay:.03,hp:260,antiArmour:true,
  note:'Where the rockets wait for the armour.'},
 tanktrap:{label:'Tank traps',labour:5,cost:{steel:4},obstacleArmour:.7,upkeep:0,decay:.004,hp:500,len:70,
  note:'Steel hedgehogs: armour goes round or stops.'},
 dump:{label:'Forward dump',labour:10,cost:{timber:6,steel:2},upkeep:.35,decay:.015,hp:320,hub:true,storage:700,
  note:'Where the lorries unload and the sections draw. The front lives off these.'},
 hospital:{label:'Field hospital',labour:14,cost:{timber:6,steel:2,medical:4},upkeep:.5,decay:.02,hp:260,heals:true,hub:true,storage:200,
  note:'The wounded mend here instead of the long ride to the city.'},
 hq:{label:'Command post',labour:10,cost:{timber:4,steel:3},upkeep:.5,decay:.02,hp:300,radio:5000,hub:true,storage:120,
  note:'Reports from everything within reach get back in minutes instead of hours.'},
 watch:{label:'Observation post',labour:5,cost:{timber:4},upkeep:.05,decay:.025,hp:120,sight:2.2,
  note:'Sees twice as far; the artillery fires on what it sees.'},
 bridge:{label:'Bridge',labour:40,cost:{steel:12,timber:12},upkeep:0,decay:0,hp:100,
  note:'Rebuilding a bridge that was blown.'},
 roadwork:{label:'Road repair',labour:6,cost:{stone:6},upkeep:0,decay:0,hp:1,
  note:'Fills the holes a road gets from shells and lorries.'}
};
W.STRUCTS=STRUCTS;

/* ---- stores ---------------------------------------------------------------------------------------- */

W.stock=function(o     ,item     ){return o&&o.stock?o.stock[item]||0:0;};
W.total=function(o     ){let n=0;if(o&&o.stock)for(const k in o.stock)n+=o.stock[k];return n;};
W.add=function(o     ,item     ,n     ){if(!(n>0))return;o.stock=o.stock||{};o.stock[item]=+((o.stock[item]||0)+n).toFixed(3);};
W.take=function(o     ,item     ,n     ){const have=W.stock(o,item),got=Math.min(have,n);if(got>0){o.stock[item]=+(have-got).toFixed(3);if(o.stock[item]<=1e-6)delete o.stock[item];}return got;};
/* Room left in a store, in crates. */
W.room=function(o     ){
 const cap=o.capacity!=null?o.capacity:o.type&&STRUCTS[o.type]&&STRUCTS[o.type].storage||Infinity;
 return Math.max(0,cap-W.total(o));
};
/* Every place that holds things for a side, with where it is: depots and works, dumps and bunkers, and
   the piles at the sites. */
W.stores=function(war     ,team     ){
 const out=[];
 for(const f of war.facilities)if(f.owner===team)out.push(f);
 for(const s of war.structures)if(s.team===team&&s.built>=1&&STRUCTS[s.type].storage)out.push(s);
 for(const s of war.sites)if(s.owner===team&&W.total(s)>0)out.push(s);
 return out;
};
W.posOf=function(war     ,o     ){
 if(o.x!=null)return o;
 const map=W.mapOf(war);
 if(o.facility!=null||o.kind&&FACILITIES[o.kind])return o;
 if(o.site!=null)return map.sites[o.site];
 return o;
};

/* ---- setting it up --------------------------------------------------------------------------------- */

W.setupEconomy=function(war     ,r     ){
 const map=W.mapOf(war);
 war.facilities=[];
 const fac=(kind     ,town     ,dx     ,dy     ,owner     )=>{
  const t=map.towns[town];
  const f={id:W.id(war,'F'),kind,label:FACILITIES[kind].label,town,x:Math.round(t.x+dx),y:Math.round(t.y+dy),owner,stock:{},
   recipe:FACILITIES[kind].recipes[0]?.key||null,progress:0,crewUnit:null,made:0,hp:100,capacity:kind==='depot'?6000:400,
   priority:null};
  war.facilities.push(f);return f;
 };
 for(const team of [0,1]){
  const city=map.towns.find((t     )=>t.capital===team);
  const s=team?-1:1;
  fac('depot',city.id,0,0,team);
  fac('steelworks',city.id,220*s,-260,team);
  fac('cementworks',city.id,320*s,140,team);
  fac('refinery',city.id,-260*s,300,team);
  fac('chemworks',city.id,-300*s,-200,team);
  fac('arms',city.id,120*s,320,team);
  fac('supplyworks',city.id,-120*s,-340,team);
  fac('garage',city.id,380*s,-40,team);
  fac('hospital',city.id,-60*s,120,team);
 }
 const works=map.towns.find((t     )=>t.kind==='works');
 if(works){
  const owner=war.towns[works.id].owner;
  fac('steelworks',works.id,-140,90,owner);
  fac('arms',works.id,150,-80,owner);
  fac('cementworks',works.id,40,180,owner);
 }
 /* What each side starts with in the depot: a few days of war, not a month — and of the rounds its own
    weapons fire. */
 const START     ={medical:40,rations:160,garrison:70,wire:30,fuel:80,steel:50,concrete:40,timber:50,explosive:14,scrap:30,coal:24,stone:20,weapons:10};
 /* A few weeks of moderate fighting for the units each side has: the works have to keep it coming. */
 const ARMS0={r556:22,r762n:9,r9:2,r338:.5,sh12:.5,g40:5,hgren:6,rk84:6,m81:24,c30:12,t120:10};
 const ARMS1={r545:21,r762r:10,r762k:3,r9:2,r338:.5,sh12:.5,g40:5,hgren:6,pg7:6,m81:24,c30:12,t120:10};
 for(const f of war.facilities)if(f.kind==='depot'){for(const k in START)W.add(f,k,START[k]);const A     =f.owner?ARMS1:ARMS0;for(const k in A)W.add(f,k,A[k]);}
 /* A dump at the railhead stub: the end of the line, where the trains unload. */
 for(const rl of map.rails){
  const t=map.towns[rl.to];
  if(war.towns[t.id].owner!==rl.team)continue;
  const rifle=rl.team?'r545':'r556',mg=rl.team?'r762r':'r762n';
  W.placeStructure(war,rl.team,'dump',{x:t.x+(rl.team?120:-120),y:t.y+80},{built:1,stock:{[rifle]:12,[mg]:6,r9:1,hgren:2,m81:6,rations:40,garrison:20,medical:10}});
 }
};

/* The depot of a side: its railhead in the city. */
W.depotOf=function(war     ,team     ){return war.facilities.find((f     )=>f.kind==='depot'&&f.owner===team&&W.mapOf(war).towns[f.town].capital===team)||war.facilities.find((f     )=>f.kind==='depot'&&f.owner===team);};

/* ---- building ------------------------------------------------------------------------------------- */

/* A work, built or to be built. `opts.built` 1 for something already standing. */
W.placeStructure=function(war     ,team     ,type     ,at     ,opts     ){
 const K=STRUCTS[type];if(!K)return null;
 opts=opts||{};
 const s={id:W.id(war,'S'),type,team,x:Math.round(at.x),y:Math.round(at.y),angle:+(opts.angle||0).toFixed(3),
  built:opts.built||0,labour:0,hp:K.hp,maxHp:K.hp,condition:1,stock:{},delivered:{},since:war.time,
  by:opts.by||null,bridge:opts.bridge??null,why:opts.why||null};
 if(opts.stock)for(const k in opts.stock)W.add(s,k,opts.stock[k]);
 if(s.built>=1)s.labour=K.labour;
 war.structures.push(s);
 return s;
};
/* What a site still needs delivered before it can be finished. */
W.stillNeeds=function(s     ){
 const K=STRUCTS[s.type],out     ={};
 for(const k in K.cost){const left=K.cost[k]-(s.delivered[k]||0);if(left>.01)out[k]=+left.toFixed(2);}
 return out;
};
/* Engineers working at a site for `hours` with `men` of them. Materials go in as they are delivered; the
   labour cannot run ahead of the share of materials that has arrived. Returns true when it is finished. */
W.workOn=function(war     ,s     ,men     ,hours     ){
 const K=STRUCTS[s.type];
 if(s.built>=1)return true;
 /* Delivered stock goes into the work. */
 for(const k in K.cost){const want=K.cost[k]-(s.delivered[k]||0);if(want>0){const got=W.take(s,k,want);s.delivered[k]=(s.delivered[k]||0)+got;}}
 let share=1;for(const k in K.cost)share=Math.min(share,(s.delivered[k]||0)/K.cost[k]);
 s.labour=Math.min(K.labour*Math.max(share,K.dug?1:0)+1e-9,s.labour+men*hours);
 s.built=clamp(s.labour/K.labour,0,1);
 if(s.built>=.999){
  s.built=1;s.condition=1;s.hp=K.hp;
  war.stats.built[s.team]=(war.stats.built[s.team]||0)+1;
  if(s.type==='bridge'&&s.bridge!=null){
   const b=war.bridges[s.bridge];b.hp=b.maxHp;b.owner=s.team;war.routeStamp++;
   W.news(war,null,'build',W.TEAMS[s.team].name+' engineers have the bridge at '+W.placeName(war,s)+' open again.',s);
   s.remove=true;
  }else if(s.type==='roadwork'){
   W.repairRoad(war,s);s.remove=true;
  }else W.news(war,s.team,'build',STRUCTS[s.type].label+' finished at '+W.placeName(war,s)+'.',s);
  return true;
 }
 return false;
};
W.repairRoad=function(war     ,at     ){
 const map=W.mapOf(war),R=map.route;
 const cx=Math.floor(at.x/W.RCELL),cy=Math.floor(at.y/W.RCELL);
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const i=(cy+dy)*R.rw+(cx+dx);if(war.roadWear[i])delete war.roadWear[i];}
 war.routeStamp++;
};

/* ---- production ------------------------------------------------------------------------------------ */

/* Which of its recipes a works makes: what the side is shortest of, unless it has been told. */
W.chooseRecipe=function(war     ,f     ){
 const K=FACILITIES[f.kind];if(!K.recipes.length)return null;
 if(f.priority&&K.recipes.some((r     )=>r.key===f.priority))return f.priority;
 if(K.recipes.length===1)return K.recipes[0].key;
 const need=W.needs?W.needs(war,f.owner):{};
 const usable=W.recipesFor(f);
 let best=usable[0]?usable[0].key:K.recipes[0].key,bs=-Infinity;
 for(const rc of usable){
  if(rc.vehicle){const want=W.vehicleNeed?W.vehicleNeed(war,f.owner,rc.vehicle):0;const s=want*2;if(s>bs){bs=s;best=rc.key;}continue;}
  let s=0;for(const k in rc.out)s+=(need[k]||0);
  /* ...and what it can actually make now. */
  let can=true;for(const k in rc.in)if(W.stock(f,k)<rc.in[k])can=false;
  if(!can)s-=.5;
  if(s>bs){bs=s;best=rc.key;}
 }
 return best;
};
/* The recipes a works will run for its owner: no rounds for weapons its side does not carry. */
W.recipesFor=function(f     ){
 const K=FACILITIES[f.kind];if(!K)return[];
 return K.recipes.filter((rc     )=>{for(const k in rc.out){const I=ITEMS[k];if(I&&I.group==='ammo'&&W.usesNature&&!W.usesNature(f.owner,k))return false;}return true;});
};
/* An hour at every works that has its crew there. */
W.produce=function(war     ,hours     ){
 for(const f of war.facilities){
  const K=FACILITIES[f.kind];
  if(!K.recipes.length||f.hp<=0||f.owner<0)continue;
  const crew=W.crewAt?W.crewAt(war,f):0;
  if(crew<=0){f.idle=(f.idle||0)+hours;continue;}
  f.recipe=W.chooseRecipe(war,f);
  const rc=K.recipes.find((x     )=>x.key===f.recipe);if(!rc)continue;
  f.progress+=hours*60*crew/rc.mins;
  while(f.progress>=1){
   let ok=true;for(const k in rc.in)if(W.stock(f,k)<rc.in[k]){ok=false;break;}
   if(!ok){f.progress=Math.min(f.progress,1);f.starved=rc.key;break;}
   f.starved=null;
   for(const k in rc.in)W.take(f,k,rc.in[k]);
   for(const k in rc.out){W.add(f,k,rc.out[k]);(war.stats.produced[k]=war.stats.produced[k]||[0,0])[f.owner]+=rc.out[k];}
   if(rc.vehicle&&W.newVehicle)W.newVehicle(war,f.owner,rc.vehicle,f);
   f.made++;f.progress-=1;
  }
 }
 /* The sites: whatever a party dug this hour is in a pile there until somebody hauls it. */
 for(const s of war.sites){
  const crew=W.crewAt?W.crewAt(war,s):0;
  if(crew<=0||s.owner<0)continue;
  const site=W.mapOf(war).sites[s.id],K=W.SITE_KINDS[site.kind];
  if(W.total(s)>=160)continue;
  const n=K.rate*site.rich*crew*hours;
  W.add(s,K.yields,n);s.yielded+=n;
  (war.stats.produced[K.yields]=war.stats.produced[K.yields]||[0,0])[s.owner]+=n;
 }
};

/* The trains: twice a day, while the line and its bridges stand, a train runs from the city depot to the
   railhead dump at the end of the line with what the front is shortest of. */
W.runTrains=function(war     ){
 const map=W.mapOf(war);
 for(const rl of map.rails){
  const team=rl.team,depot=W.depotOf(war,team);if(!depot)continue;
  if(war.towns[rl.to].owner!==team)continue;
  const blown=war.bridges.find((b     )=>map.bridges[b.id].rail&&b.hp<=0&&map.bridges[b.id].refs.includes('rail'+team));
  if(blown){if(!war._trainStopped||war._trainStopped[team]!==blown.id){(war._trainStopped=war._trainStopped||{})[team]=blown.id;W.news(war,team,'rail','No trains: the railway bridge at '+W.placeName(war,map.bridges[blown.id])+' is down.',map.bridges[blown.id]);}continue;}
  if(war._trainStopped)war._trainStopped[team]=null;
  const t=map.towns[rl.to];
  const dump=war.structures.filter((s     )=>s.team===team&&s.type==='dump'&&s.built>=1).sort((a     ,b     )=>W.distance(a,t)-W.distance(b,t))[0];
  if(!dump||W.distance(dump,t)>1500)continue;
  const need=W.needs?W.needs(war,team):{};
  const order=W.ITEM_KEYS.filter((k     )=>ITEMS[k].group==='supply'||ITEMS[k].group==='ammo'&&(!W.usesNature||W.usesNature(team,k))||k==='fuel').sort((a     ,b     )=>(need[b]||0)-(need[a]||0));
  let room=Math.min(150,W.room(dump)),moved=0;
  for(const k of order){
   if(room<=0)break;
   const reserve=k==='rations'?40:20;
   const n=Math.min(room,Math.max(0,W.stock(depot,k)-reserve),40);
   if(n<1)continue;
   W.take(depot,k,n);W.add(dump,k,n);room-=n;moved+=n;
  }
  if(moved>0)war.stats.trains=(war.stats.trains||0)+1;
 }
};

/* What arrives from home each morning: the theatre is not cut off from the world, but what it sends is
   not what keeps a war going. Food, dressings, a little fuel, and men. */
W.imports=function(war     ){
 for(const team of [0,1]){
  const d=W.depotOf(war,team);if(!d)continue;
  const k=war.scale==='light'?.7:war.scale==='heavy'?1.4:1;
  W.add(d,'rations',22*k);W.add(d,'medical',4*k);W.add(d,'fuel',6*k);
  /* ...and a little of the rounds its rifles and guns fire. */
  W.add(d,team?'r545':'r556',2.6*k);W.add(d,team?'r762r':'r762n',1.2*k);W.add(d,'m81',.8*k);
 }
};

/* ---- upkeep and decay ---------------------------------------------------------------------------- */

/* Once a day. The hubs — dumps and bunkers — pay the upkeep of every work of theirs within reach, nearest
   first, out of the garrison supplies they hold; whatever is not paid for decays. Rain makes it worse. */
W.HUB_REACH=650;
W.upkeep=function(war     ){
 const wet=/RAIN|STORM/.test(war.weather.kind)?1.6:1;
 const paid=new Set();
 const hubs=war.structures.filter((s     )=>s.built>=1&&STRUCTS[s.type].hub&&s.hp>0);
 for(const hub of hubs){
  const near=war.structures.filter((s     )=>s.team===hub.team&&s.built>=1&&!paid.has(s.id)&&STRUCTS[s.type].upkeep>0&&W.distance(s,hub)<=W.HUB_REACH)
   .sort((a     ,b     )=>W.distance(a,hub)-W.distance(b,hub));
  for(const s of near){
   const want=STRUCTS[s.type].upkeep;
   if(W.stock(hub,'garrison')>=want){W.take(hub,'garrison',want);paid.add(s.id);s.unpaid=0;}
  }
 }
 for(const s of war.structures){
  if(s.built<1)continue;
  const K=STRUCTS[s.type];
  /* Holes are kept by the men lying in them; any work with men in it falls apart half as fast. */
  const manned=war.units.some((u     )=>u.team===s.team&&!u.gone&&!u.route&&W.distance(u,s)<160&&W.fit(war,u)>0);
  if(K.dug&&manned)paid.add(s.id);
  if(paid.has(s.id)||!K.decay){s.condition=clamp(s.condition+.05,0,1);continue;}
  s.unpaid=(s.unpaid||0)+1;
  s.condition=clamp(s.condition-K.decay*wet*(K.dug?1.4:1)*(manned?.5:1),0,1);
  if(s.condition<=0){
   s.remove=true;
   W.news(war,s.team,'decay','The '+K.label.toLowerCase()+' at '+W.placeName(war,s)+' has fallen in: nothing came to keep it.',s);
  }else if(s.condition<.5&&!s.warned){s.warned=true;W.news(war,s.team,'decay',K.label+' at '+W.placeName(war,s)+' is falling apart for want of garrison supplies.',s);}
  if(s.condition>.7)s.warned=false;
 }
 W.sweep(war);
};
W.sweep=function(war     ){if(war.structures.some((s     )=>s.remove))war.structures=war.structures.filter((s     )=>!s.remove);};

/* How much a work is worth now: what it was built to be, times what is left of it. */
W.worth=function(s     ){return s.built<1?0:clamp(s.condition,0,1)*clamp(s.hp/s.maxHp,0,1);};

/* ---- road wear ---------------------------------------------------------------------------------- */

/* Heavy traffic and shelling cut a road up; a road that is cut up is slower until somebody mends it. */
W.wearRoad=function(war     ,x     ,y     ,amount     ){
 const map=W.mapOf(war),R=map.route;
 const i=Math.floor(y/W.RCELL)*R.rw+Math.floor(x/W.RCELL);
 if(!R.road[i])return;
 const before=war.roadWear[i]||0;
 war.roadWear[i]=+clamp(before+amount,0,.75).toFixed(4);
 if(Math.floor(before*4)!==Math.floor(war.roadWear[i]*4))war.routeStamp++;
};
})(typeof globalThis!=='undefined'?globalThis:this);
