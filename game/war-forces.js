/* GENERATED from src/war-forces.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — the men, the units they are in, and what those units are doing.

   Every man in the war is a record with a name, a role, his training, his service and his wounds — the
   same man from the day he is drafted at the railhead to the day he is killed, captured or the war ends;
   and fought out on the ground (war-battle.js), the same man in the battle simulation, with his skills
   carried in and read back out.

   The men are in small units, and every kind of unit is FOR something:

     RIFLE SECTIONS   hold ground, take ground, and dig the holes they hold it from.
     ENGINEERS        build: trenches, wire, bunkers, dumps, bridges; mend roads; lay and lift mines.
     WORKS PARTIES    dig the scrap and the coal and run the steelworks — the economy is their hands.
     LORRIES          carry it, thirty crates at a time, on the roads, which are where they are ambushed.
     MORTARS          fire on what somebody can see, as long as somebody brings them shells.
     ANTI-TANK TEAMS  wait for the armour.
     PATROLS          go and look, so that the command knows what it is deciding about.
     RAIDERS          go behind the line at night and break what the other side cannot do without.
     MEDICAL TEAMS    bring the wounded in before the wounds kill them.
     CARRIERS, TANKS  are steel, firepower and fuel.

   A unit eats (a crate of rations feeds four men a day), fires (a crate is about a thousand rounds), gets
   tired, loses heart, carries its wounded, and draws what it needs from any dump within reach. A unit
   with no food or no rounds is a unit in trouble, and that is how the economy reaches the front. */
(function(root){
'use strict';
const W=root.CinderWar;
if(!W)return;
const clamp=W.clamp;

const KINDS     ={
 rifles:   {label:'Rifle section',short:'RIF',men:8,roles:['RIFLE','RIFLE','MG','RIFLE','GRENADIER','RIFLE','RIFLE','MEDIC'],mode:'foot',fight:1,carry:4,dig:true,sight:1},
 mortar:   {label:'Mortar team',short:'MOR',men:4,roles:['RIFLE','RIFLE','RIFLE','RIFLE'],mode:'foot',fight:.4,indirect:2600,carry:3,sight:.8},
 at:       {label:'Anti-tank team',short:'AT',men:3,roles:['AT','AT','RIFLE'],mode:'foot',fight:.6,antiArmour:true,carry:2,sight:.9},
 engineers:{label:'Engineer section',short:'ENG',men:6,roles:['ENGINEER','ENGINEER','ENGINEER','ENGINEER','ENGINEER','RIFLE'],mode:'foot',fight:.7,build:1,carry:6,dig:true,sight:.9},
 works:    {label:'Works party',short:'WRK',men:8,roles:['SUPPLY','SUPPLY','SUPPLY','SUPPLY','SUPPLY','SUPPLY','SUPPLY','SUPPLY'],mode:'foot',fight:.3,labour:1,carry:6,sight:.7},
 lorry:    {label:'Lorry',short:'LRY',men:2,roles:['SUPPLY','RIFLE'],mode:'wheeled',vehicle:'lorry',fight:.15,cargo:30,sight:.8,fuelPerKm:.012},
 recon:    {label:'Patrol',short:'REC',men:4,roles:['SCOUT','SCOUT','SCOUT','MARKSMAN'],mode:'foot',fight:.7,sight:2.2,stealth:.5,carry:2},
 raiders:  {label:'Raiding party',short:'RAI',men:5,roles:['SCOUT','SCOUT','ENGINEER','RIFLE','MG'],mode:'foot',fight:.9,sight:1.3,stealth:.42,sabotage:true,carry:3},
 medics:   {label:'Medical team',short:'MED',men:4,roles:['MEDIC','MEDIC','MEDIC','MEDIC'],mode:'foot',fight:.2,heals:true,carry:3,sight:.8},
 hq:       {label:'Command group',short:'HQ',men:5,roles:['RIFLE','RIFLE','SCOUT','RIFLE','RIFLE'],mode:'foot',fight:.6,radio:true,carry:2,sight:1},
 carrier:  {label:'Carrier',short:'APC',men:3,roles:['RIFLE','RIFLE','MG'],mode:'tracked',vehicle:'carrier',fight:2.2,armour:.55,cargo:8,sight:1,fuelPerKm:.03},
 tank:     {label:'Tank',short:'TNK',men:4,roles:['RIFLE','RIFLE','RIFLE','RIFLE'],mode:'tracked',vehicle:'tank',fight:5,armour:.9,sight:1.1,fuelPerKm:.07}
};
W.KINDS=KINDS;
/* What a man carries for himself besides his rounds (which are counted by weapon in war-arms.js): food
   and dressings, in crates. A unit draws up to this from any dump. */
const LOAD     ={rations:.6,medical:.06};
W.LOAD=LOAD;
const VEHICLE     ={lorry:{hp:60,fuel:3},carrier:{hp:180,fuel:5},tank:{hp:420,fuel:8}};
W.VEHICLE=VEHICLE;

const SCALES     ={
 light:{rifles:7,mortar:1,at:1,engineers:3,works:5,lorry:6,recon:1,raiders:1,medics:1,hq:1,carrier:1,tank:0},
 standard:{rifles:12,mortar:2,at:2,engineers:4,works:7,lorry:9,recon:2,raiders:2,medics:2,hq:1,carrier:2,tank:1},
 heavy:{rifles:18,mortar:3,at:3,engineers:6,works:10,lorry:13,recon:3,raiders:3,medics:3,hq:1,carrier:3,tank:2}
};
W.SCALES=SCALES;

/* ---- men ------------------------------------------------------------------------------------------- */

W.newPerson=function(war     ,team     ,role     ,r     ,veteran     ){
 const id=W.id(war,'P');
 war._names=war._names||new Set(Object.values     (war.people).map(p=>p.name));
 const name=root.CinderNames?root.CinderNames.fullName(r,war._names):'Soldier '+id;
 const months=Math.floor(r()*(veteran?60:14));
 const p={id,team,name,role,unit:null,state:'FIT',mend:0,training:+clamp(.28+months/120+r()*.12,.25,.9).toFixed(3),
  serviceMonths:months,joined:war.time,kills:0,battles:0,wounds:[],skills:null,quirks:null};
 war.people[id]=p;
 return p;
};
W.men=function(war     ,u     ){return u.men.map((id     )=>war.people[id]).filter(Boolean);};
W.fit=function(war     ,u     ){return u.men.filter((id     )=>{const p=war.people[id];return p&&p.state==='FIT';}).length;};
/* What a unit is worth in a fight right now: its fit men, its kind, its training, its heart, its rounds. */
W.strength=function(war     ,u     ){
 const K=KINDS[u.kind];if(!K)return 0;
 let men=0,train=0;
 for(const id of u.men){const p=war.people[id];if(p&&p.state==='FIT'){men++;train+=p.training;}}
 if(!men)return 0;
 const veh=u.vehicle?clamp(u.vehicle.hp/VEHICLE[K.vehicle].hp,0,1):1;
 /* Rounds: each man by his own weapon's (war-arms.js) — a section with empty magazines is fighting with
    pistols. */
 const ammo=W.fireFactor?W.fireFactor(war,u):1;
 return K.fight*(K.vehicle?veh*K.men:men)*(.6+.8*train/men)*(.5+.5*u.morale)*(1-.4*u.fatigue)*(.12+.88*ammo);
};

/* ---- units ------------------------------------------------------------------------------------------ */

W.newUnit=function(war     ,team     ,kind     ,at     ,r     ,opts     ){
 const K=KINDS[kind];
 opts=opts||{};
 war._counter=war._counter||{};
 const ck=team+':'+kind;war._counter[ck]=(war._counter[ck]||0)+1;
 const u     ={id:W.id(war,'U'),team,kind,name:K.label+' '+war._counter[ck],men:[],x:Math.round(at.x),y:Math.round(at.y),
  route:null,task:{type:'idle'},stock:{},fatigue:0,morale:.8,since:war.time,vehicle:null,
  hunger:0,wounded:[],dug:0,lastSeen:null,engaged:null,order:null,log:[]};
 if(K.vehicle)u.vehicle={hp:VEHICLE[K.vehicle].hp,fuel:VEHICLE[K.vehicle].fuel};
 const men=opts.men||K.roles.map((role     )=>W.newPerson(war,team,role,r,opts.veteran));
 for(const p of men){p.unit=u.id;u.men.push(p.id);}
 const n=u.men.length;
 W.add(u,'rations',LOAD.rations*n);W.add(u,'medical',LOAD.medical*n);
 if(W.ensureAmmo)W.ensureAmmo(war,u,opts.short?.5:1);
 war.units.push(u);
 return u;
};
W.unit=function(war     ,id     ){if(!war._unitIndex||war._unitIndexN!==war.units.length){war._unitIndex=new Map(war.units.map((u     )=>[u.id,u]));war._unitIndexN=war.units.length;}return war._unitIndex.get(id)||war.units.find((u     )=>u.id===id)||null;};
W.say=function(war     ,u     ,text     ){u.log.unshift({t:war.time,text});if(u.log.length>14)u.log.length=14;u.intent=text;};

W.setupForces=function(war     ,r     ){
 const map=W.mapOf(war);
 const plan=SCALES[war.scale]||SCALES.standard;
 war.pool=[[],[]];
 war.draft=[{arrived:0,limit:war.scale==='heavy'?900:war.scale==='light'?380:620},{arrived:0,limit:war.scale==='heavy'?900:war.scale==='light'?380:620}];
 for(const team of [0,1]){
  const city=map.towns.find((t     )=>t.capital===team);
  const depot=W.depotOf(war,team);
  /* The front a side starts on: the regions it holds that touch ground it does not. */
  const front=war.regions.filter((R     )=>R.owner===team&&map.regions[R.id].links.some((l     )=>war.regions[l].owner!==team));
  front.sort((a     ,b     )=>map.regions[a.id].y-map.regions[b.id].y);
  const jitter=()=>({x:(r()-.5)*300,y:(r()-.5)*300});
  const atRegion=(R     )=>{const g=map.regions[R.id],j=jitter();return{x:g.x+j.x,y:g.y+j.y};};
  const near=(p     ,d     )=>({x:clamp(p.x+(r()-.5)*d,200,map.w-200),y:clamp(p.y+(r()-.5)*d,200,map.h-200)});
  for(const kind of Object.keys(plan)){
   for(let i=0;i<plan[kind];i++){
    let at;
    if(kind==='rifles'||kind==='at'||kind==='mortar')at=front.length?atRegion(front[i%front.length]):near(city,800);
    else if(kind==='engineers'||kind==='recon'||kind==='raiders')at=front.length?atRegion(front[(i*3+1)%front.length]):near(city,800);
    else at=near(depot,500);
    W.newUnit(war,team,kind,at,r,{veteran:kind==='raiders'||kind==='recon'});
   }
  }
 }
};

/* A new vehicle off the line at the garage: two men from the depot to drive it, or it waits. */
W.newVehicle=function(war     ,team     ,kind     ,at     ){
 const pool=war.pool[team];
 const crew=KINDS[kind].men;
 if(pool.length<crew){W.news(war,team,'works','A '+kind+' is finished at the vehicle works but there is nobody to crew it.',at);(war.waitingVehicles=war.waitingVehicles||[]).push({team,kind});return null;}
 const men=pool.splice(0,crew).map((id     )=>war.people[id]);
 const u=W.newUnit(war,team,kind,{x:at.x+40,y:at.y+40},W.rng(war.time^0x77),{men});
 W.news(war,team,'works','A new '+KINDS[kind].label.toLowerCase()+' is on the road: '+u.name+'.',at);
 return u;
};
/* How badly a side wants another vehicle of a kind: lorries when the haul work outruns the fleet. */
W.vehicleNeed=function(war     ,team     ,kind     ){
 const have=war.units.filter((u     )=>u.team===team&&u.kind===kind&&u.vehicle&&u.vehicle.hp>0).length;
 if(kind==='lorry'){const want=(SCALES[war.scale]||SCALES.standard).lorry+2;return clamp((want-have)/want,0,1)*1.5;}
 if(kind==='carrier')return have<2?.6:0;
 return 0;
};

/* ---- moving ---------------------------------------------------------------------------------------- */

/* Send a unit somewhere, by the way that suits it. Returns false when there is no way. */
W.sendTo=function(war     ,u     ,to     ,opts     ){
 const K=KINDS[u.kind];
 opts=opts||{};
 if(W.distance(u,to)<60){u.route=null;u.dest={x:to.x,y:to.y};return true;}
 const danger=K.vehicle&&war.doctrine[u.team]?war.doctrine[u.team].dangerAvoid:K.stealth?0:.6;
 const rt=W.route(war,u,to,K.mode,{danger,team:u.team});
 if(!rt){u.route=null;u.dest=null;u.stuck=(u.stuck||0)+1;return false;}
 u.stuck=0;
 u.route={points:rt.points,i:0,minutes:rt.minutes};
 u.dest={x:to.x,y:to.y};
 return true;
};
W.arrived=function(u     ,at     ,r     ){return W.distance(u,at)<(r||80);};
/* One step along the route. Speeds come from the ground under him: the road and its wear, the cover,
   the slope; the night slows everybody who is not on a road; tiredness slows men on foot. */
W.moveUnit=function(war     ,u     ,minutes     ){
 const R=u.route;if(!R)return;
 if(!W.fit(war,u)){
  /* Nobody fit to move it. A vehicle waits for a crew from the depot; men wait for the medics. */
  if(u.vehicle&&!u.recrewAt&&war.pool[u.team].length>=1){const d=W.depotOf(war,u.team);u.recrewAt=war.time+Math.round(W.distance(u,d)/70)+30;W.say(war,u,'Nobody fit to drive; a crew is walking out from the depot.');}
  if(u.vehicle&&u.recrewAt&&war.time>=u.recrewAt&&war.pool[u.team].length){const p=war.people[war.pool[u.team].shift()];p.unit=u.id;p.role='SUPPLY';u.men.push(p.id);u.recrewAt=null;W.say(war,u,'A new driver has reached it.');}
  else return;
 }
 const K=KINDS[u.kind],map=W.mapOf(war),RG=map.route;
 let left=minutes;
 const night=W.isNight(war);
 while(left>0&&R.i<R.points.length){
  const p=R.points[R.i];
  const d=W.distance(u,p);
  if(d<1){R.i++;continue;}
  const cell=Math.floor(u.y/W.RCELL)*RG.rw+Math.floor(u.x/W.RCELL);
  let perCell=W.cellMinutes(map,war,cell,K.mode);
  if(!(perCell<Infinity))perCell=W.cellMinutes(map,war,cell,'foot')*(K.vehicle?4:1);
  if(!(perCell<Infinity))perCell=30;
  let speed=W.RCELL/perCell;                      // metres a minute
  if(night&&!RG.road[cell])speed*=.6;
  if(!K.vehicle)speed*=1-.35*u.fatigue;
  if(K.stealth&&u.task&&u.task.type==='raid')speed*=.75;
  if(u.wounded&&u.wounded.length)speed*=clamp(1-.12*u.wounded.length,.4,1);
  const step=Math.min(d,speed*left);
  u.x+=(p.x-u.x)/d*step;u.y+=(p.y-u.y)/d*step;
  left-=step/speed;
  if(K.vehicle&&u.vehicle){
   u.vehicle.fuel=Math.max(0,u.vehicle.fuel-K.fuelPerKm*step/1000);
   if(RG.road[cell])W.wearRoad(war,u.x,u.y,u.kind==='tank'?.0009*step/100:u.kind==='carrier'?.0004*step/100:.00008*step/100);
   if(u.vehicle.fuel<=0){u.route=null;W.say(war,u,'Out of fuel at '+W.placeName(war,u));break;}
  }
  u.moved=(u.moved||0)+step;
 }
 if(R.i>=R.points.length)u.route=null;
};

/* ---- the life of a unit, minute by minute ----------------------------------------------------------- */

/* Rations, fatigue, morale, and the wounded it carries. Called every `hours`. */
W.liveUnit=function(war     ,u     ,hours     ){
 const K=KINDS[u.kind];
 const n=W.fit(war,u);
 if(!n&&!(u.wounded&&u.wounded.length)){u.gone=true;return;}
 /* Eating. */
 const eat=n*hours/96;
 const got=W.take(u,'rations',eat);
 if(got<eat*.98){u.hunger+=hours;}else u.hunger=Math.max(0,u.hunger-hours*2);
 /* Tiredness: on the move and in a fight it builds; resting, and above all sleeping, it goes. */
 const moving=!!u.route,fighting=!!u.engaged;
 const sleep=W.isNight(war)&&!moving&&!fighting;
 u.fatigue=clamp(u.fatigue+(fighting?.12:moving?(K.vehicle?.02:.05):sleep?-.09:-.04)*hours+(u.hunger>24?.02*hours:0),0,1);
 /* Heart: food, rest, being in supply, winning; against it hunger, wounds, losses. */
 const drift=(u.hunger>18?-.02:.006)+(u.fatigue>.7?-.01:0)-(u.wounded.length?.004*u.wounded.length:0);
 u.morale=clamp(u.morale+drift*hours,.05,1);
 /* The wounded: dressings keep them alive; without, some die. */
 for(const w of u.wounded){
  w.hours+=hours;
  const med=W.take(u,'medical',.004*hours);
  w.risk=clamp((w.severity||.5)*(med>0?.004:.03)*hours,0,1);
  if(W.hash2(Math.floor(war.time),w.id.length+w.hours*7,0x5e)<w.risk){w.died=true;}
 }
 const died=u.wounded.filter((w     )=>w.died);
 for(const w of died){const p=war.people[w.id];if(p){p.state='DEAD';p.died=war.time;p.cause='wounds';war.stats.killed[p.team]++;}
  W.say(war,u,(p?p.name:'A wounded man')+' died of his wounds before he could be got back.');}
 if(died.length)u.wounded=u.wounded.filter((w     )=>!w.died);
};
/* Drawing from any store within reach: up to a basic load for every man, and for a vehicle its fuel. */
W.DRAW_REACH=900;
W.resupply=function(war     ,u     ){
 const K=KINDS[u.kind];
 const stores=W.stores(war,u.team).filter((s     )=>!s.site&&s.stock&&W.distance(s,u)<=W.DRAW_REACH);
 if(!stores.length)return false;
 const n=u.men.length;
 let got=W.drawAmmo?W.drawAmmo(war,u,stores):false;
 for(const k in LOAD){
  let want=LOAD[k]*n-W.stock(u,k);
  for(const s of stores){if(want<=.01)break;const g=W.take(s,k,want);if(g>0){W.add(u,k,g);want-=g;got=true;}}
 }
 if(K.vehicle&&u.vehicle){
  let want=VEHICLE[K.vehicle].fuel-u.vehicle.fuel;
  for(const s of stores){if(want<=.01)break;const g=W.take(s,'fuel',want);if(g>0){u.vehicle.fuel+=g;want-=g;got=true;}}
 }
 /* The wounded are handed over at a store with a hospital, or at a field hospital. */
 return got;
};
/* The wounded go back along a chain. A unit carries them to the nearest dump, bunker or post behind it,
   where they wait with what dressings there are; the lorries that bring the stores take them back on the
   return run, and the medical teams come for them; at a hospital they mend. Every hour on the way some of
   the badly hurt die, fewer where there are dressings. */
W.CASUALTY_REACH=1100;
W.casualtyChain=function(war     ){
 for(const u of war.units){
  if(u.gone||!u.wounded.length||u.engaged||u.kind==='medics'||u.kind==='lorry')continue;
  const hub=war.structures.filter((s     )=>s.team===u.team&&s.built>=1&&W.STRUCTS[s.type].hub&&W.distance(s,u)<W.CASUALTY_REACH).sort((a     ,b     )=>W.distance(a,u)-W.distance(b,u))[0];
  if(!hub)continue;
  if(hub.type==='hospital'){W.evacuate(war,u);continue;}
  hub.casualties=(hub.casualties||[]).concat(u.wounded);
  W.say(war,u,'Carried '+u.wounded.length+' wounded back to the '+W.STRUCTS[hub.type].label.toLowerCase()+'.');
  u.wounded=[];
 }
 for(const s of war.structures){
  if(!s.casualties||!s.casualties.length)continue;
  for(const w of s.casualties){
   w.hours+=1;
   const med=W.take(s,'medical',.01);
   if(W.hash2(Math.floor(war.time),w.hours*13+(w.id.charCodeAt(1)|0),0x6d)<clamp((w.severity||.5)*(med>0?.0025:.018),0,1))w.died=true;
  }
  for(const w of s.casualties.filter((w     )=>w.died)){const p=war.people[w.id];if(p&&p.state!=='DEAD'){p.state='DEAD';p.died=war.time;p.cause='wounds';war.stats.killed[p.team]++;}}
  s.casualties=s.casualties.filter((w     )=>!w.died);
 }
};
/* A lorry or a medical team at a dump takes the wounded waiting there aboard. */
W.takeWounded=function(war     ,u     ,s     ,max     ){
 if(!s||!s.casualties||!s.casualties.length)return 0;
 const n=Math.min(max||6,s.casualties.length);
 u.wounded.push(...s.casualties.splice(0,n));
 return n;
};
/* The wounded leave the unit for a hospital in reach — a field hospital or the city's. */
W.evacuate=function(war     ,u     ){
 if(!u.wounded.length)return;
 const hosp=war.facilities.filter((f     )=>f.kind==='hospital'&&f.owner===u.team).concat(war.structures.filter((s     )=>s.team===u.team&&s.type==='hospital'&&s.built>=1));
 const h=hosp.find((h     )=>W.distance(h,u)<600);
 if(!h)return;
 for(const w of u.wounded){
  const p=war.people[w.id];if(!p||p.state==='DEAD')continue;
  p.state='WOUNDED';p.mend=Math.round((2+w.severity*14)*24*60);
  /* A man carried by somebody else's unit — a lorry, the medics — was never in it. */
  const own=W.unit(war,p.unit);if(own)own.men=own.men.filter((id     )=>id!==w.id);
  p.unit=null;
  u.men=u.men.filter((id     )=>id!==w.id);
  (war.hospital=war.hospital||[[],[]])[u.team].push({id:p.id,until:war.time+p.mend,at:h.id});
 }
 W.say(war,u,'Handed '+u.wounded.length+' wounded to the hospital at '+W.placeName(war,h)+'.');
 u.wounded=[];
};
/* Men out of hospital go back to the pool at the depot. */
W.mendWounded=function(war     ){
 if(!war.hospital)return;
 for(const team of [0,1]){
  const keep=[];
  for(const h of war.hospital[team]){
   if(war.time>=h.until){const p=war.people[h.id];if(p&&p.state==='WOUNDED'){p.state='FIT';p.unit=null;war.pool[team].push(p.id);}}
   else keep.push(h);
  }
  war.hospital[team]=keep;
 }
};
/* The draft: men off the train each morning, as long as there are any left to send. Each needs a weapon
   from the depot before he is any use. */
W.drafts=function(war     ){
 const r=W.rng(war.seed^Math.floor(war.time));
 for(const team of [0,1]){
  const D=war.draft[team];
  const n=Math.min(war.scale==='heavy'?14:war.scale==='light'?6:9,D.limit-D.arrived);
  for(let i=0;i<n;i++){const p=W.newPerson(war,team,'RIFLE',r,false);war.pool[team].push(p.id);}
  D.arrived+=n;
  if(n>0&&W.day(war)%3===1)W.news(war,team,'men',n+' men off the morning train at the railhead; '+war.pool[team].length+' waiting for a unit.');
 }
};
/* Make up a unit from the pool: men, and weapons for them from the depot. */
W.reinforce=function(war     ,u     ){
 const K=KINDS[u.kind];
 /* A vehicle's crew is made up from the pool, and the vehicle mended at the works. */
 if(K.vehicle){
  const pool=war.pool[u.team];let n=0;
  while(u.men.length<K.men&&pool.length){const p=war.people[pool.shift()];p.unit=u.id;p.role=K.roles[u.men.length%K.roles.length];u.men.push(p.id);n++;}
  if(u.vehicle)u.vehicle.hp=Math.min(VEHICLE[K.vehicle].hp,u.vehicle.hp+VEHICLE[K.vehicle].hp*.08);
  if(n)W.say(war,u,n+' new crew joined at the depot.');
  return n;
 }
 const pool=war.pool[u.team],depot=W.depotOf(war,u.team);
 let added=0;
 while(u.men.length<K.men&&pool.length){
  if(W.stock(depot,'weapons')<.25&&!u._armed){break;}
  W.take(depot,'weapons',.25);
  const p=war.people[pool.shift()];
  p.unit=u.id;p.role=K.roles[u.men.length%K.roles.length];u.men.push(p.id);added++;
 }
 if(added)W.say(war,u,added+' replacements joined at the depot.');
 return added;
};
/* Raise a new unit from the pool, if there are men and weapons. */
W.raise=function(war     ,team     ,kind     ){
 const K=KINDS[kind],pool=war.pool[team],depot=W.depotOf(war,team);
 if(K.vehicle||pool.length<K.men||W.stock(depot,'weapons')<K.men*.25)return null;
 W.take(depot,'weapons',K.men*.25);
 const men=pool.splice(0,K.men).map((id     )=>war.people[id]);
 men.forEach((p     ,i     )=>p.role=K.roles[i%K.roles.length]);
 const u=W.newUnit(war,team,kind,{x:depot.x+60,y:depot.y+60},W.rng(war.time^0x91),{men,short:true});
 W.news(war,team,'men','A new '+K.label.toLowerCase()+' is formed at the railhead: '+u.name+'.',depot);
 return u;
};

/* How many works-party men are at a works or a site, working it. */
W.crewAt=function(war     ,f     ){
 let n=0;
 for(const u of war.units){
  if(u.team!==f.owner||u.kind!=='works'||u.engaged||u.route)continue;
  const t=u.task;if(!t)continue;
  const at=(t.type==='operate'&&t.facility===f.id)||(t.type==='harvest'&&f.site&&t.site===f.id);
  if(!at)continue;
  if(W.distance(u,f)>250)continue;
  n+=W.fit(war,u)/8*(1-.5*u.fatigue)*(u.hunger>24?.5:1);
 }
 return Math.min(n,1.6);
};

/* ---- carrying out the task --------------------------------------------------------------------------- */

/* Each task says where the unit should be and what it does when it is there. The command (war-command.js)
   decides the tasks; this carries them out. */
W.doTask=function(war     ,u     ,minutes     ){
 const t=u.task||{type:'idle'};
 const K=KINDS[u.kind];
 if(u.engaged){u.route=null;return;}
 const go=(at     ,r      )=>{if(W.arrived(u,at,r||80))return true;if(!u.route||!u.dest||W.distance(u.dest,at)>40){if(u.route===null&&u.dest&&W.distance(u.dest,at)<=40&&W.distance(u,u.dest)<60){t.tried=true;return false;}if(!W.sendTo(war,u,at)){t.failed=(t.failed||0)+1;if(t.failed>3){W.say(war,u,'No way through to '+W.placeName(war,at)+'.');u.task={type:'idle'};}}}return false;};
 switch(t.type){
  case'idle':case'rest':{
   if(t.at&&!W.arrived(u,t.at,150))go(t.at,150);
   break;}
  case'move':{if(go(t.to))u.task=t.then||{type:'idle'};break;}
  case'garrison':{
   if(go(t.at,120)){
    u.dug=Math.min(1,(u.dug||0)+minutes/240);
    /* Men on a position dig, if nothing is dug there. */
    if(K.dig&&u.dug>=1&&!t.dugIn){t.dugIn=true;
     const near=war.structures.some((s     )=>s.team===u.team&&W.distance(s,u)<160&&(s.type==='foxholes'||s.type==='trench'||s.type==='bunker'||s.type==='pillbox'));
     if(!near)W.placeStructure(war,u.team,'foxholes',{x:u.x,y:u.y},{built:1,angle:t.face||0,by:u.id,why:'dug by '+u.name});}
    /* ...and works on any trench, wire or foxholes being built beside it: infantry dig their own line. */
    if(K.dig){const site=war.structures.find((s     )=>s.team===u.team&&s.built<1&&(s.type==='trench'||s.type==='wire'||s.type==='foxholes')&&W.distance(s,u)<300);
     if(site){W.workOn(war,site,W.fit(war,u)*.5*(1-.4*u.fatigue),minutes/60);if(!u.intent||!u.intent.startsWith('Digging'))W.say(war,u,'Digging in: working on the '+W.STRUCTS[site.type].label.toLowerCase()+' beside the post.');break;}}
    if(!u.intent||!u.intent.startsWith('Holding'))W.say(war,u,'Holding at '+W.placeName(war,u)+'.');
   }else u.dug=0;
   break;}
  case'attack':{
   if(t.phase==='stage'){if(go(t.stage,150)){t.ready=true;if(!u.intent||!u.intent.startsWith('Formed'))W.say(war,u,'Formed up at '+W.placeName(war,u)+' for the attack on '+t.name+'.');}}
   else if(t.phase==='assault'){if(go(t.target,90)){/* On the objective with nobody to fight: they hold it while the ground changes hands, still part of the attack. */u.task={type:'garrison',at:{x:t.target.x,y:t.target.y},region:t.region,face:t.face||0,op:t.op};W.say(war,u,'On the objective at '+t.name+'.');}}
   break;}
  case'recon':{
   if(go(t.at,150)){t.looked=(t.looked||0)+minutes;if(t.looked>60){W.say(war,u,'Looked at '+W.placeName(war,t.at)+'; coming back.');u.task={type:'idle'};}}
   break;}
  case'operate':{
   const f=war.facilities.find((f     )=>f.id===t.facility);
   if(!f||f.owner!==u.team){u.task={type:'idle'};break;}
   if(go(f,120)&&(!u.intent||!u.intent.startsWith('Working')))W.say(war,u,'Working the '+f.label.toLowerCase()+' at '+W.townName(war,f.town)+'.');
   break;}
  case'harvest':{
   const s=war.sites[t.site],site=W.mapOf(war).sites[t.site];
   if(!s||s.owner!==u.team){u.task={type:'idle'};break;}
   if(go(site,120)&&(!u.intent||!u.intent.startsWith('Working')))W.say(war,u,'Working the '+W.SITE_KINDS[site.kind].label.toLowerCase()+' at '+site.name+'.');
   break;}
  case'build':{
   const s=war.structures.find((s     )=>s.id===t.structure);
   if(!s||s.built>=1||s.team!==u.team){u.task={type:'idle'};break;}
   const near=s.type==='bridge'?380:140;
   if(go(s,near)||!u.route&&W.distance(u,s)<near+260&&t.tried){
    const men=W.fit(war,u)*(1-.4*u.fatigue);
    const done=W.workOn(war,s,men,minutes/60);
    const needs=W.stillNeeds(s);
    if(done){W.say(war,u,'Finished the '+W.STRUCTS[s.type].label.toLowerCase()+'.');u.task={type:'idle'};}
    else if(Object.keys(needs).length&&s.labour>=W.STRUCTS[s.type].labour*Math.min(...Object.keys(W.STRUCTS[s.type].cost).map(k=>(s.delivered[k]||0)/W.STRUCTS[s.type].cost[k]))-1e-6){
     /* Waiting for the stores. Engineers carry a little themselves from the nearest dump. */
     if(!u.intent||!u.intent.startsWith('Waiting'))W.say(war,u,'Waiting for '+Object.keys(needs).map(k=>W.ITEMS[k].label.toLowerCase()).join(' and ')+' to build the '+W.STRUCTS[s.type].label.toLowerCase()+'.');
    }else if(!u.intent||!u.intent.startsWith('Building'))W.say(war,u,'Building a '+W.STRUCTS[s.type].label.toLowerCase()+' at '+W.placeName(war,s)+'.');
   }
   break;}
  case'haul':{W.doHaul(war,u,t);break;}
  case'refit':{
   const at=t.at?W.storeById(war,t.at):W.depotOf(war,u.team);
   if(!at){u.task={type:'idle'};break;}
   if(go(at,200)){
    W.resupply(war,u);W.evacuate(war,u);W.reinforce(war,u);
    t.rested=(t.rested||0)+minutes;
    const K2=KINDS[u.kind],veh=!K2.vehicle||u.vehicle&&u.vehicle.hp>=VEHICLE[K2.vehicle].hp*.7&&u.vehicle.fuel>=VEHICLE[K2.vehicle].fuel*.8;
    if(u.fatigue<.25&&u.men.length>=Math.max(1,KINDS[u.kind].men*.75)&&veh&&t.rested>(K2.vehicle?60:120)){W.say(war,u,'Refitted and ready.');u.task={type:'idle'};}
    else if(t.rested>36*60){W.say(war,u,'Back from refitting as it is: there is nothing more to be had.');u.task={type:'idle'};}
   }
   break;}
  case'raid':{W.doRaid&&W.doRaid(war,u,t,minutes);break;}
  case'support':{if(go(t.at,200)&&(!u.intent||!u.intent.startsWith('In position')))W.say(war,u,'In position to fire on '+t.name+'.');break;}
  case'escort':{
   const c=W.unit(war,t.convoy);
   if(!c||c.task.type!=='haul'){u.task={type:'idle'};break;}
   if(W.distance(u,c)>120){u.route=null;W.sendTo(war,u,c);}
   break;}
  case'evac':{
   /* A medical team goes to a unit with wounded, takes them, and brings them back. */
   const v=t.unit?W.unit(war,t.unit):null,hub=t.hub?war.structures.find((s     )=>s.id===t.hub):null;
   if(!t.carrying){
    if(hub){if(!hub.casualties||!hub.casualties.length){u.task={type:'idle'};break;}
     if(go(hub,150)){const n=W.takeWounded(war,u,hub,12);W.say(war,u,'Took '+n+' wounded from the '+W.STRUCTS[hub.type].label.toLowerCase()+'.');t.carrying=true;}break;}
    if(!v||!v.wounded.length){u.task={type:'idle'};break;}
    if(go(v,120)){u.wounded.push(...v.wounded);W.say(war,u,'Took '+v.wounded.length+' wounded off '+v.name+'.');v.wounded=[];t.carrying=true;}
   }else{
    const h=war.facilities.filter((f     )=>f.kind==='hospital'&&f.owner===u.team).concat(war.structures.filter((s     )=>s.team===u.team&&s.type==='hospital'&&s.built>=1)).sort((a     ,b     )=>W.distance(a,u)-W.distance(b,u))[0];
    if(!h){u.task={type:'idle'};break;}
    if(go(h,300)){W.evacuate(war,u);u.task={type:'idle'};}
   }
   break;}
 }
};
W.storeById=function(war     ,id     ){
 if(id==null)return null;
 return war.facilities.find((f     )=>f.id===id)||war.structures.find((s     )=>s.id===id)||(typeof id==='string'&&id.startsWith('site:')?war.sites[+id.slice(5)]||null:null);
};
W.storeRef=function(o     ){return o.site?'site:'+o.id:o.id;};
W.storePos=function(war     ,o     ){return o;};
/* A lorry's round: to where the load is, load it; to where it is wanted, unload it. What it carries is in
   its hold (`cargo`), apart from what its crew carry for themselves. */
W.hold=function(u     ){u.cargo=u.cargo||{};return{stock:u.cargo};};
W.cargoOf=function(u     ){let n=0;for(const k in u.cargo||{})n+=u.cargo[k];return n;};
W.doHaul=function(war     ,u     ,t     ){
 const from=W.storeById(war,t.from),to=W.storeById(war,t.to),hold=W.hold(u);
 const reach=(p     )=>W.arrived(u,p,140)||!u.route&&t.tried&&W.distance(u,p)<500;
 const drive=(p     )=>{if(u.route)return;t.tried=true;if(!W.sendTo(war,u,p)){t.fail=(t.fail||0)+1;}};
 if((t.fail||0)>3){
  /* No way through: take what it has to the nearest store it can reach, or give up the job. */
  const d=W.nearestStore(war,u.team,u);
  const dest=W.storeById(war,t.to);
  if(dest){const NR=war._noRoute=war._noRoute||[{},{}];NR[u.team][dest.id]=war.time+6*60;}
  if(W.cargoOf(u)>0&&d&&t.to!==d.id&&!t.diverted){t.diverted=true;t.to=d.id;t.phase='deliver';t.fail=0;W.say(war,u,'No way through; taking the load to '+W.placeName(war,d)+'.');return;}
  if(W.cargoOf(u)>0&&d){for(const k in u.cargo){W.add(d,k,u.cargo[k]);}u.cargo={};}
  W.say(war,u,'No way through; job abandoned.');u.task={type:'idle'};return;
 }
 if(t.phase==='load'){
  if(!from||from.owner!=null&&from.owner!==u.team&&from.team==null||from.team!=null&&from.team!==u.team){u.task={type:'idle'};return;}
  if(reach(from)){
   const K=KINDS[u.kind];let room=(K.cargo||0)-W.cargoOf(u);
   for(const k in t.items){if(room<=0)break;const g=W.take(from,k,Math.min(room,t.items[k]-W.stock(hold,k)));if(g>0){W.add(hold,k,g);room-=g;}}
   const got=W.cargoOf(u);
   if(got<.5){W.say(war,u,'Nothing to load at '+W.placeName(war,from)+'.');u.task={type:'idle'};return;}
   t.phase='deliver';t.loaded=got;u.route=null;
   W.say(war,u,'Loaded '+Math.round(got)+' crates at '+W.placeName(war,from)+'; on the road to '+(to?W.placeName(war,to):'the front')+'.');
   t.tried=false;
   /* Fuel while it is at a store. */
   if(u.vehicle){const want=VEHICLE[KINDS[u.kind].vehicle].fuel-u.vehicle.fuel;if(want>.3&&from.stock)u.vehicle.fuel+=W.take(from,'fuel',want);}
  }else drive(from);
 }else if(t.phase==='deliver'){
  if(!to||to.team!=null&&to.team!==u.team||to.owner!=null&&to.team==null&&to.owner!==u.team){
   /* Where it was going is gone or taken: back to the depot with it. */
   const d=W.depotOf(war,u.team);if(!d){u.task={type:'idle'};return;}
   t.to=d.id;W.say(war,u,'Its destination is lost; taking the load back to the depot.');return;
  }
  if(reach(to)){
   let n=0;
   for(const k in u.cargo||{}){const m=Math.min(W.stock(hold,k),to.type?W.room(to):Infinity);if(m>0){W.take(hold,k,m);W.add(to,k,m);n+=m;}}
   if(!t.diverted)war.stats.delivered[u.team]+=n;
   const took=W.takeWounded(war,u,to,6);
   W.say(war,u,'Delivered '+Math.round(n)+' crates to '+(to.type?W.STRUCTS[to.type].label.toLowerCase():to.label?to.label.toLowerCase():'the yard')+' at '+W.placeName(war,to)+'.'+(took?' Took '+took+' wounded aboard.':''));
   W.memoryConvoy&&W.memoryConvoy(war,u,t,true);
   if(u.vehicle){const want=VEHICLE[KINDS[u.kind].vehicle].fuel-u.vehicle.fuel;if(want>.3&&to.stock)u.vehicle.fuel+=W.take(to,'fuel',want);}
   u.task={type:'idle'};
  }else drive(to);
 }else u.task={type:'idle'};
};
})(typeof globalThis!=='undefined'?globalThis:this);
