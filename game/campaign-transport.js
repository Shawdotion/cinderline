/* GENERATED from src/campaign-transport.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Getting it there, which is the part of a war that is actually hard.

   The quartermaster's store said what the company owned. It did not say where any of it was,
   and it assumed that everything the theatre allocated turned up — so the economy was a
   warehouse with no doors, and the distance from the railhead to the front was a decoration on
   a map.

   Transport is a FINITE FLEET doing a ROUND TRIP. Concretely:

     - The company holds so many lorries. Each carries so many tonnes, takes so long to reach
       the front and come back, and burns fuel doing it.
     - How long the round trip takes is how far forward the front is and what the road is like,
       which is the season and whether there is a rail spur.
     - Everything the theatre allocates sits at the railhead until something carries it. What
       cannot be carried this week is still there next week — it is not lost, it is BEHIND.
     - Lorries break down, and lorries get ambushed on the forward road, and a lorry that is
       destroyed is gone with whatever was on it.

   What that produces is the constraint the store on its own could not: a company can be rich
   and hungry at the same time. Twenty thousand rounds at the railhead and a four-day round trip
   is a company that deploys short, and the answer is not to buy more ammunition — it is to
   build a rail spur, or a forward dump, or to stop attacking the sector that is four sectors
   away from the road.

   Tonnages and speeds are plausible figures for light and medium transport, not a haulage
   table. What is claimed is the shape: capacity is finite, distance costs, and the fleet is
   attackable. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* `fuelPerTrip` is litres for one round trip to the front and back at the campaign's starting
   depth — of the order of fifty kilometres on a bad road, which for a three-tonner is about
   twenty-two litres. The tracked carrier is the thirsty one for what it carries, which is why
   nobody hauls on tracks when a road exists. */
const CLASSES     ={
 lorry:{label:'3-tonne lorry',tonnes:3,speed:1,fuelPerTrip:22,
  price:900,build:null,
  note:'The whole of a formation\'s logistics is this, thirty times over.'},
 heavy:{label:'10-tonne truck',tonnes:10,speed:.8,fuelPerTrip:58,
  price:2600,build:null,
  note:'Carries more and gets stuck more. Worth it on a made road and a liability off one.'},
 tractor:{label:'Tracked carrier',tonnes:2,speed:1.35,fuelPerTrip:44,
  price:2100,build:null,
  note:'Goes where the lorries cannot, which in the thaw is everywhere.'}
};

/* What a nature weighs, per unit, in kilograms. This is the only place the store's counts
   become tonnage, and it is what makes a mortar bomb a logistical object and a rifle round
   not much of one. */
const WEIGHT     ={
 r556:.012,r762:.025,link762:.026,gren40:.23,rocket:9.5,
 mort81:4.2,gun122:27,tank120:24,cannon30:.86,
 dressing:.15,plasma:.6,splint:.4,
 rations:1.1,fuel:.85,
 /* A "load" of defence stores is a lorry load — pickets, coils of wire, revetting timber and
    a great deal of sand. Counting it in sandbags and weighing it in sandbags made the single
    heaviest thing a formation moves weigh less than its dressings. */
 sandbag:1000,parts:180,
 powder:1,steel:1,hours:0
};

const TRANSPORT={
 CLASSES,WEIGHT,
 /* What a rifle company owns, which is not a haulage firm: four three-tonners and a carrier.
    Everything above that is bought, and buying it is one of the few things worth spending
    credit on. */
 startingFleet:{lorry:4,heavy:0,tractor:1},
 /* The round trip, in weeks, at the front's starting depth. Everything scales off this. */
 baseTrip:.42,
 perDepth:.14,                 // each sector of depth forward adds this much to the trip
 railSpurSaving:.45,           // a rail spur takes this fraction off the whole run
 forwardDumpSaving:.22,
 /* Attrition. A lorry that is running is a lorry that breaks; one on the forward road is a
    lorry somebody may shoot at. */
 breakdownPerTrip:.016,
 ambushPerTrip:.009,
 /* Repair. A workshop returns broken-down vehicles to the fleet; without one they accumulate. */
 repairedPerWeek:1.4,
 /* What the theatre will hold for you at the railhead before it stops sending more forward. */
 railheadCap:9
};
C.transportModel=TRANSPORT;

/* ---- state ---------------------------------------------------------------------------------- */

function blank(){const s     ={};for(const k of C.stores.ORDER)s[k]=0;return s;}

function ensure(c     ){
 if(!c.transport){
  c.transport={
   fleet:{...TRANSPORT.startingFleet},
   broken:{lorry:0,heavy:0,tractor:0},
   /* What is sitting at the railhead waiting for a lorry. This is the number that makes the
      difference between owning something and having it. */
   railhead:blank(),
   lastLift:blank(),
   lost:[],
   log:[]
  };
 }
 for(const key of C.stores.ORDER)if(c.transport.railhead[key]===undefined)c.transport.railhead[key]=0;
 return c.transport;
}
C.transportOf=ensure;

/* How far forward the company is working, which is what the round trip is made of. */
function depth(c     ){
 const t=C.theatreOf(c);
 let deepest=0;
 for(const node of (Object.values(t.nodes)       ))if(node.held===0)deepest=Math.max(deepest,node.depth);
 return deepest;
}

/* Round trips per week, per vehicle. Below one, a lorry does not even manage the run once. */
function tripsPerWeek(c     ,cls     ){
 const t=C.theatreOf(c);
 const season=C.theatreSeason(c);
 /* The state of the forward road in this particular theatre. campaign-fortune.js sets it once
    when the campaign is raised — a track adds half again to every run, a good railhead takes a
    third off it — and it is 1 when that file is not loaded. */
 let trip=(TRANSPORT.baseTrip+depth(c)*TRANSPORT.perDepth)*(c.transport?.tripFactor??1);
 trip/=CLASSES[cls].speed;
 /* The season is the road. In the thaw a ten-tonner is worse than useless and a tracked
    carrier is the only thing moving, which is what the class speeds are for. */
 trip/=clamp(season.supply,.4,1.2);
 if(C.hasFacility&&C.hasFacility(c,'rail'))trip*=1-TRANSPORT.railSpurSaving;
 if(C.hasFacility&&C.hasFacility(c,'dump'))trip*=1-TRANSPORT.forwardDumpSaving;
 return 1/Math.max(.08,trip);
}

/* Tonnes the fleet can move forward in a week, and the fuel it costs to do it. */
function capacity(c     ){
 const tr=ensure(c);
 let tonnes=0,fuel=0,trips=0;
 for(const [cls,n] of (Object.entries(tr.fleet)       )){
  if(!n)continue;
  const per=tripsPerWeek(c,cls);
  tonnes+=n*per*CLASSES[cls].tonnes;
  fuel+=n*per*CLASSES[cls].fuelPerTrip;
  trips+=n*per;
 }
 return{tonnes,fuel:Math.round(fuel),trips};
}
C.transportCapacity=capacity;

function tonnageOf(bag     ){
 let t=0;
 for(const [key,n] of (Object.entries(bag||{})       ))t+=(WEIGHT[key]||0)*n/1000;
 return t;
}
C.tonnageOf=tonnageOf;

/* ---- the lift ---------------------------------------------------------------------------------

   Everything the theatre sends arrives at the railhead. What moves forward from there is
   whatever the fleet can carry, in the order the company needs it: ammunition first, then
   medical, then rations, then the heavy engineering stores that were never going to fit. */
const PRIORITY=['r556','link762','r762','gren40','rocket','dressing','splint','plasma',
 'mort81','gun122','cannon30','tank120','rations','fuel','powder','steel','parts','sandbag'];

function lift(c     ,report     ){
 const tr=ensure(c);
 const st=C.storesOf(c);
 const room=capacity(c);
 const moved     =blank();
 let tonnes=room.tonnes;

 /* Fuel comes off the top: the fleet burns it getting there, and a fleet with no fuel does not
    run, which is a failure mode a campaign ought to have. */
 const fuelNeeded=room.fuel;
 const fuelHeld=(st.held.fuel||0)+(tr.railhead.fuel||0);
 const running=fuelHeld<=0?0:clamp(fuelHeld/Math.max(1,fuelNeeded),0,1);
 tonnes*=running;
 /* ...and no more than the storemen can receive and issue this week (staff.js): what they cannot
    handle waits at the railhead with everything else. */
 const handling=C.staffHandling?C.staffHandling(c):Infinity;
 if(tonnes>handling){report.handlingBound=Math.round((tonnes-handling)*10)/10;tonnes=handling;}
 const burned=Math.min(fuelHeld,Math.round(fuelNeeded*running));
 const fromForward=Math.min(st.held.fuel||0,burned);
 st.held.fuel-=fromForward;
 tr.railhead.fuel=Math.max(0,tr.railhead.fuel-(burned-fromForward));

 for(const key of PRIORITY){
  const waiting=tr.railhead[key]||0;
  if(waiting<=0)continue;
  const perTonne=1000/Math.max(.0001,WEIGHT[key]||.001);
  const canCarry=Math.floor(tonnes*perTonne);
  const take=Math.min(waiting,canCarry);
  if(take<=0)continue;
  tr.railhead[key]-=take;
  st.held[key]+=take;
  moved[key]=take;
  tonnes-=take*(WEIGHT[key]||0)/1000;
  if(tonnes<=0)break;
 }

 tr.lastLift=moved;
 report.lift={
  tonnes:Math.round(room.tonnes*10)/10,
  carried:Math.round((room.tonnes-Math.max(0,tonnes))*10)/10,
  fuelBurned:burned,
  running:Math.round(running*100),
  waiting:Math.round(tonnageOf(tr.railhead)*10)/10,
  moved
 };
 if(running<.6)report.transportWarning='The fleet is short of fuel and is barely running.';
 else if(running<.95)report.transportWarning='There is not enough fuel to run the whole fleet: '+
  Math.round(running*100)+'% of it moved.';
 else if(tonnageOf(tr.railhead)>room.tonnes*1.5)
  report.transportWarning='Stores are piling up at the railhead faster than the fleet can move them.';
 return moved;
}

/* ---- losing lorries ----------------------------------------------------------------------------- */

function attrition(c     ,report     ,rng     ){
 const tr=ensure(c);
 const room=capacity(c);
 const interdiction=clamp((c.opfor&&c.opfor.interdict)||0,0,.8);
 const events=[];
 for(const [cls,n] of (Object.entries(tr.fleet)       )){
  for(let i=0;i<n;i++){
   const trips=tripsPerWeek(c,cls);
   /* A fleet the fitters have not kept up breaks down more (staff.js). */
   if(rng()<TRANSPORT.breakdownPerTrip*trips*(C.staffBreakdownFactor?C.staffBreakdownFactor(c):1)){
    tr.fleet[cls]--;tr.broken[cls]++;
    events.push({cls,what:'broke down'});
    continue;
   }
   if(rng()<TRANSPORT.ambushPerTrip*trips*(1+interdiction*3)){
    tr.fleet[cls]--;
    /* And whatever was on it. A lorry ambushed on the forward road is not an accounting entry;
       it is a week of somebody's ammunition burning by the side of a road. */
    const lost     ={};
    for(const [key,n2] of (Object.entries(tr.lastLift||{})       )){
     if(!n2)continue;
     const share=Math.round(n2*(CLASSES[cls].tonnes/Math.max(1,room.tonnes)));
     if(share<=0)continue;
     const st=C.storesOf(c);
     const gone=Math.min(st.held[key],share);
     st.held[key]-=gone;
     if(gone>0)lost[key]=gone;
    }
    events.push({cls,what:'was ambushed on the forward road',lost});
    continue;
   }
  }
 }
 // Repairs, if there is a workshop.
 if(C.hasFacility&&C.hasFacility(c,'workshop')){
  /* As many as the fitters got through this week (staff.js), or the old rate without them. */
  const fitted=C.staffLorryRepairs?C.staffLorryRepairs(c):null;
  let repairs=fitted!=null?fitted:TRANSPORT.repairedPerWeek;
  const asked=repairs;
  for(const cls of Object.keys(tr.broken)){
   while(repairs>=1&&tr.broken[cls]>0){tr.broken[cls]--;tr.fleet[cls]++;repairs--;}
  }
  if(repairs<asked)report.repaired=true;
  if(fitted!=null)report.lorriesRepaired=Math.round(asked-repairs);
 }
 if(events.length){
  report.transportLosses=events;
  tr.lost.unshift(...events.map(e=>({...e,operation:c.operation})));
  tr.lost=tr.lost.slice(0,20);
 }
}

/* ---- buying lorries ------------------------------------------------------------------------------ */

function buy(c     ,cls     ,n     ){
 const tr=ensure(c);
 const spec=CLASSES[cls];
 if(!spec)return'No such vehicle.';
 n=Math.max(1,Math.round(n));
 const st=C.storesOf(c);
 const cost=spec.price*n;
 if(st.credit<cost)return'Not enough credit: '+cost+' needed, '+Math.floor(st.credit)+' held.';
 st.credit-=cost;
 tr.fleet[cls]=(tr.fleet[cls]||0)+n;
 return null;
}
C.buyTransport=buy;

function summary(c     ){
 const tr=ensure(c);
 const room=capacity(c);
 return{
  fleet:Object.entries(tr.fleet).map(([cls,n])=>({key:cls,label:CLASSES[cls].label,n,
   broken:tr.broken[cls]||0,note:CLASSES[cls].note})),
  tonnesPerWeek:Math.round(room.tonnes*10)/10,
  fuelPerWeek:room.fuel,
  tripsPerWeek:Math.round(room.trips*10)/10,
  depth:depth(c),
  waiting:Math.round(tonnageOf(tr.railhead)*10)/10,
  railhead:tr.railhead,
  lastLift:tr.lastLift,
  lost:tr.lost.slice(0,6),
  /* The readout that tells a commander what to do about it. */
  advice:tonnageOf(tr.railhead)>room.tonnes*1.5
   ?'The fleet cannot keep up. Buy lorries, build a rail spur, or stop pushing so far forward.'
   :room.tonnes<1?'The fleet is not moving. Check the fuel.':null
 };
}
C.transportSummary=summary;

/* ---- the hook --------------------------------------------------------------------------------- */

C.extend({
 onCreate(c     ){ensure(c);},
 onLoad(c     ){ensure(c);},
 onOutcome(c     ,outcome     ,report     ,rng     ){
  const tr=ensure(c);
  /* Everything the theatre allocated this week went to the railhead rather than into the
     company's hands. campaign-stores.js has already added it to `held`; it is taken back out
     here and put where it actually is, so that one number — what the company is carrying —
     stays honest. */
  const arriving=report.resupply||{};
  const st=C.storesOf(c);
  for(const [key,n] of (Object.entries(arriving)       )){
   if(!(n>0))continue;
   const held=Math.min(st.held[key],n       );
   st.held[key]-=held;
   tr.railhead[key]=(tr.railhead[key]||0)+held;
  }
  lift(c,report);
  attrition(c,report,rng);
 }
});

if(typeof module!=='undefined'&&module.exports)module.exports=TRANSPORT;
})(typeof globalThis!=='undefined'?globalThis:this);
