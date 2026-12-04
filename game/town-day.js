/* GENERATED from src/town-day.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — the day: each person's routine, and going places (LIVING-PLAN §8.3 D; living-population.md §3.2). Owner: D.

   WHAT. Where everybody is at the start and where the evening takes them, as events in the town's heap: the evening
   shift home after eleven, the night shift in at ten, the evening out at a bar, a visit to kin, the bus station's
   passengers walking home, bedtime and waking. Nothing is placed by a share: the share at home at 22:10 is what the
   routines add up to (base §3.1's "85-90 % at home" is replaced, and tested as an output). The shape follows the US
   National Human Activity Pattern Survey (Klepeis et al. 2001: 87 % of time in buildings, about two thirds at home); the
   hours are EST (no published hour-by-hour table was found; ATUS microdata would give one).

   GOING PLACES (trips). A walk is a party of people going street cell by street cell at the pace of its slowest
   (living-population.md §6.3: a family moves as a unit); while walking they are in the street cell they are crossing, so
   whatever is in the street can reach them (town-contact.js). A drive goes at free-flow speed with nobody in reach (no
   traffic in Stage 1: LIVING-PLAN §8.9; jams are Stage 3). Driving out of town makes a person gone. A party whose way
   enters the battle's window stops at its edge and asks to come onto the map (town-lod.js promotes it): nobody walks
   through the map as a row.

   ON THE MAP (FIRST NIGHT's opening, S.fnStartModel in town-lod.js): the window's people are units from the first
   second, so the routine's events of one of them reach the battle through the barrier and are acted out there.

   SLEEP matters (living-population.md §3.2): an asleep person hears no word of mouth, a ringing phone wakes him most of the
   time (EST 70 %), a scream or glass in the house wakes him most of the time, a shot in the street wakes some (by the level
   at his facade, town-contact.js); an asleep house is dark and quiet.

   COST. Events only: a person with nothing to do costs nothing.

   S.townDayModel.on is the switch (in S.livingSwitches). Off, everybody starts at home awake and stays there. */
(function(){
'use strict';
const {Simulation:S}=CinderSim;

const DAY={
 on:true,
 eveningShiftEnd:[23*3600,23.75*3600],     // the evening shift comes home (EST)
 nightShiftGo:[21.5*3600,22.5*3600],       // the night shift goes in (EST; living-population.md §3.2: "night shifts in at ten")
 nightShiftEnd:[31*3600,31.5*3600],         // 07:00-07:30 the next morning
 out:{share:.11,ageMax:45,stay:[1.5*3600,5.5*3600]},   // out for the evening at a bar (the prototype's 11 %), home 1.5-5.5 h later
 visit:{share:.04,home:[21.5*3600,23*3600]},           // at a kin household's, home in the evening (EST)
 bus:{passengers:8,home:[8*60,45*60]},                 // at the bus station at eight, walking home within the hour (EST)
 walk:[1.15,.35],                                       // m/s: People 5.5's walk, base + fit × this (outbreak.js PEOPLE.walk)
 drive:11,                                              // m/s free flow through town (EST; Stage 3 has traffic)
 sleepAgain:1800,                                       // seconds: not ready for bed (out, alarmed): try again in half an hour
 stats:{trips:0,steps:0,arrivals:0,gone:0}
};
S.townDayModel=DAY;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('townDayModel'))L.push('townDayModel');}

const R=S.townRoles,ST=S.townStates,PK=S.townPlaceKinds;
const day=(t     )=>((t%86400)+86400)%86400;
/* The next time of day `tod` (seconds after midnight, may run past 24 h) at or after t. */
function nextAt(t     ,tod     ){const d0=t-day(t);let x=d0+tod;while(x<t)x+=86400;return x;}

/* Where everybody is at time town.clock.t, and their evening ahead. */
S.townDayStart=function(town     ){
 const P=town.reg.persons,n=town.reg.count,plan=town.plan,t=town.clock.t;
 const rnd=(i     )=>S.townRand(town,i),between=(i     ,a     )=>a[0]+rnd(i)*(a[1]-a[0]);
 const sites=plan.sites,bars=sites.filter((s     )=>s.kind==='bar').map((s     )=>s.id),bus=sites.find((s     )=>s.kind==='bus');
 const site=(id     )=>S.townPlace(PK.site,id);
 const wpSite=(w     )=>{const b=plan.buildings[plan.workplaces[w].building];return b.site>=0?b.site:-1;};
 const H=town.reg.households;
 for(let i=0;i<n;i++){
  const role=P.role[i],home=P.home[i]>=0?S.townPlace(PK.dwelling,P.home[i]):-1;
  let at=home;
  if(!DAY.on){S.townMove(town,i,home>=0?home:site(P.inst[i]));continue;}
  if(role===R.careResident||role===R.patient){at=site(P.inst[i]);P.asleep[i]=rnd(i)<.6?1:0;}
  else if(P.work[i]>=0&&(role===R.worker||role===R.hospitalStaff||role===R.careStaff||role===R.officer)){
   const s=wpSite(P.work[i]),atWork=s>=0?site(s):home;
   if(P.shift[i]===1){at=atWork;S.townAt(town,nextAt(t,between(i,DAY.eveningShiftEnd)),'day:home',i,null);}
   else if(P.shift[i]===2){S.townAt(town,nextAt(t,between(i,DAY.nightShiftGo)),'day:work',i,atWork);}
  }
  if(at===home&&home>=0&&P.age[i]>=18&&P.age[i]<=DAY.out.ageMax&&(role===R.worker||role===R.home)&&rnd(i)<DAY.out.share&&bars.length){
   at=site(bars[Math.floor(rnd(i)*bars.length)]);S.townAt(town,t+between(i,DAY.out.stay),'day:home',i,null);
  }else if(at===home&&home>=0&&P.age[i]>=18&&rnd(i)<DAY.visit.share){
   const hh=H[P.hh[i]];
   if(hh.kin.length){const k=H[hh.kin[Math.floor(rnd(i)*hh.kin.length)]];at=S.townPlace(PK.dwelling,k.dwelling);S.townAt(town,nextAt(t,between(i,DAY.visit.home)),'day:home',i,null);}
  }
  S.townMove(town,i,at>=0?at:site(P.inst[i]));
  /* Bed: the planned hour, once he is home. The night staff and the residents keep their own. */
  if(role!==R.careResident&&role!==R.patient){
   const sl=nextAt(t-3600*4,day(P.sleepAt[i]));
   if(sl<=t&&at===home&&rnd(i)<.8)P.asleep[i]=1;else S.townAt(town,Math.max(t+1,sl),'day:sleep',i,null);
  }else if(!P.asleep[i])S.townAt(town,t+rnd(i)*5400,'day:sleep',i,null);
  S.townAt(town,nextAt(t,day(P.wakeAt[i])),'day:wake',i,null);
 }
 /* The evening bus: a few people coming home through the bus station at the start. */
 if(DAY.on&&bus){
  let k=0;
  for(let tries=0;k<DAY.bus.passengers&&tries<5000;tries++){
   const i=Math.floor(S.townRandKey(town,'bus')*n);
   if((P.role[i]===R.worker||P.role[i]===R.home)&&P.home[i]>=0&&S.townPlaceOf(town,i)===S.townPlace(PK.dwelling,P.home[i])){
    S.townMove(town,i,site(bus.id));P.asleep[i]=0;S.townAt(town,t+between(i,DAY.bus.home),'day:home',i,null);k++;
   }
  }
 }
 S.townRefreshLights(town);
 return town;
};
/* A household's lights: on while somebody is at home and awake, unless they have chosen to go dark. */
S.townRefreshLights=function(town     ,hid     ){
 const H=town.reg.households,P=town.reg.persons;
 const one=(hh     )=>{const key=S.townPlace(PK.dwelling,hh.dwelling);let awake=0,home=0;for(const p of S.townOcc(town,key)){if(P.state[p]<=1){home++;if(!P.asleep[p])awake++;}}hh.lit=awake&&!hh.dark?1:0;hh.home=home;hh.awake=awake;};
 if(hid!=null){one(H[hid]);return;}
 for(const hh of H)one(hh);
};
const lights=(town     ,pid     )=>{const P=town.reg.persons;if(P.placeK[pid]===PK.dwelling){const d=town.plan.dwellings[P.placeId[pid]];if(d.household>=0)S.townRefreshLights(town,d.household);}};
S.townLightsAt=lights;

/* What his routine has him doing at town time t, read from his row (FIRST NIGHT's opening places him by it, town-lod.js):
   whether he is asleep, the time of day, and how long until his bedtime (negative once it has passed; his bedtime is the
   next at or after four hours ago, as the start reckons it). */
S.townRoutineAt=function(town     ,pid     ,t     ){const P=town.reg.persons;return{asleep:!!P.asleep[pid],tod:day(t),toBed:nextAt(t-4*3600,day(P.sleepAt[pid]))-t};};

/* ---- routine events ------------------------------------------------------------------------------------------- */
/* Each handler checks that the person is still on his routine: a plan of his own (choose.js) has taken him over if his
   plan is anything but the routine, and then the routine's event does nothing. */
const onRoutine=(town     ,i     )=>{const P=town.reg.persons;return P.state[i]<=1&&P.tier[i]===2&&P.trip[i]<0&&P.plan[i]===0;};
/* FIRST NIGHT's opening (town-lod.js S.fnStartModel): the window's people are on the map from the start, so an event of
   the routine of one of them, still on it, goes to the battle through the barrier ('person:routine'), which walks him home,
   to work, or to bed. Off, or in any other battle, the event does nothing for a person on the map, as before. */
const onMap=(town     ,i     )=>{const F=S.fnStartModel,P=town.reg.persons;return!!(F&&F.on&&town.fnStart&&P.tier[i]===0&&P.state[i]<=1&&P.plan[i]===0);};
S.townOn('day:home',(town     ,ev     ,out     )=>{
 const i=ev.a,P=town.reg.persons;
 if(onMap(town,i)){if(P.home[i]>=0)out.push({kind:'person:routine',pid:i,what:'home',to:S.townPlace(PK.dwelling,P.home[i])});return;}
 if(!onRoutine(town,i)||P.home[i]<0)return;
 const home=S.townPlace(PK.dwelling,P.home[i]);if(S.townPlaceOf(town,i)===home)return;
 /* Home with whoever of the household is at the same place (a couple leaving the bar together). */
 const here=S.townPlaceOf(town,i),with_=S.townOcc(town,here).filter((j     )=>P.hh[j]===P.hh[i]&&onRoutine(town,j));
 S.townTrip(town,with_.length?with_:[i],home,{t:ev.t,car:false,why:'home',out});
});
S.townOn('day:work',(town     ,ev     ,out     )=>{
 const i=ev.a,P=town.reg.persons;
 if(onMap(town,i)){out.push({kind:'person:routine',pid:i,what:'work',to:ev.b});S.townAt(town,ev.t+8.5*3600,'day:home',i,null);return;}
 if(!onRoutine(town,i))return;
 const hh=S.townHousehold(town,i);
 S.townTrip(town,[i],ev.b,{t:ev.t,car:!!(hh&&hh.cars>0),why:'work',out});
 S.townAt(town,ev.t+8.5*3600,'day:home',i,null);
});
S.townOn('day:sleep',(town     ,ev     ,out     )=>{
 const i=ev.a,P=town.reg.persons;
 if(onMap(town,i)){out.push({kind:'person:routine',pid:i,what:'sleep',to:-1});return;}
 if(P.state[i]>1||P.tier[i]!==2)return;
 const home=P.home[i]>=0?S.townPlace(PK.dwelling,P.home[i]):-1,at=S.townPlaceOf(town,i);
 const inBed=P.role[i]===R.careResident||P.role[i]===R.patient||at===home;
 /* Not while he is out, on his way, frightened or doing something of his own. */
 if(inBed&&P.trip[i]<0&&P.alarm[i]<.5&&P.plan[i]===0){P.asleep[i]=1;lights(town,i);}
 else S.townAt(town,ev.t+DAY.sleepAgain,'day:sleep',i,null);
});
S.townOn('day:wake',(town     ,ev     )=>{
 const i=ev.a,P=town.reg.persons;if(P.state[i]>1)return;
 if(P.asleep[i]){P.asleep[i]=0;lights(town,i);}
 S.townAt(town,ev.t+86400,'day:wake',i,null);
});

/* ---- trips ------------------------------------------------------------------------------------------------------ */
/* The cells from a to b, the way a man walks a street grid: along one axis, then the other, the order his own. */
function cellPath(plan     ,a     ,b     ,first     ){
 const G=plan.cw,out=[];let x=a%G,y=Math.floor(a/G);const X=b%G,Y=Math.floor(b/G);
 while(x!==X||y!==Y){if((first&&x!==X)||y===Y)x+=Math.sign(X-x);else y+=Math.sign(Y-y);out.push(y*G+x);}
 return out;
}
S.townCellPath=cellPath;
/* The nearest cell on the town's edge (driving out). */
S.townEdgeCell=function(plan     ,c     ){const G=plan.cw,x=c%G,y=Math.floor(c/G);const d=[x,G-1-x,y,plan.ch-1-y],k=d.indexOf(Math.min(...d));
 return k===0?y*G:k===1?y*G+G-1:k===2?x:(plan.ch-1)*G+x;};
/* A party sets out for a place (a key; S.townPlace(PK.gone, 0) is out of town). opts: {t, car, why, out, onArrive}.
   Returns the trip id, or -1 if nobody could go. */
S.townTrip=function(town     ,members     ,toKey     ,opts     ){
 const P=town.reg.persons,plan=town.plan,t=opts.t;
 members=members.filter((j     )=>P.state[j]<=1&&P.trip[j]<0&&P.tier[j]===2);
 if(!members.length)return-1;
 const from=S.townPlaceOf(town,members[0]),fromCell=S.townPlaceCell(town,from);
 const gone=S.townPlaceKind(toKey)===PK.gone;
 const toCell=gone?S.townEdgeCell(plan,fromCell):S.townPlaceCell(town,toKey);
 const first=S.townRand(town,members[0])<.5;
 const T={id:town.reg.trips.length,members:members.slice(),to:toKey,from,fromCell,toCell,path:cellPath(plan,fromCell,toCell,first),i:0,
  car:!!opts.car,why:opts.why||'',start:t,done:false,purpose:opts.purpose??-1};
 town.reg.trips.push(T);DAY.stats.trips++;
 for(const j of members){P.trip[j]=T.id;P.asleep[j]=0;S.townMove(town,j,T.car?S.townPlace(PK.trip,T.id):S.townPlace(PK.cell,fromCell));}
 if(from!==toKey&&S.townPlaceKind(from)===PK.dwelling){const d=plan.dwellings[S.townPlaceId(from)];if(d.household>=0)S.townRefreshLights(town,d.household);}
 if(S.townLog)S.townLog(town,t,members[0],'moved',members.length>1?members[1]:-1,toKey,T.car?1:0,-1);
 S.townAt(town,t+stepTime(town,T,0),'trip:step',T.id,null);
 return T.id;
};
function stepTime(town     ,T     ,k     ){
 if(T.car)return 100/DAY.drive*(k===0?1.5:1);
 const P=town.reg.persons;let f=1.2;for(const j of T.members)if(P.trip[j]===T.id)f=Math.min(f,P.fit[j]);
 return 100/(DAY.walk[0]+DAY.walk[1]*f);
}
S.townTripStepTime=stepTime;
S.townOn('trip:step',(town     ,ev     ,out     )=>{
 const T=town.reg.trips[ev.a];if(!T||T.done)return;
 const P=town.reg.persons,live=T.members.filter((j     )=>P.trip[j]===T.id&&P.state[j]<=1);
 if(!live.length){T.done=true;return;}
 DAY.stats.steps++;
 if(T.i>=T.path.length){arrive(town,T,ev.t,out);return;}
 const c=T.path[T.i];
 /* Into the battle's window: the party stops at its edge and comes onto the map there (town-lod.js). */
 if(town.windowLive&&S.townCellInWindow&&S.townCellInWindow(town,c)){
  T.held=ev.t;
  out.push({kind:'person:enter',trip:T.id,pids:live.slice(),cell:c,from:T.i>0?T.path[T.i-1]:T.fromCell,to:T.to});
  return;
 }
 T.i++;
 if(!T.car){for(const j of live)S.townMove(town,j,S.townPlace(PK.cell,c));if(S.townEnteredCell)S.townEnteredCell(town,live,c,ev.t);}
 S.townAt(town,ev.t+stepTime(town,T,T.i),'trip:step',T.id,null);
});
function arrive(town     ,T     ,t     ,out     ){
 const P=town.reg.persons;T.done=true;DAY.stats.arrivals++;
 const gone=S.townPlaceKind(T.to)===PK.gone;
 for(const j of T.members){
  if(P.trip[j]!==T.id)continue;
  P.trip[j]=-1;
  if(gone){const was=P.state[j];S.townMove(town,j,S.townPlace(PK.gone,0));P.state[j]=ST.gone;DAY.stats.gone++;if(S.townLog)S.townLog(town,t,j,'gone',-1,T.to,was,-1);continue;}
  S.townMove(town,j,T.to);
  if(S.townLog)S.townLog(town,t,j,'arrived',-1,T.to,-1,-1);
 }
 if(!gone){if(S.townPlaceKind(T.to)===PK.dwelling){const d=town.plan.dwellings[S.townPlaceId(T.to)];if(d.household>=0)S.townRefreshLights(town,d.household);}
  if(S.townArrived)S.townArrived(town,T,t,out);}
}
/* Stop a person's trip where he is (a reach in the street, a turn on the way): he stays in the cell he is crossing. */
S.townTripLeave=function(town     ,pid     ){
 const P=town.reg.persons,T=town.reg.trips[P.trip[pid]];P.trip[pid]=-1;if(!T)return;
 if(T.car){const c=T.path[Math.max(0,T.i-1)]??T.fromCell;S.townMove(town,pid,S.townPlace(PK.cell,c));}
 if(!T.members.some((j     )=>P.trip[j]===T.id))T.done=true;
};
})();
