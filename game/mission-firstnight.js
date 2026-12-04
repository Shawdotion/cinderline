/* GENERATED from src/mission-firstnight.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (First Night), area C — FIRST NIGHT: the police against the first night of it (LIVING-PLAN §2.9, §8.1,
   §8.3 C; precinct.md §3).

   A plug-in (outbreak.js's seam, LIVING-PLAN Appendix B: OB.missions[key].plugin = {setup, step, resolve, task}), with
   O.side = 'police', which turns the military insertion off. Until the seam is merged this file calls its plug-in from
   wrappers of its own, which stand aside once outbreak.js calls it (each part marks that it ran).

   THE WORLD AT THE START (STARTING CONDITION, labelled as such): a town of 8,000, 25,000 or 60,000 at 22:10 on a summer
   night; the window (240, 360 or 480 m) on the district of the first answered 911 call that the police attend. With the
   town's register (area D: town-plan.js, town-register.js, the pre-roll) that call is whatever the town's evening made
   it, and the window is placed on its caller's district. The evening's index cases are four or five (Living 1b,
   town-contact.js S.townArrivalsModel): two or three off the 20:00 bus, a driver in off the highway, a patient brought into
   the hospital (the care home, in a small town), each on his own clock, and the later ones still to come when the shift
   is called. Until then this file stands the town in: the window's own
   houses hold households (2.5 a household, ACS; most at home), one of them with the first case in it, turned in his
   kitchen, and one of his family has just got through to 911: "My husband is having a fit — he bit me." The shift is
   on patrol across the town as police units (dispatch.js), and the call is on the board. Everything after is the
   town's, the infected's and the officers' own. How far the night has come when the window opens is the player's own
   STARTING CONDITION (6.3.2, HOW IT BEGINS below): quiet, as above; some of them coming in from one side; some of the
   district already turned where they are; or the town run on to a later hour or call.

   HOW IT ENDS (precinct.md §3.6; read from the state):
     RELIEVED        90 minutes with the district not fallen, or mutual aid holding the outer perimeter (four officers
                     of the county on it; EST). SWAT's relief comes with Stage 4.
     EVACUATED       at least 70 % of the district's living out to staging or across the edge, with police holding.
     DISTRICT LOST   no officer fit in the district after the first came, or the withdrawal ordered and completed.
   Graded by officers lost, officers exposed (they will turn), people saved (and by whom), bitten and dead, and
   infected put down.

   The switch is S.firstNightModel.on: off, the mission is not offered and nothing here runs. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const OB=S.outbreakModel;if(!OB)return;

const FN={
 on:true,
 start:22*3600+10*60,                       // 22:10
 relieve:5400,                              // s: RELIEVED at 90 minutes (EST)
 mutualHolds:4,                             // county officers on the perimeter for RELIEVED (EST)
 evacuated:.7,
 /* Households (ACS 2020-24 shape, EST): people in one, and the share at home at 22:10 (the stand-in's; the
    register's day makes it an output). */
 household:[[1,.28],[2,.34],[3,.15],[4,.13],[5,.10]],
 home:.87,phones:.97,
 /* The others who turned before the first call (precinct.md §3.1: 3-6 index cases at one or two places; the first at
    home is one): off the evening bus, at one place in the district. STARTING CONDITION, FICTION; the pre-roll replaces
    it with whoever the town's evening turned. */
 others:[2,5],
 /* The register's night (area D's pre-roll, S.firstNightPreroll) when it is loaded; false stands the town in even then
    (the police tests use it to meet the infected within minutes). */
 preroll:true,
 /* People on the map who see an attack call 911 after their own latency (the stand-in's CALL, until choose.js). */
 call:{latency:[12,55],fear:.42,seeR:30},
 stats:{}
};
S.firstNightModel=FN;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('firstNightModel'))L.push('firstNightModel');}
const on=()=>FN.on&&S.policeModel&&S.policeModel.on;
const live=(u     )=>u&&u.alive&&!u.editorRemoved&&!u.lifted;
const SIZES     ={small:{map:240,ground:'TOWN'},standard:{map:360,ground:'TOWN'},large:{map:480,ground:'TOWN'}};

/* The battle's settings for a FIRST NIGHT: the hub and the tests launch it with these. Stage 2 (G1b): extra.grown asks for
   the grown town (town-grow.js), its window raised from the plan on the first attended call (town-raise.js), 1 km
   square or 480 m with extra.window 'compact' (D-S2-15); the hub asks for it, and without it the night is Stage 1's. */
S.firstNightSettings=function(size     ,shift     ,extra     ){
 size=SIZES[size]?size:'standard';
 const shiftP=S.livingParam('onDutyShift')[size];
 const men=clamp(Math.round(shift||shiftP.v),shiftP.min,shiftP.max);
 const ground=S.districtModel&&S.districtModel.styles&&S.districtModel.styles.TOWN?'TOWN':'WALLED DISTRICT';
 const {grown,window:win,begins,...rest}=extra||{};
 const g=!!(grown&&S.townGrowModel&&S.townGrowModel.on);
 const map=g?S.livingParam('grownWindow')[win==='compact'?'compact':'standard']:SIZES[size].map;
 /* (6.3.2) How the night has begun (below): in the settings only when it is not QUIET, so a QUIET night's are 6.3.1's. */
 const B=begins?S.firstNightBegins({outbreak:{mission:'firstnight',begins}}):null;
 return{mode:'skirmish',scenario:'outbreak',outbreak:{mission:'firstnight',men,town:size,...(B?{begins:B}:{})},
  squads:3,mapSize:map,timeOfDay:'night',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,
  obstacles:'none',biome:'summer',country:'off',districtStyle:g?'GROWN':ground,compactLayout:'',landingPrep:{},power:2,grid:'intact',
  aiProfile:'tactical',environment:'urban',factions:['police','baseline'],...(g?{town:{grown:true,size}}:{}),...rest};
};

/* ---- HOW IT BEGINS (6.3.2) ---------------------------------------------------------------------------------------------
   In 6.3.1 the citizens fired no shot in the first five minutes, and for a good reason: nobody in town had turned yet.
   So the night can now begin with some of the infected coming in from one side of the map, spread about the entry
   area, or with them scattered at random among the population from the start. How far the
   night has come when the window opens is the player's STARTING CONDITION (labelled as such: a starting condition is the
   player's choice, not tuning), decided once at the start and never touched again; everything after it is the town's, the
   infected's and the officers' own.
   QUIET               the evening's arrivals and the first call: 6.3.1's night, to the bit.
   FROM THE EDGE       `count` of them come in along one side (north, east, south or west, or the far side from the call),
                       spread along it and over the ground beyond it that they walk in from, so they come in over the first
                       minute or two at their own pace (a runner first, a crawler last); each where it could come in, on a
                       road or between the buildings, never in a wall or a house (the nearest gap along the edge, none on
                       top of a man). Infected of the store like any that come in, turned this evening somewhere beyond
                       the town (FICTION), roused and making for the nearest lit house ahead of it (the town's light; the
                       call's place where none is lit). The town hears them as it hears any.
   ALREADY AMONG THEM  `share` of the window's people turned where they are as the window opens (at home, visiting, at a
                       place of the window, in its streets), chosen by a hash of each person (never his dice), never the
                       caller the police are coming to; and each of them had got his teeth into one of those with him about
                       half the time (EST), who turns on the turn clock (town-contact.js expose). Those with them saw it
                       (town-contact.js witnessTurn) and call, flee, bar the door or fight by their own decisions.
   LATER IN THE NIGHT  the pre-roll runs on to 23:00, 01:00 or 03:00, or to the night's 3rd, 5th or 10th attended call
                       (town-lod.js runOn), and the window opens on the last call the police attend by then. Nothing is
                       spawned: the town at that hour is what its evening made it.
   settings.outbreak.begins = {how, side, count | share | at, calls}; absent, QUIET. S.firstNightBeginsModel.on is the switch
   (S.livingSwitches): off, every night begins QUIET. */
const BEGINS     ={
 on:true,
 hows:['quiet','edge','among','later'],
 sides:['north','east','south','west','far'],
 /* FROM THE EDGE: how many; metres beyond the edge they walk in from (EST: spread so the walkers are in within about a
    minute and a half); street metres a straight one (horde-county.js's); in from the edge; how far along it to look for a
    gap, in steps of; clear of a man; the share that come in along a road where one leaves that side, and how near it must
    be; how long ago they turned (FICTION: this evening, beyond the town); a second's retries before one is given up. */
 edge:{count:[2,500],def:60,depth:[0,100],detour:1.3,inset:3,slide:80,step:2,clear:6,road:.35,mouth:120,age:[1200,7200],err:.1,retry:60},
 /* ALREADY AMONG THEM: the share turned (the card starts at 5 %: on the grown 1 km window 8 % is 185 turned among 2,309
    people and about 63 ms a step at first, against QUIET's 21, MEASURED, UPDATE-FN-BEGINS.md), and the chance each had
    bitten one of those with him (EST). */
 among:{share:[.02,.25],def:.05,bitten:.5},
 /* LATER IN THE NIGHT: the hours (town seconds, 01:00 the next day's), the calls, and no later than 04:00 either way. */
 later:{at:{'23:00':23*3600,'01:00':25*3600,'03:00':27*3600},calls:[3,5,10],cap:28*3600},
 stats:{edge:0,entered:0,blocked:0,among:0,turned:0,bitten:0,later:0}
};
S.firstNightBeginsModel=BEGINS;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('firstNightBeginsModel'))L.push('firstNightBeginsModel');}
/* The night's beginning from its settings, made whole; null for QUIET (or the switch off). */
S.firstNightBegins=function(set     ){
 const b=set&&set.outbreak&&set.outbreak.mission==='firstnight'?set.outbreak.begins:null;
 if(!BEGINS.on||!b||!BEGINS.hows.includes(b.how)||b.how==='quiet')return null;
 const E=BEGINS.edge,A=BEGINS.among,L     =BEGINS.later;
 if(b.how==='edge')return{how:'edge',side:BEGINS.sides.includes(b.side)?b.side:'far',count:clamp(Math.round(+b.count||E.def),E.count[0],E.count[1])};
 if(b.how==='among')return{how:'among',share:clamp(+b.share||A.def,A.share[0],A.share[1])};
 const calls=L.calls.includes(+b.calls)?+b.calls:null;
 return calls?{how:'later',calls}:{how:'later',at:L.at[b.at]!=null?b.at:'01:00'};
};
/* What the pre-roll is asked to run on to (town-lod.js runOn, town-worker.js): null unless LATER IN THE NIGHT. */
S.firstNightLater=function(set     ){
 const b=S.firstNightBegins(set);if(!b||b.how!=='later')return null;
 const L     =BEGINS.later;
 return b.calls?{calls:b.calls,cap:L.cap}:{at:L.at[b.at],cap:L.cap};
};
/* The night's beginning in words, for the hub and the log. */
const ONES=['nought','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function inWords(n     )     {
 n=Math.round(n);if(n<0||n>999)return String(n);
 if(n<20)return ONES[n];
 if(n<100)return TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');
 return ONES[Math.floor(n/100)]+' hundred'+(n%100?' and '+inWords(n%100):'');
}
S.firstNightInWords=inWords;
const ORD     ={1:'first',2:'second',3:'third',5:'fifth',8:'eighth',9:'ninth',12:'twelfth'};
const ordinal=(n     )=>ORD[n]||(n<20?inWords(n)+'th':n+'th');
const hhmm=(t     )=>String(Math.floor(t/3600)%24).padStart(2,'0')+':'+String(Math.floor(t/60)%60).padStart(2,'0');
S.firstNightBeginsLine=function(b     ){
 b=b&&b.how?b:null;
 if(!b||b.how==='quiet')return'Quiet: the evening\'s arrivals, and the first call.';
 if(b.how==='edge')return'From the edge: '+b.count+' of them coming in from '+(b.side==='far'?'the far side from the call':'the '+b.side)+'.';
 if(b.how==='among')return'Already among them: '+Math.round(b.share*100)+' % of the district\'s people turned where they are, some of those with them bitten.';
 return'Later in the night: '+(b.calls?'the town run on to its '+b.calls+(b.calls===3?'rd':'th')+' call the police attend.':'the town run on to '+b.at+'.');
};

/* ---- the mission, with its plug-in ------------------------------------------------------------------------------------ */
const plugin={
 setup(sim     ,O     ){if(!on()||O._fn&&O._fn.setup)return;sim.firstNightSetup(O);},
 step(sim     ,O     ,dt     ){if(!on()||!O._fn)return;O._fn.stepAt=sim.time;sim.firstNightStep(O,dt);},
 resolve(sim     ,O     ){if(!on()||!O._fn)return;O._fn.resolveAt=sim.time;sim.firstNightResolve(O);},
 /* What the police are told is police-ai.js's (each officer his own job): nothing here, so the hooks go on. */
 task(sim     ,O     ,team     ){return undefined;}
};
OB.missions.firstnight={title:'First Night',men:[2,17,6],tod:'night',map:360,density:0,limit:FN.relieve+1200,ground:'TOWN',
 police:true,hub:false,side:'police',
 line:'The on-duty shift of a town\'s police, from a real first 911 call: lights, sirens, and nobody yet knows what this is.',
 plugin};

/* Until outbreak.js calls the plug-in itself (area B's seam), these call it. Each part marks that it ran; the seam,
   when it is there, runs first and these stand aside. */
const baseSetup=P.setup;
P.setup=function(){
 baseSetup.call(this);
 const O=this.outbreak;
 if(O&&O.mission==='firstnight'&&on()&&!(O._fn&&O._fn.setup))plugin.setup(this,O);
};
const baseStep=P.step;
P.step=function(dt     ){
 const O=this.outbreak,t0=this.time;
 baseStep.call(this,dt);
 if(O&&O._fn&&!this.result&&(O._fn.stepAt==null||O._fn.stepAt<t0))plugin.step(this,O,dt);
};
const baseResolve=P.resolveObjectives;
P.resolveObjectives=function(dt     ){
 const O=this.outbreak;
 if(O&&O._fn&&on()&&!this.result&&O._fn.resolveAt!==this.time)plugin.resolve(this,O);
 if(O&&O._fn&&this.result)return;
 return baseResolve.call(this,dt);
};

/* ---- setting it up --------------------------------------------------------------------------------------------------- */
P.firstNightSetup=function(O     ){
 const set=S.settings||{},spec=set.outbreak||{};
 const size=SIZES[spec.town]?spec.town:'standard';
 O.side='police';O.stealth=false;O.phase='GO';
 O._fn={setup:true,size,start:this.time,stepAt:null,resolveAt:null,ended:null,people:0,saved:0,headByMinute:{},lastMinute:-1,
  firstOfficerAt:null,firstReportAt:null,callers:{},standIn:false};
 /* Nobody of the army here: the military insertion is the seam's to leave out; without it, they are taken off. */
 for(const u of this.units)if(u.team===0&&!u.civilian&&!u.zombie&&!u.police){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}
 this.squads=this.squads.filter((q     )=>q.team!==0||q.police||q.key==='CIVILIANS');
 /* The town: the register's (area D) when it is loaded and has made one for this night; the stand-in otherwise. */
 let town=this.town&&this.town.reg&&this.town.reg.count?this.town:null;
 /* Stage 2: the grown town whose window this map was raised from (town-raise.js ran its pre-roll before the ground). */
 const TW=this._townWindow;
 if(!town&&TW&&TW.key==='firstnight'&&TW.town)town=TW.town;
 /* The register's night (area D): S.firstNightPreroll({seed, size, map}) runs the town from its seed until the first
    answered 911 call that the police attend, places plan.window on that caller's district, and returns the town. */
 if(!town&&FN.preroll!==false&&typeof S.firstNightPreroll==='function'){
  const seed=(this.operationSeed||this.seed||1)>>>0;
  /* Living 1b: the night opens on the evening's arrivals, not one traveller (town-contact.js S.townArrivalsModel: the
     bus, the highway, the ward), each a person of the register on his own clock. */
  town=S.firstNightPreroll({seed,size,start:FN.start,map:{w:this.map.w,h:this.map.h},seedOpts:{arrivals:true}})||null;
 }
 if(!town){
  const seed=(this.operationSeed||this.seed||1)>>>0;
  town=S.newTown({seed,size,start:FN.start,mode:'firstnight'});
  const pop=town.population,R=Math.sqrt(pop/2000/Math.PI)*1000,cells=Math.ceil(2*R/100);
  S.townPlanCells(town.plan,cells,cells);
  /* The window: the caller's district, somewhere in the town (the stand-in's dice). */
  const a=S.livingDice(seed,1,1)*Math.PI*2,r=R*.55*Math.sqrt(S.livingDice(seed,1,2));
  const cx=cells*50+CinderDMath.cos(a)*r,cy=cells*50+CinderDMath.sin(a)*r;
  town.plan.window={x:cx-this.map.w/2,y:cy-this.map.h/2,w:this.map.w,h:this.map.h};
  town.standIn=true;O._fn.standIn=true;
 }
 this.townAttach(town);
 S.phonesBuild&&S.phonesBuild(town);
 const shift=clamp(Math.round(spec.men||S.livingParam('onDutyShift')[size].v),1,30);
 /* The shift on duty (a pre-roll that has already sent some of them keeps its own). */
 if(!town.police)S.policeShift(town,shift);
 this.dispatchState();
 this.operationLimit=FN.relieve+1200;
 if(town.standIn)this.firstNightStandIn(O);
 else{
  /* The window's people are the register's, seated in its buildings (area D's binding, when it is there). */
  if(typeof this.townBind==='function')this.townBind(town);
  /* A grown town's shops and works keep their hours from here, as events of the town (town-live.js). */
  if(town.plan&&town.plan.grown&&S.townWorkplaceEvents){S.townWorkplaceEvents(town);this.townWorkplacesNow();}
  /* The first call the police attend is on the board as it was answered; the night's calls after it come in by the
     exchange as people make them. */
  const N=town.works&&town.works.phones;
  /* The pre-roll stopped at the register's first attended call (town.firstAttended, choose.js); phones.js carried
     it as 'd' and its id. */
  /* (6.3.2) LATER IN THE NIGHT: the call the window was placed on (town-lod.js runOn); otherwise the same first call. */
  const fa=town.preroll&&town.preroll.call||town.firstAttended;
  const first=N?(fa&&N.calls['d'+fa.id])||N.answered.map((id     )=>N.calls[id]).find((c     )=>c&&(c.content.priority??S.phonesPriority(c.content))<=1):null;
  if(first){this.boardCall({id:first.id,pid:first.pid,answeredAt:first.answeredAt,content:first.content});O._fn.firstWords=first.content.words||null;O._fn.firstCaller=first.pid;}
 }
 this.rebuildSpatial?.();
 this.resetCommandNet?.();
 const tt=town.clock.t,hh=Math.floor(tt/3600)%24,mm=Math.floor(tt/60)%60;
 O._fn.clockAt=tt;
 this.log('OUTBREAK','First Night: '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+'. '+(town.standIn?'A 911 call has just come in.':O._fn.firstWords?'911: "'+O._fn.firstWords+'"':'')+' On duty: '+shift+' officers in '+town.police.units.length+' cars.');
 this.firstNightBeginsStart(O);
};
/* ---- how it began (HOW IT BEGINS, above) ------------------------------------------------------------------------------- */
/* Once, at the end of the set-up: FROM THE EDGE's comers planned, and the night's first lines in the log. QUIET: nothing at
   all (no line, no dice). */
P.firstNightBeginsStart=function(O     ){
 const F=O._fn,B=S.firstNightBegins(S.settings);
 if(!B)return;
 const town=this.town;
 F.begins={how:B.how};
 if(B.how==='edge'){
  this.firstNightEdgePlan(B,F);
  /* By when most of them (nine in ten) are in: the slowest, the crawlers, come after. */
  const G=F.edge,T=G.queue.map((e     )=>e.t-this.time),most=T.length?T[Math.min(T.length-1,Math.floor(T.length*.9))]:0;
  F.begins.side=G.side;F.begins.count=B.count;
  this.log('OUTBREAK','The night began with '+inWords(B.count)+' of them coming in from the '+G.side+(B.side==='far'?' (the far side from the call)':'')+', along its roads and between its houses, most of them over '+(most<=90?'the next minute and a half':'the next '+inWords(Math.ceil(most/60))+' minutes')+'.');
 }else if(B.how==='among'){
  const A=F.among;
  if(!A){F.begins.none=true;this.log('OUTBREAK','The night began with some of the district already turned, but this town has no register to choose them from.');return;}
  Object.assign(F.begins,{share:A.share,people:A.pool,turned:A.turned,bitten:A.bitten,by:A.by});
  const by=A.by,parts=[];
  if(by.home)parts.push(by.home+' at home');if(by.visiting)parts.push(by.visiting+' visiting');if(by.place)parts.push(by.place+' at a place of the district');if(by.street)parts.push(by.street+' in its streets');
  this.log('OUTBREAK','The night began with '+inWords(A.turned)+' of the district\'s '+A.pool+' people already turned where they were ('+parts.join(', ')+'), and '+inWords(A.bitten)+' of those with them bitten.');
 }else{
  const L=town&&town.laterRun,R=town&&town.reg,P=R&&R.persons&&!Array.isArray(R.persons)?R.persons:null,ST=S.townStates;
  let turned=0,dead=0,down=0;if(P)for(let i=0;i<R.count;i++){if(P.state[i]===ST.infected)turned++;else if(P.state[i]===ST.dead)dead++;else if(P.state[i]===ST.putDown)down++;}
  const fa=town&&town.firstAttended;
  Object.assign(F.begins,{at:L?Math.round(L.at):null,attended:L?L.attended:null,infected:turned,putDown:down,dead,asked:B.calls?{calls:B.calls}:{at:B.at}});
  this.log('OUTBREAK','The night began '+(L?'at '+hhmm(L.at):'late')+', the town run on from its first call'+(fa?' at '+hhmm(fa.t):'')+': '+(L?(L.attended===1?'one call':inWords(L.attended)+' calls')+' the police attend, ':'')+(turned?inWords(turned):'none')+' of its people turned and on their feet, '+(down?inWords(down):'none')+' put down, '+(dead?inWords(dead):'none')+' dead. The window is on the '+(B.calls&&L&&L.attended>=B.calls?ordinal(B.calls):'last')+' of those calls.');
 }
 BEGINS.stats[B.how]++;
};
/* Where the call the police are coming to is on the map (the window's call; the board's first; the middle). */
P.firstNightCallPoint=function(){
 const T=this.town,c=T&&T.preroll&&T.preroll.call,W=T&&T.plan&&T.plan.window;
 const q=c&&W?(S.townCallPoint&&S.townCallPoint(T,c))||S.townPlaceXY(T,c.place):null;
 if(q)return{x:clamp(q.x-W.x,0,this.map.w),y:clamp(q.y-W.y,0,this.map.h)};
 const D=this.dispatch,b=D&&D.board[0],m=b&&this.boardMapPoint?this.boardMapPoint(b):null;
 return m||{x:this.map.w/2,y:this.map.h/2};
};
/* FROM THE EDGE: each comer's place along the side, its kind, how long ago it turned and when it reaches the edge, on the
   town's own dice; the side made a compass point. */
P.firstNightEdgePlan=function(B     ,F     ){
 const E=BEGINS.edge,W=this.map.w,H=this.map.h,seed=((this.town&&this.town.seed||this.operationSeed||this.seed||1)^0xed6e)>>>0;
 let n=0;const d=()=>S.livingDice(seed,0x3d6e,++n);
 let side=B.side;
 if(side==='far'){const c=this.firstNightCallPoint(),dd     ={north:c.y,south:H-c.y,west:c.x,east:W-c.x};side=['north','east','south','west'].reduce((a,k)=>dd[k]>dd[a]?k:a,'north');}
 const along=side==='north'||side==='south',L=along?W:H;
 /* Where a road leaves the map on that side (horde-county.js's mouths): some come in along it. */
 const mouths=(this.countyMouths?this.countyMouths():[]).filter((m     )=>side==='north'?m.y<10:side==='south'?m.y>H-10:side==='west'?m.x<10:m.x>W-10).map((m     )=>along?m.x:m.y).sort((a     ,b     )=>a-b);
 const SP=S.hordeCountyModel&&S.hordeCountyModel.speed||{walker:[1.2,1.6]};
 const night=(S.settings&&S.settings.timeOfDay)==='night';
 const queue=[];
 for(let i=0;i<B.count;i++){
  /* Spread along the side (each its own stretch of it), or along a road where one leaves it. */
  let s=E.inset+((i+d())/B.count)*(L-2*E.inset);
  const road=d()<E.road;
  if(road&&mouths.length){let best=null,bd=E.mouth;for(const m of mouths){const e=Math.abs(m-s);if(e<bd){bd=e;best=m;}}if(best!=null)s=best+(d()-.5)*6;}
  /* Its kind from the outbreak's mix (outbreak.js rollInfected's rule: more runners at night); none dead long enough to
     bloat on the first night. */
  let kind='walker',x=d(),acc=0;
  for(const [k,w] of Object.entries     (OB.mix||{walker:1})){acc+=w*(k==='runner'&&night?1.5:1);if(x<=acc){kind=k;break;}}
  if(kind==='bloater')kind='walker';
  const age=E.age[0]+d()*(E.age[1]-E.age[0]);
  const sp=SP[kind]||SP.walker,v=sp[0]+d()*(sp[1]-sp[0]);
  const depth=E.depth[0]+d()*(E.depth[1]-E.depth[0]);
  queue.push({k:i,t:this.time+depth*E.detour/v,s:clamp(s,E.inset,L-E.inset),kind,age,tries:0});
 }
 queue.sort((a,b)=>a.t-b.t||a.k-b.k);
 F.edge={side,asked:B.side,count:B.count,queue,entered:0,blocked:0,seed,first:null,last:null,points:[],lightsAt:null,lights:null};
 BEGINS.stats.edge+=B.count;
};
/* Where one coming in at s along the side comes onto the map: in from the edge, on open ground and not in a building
   (a road or a gap between buildings: the nearest along the edge), and not on top of a man. Null if none is near. */
P.firstNightEdgePoint=function(side     ,s     ){
 const E=BEGINS.edge,W=this.map.w,H=this.map.h,i=E.inset,along=side==='north'||side==='south',L=along?W:H;
 const at=(a     )=>side==='north'?{x:a,y:i}:side==='south'?{x:a,y:H-i}:side==='west'?{x:i,y:a}:{x:W-i,y:a};
 const men=[];for(const v of this.units)if(v.alive&&!v.editorRemoved&&!v.zombie&&!v.lifted&&Math.abs(along?v.y-at(0).y:v.x-at(0).x)<E.clear+1)men.push(v);
 const c2=E.clear*E.clear;
 for(let k=0;k<=E.slide/E.step;k++)for(const sg of k?[1,-1]:[1]){
  const a=Math.round(s+sg*k*E.step);if(a<i||a>L-i)continue;
  const p=at(a);
  if(this.blocked(p.x,p.y,.4)||this.indoors&&this.indoors(p))continue;
  let ok=true;for(const v of men){const dx=v.x-p.x,dy=v.y-p.y;if(dx*dx+dy*dy<c2){ok=false;break;}}
  if(ok)return p;
 }
 return null;
};
/* The town's light: the window's buildings with a lit household in them (the register's), asked once a second. */
P.firstNightLights=function(G     ){
 const sec=Math.floor(this.time);if(G.lightsAt===sec)return G.lights;
 const T=this.town,bind=T&&T.plan&&T.plan.window&&T.plan.window.bind,out=[];
 if(bind&&T.reg&&T.reg.households){
  const seen=new Set();
  for(const d of Object.keys(bind.dwellings).map(Number).sort((a,b)=>a-b)){
   const dw=T.plan.dwellings[d],hh=dw&&dw.household>=0?T.reg.households[dw.household]:null;
   if(!hh||!hh.lit)continue;const b=bind.dwellings[d].b;if(seen.has(b))continue;seen.add(b);
   const B=this.buildings[b];if(B)out.push(B);
  }
 }
 G.lightsAt=sec;G.lights=out;return out;
};
/* Those whose time has come reach the edge and come in, making for the nearest lit house; one with no way in yet (a man
   stood in the gap) tries again a second later, for a minute. */
P.firstNightEdgeStep=function(F     ){
 const G=F.edge,E=BEGINS.edge,again=[];
 while(G.queue.length&&G.queue[0].t<=this.time){
  const e=G.queue.shift();
  const p=this.firstNightEdgePoint(G.side,e.s);
  if(!p){if(++e.tries<E.retry){e.t=this.time+1;again.push(e);}else{G.blocked++;BEGINS.stats.blocked++;}continue;}
  let n=0;const dice=()=>S.livingDice(G.seed,0x7e00+e.k,++n);
  /* The nearest lit house (its front door), as far off as it is with a tenth of that for error; else the call's place. */
  let tgt=null,bd=Infinity;
  for(const B of this.firstNightLights(G)){const dd=Math.hypot(B.x-p.x,B.y-p.y);if(dd<bd){bd=dd;tgt=B;}}
  let q;
  if(tgt){const dr=(tgt.doors||[]).find((x     )=>x.exterior);q=dr?{x:dr.x,y:dr.y}:{x:tgt.x,y:tgt.y};}
  else q=this.firstNightCallPoint();
  const err=Math.hypot(q.x-p.x,q.y-p.y)*E.err;
  const target={x:clamp(q.x+(dice()-.5)*2*err,2,this.map.w-2),y:clamp(q.y+(dice()-.5)*2*err,2,this.map.h-2)};
  const z=this.spawnInfected(p,e.kind,'HUNT',{E:1,target,cause:'edge',dice,turnedAt:this.time-e.age});
  z.zEntered=this.time;
  G.entered++;BEGINS.stats.entered++;
  if(G.first==null)G.first=this.time;G.last=this.time;
  if(G.points.length<1000)G.points.push({x:p.x,y:p.y,t:Math.round(this.time*10)/10,kind:e.kind});
 }
 if(again.length){G.queue.push(...again);G.queue.sort((a     ,b     )=>a.t-b.t||a.k-b.k);}
};
/* ALREADY AMONG THEM (town-lod.js calls this as the window opens, after the dwellings are seated and before anybody is
   put on the map): the share of the window's people turned where they are, and those they had bitten. */
P.firstNightBeginsAmong=function(town     ){
 const O=this.outbreak;if(!O||O.mission!=='firstnight'||!O._fn||O._fn.among)return;
 const B=S.firstNightBegins(S.settings);if(!B||B.how!=='among'||!on())return;
 const R=town&&town.reg;if(!R||!R.persons||Array.isArray(R.persons)||!S.townTurnRow||!S.townExpose)return;
 const P_=R.persons,ST=S.townStates,PK=S.townPlaceKinds,bind=town.plan.window.bind||{dwellings:{}};
 const t=town.clock.at0+this.time,seed=(town.seed^0xa3e0)>>>0;
 const caller=town.preroll&&town.preroll.call?town.preroll.call.from:-1;
 const pool=[];
 for(let j=0;j<R.count;j++){
  if(P_.tier[j]!==2||P_.state[j]!==ST.well||j===caller)continue;
  const key=S.townPlaceOf(town,j),k=S.townPlaceKind(key);let where=null;
  if(k===PK.dwelling){const dw=S.townPlaceId(key);if(bind.dwellings[dw])where=P_.home[j]===dw?'home':'visiting';}
  else if(k===PK.site){if(S.townKeyInWindow(town,key))where='place';}
  else if(k===PK.cell||k===PK.trip){if(S.townCellInWindow(town,S.townPlaceCell(town,key)))where='street';}
  if(where)pool.push({j,key,where,h:S.livingDice(seed,j,1)});
 }
 const want=pool.length?Math.max(1,Math.round(B.share*pool.length)):0;
 const chosen=pool.slice().sort((a,b)=>a.h-b.h||a.j-b.j).slice(0,want).sort((a,b)=>a.j-b.j);
 const turned=new Set(chosen.map(c=>c.j)),by     ={home:0,visiting:0,place:0,street:0};
 for(const c of chosen){S.townTurnRow(town,c.j,t,null,-1);by[c.where]++;}
 /* Those he had bitten as he turned: one of those with him (his household, the bar's, the street's), about half the time. */
 const parts=(S.townContactModel&&S.townContactModel.parts)||[['arm',1]];
 let bitten=0;
 for(const c of chosen){
  if(S.livingDice(seed,c.j,2)>=BEGINS.among.bitten)continue;
  const near=S.townOcc(town,c.key).filter((v     )=>v!==c.j&&!turned.has(v)&&v!==caller&&P_.tier[v]===2&&P_.state[v]===ST.well).sort((a     ,b     )=>a-b);
  if(!near.length)continue;
  const v=near[Math.floor(S.livingDice(seed,c.j,3)*near.length)];
  let x=S.livingDice(seed,c.j,4),part=0;for(let i=0;i<parts.length;i++){x-=parts[i][1];if(x<=0){part=i;break;}}
  S.townExpose(town,v,c.j,c.key,t,part,-1);
  if(P_.state[v]===ST.exposed)bitten++;
 }
 O._fn.among={share:B.share,pool:pool.length,turned:chosen.length,bitten,by,pids:chosen.map(c=>c.j)};
 BEGINS.stats.turned+=chosen.length;BEGINS.stats.bitten+=bitten;BEGINS.stats.among++;
};
/* The stand-in for the register and the pre-roll (until area D's are merged): the window's households, the first case
   in one of them, and the call his family got through. STARTING CONDITION. */
P.firstNightStandIn=function(O     ){
 const town=this.town,seed=town.seed,F=O._fn;
 let n=0;const dice=()=>S.livingDice(seed,77,++n);
 const homes=this.buildings.filter((b     )=>b.rooms&&b.rooms.length&&!b.ruined&&(b.kind==='house'||b.kind==='apartment'||b.kind==='houses'||b.kind==='courtyard'));
 const reg=town.reg.persons||(town.reg.persons=[]);
 town.reg.standIn=true;
 const pop=town.population;
 /* Person ids for the window's people from a block of the town's (so every caller is a person of the town). */
 let pid=Math.floor(dice()*Math.max(1,pop-4000));
 const households=[];
 for(const b of homes){
  const dwellings=b.kind==='house'?1:Math.max(1,Math.round(b.rooms.length/2.5));
  for(let k=0;k<dwellings;k++){
   let x=dice(),size=1;for(const [s,w] of FN.household){x-=w;if(x<=0){size=s;break;}}
   const hh     ={id:households.length,building:b.id,members:[]};households.push(hh);
   for(let i=0;i<size;i++){
    const room=b.rooms[(k*2+i)%b.rooms.length];
    const row={id:pid++,household:hh.id,building:b.id,phone:dice()<FN.phones,home:dice()<FN.home,unit:null};
    reg.push(row);
    if(!row.home)continue;
    const u=this.addCivilian({x:room.cx+(dice()-.5)*1.6,y:room.cy+(dice()-.5)*1.6},b,row.id);
    u.pid=row.id;row.unit=u.id;hh.members.push(u.id);F.people++;
   }
  }
 }
 town.reg.count=reg.length;
 /* The first case: the household nearest the middle of the window with two or more at home. */
 const mid={x:this.map.w/2,y:this.map.h/2};
 const first=households.filter(h=>h.members.length>=2).sort((a,c)=>{const A=this.buildings[a.building],C=this.buildings[c.building];return dist(A,mid)-dist(C,mid);})[0];
 if(!first)return;
 const victim=this.unitById(first.members[0]),caller=this.unitById(first.members[1]);
 /* He is the one who turned: the first of the household, as he was. */
 const z=this.spawnInfected({x:victim.x,y:victim.y},'walker','HUNT',{pid:victim.pid,target:{x:caller.x,y:caller.y}});
 z.pid=victim.pid;
 victim.alive=false;victim.dead=false;victim.editorRemoved=true;victim.civ&&(victim.civ.turned=true);
 const row=reg.find((r     )=>r.id===victim.pid);if(row){row.unit=z.id;row.turned=true;}
 z.zs.target={x:caller.x,y:caller.y};z.zs.lastSeen=this.time;z.zs.until=this.time+240;
 /* "...he bit me": the caller has a bite (area A's infection when it is there). */
 caller.bittenAt=this.time-20;
 if(this.exposeBite)this.exposeBite(caller,'arms',z);
 F.firstHouse=first.building;F.firstCaller=caller.pid;
 /* The others: at the second place, a street corner of the district away from the first house. */
 const k=FN.others[0]+Math.floor(dice()*(FN.others[1]-FN.others[0]+1));
 const fb=this.buildings[first.building];
 let spot=null;
 for(let i=0;i<24&&!spot;i++){
  const a=dice()*Math.PI*2,d=45+dice()*40,q=this.roadPointNear?this.roadPointNear({x:fb.x+CinderDMath.cos(a)*d,y:fb.y+CinderDMath.sin(a)*d}):null;
  if(q&&dist(q,fb)>35&&!this.blocked(q.x,q.y,.5))spot=q;
 }
 F.index=[z.id];
 if(spot)for(let i=0;i<k;i++){
  const p={x:clamp(spot.x+(dice()-.5)*6,3,this.map.w-3),y:clamp(spot.y+(dice()-.5)*6,3,this.map.h-3)};
  if(this.blocked(p.x,p.y,.35))continue;
  const opid=Math.floor(dice()*pop),o=this.spawnInfected(p,'walker','ALERT',{pid:opid});o.zs.until=this.time+180;o.zs.target={x:p.x+(dice()-.5)*30,y:p.y+(dice()-.5)*30};
  /* Somebody's: a person of the town, from beyond the window. */
  o.pid=opid;F.index.push(o.id);
 }
 const b=this.buildings[first.building];
 const words='My husband is having some kind of fit. He bit me. Please hurry.';
 F.firstWords=words;
 this.boardCall({id:'first',pid:caller.pid,answeredAt:town.clock.t,content:{words,kind:'medical with violence',violent:true,medical:true,priority:1,place:this.mapToTown(b)}});
 F.callers[caller.pid]=1;
};

/* ---- each step ------------------------------------------------------------------------------------------------------- */
P.firstNightStep=function(O     ,dt     ){
 const F=O._fn,m=Math.floor(this.time/60);
 if(m!==F.lastMinute){
  F.lastMinute=m;
  const offs=this.officers();
  if(offs.length){F.headByMinute[m]=offs.reduce((s     ,u     )=>s+this.lesson(u,'head'),0)/offs.length;}
  if(F.firstOfficerAt==null&&offs.length)F.firstOfficerAt=this.time;
 }
 /* (6.3.2) FROM THE EDGE: those whose time has come reach the edge. */
 if(F.edge&&F.edge.queue.length&&F.edge.queue[0].t<=this.time)this.firstNightEdgeStep(F);
 if(F.firstReportAt==null&&this.dispatch&&this.dispatch.log.some((l     )=>l.type==='LESSON'))F.firstReportAt=this.time;
 /* The stand-in's callers, once a second: people on the map who have seen an attack. */
 /* (The stand-in's people are not the register's: choose.js does not decide for them, so this does, whatever is loaded.) */
 if(F.standIn&&Math.floor(this.time)!==Math.floor(this.time-dt))this.firstNightCallers(O);
};
/* A person on the map who has seen one of them at somebody (or at him), and has a phone, calls 911 after his own
   latency: what he says is what he saw. The stand-in's CALL option; choose.js's replaces it. */
P.firstNightCallers=function(O     ){
 const F=O._fn,town=this.town,C=FN.call,reg=town.reg.persons;
 for(const id of O.civilians){
  const u=this.unitById(id);
  if(!live(u)||u.incapacitated||u.pid==null||F.callers[u.pid]||!u.civ)continue;
  const row=reg[u.pid-reg[0].id];if(!row||!row.phone)continue;
  if(u.civ.callAt!=null){
   if(this.time<u.civ.callAt)continue;
   F.callers[u.pid]=1;
   this.placeCall(u.pid,'911',u.civ.callWhat);
   continue;
  }
  if((u.civ.fear||0)<C.fear)continue;
  /* What he saw: the nearest of them in his sight, and whether it was at somebody, in his own house or outside. */
  let fig=null,fd=C.seeR;
  /* With the store (Z1b) the rows are thousands and the squares answer it (request g-z2); without one the old roll,
     since the horde's crowd squares are a step old and miss a man who turned since. */
  if(this.Z)this.forInfectedNear(u.x,u.y,C.seeR,(z     )=>{if(!z.zombie||!z.alive||Math.abs(z.x-u.x)>fd||Math.abs(z.y-u.y)>fd)return;const d=dist(u,z);if(d<fd&&this.sight(u,z)){fd=d;fig=z;}});
  else for(const z of this.infectedAll()){if(!z.zombie||!z.alive||Math.abs(z.x-u.x)>fd||Math.abs(z.y-u.y)>fd)continue;const d=dist(u,z);if(d<fd&&this.sight(u,z)){fd=d;fig=z;}}
  if(!fig)continue;
  const inHome=this.indoors&&this.indoors(fig)&&u.civ.home!=null&&this.buildings[u.civ.home]&&Math.abs(fig.x-this.buildings[u.civ.home].x)<this.buildings[u.civ.home].w/2+1&&Math.abs(fig.y-this.buildings[u.civ.home].y)<this.buildings[u.civ.home].d/2+1;
  const victim=this.figureAttacking?this.figureAttacking(fig):null;
  const words=inHome?'Someone has broken into my house! He is attacking us!':victim?'There is a man attacking somebody outside, he is biting them!':'There is a man outside acting crazy, covered in blood, he is coming at people.';
  const r=S.livingDice(town.seed,u.pid,1);
  u.civ.callAt=this.time+C.latency[0]+(C.latency[1]-C.latency[0])*r;
  u.civ.callWhat={words,kind:victim||inHome?'assault in progress':'disturbance',violent:true,place:this.mapToTown(fig),from:this.mapToTown(u)};
  u.intent='Phoning 911';
 }
};

/* What happened to a call, to the person on the map who made it (the network's word reaches him at the barrier). */
if(S.townApply)S.townApply('firstNightCallers',function(           outputs     ){
 const O=this.outbreak;if(!O||!O._fn||!on())return;
 for(const ev of outputs){
  if(!ev.call||ev.call.pid==null||(ev.kind!=='call:blocked'&&ev.kind!=='call:answered'&&ev.kind!=='call:abandoned'))continue;
  const u=O.civilians.map((id     )=>this.unitById(id)).find((v     )=>v&&v.pid===ev.call.pid&&v.alive);
  if(!u)continue;
  u.intent=ev.kind==='call:blocked'?'Trying to call 911: all circuits busy':ev.kind==='call:answered'?'On the phone to 911':'Hung up: nobody answered';
 }
});

/* ---- how it ends ----------------------------------------------------------------------------------------------------- */
P.firstNightReport=function(){
 const O=this.outbreak;if(!O||!O._fn)return null;
 const F=O._fn,civ=O.civilians.map((id     )=>this.unitById(id)).filter(Boolean);
 const offs=this.units.filter((u     )=>u.police&&!u.zombie);
 const fit=offs.filter((u     )=>live(u)&&!u.incapacitated);
 /* (6.3.1) an officer riding in a car (embark.js) is neither on his feet here nor lost */
 const riding=(u     )=>!!(this.embarked&&this.embarked(u));
 const exposed=offs.filter((u     )=>u.bittenAt!=null||u.exposure).length;
 const saved=civ.filter((u     )=>u.civ&&u.civ.saved).length;
 const D=this.dispatch||{board:[]};
 const T=this.town&&this.town.police;
 return{size:F.size,time:Math.round(this.time),officers:offs.length,fit:fit.length,officersLost:offs.filter((u     )=>u.dead||!u.alive&&!u.lifted&&!riding(u)).length,
  officersExposed:exposed,people:F.people,alive:civ.filter((u     )=>live(u)).length,dead:civ.filter((u     )=>u.dead||u.risen).length,
  bitten:civ.filter((u     )=>u.bittenAt!=null||u.exposure).length,saved,savedByPolice:civ.filter((u     )=>u.civ&&u.civ.savedBy==='police').length,
  infected:this.infectedAll().filter((u     )=>u.zombie&&u.alive).length,putDown:this.infectedAll().filter((u     )=>u.zombie&&!u.alive&&!u.editorRemoved).length,
  board:D.board.length,boardInWindow:D.board.filter((b     )=>b.inWindow).length,firstWords:F.firstWords||null,
  units:T?T.units.length:0,onMap:T?T.units.filter((u     )=>u.onMap).length:0,mutual:T&&T.mutual?T.mutual.n:0,
  headByMinute:F.headByMinute,phones:this.town&&S.phonesReport?S.phonesReport(this.town):null,
  taser:this.stats.taser||null,shots:this._policeShots||null,know:this._policeKnow||null,
  index:indexCases(this.town),ended:F.ended,
  /* (6.3.2) how the night began (HOW IT BEGINS): QUIET, or what the choice did */
  begins:F.begins?{...F.begins,...(F.edge?{entered:F.edge.entered,blocked:F.edge.blocked,coming:F.edge.queue.length,first:F.edge.first,last:F.edge.last}:{})}:{how:'quiet'}};
};
/* The evening's index cases (Living 1b, town-contact.js's arrivals) as they stand: where each came in, when, and what he
   is now; and how many the night has bitten in all. Null without them. */
function indexCases(town     ){
 const A=town&&town.arrivals,R=town&&town.reg;if(!A||!R||!R.persons||Array.isArray(R.persons))return null;
 const P=R.persons,ST=S.townStates,names=Object.keys(ST);
 let exposed=0;for(let i=0;i<R.count;i++)if(P.expAt[i]>=0)exposed++;
 return{cases:A.map((a     )=>({pid:a.pid,by:['bus','bus','highway','hospital','care home'][a.item]||'?',at:Math.round(a.t),turnAt:a.turnAt!=null?Math.round(a.turnAt):null,
  now:a.due?'on his way':names.find(k=>ST[k]===P.state[a.pid])})),bitten:exposed};
}
/* The register's people of the window still at home or in its streets as rows (not on the map), alive and not turned:
   once a second. Zero for the stand-in's town. */
P.firstNightHomeCount=function(F     ){
 const T=this.town,R=T&&T.reg;
 if(!R||!R.persons||Array.isArray(R.persons)||!T.windowLive||!S.townKeyInWindow)return 0;
 const sec=Math.floor(this.time);if(F.homeAt===sec)return F.home||0;
 const P_=R.persons,ST=S.townStates;let n=0;
 for(let i=0;i<R.count;i++){if(P_.tier[i]!==2||P_.state[i]>ST.exposed)continue;if(S.townKeyInWindow(T,S.townPlaceOf(T,i)))n++;}
 F.homeAt=sec;F.home=n;if(F.people<n)F.people=n;
 return n;
};
/* Living 1b (integration) — A DISTRICT WITH BACKUP DRIVING INTO IT IS NOT LOST. "No officer fit in the district" (precinct.md
   §3.6) was read as no officer standing on the map, so the night ended the moment the first car's officer went down,
   whoever was on the way: on small night 1 a lone officer went down to the first case at 168 s while the second car,
   sent with him on the first call, was 121 m out with its siren just killed, and the night was scored DISTRICT LOST at
   2 minutes 48 (UPDATE-LIVING-1.md §6b). The district is lost when nobody can act in it: no officer fit on the map and
   none of the shift's cars on its way in, either driving on the map or sent code 3 to a call in the window. Mutual aid
   is not counted: it comes to the outer perimeter a quarter of an hour or more after it is asked for (dispatch.js), and
   a district with nobody in it that long has fallen. The sergeant reckons them the same way when he weighs the
   withdrawal (police-ai.js): the officers he has are those standing and those he has called in and is waiting for.
   On the same night, with the first fix alone, the sergeant came in, put down all three of them on the map, was bitten,
   counted himself and the dead officer as two down against one standing, and pulled back to staging with nothing left
   on the map and the shift's cars he had called on their way: the night was given up at 7 minutes 29.
   S.backupInboundModel.on is the switch: off, as before. */
const INBOUND={on:true};
S.backupInboundModel=INBOUND;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('backupInboundModel'))L.push('backupInboundModel');}
/* The officers of the shift on their way into the window: in a car on the map and not yet out of it, or sent code 3 to
   a call in it. */
P.policeInbound=function(){
 const T=this.town&&this.town.police,D=this.dispatch;if(!T)return 0;
 let n=0;
 for(const r of T.units){
  if(r.out||r.dismounted)continue;
  const crew=r.crew?r.crew.length:1;
  if(r.onMap){n+=crew;continue;}
  if(r.agency!=='town'||r.state!=='ASSIGNED'||!r.entry)continue;
  const b=D&&D.board.find((x     )=>x.id===r.call);
  if(b&&b.inWindow&&b.state!=='CLEARED')n+=crew;
 }
 return n;
};
P.firstNightResolve=function(O     ){
 if(this.result)return;
 const F=O._fn,t=this.time;
 const offs=this.units.filter((u     )=>u.police&&!u.zombie);
 const fit=offs.filter((u     )=>live(u)&&!u.incapacitated);
 const D=this.dispatch;
 let r=null,why=null,how=null;
 /* Lost: nobody fit in the district once they had come (and, with backupInboundModel, nobody on his way in), or a
    withdrawal done. */
 /* (6.3.1, S.carFixModel) officers riding in a car to a job are in the district too. */
 const riding=S.carFixModel&&S.carFixModel.on===true?offs.filter((u     )=>this.embarked&&this.embarked(u)&&!u.incapacitated).length:0;
 if(offs.length&&!fit.length&&!riding&&!(INBOUND.on===true&&this.policeInbound()>0)){r='DEFEAT';how='DISTRICT LOST';why='No officer is left standing in the district';}
 else if(D&&D.withdraw&&D.staging&&fit.length&&fit.every((u     )=>dist(u,D.staging)<D.staging.r+8)&&t-D.withdraw>20){r='DEFEAT';how='DISTRICT LOST';why='The district is given up: everybody back at staging';}
 else{
  const civ=O.civilians.map((id     )=>this.unitById(id)).filter(Boolean);
  const living=civ.filter((u     )=>!u.dead&&!u.risen&&!(u.civ&&u.civ.turned));
  const out=living.filter((u     )=>u.civ&&u.civ.saved||u.lifted).length;
  /* The district's living are not only those on the map: with the register (area D) most of them are rows in their
     homes in the window, not yet seen, and they are not out. Counted once a second. */
  const home=this.firstNightHomeCount?this.firstNightHomeCount(F):0;
  const all=living.length+home;
  const county=offs.filter((u     )=>u.police.agency==='county'&&live(u)&&!u.incapacitated&&u.police.task&&u.police.task.kind==='CONTAIN').length;
  if(fit.length&&all>=4&&out>=Math.ceil(all*FN.evacuated)){r='VICTORY';how='EVACUATED';why=out+' of the district\'s '+all+' living out to staging, with the police holding';}
  else if(fit.length&&(t>=FN.relieve||county>=FN.mutualHolds)){r='VICTORY';how='RELIEVED';why=county>=FN.mutualHolds?'Mutual aid holds the outer perimeter':'Ninety minutes, and the district has not fallen';}
 }
 if(!r)return;
 F.ended={how,t};
 const rep=this.firstNightReport();
 this.result=r;
 this.endReason=how+': '+why+'. Officers lost '+rep.officersLost+', exposed '+rep.officersExposed+'; people saved '+rep.saved+', dead '+rep.dead+'; infected put down '+rep.putDown+'.';
 this.log('OUTBREAK',this.endReason);
};
/* Called through outbreak.js's report for the interface. */
const baseReport=P.outbreakReport;
if(baseReport)P.outbreakReport=function(){const r=baseReport.call(this);if(r&&this.outbreak&&this.outbreak._fn)r.firstNight=this.firstNightReport();return r;};
})();
