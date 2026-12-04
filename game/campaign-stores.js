/* GENERATED from src/campaign-stores.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The quartermaster. Every round is counted, and it came from somewhere.

   `c.supply` was one number. It went up when you held ground and down when you fought, and it
   decided whether you got mortars. That is a score, not an economy, and the difference matters
   because an army's real constraint is almost never money — it is that the specific thing you
   need is in the wrong place, in the wrong quantity, in a box nobody has opened.

   So there is no money here. There are ITEMS, and there are exactly three ways to get any of
   them:

     DRAWN   from theatre stock, against a requisition. This is free and slow and rationed:
             the theatre gives you what the theatre has, which is not what you asked for.
     BOUGHT  from the rear, against credit the formation earns by holding ground. Fast,
             finite, and the price of a thing rises as the theatre runs short of it.
     BUILT   in the company workshop, from raw stock — powder, steel, brass, and the hours of
             whoever is not otherwise employed. Slow, cheap, and limited to what a company
             workshop can actually make: small-arms ammunition, grenades, sandbags, repairs.
             Nobody builds a tank round in a shed.

   And exactly one way to lose them: USE THEM. Consumption is read back from the battle — not
   estimated, not charged at a flat rate per operation. Every magazine a man fired is a
   magazine that is gone. Every rocket, every mortar bomb the battery dropped for you, every
   litre of fuel a carrier burned, every dressing and every unit of blood the aid post used.
   What the company carried out and did not fire comes home; what it left on the ground does
   not.

   The consequence, which is the point of the whole file: A COMPANY CAN RUN OUT. Not run low —
   run out. When the store cannot fill basic loads the men deploy short, with four magazines
   instead of seven, and a rifle section with four magazines fights a different battle. When
   there are no rockets the anti-tank men carry rifles. When there are no mortar bombs the
   support package is `none` whatever the sector is worth. None of that is a penalty applied to
   a number; it is the absence of a physical thing, and it is visible on the man carrying it. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- what there is ------------------------------------------------------------------------

   Each item says what it is for, what it is counted in, what it costs to buy, and whether a
   company workshop can make it. `basic` is the per-man or per-weapon issue: the number that
   decides whether a man steps off with a full load. */
const ITEMS     ={
 r556  :{label:'5.56 mm ball',       unit:'rounds', group:'ammunition', price:.10, build:{powder:.004,steel:.010,hours:.010}, basic:210, roles:['RIFLE','SCOUT','MEDIC','ENGINEER','SUPPLY']},
 /* Air & Home Front 4.1: the natures the company's weapons actually fire. The M249 is fed 5.56 in
    belts, not 7.62; the pistols, the shotguns and the precision rifles had no rounds of their own. */
 link556:{label:'5.56 mm link',      unit:'rounds', group:'ammunition', price:.12, build:{powder:.004,steel:.012,hours:.012}, basic:1000, roles:['MG']},
 r9    :{label:'9 mm',               unit:'rounds', group:'ammunition', price:.08, build:{powder:.002,steel:.008,hours:.008}, basic:45},
 sh12  :{label:'12-gauge buckshot',  unit:'rounds', group:'ammunition', price:.9,  build:{powder:.003,steel:.03,hours:.02},   basic:56,  roles:['BREACHER']},
 r338  :{label:'.338 precision',     unit:'rounds', group:'ammunition', price:3.2, build:null,                                basic:40,  roles:['SNIPER']},
 r762  :{label:'7.62 mm ball',       unit:'rounds', group:'ammunition', price:.16, build:{powder:.007,steel:.016,hours:.013}, basic:140, roles:['MARKSMAN']},
 /* The vehicles' coaxial and roof guns draw the linked 7.62 now; nobody on foot carries an M240. */
 link762:{label:'7.62 mm link',      unit:'rounds', group:'ammunition', price:.19, build:{powder:.007,steel:.018,hours:.020}, basic:0},
 r127  :{label:'12.7 mm link',       unit:'rounds', group:'ammunition', price:2.4, build:null,                                basic:0},
 link40:{label:'40 mm link (Mk 19)', unit:'rounds', group:'ammunition', price:24,  build:null,                                basic:0},
 gren40:{label:'40 mm HE grenade',   unit:'rounds', group:'ammunition', price:22,  build:{powder:.35,steel:.6,hours:.9},      basic:12,  roles:['GRENADIER']},
 handFrag:{label:'Hand grenades',     unit:'grenades',group:'ammunition', price:16,  build:{powder:.18,steel:.4,hours:.45},    basic:2},
 handSmoke:{label:'Smoke grenades',   unit:'grenades',group:'ammunition', price:11,  build:{powder:.3,hours:.3},               basic:.5},
 rocket:{label:'Anti-tank rocket',   unit:'rounds', group:'ammunition', price:180, build:null,                                basic:3,   roles:['AT']},
 mort81:{label:'81 mm mortar bomb',  unit:'bombs',  group:'ammunition', price:95,  build:null,                                basic:0},
 gun122:{label:'122 mm shell',       unit:'shells', group:'ammunition', price:320, build:null,                                basic:0},
 tank120:{label:'120 mm tank round', unit:'rounds', group:'ammunition', price:640, build:null,                                basic:0},
 cannon30:{label:'30 mm belt',       unit:'rounds', group:'ammunition', price:14,  build:null,                                basic:0},

 dressing:{label:'Field dressings',  unit:'sets',   group:'medical',    price:6,   build:{hours:.2},                          basic:2},
 plasma  :{label:'Plasma and fluids',unit:'units',  group:'medical',    price:38,  build:null,                                basic:0},
 splint  :{label:'Splints and tourniquets',unit:'sets',group:'medical', price:14,  build:{steel:.3,hours:.4},                 basic:1},

 rations :{label:'Rations',          unit:'days',   group:'stores',     price:4,   build:null,                                basic:3},
 fuel    :{label:'Fuel',             unit:'litres', group:'stores',     price:1.4, build:null,                                basic:0},
 sandbag :{label:'Defence stores',   unit:'loads',  group:'stores',     price:9,   build:{hours:.6},                          basic:0},
 parts   :{label:'Vehicle spares',   unit:'sets',   group:'stores',     price:210, build:{steel:9,hours:14},                  basic:0},

 powder  :{label:'Propellant',       unit:'kg',     group:'raw',        price:9,   build:null,                                basic:0},
 steel   :{label:'Steel and brass',  unit:'kg',     group:'raw',        price:3,   build:null,                                basic:0},
 hours   :{label:'Workshop hours',   unit:'hours',  group:'raw',        price:0,   build:null,                                basic:0}
};
const ORDER=Object.keys(ITEMS);

/* What the theatre sends forward between operations, as a FRACTION of what the company will
   actually use on the next one. This is the shape of the whole economy: the pipe delivers
   something between a third and two thirds of consumption, and the gap is the player's
   problem. Closing it is what the credit and the workshop are for, and deciding which gap to
   close — rifle ammunition, or the rockets, or the bombs for the mortars — is the decision.

   The expensive natures come in at the lowest fractions on purpose. A company can make good
   its own small-arms ammunition and can never make good a tank round. */
const SHARE     ={
 r556:.58, r762:.6, link762:.52, link556:.55, r9:.6, sh12:.5, r338:.4, r127:.4, link40:.35, gren40:.45, handFrag:.5, handSmoke:.45, rocket:.3,
 mort81:.5, gun122:.38, tank120:.28, cannon30:.5,
 dressing:.6, splint:.55, rations:.9, fuel:.6
};
/* Flat quantities for the things there is no per-operation requirement for: raw stock for the
   workshop, defence stores, and the occasional set of vehicle spares. */
const ISSUE     ={plasma:5, sandbag:6, parts:1, powder:26, steel:90};
/* The workshop. How many hours a company can actually find between operations depends on how
   many people it still has who are not doing something else. */
const WORKSHOP={hoursPerEngineer:14,hoursPerFitMan:.8,maxBatch:4000};

const STORES={ITEMS,ORDER,ISSUE,SHARE,WORKSHOP,
 creditPerSector:340,
 creditPerVictory:260,
 creditOnDefeat:40,
 /* Prices drift with scarcity. A theatre that has been fighting for a month has no rockets at
    any price, which is modelled as the price of a thing rising with how much of it has been
    drawn and falling slowly with time. */
 scarcity:{rise:.00035,relax:.06,cap:4.2},
 /* What one observed fire mission costs in rounds: a ranging round, two corrections, and the
    rounds for effect. It is stated once, here, because the setup screen and the battery have
    to agree about it — when they did not, a company was told it had artillery and the battery
    then worked out it had nothing to fire. */
 missionCost:{mortar:9,gun:11}
};
C.stores=STORES;

/* ---- state ---------------------------------------------------------------------------------- */

function blank(){const s     ={};for(const k of ORDER)s[k]=0;return s;}

function create(c     ,rng     ){
 const held     =blank();
 /* What a company starts a campaign with: about two operations' worth of small arms, one
    resupply of everything else, and no reserve at all of the expensive natures. */
 const men=c.roster.length;
 held.r556=Math.round(men*ITEMS.r556.basic*1.6);
 held.r762=Math.round(men*.08*ITEMS.r762.basic*2);
 held.link556=Math.round(men*.14*ITEMS.link556.basic*1.2);
 held.link762=c.vehicles*1400;held.r9=Math.round(men*ITEMS.r9.basic*1.5);
 held.sh12=Math.round(men*.04*ITEMS.sh12.basic*2);held.r338=Math.round(men*.04*ITEMS.r338.basic*2);held.r127=c.vehicles*300;
 held.gren40=Math.round(men*.03*ITEMS.gren40.basic*2);
 held.rocket=Math.round(men*.09*ITEMS.rocket.basic*2);
 held.handFrag=Math.round(men*ITEMS.handFrag.basic*1.5);
 held.handSmoke=Math.round(men*ITEMS.handSmoke.basic*1.5);
 held.mort81=40;held.gun122=12;held.tank120=Math.max(0,c.vehicles*14);held.cannon30=c.vehicles*260;
 held.dressing=men*3;held.plasma=10;held.splint=men;
 held.rations=men*6;held.fuel=900;held.sandbag=30;held.parts=2;
 held.powder=60;held.steel=180;held.hours=0;
 c.stores={
  held,
  credit:1200,
  /* Price multipliers, one per item. They start at one and move. */
  scarcity:Object.fromEntries(ORDER.map(k=>[k,1])),
  /* What went out with the company last time, so the difference can be read back. */
  issued:blank(),
  /* A running total, for the readouts, because "how much have we fired this campaign" is the
     question everybody actually asks. */
  spent:blank(),
  built:blank(),
  bought:blank(),
  captured:blank(),
  queue:[],                          // workshop batches in progress
  shortfalls:[],
  log:[]
 };
 return c.stores;
}

function ensure(c     ){
 if(!c.stores)create(c,C.makeRng(c.seed^0x51ed));
 /* A campaign saved before an item existed has none of it. Hand and smoke grenades arrived in
    2.3; a company that had been fighting with them all along (they were simply not counted) is
    given the stock it would have started with, rather than a sudden absence nobody chose. */
 const men=(c.roster||[]).length;
 const opening     ={handFrag:Math.round(men*ITEMS.handFrag.basic*1.5),handSmoke:Math.round(men*ITEMS.handSmoke.basic*1.5),
  /* 4.1: the natures added then. A company that had been firing them all along gets what it would have
     started with; its machine guns' belts were in the 7.62 link it already holds. */
  link556:Math.round((c.stores.held.link762||0)*.8),r9:Math.round(men*ITEMS.r9.basic*1.5),sh12:Math.round(men*.04*ITEMS.sh12.basic*2),
  r338:Math.round(men*.04*ITEMS.r338.basic*2),r127:(c.vehicles||0)*300,link40:0};
 for(const k of ORDER)if(c.stores.held[k]===undefined)c.stores.held[k]=opening[k]||0;
 for(const table of ['issued','spent','built','bought','captured'])
  if(c.stores[table])for(const k of ORDER)if(c.stores[table][k]===undefined)c.stores[table][k]=0;
 if(c.stores.scarcity)for(const k of ORDER)if(c.stores.scarcity[k]===undefined)c.stores.scarcity[k]=1;
 return c.stores;
}
C.storesOf=ensure;

/* ---- issuing a load --------------------------------------------------------------------------

   Before an operation the company draws what it is going to carry. This is the moment the
   store becomes visible to the player, because it decides what the men on the map actually
   have in their pouches. A company that cannot fill its loads deploys short, and `fraction`
   is what the battle is told. */
function issueFor(c     ,fielded     ){
 const st=ensure(c);
 const need     =blank(),issue     =blank();
 const byRole     ={};
 for(const s of fielded)byRole[s.role]=(byRole[s.role]||0)+1;
 for(const key of ORDER){
  const item=ITEMS[key];
  if(!item.basic)continue;
  let men=0;
  if(item.roles)for(const role of item.roles)men+=byRole[role]||0;
  else men=fielded.length;
  need[key]=Math.round(men*item.basic);
 }
 /* Vehicles draw their own natures, and they draw a lot. */
 need.tank120+=c.vehicles>=3?22*Math.min(2,Math.floor(c.vehicles/3)):0;
 need.cannon30+=c.vehicles*180;
 /* ...and the belts for their coaxial and roof guns. */
 need.link762+=c.vehicles*1200;
 need.fuel+=c.vehicles*190;
 /* The battery's allocation for the operation, in fire missions' worth of rounds. This is the
    number that decides whether the company has supporting fire at all, and it is bombs in a
    box rather than a threshold on a score. */
 need.mort81+=STORES.missionCost.mortar*4;
 need.gun122+=STORES.missionCost.gun*2;
 /* And the transport fleet's own fuel, which is a real requirement and was not being asked
    for: the lorries that carry everything forward were expected to run on whatever was left
    after the carriers had filled up, and a fleet with no fuel does not move. */
 if(C.transportCapacity)need.fuel+=Math.round(C.transportCapacity(c).fuel);

 const shortfalls=[];
 for(const key of ORDER){
  if(!need[key])continue;
  issue[key]=Math.min(need[key],st.held[key]);
  if(issue[key]<need[key])
   shortfalls.push({key,wanted:need[key],got:issue[key],
    fraction:need[key]?issue[key]/need[key]:1});
 }
 return{need,issue,shortfalls};
}

/* What the battle is told. One number per class of thing, because the simulation's basic loads
   are per role and the honest way to express "we only have two thirds of the ammunition" is to
   send everybody out with two thirds of a load. */
function loadFactors(c     ,fielded     ){
 const {need,issue}     =issueFor(c,fielded);
 const of=(key     )=>need[key]?clamp(issue[key]/need[key],0,1):1;
 return{
  rifle:of('r556'),
  precision:Math.min(of('r762'),of('r338')),
  mg:of('link556'),pistol:of('r9'),shotgun:of('sh12'),coax:of('link762'),
  grenade:of('gren40'),
  handGrenade:of('handFrag'),
  smoke:of('handSmoke'),
  rocket:of('rocket'),
  medical:Math.min(of('dressing'),of('splint')),
  vehicle:Math.min(of('cannon30'),of('fuel')),
  mortarBombs:issue.mort81||0,
  gunShells:issue.gun122||0
 };
}
C.loadFactors=loadFactors;

/* ---- reading the battle back ------------------------------------------------------------------

   `outcome.expenditure` is filled in by campaign-battle.js from what the simulation actually
   counted. Anything that is missing is not guessed at: an operation that reports nothing spent
   spent nothing, which is what happens when a campaign battle is abandoned. */
function consume(c     ,outcome     ,report     ,rng     ){
 const st=ensure(c);
 const used=outcome.expenditure||{};
 const lost=outcome.abandoned||{};
 const entry     ={operation:report.operation,used:{},recovered:{},captured:{}};
 for(const key of ORDER){
  const spent=Math.max(0,Math.round(used[key]||0));
  const abandoned=Math.max(0,Math.round(lost[key]||0));
  if(!spent&&!abandoned)continue;
  st.held[key]=Math.max(0,st.held[key]-spent-abandoned);
  st.spent[key]+=spent+abandoned;
  entry.used[key]=spent+abandoned;
 }
 /* Captured stores. prisoners.js physically strips a prisoner's pouches on the field and the
    battle reports what came back with the company. This is the one line in the economy that
    goes the right way after a hard fight. */
 if(outcome.salvageCredit>0){
  st.credit+=Math.round(outcome.salvageCredit);
  entry.salvage=Math.round(outcome.salvageCredit);
 }
 for(const [key,n] of (Object.entries(outcome.captured||{})       )){
  if(!ITEMS[key]||!(n>0))continue;
  st.held[key]+=Math.round(n       );
  st.captured[key]+=Math.round(n       );
  entry.captured[key]=Math.round(n       );
 }
 st.log.unshift(entry);
 st.log=st.log.slice(0,24);
 report.expenditure=entry.used;
 /* Not `report.captured`. That is the list of men the enemy took, written by the campaign
    itself, and naming this the same thing quietly destroyed it in every report. */
 report.salvaged=entry.captured;
 return entry;
}

/* ---- what arrives between operations ----------------------------------------------------------- */

function resupply(c     ,report     ,rng     ){
 const st=ensure(c);
 const held=(c.theatre&&c.theatre.held)||1;
 /* The pipe. Everything the theatre sends is scaled by how much of the line of communication
    is actually ours and how far the front is from the railhead — campaign-theatre.js owns
    that number when it is loaded, and without it the pipe is simply open. */
 const pipe=clamp((c.theatre&&c.theatre.supplyFactor!==undefined?c.theatre.supplyFactor:1),0,1.4);
 /* Convoy interdiction. campaign-opfor.js mines the forward road; this is where that lands,
    on the actual quantity that arrives rather than on a morale counter. */
 const cut=1-clamp((c.opfor&&c.opfor.interdict)||0,0,.8);
 const {need}     =issueFor(c,C.available(c));
 const arriving     ={};
 for(const key of ORDER){
  const share=SHARE[key],flat=ISSUE[key]||0;
  const base=share?need[key]*share:flat;
  if(!(base>0))continue;
  /* Scarcity: what the theatre is short of, it sends less of, and charges more for. */
  const scarce=st.scarcity[key]||1;
  /* What this particular theatre has to spare. campaign-fortune.js draws it once when the
     campaign is raised; without that file loaded both factors are 1 and nothing changes. */
  const fortune=st.pipeFactor??1;
  const perItem=(st.itemFactor&&st.itemFactor[key])??1;
  const n=Math.round(base*pipe*cut*fortune*perItem*(.78+rng()*.42)/Math.max(1,scarce*.7));
  if(n<=0)continue;
  st.held[key]+=n;
  arriving[key]=n;
 }
 report.resupply=arriving;
 report.supplyFactor=Math.round(pipe*100)/100;

 // Credit for what the formation holds and what it did.
 const sectors=(c.theatre&&c.theatre.mine)||Math.max(1,c.deepest);
 st.credit+=Math.round(sectors*STORES.creditPerSector*pipe+
  (report.result==='VICTORY'?STORES.creditPerVictory:STORES.creditOnDefeat));

 // Prices relax towards one when nobody is drawing.
 for(const key of ORDER)
  st.scarcity[key]=clamp(1+((st.scarcity[key]||1)-1)*(1-STORES.scarcity.relax),1,STORES.scarcity.cap);

 /* Workshop hours are not stored between operations — a company that did not use them did not
    bank them, it just had a quiet week. They are recomputed from who is still standing. */
 const engineers=c.roster.filter((s     )=>s.state==='FIT'&&s.role==='ENGINEER').length;
 const fit=c.roster.filter((s     )=>s.state==='FIT').length;
 st.held.hours=Math.round(engineers*WORKSHOP.hoursPerEngineer+fit*WORKSHOP.hoursPerFitMan);
 runWorkshop(c,report);
 return arriving;
}

/* ---- buying ------------------------------------------------------------------------------------ */

function price(c     ,key     ,n     ){
 const st=ensure(c);
 const item=ITEMS[key];
 if(!item||!item.price)return 0;
 return Math.ceil(item.price*(st.scarcity[key]||1)*n);
}
C.storePrice=price;

function buy(c     ,key     ,n     ){
 const st=ensure(c);
 const item=ITEMS[key];
 if(!item)return'No such store.';
 n=Math.max(1,Math.round(n));
 const cost=price(c,key,n);
 if(cost>st.credit)return'Not enough credit: '+cost+' needed, '+Math.floor(st.credit)+' held.';
 st.credit-=cost;
 st.held[key]+=n;
 st.bought[key]+=n;
 /* Buying makes the thing scarcer, which makes the next lot cost more. A formation that keeps
    buying rockets prices itself out of rockets. */
 st.scarcity[key]=clamp((st.scarcity[key]||1)+n*STORES.scarcity.rise*
  (item.price>60?4:item.price>10?1.4:.25),1,STORES.scarcity.cap);
 return null;
}
C.buyStores=buy;

/* ---- building ----------------------------------------------------------------------------------

   A company workshop makes small-arms ammunition out of powder, brass and somebody's evening.
   It cannot make a tank round, a mortar bomb or a rocket motor, and refusing to let it is what
   keeps the expensive natures genuinely scarce. */
function canBuild(key     ){return!!(ITEMS[key]&&ITEMS[key].build);}
C.canBuild=canBuild;

function build(c     ,key     ,n     ){
 const st=ensure(c);
 const item=ITEMS[key];
 if(!item||!item.build)return'The workshop cannot make that.';
 n=clamp(Math.round(n),1,WORKSHOP.maxBatch);
 const cost     ={};
 for(const [input,per] of (Object.entries(item.build)       ))cost[input]=Math.ceil(per*n);
 for(const [input,need] of (Object.entries(cost)       ))
  if((st.held[input]||0)<need)
   return'Short of '+ITEMS[input].label.toLowerCase()+': '+need+' needed, '+
    Math.floor(st.held[input]||0)+' held.';
 for(const [input,need] of (Object.entries(cost)       ))st.held[input]-=need;
 st.held[key]+=n;
 st.built[key]+=n;
 st.queue.push({key,n,at:c.operation});
 st.queue=st.queue.slice(-12);
 return null;
}
C.buildStores=build;

/* Between operations the workshop uses whatever hours are left on whatever the company is
   shortest of, without being asked. A quartermaster does not wait for orders. */
function runWorkshop(c     ,report     ){
 const st=ensure(c);
 const made     ={};
 const {need}     =issueFor(c,C.available(c));
 for(const key of ['r556','link762','dressing','sandbag']){
  const item=ITEMS[key];
  if(!item.build)continue;
  /* The workshop works towards one and a half operations' worth of the thing, which is what a
     quartermaster with a lathe and no orders does. It rarely gets there. */
  const want=Math.max(0,(need[key]||ISSUE[key]||0)*1.5-st.held[key]);
  if(want<=0)continue;
  let batch=Math.floor(want);
  for(const [input,per] of (Object.entries(item.build)       ))
   batch=Math.min(batch,Math.floor((st.held[input]||0)/per));
  if(batch<=0)continue;
  if(build(c,key,batch)===null)made[key]=batch;
 }
 if(Object.keys(made).length)report.workshop=made;
 return made;
}

/* ---- readouts ------------------------------------------------------------------------------------ */

/* How many operations the company can fight on what it holds, per class. The number everybody
   wants and nobody was being given. */
function endurance(c     ){
 const st=ensure(c);
 const fit=C.available(c);
 const {need}     =issueFor(c,fit);
 const out     ={};
 for(const key of ORDER){
  if(!need[key])continue;
  out[key]={held:st.held[key],perOperation:need[key],
   operations:need[key]?st.held[key]/need[key]:Infinity};
 }
 return out;
}
C.storeEndurance=endurance;

function summary(c     ){
 const st=ensure(c);
 const e=endurance(c);
 const worst=Object.entries     (e).sort((a,b)=>a[1].operations-b[1].operations)[0];
 return{
  credit:Math.floor(st.credit),
  worst:worst?{key:worst[0],label:ITEMS[worst[0]].label,operations:worst[1].operations}:null,
  held:st.held,endurance:e
 };
}
C.storeSummary=summary;

/* ---- the hook --------------------------------------------------------------------------------- */

C.extend({
 onCreate(c     ,rng     ){create(c,rng);},
 onLoad(c     ){ensure(c);},
 onSettings(c     ,settings     ){
  const st=ensure(c);
  const fit=C.available(c).slice(0,settings.squads*6);
  const loads=loadFactors(c,fit);
  /* Supporting fire is no longer a threshold on a score. It is whether there are bombs, and
     how many of them, counted in whole fire missions. */
  const guns=loads.gunShells>=STORES.missionCost.gun;
  const mortars=loads.mortarBombs>=STORES.missionCost.mortar;
  const support=guns&&mortars?'combined':guns?'guns':mortars?'mortars':'none';
  /* And armour is whether there is fuel and ammunition for it, not only whether it exists. */
  const armour=settings.armour==='none'?'none':
   loads.vehicle<.3?'none':loads.vehicle<.7?'carriers':settings.armour;
  return{fireSupport:support,armour,loads,
   supportRounds:{mortar:loads.mortarBombs,gun:loads.gunShells}};
 },
 onOutcome(c     ,outcome     ,report     ,rng     ){
  consume(c,outcome,report,rng);
  resupply(c,report,rng);
  // `supply` survives as the one-number readout the old panels and tests still use.
  const e     =endurance(c);
  const rifle=e.r556?e.r556.operations:0;
  c.supply=Math.round(clamp(rifle,0,6)*70+Math.min(300,ensure(c).credit/8));
 }
});

if(typeof module!=='undefined'&&module.exports)module.exports=STORES;
})(typeof globalThis!=='undefined'?globalThis:this);
