/* GENERATED from src/town-lod.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — the level-of-detail contract for persons, and the town's start (LIVING-PLAN §2.2, §2.7, §8.3 D; living-
   population.md §9, §10.3). Owner: D.

   ONE PERSON, TWO FORMS. A person is a row in the register (Tier 2) or a unit on the battle's map (Tier 0), never both and
   never neither; moving between them changes the resolution, never the mind (the same store, the same choice function,
   the same dice). Stage 1 has no Tier 1: on the map's window a person is a unit or a row in his dwelling. Stage 2's
   K2 adds the walker (Tier 1, below: "TIER 1: THE WALKER"), under S.tier1Model.

   PROMOTION (onto the map), on any of: a line of sight from any agent on the map (a man, an officer, one of the infected)
   to him; his own act outside his building inside the window (his decision takes him out, or his walk reaches the
   window's edge); one of the infected, or anybody of the battle, inside his building; possession. Nearness alone does
   not promote (R21), and there is no cap: a fight that brings six hundred people out costs what it costs.
   FIRST NIGHT opens otherwise (S.fnStartModel, below): the window's people are all on the map from the first second, where
   the register has them, and none is demoted while the window is live.
   DEMOTION after 30 s with no trigger and nobody of ours or theirs in sight (living-population.md §9.1's hysteresis),
   and only indoors (no Tier 1 yet): his store kept and coarsened (know.js), his row's view computed from it, his
   pending decision handed back to the town at the same time. A unit that walks off the map's edge with somewhere to
   go becomes a row walking there.

   THE BARRIER (LIVING-PLAN §2.7): the battle speaks to the town only through P.townInput (sounds, what happened to the
   people on the map) and hears it only through the outputs applied at the next second (people walking into the window,
   a row turning in a window house, an infected row reaching the edge). Promotion is decided on the battle's side from
   the simulation alone (lines of sight from simulated agents), never from what is drawn.

   THE START (living-population.md §10.3): S.townPreroll runs a town at Tier 2 from its first case until the first
   answered 911 call the police attend; the window goes where that call came from. A night that fizzles (it happens:
   a branching process) draws the next one. Nothing after the first call is scripted.

   S.townLodModel.on is the switch (in S.livingSwitches). Off, nobody is promoted or demoted and the battle's sounds do
   not reach the town. */
(function()     {
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P_=S.prototype;

const LOD     ={
 on:true,
 /* How far an agent on the map makes out a person through a window (EST): by day; at night into a lit room; into a
    dark one. A man at the door, or in the room, always. */
 sight:{day:45,lit:30,dark:5},
 eye:1.6,
 demoteAfter:null,              // S.livingParams.demoteAfter (30 s)
 soundSquare:16,                // m: the men index's squares, the battle's sounds summed in them each second (§3.6)
 stats:{promoted:0,demoted:0,byWhy:{},bound:0,entered:0,turnedOnMap:0,edgeExits:0,tier0Decisions:0,soundInputs:0}
};
S.townLodModel=LOD;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('townLodModel'))L.push('townLodModel');}
/* Living 1b — THE BITE GOES ONTO THE MAP WITH HIM, AND HIS TURNING COMES BACK TO HIS ROW. A person of the register promoted
   while exposed (bitten at Tier 2: one of the evening's arrivals walking home through the window, a husband bitten in his
   kitchen) became a unit with no bite on him. The town's turn waits for him to be a row again (town-contact.js: on the map
   infection.js turns the unit), and infection.js knew of no bite, so on the map he never turned. The other way, a person
   who turned on the map (infection.js zTurn), or died bitten there and got up, was read back into his row as dead, and the
   one he became was nobody's. Found measuring FIRST NIGHT's arrivals (UPDATE-LIVING-1B-S.md §5): a passenger off the
   evening bus who had phoned 911 from Main Street walked the window exposed for forty minutes past his time.
   Now the unit carries his row's bite as infection.js keeps one (when, where on him, his own clock), so he turns on the map
   at his row's time. A dose more on the map brings the row's time forward. When he turns or gets up, his row is the one he
   became: infected, then put down when that one is. S.exposedOnMapModel.on is the switch (in S.livingSwitches): off, as
   before. Nothing turns on the map without infection.js (S.infectionModel). */
const EXM={on:true,stats:{carried:0,turned:0,rose:0}};
S.exposedOnMapModel=EXM;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('exposedOnMapModel'))L.push('exposedOnMapModel');}

const PK=S.townPlaceKinds,ST=S.townStates;
const WHY     ={sight:0,act:1,entered:2,possessed:3,edge:4,turned:5,start:6};
S.townPromoteWhy=WHY;

/* ---- building a town ---------------------------------------------------------------------------------------- */
/* spec: {seed, size or population, start}. The plan, the register, the evening, the households as groups. */
S.townBuild=function(spec     ){
 const town=S.newTown(spec);
 town.log=S.townNewLog();
 S.townFillPlan(town);
 S.townRegisterBuild(town);
 S.townDayStart(town);
 if(S.townGroupsBuild)S.townGroupsBuild(town);
 if(S.townContactState)S.townContactState(town);
 return town;
};
/* Run a town at Tier 2 to town time tEnd, a step at a time (the result does not depend on the step: everything is an
   event at its own time). until(town) stops it early. Returns the time it stopped. */
S.townRun=function(town     ,tEnd     ,step     ,until     ){
 step=step||5;
 let t=town.clock.t;
 while(t<tEnd){t=Math.min(tEnd,t+step);S.townStep(town,t,[],[]);if(until&&until(town))break;}
 return t;
};
/* FIRST NIGHT's start: nights from spec.seed on, each run from its first case until the first answered 911 call the
   police attend (or opts.maxHours), the first that has one kept. Returns {town, call, tries, fizzled}. */
S.townPreroll=function(spec     ,opts     ){
 opts=opts||{};
 const tries=opts.tries||6,hours=opts.maxHours||5;
 const fizzled=[];
 for(let k=0;k<tries;k++){
  const sp={...spec,seed:(spec.seed|0)+k};
  const town=S.townBuild(sp);
  const p0=S.townSeedOutbreak(town,opts.seedOpts||{});
  const t0=town.clock.t;
  S.townRun(town,t0+hours*3600,opts.step||5,(tw     )=>!!tw.firstAttended);
  if(town.firstAttended)return{town,call:opts.later?runOn(town,opts.later,opts.step||5):town.firstAttended,tries:k+1,fizzled,seedPerson:p0};
  fizzled.push(sp.seed);
 }
 return{town:null,call:null,tries,fizzled};
};
/* FIRST NIGHT's "How it begins", LATER IN THE NIGHT (mission-firstnight.js S.firstNightBeginsModel; the player's STARTING
   CONDITION, not tuning): the night run on past its first attended call by its own branching, to a later hour (later.at,
   town seconds: 01:00 is 25 h) or to its Nth attended call (later.calls), never past later.cap; the window then goes on
   the last call the police attend by then (the Nth). Nothing is spawned: the town at that hour is what its evening made.
   Returns that call, in the first attended call's shape. */
function runOn(town     ,later     ,step     ){
 const att=()=>(town.works&&town.works.answered||[]).filter((a     )=>a.attend);
 const cap=later.cap||28*3600;
 if(later.at!=null){if(town.clock.t<later.at)S.townRun(town,Math.min(later.at,cap),step);}
 else if(later.calls>1&&att().length<later.calls&&town.clock.t<cap)S.townRun(town,cap,step,()=>att().length>=later.calls);
 const A=att(),a=later.calls>1&&A.length>=later.calls?A[later.calls-1]:A[A.length-1];
 town.laterRun={at:town.clock.t,attended:A.length,asked:later};
 return a&&a.id!==town.firstAttended.id?{id:a.id,from:a.from,t:a.t,words:a.words,kind:a.kind,cell:a.cell,place:a.place,log:-1}:town.firstAttended;
}
S.townPrerollRunOn=runOn;

/* FIRST NIGHT's start (mission-firstnight.js, area C's): the night pre-rolled from its first case to the first answered
   911 call the police attend, and the window (the battle's map, w x h) placed on that call's place. Null when every
   night tried fizzled. The battle then opens the window on itself (P.townBind). */
S.firstNightPreroll=function(spec     ){
 spec=spec||{};
 /* spec.seedOpts goes to the seeding (town-contact.js): FIRST NIGHT asks for the evening's arrivals (Living 1b). */
 /* K4 (town-worker.js, S.townWorkerModel): the one the worker made for this seed and spec, if the page asked for it first;
    the same town either way. */
 const sp={seed:spec.seed|0,size:spec.size||'standard'},op     ={maxHours:spec.maxHours||5,tries:spec.tries||6,seedOpts:spec.seedOpts};
 /* (6.3.2) LATER IN THE NIGHT: the spec's, else the battle's settings' (mission-firstnight.js); in the options only when
    asked for, so the QUIET night's (and the worker's cache key) is as it was. */
 const later=spec.later!==undefined?spec.later:S.firstNightLater?S.firstNightLater(S.settings):null;
 if(later)op.later=later;
 const R=(S.townPrerollCached&&S.townPrerollCached(sp,op))||S.townPreroll(sp,op);
 if(!R.town)return null;
 /* On what the call reports (where the officers are sent), which is the caller's house or the street he is in. */
 const town=R.town,q=S.townCallPoint(town,R.call)||S.townPlaceXY(town,R.call.place),m=spec.map||{w:360,h:360};
 S.townSetWindow(town,q.x,q.y,m.w,m.h);
 town.preroll={tries:R.tries,fizzled:R.fizzled,seedPerson:R.seedPerson,call:R.call};
 return town;
};
P_.townBind=function(town     ){return this.townOpenWindow(town);};

/* ---- the window --------------------------------------------------------------------------------------------- */
S.townCellInWindow=function(town     ,c     ){
 const W=town.plan.window;if(!W||!town.windowLive||!LOD.on)return false;
 const p=S.townCellXY(town.plan,c),h=town.plan.cell/2;
 /* A cell is in the window when its middle is (a 100 m cell is the far tier's resolution). */
 return p.x>=W.x&&p.x<W.x+W.w&&p.y>=W.y&&p.y<W.y+W.h&&h>0;
};
S.townKeyInWindow=function(town     ,key     ){
 const W=town.plan.window;if(!W||!town.windowLive||!LOD.on)return false;
 if(S.townPlaceKind(key)===PK.dwelling){const b=W.bind;return!!(b&&b.dwellings[S.townPlaceId(key)]);}
 const p=S.townPlaceXY(town,key);return S.townInWindow(town.plan,p.x,p.y);
};
/* Open the window on this battle: the town attached (the 1 Hz exchange), the window's households seated in the raised
   buildings, the window live. The battle must be an outbreak battle (people are People 5.5 units). */
P_.townOpenWindow=function(town     ){
 this.townAttach(town);
 const W=town.plan.window;if(!W)throw new Error('town: set the window first (S.townSetWindow)');
 S.townBindWindow(town,this.buildings||[]);
 town.windowLive=true;LOD.stats.bound++;
 this._townLod={seen:{},sounds:[],byBuilding:null};
 /* Stage 2, K1: the talk on the map (talk.js's lane), from the first window opened with the model on. */
 if(S.talkModel&&S.talkModel.on&&S.talkLaneOn)S.talkLaneOn();
 /* (6.3.2) FIRST NIGHT's "How it begins", ALREADY AMONG THEM (mission-firstnight.js): its share of the window's people
    turned where they are, now that the dwellings are seated and before anybody is put on the map. Nothing otherwise. */
 if(this.firstNightBeginsAmong)this.firstNightBeginsAmong(town);
 /* FIRST NIGHT: the district as it is living when the call comes, everybody where he is (S.fnStartModel, below). */
 if(FNS.on&&this.outbreak&&this.outbreak.mission==='firstnight'){fnOpen(this,town);return town;}
 /* Stage 1 has no Tier 1 (LIVING-PLAN §8.9): a person or one of the infected out in the window's streets when it
    opens is out of doors on the map by his own act, so he is a unit there, in his own cell's street. (People indoors
    stay rows until somebody sees in.) */
 const P=town.reg.persons;
 for(let pid=0;pid<town.reg.count;pid++){
  if(P.tier[pid]!==2||!(P.state[pid]<=ST.exposed||P.state[pid]===ST.infected))continue;
  const key=S.townPlaceOf(town,pid),k=S.townPlaceKind(key);
  if(k!==PK.cell&&k!==PK.trip)continue;
  const cell=S.townPlaceCell(town,key);if(!S.townCellInWindow(town,cell))continue;
  const at=streetPoint(this,town,cell,pid);
  /* K2: unseen, a man of the street is a walker going where he was going. */
  if(T1.on&&P.state[pid]===ST.well&&!t1Seen(this,town,pid,at.x,at.y,false)){
   const T_=P.trip[pid]>=0?town.reg.trips[P.trip[pid]]:null;
   if(T_&&T_.purpose>=0)P.plan[pid]=T_.purpose;
   this.tier1Enter(pid,at,T_?T_.to:null,'open');continue;
  }
  this.promote(pid,'act',at);
 }
 return town;
};
/* A point of a window cell's street on the map: near its middle, spread by the person's id (a hash, never his dice). */
function streetPoint(sim     ,town     ,cell     ,pid     ){
 const q=S.townCellXY(town.plan,cell),b=toBattle(town,q.x,q.y),h=town.plan.cell/2;
 const p={x:clamp(b.x+(S.livingDice(town.seed,pid,71)-.5)*h,3,sim.map.w-3),y:clamp(b.y+(S.livingDice(town.seed,pid,72)-.5)*h,3,sim.map.h-3)};
 const r=sim.roadPointNear?sim.roadPointNear(p):null;
 return r&&Math.hypot(r.x-p.x,r.y-p.y)<h?r:sim.standable?sim.standable(p,.3):p;
}
/* A town point's battle point, and back. */
const toBattle=(town     ,x     ,y     )=>({x:x-town.plan.window.x,y:y-town.plan.window.y});
const toTown=(town     ,x     ,y     )=>({x:x+town.plan.window.x,y:y+town.plan.window.y});
S.townToBattle=toBattle;S.townToTown=toTown;
/* Where a dwelling's people are on the map: its building and room. */
function seatOf(sim     ,town     ,dwId     ){
 const b=town.plan.window.bind&&town.plan.window.bind.dwellings[dwId];if(!b)return null;
 const B=sim.buildings[b.b];if(!B)return null;
 const room=(B.rooms||[]).find((r     )=>r.id===b.room)||(B.rooms||[])[0];
 return{building:B,room};
}

/* ---- FIRST NIGHT's opening: the district as it is living when the call comes --------------------------------------
   In First Night 6.2 the people all started outside, where most should have been indoors and only some out, each
   about his ordinary business; the opening looked rough. At the window's
   opening only the people out in its streets came onto the map, each dropped near the middle of his 100 m cell on a road
   point, where he crouched ("Hiding"), while everybody at home stayed a row, unseen, until somebody looked in; and a
   person indoors on the map went back to his row after 30 s unseen. The opening was a few people standing about in the
   roads and nobody in the houses.
   Now, on FIRST NIGHT, the window's people are on the map from the first second, where the register has them:
   - AT HOME (or visiting), inside their dwelling's building, over its rooms by what they are doing at that hour, read
     from their rows and never from new dice: the asleep lying in the bedrooms; anybody within half an hour of his bedtime
     getting ready for it in one; a teenager in his room; in a third of the households one adult in the kitchen, fewer as it gets later (a hash of the household);
     the rest sat in the living room. A room's use is read from the building's plan: the largest is the living room, the
     largest through a door from it the kitchen, the rest bedrooms (a flat is its seat room and the next one).
   - AT A PLACE OF THE WINDOW (the bar, a shop, the bus station, a workplace), inside the building it is seated in
     (town-plan.js S.townBindSites): its staff at work, its customers in twos facing each other, a pair of a bar's at
     its door.
   - OUT OF DOORS, on the pavement between where he set out from and where he is going, as far along as his trip has
     come (by his own door, on his porch or in his yard, when he has just left or has nearly come home), walking on; a man
     stood in a street with no trip on its pavement, going home.
   Nobody is demoted while the window is live: the battle carries everybody, measured below.
   STAGE 2 (merged at Neighbourhood 6.3, UPDATE-LIVING-2.md §13.2). On a window raised from a grown plan a dwelling's rooms
   are its own unit's, by their labels (grownRooms), and a place stands in its own raised building; upstairs (most houses'
   bedrooms, the flats over the shops) nobody can stand until G3, so who is there by his row (asleep, going to bed, a
   teenager in his room, a flat's household) stays a row there, and a man going to bed walks to the foot of his stair and
   becomes one (the one demotion: where the map cannot hold him). On a window too large to carry everybody at real time
   (the grown 1 km one) only the nearest FNS.most to the call are put on the map (fnRing); the rest are the town's own
   forms, rows at home and walkers (Tier 1), and come on at their evening when the night reaches them. All of them are
   drawn in the 3D view (S.tier1Layer.world).
   CALM, each goes on with his evening (a small decision every minute or two from his own hashed dice: another room, the
   kitchen, a window, sitting down; to bed at his row's bedtime), and his routine's events reach him through the barrier
   (town-day.js): a bar's customers walk home at their time, the night shift goes out to work. The first thing that is
   not calm — one of the infected seen, a shot or a scream heard, terror, a plan of his own (choose.js), an officer come to
   him — ends it for good, and People 5.5 and his plan take him as before. What the district has heard before the call (a
   standard night opens with most of it alarmed by rumour and screams) is his decision's to act on, not this: until it
   does he goes on, at the window more often.
   COST (headless, seed 1, 120 s; UPDATE-FIRST-NIGHT-62.md §11): see the record.
   S.fnStartModel.on is the switch (S.livingSwitches): off, the opening is as it was, to the bit. */
const FNS     ={
 on:true,
 life:[40,150],                 // s between a person's small decisions at home (EST)
 siteLife:[60,200],             // ...at a place of the window: staff and customers move less (EST)
 /* Calm: People 5.5's fear below its 'badly frightened' (.6, where a person crouches), no report heard (a shot, a blast,
    a scream, a door broken in) within its reach for 30 s (indoors .6 of it, the shell's), and his view's alarm below .7;
    a lesser alarm (a rumour, a scream far off) leaves him at his evening, at the window more often, until his own
    decision (choose.js, on the map at its due time) takes him off his routine. EST */
 calm:{fear:.6,alarm:.7,heard:30,indoor:.6,window:.35},
 kitchen:21.5*3600,             // somebody of a household at the sink or the stove after dinner: a share of households
 kitchenShare:.35,              // at eight, falling to none by half past nine (EST; ATUS has food and clean-up at a few % of people then)
 bedSoon:1800,                  // within half an hour of his bedtime he is getting ready for bed (EST)
 bedLate:1800,                  // half an hour past it, calm and at home, he goes (his routine's call may not reach him)
 porch:8,                       // m from his door: on his porch or in his yard, not on the pavement
 pavement:.9,                   // m beyond the road's edge (district-gen.js leaves 1.5 m between a road and its block)
 /* The most of the window's people put on the map at the opening (fnRing): on Stage 1's windows and the grown 480 m one
    everybody fits (the 480 m window's 546 at 10.8 ms a step headless, seed 1); the grown 1 km window's 2,311 do not
    (36.1 ms a step, past real time). EST from those two. */
 most:600,
 stats:{home:0,site:0,out:0,porch:0,street:0,infected:0,moves:0,beds:0,ended:0,routine:0,arrived:0,up:0,upstairs:0,far:0,ring:null,ringIn:0,broughtOn:0}
};
S.fnStartModel=FNS;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('fnStartModel'))L.push('fnStartModel');}
const fnLive=(sim     )=>FNS.on&&!!(sim._townLod&&sim._townLod.fn);
/* Is (x, y) where the window's people are on the map (fnOpen's ring; everywhere when the window carries everybody)? */
const fnNear=(sim     ,x     ,y     )=>{const F=sim._townLod&&sim._townLod.fn;return!F||!F.ring||F.ring.has(x,y);};
const lifeDice=(town     ,pid     ,L     )=>S.livingDice((town.seed^0x5ea7)>>>0,pid,1000+(L.n++));
const gcd=(a     ,b     )        =>b?gcd(b,a%b):a;
const area=(r     )=>(r.x1-r.x0)*(r.y1-r.y0);

function fnOpen(sim     ,town     ){
 const P=town.reg.persons,bind=town.plan.window.bind;
 const F     =sim._townLod.fn={homes:{},rooms:{},ring:null,up:new Map()};town.fnStart=true;
 if(S.townBindSites)S.townBindSites(town,sim.buildings||[]);
 const t=town.clock.at0+sim.time;
 const take=(j     )=>P.tier[j]===2&&(P.state[j]<=ST.exposed||P.state[j]===ST.infected);
 /* Who is where, before anybody is put on the map: the households, the places, the street's people and the parties on
    their way, each in the order of its id. */
 const homes=[],sites=[],street=[],trips=new Map();
 for(const d of Object.keys(bind.dwellings).map(Number).sort((a,b)=>a-b)){
  const occ=S.townOcc(town,S.townPlace(PK.dwelling,d)).filter(take).sort((a     ,b     )=>a-b);if(!occ.length)continue;
  const s=seatOf(sim,town,d);if(s)homes.push({d,occ,x:s.building.x,y:s.building.y});
 }
 const bs=bind.sites||{};
 for(const sid of Object.keys(bs).map(Number).sort((a,b)=>a-b)){
  const occ=S.townOcc(town,S.townPlace(PK.site,sid)).filter(take).sort((a     ,b     )=>a-b);if(!occ.length)continue;
  const B=sim.buildings[bs[sid]];if(B)sites.push({sid,occ,x:B.x,y:B.y});
 }
 for(let j=0;j<town.reg.count;j++){
  if(!take(j))continue;
  const key=S.townPlaceOf(town,j),k=S.townPlaceKind(key);if(k!==PK.cell&&k!==PK.trip)continue;
  const cell=S.townPlaceCell(town,key);if(!S.townCellInWindow(town,cell))continue;
  if(P.state[j]!==ST.infected&&P.trip[j]>=0&&town.reg.trips[P.trip[j]]){const T=P.trip[j];(trips.get(T)||trips.set(T,[]).get(T)).push(j);continue;}
  street.push({j,cell});
 }
 /* On a window too large to carry everybody at real time (the grown 1 km one), the nearest to the call and our men. */
 F.ring=fnRing(sim,town,homes,sites,street,trips);
 let n=0;
 /* At home, or visiting. At a place of the window. */
 for(const h of homes)if(fnNear(sim,h.x,h.y))n+=fnHome(sim,town,h.d,h.occ,t,'start',false);
 for(const s of sites)if(fnNear(sim,s.x,s.y))n+=fnSite(sim,town,s.sid,s.occ,'start');
 /* Out of doors: stood in a street, or walking on (beyond the ring, a walker: Tier 1). */
 for(const {j,cell} of street){
  if(P.state[j]===ST.infected){const p=pavementIn(sim,town,cell,j),u=sim.promote(j,'start',p);if(u){settle(sim,u,p);FNS.stats.infected++;}continue;}
  /* In a street with no trip: on his own porch when it is his own street, else on its pavement; going home. */
  const home=S.townHomeKey(town,j),door=home>=0&&S.townPlaceCell(town,home)===cell?doorOf(sim,town,home):null;
  const p=door||pavementIn(sim,town,cell,j);
  if(!fnNear(sim,p.x,p.y)&&P.state[j]===ST.well){if(sim.tier1Enter(j,p,home>=0?home:null,'open'))FNS.stats.far++;continue;}
  const u=sim.promote(j,'start',p);if(!u)continue;settle(sim,u,p);
  if(door)FNS.stats.porch++;else FNS.stats.street++;
  if(home>=0)startOut(sim,town,u,home,'Walking home');
  n++;
 }
 for(const [tid,members] of [...trips].sort((a,b)=>a[0]-b[0]))n+=walking(sim,town,town.reg.trips[tid],members,t);
 /* The district's people, for the night's report (mission-firstnight.js counts its rows at home otherwise). */
 const O=sim.outbreak&&sim.outbreak._fn;if(O)O.people=Math.max(O.people||0,n);
 sim.menIndexStale?.();
}
/* THE RING (Stage 2's grown window). On the 1 km window every household on the map at once is 2,311 people on seed 1, at
   36.1 ms a step headless (slower than real time, 33 ms, before the page draws anything). So when the window holds more
   than FNS.most, those nearest the call's place (and our men, when any are on the map at the opening) are on the map,
   whole households, places and parties together, out to the distance that takes FNS.most; the rest are the town's
   other forms: a household at home its rows (K2's households indoors in full, drawn in the 3D view), a party on its way
   walkers (Tier 1). A walker who comes inside the ring comes onto the map; a household beyond it comes on when one of
   ours or theirs sees in or comes in (the barrier's rule), at its evening. The ring is from the simulation alone (the
   call, the men), never the camera. Null (everybody on the map) when the window carries them all, or with Tier 1 off. */
function fnRing(sim     ,town     ,homes     ,sites     ,street     ,trips     ){
 if(!T1.on||!(FNS.most>0))return null;
 const A=[fnCall(sim,town)];
 for(const u of sim.units)if(u.alive&&!u.editorRemoved&&u.team===0&&!u.civ&&!u.zombie)A.push({x:u.x,y:u.y});
 const near=(x     ,y     )=>{let d=Infinity;for(const a of A){const e=Math.hypot(x-a.x,y-a.y);if(e<d)d=e;}return d;};
 const parts       =[];let total=0;
 const add=(x     ,y     ,n     )=>{parts.push({d:near(x,y),n});total+=n;};
 for(const h of homes)add(h.x,h.y,h.occ.length);
 for(const s of sites)add(s.x,s.y,s.occ.length);
 const at=(c     )=>{const q=S.townCellXY(town.plan,c);return toBattle(town,q.x,q.y);};
 for(const e of street){const b=at(e.cell);add(b.x,b.y,1);}
 for(const [,m] of trips){const b=at(S.townPlaceCell(town,S.townPlaceOf(town,m[0])));add(b.x,b.y,m.length);}
 if(total<=FNS.most)return null;
 parts.sort((a,b)=>a.d-b.d);
 let k=0,R=0;for(const p of parts){if(k>=FNS.most)break;k+=p.n;R=p.d;}
 FNS.stats.ring={R:+R.toFixed(1),near:k,of:total};
 return{R,has:(x     ,y     )=>near(x,y)<=R};
}
/* The call's place on the map (where the officers are sent), or the window's middle. */
function fnCall(sim     ,town     ){
 const c=town.preroll&&town.preroll.call,q=c?(S.townCallPoint&&S.townCallPoint(town,c))||S.townPlaceXY(town,c.place):null;
 if(!q)return{x:sim.map.w/2,y:sim.map.h/2};
 const b=toBattle(town,q.x,q.y);return{x:clamp(b.x,0,sim.map.w),y:clamp(b.y,0,sim.map.h)};
}
/* A household onto the map at its evening, each where his row has him doing it (the opening; a household the ring left a
   row when the night reaches it). One whose room is upstairs (a grown house's bedrooms, a flat over a shop) stays his row
   there, where nobody can go until G3; `down`, he comes down (somebody has come into the house). */
function fnHome(sim     ,town     ,d     ,occ     ,t     ,why     ,down     ){
 const P=town.reg.persons,key=S.townPlace(PK.dwelling,d),H=homeRooms(sim,town,d);if(!H)return 0;
 const F=sim._townLod.fn,cook={};let n=0;
 for(const j of occ){
  const a=homeDoing(town,j,d,t,cook);
  if((H.flat||a.room==='bed'&&!H.beds.length)&&P.state[j]!==ST.infected){
   if(!down){F.up.set(j,d);FNS.stats.up++;continue;}
   /* Come down to the foot of the stair (promote's own place: the household's seat), the evening over for him. */
   F.up.delete(j);if(sim.promote(j,why))n++;continue;
  }
  const w=a.room==='window'?windowSpot(sim,H.B,H.all,S.livingDice(town.seed,j,78)):null;
  const s=w||roomSpot(sim,H.B,a.room==='kitchen'?H.kitchen:a.room==='bed'?H.beds[j%H.beds.length]:H.living,a.room==='window'?'sit':a.pose);
  if(a.room==='window'&&!w){a.pose='sit';a.why=P.home[j]===d?'Watching television':'Visiting';}
  const u=sim.promote(j,why,s.p);if(!u)continue;settle(sim,u,s.p);F.up.delete(j);
  if(u.zombie){FNS.stats.infected++;continue;}
  startLife(sim,town,u,{where:'home',key,dw:d,room:s.room,spot:s.p,pose:a.pose,why:a.why,face:s.face});n++;FNS.stats.home++;
 }
 return n;
}
/* A place's staff and customers onto the map: in its largest room, and through into the next when that is full. */
function fnSite(sim     ,town     ,sid     ,occ     ,why     ){
 const P=town.reg.persons,key=S.townPlace(PK.site,sid),B=sim.buildings[town.plan.window.bind.sites[sid]];if(!B)return 0;
 const site=town.plan.sites[sid],SR=siteRooms(B),main=SR[0];if(!main)return 0;
 const staff=occ.filter((j     )=>worksAt(town,j,sid)),guests=occ.filter((j     )=>!worksAt(town,j,sid));
 let n=0,outK=0;
 for(const j of staff){
  const s=roomSpot(sim,B,roomFree(sim,B,SR),'work'),u=sim.promote(j,why,s.p);if(!u)continue;settle(sim,u,s.p);
  if(u.zombie){FNS.stats.infected++;continue;}
  startLife(sim,town,u,{where:'site',key,site:sid,b:B.id,room:s.room,spot:s.p,pose:'work',why:siteWhy(site,true),face:s.face,staff:true});n++;FNS.stats.site++;
 }
 /* The customers in twos, each facing the other (in a bar, a pair of them out at its door). */
 for(let i=0;i<guests.length;i+=2){
  const pair=guests.slice(i,i+2),out=site.kind==='bar'&&pair.length===2&&guests.length>=4&&S.livingDice(town.seed,pair[0],75)<.25;
  const asleep=pair.map((j     )=>!!P.asleep[j]);
  const s     =out?{p:doorOut(sim,B,outK++),room:null}:roomSpot(sim,B,roomFree(sim,B,SR),'sit');
  const s2=pair.length>1?beside(sim,s.p,out?null:s.room):null;
  pair.forEach((j     ,k     )=>{
   const p=k?s2:s.p,o=k?s.p:s2,u=sim.promote(j,why,p);if(!u)return;settle(sim,u,p);
   if(u.zombie){FNS.stats.infected++;return;}
   const pose=asleep[k]?'lie':out||site.kind!=='bar'?'stand':'sit';
   startLife(sim,town,u,{where:'site',key,site:sid,b:B.id,room:s.room||main,spot:p,pose,why:asleep[k]?'Asleep':o?siteWhy(site,false,true):siteWhy(site,false),face:o||s.face});
   n++;FNS.stats.site++;
  });
 }
 return n;
}
/* A dwelling's rooms on the map, and their uses (the plan's geometry, never dice). */
function homeRooms(sim     ,town     ,d     ){
 const F=sim._townLod.fn;if(F.homes[d]!==undefined)return F.homes[d];
 return F.homes[d]=roomsOf(sim,town,d);
}
function roomsOf(sim     ,town     ,d     ){
 const s=seatOf(sim,town,d);if(!s||!s.building)return null;
 const B=s.building;
 if(B.planId!=null)return grownRooms(town,d,B,s.room);
 const all=(B.rooms||[]).filter((r     )=>r.id!=null&&r.kind!=='corridor'&&r.kind!=='court'&&r.kind!=='stairs'&&r.kind!=='hall');
 let rooms=all.length?all:(B.rooms||[]).filter((r     )=>r.id!=null);
 if(B.kind!=='house'&&s.room){const i=rooms.indexOf(s.room);rooms=i<0?[s.room]:[...new Set([rooms[i],rooms[(i+1)%rooms.length]])];}
 if(!rooms.length)return null;
 const by=rooms.slice().sort((a     ,b     )=>area(b)-area(a)||a.id-b.id),living=by[0];
 const door=(a     ,b     )=>(B.doors||[]).some((x     )=>x.rooms&&x.rooms.includes(a.id)&&x.rooms.includes(b.id));
 const kitchen=by.slice(1).find((r     )=>door(r,living))||by[1]||living;
 const beds=by.filter((r     )=>r!==living&&r!==kitchen);
 return{B,living,kitchen,beds:beds.length?beds:[by[by.length-1]],all:by,up:[],upBeds:[],stair:living};
}
/* A grown window's house (town-raise.js): its rooms are labelled and belong to a unit, the dwelling's own on the ground
   floor (the parlour or living room, the kitchen, a bedroom when there is one down there) and above (B.upper: where the
   bedrooms of most houses and the flats over the shops are, which nobody can stand in until G3). A dwelling with no room
   of its own downstairs is a flat upstairs (`flat`); one with no bedroom downstairs sleeps upstairs (beds empty). */
const RL={living:/living|parlou?r|front room|sitting|family|lounge/,kitchen:/kitchen/,dining:/dining/,bed:/bed/,
 not:/stair|hall|bath|toilet|pantry|closet|garage|porch|foyer|entry|lobby/};
function grownRooms(town     ,d     ,B     ,seat     ){
 const unit=town.plan.dwellings[d].unit,lab=(r     )=>r.label||'';
 const mine=(B.rooms||[]).filter((r     )=>r.id!=null&&r.unit===unit&&r.kind!=='corridor'&&!RL.not.test(lab(r)));
 const up=[];for(const f of B.upper||[])for(const r of f.rooms)if(r.unit===unit&&!RL.not.test(lab(r)))up.push({x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,label:r.label,storey:f.storey});
 const upBeds=up.filter(r=>RL.bed.test(lab(r)));
 const stair=(B.rooms||[]).find((r     )=>r.stair&&(r.unit===unit||r.unit==null||r.unit<0))||(B.rooms||[]).find((r     )=>r.stair)||seat;
 if(!mine.length){
  if(up.length&&seat)return{B,flat:true,living:seat,kitchen:seat,beds:[],all:[seat],up,upBeds,stair:stair||seat};
  if(!seat)return null;
  return{B,living:seat,kitchen:seat,beds:[seat],all:[seat],up,upBeds,stair:seat};
 }
 const by=mine.slice().sort((a     ,b     )=>area(b)-area(a)||a.id-b.id);
 const living=by.find((r     )=>RL.living.test(lab(r)))||by[0];
 const kitchen=by.find((r     )=>RL.kitchen.test(lab(r)))||by.find((r     )=>RL.dining.test(lab(r)))||by.find((r     )=>r!==living)||living;
 const beds=by.filter((r     )=>RL.bed.test(lab(r)));
 if(!beds.length&&!upBeds.length)beds.push(by.filter((r     )=>r!==living&&r!==kitchen)[0]||by[by.length-1]);
 return{B,living,kitchen,beds,all:by,up,upBeds,stair:stair||living};
}
/* What he is doing at home at this hour, from his row. `cook` marks the households with somebody in the kitchen. */
function homeDoing(town     ,j     ,d     ,t     ,cook     ){
 const P=town.reg.persons,own=P.home[j]===d;
 if(P.state[j]===ST.infected)return{room:'living',pose:'stand',why:''};
 if(P.asleep[j])return{room:'bed',pose:'lie',why:'Asleep'};
 const R=S.townRoutineAt(town,j,t),age=P.age[j];
 if(own&&R.toBed<FNS.bedSoon)return{room:'bed',pose:'stand',why:'Getting ready for bed'};
 if(own&&age>=12&&age<18)return{room:'bed',pose:'sit',why:'In '+(P.sex[j]?'his':'her')+' room'};
 /* Something heard before the call (a rumour, a scream down the street): some at a window, looking out. */
 if(age>=12&&P.alarm[j]>=.25&&S.livingDice(town.seed,j,77)<FNS.calm.window)return{room:'window',pose:'stand',why:'Looking out of the window'};
 if(own&&age>=18&&!cook[P.hh[j]]&&S.livingDice(town.seed,0x40000000|P.hh[j],76)<FNS.kitchenShare*clamp((FNS.kitchen-R.tod)/5400,0,1)){cook[P.hh[j]]=1;return{room:'kitchen',pose:'work',why:'In the kitchen'};}
 return{room:'living',pose:'sit',why:own?'Watching television':'Visiting'};
}
/* A place of his own in a room: the room's floor on a grid a pace apart, kept off its walls, taken in a stride that puts
   the first few apart; the k-th person put in the room takes the k-th place. Facing into the room, or, at work, the wall
   nearest him (the counter, the sink). */
const SPOT={m:.65,g:.9};
const spots=(r     )=>Math.max(1,Math.floor((r.x1-r.x0-2*SPOT.m)/SPOT.g)+1)*Math.max(1,Math.floor((r.y1-r.y0-2*SPOT.m)/SPOT.g)+1);
/* The first of a building's rooms (in the order given) with a place free in it; the first, when all are full. */
function roomFree(sim     ,B     ,rooms     ){const F=sim._townLod.fn;for(const r of rooms)if((F.rooms[B.id+':'+r.id]||0)<spots(r))return r;return rooms[0];}
function roomSpot(sim     ,B     ,r     ,pose     ){
 const F=sim._townLod.fn,id=B.id+':'+r.id,k=F.rooms[id]=(F.rooms[id]||0)+1;
 const m=SPOT.m,g=SPOT.g,w=r.x1-r.x0,h=r.y1-r.y0,nx=Math.max(1,Math.floor((w-2*m)/g)+1),ny=Math.max(1,Math.floor((h-2*m)/g)+1),n=nx*ny;
 let st=1;for(const s of [5,7,3,2])if(n>s&&gcd(s,n)===1){st=s;break;}
 const i=((k-1)*st)%n;
 let p={x:r.x0+(w-(nx-1)*g)/2+(i%nx)*g,y:r.y0+(h-(ny-1)*g)/2+Math.floor(i/nx)*g};
 if(sim.blocked(p.x,p.y,.3))p=sim.floorIn?sim.floorIn(r,p):sim.standable(p,.3);
 let face={x:r.cx,y:r.cy};
 if(pose==='work'){const d=[p.x-r.x0,r.x1-p.x,p.y-r.y0,r.y1-p.y],j=d.indexOf(Math.min(...d));face=j===0?{x:r.x0,y:p.y}:j===1?{x:r.x1,y:p.y}:j===2?{x:p.x,y:r.y0}:{x:p.x,y:r.y1};}
 return{p,room:r,face};
}
/* At one of a room's windows, a step in from it, looking out. */
function windowSpot(sim     ,B     ,rooms     ,k     ){
 const W=(B.windows||[]).filter((w     )=>rooms.some((r     )=>r.id===w.room));if(!W.length)return null;
 const w=W[Math.floor(k*W.length)%W.length],r=rooms.find((q     )=>q.id===w.room);
 const ix=w.axis==='v'?(w.x<r.cx?.7:-.7):0,iy=w.axis==='h'?(w.y<r.cy?.7:-.7):0;
 const p={x:w.x+ix,y:w.y+iy};if(sim.blocked(p.x,p.y,.3))return null;
 return{p,room:r,face:{x:w.x-ix*4,y:w.y-iy*4}};
}
/* Beside a point, facing it: across a table from him (in a room), or a pace along the pavement. */
function beside(sim     ,p     ,room     ){
 for(const [dx,dy] of [[.9,0],[-.9,0],[0,.9],[0,-.9]]){
  const q={x:p.x+dx,y:p.y+dy};
  if(room&&(q.x<room.x0+.5||q.x>room.x1-.5||q.y<room.y0+.5||q.y>room.y1-.5))continue;
  if(!sim.blocked(q.x,q.y,.3))return q;
 }
 return sim.standable({x:p.x+.9,y:p.y},.3);
}
/* A building's way out: a step outside its outside door (his porch, its step); the k-th of several there (a grown town's
   bar has a dozen out on the pavement, not one heap at the door) a pace and a half along the wall, either side by turns. */
function doorOut(sim     ,B     ,k      ){
 const d=(B.doors||[]).find((x     )=>x.exterior),o=k?(k%2?1:-1)*Math.ceil(k/2)*1.5:0;
 const p=d?(d.axis==='v'?{x:d.x+(d.x>B.x?1.2:-1.2),y:d.y+o}:{x:d.x+o,y:d.y+(d.y>B.y?1.2:-1.2)}):{x:B.x+o,y:B.y+B.d/2+1.2};
 return sim.blocked(p.x,p.y,.3)?sim.standable(p,.3):p;
}
/* The door of a place of the window on the map (a seated dwelling's, a seated place's), or null. */
function doorOf(sim     ,town     ,key     ){
 const k=S.townPlaceKind(key),id=S.townPlaceId(key),bind=town.plan.window.bind;
 const B=k===PK.dwelling?(bind.dwellings[id]?sim.buildings[bind.dwellings[id].b]:null):k===PK.site&&bind.sites&&bind.sites[id]!=null?sim.buildings[bind.sites[id]]:null;
 if(!B)return null;
 const p=doorOut(sim,B);p.door=true;return p;
}
/* The pavement nearest a point: a pace beyond the nearest road's edge, on the point's side of it. */
function pavement(sim     ,p     ){
 let best=null,bd=Infinity;
 for(const r of sim.roads||[]){
  const pts=r.points||[],hw=(r.width||6)/2+FNS.pavement;
  for(let i=0;i+1<pts.length;i++){
   const ax=pts[i][0],ay=pts[i][1],dx=pts[i+1][0]-ax,dy=pts[i+1][1]-ay,l2=dx*dx+dy*dy||1,s=clamp(((p.x-ax)*dx+(p.y-ay)*dy)/l2,0,1);
   const x=ax+dx*s,y=ay+dy*s,d=Math.hypot(p.x-x,p.y-y);
   if(d<bd){bd=d;const l=Math.sqrt(l2),nx=-dy/l,ny=dx/l,side=(p.x-x)*nx+(p.y-y)*ny>=0?1:-1;best={x:x+nx*side*hw,y:y+ny*side*hw};}
  }
 }
 const q=best&&bd<40?best:p,c={x:clamp(q.x,3,sim.map.w-3),y:clamp(q.y,3,sim.map.h-3)};
 return sim.blocked(c.x,c.y,.3)?sim.standable(c,.3):c;
}
/* A point of a street cell's pavement, anywhere along the cell (a hash of the person, never his dice). */
function pavementIn(sim     ,town     ,cell     ,pid     ){
 const q=S.townCellXY(town.plan,cell),b=toBattle(town,q.x,q.y),h=town.plan.cell/2;
 return pavement(sim,{x:clamp(b.x+(S.livingDice(town.seed,pid,73)*2-1)*h,3,sim.map.w-3),y:clamp(b.y+(S.livingDice(town.seed,pid,74)*2-1)*h,3,sim.map.h-3)});
}
/* Where a man is put on the map when he is promoted, made exact (promote's own spread and the standing grid are for the
   other ways onto the map). */
function settle(sim     ,u     ,p     ){if(p&&!sim.blocked(p.x,p.y,.3)){u.x=p.x;u.y=p.y;}u.path=[];}
/* A party on its way: on the line from where it set out to where it is going, as far along as its time walked takes it
   through the part of its way in the window. Its ends are the doors of places of the window, or where its way crosses the
   window's edge. By a door he is on his porch or in his yard; otherwise on the pavement. Two or more go side by side. */
function walking(sim     ,town     ,T     ,members     ,t     ){
 const cells=[T.fromCell,...T.path],inW=cells.map(c=>S.townCellInWindow(town,c));
 const i0=inW.indexOf(true),i1=inW.lastIndexOf(true);
 const end=(key     ,iIn     ,iOut     )=>doorOf(sim,town,key)||(iOut>=0&&iOut<cells.length?edgePoint(sim,town,cells[iOut],cells[iIn]):(()=>{const q=S.townPlaceXY(town,key);const b=toBattle(town,q.x,q.y);return{x:clamp(b.x,3,sim.map.w-3),y:clamp(b.y,3,sim.map.h-3)};})());
 const a=end(T.from,i0,i0-1),b=S.townPlaceKind(T.to)===PK.gone?(i1+1<cells.length?edgePoint(sim,town,cells[i1+1],cells[i1]):end(T.to,i1,-1)):end(T.to,i1,i1+1);
 const st=S.townTripStepTime(town,T,1),f=clamp((t-T.start)/(st*cells.length),0,1);
 const f0=i0<=0?0:i0/cells.length,f1=i1>=cells.length-1?1:(i1+1)/cells.length,g=clamp((f-f0)/Math.max(1e-6,f1-f0),.03,.97);
 const q={x:a.x+(b.x-a.x)*g,y:a.y+(b.y-a.y)*g};
 const porch=a.door&&dist(q,a)<FNS.porch||b.door&&dist(q,b)<FNS.porch;
 const p=porch?(sim.blocked(q.x,q.y,.3)?sim.standable(q,.3):q):pavement(sim,q);
 const hx=b.x-a.x,hy=b.y-a.y,hl=Math.hypot(hx,hy)||1,P=town.reg.persons;
 let n=0;
 members.forEach((j     ,k     )=>{
  /* Side by side across the way he is going. */
  const o=(k%2?1:-1)*Math.ceil(k/2)*.7,q2=k?{x:p.x-hy/hl*o,y:p.y+hx/hl*o}:p,pp=k&&sim.blocked(q2.x,q2.y,.3)?sim.standable(q2,.3):q2;
  /* Beyond the ring, a walker on his way from the same point (Tier 1). */
  if(!fnNear(sim,pp.x,pp.y)&&P.state[j]===ST.well){if(T.purpose>=0)P.plan[j]=T.purpose;if(sim.tier1Enter(j,pp,T.to,'open'))FNS.stats.far++;return;}
  const u=sim.promote(j,'start',pp);if(!u)return;settle(sim,u,pp);
  u.angle=CinderDMath.atan2(hy,hx);
  startOut(sim,town,u,T.to,tripWhy(T));
  FNS.stats.out++;if(porch)FNS.stats.porch++;n++;
 });
 return n;
}
const tripWhy=(T     )=>T.why==='home'?'Walking home':T.why==='work'?'Walking to work':'On his way';
const worksAt=(town     ,j     ,sid     )=>{const P=town.reg.persons,w=P.work[j];if(w<0)return false;const b=town.plan.buildings[town.plan.workplaces[w].building];return!!b&&b.site===sid;};
function siteRooms(B     ){return(B.rooms||[]).filter((r     )=>r.id!=null&&r.kind!=='corridor'&&r.kind!=='stairs'&&r.kind!=='court').sort((a     ,b     )=>area(b)-area(a)||a.id-b.id);}
function siteWhy(site     ,staff     ,pair      ){
 const k=site&&site.kind;
 if(staff)return k==='bar'?'Serving at the bar':k==='shop'||k==='pharmacy'||k==='fuel'?'Working in the '+k:k==='bus'?'At work at the bus station':k==='hospital'||k==='care'?'On shift':'Working late';
 if(k==='bar')return pair?'Talking over a drink':'Having a drink';
 if(k==='bus')return pair?'Talking, off the evening bus':'Off the evening bus';
 if(k==='shop'||k==='pharmacy'||k==='fuel')return'Shopping';
 return pair?'Talking':'Waiting';
}

/* ---- his evening on the map, calm ------------------------------------------------------------------------------- */
function startLife(sim     ,town     ,u     ,o     ){
 const c=u.civ;if(!c)return;
 c.life={where:o.where,key:o.key,dw:o.dw??-1,site:o.site??-1,b:o.b??-1,room:o.room||null,spot:o.spot||null,pose:o.pose||'stand',why:o.why||'',
  going:o.going||'',face:o.face||null,asleep:o.pose==='lie',staff:!!o.staff,n:0,seq:0,bedAt:null};
 if(u.routine)u.routine.pose=o.pose||'stand';
 u.posture=o.pose==='lie'?'prone':'stand';u.intent=o.why||u.intent;
 if(o.face&&(o.face.x!==u.x||o.face.y!==u.y))u.angle=CinderDMath.atan2(o.face.y-u.y,o.face.x-u.x);
 if(!c.life.asleep)lifeNext(sim,town,u);
}
/* Out of doors, on his way to a place: the plan's walk takes him (civilianPlan, below), at a walk. */
function startOut(sim     ,town     ,u     ,key     ,why     ){
 const c=u.civ;if(!c)return;
 c.goalKey=key;
 c.life={where:'out',key,dw:-1,site:-1,b:-1,room:null,spot:null,pose:'walk',why,going:why,face:null,asleep:false,staff:false,n:0,seq:0,bedAt:null};
 if(u.routine)u.routine.pose='walk';
 u.posture='stand';u.intent=why;
}
function lifeNext(sim     ,town     ,u     ){
 const L=u.civ.life,span=L.where==='site'?FNS.siteLife:FNS.life;
 L.seq++;sim.livingAt(sim.time+span[0]+lifeDice(town,u.pid,L)*(span[1]-span[0]),'person:life',u.pid,L.seq);
}
/* Calm: nothing near him, nothing heard, nothing decided, nobody come for him. Asked at every think (cheap); his view's
   alarm, at each of his decisions (lifeStep). */
const REPORT     ={rifle:1,mg:1,blast:1,rocket:1,cannon:1,scream:1,breach:1};
function heardReport(sim     ,u     ){
 const O=sim.outbreak,C=FNS.calm;if(!O||!O.noise||!O.noise.length)return false;
 const since=sim.time-C.heard;let inside=null;
 for(const n of O.noise){
  if(n.at<since||!REPORT[n.kind])continue;
  if(inside===null)inside=sim.indoors?sim.indoors(u):false;
  const R=(n.r||0)*(inside?C.indoor:1);
  if(Math.abs(n.x-u.x)<R&&Math.abs(n.y-u.y)<R&&Math.hypot(n.x-u.x,n.y-u.y)<R)return true;
 }
 return false;
}
function calmNow(sim     ,town     ,u     ,pid     ,ctx     ){
 const c=u.civ,P=town.reg.persons,C=FNS.calm;
 /* (A flinch is People 5.5's own, before his plan is asked: he flinches and goes on. What he flinched at, if it was a
    report, is heard below. One he has run from, at any time, is the end of it: c.from is People 5.5's mark of it.) */
 const why=ctx&&(ctx.threat||ctx.panic)||c.from||u.incapacitated||u.melee&&(u.melee.grappledBy!=null||u.melee.down)?'infected':c.met||c.waitAt?'police':(c.fear||0)>=C.fear?'fear':P.plan[pid]!==0?'plan':
  P.state[pid]>ST.exposed?'body':c.callAt!=null?'call':heardReport(sim,u)?'heard':null;
 if(why)c.lifeEnd=why;
 return!why;
}
function endLife(sim     ,town     ,u     ){
 const c=u.civ,L=c&&c.life;if(!L)return;
 c.life=null;FNS.stats.ended++;
 const by=FNS.stats.endedBy||(FNS.stats.endedBy={});by[c.lifeEnd||'switch']=(by[c.lifeEnd||'switch']||0)+1;
 if(u.routine)u.routine.pose='walk';
 if(L.asleep&&town&&u.pid!=null&&town.reg.persons.asleep[u.pid]){town.reg.persons.asleep[u.pid]=0;S.townLightsAt&&S.townLightsAt(town,u.pid);}
}
/* What he does this think: to his place, then as he is there. */
function lifePlan(sim     ,u     ){
 const L=u.civ.life,s=L.spot;
 /* (Near enough: the route-finder lets him off its last point a little short, and a crowd moves him about.) */
 if(s&&dist(u,s)>.9)return{to:s,mode:'walk',why:L.going||L.why,posture:'stand',pose:'walk'};
 return{to:null,mode:'stand',why:L.why,face:L.face,posture:L.pose==='lie'?'prone':'stand',pose:L.pose};
}
/* Somewhere else in the house, or the place he is at. A place he walks to is a point the route-finder ends on (People
   5.5 walks to the standable point of it), or he would never be there. */
const walkTo=(sim     ,p     )=>sim.standable?sim.standable(p,.3):p;
function lifeGo(sim     ,u     ,B     ,r     ,pose     ,why     ,going     ){
 const L=u.civ.life,s=roomSpot(sim,B,r,pose);
 L.room=r;L.spot=walkTo(sim,s.p);L.pose=pose;L.why=why;L.going=going||'';L.face=s.face;FNS.stats.moves++;
}
function toBed(sim     ,town     ,u     ,pid     ){
 const L=u.civ.life,H=homeRooms(sim,town,L.dw);if(!H)return;
 if(!H.beds.length){goUp(sim,u,H,true);return;}
 lifeGo(sim,u,H.B,H.beds[pid%H.beds.length],'lie','Asleep','Going to bed');
 L.asleep=true;L.bedAt=null;L.face=null;
 town.reg.persons.asleep[pid]=1;S.townLightsAt&&S.townLightsAt(town,pid);
 FNS.stats.beds++;
}
/* Up the stairs (a grown house whose bedrooms are upstairs, a flat over the shop): to the foot of the stair, and at the
   barrier's next second his row, upstairs, where nobody can stand until G3 (fnUpstairs); to bed, asleep there. */
function goUp(sim     ,u     ,H     ,bed     ){
 const L=u.civ.life,s=roomSpot(sim,H.B,H.stair,'stand');
 L.room=H.stair;L.spot=walkTo(sim,s.p);L.pose='stand';L.why=bed?'Going up to bed':'Going upstairs';L.going=L.why;L.face=null;
 L.up=true;L.bed=!!bed;L.bedAt=null;FNS.stats.moves++;
}
function fnUpstairs(sim     ,town     ,u     ,pid     ){
 const L=u.civ.life,d=L.dw,bed=L.bed;
 if(!sim.demote(pid))return false;
 sim._townLod.fn.up.set(pid,d);FNS.stats.upstairs++;
 if(bed){town.reg.persons.asleep[pid]=1;S.townLightsAt&&S.townLightsAt(town,pid);FNS.stats.beds++;}
 return true;
}
/* His row's place follows him (the row is where he is, as demotion would make it), with the lights of the houses. */
function moveRow(town     ,pid     ,key     ){
 const P=town.reg.persons,was=S.townPlaceOf(town,pid);
 S.townMove(town,pid,key);
 if(S.townPlaceKind(was)===PK.dwelling){const d=town.plan.dwellings[S.townPlaceId(was)];if(d&&d.household>=0)S.townRefreshLights(town,d.household);}
 S.townLightsAt&&S.townLightsAt(town,pid);
 return P;
}
/* One of his small decisions (a 'person:life' event of the battle's heap). */
function lifeStep(sim     ,town     ,u     ,pid     ){
 const L=u.civ.life,P=town.reg.persons,t=town.clock.at0+sim.time;
 if(!calmNow(sim,town,u,pid,null)){endLife(sim,town,u);return;}
 const alarm=S.townView(town,pid,t).alarm;
 if(alarm>=FNS.calm.alarm){u.civ.lifeEnd='alarm';endLife(sim,town,u);return;}
 if(L.where==='out'||L.asleep||L.up)return;
 const k=lifeDice(town,pid,L);
 if(L.where==='site'){
  const B=sim.buildings[L.b],rooms=B?siteRooms(B):[];
  if(rooms.length&&k<(L.staff?.3:.15)){const r=L.staff?rooms[0]:rooms[Math.floor(lifeDice(town,pid,L)*Math.min(2,rooms.length))];lifeGo(sim,u,B,r,L.staff?'work':L.pose==='sit'?'sit':'stand',L.why,'');}
  lifeNext(sim,town,u);return;
 }
 const H=homeRooms(sim,town,L.dw);if(!H){lifeNext(sim,town,u);return;}
 const own=P.home[pid]===L.dw,R=S.townRoutineAt(town,pid,t),kid=P.age[pid]<12;
 if(own&&(L.bedAt!=null&&sim.time>=L.bedAt||R.toBed<-FNS.bedLate)){toBed(sim,town,u,pid);return;}
 if(own&&R.toBed<FNS.bedSoon&&!H.beds.length)goUp(sim,u,H,false);
 else if(own&&R.toBed<FNS.bedSoon){if(L.why!=='Getting ready for bed')lifeGo(sim,u,H.B,H.beds[pid%H.beds.length],'stand','Getting ready for bed','Going to get ready for bed');}
 else if(alarm>=.25&&k<FNS.calm.window||k>=.82&&k<.92){const w=windowSpot(sim,H.B,H.all,lifeDice(town,pid,L));if(w){L.room=w.room;L.spot=walkTo(sim,w.p);L.pose='stand';L.why=alarm>=.25?'Looking out of the window':'At the window';L.going='';L.face=w.face;FNS.stats.moves++;}}
 else if(k<.45){/* as he is */}
 else if(k<.7)lifeGo(sim,u,H.B,H.living,'sit',own?'Watching television':'Visiting','');
 else if(k<.82)lifeGo(sim,u,H.B,H.kitchen,kid?'stand':'work','In the kitchen','Going to the kitchen');
 else if(k>=.92)lifeGo(sim,u,H.B,H.all[Math.floor(lifeDice(town,pid,L)*H.all.length)],'stand','About the house','');
 lifeNext(sim,town,u);
}
/* He has come in where he was going: his row's place is that place, and his evening goes on there. */
function arriveLife(sim     ,town     ,u     ,pid     ,key     ){
 const c=u.civ,P=town.reg.persons,k=S.townPlaceKind(key),id=S.townPlaceId(key);
 moveRow(town,pid,key);FNS.stats.arrived++;
 if(k===PK.dwelling){
  const H=homeRooms(sim,town,id);if(!H){c.life=null;return false;}
  const own=P.home[pid]===id,s=roomSpot(sim,H.B,H.living,'sit');
  startLife(sim,town,u,{where:'home',key,dw:id,room:s.room,spot:walkTo(sim,s.p),pose:'sit',why:own?'Watching television':'Visiting',face:s.face});
  /* (Home to a flat upstairs: up the stair.) */
  if(H.flat&&c.life)goUp(sim,u,H,false);
 }else if(k===PK.site&&town.plan.window.bind.sites&&town.plan.window.bind.sites[id]!=null){
  const B=sim.buildings[town.plan.window.bind.sites[id]],main=B&&siteRooms(B)[0];if(!main){c.life=null;return false;}
  const staff=worksAt(town,pid,id),s=roomSpot(sim,B,main,staff?'work':'stand');
  startLife(sim,town,u,{where:'site',key,site:id,b:B.id,room:main,spot:walkTo(sim,s.p),pose:staff?'work':'stand',why:siteWhy(town.plan.sites[id],staff),face:s.face,staff});
 }else{c.life=null;return false;}
 return lifePlan(sim,u);
}
/* The routine's event for one of the window's people on the map (town-day.js, through the barrier): out of the door and on
   his way, or to bed. A man not calm now is the night's: the event passes him by, as it passes by a row with a plan. */
function routineOnMap(sim     ,town     ,o     ){
 const P=town.reg.persons,pid=o.pid;if(P.tier[pid]!==0)return;
 const u=sim.unitById(P.unit[pid]);if(!u||!u.alive||!u.civ||!u.civ.life)return;
 const L=u.civ.life;FNS.stats.routine++;
 if(o.what==='sleep'){
  if(L.where==='home'&&P.home[pid]===L.dw)toBed(sim,town,u,pid);
  else L.bedAt=sim.time+((S.townDayModel&&S.townDayModel.sleepAgain)||1800);
  return;
 }
 if(L.where==='out'&&u.civ.goalKey===o.to||L.where!=='out'&&L.key===o.to)return;
 if(L.asleep){P.asleep[pid]=0;}
 const q=toTown(town,u.x,u.y);moveRow(town,pid,S.townPlace(PK.cell,S.townCellAt(town.plan,q.x,q.y)));
 startOut(sim,town,u,o.to,o.what==='home'?'Walking home':'Going to work');
 u.civ.life.going=o.what==='home'?'Going home':'Going to work';
}
S.fnLifeOf=(u     )=>u&&u.civ&&u.civ.life||null;

/* ---- promotion and demotion -------------------------------------------------------------------------------- */
P_.promote=function(pid     ,why     ,at     ,walker     ){
 const town=this.town;if(!town||!LOD.on||!this.outbreak)return null;
 const P=town.reg.persons;
 if(P.tier[pid]!==2||P.state[pid]===ST.gone||P.state[pid]===ST.putDown)return null;
 const key=S.townPlaceOf(town,pid);
 let p=at||null,b=null;
 if(!p&&S.townPlaceKind(key)===PK.dwelling){const s=seatOf(this,town,S.townPlaceId(key));if(s){b=s.building;const r=s.room;p={x:r?r.cx:b.x,y:r?r.cy:b.y};}}
 if(!p){const q=S.townPlaceXY(town,key);const bp=toBattle(town,q.x,q.y);p={x:clamp(bp.x,2,this.map.w-2),y:clamp(bp.y,2,this.map.h-2)};}
 /* A small spread so a household is not one heap in the middle of a room. */
 const k=P.hh[pid]>=0?town.reg.households[P.hh[pid]].members.indexOf(pid):0;
 /* (K2: a walker alone in the street appears where his walk put him.) */
 if(!walker)p={x:p.x+((k%3)-1)*.7,y:p.y+(Math.floor(k/3)%3-1)*.7};
 let u;
 if(P.state[pid]===ST.infected){
  const kind=S.townInfectedKinds[P.infKind[pid]]||'walker';
  u=this.spawnInfected(p,kind,P.hunt[pid]?'ALERT':'IDLE',{E:P.E[pid],target:null,stage:0,pid});
 }else if(P.state[pid]===ST.dead){
  return null;   // a body is not promoted: it rises as a row, and is promoted then
 }else{
  u=this.addCivilian(p,b,pid);
  /* Who he is: the register's person, not new dice (People 5.5's own fields from his row). */
  u.civ.fit=clamp(P.fit[pid],.15,1.2);u.civ.nerve=clamp(P.nerve[pid],.05,1);u.civ.fear=clamp(P.alarm[pid]*.8,0,1);
  u.civ.home=b?b.id:u.civ.home;
  if(P.asleep[pid]){u.civ.asleep=true;u.posture='prone';}
 }
 u.pid=pid;u.townPerson=true;
 /* Living 1b: bitten, he brings his bite and his clock with him (S.exposedOnMapModel, above). */
 if(EXM.on&&P.state[pid]===ST.exposed)carryBite(this,town,pid,u);
 P.tier[pid]=0;P.unit[pid]=u.id;
 if(P.trip[pid]>=0)S.townTripLeave(town,pid);
 S.knowPromote(town,pid,town.clock.at0+this.time);
 this._townLod.seen[pid]=this.time;
 /* A decision pending at Tier 2 is computed at the same time on the map. */
 if(P.decideAt[pid]<Infinity)this.livingAt(Math.max(this.time,P.decideAt[pid]-town.clock.at0),'person:decide',pid,P.decideAt[pid]);
 LOD.stats.promoted++;LOD.stats.byWhy[why]=(LOD.stats.byWhy[why]||0)+1;
 const li=S.townLog(town,town.clock.at0+this.time,pid,'promoted',-1,key,WHY[why]??-1,-1);
 (this._townLod.whys||(this._townLod.whys=[])).push({pid,why,t:this.time,log:li});
 this.townInput('promoted',{pid,why});
 return u;
};
P_.demote=function(pid     ){
 const town=this.town;if(!town||!LOD.on)return false;
 const P=town.reg.persons;if(P.tier[pid]!==0)return false;
 const u=this.unitById(P.unit[pid]);
 const tTown=town.clock.at0+this.time;
 /* What happened to him on the map goes into his row. */
 syncRow(this,town,pid,u,tTown);
 if(u){
  /* Where he is: his own dwelling if he is in its building, another dwelling of the window if he is in one, else the
     cell he stands in. */
  const b=this.buildingWith?this.buildingWith(u):null;
  let key=-1;
  if(b){const bind=town.plan.window.bind.buildings[b.id]||[];const own=bind.find((d     )=>town.plan.dwellings[d].household===P.hh[pid]);const id=own!=null?own:bind.length?bind[0]:-1;if(id>=0)key=S.townPlace(PK.dwelling,id);}
  if(key<0){const q=toTown(town,u.x,u.y);key=S.townPlace(PK.cell,S.townCellAt(town.plan,q.x,q.y));}
  if(P.state[pid]<=ST.exposed||P.state[pid]===ST.infected)S.townMove(town,pid,key);
  u.alive=false;u.dead=false;u.editorRemoved=true;u.path=[];
  if(this.outbreak)this.outbreak.civilians=this.outbreak.civilians.filter((id     )=>id!==u.id);
  this.menIndexStale?.();
 }
 S.knowDemote(town,pid,tTown);
 P.tier[pid]=2;P.unit[pid]=-1;
 if(P.decideAt[pid]<Infinity&&P.state[pid]<=ST.exposed)S.townAt(town,Math.max(tTown,P.decideAt[pid]),'person:decide',pid,P.decideAt[pid]);
 if(P.state[pid]===ST.infected&&S.townInfectedStepSoon)S.townInfectedStepSoon(town,pid,tTown+2);
 if(P.state[pid]===ST.exposed&&P.turnAt[pid]<Infinity)S.townAt(town,Math.max(tTown,P.turnAt[pid]),'inf:turn',pid,P.turnAt[pid]);
 delete this._townLod.seen[pid];
 LOD.stats.demoted++;
 S.townLog(town,tTown,pid,'demoted',-1,S.townPlaceOf(town,pid),-1,-1);
 this.townInput('demoted',{pid});
 return true;
};
/* The row follows the unit: alive, bitten (infection.js's u.exposure when it lands, A's; a bite the melee recorded
   otherwise), dead, turned. Battle times are made town times. */
function syncRow(sim     ,town     ,pid     ,u     ,tTown     ){
 const P=town.reg.persons;if(!u)return;
 if(u.zombie){if(P.state[pid]!==ST.infected){P.state[pid]=ST.infected;P.hunt[pid]=1;P.E[pid]=1;P.infKind[pid]=Math.max(0,S.townInfectedKinds.indexOf(u.zombie));S.townLog(town,tTown,pid,'turned',-1,S.townPlaceOf(town,pid),P.infKind[pid],-1);}
  if(!u.alive||u.dead){P.state[pid]=ST.putDown;}return;}
 /* Living 1b: he turned on the map, or died bitten and got up: his row is the one he became (S.exposedOnMapModel). */
 if(EXM.on&&(u.turned||u.risen)&&became(sim,town,pid,u,tTown))return;
 if(!u.alive||u.dead){if(P.state[pid]<=ST.exposed){P.state[pid]=ST.dead;P.deadAt[pid]=tTown;S.townLog(town,tTown,pid,'died',-1,S.townPlaceOf(town,pid),-1,-1);}return;}
 const ex=u.exposure;
 if(ex&&P.state[pid]===ST.well){P.state[pid]=ST.exposed;P.expAt[pid]=town.clock.at0+(ex.at??sim.time);P.turnAt[pid]=ex.turnAt!=null?town.clock.at0+ex.turnAt:tTown+S.livingParam('turnClock').median;
  P.expLog[pid]=S.townLog(town,tTown,pid,'exposed',-1,S.townPlaceOf(town,pid),ex.part!=null?ex.part:0,-1);}
 /* Living 1b: bitten again on the map, his time comes sooner (infection.js's dose); the row keeps the unit's time. */
 else if(EXM.on&&ex&&P.state[pid]===ST.exposed&&ex.turnAt!=null&&town.clock.at0+ex.turnAt<P.turnAt[pid])P.turnAt[pid]=town.clock.at0+ex.turnAt;
 if(u.civ)P.alarm[pid]=Math.max(P.alarm[pid],u.civ.fear*.9);
}
S.townSyncRow=syncRow;
/* Living 1b (S.exposedOnMapModel): his row's bite onto his unit, as infection.js keeps one (P.exposeBite's record, on the
   row's own times made battle times), and onto infection.js's list of the exposed, which turns him when it runs out. */
function carryBite(sim     ,town     ,pid     ,u     ){
 const IN=S.infectionModel;if(!IN||!IN.on||typeof sim.stepInfection!=='function'||u.exposure)return;
 const P=town.reg.persons,at0=town.clock.at0;
 if(!(P.turnAt[pid]<Infinity))return;
 const at=(P.expAt[pid]>=0?P.expAt[pid]:at0)-at0,turnAt=P.turnAt[pid]-at0,clock=Math.max(1,turnAt-at);
 let signs=.3;try{signs=S.livingParam('signsAt');}catch(e){}
 const CON=S.townContactModel,part=CON&&CON.parts&&CON.parts[P.part[pid]]?CON.parts[P.part[pid]][0]:'arm';
 u.exposure={at,part,by:null,dose:1,clock,turnAt,signsAt:at+clock*signs,signs:false,fromRow:true};
 (sim._exposed||(sim._exposed=[])).push(u);
 EXM.stats.carried++;
}
/* He turned (infection.js zTurn) or got up (its rising): the one standing where he was carries his id (zRaise). His row is
   that one from now: turned or risen, then put down when it is. False while there is nobody yet (the dead not yet up). */
function became(sim     ,town     ,pid     ,u     ,tTown     ){
 let z=null;for(const v of sim.infectedAll())if(v.zombie&&v.turnedFrom===u.id&&v.pid===pid){z=v;break;}
 if(!z)return false;
 const P=town.reg.persons,rose=!u.turned;
 if(P.state[pid]!==ST.infected&&P.state[pid]!==ST.putDown){
  P.state[pid]=ST.infected;P.hunt[pid]=1;P.E[pid]=1;P.infKind[pid]=Math.max(0,S.townInfectedKinds.indexOf(z.zombie));P.asleep[pid]=0;
  S.townLog(town,tTown,pid,rose?'rose':'turned',-1,S.townPlaceOf(town,pid),P.infKind[pid],P.expLog[pid]);
  EXM.stats[rose?'rose':'turned']++;
 }
 P.unit[pid]=z.id;z.townPerson=true;
 if(!z.alive||z.dead)P.state[pid]=ST.putDown;
 return true;
}

/* ---- the battle's side, once a battle second at the barrier ----------------------------------------------- */
/* Who on the map can see into a building's room: a line from his eye to a window or a door of that room (the plan's
   own openings), within what the light lets him make out. */
function canSeeInto(sim     ,u     ,B     ,room     ,lit     ,day     ){
 /* One of the infected sees as its type sees (zombies.js TYPES.sense) by the light; a man as a man. */
 const T=u.zombie&&S.zombieTypes?S.zombieTypes[u.zombie]:null;
 const R=T?T.sense*(day?1:lit?.6:.25):day?LOD.sight.day:lit?LOD.sight.lit:LOD.sight.dark;
 const d=Math.hypot(u.x-B.x,u.y-B.y);
 if(d>R+Math.max(B.w,B.d))return false;
 if(Math.abs(u.x-B.x)<B.w/2&&Math.abs(u.y-B.y)<B.d/2)return true;     // inside the building
 const holes=[...(B.windows||[]).filter((w     )=>room==null||w.room===room.id),...(B.doors||[]).filter((dr     )=>dr.exterior&&(room==null||dr.rooms.includes(room.id)))];
 for(const h of holes){
  if(Math.hypot(u.x-h.x,u.y-h.y)>R)continue;
  /* The ray stops just short of the opening (its own wall is not in the way). */
  const dx=h.x-u.x,dy=h.y-u.y,l=Math.hypot(dx,dy)||1,ex=h.x-dx/l*.35,ey=h.y-dy/l*.35;
  const hit=sim.ray?sim.ray({x:u.x,y:u.y,z:LOD.eye},{x:ex,y:ey,z:1.4}):null;
  if(!hit)return true;
 }
 return false;
}
/* FIRST NIGHT's opening: has the night reached the people of a building (B, its room) the ring left as rows? Somebody in
   it (one of ours or theirs, a townsman off his evening, one of the infected's rows), or one of them seeing into the room
   (never upstairs). A neighbour calm at his evening is neither: he is not looking. 'entered', 'sight' or null. */
function fnSeen(sim     ,B     ,room     ,agents     ,hh     ,lit     ,day     ,upOnly     ){
 for(const u of agents){
  if(u.pid!=null&&hh&&sim.town.reg.persons.hh[u.pid]===hh.id||u.civ&&u.civ.life)continue;
  if(Math.abs(u.x-B.x)<B.w/2&&Math.abs(u.y-B.y)<B.d/2)return'entered';
  if(!upOnly&&canSeeInto(sim,u,B,room,lit,day))return'sight';
 }
 if(sim.Z&&sim.forInfectedNear){let inn=false;sim.forInfectedNear(B.x,B.y,Math.max(B.w,B.d),(z     )=>{if(!inn&&z.alive&&Math.abs(z.x-B.x)<B.w/2&&Math.abs(z.y-B.y)<B.d/2)inn=true;});if(inn)return'entered';}
 return null;
}
function battleBarrier(sim     ,T     ){
 const town=sim.town;if(!town||!town.windowLive||!LOD.on||!sim._townLod)return;
 const P=town.reg.persons,L=sim._townLod,bind=town.plan.window.bind;
 const tod=(S.settings&&S.settings.timeOfDay)||'night',day=tod==='day';
 const agents=sim.units.filter((u     )=>u.alive&&!u.editorRemoved&&!u.lifted);
 /* FIRST NIGHT's opening (S.fnStartModel): a neighbour calm at his evening is not looking in, and nobody sees upstairs
    from the street; one of the infected's rows inside the building has come in (fnSeen). */
 const fnL=L.fn&&FNS.on?L.fn:null;
 /* Promotion by sight, or by somebody inside the building. */
 for(const bid in bind.buildings){
  const B=sim.buildings[bid];if(!B)continue;
  const dws=bind.buildings[bid];
  let anyone=false;for(const d of dws)for(const j of S.townOcc(town,S.townPlace(PK.dwelling,d)))if(P.tier[j]===2&&P.state[j]<=ST.infected&&P.state[j]!==ST.dead){anyone=true;break;}
  if(!anyone)continue;
  for(const d of dws){
   const key=S.townPlace(PK.dwelling,d),hh=town.plan.dwellings[d].household>=0?town.reg.households[town.plan.dwellings[d].household]:null;
   const occ=S.townOcc(town,key).filter((j     )=>P.tier[j]===2&&(P.state[j]<=ST.exposed||P.state[j]===ST.infected));if(!occ.length)continue;
   const seat=seatOf(sim,town,d),room=seat&&seat.room;
   if(fnL){const why=fnSeen(sim,B,room,agents,hh,hh?hh.lit:0,day,occ.every((j     )=>fnL.up.get(j)===d));if(why){FNS.stats.broughtOn++;fnHome(sim,town,d,occ.sort((a     ,b     )=>a-b),town.clock.at0+sim.time,why,why==='entered');}continue;}
   let why=null;
   for(const u of agents){
    if(u.pid!=null&&P.hh[u.pid]===(hh?hh.id:-2))continue;   // his own family on the map do not "see" him into existence
    const inside=Math.abs(u.x-B.x)<B.w/2&&Math.abs(u.y-B.y)<B.d/2;
    if(inside){why='entered';break;}
    if(canSeeInto(sim,u,B,room,hh?hh.lit:0,day)){why='sight';break;}
   }
   if(why)for(const j of occ)sim.promote(j,why);
  }
 }
 /* FIRST NIGHT's opening: a place of the window the ring left as rows, on the same rule. */
 if(fnL&&bind.sites)for(const sid of Object.keys(bind.sites).map(Number).sort((a,b)=>a-b)){
  const B=sim.buildings[bind.sites[sid]];if(!B)continue;
  const occ=S.townOcc(town,S.townPlace(PK.site,sid)).filter((j     )=>P.tier[j]===2&&(P.state[j]<=ST.exposed||P.state[j]===ST.infected));if(!occ.length)continue;
  const why=fnSeen(sim,B,null,agents,null,1,day,false);if(why){FNS.stats.broughtOn++;fnSite(sim,town,sid,occ.sort((a     ,b     )=>a-b),why);}
 }
 /* Demotion: a person indoors, unseen and untroubled for 30 s. */
 const after=LOD.demoteAfter??S.livingParam('demoteAfter');
 /* Stage 2 (request k-z1, landed by the integrator at M2): the turned are rows of the store, not units. */
 const onMap=sim.Z&&sim.Z.open?[...sim.units,...sim.infectedAll()]:sim.units;
 for(const u of onMap){
  if(u.pid==null||!u.townPerson||!u.alive||u.editorRemoved)continue;
  const pid=u.pid;if(P.tier[pid]!==0)continue;
  syncRow(sim,town,pid,u,town.clock.at0+sim.time);
  /* FIRST NIGHT's opening: nobody is demoted while the window is live; and an evening the night has found ends here
     too, whatever his think has been busy with (held, run from one of them, an officer come) (S.fnStartModel). */
  if(L.fn&&FNS.on){const lf=u.civ&&u.civ.life;if(lf&&!calmNow(sim,town,u,pid,null))endLife(sim,town,u);else if(lf&&lf.up&&lf.spot&&dist(u,lf.spot)<=1.2)fnUpstairs(sim,town,u,pid);continue;}
  let seen=false;
  for(const v of agents){if(v===u||v.pid!=null&&P.hh[v.pid]===P.hh[pid])continue;if(Math.abs(v.x-u.x)>LOD.sight.day||Math.abs(v.y-u.y)>LOD.sight.day)continue;
   const d=dist(u,v),R=day?LOD.sight.day:LOD.sight.lit;if(d>R)continue;if(d<4||sim.sight&&sim.sight(v,u)){seen=true;break;}}
  /* M5: with the store open the infected are rows (Z, M2), not units: one that can see him keeps him on the map as a
     man of ours or theirs does (a man with the dead coming at him is not a walker in closed form). */
  if(!seen&&sim.Z&&sim.Z.open&&sim.forInfectedNear){const R=day?LOD.sight.day:LOD.sight.lit;
   sim.forInfectedNear(u.x,u.y,R,(z     )=>{if(seen||!z.alive)return;const d=dist(u,z);if(d>R)return;if(d<4||sim.sight&&sim.sight(z,u))seen=true;});}
  const threat=u.civ&&(u.civ.fear>.5||sim.time<(u.civ.panicUntil||0));
  const indoors=sim.indoors?sim.indoors(u):false;
  const busy=u.path&&u.path.length;
  if(seen||threat||!indoors||busy||P.plan[pid]&&!(P.plan[pid]===S.townOptionCode('HIDE')||P.plan[pid]===S.townOptionCode('HOLD'))){
   /* K2: out of doors or on his way, unseen and calm for the same 30 s: a walker (Tier 1). */
   if(T1.on&&!seen&&!threat&&t1Able(sim,town,pid,u)){if(sim.time-(L.seen[pid]??sim.time)>=after)sim.tier1Demote(pid);continue;}
   L.seen[pid]=sim.time;continue;}
  if(sim.time-(L.seen[pid]??sim.time)>=after)sim.demote(pid);
 }
 /* Only the unit he is now: one left from an earlier time on the map (demoted, then promoted again) is not him. */
 for(const u of onMap){if(u.pid==null||!u.townPerson)continue;if((!u.alive||u.dead)&&P.tier[u.pid]===0&&P.unit[u.pid]===u.id){syncRow(sim,town,u.pid,u,town.clock.at0+sim.time);}}
 /* K2: the walkers, the facades. */
 if(T1.on)t1Tick(sim,town);
}
S.townLodBarrier=battleBarrier;

/* ---- the exchange (living.js): what the town worked out a second ago, applied now ---------------------------- */
if(S.townApply){
 S.townApply('townLod',function(           out     ,T     ){
  const town=this.town;if(!town||!town.windowLive||!LOD.on)return;
  const P=town.reg.persons;
  for(const o of out){
   if(o.kind==='person:enter'){
    /* A party walking in: onto the map at the window's edge where its way crosses it, still going where it was going. */
    const T_=town.reg.trips[o.trip];
    let p=edgePoint(this,town,o.from,o.cell),door=false;
    /* K2: out of his own front door in the window, not the middle of the next cell. */
    if(T1.on&&T_&&T_.i===0&&S.townPlaceKind(T_.from)===PK.dwelling){const s=seatOf(this,town,S.townPlaceId(T_.from));if(s){p={x:s.room?s.room.cx:s.building.x,y:s.room?s.room.cy:s.building.y};door=true;}}
    /* FIRST NIGHT's opening: where the window's people are on the map (all of them, or on the grown 1 km window those
       near the call and our men), he comes on as a man and walks on with his evening (S.fnStartModel). */
    const fnOn=fnLive(this)&&fnNear(this,p.x,p.y);
    for(const j of o.pids){if(P.tier[j]!==2||P.state[j]>ST.exposed)continue;
     if(!fnOn&&T1.on&&P.state[j]===ST.well&&!t1Seen(this,town,j,p.x,p.y,false)){if(T_&&T_.purpose>=0)P.plan[j]=T_.purpose;this.tier1Enter(j,p,T_?T_.to:null,door?'door':'edge');continue;}
     const u=this.promote(j,'edge',p);if(u&&T_){P.plan[j]=T_.purpose>=0?T_.purpose:P.plan[j];u.civ.goalKey=T_.to;
      if(fnOn&&P.plan[j]===0)startOut(this,town,u,T_.to,tripWhy(T_));}}
    if(T_)T_.done=true;LOD.stats.entered++;
   }else if(o.kind==='person:routine'){
    if(fnLive(this))routineOnMap(this,town,o);
   }else if(o.kind==='person:turned'){
    if(P.tier[o.pid]===2&&P.state[o.pid]===ST.infected){this.promote(o.pid,'turned');LOD.stats.turnedOnMap++;}
   }else if(o.kind==='infected:out'){
    /* Out of a house of the window: a unit at its household's seat, going out (town-contact.js). */
    if(P.tier[o.pid]===2&&P.state[o.pid]===ST.infected)this.promote(o.pid,'act');
   }else if(o.kind==='infected:enter'){
    if(P.tier[o.pid]!==2||P.state[o.pid]!==ST.infected)continue;
    if(this.countyEnter&&this.countyEnter(o.pid))continue;     // horde-county.js (B) brings it in when it is loaded
    this.promote(o.pid,'edge',edgePoint(this,town,o.from,o.cell));
   }else if(o.kind==='person:decide'){
    if((P.tier[o.pid]===0||P.tier[o.pid]===1&&T1.on)&&P.decideAt[o.pid]<Infinity)this.livingAt(Math.max(this.time,P.decideAt[o.pid]-town.clock.at0),'person:decide',o.pid,P.decideAt[o.pid]);
   }
  }
  battleBarrier(this,T);
 });
}
/* The point on the window's edge where the way from cell a to cell b crosses it, in battle metres. */
function edgePoint(sim     ,town     ,a     ,b     ){
 const pa=S.townCellXY(town.plan,a),pb=S.townCellXY(town.plan,b),W=town.plan.window;
 const ba=toBattle(town,pa.x,pa.y),bb=toBattle(town,pb.x,pb.y);
 const x=clamp(ba.x<0?2:ba.x>W.w?W.w-2:bb.x,2,sim.map.w-2),y=clamp(ba.y<0?2:ba.y>W.h?W.h-2:bb.y,2,sim.map.h-2);
 return sim.standable?sim.standable({x,y},.3):{x,y};
}
/* The town's side: the battle's inputs of the last second. */
if(S.townCompute){
 S.townCompute('townLodInputs',function(town     ,tTown     ,inputs     ,out     ){
  if(town.lodAsks&&town.lodAsks.length){for(const a of town.lodAsks)out.push(a);town.lodAsks=[];}
  if(!LOD.on||!inputs.length)return;
  /* A town whose parts nobody has filled (the spine's bare S.newTown, as a mode's test makes) has no cells to hear in. */
  if(!town.plan||!town.plan.cells||!town.reg||!town.reg.persons||Array.isArray(town.reg.persons))return;
  /* Sounds, summed in the men index's squares (10 log n for several reports, LIVING-PLAN §3.6), each kind apart (the
     level function's path names the report: a shot is read as a crime, a groan is not). */
  const sq     ={};
  for(const e of inputs){
   /* A report made indoors reaches the town through its building's shell (the level function's own rule). */
   /* K3: the town's own siren, heard on the map, is not sent back to the town (town-word.js sounded it there). */
   if(e.kind==='sound'&&e.data&&e.data.kind==='warningSiren')continue;
   if(e.kind==='sound'){const d=e.data,L1=d.indoor?d.L1-S.livingParam('shellLoss').windowsOpen:d.L1,kind=d.kind||'noise',k=Math.floor(d.x/LOD.soundSquare)+':'+Math.floor(d.y/LOD.soundSquare)+':'+L1+':'+kind;const s=sq[k]||(sq[k]={L1,x:d.x,y:d.y,n:0,kind});s.n++;}
  }
  for(const e of inputs)if(e.kind==='decision'&&e.data&&e.data.kind==='call'){const d=e.data;S.townPlaceCall(town,d.pid,d.to,tTown,out,d.ctx);}
  for(const k of Object.keys(sq).sort()){const s=sq[k];LOD.stats.soundInputs++;
   const q=toTown(town,s.x,s.y);S.townSound(town,s.L1+10*CinderDMath.log10(s.n),S.townCellAt(town.plan,q.x,q.y),tTown,T1.on?{kind:s.kind||'noise',battle:true}:{kind:s.kind||'noise'});}
  /* K2: what the window's households heard at their facades and saw from their windows; what the walkers heard. */
  if(T1.on)for(const e of inputs){if(e.kind==='facade'&&S.townFacadeHeard)S.townFacadeHeard(town,e.data,tTown);else if(e.kind==='t1heard'&&S.townWalkerHeard)S.townWalkerHeard(town,e.data,tTown);}
 });
}

/* ---- the battle's sounds to the town (only with a live window) ---------------------------------------------- */
const baseSound=P_.sound;
P_.sound=function(type     ,p     ){
 const town=this.town;
 /* With the one level function on (sound-level.js, B's), every sound of an outbreak battle already reaches the town
    through P.soundEvent, with the weapon's own report: this older path would hand the town each shot twice. */
 const viaLevels=this.outbreak&&this.soundEvent&&S.soundLevelModel&&S.soundLevelModel.on;
 if(town&&town.windowLive&&LOD.on&&p&&!viaLevels){
  const SL=S.townSourceLevels||{};
  let L1=0;
  if(type==='rifle'||type==='mg'){const w=p.weapon!==undefined?p:null;L1=w&&w.suppressor?SL.suppressed:w&&(w.activeSlot==='secondary'||w.weapon==='PISTOL')?SL.pistol:type==='mg'?SL.mg:SL.rifle;}
  else if(type==='blast'||type==='rocket'||type==='cannon')L1=SL.blast;
  else if(type==='scream')L1=SL.scream;
  if(L1>0&&typeof p.x==='number'&&typeof p.y==='number')this.townInput('sound',{L1,x:+p.x.toFixed(1),y:+p.y.toFixed(1)});
 }
 return baseSound.call(this,type,p);
};

/* ---- decisions on the map: the same function at the same due time --------------------------------------- */
if(S.livingOn)S.livingOn('person:decide',function(           ev     ){
 const town=this.town;if(!town)return;
 const P=town.reg.persons,pid=ev.a;
 if(P.decideAt[pid]!==ev.b)return;
 if(P.tier[pid]===1&&T1.on){t1Decide(this,town,pid,ev.b);return;}
 if(P.tier[pid]!==0)return;
 const u=this.unitById(P.unit[pid]);if(!u||!u.alive)return;
 LOD.stats.tier0Decisions++;
 const outs       =[];
 const r     =S.townDecide(town,pid,ev.b,outs,{sim:this});
 if(r)u.civ.decided=r.name;
 /* What the decision asks of the town (a call placed): through the barrier. */
 for(const o of outs)this.townInput('decision',o);
 /* Frightened, he thinks again in a minute (the town's own rule, on the battle's clock). */
 if(S.townView(town,pid,ev.b).alarm>.3&&P.decideAt[pid]===Infinity){const C=S.chooseModel.again,again=ev.b+C[0]+S.townRand(town,pid)*(C[1]-C[0]);P.decideAt[pid]=again;this.livingAt(again-town.clock.at0,'person:decide',pid,again);}
});
/* FIRST NIGHT's opening: one of a calm person's small decisions, on the battle's own heap (S.fnStartModel). A decision
   of an evening ended, or replaced by a later one, is passed over. */
if(S.livingOn)S.livingOn('person:life',function(           ev     ){
 const town=this.town;if(!town||!fnLive(this))return;
 const P=town.reg.persons,pid=ev.a;if(P.tier[pid]!==0)return;
 const u=this.unitById(P.unit[pid]);if(!u||!u.alive||!u.civ||!u.civ.life||u.civ.life.seq!==ev.b)return;
 lifeStep(this,town,u,pid);
});
S.townTier0Decision=function(town     ,pid     ,due     ){/* the town asked for a decision of a person on the map: the battle schedules it */
 (town.lodAsks||(town.lodAsks=[])).push({kind:'person:decide',pid});
};

/* ---- the hook in People 5.5 (outbreak.js thinkCivilian, B's): his plan, on the map -------------------------- */
/* Called between the reflexes and the following. True means he follows his plan this think: the reflexes (the flinch,
   the run from one on top of him) have already had their say. */
P_.civilianPlan=function(u     ,ctx     ){
 const town=this.town;if(!town||!town.windowLive||!LOD.on||u.pid==null)return false;
 const P=town.reg.persons,pid=u.pid;if(P.tier[pid]!==0)return false;
 /* What he has just seen (People 5.5's own reading: the one he ran from) goes into his store, and a new one starts a
    decision after his latency. */
 const c0=u.civ;
 if(c0&&c0.from&&this.time<(c0.panicUntil||0)&&(!c0.stored||Math.hypot(c0.stored.x-c0.from.x,c0.stored.y-c0.from.y)>6)){
  c0.stored={x:c0.from.x,y:c0.from.y};
  const tq=toTown(town,c0.from.x,c0.from.y);
  /* K1 (S.talkModel): his reading of the one he ran from (know.js S.knowRead: a man attacking people until he believes in
     them), as plainly as the light and the distance let him, and his count of those with it. */
  let frame=S.townFrameCode.sick,conf=1,n=1;
  if(S.talkModel&&S.talkModel.on&&S.knowRead){
   const z=c0.watch&&this.unitById?this.unitById(c0.watch.id):null,d=Math.hypot(c0.from.x-u.x,c0.from.y-u.y),lt=this.knowLight?this.knowLight(c0.from):1;
   const v=S.townView(town,pid,town.clock.at0+this.time);
   /* He ran from it: it was coming at him or on him (People 5.5's own reading of its motion). */
   const rd=S.knowRead({d,light:lt,attacking:true,groan:d<12,frame:v.frame,bite:v.bite,rise:v.rise});
   frame=rd.frame>=0?rd.frame:frame;conf=rd.conf;
   if(z){let k=0;if(this.forInfectedNear)this.forInfectedNear(z.x,z.y,15,(w     )=>{if(w&&w.zombie&&w.alive&&!w.dead)k++;});n=S.countEstimate(Math.max(1,k),this.knowObserver?this.knowObserver(u,z):{});}
  }
  S.townLearn(town,pid,{kind:'infected',x:c0.from.x,y:c0.from.y,cell:S.townCellAt(town.plan,tq.x,tq.y),n,frame,conf,channel:'eye',from:-1,alarm:.9},town.clock.at0+this.time);
 }
 /* FIRST NIGHT's opening (S.fnStartModel): calm, he goes on with his evening; the first thing that is not calm ends it. */
 if(c0&&c0.life){
  if(!fnLive(this)||!calmNow(this,town,u,pid,ctx))endLife(this,town,u);
  else if(c0.goalKey==null)return lifePlan(this,u);
 }
 const G0=planGoal(this,town,pid,u.x,u.y,u.civ?u.civ.goalKey:null);
 if(!G0)return false;
 const goal=G0.goal,why=G0.byKey&&u.civ&&u.civ.life&&u.civ.life.going||G0.why;
 /* Off the map's edge with somewhere to go: a row again, walking there. */
 if(goal.edge&&dist(u,goal)<3){exitEdge(this,town,pid,u,goal);return true;}
 const c=u.civ;
 /* (S.planWalkModel: at the edge he found a way to when there was none to the goal's.) */
 if(WALK.on&&goal.edge&&c.altEdge&&dist(u,c.altEdge)<3){exitEdge(this,town,pid,u,goal);return true;}
 if(goal.inside&&dist(u,goal)<1.5){P.plan[pid]=0;u.path=[];const gk=u.civ.goalKey;u.civ.goalKey=null;
  /* FIRST NIGHT's opening: come in calm, his evening goes on here. */
  if(c.life&&gk!=null&&fnLive(this))return arriveLife(this,town,u,pid,gk);
  return false;}
 if(WALK.on){this.planWalk(u,c,goal);c.speed=S.peopleSpeed?S.peopleSpeed(c,c.fear>.5?'jog':'hurry'):1.4;u.posture='stand';u.intent=why;return true;}
 if(!c.goal||Math.hypot(c.goal.x-goal.x,c.goal.y-goal.y)>1.2||!u.path.length||this.time>(c.pathAt||0)){
  c.goal={x:goal.x,y:goal.y};c.pathAt=this.time+2;
  const p=this.standable?this.standable(goal,.3):goal;
  u.path=dist(u,p)<3?[p]:this.pathTo(u,p);
 }
 c.speed=S.peopleSpeed?S.peopleSpeed(c,c.fear>.5?'jog':'hurry'):1.4;
 u.posture='stand';u.intent=why;
 return true;
};
/* Where his plan takes him on the map, from (x, y): {goal, why, key} (key the dwelling an indoor goal is), or null.
   goalKey is the place the walk that brought him in was going to. civilianPlan's own, shared with a Tier 1 walker (K2). */
function planGoal(sim     ,town     ,pid     ,x     ,y     ,goalKey     ){
 const P=town.reg.persons,name=S.townOptionName(P.plan[pid]);
 let goal=null,why=null,inKey=-1;
 const placeGoal=(key     )=>{
  if(key==null||key<0)return null;
  if(S.townPlaceKind(key)===PK.dwelling){const s=seatOf(sim,town,S.townPlaceId(key));if(s){inKey=key;return{x:s.room?s.room.cx:s.building.x,y:s.room?s.room.cy:s.building.y,inside:true};}}
  /* (FIRST NIGHT's opening: a place of the window is inside the building it is seated in.) */
  const W=town.plan.window;
  if(S.townPlaceKind(key)===PK.site&&fnLive(sim)&&W.bind&&W.bind.sites&&W.bind.sites[S.townPlaceId(key)]!=null){const B=sim.buildings[W.bind.sites[S.townPlaceId(key)]],r=B&&siteRooms(B)[0];if(r){inKey=key;return{x:r.cx,y:r.cy,inside:true};}}
  if(S.townPlaceKind(key)===PK.gone){const tq=toTown(town,x,y),e=S.townEdgeCell(town.plan,S.townCellAt(town.plan,tq.x,tq.y)),ep=S.townCellXY(town.plan,e);return edgeToward(sim,town,ep);}
  const q=S.townPlaceXY(town,key);if(S.townInWindow(town.plan,q.x,q.y)){const b=toBattle(town,q.x,q.y);return{x:b.x,y:b.y};}
  return edgeToward(sim,town,q);
 };
 if(name==='GO_HOME')goal=placeGoal(S.townHomeKey(town,pid)),why='Going home';
 else if(name==='GOTO_KIN'){const k=P.planTgt[pid];const ku=k>=0&&P.tier[k]===0?sim.unitById(P.unit[k]):null;
  /* K2: a Tier 1 kin is where his walk has him. */
  const kw=k>=0&&P.tier[k]===1&&sim._tier1?sim._tier1.get(k):null;
  goal=ku&&ku.alive?{x:ku.x,y:ku.y}:kw?t1Pos(kw,sim.time):placeGoal(k>=0?S.townPlaceOf(town,k):-1);why='Going for '+S.townName(town,k);}
 else if(name==='GOTO_POLICE'){const s=town.plan.sites.find((x     )=>x.kind==='police');goal=s?placeGoal(S.townPlace(PK.site,s.id)):null;why='Going to the police';}
 else if(name==='LEAVE')goal=placeGoal(S.townPlace(PK.gone,0)),why='Getting out of town';
 else if(name==='JOIN'){const G=town.reg.groups[P.planTgt[pid]];goal=G?placeGoal(G.site):null;why='Going to the neighbours\'';}
 else if(name==='LOOK'&&P.planTgt[pid]>=0){const q=S.townCellXY(town.plan,P.planTgt[pid]);goal=S.townInWindow(town.plan,q.x,q.y)?toBattle(town,q.x,q.y):null;why='Going to look';}
 else if(name==='HOSPITAL'){const s=town.plan.sites.find((x     )=>x.kind==='hospital');goal=s?placeGoal(S.townPlace(PK.site,s.id)):null;why='Making for the hospital';}
 /* K1 (needs.js): after whoever looked as if he knew; to somebody being attacked. */
 else if(name==='FOLLOW_LEAD'&&P.planTgt[pid]>=0){goal=placeGoal(P.planTgt[pid]);why='Following the others';}
 else if(name==='HELP'&&P.planTgt[pid]>=0&&S.needsModel&&S.needsModel.on){const q=S.townCellXY(town.plan,P.planTgt[pid]);goal=S.townInWindow(town.plan,q.x,q.y)?toBattle(town,q.x,q.y):null;why='Going to help';}
 let byKey=false;
 if(goalKey!=null&&!goal){goal=placeGoal(goalKey);why='On his way';byKey=true;}
 return goal?{goal,why,key:goal.inside?inKey:-1,byKey}:null;
}
/* The 6.2 review — THE WALK TO A FAR PLACE (S.planWalkModel). A plan's walk was searched with the battle's default budget
   (12,000 cells, operations.js), which on the 360 m and 480 m windows runs out for goals beyond about 200 m: the route
   came back empty, and an empty route was asked for again at every think. "Going to the police" (the station outside
   the window, so its edge) and "going home": on a standard night 65,694 searches in ten minutes, 63,469 of them empty,
   one man asking 1,348 times; 24 of 27.5 ms a step (81 % of a large night's time in the route search). The ground was
   passable (with a budget of 200,000 the same men had routes of 226-248 cells), and the men stood still all night.
   A man walking across a town takes a good way, not the best one: the search leans toward the goal (a weight of 1.3 on
   the distance still to go, as the trench's long fields' routes lean 1.35), which on the same men finds every route the
   unlimited search finds, 0-3 % longer, at a tenth of its cost (scratchpad rvfix/tools/walkprobe.cjs: 39 of 40 found
   with the old budget, against 12 and 17 of 40 before), and the budget grows with the distance. When there is still no
   way, he does not ask again at once: he looks about him for a few seconds (EST); a man making for the edge goes by
   the nearest piece of it he can reach, and one making for a place in the open goes straight toward it; one whose own
   door he cannot reach waits by it. S.planWalkModel.on is the switch (S.livingSwitches): off, as before. */
const WALK={on:true,weight:1.3,perMetre:100,wide:4,most:150000,retry:[3,6],along:[30,60],stats:{searches:0,empty:0,altEdge:0,straight:0,waits:0,kept:0,wide:0}};
S.planWalkModel=WALK;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('planWalkModel'))L.push('planWalkModel');}
P_.planRoute=function(u     ,to     ,more     ){
 WALK.stats.searches++;
 /* On a grown town's window a long walk goes by its streets (town-raise.js P.townStreetRoute): a short search to the
    street, the street graph, a short search from the street to the goal. */
 if(!more&&this.townStreetRoute&&dist(u,to)>150){
  const R=this.townStreetRoute(u,to);
  if(R&&R.length){const a=dist(u,R[0])<2?[]:this.planRoute(u,R[0],1),last=R[R.length-1],b=dist(last,to)<2?[]:this.planRoute({x:last.x,y:last.y,id:u.id},to,1);
   if((a.length||dist(u,R[0])<2)&&(b.length||dist(last,to)<2))return[...a,...R,...b];}
 }
 const was=this.pathWeight;this.pathWeight=WALK.weight;
 const budget=Math.min(WALK.most,Math.max(this.pathBudget||12000,Math.round(dist(u,to)*WALK.perMetre))*(more||1));
 try{return this.pathTo(u,to,false,{budget});}
 finally{this.pathWeight=was;}
};
P_.planWalk=function(u     ,c     ,goal     ){
 const now=this.time;
 const moved=!c.goal||Math.hypot(c.goal.x-goal.x,c.goal.y-goal.y)>1.2;
 if(moved){c.altEdge=null;c.noRouteAt=0;}
 if(!moved&&now<=(c.pathAt||0)&&(u.path.length||now<(c.noRouteAt||0)))return;
 c.goal={x:goal.x,y:goal.y};c.pathAt=now+2;
 const p=this.standable?this.standable(goal,.3):goal;
 if(dist(u,p)<3){u.path=[p];return;}
 /* Already on his way to an edge he could reach, the goal's own having no way to it. */
 const to=goal.edge&&c.altEdge?c.altEdge:p;
 const r=this.planRoute(u,to);
 if(r.length){u.path=r;return;}
 /* The search that leans toward the goal can run into the wall nearest it and spend itself there (a room deep in a big
    building, 200 m off: no way in 20,000 cells, a way in 50,000). Still on a way he found before to the same place, he
    goes on along it; with none, he asks once more with room to go round, before he gives up on it. */
 if(!moved&&u.path.length){WALK.stats.kept++;return;}
 const r2=this.planRoute(u,to,WALK.wide);
 if(r2.length){u.path=r2;WALK.stats.wide++;return;}
 WALK.stats.empty++;
 const k=S.livingDice?S.livingDice((this.diceSeed>>>0)^0x2e9b,u.id|0,Math.floor(now)):.5;
 c.noRouteAt=now+WALK.retry[0]+k*(WALK.retry[1]-WALK.retry[0]);c.pathAt=c.noRouteAt;
 if(goal.edge){
  /* The nearest piece of the map's edge he can reach: his own nearest edge, and along the goal's edge either way. */
  const w=this.map.w,h=this.map.h,m=2.5,cand=[];
  const dl=u.x,dr=w-u.x,dt=u.y,db=h-u.y,dmin=Math.min(dl,dr,dt,db);
  cand.push(dmin===dl?{x:m,y:u.y}:dmin===dr?{x:w-m,y:u.y}:dmin===dt?{x:u.x,y:m}:{x:u.x,y:h-m});
  const onX=p.x<=m+1||p.x>=w-m-1;
  for(const s of WALK.along)for(const sg of [-1,1])cand.push(onX?{x:p.x,y:clamp(p.y+sg*s,m,h-m)}:{x:clamp(p.x+sg*s,m,w-m),y:p.y});
  cand.sort((a,b)=>dist(u,a)-dist(u,b));
  for(const q0 of cand){
   const q=this.standable?this.standable(q0,.3):q0;
   if(Math.hypot(q.x-to.x,q.y-to.y)<2)continue;
   const rq=this.planRoute(u,q);
   if(rq.length){c.altEdge={x:q.x,y:q.y};u.path=rq;WALK.stats.altEdge++;return;}
  }
 }
 if(!goal.inside){u.path=[p];WALK.stats.straight++;return;}
 u.path=[];WALK.stats.waits++;
};
/* (6.3.3) A man of the town who has made no progress along his plan's walk for three seconds (a crowd in a doorway, a
   car across the way) was given a new route by the battle's own check (operations.js noProgressCheck): a search with
   the battle's budget to the far end of a walk of hundreds of metres, which comes back empty (the trouble planWalk is
   here for) and took his route from him; his plan then searched again at its next think. On FIRST NIGHT's grown window
   with the night already among them, 127 of those searches in ten seconds at the minute, 97 of them empty, a second
   of the ten (job A's count, 6.3.3). His walk is searched again by his plan, as a walk, at his next think, which is
   what happened after the empty search anyway. S.walkStuckModel.on is the switch (S.livingSwitches; nothing without
   S.planWalkModel): off, as before. */
const STUCK={on:true,stats:{stuck:0}};
S.walkStuckModel=STUCK;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('walkStuckModel'))L.push('walkStuckModel');}
const noProgress=P_.noProgressCheck;
P_.noProgressCheck=function(u     ){
 const c=u.civ,end=u.path&&u.path.length?u.path[u.path.length-1]:null,to=c&&(c.altEdge||c.goal);
 if(STUCK.on!==true||!WALK.on||!u.townPerson||!end||!to||Math.hypot(end.x-to.x,end.y-to.y)>6||!(this.time>(u.progressAt||0)+3))return noProgress.call(this,u);
 if(u.lastPosition&&dist(u,u.lastPosition)<.25){u.commitUntil=0;u.path=[];c.pathAt=0;c.noRouteAt=0;this.metrics.replans++;STUCK.stats.stuck++;}
 u.lastPosition={x:u.x,y:u.y};u.progressAt=this.time;
};
function edgeToward(sim     ,town     ,q     ){
 const W=town.plan.window,b=toBattle(town,q.x,q.y);
 const x=clamp(b.x,1.5,sim.map.w-1.5),y=clamp(b.y,1.5,sim.map.h-1.5);
 const p=sim.standable?sim.standable({x,y},.3):{x,y};p.edge=true;return p;
}
function exitEdge(sim     ,town     ,pid     ,u     ,goal     ){
 const P=town.reg.persons,dest=u.civ.goalKey!=null?u.civ.goalKey:P.plan[pid]===S.townOptionCode('LEAVE')?S.townPlace(PK.gone,0):-1;
 const q=toTown(town,u.x,u.y),c=S.townCellAt(town.plan,q.x,q.y);
 sim.demoteToCell(pid,c);
 LOD.stats.edgeExits++;
 if(dest>=0&&P.state[pid]<=ST.exposed)S.townTrip(town,[pid],dest,{t:town.clock.at0+sim.time,car:false,why:'on his way',out:null,purpose:P.plan[pid]});
}
/* Off the map at its edge: a row in that cell (outside the window, so not promoted again by walking). */
P_.demoteToCell=function(pid     ,cell     ){
 const town=this.town,P=town.reg.persons;if(P.tier[pid]!==0)return false;
 const u=this.unitById(P.unit[pid]),tTown=town.clock.at0+this.time;
 syncRow(this,town,pid,u,tTown);
 if(u){u.alive=false;u.dead=false;u.editorRemoved=true;u.path=[];if(this.outbreak)this.outbreak.civilians=this.outbreak.civilians.filter((id     )=>id!==u.id);}
 S.townMove(town,pid,S.townPlace(PK.cell,cell));
 S.knowDemote(town,pid,tTown);P.tier[pid]=2;P.unit[pid]=-1;
 if(P.decideAt[pid]<Infinity)S.townAt(town,Math.max(tTown,P.decideAt[pid]),'person:decide',pid,P.decideAt[pid]);
 LOD.stats.demoted++;S.townLog(town,tTown,pid,'demoted',-1,S.townPlace(PK.cell,cell),1,-1);
 return true;
};

/* ---- Stage 2, K2 — TIER 1: THE WALKER, AND HOUSEHOLDS INDOORS IN FULL (living-population.md §9.1; STAGE2-PLAN §5.5) ----
   Stage 1 had two forms on the window: a unit, or a row in his dwelling. A man out of doors was a unit all night, seen or
   not, and a party walking into the window became units at its edge; a man who stepped out of his own front door in the
   window came onto the map at the middle of the next 100 m cell, and the households of the window heard the battle at the
   resolution of that cell (a shot at their door and one ninety metres off the same).
   THE WALKER (P.tier 1). Out of anybody's sight, calm, out of doors or on his way, a person is a walk in closed form: the
   route he was on (or one searched once from where he stands to where his plan takes him), a start time and his pace, so
   where he is is a function of the time and nothing runs for him between seconds. Once a second (the barrier's 1 Hz):
   - PROMOTED on a line of sight from any agent on the map to where his walk has him (a man within 45 m by day, 30 m at
     night; one of the infected within its type's sense; a row of Z's store through S.infectedSees), or on an act: one
     of them within 8 m, line or not (its feet and its breath round a corner, EST), or a sound inside the distance at
     which People 5.5 flinch (a shot 14 m, a blast 45 m, a scream 22 m). He appears where his walk put him, with the rest
     of it as his route, his row's store made his again (know.js), his decision pending kept.
   - He hears (the level function at where he is, outdoors) and learns as a man in the street does; the town decides for
     him at its due time on the battle's clock, as for a man on the map (S.townDecide with the battle), and his walk
     follows his plan: a new place is a new route from where he is.
   - At his own door he is a row in his dwelling (Stage 1's indoor form); at the window's edge, a row walking on.
   DEMOTED to it after the same 30 s as Stage 1 (nobody of ours or theirs in sight, no threat), now out of doors and on
   the move too; a man following a soldier, sent to a staging point, held, hurt or bitten stays a unit (exposed persons
   keep infection.js's clock on the map). At the window's opening, and at its edge, an unseen man of the street comes on
   at Tier 1. Nobody is promoted without a line of sight or an act, and there is no cap and no budget.
   CONSERVATION by tier and place every minute: every person in one tier, a walker in the cell his walk has him in, the
   register's census whole (S.townCensus).
   HOUSEHOLDS INDOORS IN FULL (agents M14). The battle's sounds reach a household of the window at its own facade: the
   level function (W's sound field when it is there) at the point of its building nearest the sound, then its shell as the
   town's rule has it (windows open on a summer evening, else closed brick); the town's 100 m ring no longer hears the
   battle for them. A household that heard something at its facade looks out: one line of sight from the window of each
   face of its building nearest the sound, as far as the light lets a man make one of them out, and what they see is a
   claim of their own eyes (read and counted by K1). Who then goes against the group is choose.js's own valuation, each
   member's; one who steps out comes out of his own door, a walker. S.tier1Model.on is the switch (S.living2Switches):
   off, Stage 1's forms and hearing exactly. */
const T1=Object.assign(S.tier1Model||(S.tier1Model={on:true}),{
 reach:{day:45,night:30},       // m: a man makes out a man in the street (the demotion's own look, LOD.sight)
 near:8,                        // m: one of them this close is heard round a corner (EST)
 audit:60,                      // s: conservation by tier and place
 stats:{made:0,fromMap:0,atOpen:0,atEdge:0,ownDoor:0,promoted:0,byWhy:{},home:0,exits:0,routes:0,stand:0,decisions:0,
  audits:0,faults:0,heard:0,facade:0,facadeSaw:0,last:null}
});
/* Where a walk has him at battle time t: {x, y, i (the leg), s (metres along)}. */
function t1Pos(rec     ,t     ){
 const s=Math.min(rec.L,Math.max(0,rec.v*(t-rec.t0))),C=rec.cum,X=rec.pts;
 let lo=0,hi=C.length-1;
 while(lo<hi-1){const m=(lo+hi)>>1;if(C[m]<=s)lo=m;else hi=m;}
 if(C.length<2)return{x:X[0],y:X[1],i:0,s:0};
 const l=C[hi]-C[lo]||1,f=Math.min(1,(s-C[lo])/l);
 return{x:X[2*lo]+(X[2*hi]-X[2*lo])*f,y:X[2*lo+1]+(X[2*hi+1]-X[2*lo+1])*f,i:lo,s};
}
S.tier1Pos=t1Pos;
function t1Rec(sim     ,town     ,pid     ,x     ,y     ,route     ,G     ){
 const P=town.reg.persons,pts=[x,y],cum=[0];
 for(const q of route||[]){const n=pts.length;const d=Math.hypot(q.x-pts[n-2],q.y-pts[n-1]);if(d<1e-6)continue;pts.push(q.x,q.y);cum.push(cum[cum.length-1]+d);}
 const v=S.peopleSpeed?S.peopleSpeed({fit:clamp(P.fit[pid],.15,1.2),wind:1},'hurry'):1.4;
 return{pid,pts,cum,L:cum[cum.length-1],t0:sim.time,v,goal:G?G.goal:null,why:G?G.why:null,key:G?G.key:-1,goalKey:null,cell:-1,startle:-Infinity,at:sim.time};
}
/* A route from (x, y) to his plan's goal, by the walk's own rules (planWalk on a stand-in: no unit is made). */
function t1Route(sim     ,town     ,pid     ,x     ,y     ,goalKey     ){
 const G=planGoal(sim,town,pid,x,y,goalKey);
 if(!G){T1.stats.stand++;return{G:null,route:[]};}
 const w={x,y,id:(1<<22)+pid,team:0,path:[]},c={};
 sim.planWalk(w,c,G.goal);T1.stats.routes++;
 return{G,route:w.path};
}
/* Into his walk: P.tier 1, his cell his place, nothing of him on the map. */
function t1Seat(sim     ,town     ,pid     ,rec     ,goalKey     ){
 const P=town.reg.persons;
 rec.goalKey=goalKey!=null?goalKey:-1;
 (sim._tier1||(sim._tier1=new Map())).set(pid,rec);
 P.tier[pid]=1;P.unit[pid]=-1;
 t1Cell(sim,town,pid,rec,t1Pos(rec,sim.time));
 T1.stats.made++;
}
function t1Cell(sim     ,town     ,pid     ,rec     ,p     ){
 const q=toTown(town,p.x,p.y),c=S.townCellAt(town.plan,q.x,q.y);
 rec.cell=c;const key=S.townPlace(PK.cell,c);if(S.townPlaceOf(town,pid)!==key)S.townMove(town,pid,key);
}
/* A unit on the map, unseen and calm for 30 s, out of doors or on his way: a walker. */
P_.tier1Demote=function(pid     ){
 const town=this.town;if(!town||!T1.on)return false;
 const P=town.reg.persons;if(P.tier[pid]!==0)return false;
 const u=this.unitById(P.unit[pid]);if(!u)return false;
 const tTown=town.clock.at0+this.time;
 syncRow(this,town,pid,u,tTown);
 if(P.state[pid]!==ST.well)return false;
 /* The route he was on, to where his plan takes him; standing, he stands. */
 const G=planGoal(this,town,pid,u.x,u.y,u.civ?u.civ.goalKey:null);
 const rec=t1Rec(this,town,pid,u.x,u.y,G&&u.path&&u.path.length?u.path:[],G);
 u.alive=false;u.dead=false;u.editorRemoved=true;u.path=[];
 if(this.outbreak)this.outbreak.civilians=this.outbreak.civilians.filter((id     )=>id!==u.id);
 this.menIndexStale?.();
 S.knowDemote(town,pid,tTown);
 t1Seat(this,town,pid,rec,u.civ?u.civ.goalKey:null);
 delete this._townLod.seen[pid];
 T1.stats.fromMap++;
 S.townLog(town,tTown,pid,'demoted',-1,S.townPlaceOf(town,pid),2,-1);
 this.townInput('demoted',{pid});
 return true;
};
/* A row of the town onto the window at Tier 1 (at the opening, at the edge, out of his own door): his walk from `at`. */
P_.tier1Enter=function(pid     ,at     ,goalKey     ,why     ){
 const town=this.town,P=town.reg.persons;
 if(P.tier[pid]!==2||P.state[pid]!==ST.well)return false;
 if(P.trip[pid]>=0)S.townTripLeave(town,pid);
 const R=t1Route(this,town,pid,at.x,at.y,goalKey);
 const rec=t1Rec(this,town,pid,at.x,at.y,R.route,R.G);
 t1Seat(this,town,pid,rec,goalKey);
 /* A decision pending at Tier 2 is the battle's now (as for a man promoted). */
 if(P.decideAt[pid]<Infinity)this.livingAt(Math.max(this.time,P.decideAt[pid]-town.clock.at0),'person:decide',pid,P.decideAt[pid]);
 T1.stats[why==='open'?'atOpen':why==='door'?'ownDoor':'atEdge']++;
 S.townLog(town,town.clock.at0+this.time,pid,'tier',-1,S.townPlaceOf(town,pid),1,-1);
 return true;
};
/* Does anybody see (x, y), or is something on top of him there? {why, by} or null. pid's household are not "anybody". */
function t1Seen(sim     ,town     ,pid     ,x     ,y     ,startle     ){
 if(startle)return{why:'act',by:-1,what:'startle'};
 const P=town.reg.persons,hh=P.hh[pid],day=((S.settings&&S.settings.timeOfDay)||'night')==='day';
 const R=day?T1.reach.day:T1.reach.night;
 const idx=sim.menNear?sim.menNear(x,y,Math.max(R,40),sim._t1buf||(sim._t1buf=[])):null;
 const n=idx?idx.length:sim.units.length;
 for(let k=0;k<n;k++){
  const v=idx?sim.units[idx[k]]:sim.units[k];
  if(!v||!v.alive||v.dead||v.editorRemoved||v.lifted)continue;
  if(v.pid!=null&&hh>=0&&P.hh[v.pid]===hh&&!v.zombie)continue;
  const d=Math.hypot(v.x-x,v.y-y);
  if(v.zombie){
   if(d<=T1.near)return{why:'act',by:v.id,what:'near'};
   const T=S.zombieTypes?S.zombieTypes[v.zombie]:null,Rz=T?T.sense*(day?1:.6):R;
   if(d<=Rz&&clear(sim,v.x,v.y,x,y))return{why:'sight',by:v.id};
   continue;
  }
  if(d<=R&&(d<4||clear(sim,v.x,v.y,x,y)))return{why:'sight',by:v.id};
 }
 /* The rows of Z's store: their own sight (Z's function), and their nearness. */
 if(sim.Z&&sim.Z.near){let r     =null;sim.Z.near(x,y,40,(h     )=>{if(r||!h||!h.alive)return;const d=Math.hypot(h.x-x,h.y-y);if(d<=T1.near)r={why:'act',by:-1,what:'near'};else if(h.row!=null&&S.infectedSees(h.row,x,y))r={why:'sight',by:-1};});if(r)return r;}
 return null;
}
const clear=(sim     ,ax     ,ay     ,bx     ,by     )=>!sim.ray||!sim.ray({x:ax,y:ay,z:1.6},{x:bx,y:by,z:1.4});
/* Onto the map where his walk has him, the rest of it his route. */
function t1Promote(sim     ,town     ,pid     ,rec     ,p     ,w     ){
 sim._tier1.delete(pid);
 const P=town.reg.persons;P.tier[pid]=2;      // promote() takes a row
 const u=sim.promote(pid,w.why,{x:p.x,y:p.y},true);
 if(!u){P.tier[pid]=1;sim._tier1.set(pid,rec);return null;}
 const rest=[];for(let k=p.i+1;k*2<rec.pts.length;k++)rest.push({x:rec.pts[2*k],y:rec.pts[2*k+1]});
 u.path=rest;
 if(u.civ){if(rec.goal)u.civ.goal={x:rec.goal.x,y:rec.goal.y};u.civ.pathAt=sim.time+2;if(rec.goalKey>=0)u.civ.goalKey=rec.goalKey;
  /* FIRST NIGHT's opening: on his routine, he walks on with his evening (S.fnStartModel). */
  if(fnLive(sim)&&rec.goalKey>=0&&P.plan[pid]===0)startOut(sim,town,u,rec.goalKey,rec.goalKey===S.townHomeKey(town,pid)?'Walking home':'On his way');}
 T1.stats.promoted++;T1.stats.byWhy[w.why]=(T1.stats.byWhy[w.why]||0)+1;
 T1.stats.last={pid,why:w.why,what:w.what||null,by:w.by,t:sim.time,walk:{x:p.x,y:p.y},unit:{x:u.x,y:u.y}};
 return u;
}
/* His walk ended: at his door a row in his dwelling; at the window's edge a row walking on; else he stands there. */
function t1Arrive(sim     ,town     ,pid     ,rec     ){
 const P=town.reg.persons,tTown=town.clock.at0+sim.time,g=rec.goal;
 /* Only where the walk ends at the place: a route that fell short leaves him there, looking for a way again in a few
    seconds (planWalk's own wait, EST 10 s). */
 const n=rec.pts.length,ex=rec.pts[n-2],ey=rec.pts[n-1],m=3.5;
 const there=g&&(g.edge?Math.hypot(ex-g.x,ey-g.y)<3||ex<m||ey<m||ex>sim.map.w-m||ey>sim.map.h-m:Math.hypot(ex-g.x,ey-g.y)<2);
 if(!there){
  if(rec.retryAt==null){rec.retryAt=sim.time+10;return false;}
  if(sim.time<rec.retryAt)return false;
  const R=t1Route(sim,town,pid,ex,ey,rec.goalKey>=0?rec.goalKey:null);
  const r2     =t1Rec(sim,town,pid,ex,ey,R.route,R.G);r2.goalKey=rec.goalKey;r2.cell=rec.cell;r2.retryAt=sim.time+10;
  sim._tier1.set(pid,r2);return false;
 }
 if(g&&g.edge){
  sim._tier1.delete(pid);
  const dest=rec.goalKey>=0?rec.goalKey:P.plan[pid]===S.townOptionCode('LEAVE')?S.townPlace(PK.gone,0):-1;
  P.tier[pid]=2;
  if(P.decideAt[pid]<Infinity)S.townAt(town,Math.max(tTown,P.decideAt[pid]),'person:decide',pid,P.decideAt[pid]);
  S.townLog(town,tTown,pid,'demoted',-1,S.townPlaceOf(town,pid),1,-1);
  if(dest>=0)S.townTrip(town,[pid],dest,{t:tTown,car:false,why:'on his way',out:null,purpose:P.plan[pid]});
  T1.stats.exits++;LOD.stats.edgeExits++;return true;
 }
 if(g&&g.inside&&rec.key>=0){
  sim._tier1.delete(pid);
  S.townMove(town,pid,rec.key);P.tier[pid]=2;P.plan[pid]=0;
  if(P.decideAt[pid]<Infinity)S.townAt(town,Math.max(tTown,P.decideAt[pid]),'person:decide',pid,P.decideAt[pid]);
  const d=S.townPlaceKind(rec.key)===PK.dwelling?town.plan.dwellings[S.townPlaceId(rec.key)]:null;if(d&&d.household>=0&&S.townRefreshLights)S.townRefreshLights(town,d.household);
  S.townLog(town,tTown,pid,'demoted',-1,rec.key,-1,-1);
  T1.stats.home++;return true;
 }
 return false;
}
/* His decision on the battle's clock (as a man on the map), and his walk after his plan. */
function t1Decide(sim     ,town     ,pid     ,due     ){
 const P=town.reg.persons,rec=sim._tier1&&sim._tier1.get(pid);if(!rec)return;
 const outs       =[];
 S.townDecide(town,pid,due,outs,{sim});T1.stats.decisions++;
 for(const o of outs)sim.townInput('decision',o);
 if(S.townView(town,pid,due).alarm>.3&&P.decideAt[pid]===Infinity){const C=S.chooseModel.again,again=due+C[0]+S.townRand(town,pid)*(C[1]-C[0]);P.decideAt[pid]=again;sim.livingAt(again-town.clock.at0,'person:decide',pid,again);}
 if(P.tier[pid]!==1||P.state[pid]!==ST.well)return;
 const p=t1Pos(rec,sim.time),G=planGoal(sim,town,pid,p.x,p.y,rec.goalKey>=0?rec.goalKey:null);
 if(G&&rec.goal&&Math.hypot(G.goal.x-rec.goal.x,G.goal.y-rec.goal.y)<=1.2&&!!G.goal.inside===!!rec.goal.inside)return;   // the same place: on he goes
 if(!G&&!rec.goal)return;
 const R=t1Route(sim,town,pid,p.x,p.y,rec.goalKey>=0?rec.goalKey:null);
 const n=t1Rec(sim,town,pid,p.x,p.y,R.route,R.G);n.goalKey=rec.goalKey;n.cell=rec.cell;
 sim._tier1.set(pid,n);
}
/* The second's sounds, as the battle summed them (sound-level.js's hearers): the walkers' ears, the households' facades. */
function t1Hearer(           ev     ){
 const L=this._townLod;if(!T1.on||!L||!this.town||!this.town.windowLive)return;
 const acc=L.heard||(L.heard=new Map());
 const k=Math.floor(ev.x/LOD.soundSquare)+':'+Math.floor(ev.y/LOD.soundSquare)+':'+(ev.indoor?1:0)+':'+ev.kind;
 const a=acc.get(k);if(!a||ev.L1>a.L1)acc.set(k,{kind:ev.kind,x:ev.x,y:ev.y,L1:ev.L1,indoor:!!ev.indoor});
}
const STARTLE=(k     )=>{const s=S.peopleModel&&S.peopleModel.startle||{gun:14,suppressed:5,blast:45,scream:22};
 return k==='suppressed'?s.suppressed:k==='pistol'||k==='rifle'||k==='shotgun'||k==='mg'||k==='shot'?s.gun:k==='blast'||k==='grenade'||k==='rocket'||k==='cannon'?s.blast:k==='scream'?s.scream:0;};
function levelAt(sim     ,e     ,x     ,y     ){
 if(S.soundFieldModel&&S.soundFieldModel.on&&sim.soundFieldFor){const F=sim.soundFieldFor(e);if(F){const v=sim.fieldLevelAt(F,x,y,false);if(v!=null)return v;}}
 return sim.eventLevelAt?sim.eventLevelAt(e,x,y,false):-Infinity;
}
function t1Sounds(sim     ,town     ){
 const L=sim._townLod,acc=L.heard;if(!acc||!acc.size)return;
 L.heard=null;
 const bg=sim.soundBackground?sim.soundBackground():40,P=town.reg.persons,bind=town.plan.window.bind;
 const ears     ={},faces     ={};
 for(const e of acc.values()){
  /* The walkers. */
  if(sim._tier1)for(const [pid,rec] of sim._tier1){
   const p=t1Pos(rec,sim.time),d=Math.hypot(p.x-e.x,p.y-e.y);
   if(d<=STARTLE(e.kind)){rec.startle=sim.time;continue;}
   const Lv=levelAt(sim,e,p.x,p.y);
   if(Lv>=bg+10&&!(ears[pid]&&ears[pid].L>=Lv))ears[pid]={pid,L:+Lv.toFixed(1),kind:e.kind,x:+e.x.toFixed(1),y:+e.y.toFixed(1)};
  }
  /* The facades of the window's households: the point of each building nearest the sound. */
  for(const bid in bind.buildings){
   const B=sim.buildings[bid];if(!B)continue;
   const fx=clamp(e.x,B.x-B.w/2,B.x+B.w/2),fy=clamp(e.y,B.y-B.d/2,B.y+B.d/2),inside=fx===e.x&&fy===e.y;
   const Lv=inside?e.L1-20:levelAt(sim,e,fx,fy);
   if(Lv<bg+10)continue;
   for(const dw of bind.buildings[bid]){const f=faces[dw];if(!f||Lv>f.L)faces[dw]={d:dw,b:+bid,L:+Lv.toFixed(1),inside,kind:e.kind,x:+e.x.toFixed(1),y:+e.y.toFixed(1)};}
  }
 }
 for(const k of Object.keys(ears)){sim.townInput('t1heard',ears[k]);T1.stats.heard++;}
 for(const k of Object.keys(faces)){
  const f=faces[k];
  const occ=S.townOcc(town,S.townPlace(PK.dwelling,f.d));
  let awake=false;for(const j of occ)if(P.tier[j]===2&&P.state[j]<=ST.exposed&&!P.asleep[j]){awake=true;break;}
  if(!occ.length)continue;
  if(awake)f.saw=lookOut(sim,sim.buildings[f.b],f);
  sim.townInput('facade',f);T1.stats.facade++;if(f.saw)T1.stats.facadeSaw++;
 }
}
/* One line of sight from the window of each face of a building nearest the sound, as far as the light lets a man make
   one of them out (People 5.5's figures, farther where the street is lit): what is out there. */
function lookOut(sim     ,B     ,f     ){
 const W=B.windows||[];if(!W.length)return null;
 const tod=(S.settings&&S.settings.timeOfDay)||'night',see=S.peopleModel&&S.peopleModel.see||{day:28,dusk:18,night:10};
 const best     ={};
 for(const w of W){
  const side=Math.abs(w.x-(B.x-B.w/2))<.6?0:Math.abs(w.x-(B.x+B.w/2))<.6?1:Math.abs(w.y-(B.y-B.d/2))<.6?2:3;
  const d=Math.hypot(w.x-f.x,w.y-f.y);if(!best[side]||d<best[side].d)best[side]={w,d};
 }
 let n=0,sx=0,sy=0,near=Infinity,light=1,att=false;
 for(const side in best){
  const w=best[side].w,dx=w.x-B.x,dy=w.y-B.y,l=Math.hypot(dx,dy)||1,ex=w.x-dx/l*.4,ey=w.y-dy/l*.4;
  sim.forInfectedNear(w.x,w.y,see.day,(z     )=>{
   if(!z||!z.alive||z.dead)return;
   const d=Math.hypot(z.x-w.x,z.y-w.y),lt=sim.knowLight?sim.knowLight(z):1;
   if(d>Math.max(see[tod]||see.night,see.day*lt))return;
   if(sim.ray&&sim.ray({x:ex,y:ey,z:1.5},{x:z.x,y:z.y,z:1.4}))return;
   n++;sx+=z.x;sy+=z.y;if(d<near){near=d;light=lt;}if(z.melee&&z.melee.grappling!=null)att=true;
  });
 }
 return n?{n,x:+(sx/n).toFixed(1),y:+(sy/n).toFixed(1),d:+near.toFixed(1),light:+light.toFixed(2),att}:null;
}
/* Once a battle second, after Stage 1's own: the sounds, then each walker: home, out, promoted, or on. */
function t1Tick(sim     ,town     ){
 if(S.soundHearers&&!T1.hearing){S.soundHearers.add('tier1',t1Hearer);T1.hearing=true;}
 t1Sounds(sim,town);
 const W=sim._tier1;
 if(W&&W.size){
  const P=town.reg.persons,F=fnLive(sim)?sim._townLod.fn:null,ring=F&&F.ring;
  for(const [pid,rec] of W){
   if(P.tier[pid]!==1){W.delete(pid);continue;}
   const p=t1Pos(rec,sim.time);
   const w=t1Seen(sim,town,pid,p.x,p.y,rec.startle>=sim.time-1.5);
   if(w){t1Promote(sim,town,pid,rec,p,w);continue;}
   /* FIRST NIGHT's opening: a walker come inside the ring is on the map (fnRing). */
   if(ring&&ring.has(p.x,p.y)){FNS.stats.ringIn++;t1Promote(sim,town,pid,rec,p,{why:'start',by:-1,what:'ring'});continue;}
   if(rec.goal&&p.s>=rec.L-1e-6&&t1Arrive(sim,town,pid,rec))continue;
   t1Cell(sim,town,pid,rec,p);
  }
 }
 const L=sim._townLod;
 if(sim.time>=(L.auditAt??T1.audit)){L.auditAt=sim.time+T1.audit;t1Audit(sim,town);}
}
/* Conservation by tier and place: every person in one tier; a walker's row in the cell his walk has him in and listed
   there; the register's census whole. */
function t1Audit(sim     ,town     ){
 const P=town.reg.persons,W=sim._tier1||new Map();let bad=0;
 for(const [pid,rec] of W){
  if(P.tier[pid]!==1){bad++;continue;}
  const p=t1Pos(rec,sim.time),q=toTown(town,p.x,p.y),key=S.townPlace(PK.cell,S.townCellAt(town.plan,q.x,q.y));
  if(S.townPlaceOf(town,pid)!==key||!S.townOcc(town,key).includes(pid))bad++;
 }
 let n1=0;for(let i=0;i<town.reg.count;i++){if(P.tier[i]===1){n1++;if(!W.has(i))bad++;}else if(P.tier[i]===0&&P.unit[i]<0)bad++;}
 const C=S.townCensus?S.townCensus(town):{ok:true};
 if(!C.ok)bad++;
 T1.stats.audits++;T1.stats.faults+=bad;T1.stats.lastAudit={t:+sim.time.toFixed(1),walkers:n1,byTier:C.byTier,bad};
 return bad;
}
S.tier1Audit=(sim     )=>sim&&sim.town?t1Audit(sim,sim.town):0;
/* Drawn where his walk has him (registered by inspect.js through draw-layers.js): nobody of ours sees him, but the one
   who looks at the map does, and he is where he should be. Reads only. */
S.tier1Layer={order:15,
 map2d(ctx     ,sim     ,view     ){
  const W=sim&&sim._tier1;if(!T1.on||!W||!W.size)return;
  ctx.fillStyle='rgba(205,195,170,.85)';ctx.strokeStyle='rgba(40,35,30,.7)';ctx.lineWidth=1;
  for(const rec of W.values()){const q=t1Pos(rec,sim.time),p=view.project(q.x,q.y,0);ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();ctx.stroke();}
 },
 minimap(mc     ,sim     ,view     ){
  const W=sim&&sim._tier1;if(!T1.on||!W||!W.size)return;
  mc.fillStyle='rgba(205,195,170,.9)';
  for(const rec of W.values()){const q=t1Pos(rec,sim.time);mc.fillRect(q.x*view.sx-1,q.y*view.sy-1,2,2);}
 },
 /* In the GPU view (gl-world.js, through draw-layers.js), from the kit V's tier C draws the infected with (CinderGL.zkit):
    the walkers where their walks have them at the moment drawn, facing along the leg they are on, stepping; and the
    window's people who are rows (a household at home, the ring's far ones, the asleep upstairs, a place's staff and
    customers) in their rooms as their rows have them at that hour (homeDoing: asleep lying, sat in the living room,
    stood at the sink, upstairs at the storey's height), each at a spot of the room from a hash of him. Simple figures:
    a trunk, two legs, two arms, a head and a shadow; one stroke when a man is under 1.1 device pixels a metre. Reads
    only: no handle, no dice, nothing written to the battle or the town (the rooms and the rows' places are the drawing's
    own cache, made again each battle second). */
 world(gl     ,sim     ){
  const K=globalThis.CinderGL&&globalThis.CinderGL.zkit,town=sim&&sim.town;
  if(!K||!T1.on||!town||!town.windowLive||!town.reg||!town.reg.persons||Array.isArray(town.reg.persons)||!town.plan.window)return;
  const D=DRAW.packed||(DRAW.packed={civ:DRAW.civ.map(K.col),legs:DRAW.legs.map(K.col),skin:DRAW.skin.map(K.col)});
  const ppm=K.view.k*(K.dpr||1),tD=K.dT?K.dT():sim.time;
  const tone=(pid     )=>{const h=Math.imul((pid|0)+7,2654435761)>>>0;TONE[0]=D.civ[h%D.civ.length];TONE[1]=D.legs[(h>>>8)%D.legs.length];TONE[2]=D.skin[(h>>>16)%D.skin.length];return TONE;};
  const W=sim._tier1;
  if(W&&W.size)for(const rec of W.values()){
   const q=t1Pos(rec,tD);if(!K.inView(q.x,q.y,2))continue;
   const X=rec.pts,n=X.length/2;let fx=1,fy=0;
   if(n>1){const a=Math.min(q.i,n-2),dx=X[2*a+2]-X[2*a],dy=X[2*a+3]-X[2*a+1],l=Math.hypot(dx,dy);if(l>1e-6){fx=dx/l;fy=dy/l;}}
   const c=tone(rec.pid);
   drawFigure(K,q.x,q.y,K.hAt(q.x,q.y),fx,fy,'walk',q.s/.62*Math.PI,q.s<rec.L-1e-6,c[0],c[1],c[2],ppm);
  }
  for(const r of drawRows(sim,town)){
   if(!K.inView(r.x,r.y,2))continue;const c=tone(r.pid);
   drawFigure(K,r.x,r.y,K.hAt(r.x,r.y)+r.z,r.fx,r.fy,r.pose,0,false,c[0],c[1],c[2],ppm);
  }
 }
};
const DRAW     ={civ:['#5b6e8c','#8c5b4f','#4f7a5b','#7a6a4f','#6b5b7a','#9a8a6a','#3f4a5a','#a05a3c','#b8b0a0','#2f4f6f'],
 legs:['#2f3540','#4a4038','#3a4a5a','#5a5048','#23262b'],skin:['#e8c4a6','#d0a080','#a8745a','#7a5440','#f2d0b4'],packed:null,storeyH:3};
const TONE     =[0,0,0],drawCache=new WeakMap();
const drawHash=(pid     ,k     )=>{let h=Math.imul(((pid|0)+1)^Math.imul(k,0x632be5ab),2654435761)>>>0;h^=h>>>15;h=Math.imul(h,0x2c1b3c6d)>>>0;return(h>>>8)/16777216;};
/* The window's rows where the drawing puts them, made again once a battle second. */
function drawRows(sim     ,town     ){
 const sec=Math.floor(sim.time);let C=drawCache.get(sim);
 if(C&&C.town===town&&C.sec===sec)return C.list;
 if(!C||C.town!==town){C={town,rooms:new Map(),list:[],sec};drawCache.set(sim,C);}
 C.sec=sec;const list=C.list;list.length=0;
 const P=town.reg.persons,bind=town.plan.window.bind;if(!bind)return list;
 const t=town.clock.at0+sim.time;
 const spot=(r     ,pid     ,z     ,pose     )=>{
  const w=r.x1-r.x0,h=r.y1-r.y0,m=Math.min(.6,w/3,h/3),x=r.x0+m+(w-2*m)*drawHash(pid,1),y=r.y0+m+(h-2*m)*drawHash(pid,2);
  const dx=(r.x0+r.x1)/2-x,dy=(r.y0+r.y1)/2-y,l=Math.hypot(dx,dy);
  list.push({x,y,z,fx:l>.2?dx/l:1,fy:l>.2?dy/l:0,pose,pid});
 };
 for(const k in bind.dwellings){
  const d=+k,occ=S.townOcc(town,S.townPlace(PK.dwelling,d));if(!occ.length)continue;
  let H;const cook={};
  for(const j of occ){
   if(P.tier[j]!==2||P.state[j]>ST.exposed)continue;
   if(H===undefined){H=C.rooms.get(d);if(H===undefined){H=roomsOf(sim,town,d);C.rooms.set(d,H);}}
   if(!H)break;
   const a=homeDoing(town,j,d,t,cook),pose=a.pose==='work'?'stand':a.room==='window'?'stand':a.pose;
   if((H.flat||a.room==='bed'&&!H.beds.length)&&H.up.length){
    const U=a.room==='bed'&&H.upBeds.length?H.upBeds[j%H.upBeds.length]:H.up.find((r     )=>RL.living.test(r.label||''))||H.up[0];
    spot(U,j,U.storey*DRAW.storeyH,pose);continue;
   }
   spot(a.room==='kitchen'?H.kitchen:a.room==='bed'&&H.beds.length?H.beds[j%H.beds.length]:H.living,j,0,pose);
  }
 }
 if(bind.sites)for(const k in bind.sites){
  const B=sim.buildings[bind.sites[k]];if(!B)continue;
  let SR=null;
  for(const j of S.townOcc(town,S.townPlace(PK.site,+k))){
   if(P.tier[j]!==2||P.state[j]>ST.exposed)continue;
   if(!SR){SR=siteRooms(B);if(!SR.length)break;}
   spot(SR[Math.floor(drawHash(j,3)*Math.min(2,SR.length))],j,0,P.asleep[j]?'lie':'stand');
  }
 }
 return list;
}
/* (Dressed) A TOWNSMAN'S LIMBS, m across, as the map's figure draws a man in his own clothes (kit.ts S.limbsOf: the
   standard man in 'civil', jeans and a jacket over his flesh): a leg or an arm drawn here as one part at the mean of the
   widths at the ends of its two (the thigh and the shin; the upper arm and the forearm), and the thigh and the shin of a
   man sat each tapered from one joint to the next (gl-world.js taperF through GL.api, for CinderGL.zkit's seg is GL.api's
   own; even at their means if it is not there). They had been copied from the figure's old even widths: the leg 0.13 (its
   thigh's), the shin 0.11, the arm 0.085 (its forearm's), and are those still with S.dressedModel off or before kit.ts is
   there. Found once for each setting of the switch (and whether there is a taper to draw with: a test's stand-in kit has
   none); RS, the flags they are drawn with. */
/* (Dressed) ...and kept against the flags they were found for (rs) as well, for tF and sF are those flags with the taper in
   them: a kit with the cloth bit and one without (a test's stand-in) each have their own */
const LIMB     ={key:-1,rs:-1,leg:.13,arm:.085,t0:.13,s0:.11,tF:0,sF:0};
function limbsNow(RS     ){
 const DM=S.dressedModel,G=globalThis.CinderGL,tf=G&&G.api&&G.api.taperF,key=(DM&&DM.on?2:0)|(tf?1:0);
 if(LIMB.key===key&&LIMB.rs===RS)return LIMB;
 const std=S.bodySizeModel&&S.bodySizeModel.standard;
 let t0=.13,t1=.13,s0=.11,s1=.11,leg=.13,arm=.085;
 if(key&2&&S.limbsOf&&std){
  const L=S.limbsOf(std,'civil',{thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0});
  t0=L.thigh[0];t1=L.thigh[1];s0=L.shin[0];s1=L.shin[1];
  leg=(t0+t1+s0+s1)/4;arm=(L.upper[0]+L.upper[1]+L.fore[0]+L.fore[1])/4;
  if(!tf){t0=t1=(t0+t1)/2;s0=s1=(s0+s1)/2;}
 }
 LIMB.key=key;LIMB.rs=RS;LIMB.leg=leg;LIMB.arm=arm;LIMB.t0=t0;LIMB.s0=s0;LIMB.tF=tf?tf(RS,t0,t1):RS;LIMB.sF=tf?tf(RS,s0,s1):RS;
 return LIMB;
}
/* A townsman as a few parts (V's tier C's way): stood or walking, sat, or lying on a bed. (CinderDMath for the swing: this
   file is the simulation's, though this part only draws.) */
/* (Dressed) His trunk and limbs (RS) and his head (HD) flagged as the map's figure flags a man's (gl-world.js drawSkeleton:
   his cloth and skin, 8; his ball, 1), so that in the battle's own light the map's sun lights a townsman drawn as a row from
   the side it lights the soldier beside him, not from the screen's right (gl-core.js bodyShade); CinderGL.zkit carries the
   bits, and a kit without them (a test's stand-in) gives nought, as before. The one stroke far off is not shaded at all. */
function drawFigure(K     ,x     ,y     ,g     ,fx     ,fy     ,pose     ,ph     ,mv     ,cl     ,lg     ,sk     ,ppm     ){
 const Lx=-fy,Ly=fx,RS=K.SEG_ROUND|K.SEG_SHADED|(K.SEG_CLOTH|0),HD=K.DISC_SHADED|(K.DISC_CLOTH|0);
 if(ppm<1.1){
  if(pose==='lie')K.seg(x,y,g+.55,x+fx*1.6,y+fy*1.6,g+.55,.4,1,cl,0);else K.seg(x,y,g+.05,x,y,g+(pose==='sit'?1.2:1.7),.4,1,cl,0);
  return;
 }
 const LM=limbsNow(RS);
 if(pose==='lie'){
  const z=g+.55;
  K.seg(x-fx*.05,y-fy*.05,z,x+fx*.55,y+fy*.55,z,.36,2,cl,RS);
  for(let s=-1;s<=1;s+=2)K.seg(x+Lx*s*.1,y+Ly*s*.1,z,x-fx*.85+Lx*s*.12,y-fy*.85+Ly*s*.12,z,LM.leg,1,lg,RS);
  K.disc(x+fx*.75,y+fy*.75,z+.08,.11,2,sk,.95,HD);
  return;
 }
 if(pose==='sit'){
  const hip=g+.48,sh=g+1.02;
  K.seg(x,y,hip,x-fx*.04,y-fy*.04,sh,.32,2,cl,RS);
  for(let s=-1;s<=1;s+=2){
   const kx=x+fx*.42+Lx*s*.11,ky=y+fy*.42+Ly*s*.11;
   K.seg(x+Lx*s*.1,y+Ly*s*.1,hip,kx,ky,hip+.02,LM.t0,1,lg,LM.tF);K.seg(kx,ky,hip,kx+fx*.05,ky+fy*.05,g+.05,LM.s0,1,lg,LM.sF);
   K.seg(x+Lx*s*.19,y+Ly*s*.19,sh-.04,x+fx*.3+Lx*s*.14,y+fy*.3+Ly*s*.14,hip+.12,LM.arm,1,cl,RS);
  }
  K.disc(x-fx*.02,y-fy*.02,sh+.2,.11,2,sk,.95,HD);
  K.decalCS(x+fx*.15,y+fy*.15,.38,.3,fx,fy,K.SHADOW,1,0,1,0,0,g);
  return;
 }
 const sw=mv?CinderDMath.sin(ph):0,cw=mv?CinderDMath.cos(ph):0,hip=g+.92,sh=g+1.42;
 K.seg(x,y,hip,x,y,sh,.32,2,cl,RS);
 for(let s=-1;s<=1;s+=2){
  const f=sw*s*.3,a=-sw*s*.22;
  K.seg(x+Lx*s*.1,y+Ly*s*.1,hip-.04,x+fx*f+Lx*s*.12,y+fy*f+Ly*s*.12,g+.05+Math.max(0,cw*s)*.08,LM.leg,1,lg,RS);
  K.seg(x+Lx*s*.2,y+Ly*s*.2,sh-.04,x+fx*a+Lx*s*.22,y+fy*a+Ly*s*.22,hip+.02,LM.arm,1,cl,RS);
 }
 K.disc(x,y,sh+.2,.11,2,sk,.95,HD);
 K.decalCS(x,y,.34,.3,fx,fy,K.SHADOW,1,0,1,0,0,g);
}
/* May he be a walker: well, calm, his own man (not following a soldier, sent to a staging point, held, hurt, in a vehicle). */
function t1Able(sim     ,town     ,pid     ,u     ){
 const c=u.civ;
 return town.reg.persons.state[pid]===ST.well&&!!c&&!c.met&&c.leader==null&&!c.waitAt&&!c.asleep&&!u.incapacitated&&!u.lifted&&!u.vehicle&&!u.exposure&&!u.zombie&&
  !(u.melee&&(u.melee.grappledBy!=null||u.melee.grappling!=null))&&!(u.wounds&&u.wounds.length);
}

/* HOLD HERE on the map: holdout.js (A's) raises the barricade in the building's own doorways when it is loaded. */
S.townHoldOnMap=function(ctx     ){
 const sim=ctx.sim,town=ctx.town;if(!sim||!sim.holdoutStart)return false;
 const key=S.townHomeKey(town,ctx.pid),G=S.townGroupOf?S.townGroupOf(town,ctx.pid):null;
 const seat=key>=0?seatOf(sim,town,S.townPlaceId(key)):null;if(!seat||!G)return false;
 sim.holdoutStart(G,seat.building.id);return true;
};

/* ---- the contract's names (LIVING-PLAN Appendix B) ---------------------------------------------------------- */
/* Null for anybody who is not one of the register's people (an officer of a police unit, a soldier, a stand-in's person): the
   lessons engine (beliefs.js) then keeps his lessons on himself. */
/* Where a man of the town on the map is, as a place of the town: demotion's own rule (his own dwelling if he is in its
   building, else the building's first dwelling of the window, else the street cell he stands in). O's request k-2: one
   answer for where he stands, for the valuation (choose.js, with S.needsModel) and for groups (group-mind.js). */
S.townPlaceOnMap=function(sim     ,town     ,u     ){
 const P=town.reg.persons,b=sim.buildingWith?sim.buildingWith(u):null;
 if(b){const bind=town.plan.window&&town.plan.window.bind&&town.plan.window.bind.buildings[b.id]||[];const own=u.pid!=null?bind.find((d     )=>town.plan.dwellings[d].household===P.hh[u.pid]):undefined;const id=own!=null?own:bind.length?bind[0]:-1;if(id>=0)return S.townPlace(PK.dwelling,id);}
 const q=toTown(town,u.x,u.y);return S.townPlace(PK.cell,S.townCellAt(town.plan,q.x,q.y));
};
P_.personOf=function(u     ){const R=this.town&&this.town.reg;return u&&u.pid!=null&&R&&R.persons&&!Array.isArray(R.persons)&&u.pid>=0&&u.pid<R.count?u.pid:null;};
P_.unitOf=function(pid     ){const town=this.town;if(!town)return null;const P=town.reg.persons;if(P.tier[pid]!==0)return null;const u=this.unitById(P.unit[pid]);return u||null;};
P_.groupOf=function(pid     ){return this.town&&S.townGroupOf?S.townGroupOf(this.town,pid):null;};
if(S.tiers)S.tiers.register('person',{
 promote(id     ,why     ){return this&&this.promote?!!this.promote(id,why||'possessed'):false;},
 demote(id     ){return this&&this.demote?this.demote(id):false;},
 placeOf(id     ){const town=this&&this.town;return town?S.townPlaceOf(town,id):-1;}
});
})();
