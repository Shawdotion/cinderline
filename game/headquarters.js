/* GENERATED from src/headquarters.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The base of operations, as a place with people in it.

   Everything the campaign does between battles happens somewhere, and until now that somewhere
   was a number changing on a panel. A hospital halved recovery; a workshop made a vehicle good;
   a project consumed six engineer-weeks; twenty replacements arrived. All of it true, none of
   it anywhere.

   This is the rear area: a compound with rooms in it and people walking between them, and
   every one of those people is doing a thing the campaign is actually doing this week. It is
   not decoration and it is not a screensaver — the model here is driven entirely by campaign
   state, and if you cannot see anybody in the workshop it is because the campaign has no
   vehicles needing work.

     THE OPERATIONS ROOM   Clerks and the duty officer. Casualty returns, ammunition states and
                           the map board. The busiest room after a bad operation.
     SIGNALS               Somebody on a set, all the time. Busier when there is a signals
                           station forward.
     THE QUARTERMASTER     Crates in and crates out, and the movement between here and the
                           vehicle park is the lift that campaign-transport.js just ran.
     THE MEDICAL SECTION   One bed per man who is actually in hospital. The orderlies walk
                           between them. When a man is discharged he walks out and across to
                           the barrack room, and that is the operation he comes back for.
     THE WORKSHOP          Fitters on whatever is up on blocks. A vehicle that the campaign has
                           listed as damaged is a vehicle in a bay with two men under it.
     THE CONSTRUCTION YARD Whatever is being built forward is cut, sorted and loaded here
                           first. The pioneers are the engineers on the roster.
     THE PARADE SQUARE     Replacements being taught to do the thing. Empty when there are no
                           replacements.
     THE BARRACK ROOM      Everybody who is not doing any of the above.

   The people are the campaign's own people wherever possible: the man in the hospital bed has
   a name, a record and a reason he is there, and clicking on him opens the same card as
   clicking on him in the order of battle.

   Pure state and pure functions over it. It knows about the campaign and nothing about
   rendering. */
(function(root){
'use strict';

/* The compound. A rough L of buildings round a yard, in metres, laid out once — this is a
   plan, not a generated map, because a headquarters is a place you should learn the shape of. */
const ROOMS=[
 {key:'ops',      label:'Operations room',   x:6,  y:6,  w:26, h:18, kind:'inside'},
 {key:'signals',  label:'Signals',           x:34, y:6,  w:16, h:18, kind:'inside'},
 {key:'quarter',  label:'Quartermaster',     x:52, y:6,  w:22, h:18, kind:'inside'},
 {key:'medical',  label:'Medical section',   x:6,  y:26, w:26, h:16, kind:'inside'},
 {key:'barracks', label:'Barrack room',      x:34, y:26, w:22, h:16, kind:'inside'},
 {key:'cookhouse',label:'Cookhouse',         x:58, y:26, w:16, h:16, kind:'inside'},
 {key:'workshop', label:'Workshop',          x:78, y:6,  w:24, h:22, kind:'shed'},
 {key:'park',     label:'Vehicle park',      x:78, y:30, w:24, h:16, kind:'outside'},
 {key:'yard',     label:'Construction yard', x:6,  y:46, w:38, h:16, kind:'outside'},
 {key:'square',   label:'Parade square',     x:48, y:46, w:26, h:16, kind:'outside'},
 {key:'gate',     label:'Main gate',         x:78, y:50, w:24, h:12, kind:'outside'}
];
const BY_KEY=new Map(ROOMS.map(r=>[r.key,r]));

/* What somebody at a station is actually doing, and roughly how long each thing takes. The
   labels are the point: a man who is "drawing up the casualty return" is doing the thing the
   campaign just did to him. */
const DUTIES     ={
 ops:{role:'Clerk',tasks:[
  ['at the map board','moving the front line on the board',18],
  ['at the map board','marking where their reserves went',14],
  ['at a desk','drawing up the casualty return',22],
  ['at a desk','working out what the company is short of',20],
  ['at a desk','writing to the families',30],
  ['at the map board','plotting the next objective',16]]},
 signals:{role:'Signaller',tasks:[
  ['on the set','taking the evening situation report',16],
  ['on the set','passing the ammunition state back',12],
  ['at the bench','changing the codes',20],
  ['on the set','listening to their net',24]]},
 quarter:{role:'Storeman',tasks:[
  ['in the racks','checking what came up on the lift',14],
  ['in the racks','breaking down a pallet of small arms ammunition',18],
  ['at the counter','issuing a section its basic load',12],
  ['in the racks','counting what is left, again',20]]},
 medical:{role:'Orderly',tasks:[
  ['at a bed','changing a dressing',16],
  ['at a bed','doing the rounds',14],
  ['at the bench','making up dressings',20],
  ['at a bed','telling somebody he is going back to the line',12]]},
 workshop:{role:'Fitter',tasks:[
  ['under a hull','changing a road wheel',26],
  ['under a hull','pulling the powerpack',34],
  ['at the bench','making a part that nobody sent',24],
  ['under a hull','welding a plate over a hole',22]]},
 yard:{role:'Pioneer',tasks:[
  ['at the timber','cutting revetting for the forward trenches',22],
  ['at the wire','making up concertina',18],
  ['at the stack','loading defence stores for the lift',16],
  ['at the bench','filling sandbags, which is most of this job',26]]},
 square:{role:'Instructor',tasks:[
  ['on the square','teaching the replacements to load in the dark',24],
  ['on the square','section battle drill, for the fourth time',28],
  ['on the square','watching them get it wrong',20]]},
 cookhouse:{role:'Cook',tasks:[
  ['at the range','feeding whoever is here',24],
  ['at the range','making tea, which is the real work',14]]},
 barracks:{role:'Off duty',tasks:[
  ['on a cot','asleep',40],
  ['at the table','writing a letter',30],
  ['at the table','cleaning a weapon',22],
  ['at the door','waiting to be told something',18]]},
 park:{role:'Driver',tasks:[
  ['at a lorry','checking the oil before the run',16],
  ['at a lorry','loading for the forward dump',22],
  ['at a lorry','changing a wheel',20]]},
 gate:{role:'Sentry',tasks:[
  ['at the barrier','on the gate',40],
  ['at the barrier','checking a lorry in',14]]}
};

const HQ={
 ROOMS,DUTIES,
 walkSpeed:1.3,                // metres per second, which is a man walking indoors
 /* How often the establishment of the place is recomputed from the campaign. A headquarters
    does not reorganise itself every frame. */
 reviewEvery:9,
 /* Nobody is at a station for ever; this is how long before somebody wanders off to do
    something else, which is what makes the place look alive rather than staffed by statues. */
 errandChance:.22
};
root.CinderHQ=HQ;

/* ---- who is here ------------------------------------------------------------------------------

   Everybody in the compound is either one of the campaign's own people — a wounded man, an
   engineer, an unposted replacement — or a member of the permanent staff, who are generated
   once and stay. The permanent staff exist because a headquarters has clerks and cooks and the
   roster does not model them; they are named so that the place has people in it rather than
   figures. */
/* The same pool the roster is drawn from, so a clerk in the orderly room and a rifleman in a
   section come from one list rather than two that overlap by half. */
const NAMES=(typeof globalThis!=='undefined'&&globalThis.CinderNames)||
 {FIRST:['Casey','Riley','Avery','Ellis'],LAST:['Foster','Ward','Singh','Hayes']};
const FIRST=NAMES.FIRST,LAST=NAMES.LAST;

function rng(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

function point(room     ,r     ){
 return{x:room.x+2+r()*(room.w-4),y:room.y+2+r()*(room.h-4)};
}

function create(campaign     ){
 const r=rng((campaign.seed^0x4e17)>>>0);
 const state     ={
  time:0,reviewAt:0,
  people:[],
  serial:0,
  /* What is visible in each room that is not a person: beds with men in them, hulls on blocks,
     crates on the floor. All of it read from the campaign. */
  props:{},
  notes:[]
 };
 /* The permanent staff. Small, fixed, and named. */
 const permanent=[['ops',3],['signals',2],['quarter',2],['cookhouse',1],['gate',1]];
 for(const [key,n] of permanent)
  for(let i     =0;i<n;i++)
   state.people.push(makePerson(state,key,
    FIRST[Math.floor(r()*FIRST.length)]+' '+LAST[Math.floor(r()*LAST.length)],null,r));
 return state;
}

function makePerson(state     ,duty     ,name     ,campaignId     ,r     ){
 const room=BY_KEY.get(duty)||BY_KEY.get('barracks');
 const at=point(room,r||Math.random);
 return{
  id:'hq'+(++state.serial),
  name,campaignId,
  duty,
  x:at.x,y:at.y,
  goal:null,
  station:duty,
  task:null,taskUntil:0,
  where:'',doing:'',
  role:(DUTIES[duty]||DUTIES.barracks).role,
  bearing:0,
  /* A man in a hospital bed does not walk about. */
  bedbound:false
 };
}

/* ---- the establishment, recomputed from the campaign --------------------------------------------

   This is the part that makes the place a readout rather than an animation: who is in the
   compound, and where, is decided by what the campaign holds. */
function review(state     ,campaign     ){
 const C=root.CinderCampaign;
 if(!C)return;
 const r=rng((campaign.seed^Math.round(state.time))>>>0);
 const wanted=new Map();               // campaignId → duty

 /* The wounded are in the medical section, one bed each, and they are the campaign's own
    people with their own names and their own wounds. */
 for(const man of campaign.roster){
  if(man.state==='WOUNDED')wanted.set(man.id,'medical');
 }
 /* Engineers who are not deployed forward are in the construction yard when something is being
    built, and in the barrack room when it is not. */
 const building=(campaign.works&&campaign.works.projects.length)>0;
 const orbat=C.orbatOf?C.orbatOf(campaign):null;
 const depot=orbat?orbat.sections.find((s     )=>s.type==='depot'):null;
 const unposted=depot?depot.members:[];
 for(const id of unposted){
  const man=campaign.roster.find((s     )=>s.id===id);
  if(!man||man.state!=='FIT')continue;
  wanted.set(id,man.role==='ENGINEER'&&building?'yard':
   man.operations<=1?'square':'barracks');
 }
 /* A few engineers from the fighting sections are back for the working party when there is a
    project on: a company builds with the people it has. */
 if(building){
  const pioneers=campaign.roster.filter((s     )=>s.state==='FIT'&&s.role==='ENGINEER'&&!wanted.has(s.id));
  for(const man of pioneers.slice(0,3))wanted.set(man.id,'yard');
 }

 /* Remove anybody the campaign no longer has here, and add anybody new. */
 state.people=state.people.filter((p     )=>!p.campaignId||wanted.has(p.campaignId));
 for(const p of state.people){
  if(!p.campaignId)continue;
  const duty=wanted.get(p.campaignId);
  if(duty&&duty!==p.duty){p.duty=duty;p.station=duty;p.goal=null;p.task=null;p.taskUntil=0;}
  wanted.delete(p.campaignId);
 }
 for(const [id,duty] of wanted){
  const man=campaign.roster.find((s     )=>s.id===id);
  if(!man)continue;
  const person=makePerson(state,duty,man.name,id,r);
  person.role=man.role;
  person.bedbound=duty==='medical'&&man.outFor>1;
  state.people.push(person);
 }

 /* The props. Beds with men in them, hulls on blocks, crates waiting for a lorry. */
 /* Hulls on blocks are vehicles that were knocked out and are being worked on, not the gap
    between what the company owns and what it is entitled to. */
 const damaged=Math.max(0,campaign.vehicleWrecks||0);
 const waiting=C.tonnageOf&&campaign.transport?C.tonnageOf(campaign.transport.railhead):0;
 state.props={
  beds:campaign.roster.filter((s     )=>s.state==='WOUNDED').length,
  hulls:Math.min(3,damaged),
  vehicles:campaign.vehicles,
  lorries:campaign.transport?Object.values     (campaign.transport.fleet).reduce((a,b)=>a+b,0):0,
  broken:campaign.transport?Object.values     (campaign.transport.broken).reduce((a,b)=>a+b,0):0,
  crates:Math.min(14,Math.round(waiting)),
  projects:(campaign.works&&campaign.works.projects)||[],
  /* What the operations room is dealing with this week. */
  headline:headline(campaign)
 };

 /* Fitters appear when there is something to fit. This is the clearest example of the whole
    idea: an empty workshop means the campaign has nothing broken. */
 const fitters=state.people.filter((p     )=>p.duty==='workshop');
 const wantFitters=state.props.hulls>0||state.props.broken>0?Math.min(4,state.props.hulls+state.props.broken):0;
 while(fitters.length<wantFitters){
  const p=makePerson(state,'workshop',
   FIRST[Math.floor(r()*FIRST.length)]+' '+LAST[Math.floor(r()*LAST.length)],null,r);
  state.people.push(p);fitters.push(p);
 }
 while(fitters.length>wantFitters){
  const p=fitters.pop();
  state.people=state.people.filter((x     )=>x!==p);
 }
 /* Drivers, one per few lorries, because somebody has to drive them. */
 const drivers=state.people.filter((p     )=>p.duty==='park');
 const wantDrivers=Math.min(4,Math.ceil((state.props.lorries||0)/3));
 while(drivers.length<wantDrivers){
  const p=makePerson(state,'park',
   FIRST[Math.floor(r()*FIRST.length)]+' '+LAST[Math.floor(r()*LAST.length)],null,r);
  state.people.push(p);drivers.push(p);
 }
 while(drivers.length>wantDrivers){
  const p=drivers.pop();
  state.people=state.people.filter((x     )=>x!==p);
 }
}

/* The one line the operations room is working on, which is the campaign's current problem. */
function headline(campaign     ){
 const C=root.CinderCampaign;
 if(!C)return'';
 if(campaign.over)return'The campaign is over.';
 const s=C.strength(campaign);
 const store=C.storeSummary?C.storeSummary(campaign):null;
 const theatre=C.theatreSummary?C.theatreSummary(campaign):null;
 if(s.fit<20)return'The company cannot field a fighting sub-unit.';
 if(store&&store.worst&&store.worst.operations<1)
  return'Short of '+store.worst.label.toLowerCase()+'.';
 if(theatre&&theatre.isolated)return theatre.isolated+' sector(s) out of supply.';
 if(theatre)return'Next objective: '+theatre.objectiveName+'.';
 return'';
}

/* ---- a second in the compound ------------------------------------------------------------------- */

function step(state     ,campaign     ,dt     ){
 state.time+=dt;
 if(state.time>=state.reviewAt){
  state.reviewAt=state.time+HQ.reviewEvery;
  review(state,campaign);
 }
 const r=rng(Math.round(state.time*97)^state.people.length);
 for(const person of state.people){
  if(person.bedbound){
   person.doing=person.doing||'in a bed, waiting to be fit again';
   person.where='in the medical section';
   continue;
  }
  /* Walking somewhere. */
  if(person.goal){
   const dx=person.goal.x-person.x,dy=person.goal.y-person.y;
   const d=Math.hypot(dx,dy);
   if(d<.45){
    person.x=person.goal.x;person.y=person.goal.y;
    person.goal=null;
    startTask(person,state,r);
   }else{
    const step=Math.min(d,HQ.walkSpeed*dt);
    person.x+=dx/d*step;person.y+=dy/d*step;
    person.bearing=Math.atan2(dy,dx);
    person.doing='walking across to '+(BY_KEY.get(person.station)?.label||'the compound').toLowerCase();
   }
   continue;
  }
  /* Working. */
  if(state.time<person.taskUntil)continue;
  /* Done. Either another task here, or an errand somewhere else — which is what puts people in
     the yard between the buildings and makes the place read as one organisation. */
  if(r()<HQ.errandChance){
   const options=errandsFor(person,state);
   const to=options[Math.floor(r()*options.length)]||person.duty;
   person.station=to;
  }else person.station=person.duty;
  const room=BY_KEY.get(person.station)||BY_KEY.get('barracks');
  person.goal=point(room,r);
 }
}

/* Where somebody would plausibly have to go. These are the movements that actually happen in a
   rear area: stores to the vehicle park, the yard to the stores, everybody to the cookhouse. */
function errandsFor(person     ,state     ){
 switch(person.duty){
  case'quarter':return['park','yard','ops'];
  case'yard':return['quarter','park'];
  case'park':return['quarter','workshop','gate'];
  case'workshop':return['park','quarter'];
  case'ops':return['signals','quarter'];
  case'signals':return['ops'];
  case'medical':return['quarter','ops'];
  case'square':return['barracks','quarter'];
  case'barracks':return['cookhouse','square','quarter'];
  case'cookhouse':return['barracks'];
  default:return['cookhouse'];
 }
}

function startTask(person     ,state     ,r     ){
 const duty=DUTIES[person.station]||DUTIES.barracks;
 const pick=duty.tasks[Math.floor(r()*duty.tasks.length)];
 person.where=pick[0];
 person.doing=pick[1];
 person.taskUntil=state.time+pick[2]*(.7+r()*.6);
 person.role=duty.role;
}

/* ---- readouts ------------------------------------------------------------------------------------ */

function summary(state     ){
 const rooms     ={};
 for(const person of state.people){
  const key=person.goal?person.station:person.station;
  rooms[key]=(rooms[key]||0)+1;
 }
 return{
  people:state.people.length,
  rooms,
  props:state.props,
  busiest:Object.entries     (rooms).sort((a,b)=>b[1]-a[1])[0]
 };
}

const API={ROOMS,DUTIES,HQ,create,step,review,summary,roomOf:(key     )=>BY_KEY.get(key)};
root.CinderHQ=Object.assign(HQ,API);
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
