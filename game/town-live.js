/* GENERATED from src/town-live.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* town-live.js — Stage 2 "Neighbourhood" (G1a): the living layer's pure parts (living-generator.md §10.1, §11;
   STAGE2-PLAN.md §5.4). Owner: G.

   WHAT. What the town holds, where, and whose it is, as data a battle or the town can read:
   - THE LEDGER (generator §11.3; town.ledger, living.js's "what each building holds"). Supplies are found, not spawned.
     A row a building of what it holds by category: food (person-days), chilled food, water (litres), medicine (doses),
     insulin, controlled drugs, trauma kits, handguns, shotguns, rifles, fuel (litres), generators, tools, plywood
     (sheets), radios and lights, and rounds by calibre (9 mm, .40, .45, .38/.357, .223/5.56, .308, 12 gauge, .22 LR).
     Workplaces, the station's armoury, the gun shop's vault start from the plan's seeds (town-grow.js, by
     town-kinds.js's tables). Homes start from their households in the register: its guns, by the gun each owner would
     reach for and the national stock by type for the rest (Azrael et al. 2017: of about 265 million, 42 % handguns,
     32 % rifles, 25 % shotguns), each with a calibre (EST shares), and the household's rounds split among its guns'
     calibres, so no household holds rounds for a calibre it has no gun for; food (96 % at least three days, Hiatt et al.
     2021; EST the tail beyond), water (53.6 % three days, CDC BRFSS; a gallon a person a day, FEMA), medicine, insulin
     (about 2 % of people, EST), a first-aid kit, fuel cans and generators in garages (EST 10-15 % of houses), tools.
   - CONTAINERS. Where in a building those things are, by its rooms' labels (town-kinds.js S.townRooms): the pantry and
     the fridge in the kitchen, the cabinet in the bathroom, the guns in the main bedroom's closet or a safe there (EST
     about half of gun households keep them all locked; a residential security container resists hand tools for about
     five minutes, UL 1037 as recalled), fuel and tools in the garage; the gun shop's vault and cases, the pharmacy's
     safe, the supermarket's stockroom and walk-ins. S.ledgerContainers(town, buildingId).
   - SEARCH AND TAKE, as pure answers: how long a search takes (EST 20-120 s by the container and the searcher's care and
     skill: S.ledgerSearchSeconds) and what a take moves (S.ledgerTake). Nobody knows what is in a building until he
     knows: the battle's P.ledgerSearch(u, room), revealing into his store through K's P.tellPlace, and P.ledgerTake are
     G1b's (they need the raised window's rooms), and stay the stubs below until then.
   - CARS THAT BELONG TO SOMEBODY (generator §10.1; plan.cars). S.townParkCars(town, tDay): each household's cars at its
     dwelling at night (its garage first, then the driveway, then the kerb; Main Street's flats behind on the alley; the
     garden apartments' lot), by day the day shift's at its workplace; each with where its keys are (EST 60 % by the
     kitchen or garage door, the rest with their owner), fuel (EST 15-90 %), an armed alarm (EST p .4, infrastructure
     §8.5) and locks (EST p .8 at night). G1b raises them as solids; cover leaves with the people.
   - WORKPLACES: open or shut at an hour (S.townWorkplaceOpen), and their keyholders from the register (S.townKeyholders:
     the first of the day shift by id, as many as the kind has keys).
   Spoilage waits for Stage 3's power clocks.

   DICE. A household's are its own (S.livingDice(seed, a key from its id, n)); a building's from the plan's seed and its
   id. Nothing here draws from a shared stream, so the ledger is the same whenever and in whatever order it is asked for.
   Pure: no simulation, worker-safe. The switch is S.townGrowModel: the ledger is made for any town that asks for it,
   grown or filled. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P=S.prototype;
const K=S.buildingKinds;
const HR=3600;

const CATS=['food','chilled','water','meds','insulin','controlled','trauma','handguns','shotguns','rifles','fuel','generators','tools','plywood','radios'];
/* 6.3.2: the handguns' own calibres after the first eight (pistols.js): the .357 Magnum, the .380, and the British
   service revolvers' .455 and .38/200. With S.pistolsModel off nobody's gun or house names them, and their columns stay
   empty: every building's ledger as before. */
const CALS=['9mm','.40','.45','.38','.223','.308','12ga','.22','.357','.380','.455','.38/200'];
const CI=Object.fromEntries(CATS.map((c,i)=>[c,i])),KI=Object.fromEntries(CALS.map((c,i)=>[c,i]));
const NC=CATS.length,NK=CALS.length,STRIDE=NC+NK;
const LIVE     ={
 /* a household's (EST unless cited above) */
 foodDays:[[1,.04],[3,.22],[5,.2],[7,.2],[10,.14],[14,.12],[30,.08]],  // 96 % at least three days (Hiatt et al. 2021); the tail EST
 water3:.536,litresADay:3.785,                                          // CDC BRFSS 2006-2010; FEMA's gallon a day
 insulinShare:.02,chronicShare:.45,                                     // people on insulin, on a daily medicine EST
 kitShare:.5,fuelCans:.4,generators:.12,locked:.5,
 /* the national stock by type for a household's guns beyond each owner's own (Azrael et al. 2017) */
 stock:[['handguns',.42],['rifles',.32],['shotguns',.26]],
 calibre:{handguns:[['9mm',.45],['.40',.12],['.45',.12],['.38',.2],['.22',.11]],rifles:[['.223',.4],['.308',.25],['.22',.35]],shotguns:[['12ga',1]]},
 /* a store's guns by type when its seed gives only a count (EST) */
 storeGuns:[['handguns',.45],['rifles',.35],['shotguns',.2]],
 searchSeconds:{closet:30,safe:20,pantry:25,fridge:10,cabinet:15,drawer:15,garage:60,basement:90,shelf:45,stockroom:120,sales:90,vault:25,case:20,rack:20,cage:30,tank:40,armoury:40,cooler:30,room:40},
 car:{keysHome:.6,fuel:[.15,.9],alarm:.4,locked:.8},
 stats:{ledgers:0,containers:0,searches:0,takes:0,cars:0}
};
S.townLive=LIVE;
S.ledgerCategories=CATS;S.ledgerCalibres=CALS;

const DISCRETE=new Set(['handguns','shotguns','rifles','generators','trauma','radios','plywood','tools']);
const pickW=(r     ,t     )=>{let x=r();for(const [v,p] of t){x-=p;if(x<=0)return v;}return t[t.length-1][0];};
function diceFor(seed     ,key     ){let n=0;return()=>S.livingDice(seed,key,n++);}
const HH_KEY=0x4c000000,B_KEY=0x5b000000,CAR_KEY=0x6c000000;

/* ---- the ledger ----------------------------------------------------------------------------------------------------- */
/* town.ledger = {version, cats, cals, n (buildings), rows: Float32Array(n * stride) (the categories, then the calibres),
   households: {hhId: {guns: [{type, cal}], building}}, containers: Map (built on demand), taken: [log]}. Made once, the
   first time it is asked for, from the plan's seeds and the register's households as they then are. */
S.townLedger=function(town     ){
 if(!town||!town.plan)return null;
 if(town.ledger&&town.ledger.version===1)return town.ledger;
 const plan=town.plan,nb=plan.buildings.length,rows=new Float32Array(nb*STRIDE);
 const L     ={version:1,cats:CATS,cals:CALS,stride:STRIDE,n:nb,rows,households:{},containers:null,taken:[]};
 const add=(b     ,cat     ,v     )=>{if(!(b>=0&&b<nb)||!(v>0))return;const i=CI[cat];if(i!=null)rows[b*STRIDE+i]+=v;else if(KI[cat]!=null)rows[b*STRIDE+NC+KI[cat]]+=v;};
 /* the plan's seeds: workplaces and institutions */
 const homeSeed=new Set();
 for(const c of plan.contents||[]){
  if(c.dwelling!=null){homeSeed.add(c.dwelling);continue;}            // a household's, written by the register: below
  const s=c.stock||{},r=diceFor(plan.seed|0,B_KEY+c.building);
  for(const k of CATS)if(typeof s[k]==='number')add(c.building,k,s[k]);
  if(s.guns>0){let left=Math.round(s.guns);for(const [t,p] of LIVE.storeGuns){const n=t==='shotguns'?left:Math.round(s.guns*p);add(c.building,t,Math.min(left,n));left-=Math.min(left,n);}}
  if(s.rounds>0){const share=s.calibres||{'9mm':.5,'.223':.3,'12ga':.2};let tot=0;for(const v of Object.values     (share))tot+=v;
   for(const [cal,v] of Object.entries     (share))add(c.building,cal,Math.round(s.rounds*v/tot));}
  void r;
 }
 /* the households: their guns and rounds, food, water, medicine, fuel, tools */
 const reg=town.reg,P=reg&&reg.persons;
 if(reg&&reg.households&&P&&!Array.isArray(P)){
  for(const hh of reg.households){
   const d=plan.dwellings[hh.dwelling];if(!d)continue;const b=d.building,r=diceFor(town.seed|0,HH_KEY+hh.id),n=hh.members.length||1;
   const H     ={building:b,dwelling:d.id,guns:[],rounds:{}};L.households[hh.id]=H;
   /* guns: each owner's own kind first, the rest by the national stock; a calibre each */
   const own=[],ownPid=[];for(const m of hh.members)if(P.gun[m]){own.push(P.gun[m]===1?'handguns':P.gun[m]===2?'shotguns':'rifles');ownPid.push(m);}
   const total=Math.max(own.length,hh.guns|0);
   /* With the handguns real (pistols.js), an owner's own handgun is the one he carries and fetches (S.civHandgunMix) and
      the house's others are the town's mix, so the house holds rounds for the guns it has; the same one die is drawn. */
   const PM=S.pistolsModel,real=PM&&PM.on===true&&S.civHandgunMix&&S.pistolPick;
   for(let k=0;k<total;k++){const type=k<own.length?own[k]:pickW(r,LIVE.stock);
    let cal;
    if(real&&type==='handguns'){const x=r(),id=k<own.length?S.civHandgunMix(town.seed|0,ownPid[k]):S.pistolPick(PM.civil,x);cal=S.ledgerCalibre(S.weaponProfiles[id])||pickW(()=>x,LIVE.calibre.handguns);}
    else cal=pickW(r,LIVE.calibre[type]);
    H.guns.push({type,cal});add(b,type,1);}
   if(H.guns.length&&hh.rounds>0){
    const byCal     ={};for(const g of H.guns)byCal[g.cal]=(byCal[g.cal]||0)+1;
    let left=hh.rounds;const cals=Object.keys(byCal).sort();
    cals.forEach((cal,i)=>{const v=i===cals.length-1?left:Math.round(hh.rounds*byCal[cal]/H.guns.length);add(b,cal,v);H.rounds[cal]=v;left-=v;});}
   const days=pickW(r,LIVE.foodDays);add(b,'food',n*days);add(b,'chilled',n*(1+Math.floor(r()*4)));
   add(b,'water',r()<LIVE.water3?n*LIVE.litresADay*3:n*(1+r()*2));
   let meds=0,ins=0;for(let k=0;k<n;k++){if(r()<LIVE.chronicShare)meds+=30+Math.floor(r()*60);if(r()<LIVE.insulinShare)ins+=30;}
   add(b,'meds',meds+Math.floor(r()*20));add(b,'insulin',ins);
   if(r()<LIVE.kitShare)add(b,'trauma',1);
   const bl=plan.buildings[b],garage=bl&&bl.garage&&(bl.garage.attached||bl.garage.building!=null);
   if(r()<LIVE.fuelCans*(garage?1.3:.6))add(b,'fuel',10+Math.floor(r()*30));
   if(r()<LIVE.generators*(garage?1.3:.5))add(b,'generators',1);
   add(b,'tools',2+Math.floor(r()*(garage?12:5)));add(b,'radios',1+Math.floor(r()*4));
   H.locked=H.guns.length&&r()<LIVE.locked?1:0;
  }
 }
 void homeSeed;
 town.ledger=L;LIVE.stats.ledgers++;
 return L;
};
/* What a building holds: {cat: amount} (and rounds by calibre under their names). */
S.ledgerOf=function(town     ,buildingId     ){
 const L=S.townLedger(town);if(!L||!(buildingId>=0&&buildingId<L.n))return null;
 const o     ={},base=buildingId*STRIDE;
 for(let i=0;i<NC;i++)if(L.rows[base+i])o[CATS[i]]=L.rows[base+i];
 for(let i=0;i<NK;i++)if(L.rows[base+NC+i])o[CALS[i]]=L.rows[base+NC+i];
 return o;
};
/* The town's totals by category (a household's, a store's, the whole town's: what the battery reports). */
S.ledgerTotals=function(town     ,filter     ){
 const L=S.townLedger(town);if(!L)return null;const o     ={};
 for(let b=0;b<L.n;b++){if(filter&&!filter(town.plan.buildings[b]))continue;const base=b*STRIDE;
  for(let i=0;i<STRIDE;i++){const v=L.rows[base+i];if(v){const k=i<NC?CATS[i]:CALS[i-NC];o[k]=(o[k]||0)+v;}}}
 return o;
};

/* ---- containers ----------------------------------------------------------------------------------------------------- */
/* Where each category goes in a building, by the labels of its rooms (first match wins; shares EST). */
const HOME_RULES=[
 ['food',[[/pantry/,'pantry',.6],[/kitchen/,'cupboard',.4],[/basement|storage|cellar/,'shelf',.2]]],
 ['chilled',[[/kitchen/,'fridge',1]]],['insulin',[[/kitchen/,'fridge',1]]],
 ['water',[[/kitchen/,'cupboard',.5],[/garage|basement|storage|laundry/,'shelf',.5]]],
 ['meds',[[/bath/,'cabinet',.7],[/kitchen/,'cupboard',.3]]],['trauma',[[/bath|kitchen/,'cabinet',1]]],
 ['guns',[[/bedroom/,'closet',1]]],['rounds',[[/bedroom/,'closet',.7],[/garage|basement|storage/,'shelf',.3]]],
 ['fuel',[[/garage|shed/,'shelf',1]]],['generators',[[/garage|shed|basement/,'shelf',1]]],
 ['tools',[[/garage|shed|basement|storage/,'shelf',.7],[/kitchen/,'drawer',.3]]],['radios',[[/kitchen|living|room/,'drawer',1]]],
 ['plywood',[[/garage|basement/,'shelf',1]]],['controlled',[[/bath/,'cabinet',1]]]];
const WORK_RULES=[
 ['guns',[[/vault|armoury|safe/,'vault',.7],[/sales/,'case',.3]]],['rounds',[[/ammunition|armoury|vault/,'shelf',.8],[/sales/,'case',.2]]],
 ['controlled',[[/safe/,'safe',1]]],['meds',[[/dispensary|pharmacy|stock/,'shelf',.8],[/front|sales/,'shelf',.2]]],
 ['insulin',[[/dispensary|pharmacy|cooler/,'fridge',1]]],
 ['chilled',[[/cooler|freezer|kitchen/,'cooler',1]]],['food',[[/stock|receiving|kitchen|cafeteria|pantry|cellar|store/,'stockroom',.5],[/sales|produce|deli|shop|bar|front|dining/,'shelf',.5]]],
 ['water',[[/stock|store|kitchen|cellar/,'stockroom',.6],[/sales|shop|front|bar/,'shelf',.4]]],
 ['trauma',[[/nurse|treatment|trauma|office|lobby/,'cabinet',1]]],['fuel',[[/propane|generator|bay|dock|garage|hall|plant|store/,'tank',1]]],
 ['generators',[[/generator|plant|stock|bay/,'shelf',1]]],['tools',[[/tools|workshop|stock|gear|hall|bay|store/,'shelf',1]]],
 ['plywood',[[/lumber|stock|hall/,'rack',1]]],['radios',[[/sales|dispatch|watch|office|stock/,'shelf',1]]]];
/* The containers of a building: [{id, room, label, kind, locked, amounts}], amounts splitting its ledger row. Kept in the
   ledger once made; S.ledgerTake moves amounts out of them and out of the row. */
S.ledgerContainers=function(town     ,buildingId     ){
 const L=S.townLedger(town);if(!L)return null;
 if(!L.containers)L.containers=new Map();
 if(L.containers.has(buildingId))return L.containers.get(buildingId);
 const plan=town.plan,b=plan.buildings[buildingId];if(!b)return null;
 const R=S.townRooms?S.townRooms(plan,buildingId):null,rooms=R?R.rooms:[];
 const home=b.dwellings&&b.dwellings.length>0&&(K[b.type]||{}).use!=='work',rules     =home?HOME_RULES:WORK_RULES;
 const row=S.ledgerOf(town,buildingId)||{},r=diceFor(plan.seed|0,B_KEY+0x100000+buildingId);
 const out       =[],byKey=new Map();
 const box=(room     ,label     ,kind     ,locked     )=>{const key=room+':'+kind;let c=byKey.get(key);if(!c){c={id:out.length,building:buildingId,room,label,kind,locked:locked?1:0,amounts:{}};out.push(c);byKey.set(key,c);}if(locked)c.locked=1;return c;};
 const guns=['handguns','shotguns','rifles'];
 const hhLocked=home&&Object.values     (L.households).some(h=>h.building===buildingId&&h.locked);
 for(const [cat,places] of rules){
  const keys     =cat==='guns'?guns:cat==='rounds'?CALS:[cat];
  for(const k of keys){const v=row[k];if(!v)continue;let left=v;
   const cand=places.map(([re,kind,share]     )=>{const rm=rooms.find((x     )=>re.test(x.label));return rm?{rm,kind,share}:null;}).filter(Boolean);
   if(!cand.length){const c=box(-1,'somewhere','room',0);c.amounts[k]=(c.amounts[k]||0)+v;continue;}
   const tot=cand.reduce((s     ,c     )=>s+c.share,0);
   const whole=DISCRETE.has(k       );
   cand.forEach((c     ,i     )=>{const part=i===cand.length-1?left:whole?Math.floor(v*c.share/tot):Math.round(v*c.share/tot*100)/100;left-=part;
    const lock=(cat==='guns'||cat==='rounds')&&home?hhLocked&&c.kind==='closet':c.kind==='vault'||c.kind==='safe';
    const kind=lock&&home?'safe':c.kind;
    const bx=box(c.rm.id,c.rm.label,kind,lock);bx.amounts[k]=(bx.amounts[k]||0)+part;});
  }
 }
 void r;
 L.containers.set(buildingId,out);LIVE.stats.containers+=out.length;
 return out;
};
/* How long a man takes to search a container: by its kind, his care (0-1) and his skill (0-1). EST 20-120 s. */
S.ledgerSearchSeconds=function(container     ,searcher     ){
 const base=LIVE.searchSeconds[container&&container.kind]||LIVE.searchSeconds.room;
 const care=searcher&&searcher.care!=null?searcher.care:.5,skill=searcher&&searcher.skill!=null?searcher.skill:.3;
 return Math.max(5,base*(1.35-.6*skill)*(.7+.6*care));
};
/* Take up to `amount` of `cat` (a category or a calibre) from a container: the amount moved, from the container and the
   building's row together. A locked container gives nothing until it is opened (forcing it is the battle's, G1b). */
S.ledgerTake=function(town     ,buildingId     ,containerId     ,cat     ,amount     ){
 const L=S.townLedger(town),C=S.ledgerContainers(town,buildingId);if(!L||!C)return 0;
 const c=C[containerId];if(!c||c.locked)return 0;
 const have=c.amounts[cat]||0,take=Math.max(0,Math.min(have,amount));if(!take)return 0;
 c.amounts[cat]=have-take;
 const i=CI[cat]!=null?CI[cat]:KI[cat]!=null?NC+KI[cat]:-1;if(i>=0)L.rows[buildingId*STRIDE+i]=Math.max(0,L.rows[buildingId*STRIDE+i]-take);
 L.taken.push({b:buildingId,c:containerId,cat,n:take});LIVE.stats.takes++;
 return take;
};
/* Open a locked container (a key found, a safe forced): the battle decides how; this records it. */
S.ledgerUnlock=function(town     ,buildingId     ,containerId     ){const C=S.ledgerContainers(town,buildingId);if(C&&C[containerId])C[containerId].locked=0;return!!(C&&C[containerId]);};
/* The household that owns what is in a dwelling's building, for "whose is it". */
S.ledgerHousehold=function(town     ,hhId     ){const L=S.townLedger(town);return L?L.households[hhId]||null:null;};

/* ---- the battle's search and take (G1b: the raised window's rooms) -------------------------------------------------- */
/* A round's calibre as the ledger names it, from a weapon profile's (weapons.js, police-arms.js): '9×19 mm' is '9mm',
   5.56 is '.223' (a .223 round fires in a 5.56 chamber), 7.62×51 is '.308', any 12 gauge is '12ga'. Null for the rest
   (an army's 7.62×39 or 5.45 is not in an American town's houses). */
S.ledgerCalibre=function(w     ){
 const c=w&&(w.caliber||w.calibre);if(!c)return null;
 return /(^|[^\d.])9\s*([×x]\s*19|mm)/i.test(c)?'9mm':/5\.56|\.223/.test(c)?'.223':/7\.62\s*[×x]\s*51|\.308/.test(c)?'.308':/12\s*gauge|12ga/i.test(c)?'12ga':
  /\.455/.test(c)?'.455':/\.45/.test(c)?'.45':/\.40/.test(c)?'.40':/\.357/.test(c)?'.357':/\.38\s*\/\s*200/.test(c)?'.38/200':/\.380/.test(c)?'.380':
  /\.38/.test(c)?'.38':/\.22\b/.test(c)?'.22':null;   // the handguns' own (pistols.js): .455 before .45, .357, .38/200 and .380 before .38
};
/* Whether a gun takes rounds the ledger calls `cal`: its own; and a .357 Magnum revolver fires .38 Special too (the
   shorter case in the same chamber; not the other way round). */
S.ledgerFits=function(w     ,cal     ){const c=S.ledgerCalibre(w);return!!c&&(c===cal||c==='.357'&&cal==='.38');};
/* Search a room of a raised building: what containers he finds there and how long it takes him (S.ledgerSearchSeconds, by
   their kind, his care and his skill). `room` is {b, room} (strongpoints.js roomAt's), a room of a battle building, or
   nothing (where he stands). A container whose place the plan does not know ('somewhere') is found from any room; one
   upstairs is found from the foot of the stair, a flight up (EST 15 s), until men stand on upper floors (G3). What he
   finds he knows: it goes into his store through K's P.tellPlace. Null off a grown window or with the contents off. */
P.ledgerSearch=function(u     ,room     ){
 const town=this.town,M=S.townModel||{};
 if(!town||!town.plan||!town.plan.grown||M.contents===false||!u)return null;
 let b=null,r=null;
 if(room&&room.b&&room.b.rooms){b=room.b;r=room.room||null;}
 else if(room&&room.x0!=null){const q=this.roomAt?this.roomAt({x:(room.x0+room.x1)/2,y:(room.y0+room.y1)/2}):null;b=q&&q.b;r=room;}
 else{const q=this.roomAt?this.roomAt(u):null;if(q){b=q.b;r=q.room;}}
 if(!b||b.planId==null)return null;
 const C=S.ledgerContainers(town,b.planId);if(!C)return null;
 const R=S.townRooms(town.plan,b.planId),byId=new Map((R?R.rooms:[]).map((x     )=>[x.id,x]));
 const pr=r&&r.planRoom!=null?r.planRoom:-2,stair=!!(r&&(r.stair||/stair/.test(r.label||'')));
 const found=[];let seconds=0,up=false;
 const who={care:u.care!=null?u.care:.5,skill:u.searchSkill!=null?u.searchSkill:u.police?.45:.3};
 for(const c of C){
  const pl     =c.room>=0?byId.get(c.room):null;
  const here=c.room<0||c.room===pr||stair&&pl&&pl.storey>0;
  if(!here)continue;
  if(pl&&pl.storey>0)up=true;
  found.push(c);seconds+=S.ledgerSearchSeconds(c,who);
 }
 if(up)seconds+=15;
 LIVE.stats.searches++;
 b.searched=b.searched||{};b.searched[r?r.id:-1]=this.time;
 if(found.length&&this.tellPlace)this.tellPlace(u.pid!=null?u.pid:-1-u.id,b.planId,{containers:found.map(c=>c.id),by:u.id,t:this.time});
 return{building:b.id,planBuilding:b.planId,containers:found,seconds};
};
/* Take up to `amount` of `cat` (a category or a calibre) from a container he has found. Rounds of his own weapon's calibre
   top up his magazines; the rest he carries (u.carried, by category). A locked container gives nothing until it is
   opened (a key, or forcing it: the caller's). Returns the amount taken. */
P.ledgerTake=function(u     ,container     ,cat     ,amount     ){
 const town=this.town;if(!town||!container||!town.plan||!town.plan.grown)return 0;
 const got=S.ledgerTake(town,container.building,container.id,cat,amount);
 if(!got||!u)return got;
 const w=this.ensureWeapon?this.ensureWeapon(u):null;
 let left=got;
 if(S.ledgerFits(w,cat)&&u.magazines){
  for(const m of u.magazines){if(left<=0)break;const size=m.size||this.magazineSize(u),add=Math.min(size-m.rounds,left);if(add>0){m.rounds+=add;left-=add;}}
  if(this.syncReserve)this.syncReserve(u);
 }
 if(left>0){u.carried=u.carried||{};u.carried[cat]=(u.carried[cat]||0)+left;}
 return got;
};

/* ---- the workplaces' hours as town events --------------------------------------------------------------------------- */
/* Each workplace that keeps hours opens and shuts as an event in the town's heap (its doors locked and its alarm armed
   after hours, as the plan drew it: w.armed); the battle's raised building carries it (b.shut, b.alarmed).
   Nothing at Tier 2 reads a lock yet: Stage 4's doors.js will. Scheduled once a town asks (S.townWorkplaceEvents). */
const nextAt=(t     ,at     )=>{const d=Math.floor(t/86400)*86400+at;return d>t?d:d+86400;};
S.townWorkplaceEvents=function(town     ){
 const plan=town&&town.plan;if(!plan||!plan.grown||!town.heap||town._wpEvents)return 0;
 town._wpEvents=true;let n=0;const t=town.clock.t;
 for(const w of plan.workplaces){
  if(!w.hours)continue;const [o,c]=w.hours;if(c-o>=86400)continue;
  w.open=S.townWorkplaceOpen(plan,w.id,t)?1:0;
  S.townAt(town,nextAt(t,o%86400),'wpOpen',w.id,null);S.townAt(town,nextAt(t,c%86400),'wpShut',w.id,null);n+=2;
 }
 return n;
};
const wpEvent=(open     )=>(town     ,e     ,out     )=>{
 const w=town.plan.workplaces[e.a];if(!w)return;
 w.open=open?1:0;
 S.townAt(town,e.t+86400,open?'wpOpen':'wpShut',e.a,null);
 out.push({kind:'workplace',wp:e.a,open:w.open,alarm:open?0:(w.armed?1:0)});
};
if(S.townOn){S.townOn('wpOpen',wpEvent(true));S.townOn('wpShut',wpEvent(false));}
if(S.townApply)S.townApply('workplaces',function(           out     ){
 let by=null;
 for(const o of out){if(o.kind!=='workplace')continue;
  if(!by){by=new Map();for(const b of this.buildings||[])if(b.workplace!=null&&b.workplace>=0)by.set(b.workplace,b);}
  const b=by.get(o.wp);if(b){b.shut=o.open?0:1;b.alarmed=o.alarm;}}
});
/* The battle's raised buildings, as their workplaces stand at the town's hour (town-raise.js and FIRST NIGHT's setup). */
P.townWorkplacesNow=function(){
 const town=this.town,plan=town&&town.plan;if(!plan||!plan.grown)return 0;let n=0;
 for(const b of this.buildings||[]){if(b.workplace==null||b.workplace<0)continue;const w=plan.workplaces[b.workplace];if(!w)continue;
  const open=S.townWorkplaceOpen(plan,w.id,town.clock.t);b.shut=open?0:1;b.alarmed=open?0:(w.armed?1:0);n++;}
 return n;
};

/* ---- cars ----------------------------------------------------------------------------------------------------------- */
/* plan.cars at a time of day (town seconds of the day): [{household, building, x, y, w, d, angle, at, keys, keysWith,
   fuel, alarm, locked}]. Night: home. Day: a car of a day-shift worker at his workplace's building. Deterministic: each
   car's own dice by household and car. */
S.townParkCars=function(town     ,tDay     ){
 const plan=town.plan,reg=town.reg,P=reg&&reg.persons;if(!plan||!reg||!reg.households||!P||Array.isArray(P))return(plan.cars=[]);
 const day=tDay!=null?((tDay%86400)+86400)%86400:22*HR;
 const isDay=day>=7.5*HR&&day<17.5*HR;
 const cars=[],B=plan.buildings,WP=plan.workplaces,atWork=new Map();
 /* At the kerb: in the parking lane of the street the house faces, on its own side, spread along the frontage. */
 const kerbOf=(b     ,k     )=>{const off=(k%3-1)*5.5,s=b.street>=0?plan.streets[b.street]:null;
  if(s){const h=s.a[1]===s.b[1],lane=Math.max(1.2,s.width/2-1.1);
   if(h){const sg=b.y>s.a[1]?1:-1;return{x:Math.max(s.a[0]+3,Math.min(s.b[0]-3,b.x+off)),y:s.a[1]+sg*lane,angle:0};}
   const sg=b.x>s.a[0]?1:-1;return{x:s.a[0]+sg*lane,y:Math.max(s.a[1]+3,Math.min(s.b[1]-3,b.y+off)),angle:Math.PI/2};}
  const f=b.front||'s';
  return f==='n'?{x:b.x+off,y:b.y0-8,angle:0}:f==='s'?{x:b.x+off,y:b.y1+8,angle:0}:f==='w'?{x:b.x0-8,y:b.y+off,angle:Math.PI/2}:{x:b.x1+8,y:b.y+off,angle:Math.PI/2};};
 for(const hh of reg.households){
  const n=hh.cars|0;if(!n)continue;
  const d=plan.dwellings[hh.dwelling];if(!d)continue;const b=B[d.building];if(!b)continue;
  const drivers=hh.members.filter((m     )=>P.age[m]>=17);
  for(let k=0;k<n;k++){
   const r=diceFor(town.seed|0,CAR_KEY+hh.id*8+k);
   const owner=drivers.length?drivers[k%drivers.length]:-1;
   let at='kerb',pos=null,bid=b.id;
   /* a day-shift worker's car is at his workplace by day */
   if(isDay&&owner>=0&&P.work[owner]>=0&&P.shift[owner]===0){const w=WP[P.work[owner]];const wb=w?B[w.building]:null;
    if(wb){at='lot';bid=wb.id;const j=atWork.get(wb.id)||0;atWork.set(wb.id,j+1);pos={x:wb.x0+3+(j%10)*2.6,y:(wb.front==='n'?wb.y0-6:wb.y1+6)+Math.floor(j/10)*5.5,angle:Math.PI/2};}}
   if(!pos){
    const g=b.garage;
    if(b.main){at='alley';pos={x:b.front==='e'?b.x0-4:b.x1+4,y:b.y0+2.5+k*5.5,angle:Math.PI/2};}
    else if(b.type==='apartment'||b.type==='fourplex'){at='lot';pos={x:b.x0+2+((d.unit*2+k)%14)*2.8,y:(b.front==='s'?b.y1+5:b.y0-5),angle:Math.PI/2};}
    else if(g&&g.attached&&g.kind!=='carport'&&k<(g.w>=9?3:g.w>=6?2:1)){at='garage';const gx=g.side==='e'?b.x1-g.w/2:g.side==='w'?b.x0+g.w/2:b.x;
     const gy=g.side==='s'?b.y1-g.w/2:g.side==='n'?b.y0+g.w/2:b.y;pos={x:gx+(k-(g.w>=6?.5:0))*2.9*(g.side==='e'||g.side==='w'?1:0),y:gy,angle:Math.PI/2};}
    else if(g&&g.building!=null&&g.building>=0&&k<(B[g.building].x1-B[g.building].x0>=6?2:1)){at='garage';const gb=B[g.building];bid=gb.id;pos={x:gb.x0+1.6+k*2.9,y:gb.y,angle:Math.PI/2};}
    else if(b.era>=1946&&k<2){at='driveway';const f=b.front;const sx=g&&g.attached?(g.side==='e'?b.x1-g.w/2:g.side==='w'?b.x0+g.w/2:b.x):b.x;
     pos=f==='n'?{x:sx+k*2.8,y:b.y0-4,angle:Math.PI/2}:f==='s'?{x:sx+k*2.8,y:b.y1+4,angle:Math.PI/2}:f==='w'?{x:b.x0-4,y:b.y+k*2.8,angle:0}:{x:b.x1+4,y:b.y+k*2.8,angle:0};}
    else pos=kerbOf(b,k);}
   const len=4.6+r()*.6,wid=1.8+r()*.2;
   const keysHome=r()<LIVE.car.keysHome;
   cars.push({id:cars.length,household:hh.id,owner,building:bid,home:d.building,x:+pos.x.toFixed(2),y:+pos.y.toFixed(2),w:+(pos.angle?wid:len).toFixed(2),d:+(pos.angle?len:wid).toFixed(2),
    angle:pos.angle,at,keys:keysHome?'home':'owner',keysWith:keysHome?d.id:owner,fuel:+(LIVE.car.fuel[0]+r()*(LIVE.car.fuel[1]-LIVE.car.fuel[0])).toFixed(2),
    alarm:r()<LIVE.car.alarm?1:0,locked:r()<(isDay?LIVE.car.locked*.75:LIVE.car.locked)?1:0});
  }
 }
 LIVE.stats.cars+=cars.length;
 return(plan.cars=cars);
};

/* ---- workplaces ----------------------------------------------------------------------------------------------------- */
/* Open at a time of day (seconds; hours past 24 run into the next day). */
S.townWorkplaceOpen=function(plan     ,wpId     ,tDay     ){
 const w=plan.workplaces[wpId];if(!w||!w.hours)return false;
 const t=((tDay%86400)+86400)%86400,[o,c]=w.hours;
 if(c-o>=86400)return true;
 return c<=86400?t>=o&&t<c:t>=o||t<c-86400;
};
/* The keyholders of every workplace, from the register: its day shift first, by id, as many as its kind keeps (EST 2-4). */
S.townKeyholders=function(town     ){
 const plan=town.plan,P=town.reg&&town.reg.persons;if(!P||Array.isArray(P))return 0;
 const by=new Map();
 for(let i=0;i<town.reg.count;i++){const w=P.work[i];if(w>=0){let a=by.get(w);if(!a)by.set(w,a=[]);a.push(i);}}
 let n=0;
 for(const w of plan.workplaces){const a=(by.get(w.id)||[]).slice().sort((x     ,y     )=>(P.shift[x]-P.shift[y])||(x-y));w.keyholders=a.slice(0,w.keys||2);n+=w.keyholders.length;}
 return n;
};
/* Households that fit their dwellings (at most two people a bedroom, EST), for the battery and the tests. */
S.townBedroomFit=function(town     ){
 const plan=town.plan,reg=town.reg;let fit=0,all=0;
 for(const hh of reg.households||[]){const d=plan.dwellings[hh.dwelling];if(!d)continue;all++;if(hh.members.length<=2*Math.max(1,d.bedrooms))fit++;}
 return{fit,all,share:all?fit/all:1};
};
})();
