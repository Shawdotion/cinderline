/* GENERATED from src/war-home.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Air & Home Front 4.1 — the towns, the people in them, and each side's headquarters.

   In The War 4.0 a town was a circle with a name and an owner, and the works in a city were run by
   soldiers. A war is fought by people who are mostly not soldiers. Every town now has a population —
   about four thousand in a city, two thousand in the works town, a thousand in a town, two hundred and
   fifty in a village — and every one of them is a person with a name, an age, a home in one of the
   town's houses, and a job, with the hours that job is worked:

     THE WORKS      the steelworks, the arms works, the refinery: hundreds of hands a shift each, by day
                    and in the evening and some through the night. They run on the town's labour and
                    on the soldiers' works parties together, and run slow without either.
     THE LAND       farmers on the fields round every village and town: the food the towns eat.
     THE PITS       miners, quarrymen and oil hands at the sites near a town.
     THE TOWN       the railway, the hospital's nurses, shops, bakers, the schools, the fire brigade.
     THE OTHERS     children, the old, and the men called up.

   What happens to a town happens to them, by name:

     THE DRAFT      the men the army calls up come out of the towns, out of the works and off the land:
                    a side that drafts hard has fewer hands making rounds.
     FOOD           a town eats what its fields grow and what its side can send it; cut off, it
                    eats what it has, and then it goes hungry, and hungry people work slowly and die.
     FIGHTING       a fight in the streets, shells on the houses: houses fall, people are killed and
                    hurt, and the rest take to the roads — refugees, on foot, towards their own side.
     OCCUPATION     a town taken is not a town that works for its new masters: what it makes it makes
                    slowly and badly, and when it is angry enough it fights back — a dump fired, a
                    lorry burned on the road, the works sabotaged.
     SIEGE          a town whose side can no longer reach it is besieged: no trains, no food, the
                    besiegers' mortars on it.

   And each side has a HEADQUARTERS behind its city: the command bunker its staff work in, barracks
   where the drafted men sleep, a training ground where they become soldiers before they join a unit
   (and where the specialists are made — snipers, engineers, the special teams), a research
   laboratory, a vehicle workshop that mends what is brought back and recovers what was knocked out,
   and, when the enemy comes near, wire and trenches and guns round all of it. Lose it, and the staff
   decides late, the courses stop, the workshop stops.

   Deterministic, and cheap: the people are made from the seed when they are asked for, and only what
   has happened to them is saved. */
(function(root){
'use strict';
const W=root.CinderWar;
if(!W)return;
const clamp=W.clamp,h2=W.hash2;

const HOME     ={
 pop:{city:4200,works:2200,town:1100,village:260},
 /* Hands a works employs over its shifts, and the trades. */
 staff:{steelworks:420,cementworks:260,refinery:220,chemworks:240,arms:520,supplyworks:280,garage:320,depot:180,hospital:160},
 trade:{steelworks:'steelworker',cementworks:'cement hand',refinery:'refinery hand',chemworks:'chemist',arms:'munitions worker',
  supplyworks:'fitter',garage:'mechanic',depot:'railwayman',hospital:'nurse'},
 siteStaff:{farm:150,coal:90,quarry:80,salvage:70,oil:60,sulfur:60,timber:70},
 siteTrade:{farm:'farmer',coal:'miner',quarry:'quarryman',salvage:'scrap dealer',oil:'oil hand',sulfur:'sulphur miner',timber:'woodsman'},
 /* How much of a works' crew a full town staff is worth, beside the soldiers' works parties. */
 civilCrew:.9,
 occupiedWork:.35,
 /* Food: person-days a farmer grows a day; what a side's home sends, as a share of its towns' needs. */
 farmerFeeds:5.2,homeFood:.35,foodMax:45,
 refugeeShare:{fight:.08,taken:.3},refugeeSpeed:45,      // metres a minute on the roads: walking, with everything
 draftPerDay:{light:6,standard:9,heavy:14},
 /* Training: days on the course, the training it is worth, how many at once. */
 course:{basic:{days:4,gain:.12,label:'Basic training'},sniper:{days:6,gain:.08,label:'Sniper course'},
  sf:{days:8,gain:.1,label:'Special forces selection',pass:.35},engineer:{days:5,gain:.06,label:'Engineer course'},
  aircrew:{days:10,gain:.08,label:'Aircrew conversion'}},
 trainingPlaces:80,
 repairPerHour:22,recoverAfter:10*60,
 hqRadius:420
};
W.HOME=HOME;

/* ---- research: what a laboratory can give a side, and what it costs ---------------------------------- */

const TECH     ={
 dressings:{label:'Better field dressings',days:3,cost:{medical:6,timber:2},effect:'Wounded men die a third less often on the way back.'},
 radio:{label:'Radio relays',days:4,cost:{steel:6,explosive:1},effect:'Reports reach the staff in half the time; command posts reach half as far again.'},
 bunkers:{label:'Reinforced concrete',days:4,cost:{concrete:10,steel:6},effect:'Bunkers and pillboxes are a third stronger and decay more slowly.'},
 mines:{label:'Mine detectors',days:3,cost:{steel:5},effect:'An attack loses half as many men to mines.'},
 rockets:{label:'Better anti-tank rockets',days:5,cost:{steel:6,explosive:4},effect:'Anti-tank teams kill armour forty per cent more often.'},
 armour:{label:'Composite armour',days:6,cost:{steel:14},effect:'Vehicles take a quarter less damage.'},
 night:{label:'Night sights',days:5,cost:{steel:4,explosive:1},effect:'Fighting and seeing at night are less hampered.'},
 engines:{label:'Better engines',days:4,cost:{steel:8,fuel:6},effect:'Vehicles burn a fifth less fuel and go a tenth faster.'},
 production:{label:'Production lines',days:5,cost:{steel:10},effect:'The works turn out a sixth more.'},
 farming:{label:'Tractors and fertiliser',days:4,cost:{steel:6,fuel:4},effect:'The fields feed a quarter more people.'},
 cement:{label:'Better cement',days:3,cost:{stone:6,coal:4},effect:'The cement works turn out a quarter more.'},
 medicine:{label:'Field surgery',days:4,cost:{medical:8},effect:'The wounded mend in hospital in two thirds of the time.'},
 aa:{label:'Air-defence radar',days:5,cost:{steel:8,explosive:2},effect:'Anti-aircraft fire hits half as often again.'},
 aircraft:{label:'Aircraft maintenance',days:4,cost:{steel:6,fuel:6},effect:'Aircraft are turned round and back in the air in two thirds of the time.'}
};
W.TECH=TECH;
W.tech=function(war     ,team     ,key     ){return!!(war.research&&war.research[team]&&war.research[team].done&&war.research[team].done[key]);};

/* ---- the people ----------------------------------------------------------------------------------------- */

const FEMALE=['Anna','Maria','Elena','Sofia','Clara','Ingrid','Marta','Helene','Lena','Greta','Irene','Rosa','Agnes','Eva','Nadia','Vera',
 'Olga','Lucia','Hanna','Margit','Edith','Ilse','Mira','Petra','Sara','Teresa','Ada','Bettina','Carla','Dora','Elise','Freya','Gisela',
 'Ines','Jana','Katya','Liesel','Mina','Nora','Paula','Ruth','Selma','Tilde','Ursula','Wanda','Yvonne','Zora','Aline','Brigid','Celine'];
/* A town's people are made from the seed when somebody looks: person `i` of town `t` is always the same
   person. Only what has happened to him is kept (`fates`). */
function citizenRng(war     ,t     ,i     ){let s=(Math.imul(war.seed^0x5ca1ab1e,31)+Math.imul(t+1,0x9e3779b1)+Math.imul(i+1,0x85ebca6b))>>>0;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
W.townPop=function(war     ,t     ){const T=W.mapOf(war).towns[t];return HOME.pop[T.kind]||HOME.pop.village;};
/* The jobs a town has, by the works in it and the land and pits round it. */
W.jobPlan=function(war     ,t     ){
 war._jobs=war._jobs||{};
 const key=t+':'+(war.towns[t].owner)+':'+Math.floor(war.time/1440);
 const c=war._jobs[t];if(c&&c.key===key)return c.plan;
 const map=W.mapOf(war),T=map.towns[t],pop=W.townPop(war,t);
 const plan=[];
 for(const f of war.facilities)if(f.town===t&&HOME.staff[f.kind])plan.push({job:HOME.trade[f.kind],place:'facility',ref:f.id,slots:HOME.staff[f.kind]*(T.kind==='city'?1:T.kind==='works'?.85:.5)});
 for(const s of map.sites){
  const d=Math.hypot(s.x-T.x,s.y-T.y);if(d>3200)continue;
  /* The nearest town works a site; a site nearer another town is that town's. */
  if(map.towns.some((o     )=>o!==T&&Math.hypot(s.x-o.x,s.y-o.y)<d))continue;
  plan.push({job:HOME.siteTrade[s.kind],place:'site',ref:s.id,slots:HOME.siteStaff[s.kind]*(T.kind==='village'?.5:1)});
 }
 const working=pop*.62;
 const fields=T.kind==='city'?.04:T.kind==='works'?.06:T.kind==='town'?.22:.45;
 plan.push({job:'farmer',place:'fields',ref:t,slots:working*fields});
 plan.push({job:'shopkeeper',place:'town',ref:t,slots:working*.06},{job:'clerk',place:'town',ref:t,slots:working*.04},
  {job:'teacher',place:'school',ref:t,slots:working*.025},{job:'baker',place:'town',ref:t,slots:working*.02},
  {job:'carter',place:'town',ref:t,slots:working*.03},{job:'fireman',place:'town',ref:t,slots:working*.012});
 let total=0;for(const p of plan)total+=p.slots;
 /* More jobs than hands: every trade gets its share of the hands there are. */
 const k=total>working?working/total:1;
 for(const p of plan)p.slots=Math.round(p.slots*k);
 war._jobs[t]={key,plan};
 return plan;
};
/* Person `i` of town `t`. */
W.citizen=function(war     ,t     ,i     ){
 const r=citizenRng(war,t,i);
 const T=W.mapOf(war).towns[t];
 const a=r();
 const age=a<.24?Math.floor(r()*18):a<.6?18+Math.floor(r()*23):a<.88?41+Math.floor(r()*24):65+Math.floor(r()*25);
 const female=r()<.5;
 const first=female?FEMALE[Math.floor(r()*FEMALE.length)]:(root.CinderNames?root.CinderNames.FIRST[Math.floor(r()*root.CinderNames.FIRST.length)]:'Jan');
 const last=root.CinderNames?root.CinderNames.LAST[Math.floor(r()*root.CinderNames.LAST.length)]:'Novak';
 let job=age<6?'child':age<18?'pupil':age>=65?'retired':null,place=null,ref=null;
 if(!job){
  const plan=W.jobPlan(war,t);let total=0;for(const p of plan)total+=p.slots;
  const pop=W.townPop(war,t),working=pop*.62;
  let x=r()*working;
  for(const p of plan){if(x<p.slots){job=p.job;place=p.place;ref=p.ref;break;}x-=p.slots;}
  if(!job)job=female?'at home':'labourer';
 }
 const shift=place==='facility'?['day','day','evening','night'][Math.floor(r()*4)]:job==='farmer'?'land':job==='pupil'?'school':place?'day':'none';
 const fate=war.towns[t].fates&&war.towns[t].fates[i];
 return{town:t,index:i,name:first+' '+last,age,female,job,place,ref,shift,home:Math.floor(r()*1e6),fate:fate||null,
  townName:T.name};
};
/* What became of person `i`: K killed, W wounded, F fled, D drafted, S starved. */
function fate(war     ,t     ,i     ,f     ,how      ){
 const T=war.towns[t];T.fates=T.fates||{};
 if(T.fates[i]&&T.fates[i][0]==='K')return;
 T.fates[i]=f+(how?':'+how:'');
 /* The record is of people, not of a ledger: the oldest fates are forgotten when it grows long. */
 const keys=Object.keys(T.fates);if(keys.length>240)delete T.fates[keys[0]];
}
/* Somebody in the town, not already dead or gone — `pred` for who. */
function pick(war     ,t     ,r     ,pred     ,tries      ){
 const pop=W.townPop(war,t),T=war.towns[t];
 for(let k=0;k<(tries||40);k++){
  const i=Math.floor(r()*pop);if(T.fates&&T.fates[i])continue;
  const c=W.citizen(war,t,i);if(!pred||pred(c))return c;
 }
 return null;
}
W.townNews=function(war     ,t     ,text     ){const T=war.towns[t];T.log=T.log||[];T.log.unshift({t:war.time,text});if(T.log.length>14)T.log.length=14;};

/* ---- setting it up --------------------------------------------------------------------------------- */

W.setupHome=function(war     ){
 const map=W.mapOf(war);
 for(const T of war.towns){
  const g=map.towns[T.id];
  T.pop=HOME.pop[g.kind]||HOME.pop.village;T.homes=T.pop;
  T.food=g.kind==='city'?14:g.kind==='town'?18:24;T.morale=.62;T.health=1;
  T.dead=0;T.wounded=0;T.fled=0;T.arrived=0;T.drafted=0;T.orig=T.owner;T.besieged=null;T.fates={};T.log=[];T.strike=0;
  T.damage=T.damage||0;
 }
 war.refugees=[];
 war.wrecks=[];
 war.research=[{current:null,done:{},log:[]},{current:null,done:{},log:[]}];
 war.recruits=[[],[]];
 war.hq=[0,1].map(team=>makeHQ(war,team));
 war.home={version:1};
};
/* The headquarters: behind the city, on dry ground, with its buildings laid out round the command bunker. */
function makeHQ(war     ,team     ){
 const map=W.mapOf(war),city=map.towns.find((t     )=>t.capital===team);
 const dir=team?1:-1;
 let at=null;
 for(let k=0;k<30&&!at;k++){
  const p={x:city.x+dir*(city.radius+900+k*60),y:city.y+((k%5)-2)*220};
  if(p.x<400||p.x>map.w-400)continue;
  const c=map.coverAt(p.x,p.y);if(c===W.COVER.WATER||c===W.COVER.MARSH)continue;
  at=p;
 }
 at=at||{x:city.x+dir*(city.radius+700),y:city.y};
 const B=(kind     ,dx     ,dy     ,w     ,d     ,label     )=>({kind,x:Math.round(at.x+dx*dir),y:Math.round(at.y+dy),w,d,label,hp:100});
 return{team,x:Math.round(at.x),y:Math.round(at.y),region:map.regionAt(at.x,at.y),
  buildings:{
   command:B('command',0,0,34,22,'Command bunker'),
   barracks:B('barracks',-150,-120,90,40,'Barracks'),
   training:B('training',190,-170,240,150,'Training ground and range'),
   research:B('research',-190,140,60,40,'Research laboratory'),
   workshop:B('workshop',170,150,110,60,'Vehicle workshop and motor pool'),
   stores:B('stores',20,190,70,40,'Quartermaster\'s stores'),
   signals:B('signals',-60,-40,20,14,'Signals')
  },
  courses:[],workshop:[],built:0,lost:null,alert:0};
}
/* Older wars: everything this file adds, made the same way it would have been at the start. */
W.MIGRATIONS.push((war     )=>{if(!war.home)W.setupHome(war);});
const baseNewWar=W.newWar;
W.newWar=function(opts     ){const war=baseNewWar(opts);W.setupHome(war);return war;};

/* ---- the works: the town's hands as well as the soldiers' ------------------------------------------- */

/* How many of a works' or a site's hands are at it this hour, as a share of a full crew. */
W.civilCrew=function(war     ,o     ){
 if(!war.home)return 0;
 const map=W.mapOf(war);
 let t=null,slots=0;
 if(o.site){
  const s=map.sites[o.id];
  for(const T of map.towns){const plan=W.jobPlan(war,T.id);const p=plan.find((p     )=>p.place==='site'&&p.ref===o.id);if(p){t=T.id;slots=p.slots;break;}}
  if(t==null)return 0;
  void s;
 }else if(o.town!=null&&HOME.staff[o.kind]){
  t=o.town;const p=W.jobPlan(war,t).find((p     )=>p.place==='facility'&&p.ref===o.id);slots=p?p.slots:0;
 }else return 0;
 const T=war.towns[t];if(!T||!(slots>0))return 0;
 const owner=o.site?o.owner:o.owner;
 if(T.owner!==owner)return 0;                 // the town and the works are on different sides of the line
 const full=o.site?HOME.siteStaff[map.sites[o.id].kind]:HOME.staff[o.kind];
 /* The hands there are: the town's people less its dead, its fled and its drafted, in proportion. */
 const left=clamp(T.pop/Math.max(1,T.homes||T.pop),0,1);
 const shift=W.shiftShare(war,o.site?'land':'works');
 const eff=(.35+.65*T.morale)*T.health*(T.food>2?1:.5+T.food/4)*(T.occupied?HOME.occupiedWork:1)*(T.strike>0?.1:1)*(o.hp!=null?clamp(o.hp/100,0,1):1);
 return clamp(slots/Math.max(1,full)*left*shift*eff*HOME.civilCrew,0,1.2);
};
/* How much of a working day this hour is: the works run three shifts thin at night; the land is worked
   in daylight. */
W.shiftShare=function(war     ,kind     ){
 const h=Math.floor(war.time%1440/60);
 if(kind==='land')return h>=6&&h<19?1:0;
 return h>=7&&h<15?1:h>=15&&h<23?.8:.45;
};
const baseCrewAt=W.crewAt;
W.crewAt=function(war     ,f     ){
 const soldiers=baseCrewAt(war,f);
 const civil=W.civilCrew(war,f);
 return Math.min(1.6,soldiers+civil)*(f._boost||1);
};
/* The production lines a laboratory gives a side make its works turn out more: for the hour of
   production, each of its works counts as that much more crew. */
const baseProduce=W.produce;
W.produce=function(war     ,hours     ){
 const boosted=[];
 for(const f of war.facilities){
  if(f.owner<0)continue;
  const k=(W.tech(war,f.owner,'production')?1/.85:1)*(f.kind==='cementworks'&&W.tech(war,f.owner,'cement')?1.25:1);
  if(k!==1){f._boost=k;boosted.push(f);}
 }
 try{baseProduce(war,hours);}finally{for(const f of boosted)delete f._boost;}
};

/* ---- the draft: out of the towns ------------------------------------------------------------------- */

/* The men the army calls up come from the side's towns — the capital first — and each is a named man with
   a trade he leaves behind: a hand fewer at the works. */
W.drafts=function(war     ){
 const r=W.rng(war.seed^Math.floor(war.time));
 for(const team of [0,1]){
  const D=war.draft[team];
  const want=Math.min(HOME.draftPerDay[war.scale]||9,D.limit-D.arrived);
  let n=0;
  const towns=war.towns.filter((T     )=>T.owner===team&&!T.occupied&&!T.besieged).sort((a     ,b     )=>(b.pop-b.drafted*3)-(a.pop-a.drafted*3));
  for(let k=0;k<want;k++){
   const T=towns[k%Math.max(1,towns.length)];
   let c=null;
   if(T&&war.home)c=pick(war,T.id,r,(x     )=>!x.female&&x.age>=18&&x.age<=40&&x.place!=='facility'||!x.female&&x.age>=18&&x.age<=40&&r()<.35,60);
   const p=W.newPerson(war,team,'RIFLE',r,false);
   if(c){p.name=c.name;p.home=T.id;p.citizen=c.index;p.trade=c.job;fate(war,T.id,c.index,'D');T.pop=Math.max(0,T.pop-1);T.drafted++;}
   /* A recruit, not yet a soldier: he goes to the training ground first. */
   if(war.home&&hqUsable(war,team,'training')){p.state='TRAINING';(war.recruits[team]=war.recruits[team]||[]).push({id:p.id,course:'basic',until:war.time+HOME.course.basic.days*1440});}
   else war.pool[team].push(p.id);
   n++;
  }
  D.arrived+=n;
  if(n>0&&W.day(war)%3===1)W.news(war,team,'men',n+' men called up from the towns; '+(war.recruits?war.recruits[team].length:0)+' in training, '+war.pool[team].length+' trained and waiting for a unit.');
 }
};
function hqUsable(war     ,team     ,b     ){const H=war.hq&&war.hq[team];if(!H||H.lost)return false;const B=H.buildings[b];return!!B&&B.hp>25;}
W.hqUsable=hqUsable;

/* ---- the hour and the day --------------------------------------------------------------------------- */

const baseTick=W.tick;
W.tick=function(war     ){
 baseTick(war);
 if(war.result||!war.home)return;
 const m=war.time;
 if(m%10===0)W.moveRefugees(war,10);
 if(m%60===0)W.homeHour(war);
 if(m%1440===5*60)W.homeDay(war);
};

W.homeHour=function(war     ){
 const map=W.mapOf(war);
 /* Who holds the HQ's ground. */
 for(const H of war.hq){
  const own=war.regions[H.region].owner;
  if(own!==H.team&&own>=0&&!H.lost){H.lost=war.time;W.news(war,null,'ground','The headquarters of '+W.TEAMS[H.team].name+' at '+W.placeName(war,H)+' has been overrun.',H);}
  else if(own===H.team&&H.lost){H.lost=null;W.news(war,null,'ground',W.TEAMS[H.team].name+' has its headquarters back.',H);}
  /* The enemy near it: the staff is on alert, and will dig. */
  const near=war.units.filter((u     )=>u.team!==H.team&&!u.gone&&W.combatant(u)&&W.distance(u,H)<6000).length;
  H.alert=near;
 }
 W.recover(war);
 W.repairVehicles(war,1);
 W.civiliansUnderFire(war);
 /* Strikes wear off. */
 for(const T of war.towns)if(T.strike>0)T.strike=Math.max(0,T.strike-1);
};

W.homeDay=function(war     ){
 const map=W.mapOf(war);
 W.trainDay(war);
 W.researchDay(war);
 W.foodDay(war);
 for(const T of war.towns){
  const g=map.towns[T.id];
  T.occupied=T.orig!=null&&T.orig>=0&&T.owner>=0&&T.owner!==T.orig;
  /* Cut off from its own side's railhead: besieged. */
  const cut=T.owner>=0&&war.inSupply&&!war.inSupply[T.owner][g.region];
  if(cut&&!T.besieged){T.besieged=war.time;W.news(war,null,'siege',g.name+' is cut off: '+(T.owner>=0?W.TEAMS[T.owner].name:'nobody')+' can no longer reach it.',g);W.townNews(war,T.id,'The roads out are cut. The town is under siege.');}
  else if(!cut&&T.besieged){W.news(war,null,'siege','The siege of '+g.name+' is lifted after '+Math.round((war.time-T.besieged)/1440)+' days.',g);T.besieged=null;}
  /* Heart. */
  let target=T.occupied?.25:.6;
  if(T.food<3)target-=.25;
  if(T.besieged)target-=.15;
  target-=clamp(T.damage*.4,0,.3);
  T.morale=clamp(T.morale+(target-T.morale)*.25,0,1);
  /* Angry, it stops work; occupied and angry, it fights. */
  if(T.morale<.28&&!T.occupied&&h2(T.id,Math.floor(war.time/1440),0x57)<.3){T.strike=10;W.townNews(war,T.id,'The works are out on strike: hungry, frightened, and done with it.');W.news(war,T.owner,'home','Strike at '+g.name+'.',g);}
  if(T.occupied&&T.morale<.35)W.partisans(war,T);
  /* The health of a town follows its food and its damage. */
  T.health=clamp(T.health+(T.food>3?.04:-.08)-T.damage*.01,.3,1);
 }
};

/* ---- food ---------------------------------------------------------------------------------------------- */

W.foodDay=function(war     ){
 const map=W.mapOf(war);
 const grown=[0,0],eaten=[0,0];
 for(const T of war.towns){
  if(T.owner<0)continue;
  const plan=W.jobPlan(war,T.id);
  let farmers=0;for(const p of plan)if(p.job==='farmer')farmers+=p.slots;
  const left=clamp(T.pop/Math.max(1,T.homes||T.pop),0,1);
  const fighting=war.engagements.some((e     )=>!e.done&&Math.hypot(e.x-map.towns[T.id].x,e.y-map.towns[T.id].y)<map.towns[T.id].radius+1500);
  T._grown=farmers*left*HOME.farmerFeeds*(W.tech(war,T.owner,'farming')?1.25:1)*(fighting?.4:1)*(T.occupied?.6:1);
  grown[T.owner]+=T._grown;eaten[T.owner]+=T.pop;
 }
 /* What the side can share out: what its towns grow, and some from home, to the towns it can reach. */
 for(const team of [0,1]){
  const reach=war.towns.filter((T     )=>T.owner===team&&!T.besieged);
  const pool=grown[team]-reach.reduce((s     ,T     )=>s+0,0)+eaten[team]*HOME.homeFood;
  const need=reach.reduce((s     ,T     )=>s+T.pop,0)||1;
  const share=pool/need;                         // person-days per person
  for(const T of war.towns){
   if(T.owner!==team)continue;
   const day=T.besieged?(T._grown||0)/Math.max(1,T.pop):share;
   T.food=clamp(T.food+day-1,0,HOME.foodMax);
   if(T.food<=0){
    /* Hunger kills the old and the very young first. */
    const r=W.rng(war.seed^T.id*977^Math.floor(war.time/1440));
    const n=Math.max(1,Math.round(T.pop*.002));
    for(let k=0;k<n;k++){const c=pick(war,T.id,r,(x     )=>x.age>65||x.age<6);if(c){fate(war,T.id,c.index,'S');T.pop--;T.dead++;}}
    if(!T._hungry){T._hungry=true;W.townNews(war,T.id,'There is no food left. People are dying of hunger.');W.news(war,null,'siege','People are starving in '+map.towns[T.id].name+'.',map.towns[T.id]);}
   }else T._hungry=false;
  }
 }
};

/* ---- fighting in and over towns ------------------------------------------------------------------------ */

/* Every hour: the fights that are in a town, and the mortars firing on it, kill and hurt its people,
   knock its houses down, and send people onto the roads. */
W.civiliansUnderFire=function(war     ){
 const map=W.mapOf(war);
 for(const e of war.engagements){
  if(e.done&&war.time-e.end>60)continue;
  for(const g of map.towns){
   const d=Math.hypot(e.x-g.x,e.y-g.y);if(d>g.radius+250)continue;
   const T=war.towns[g.id];
   const heavy=(e.sides[0].rounds+e.sides[1].rounds)>4000||war.units.some((u     )=>u.firing===e.id&&u.kind==='mortar');
   const r=W.rng(war.seed^g.id*131^Math.floor(war.time/60));
   T.damage=clamp(T.damage+(heavy?.012:.004),0,.95);
   const k=Math.max(0,Math.round(T.pop*(heavy?.0035:.0012)*(1+r())));
   for(let j=0;j<k;j++){const c=pick(war,g.id,r,null);if(!c)break;if(r()<.35){fate(war,g.id,c.index,'K','in the fighting');T.pop--;T.dead++;}else{fate(war,g.id,c.index,'W','in the fighting');T.wounded++;}}
   if(k>0&&!e._civNews){e._civNews=true;const c=pick(war,g.id,r,null);
    W.townNews(war,g.id,(c?c.name+', '+c.age+', '+jobPhrase(c)+', is among the '+k+' people hurt or killed':'People are being killed')+' as the fighting reaches the streets.');}
   /* People take to the roads. */
   if(!e._fled){e._fled=true;W.flee(war,g.id,HOME.refugeeShare.fight*(heavy?1.6:1),'the fighting');}
  }
 }
};
function jobPhrase(c     ){
 return c.job==='child'?'a child':c.job==='pupil'?'a schoolchild':c.job==='retired'?'retired':c.job==='at home'?'at home with her children':
  c.place==='facility'?'a '+c.job+' at the works':'a '+c.job;
}
W.jobPhrase=jobPhrase;
/* A share of a town's people leave for the nearest town their own side holds. */
W.flee=function(war     ,t     ,share     ,why     ){
 const map=W.mapOf(war),T=war.towns[t],g=map.towns[t];
 /* People leave in a wave, not in a trickle with every shot: one column from a town in six hours. */
 if(T.lastFled!=null&&war.time-T.lastFled<6*60&&share<HOME.refugeeShare.taken)return null;
 const n=Math.round(T.pop*clamp(share,0,.7));if(n<5)return null;
 T.lastFled=war.time;
 const side=T.orig>=0?T.orig:T.owner;
 let best=null,bd=Infinity;
 for(const o of map.towns){if(o.id===t)continue;const O=war.towns[o.id];if(O.owner!==side||O.besieged)continue;const d=Math.hypot(o.x-g.x,o.y-g.y);if(d<bd){bd=d;best=o;}}
 if(!best)return null;
 T.pop-=n;T.fled+=n;
 const r=W.rng(war.seed^t*313^war.time);
 for(let k=0;k<Math.min(n,30);k++){const c=pick(war,t,r,null);if(c)fate(war,t,c.index,'F',best.name);}
 const rt=W.route(war,g,best,'foot',{});
 const col={id:W.id(war,'C'),from:t,to:best.id,n,x:g.x,y:g.y,route:rt?rt.points:[{x:best.x,y:best.y}],i:0,since:war.time,why,side};
 war.refugees.push(col);
 W.townNews(war,t,n+' people have left for '+best.name+' because of '+why+'.');
 W.news(war,side,'home',n+' refugees from '+g.name+' are on the road to '+best.name+'.',g);
 return col;
};
W.moveRefugees=function(war     ,minutes     ){
 const map=W.mapOf(war);
 for(const c of war.refugees){
  let left=HOME.refugeeSpeed*minutes;
  while(left>0&&c.i<c.route.length){const p=c.route[c.i],d=Math.hypot(p.x-c.x,p.y-c.y);if(d<=left){c.x=p.x;c.y=p.y;c.i++;left-=d;}else{c.x+=(p.x-c.x)/d*left;c.y+=(p.y-c.y)/d*left;left=0;}}
  if(c.i>=c.route.length){
   const T=war.towns[c.to];
   if(T.owner===c.side){T.pop+=c.n;T.arrived+=c.n;T.food=Math.max(0,T.food-c.n/Math.max(1,T.pop)*T.food*.5);W.townNews(war,c.to,c.n+' refugees from '+map.towns[c.from].name+' have arrived, with nothing.');}
   c.done=true;
  }
 }
 war.refugees=war.refugees.filter((c     )=>!c.done);
};
/* An occupied town fights back: a dump fired, a works sabotaged, a lorry burned. */
W.partisans=function(war     ,T     ){
 const map=W.mapOf(war),g=map.towns[T.id],occ=T.owner;
 const r=W.rng(war.seed^T.id*7919^Math.floor(war.time/1440));
 if(r()>.45)return;
 const dump=war.structures.find((s     )=>s.team===occ&&s.type==='dump'&&s.built>=1&&W.distance(s,g)<3000);
 const works=war.facilities.find((f     )=>f.owner===occ&&f.town===T.id);
 const lorry=war.units.find((u     )=>u.team===occ&&u.kind==='lorry'&&!u.gone&&!u.engaged&&W.distance(u,g)<3500);
 const c=pick(war,T.id,r,(x     )=>x.age>=17&&x.age<60);
 let text=null;
 if(dump&&r()<.4){let burned=0;for(const k in dump.stock){const n=dump.stock[k]*.25;W.take(dump,k,n);burned+=n;}text='Partisans from '+g.name+' fired the dump at '+W.placeName(war,dump)+': '+Math.round(burned)+' crates burned.';}
 else if(works&&r()<.6){works.hp=Math.max(10,works.hp-15);works.progress=0;text='Sabotage at the '+works.label.toLowerCase()+' in '+g.name+'.';}
 else if(lorry){lorry.vehicle.hp=Math.max(0,lorry.vehicle.hp-35);if(lorry.vehicle.hp<=0){lorry.gone=true;lorry.vehicle.hp=0;}text='Partisans shot up '+lorry.name+' on the road near '+g.name+'.';}
 if(!text)return;
 war.stats.partisans=war.stats.partisans||[0,0];war.stats.partisans[1-occ]++;
 W.news(war,null,'sabotage',text,g);
 /* Reprisals: the occupier takes it out on the town. */
 if(c&&r()<.5){fate(war,T.id,c.index,'K','shot in reprisal');T.pop--;T.dead++;W.townNews(war,T.id,c.name+', '+c.age+', was shot by the occupiers after '+(text.split(':')[0].toLowerCase())+'.');}
};
/* A town that changes hands: many of its people go before the new masters arrive. */
const baseTerritory=W.updateTerritory;
W.updateTerritory=function(war     ,first     ){
 const before=war.towns?war.towns.map((t     )=>t.owner):[];
 baseTerritory(war,first);
 if(first||!war.home)return;
 war.towns.forEach((T     ,i     )=>{
  if(before[i]!==T.owner&&T.owner>=0&&before[i]>=0){
   const g=W.mapOf(war).towns[i];
   W.flee(war,i,T.orig===before[i]?HOME.refugeeShare.taken:.06,g.name+' changing hands');
   T.occupied=T.orig>=0&&T.owner!==T.orig;
   W.townNews(war,i,T.occupied?'The town is taken by '+W.TEAMS[T.owner].name+'.':'The town is liberated by '+W.TEAMS[T.owner].name+'.');
   if(!T.occupied)T.morale=clamp(T.morale+.25,0,1);
  }
 });
};

/* ---- the headquarters: courses, the laboratory, the workshop ------------------------------------------ */

/* Every morning the courses move on: recruits who have done their basic training become soldiers in the
   pool, and the specialist courses turn out their specialists. */
W.trainDay=function(war     ){
 for(const team of [0,1]){
  const R=war.recruits[team]||(war.recruits[team]=[]);
  const usable=hqUsable(war,team,'training');
  const keep=[];
  for(const rc of R){
   const p=war.people[rc.id];if(!p||p.state==='DEAD'){continue;}
   if(!usable){
    /* No training ground: they go to the units as they are. */
    p.state='FIT';war.pool[team].push(p.id);continue;
   }
   if(war.time>=rc.until){
    const C=HOME.course[rc.course]||HOME.course.basic;
    p.training=+clamp(p.training+C.gain,0,.95).toFixed(3);p.state='FIT';
    p.courses=(p.courses||[]).concat(rc.course);
    if(rc.course==='sf'){
     /* Selection: most do not pass. */
     const ok=h2(p.id.length,Math.floor(war.time),0x5f)<(C.pass||.35)+p.training*.3;
     if(ok){p.qualified=(p.qualified||[]).concat('sf');p.role='SCOUT';}
    }
    if(rc.course==='sniper'){p.qualified=(p.qualified||[]).concat('sniper');p.role='MARKSMAN';}
    if(rc.course==='engineer'){p.qualified=(p.qualified||[]).concat('engineer');p.role='ENGINEER';}
    if(rc.course==='aircrew'){p.qualified=(p.qualified||[]).concat('aircrew');}
    if(rc.unit){const u=W.unit(war,rc.unit);if(u&&!u.gone){p.unit=u.id;u.men.push(p.id);continue;}}
    war.pool[team].push(p.id);
   }else keep.push(rc);
  }
  war.recruits[team]=keep;
  if(war.pool[team].length>0&&W.day(war)%2===0){
   const passed=R.length-keep.length;
   if(passed>0)W.news(war,team,'men',passed+' men passed out of the training ground.');
  }
 }
};
/* Send a man from the pool on a specialist course. */
W.sendOnCourse=function(war     ,team     ,pid     ,course     ,unit     ){
 const p=war.people[pid],C=HOME.course[course];if(!p||!C||!hqUsable(war,team,'training'))return false;
 const R=war.recruits[team];
 if(R.length>=HOME.trainingPlaces)return false;
 war.pool[team]=war.pool[team].filter((id     )=>id!==pid);
 if(p.unit){const u=W.unit(war,p.unit);if(u)u.men=u.men.filter((id     )=>id!==pid);p.unit=null;}
 p.state='TRAINING';
 R.push({id:pid,course,until:war.time+C.days*1440,unit:unit||null});
 return true;
};
W.researchDay=function(war     ){
 for(const team of [0,1]){
  const R=war.research[team];
  if(!hqUsable(war,team,'research'))continue;
  if(!R.current){
   const key=(war.player===team&&R.wish)||W.chooseResearch(war,team);
   if(!key)continue;
   const T=TECH[key],d=W.depotOf(war,team);
   let ok=!!d;for(const k in T.cost)if(W.stock(d,k)<T.cost[k])ok=false;
   if(!ok){R.waiting=key;continue;}
   for(const k in T.cost)W.take(d,k,T.cost[k]);
   R.current={key,progress:0,since:war.time};R.waiting=null;
   if(R.wish===key)R.wish=null;
   W.news(war,team,'research','The laboratory has begun work on '+T.label.toLowerCase()+'.');
  }
  const C=R.current;C.progress+=1/TECH[C.key].days;
  if(C.progress>=1){
   R.done[C.key]=true;R.log.unshift({t:war.time,key:C.key});R.current=null;
   W.news(war,team,'research','The laboratory has finished: '+TECH[C.key].label.toLowerCase()+'. '+TECH[C.key].effect);
  }
 }
};
/* What the staff wants the laboratory to work on: what has been costing it most. */
W.chooseResearch=function(war     ,team     ){
 const R=war.research[team],open=Object.keys(TECH).filter(k=>!R.done[k]);
 if(!open.length)return null;
 const enemyArmour=W.known(war,team,24*60).filter((c     )=>c.kind==='tank'||c.kind==='carrier').length;
 const dead=war.stats.killed[team],wounded=war.stats.wounded[team];
 const score=(k     )=>{
  switch(k){
   case'dressings':return 1+wounded/40;
   case'medicine':return .8+wounded/50;
   case'rockets':return .5+enemyArmour*.6;
   case'armour':return war.units.some((u     )=>u.team===team&&u.kind==='tank')?.9:.1;
   case'production':return 1.1;
   case'farming':return war.towns.some((T     )=>T.owner===team&&T.food<6)?1.6:.4;
   case'radio':return .9;
   case'bunkers':return .6+war.structures.filter((s     )=>s.team===team&&(s.type==='bunker'||s.type==='pillbox')).length*.2;
   case'mines':return .3+war.structures.filter((s     )=>s.team!==team&&s.type==='mines').length*.4;
   case'night':return .7;
   case'engines':return .5+war.stats.convoysLost[team]*.1;
   case'aa':return war.air&&war.air.losses?.4+(war.air.strikesOn&&war.air.strikesOn[team]||0)*.15:.2;
   case'aircraft':return war.air?.6:.1;
   default:return .5;
  }
 };
 return open.sort((a,b)=>score(b)-score(a)+(h2(a.length,b.length,team)-.5)*.01)[0];
};
/* Knocked-out vehicles on ground the side still holds are recovered by its workshop and mended. */
W.recover=function(war     ){
 if(!war.wrecks)return;
 for(const w of war.wrecks){
  if(w.done)continue;
  const H=war.hq[w.team];
  if(!H||H.lost||!hqUsable(war,w.team,'workshop')){continue;}
  const held=W.ownerAt(war,w)===w.team;
  if(!held&&!w.recovering){if(war.time-w.at>3*1440)w.done=true;continue;}
  if(!w.recovering&&war.time-w.at>=HOME.recoverAfter){w.recovering=war.time;W.news(war,w.team,'works','A recovery team is bringing the knocked-out '+w.kind+' back from '+W.placeName(war,w)+'.',w);}
  if(w.recovering&&war.time-w.recovering>=24*60){
   const d=W.depotOf(war,w.team);
   if(W.stock(d,'steel')<6)continue;
   W.take(d,'steel',6);
   w.done=true;
   const u=W.newVehicle?W.newVehicle(war,w.team,w.kind,H):null;
   if(u){u.vehicle.hp=W.VEHICLE[w.kind].hp*.6;W.news(war,w.team,'works','The '+w.kind+' knocked out at '+W.placeName(war,w)+' is back from the workshop as '+u.name+'.',H);}
  }
 }
 war.wrecks=war.wrecks.filter((w     )=>!w.done||war.time-w.at<5*1440);
};
const baseVehicleLost=W.vehicleLost;
W.vehicleLost=function(war     ,e     ,u     ,r     ){
 const K=W.KINDS[u.kind];
 const burned=r()<.45;
 baseVehicleLost(war,e,u,r);
 if(K&&K.vehicle&&u.kind!=='lorry'&&!burned&&war.wrecks)war.wrecks.push({id:W.id(war,'K'),team:u.team,kind:u.kind,x:Math.round(u.x),y:Math.round(u.y),at:war.time,recovering:null});
};
/* The workshop mends what is parked at it. */
W.repairVehicles=function(war     ,hours     ){
 for(const team of [0,1]){
  if(!hqUsable(war,team,'workshop'))continue;
  const H=war.hq[team],B=H.buildings.workshop,d=W.depotOf(war,team);
  H.workshop=[];
  for(const u of war.units){
   if(u.team!==team||u.gone||!u.vehicle||u.engaged)continue;
   const max=W.VEHICLE[W.KINDS[u.kind].vehicle].hp;
   if(u.vehicle.hp>=max)continue;
   const near=W.distance(u,B)<700||u.task&&u.task.type==='refit'&&W.distance(u,d)<1500;
   if(!near)continue;
   const need=Math.min(max-u.vehicle.hp,HOME.repairPerHour*hours);
   const steel=need/40;
   if(W.stock(d,'steel')<steel)continue;
   W.take(d,'steel',steel);u.vehicle.hp+=need;
   H.workshop.push({unit:u.id,name:u.name,hp:Math.round(u.vehicle.hp),max});
  }
 }
};

/* ---- the effects of the laboratory on the rest of the war ----------------------------------------------- */

/* Dressings: fewer of the wounded die on the way back. */
const baseLive=W.liveUnit;
W.liveUnit=function(war     ,u     ,hours     ){
 if(W.tech(war,u.team,'dressings')){const saved=u.wounded.map((w     )=>w.severity);for(const w of u.wounded)w.severity*=.67;baseLive(war,u,hours);u.wounded.forEach((w     ,i     )=>{if(saved[i]!=null)w.severity=saved[i];});return;}
 return baseLive(war,u,hours);
};
/* Field surgery: the wounded mend sooner. */
const baseEvac=W.evacuate;
W.evacuate=function(war     ,u     ){
 const team=u.team,before=(war.hospital&&war.hospital[team]||[]).length;
 baseEvac(war,u);
 if(W.tech(war,team,'medicine')&&war.hospital){for(const h of war.hospital[team].slice(before))h.until=war.time+(h.until-war.time)*.67;}
};
/* Better engines: less fuel. */
const baseMove=W.moveUnit;
W.moveUnit=function(war     ,u     ,minutes     ){
 if(u.vehicle&&W.tech(war,u.team,'engines')){const f=u.vehicle.fuel;baseMove(war,u,minutes*1.1);u.vehicle.fuel=f-(f-u.vehicle.fuel)*.8/1.1;return;}
 return baseMove(war,u,minutes);
};

/* ---- the staff: the HQ's own defence ------------------------------------------------------------------- */

/* When the enemy is near, the staff has the engineers dig round its headquarters. */
const baseBuild=W.commandBuild;
W.commandBuild=function(war     ,team     ,A     ){
 baseBuild(war,team,A);
 const H=war.hq&&war.hq[team];if(!H||H.lost||!H.alert)return;
 const want=H.alert>=3?['trench','wire','bunker','trench','wire']:['trench','wire'];
 const have=war.structures.filter((s     )=>s.team===team&&W.distance(s,H)<HOME.hqRadius+150).length;
 if(have>=want.length+2)return;
 const enemy=war.units.filter((u     )=>u.team!==team&&!u.gone&&W.combatant(u)).sort((a     ,b     )=>W.distance(a,H)-W.distance(b,H))[0];
 const ang=enemy?CinderDMath.atan2(enemy.y-H.y,enemy.x-H.x):team?Math.PI:0;
 const type=want[have%want.length];
 const spread=(have%3-1)*.6;
 const at={x:H.x+CinderDMath.cos(ang+spread)*HOME.hqRadius,y:H.y+CinderDMath.sin(ang+spread)*HOME.hqRadius};
 if(war.structures.some((s     )=>s.team===team&&s.type===type&&W.distance(s,at)<90))return;
 const s=W.placeStructure(war,team,type,at,{angle:ang,why:'the enemy is near the headquarters',urgent:true});
 if(s){s.urgent=true;if(have===0)W.news(war,team,'build','The staff is fortifying the headquarters: the enemy is within six kilometres.',H);}
};
/* Without its headquarters the staff works from wherever it can, and decides late. */
const baseCommand=W.command;
W.command=function(war     ,team     ){
 const H=war.hq&&war.hq[team];
 if(H&&(H.lost||H.buildings.command.hp<25)&&Math.floor(war.time/60)%3!==0){W.commandCare(war,team,war._assess&&war._assess[team]||W.assess(war,team));return;}
 return baseCommand(war,team);
};

/* ---- describing a town ----------------------------------------------------------------------------------- */

W.townReport=function(war     ,t     ){
 const map=W.mapOf(war),g=map.towns[t],T=war.towns[t];
 const plan=W.jobPlan(war,t);
 const left=clamp(T.pop/Math.max(1,T.homes||T.pop),0,1);
 const jobs     ={};for(const p of plan)jobs[p.job]=(jobs[p.job]||0)+Math.round(p.slots*left);
 const people=[];const r=citizenRng(war,t,Math.floor(war.time/60));
 /* A few of the people of the town, as they are now. */
 const fates=T.fates?Object.keys(T.fates).slice(-6).map(Number):[];
 for(const i of fates)people.push(W.citizen(war,t,i));
 for(let k=0;people.length<10&&k<40;k++){const i=Math.floor(r()*W.townPop(war,t));if(!people.some(p=>p.index===i))people.push(W.citizen(war,t,i));}
 const works=war.facilities.filter((f     )=>f.town===t).map((f     )=>({label:f.label,crew:W.civilCrew(war,f),soldiers:Math.max(0,W.crewAt(war,f)-W.civilCrew(war,f))}));
 return{name:g.name,kind:g.kind,owner:T.owner,pop:T.pop,homes:T.homes,food:T.food,morale:T.morale,health:T.health,damage:T.damage,dead:T.dead,
  wounded:T.wounded,fled:T.fled,arrived:T.arrived,drafted:T.drafted,besieged:T.besieged,occupied:T.occupied,strike:T.strike,jobs,people,works,log:T.log||[]};
};
W.fateText=function(c     ){
 if(!c.fate)return null;
 const [f,how]=c.fate.split(':');
 return f==='K'?'killed'+(how?' '+how:''):f==='W'?'wounded'+(how?' '+how:''):f==='F'?'fled'+(how?' to '+how:''):f==='D'?'called up':f==='S'?'died of hunger':null;
};
})(typeof globalThis!=='undefined'?globalThis:this);
