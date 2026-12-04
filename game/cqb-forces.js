/* GENERATED from src/cqb-forces.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close Quarters 2, Stage 1 — who clears how, and where (FORCES; design/CQB2.md §7.8-§7.10, design-work/cqb2/design-forces.md
   §7).

   PLAYBOOKS. No force has one way into a house. A 1944 section puts a grenade into every room and goes in on the burst; a
   modern section goes dynamic; patrol police call out, contain and search deliberately, in pairs, and never alone unless
   people are being killed; townspeople hold the room their family is in. S.cqbForces is each force's book as data: its
   modes (the default first), devices, light, team, whether a man may go alone, its rules of engagement and its words. The
   leader's choice among the modes he knows, priced from the building, is Stage 2 (§7.9); in Stage 1 a playbook's default
   is carried out where the core can carry it out (DYNAMIC, GRENADE-FIRST), and where it cannot yet (DELIBERATE, LIMITED,
   CALLOUT: FLOW-2) the run is DYNAMIC and labelled OUT OF MODE, so nobody mistakes it for the police search (§7.8, CC5).

   ERAS. P.kitYear(u): one year his kit and gates are read by (DEVICES reads it): the battle's era when one is set, the
   landing's doctrine, the era his record was made for (a 1944 man in today's shoot house carries 1944's grenades), else
   the pistols' present.

   THE DOOR. MINDS.door (minds.js) is the one deliberation at a door, read through the leader's `modes` (cqb-know.js);
   P.cqbDoorRead gives FLOW its thinking time and the mode.

   WHERE CLEARING HAPPENS (§7.10). Today only an assault that reaches its objective, a CLEAR task and the drills clear a
   building. FORCES owns every other place it should:
   - THE BUILDING IN CONTACT. A section attacking through a town is fired on from a house on its way: an enemy seen in the
     last 20 s inside a building within 40 m, on its axis (its route passes within 15 m) or overlooking its objective (a
     window sees it within 150 m). It clears that house before it goes on, as urban doctrine says — isolate, suppress,
     enter, clear (FM 3-06.11 ch. 3) — under its own key, and its attack is taken up again where it left off.
   - THE OUTBREAK'S TARGET HOUSE (the rescue, the works to blow): the section making for it clears it when it gets
     there, as its own drill, not walked into in file; the rescue's minute of looking waits for the clearing.
   - HALTS OUT OF DOORWAYS: a section going quietly that stops to look and listen does not stop in a doorway; FLOW's
     P.cqbHaltSpot says where, on both halt paths of the outbreak.
   - DEFENDERS' POSTS by what each man knows of holding a room: a man with `hold` stays set back from the window in the
     room's shadow; one without it goes up to the frame to see out, and is seen (P.cqbDefPost, through FLOW's hook in
     cqc.js buildingDefence).
   - THE HOUSE MODE: the one soldier is a team of one under the outbreak playbook, clearing the rooms on his way to the
     stair rather than walking through nine rooms nobody has looked into. The House was built with no plan of its
     rooms; its plan is read from its walls (S.cqbPlanFromWalls), changing nothing in it, and only when FLOW's core is
     in to use it.

   S.cqbForcesModel: each part off leaves its site as in 6.3.4. Deterministic: no dice; ties by order. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const FM=S.cqbForcesModel||(S.cqbForcesModel={on:true,town:true,outbreak:true,police:true,civHold:true,era:true,defend:true,bringIn:true,houseMode:true,evacuate:true});
const part=(p     )=>S.cqb2Part?S.cqb2Part('cqbForcesModel',p):FM.on===true&&FM[p]!==false;
/* House 6.7.4: the House's soldier clears alone only if his book lets a man go alone (missionHouse; S.cqbAloneModel). */
const AL=S.cqbAloneModel||(S.cqbAloneModel={on:true});AL.stats??={alone:0};
for(const L of [S.livingSwitches||(S.livingSwitches=[]),S.cqb2Switches||(S.cqb2Switches=[])])if(!L.includes('cqbAloneModel'))L.push('cqbAloneModel');
Object.assign(FM,{
 /* The building in contact (§7.10) [E]: seen in it this recently, within so far of the section, its route this close,
    a window seeing the objective this far; looked for at most once a second a section. */
 contact:{seen:20,within:40,axis:15,overlook:150,every:1,stale:30},
 /* A post's naive pull: to the frame, this far inside it. */
 post:{frame:.6},
 /* The outbreak's house: the clearing begins once the section's leader is this near it [E]. */
 house:{near:15,most:240},
 stats:{contact:0,contactDone:0,contactFailed:0,outbreakClear:0,halts:0,haltsMoved:0,haltsInRoom:0,posts:0,postsMoved:0,houseClear:0,houseMode:0,housePlan:0}
});

/* ---- playbooks (§7.8) --------------------------------------------------------------------------------------------- */
const PB=(o     )=>Object.freeze(o);
S.cqbForces={
 civ:PB({label:'townspeople',modes:['HOLD','NAIVE'],devices:[],light:'own',nvg:false,team:{max:6,kind:'household'},alone:true,roe:'self-defence',calls:'civil',silent:false}),
 civGun:PB({label:'gun owners',modes:['HOLD','NAIVE'],devices:[],light:'own',nvg:false,team:{max:6,kind:'household'},alone:true,roe:'self-defence',calls:'civil',silent:false}),
 civVet:PB({label:'veterans',modes:['HOLD','DELIBERATE'],devices:[],light:'own',nvg:false,team:{max:6,kind:'household'},alone:true,roe:'self-defence',calls:'military',silent:false}),
 /* "Not to clear alone if it can be avoided" (doctrine §3): contain and call for cover unless people are being attacked,
    no longer than the dispatcher's real time for cover to come; a department's own policy may allow a rural single car. */
 police:PB({label:'patrol police',modes:['CALLOUT','DELIBERATE','LIMITED','DYNAMIC'],devices:[],light:'hand',nvg:false,team:{max:2,kind:'contact-cover'},
  alone:{policy:'contain',unless:'attack',wait:'dispatch'},roe:'precision',calls:'police',silent:false}),
 swat:PB({label:'SWAT',modes:['CALLOUT','DELIBERATE','DYNAMIC','HOLD'],devices:['FLASH'],light:'weapon',nvg:true,team:{max:8,kind:'split'},alone:false,roe:'precision',calls:'police',silent:true}),
 /* FM 31-50 (1944): a grenade into every room while they last, in on the burst, pairs with a covering party outside. */
 inf1944:PB({label:'1944 infantry',modes:['GRENADE-FIRST','FIRE-INTO','BYPASS'],devices:['FRAG','HE'],light:'none',nvg:false,team:{max:3,kind:'pairs',cover:true},
  alone:false,roe:'high-intensity',calls:'military1944',silent:false,prior:{device:'FRAG',rooms:'every',until:'stock'}}),
 infCold:PB({label:'1960s infantry',modes:['GRENADE-FIRST','FIRE-INTO','BYPASS'],devices:['FRAG','HE'],light:'none',nvg:false,team:{max:3,kind:'pairs',cover:true},
  alone:false,roe:'high-intensity',calls:'military',silent:false,prior:{device:'FRAG',rooms:'every',until:'stock'}}),
 /* Battle Drill 6 (FM 7-8; ATP 3-21.8): dynamic; deliberate where it looks empty; grenade first into a room known
    occupied; stuns by the rules of engagement; precision with civilians present. */
 infModern:PB({label:'modern infantry',modes:['DYNAMIC','DELIBERATE','GRENADE-FIRST','FIRE-INTO','CALLOUT'],devices:['FRAG','HE','FLASH'],light:'weapon',nvg:'faction',
  team:{max:4,kind:'fire team'},alone:false,roe:'high-intensity',civilians:'precision',calls:'military',silent:false}),
 sof:PB({label:'special forces',modes:['DYNAMIC','DELIBERATE','CALLOUT','HOLD','GRENADE-FIRST'],devices:['FLASH','FRAG'],light:'ir',nvg:true,team:{max:4,kind:'fire team'},
  alone:false,roe:'precision',calls:'military',silent:true})
};
/* The factions' preferences enter the Stage 2 chooser as priors (factions.js stances). */
S.cqbFactionPrefer={coalition:'DELIBERATE',legion:'DYNAMIC',militia:'HOLD'};
/* What the core can carry out in Stage 1 (FLOW-1 and DEVICES-1). */
S.cqbStage1Modes=['DYNAMIC','GRENADE-FIRST'];

/* The force of a man, a section (by key), a team record ({leader} or {men}) or a list of men: its leader's. */
function leaderOf(sim     ,x     ){
 if(!x)return null;
 if(typeof x==='string')return sim.sectionLeader?sim.sectionLeader(x):null;
 if(Array.isArray(x))return x[0]||null;
 if(x.leader!=null&&typeof x.leader==='object')return x.leader;
 if(x.men&&x.men.length)return typeof x.men[0]==='object'?x.men[0]:sim.unitById?sim.unitById(x.men[0]):null;
 if(x.key!=null&&x.team!=null&&x.drill!=null)return sim.sectionLeader?sim.sectionLeader(x.key):null;
 return x;
}
/* His playbook, and what is run of it now: {key, book, default, mode, outOfMode, prior, prefer}. Null with the switch
   off. */
P.cqbPlaybook=function(x     ){
 if(!FM.on)return null;
 const u=leaderOf(this,x);if(!u)return null;
 const rec=this.cqbOf?this.cqbOf(u):null;
 let key=rec?rec.force:null;
 if(!key){const f=this.cqbForceOf?this.cqbForceOf(u):null;key=f?f.force:null;}
 if(!key)return null;
 /* With the era part off, soldiers fight by today's book. */
 if(!part('era')&&(key==='inf1944'||key==='infCold'))key='infModern';
 const book=S.cqbForces[key]||S.cqbForces.civ,def=book.modes[0];
 const runs=S.cqbStage1Modes.includes(def);
 const prefer=rec&&rec.faction?S.cqbFactionPrefer[rec.faction]||null:(()=>{const F=this.factionOf?this.factionOf(u.team):null;return F?S.cqbFactionPrefer[F.key]||null:null;})();
 return{key,book,default:def,mode:runs?def:def==='HOLD'||def==='NAIVE'?def:'DYNAMIC',outOfMode:!runs&&def!=='HOLD'&&def!=='NAIVE',prior:book.prior||null,prefer};
};

/* ---- eras: one year for kit and gates ----------------------------------------------------------------------------- */
const ERA_YEAR     ={'1944':1944,cold:1965};
P.kitYear=function(u     ){
 if(!part('era'))return null;
 const set=S.settings||{};
 if(ERA_YEAR[set.era])return ERA_YEAR[set.era];
 const D=this.landingDoctrine?this.landingDoctrine():null;
 if(D&&ERA_YEAR[D.era])return ERA_YEAR[D.era];
 const rec=u&&!u.zombie&&this.cqbOf?this.cqbOf(u):null;
 if(rec&&ERA_YEAR[rec.era])return ERA_YEAR[rec.era];
 return(S.pistolsModel&&S.pistolsModel.year)||2026;
};

/* ---- the read at a door: MINDS.door (minds.js) ----------------------------------------------------------------------
   How long the leader takes over the next door, with `n` things in play (doors, rooms, the ways in), and the mode he will
   take. A trained leader starts it while the team is still moving; FLOW waits on `due` only if the team arrives first. */
P.cqbDoorRead=function(leader     ,b     ,room     ,o     ){
 o=o||{};
 const n=Math.max(1,o.n||1);
 const T=S.mindsModel&&S.mindsModel.door?this.thinkingTime(leader,'door',n):0;
 const pb=this.cqbPlaybook(leader);
 return{T,due:this.time+T,by:leader?leader.id:null,mode:pb?pb.mode:'DYNAMIC',default:pb?pb.default:'DYNAMIC',outOfMode:pb?pb.outOfMode:false,
  prior:pb?pb.prior:null,why:pb?(pb.outOfMode?pb.book.label+': '+pb.default.toLowerCase()+' is not built yet; dynamic, out of mode':pb.book.label+': '+pb.mode.toLowerCase()):'today\'s drill'};
};

/* ---- the building in contact (§7.10) ------------------------------------------------------------------------------ */
/* A status line with what the section is doing in front, once. */
const prefixed=(pre     ,st     )=>{st=st||'';while(st.startsWith(pre))st=st.slice(pre.length);return pre+st;};
const centroid=(men     )=>{let x=0,y=0;for(const u of men){x+=u.x;y+=u.y;}return{x:x/men.length,y:y/men.length};};
const toBox=(p     ,b     )=>Math.hypot(Math.max(0,Math.abs(p.x-b.x)-b.w/2),Math.max(0,Math.abs(p.y-b.y)-b.d/2));
const inBox=(p     ,b     ,pad     )=>Math.abs(p.x-b.x)<b.w/2+(pad||0)&&Math.abs(p.y-b.y)<b.d/2+(pad||0);
/* The nearest the section's way passes to the building: its planned route if it has one, else the line to where it is
   going, sampled every two metres. */
function axisPass(sim     ,sec     ,c     ,t     ,b     ){
 let best=Infinity;
 const seg=(a     ,z     )=>{const L=Math.hypot(z.x-a.x,z.y-a.y),n=Math.max(1,Math.ceil(L/2));for(let i=0;i<=n;i++){const q={x:a.x+(z.x-a.x)*i/n,y:a.y+(z.y-a.y)*i/n};const d=toBox(q,b);if(d<best)best=d;}};
 const to=t.via&&!sec.viaDone?t.via:sec.assemblyPoint||t.at;
 if(sec.route&&sec.route.length>1)for(let i=1;i<sec.route.length;i++)seg(sec.route[i-1],sec.route[i]);
 if(to)seg(c,to);
 if(sec.assemblyPoint&&t.at)seg(sec.assemblyPoint,t.at);
 return best;
}
/* Whether any window of the building sees the objective (within 150 m): remembered per window and per room serial, so
   the rays are cast once until a wall in that room changes (critique-perf P3). */
function overlooks(sim     ,b     ,obj     ){
 if(!obj||!b.windows||!b.windows.length)return false;
 const memo=sim._cqbOverlook||(sim._cqbOverlook=new Map());
 const ok=Math.round(obj.x/4)+':'+Math.round(obj.y/4);
 for(let i=0;i<b.windows.length;i++){
  const w=b.windows[i];
  if(Math.hypot(w.x-obj.x,w.y-obj.y)>FM.contact.overlook)continue;
  const r=b.rooms.find((q     )=>q.id===w.room);
  const serial=sim.roomSerial?sim.roomSerial(b,r):0;
  const key=b.id+':'+i+':'+serial+':'+ok+':'+(sim.gridVersion||0);
  let v=memo.get(key);
  if(v==null){
   const cx=r?r.cx:b.x,cy=r?r.cy:b.y,dx=w.x-cx,dy=w.y-cy,l=Math.hypot(dx,dy)||1;
   const from={x:w.x+dx/l*.6,y:w.y+dy/l*.6,z:1.5};
   v=!sim.ray(from,{x:obj.x,y:obj.y,z:1.5});
   memo.set(key,v);
  }
  if(v)return true;
 }
 return false;
}
/* The house the section has to deal with before it goes on, if there is one. */
function contactHouse(sim     ,sec     ,men     ,t     ){
 const C=FM.contact,c=centroid(men),done=sec.cqbContactDone||[];
 let best=null,bd=Infinity;
 for(const rep of sim.sectionPicture(sec.key)){
  if(sim.time-rep.time>C.seen)continue;
  const b=sim.buildingWith(rep,.3);
  if(!b||b.ruined||!b.rooms||!b.doors||!b.rooms.length||done.includes(b.id))continue;
  /* The objective's own building is the assault's (cqc.js), not this. */
  if(t.at&&inBox(t.at,b,.8))continue;
  const d=toBox(c,b);if(d>C.within||d>=bd)continue;
  if(!b.rooms.some((r     )=>!sim.roomCleared(sec.team,b,r)))continue;
  const axis=axisPass(sim,sec,c,t,b)<=C.axis,over=!axis&&overlooks(sim,b,t.at);
  if(!axis&&!over)continue;
  bd=d;best={b,axis,over,rep};
 }
 return best;
}
const baseAttack=P.attackDrill;
if(baseAttack)P.attackDrill=function(sec     ,men     ,teams     ,contact     ,t     ,style     ,stance     ){
 if(!part('town')||!t||!men.length||!this.clearBuildingDrill||!this.beginClearing)return baseAttack.call(this,sec,men,teams,contact,t,style,stance);
 let C=sec.cqbContact;
 if(C&&this.time-C.lastAt>FM.contact.stale){sec.cqbContact=C=null;}
 if(C){
  C.lastAt=this.time;
  const Q=sec.cqc;
  let res=null;
  if(Q&&Q.task===C.key&&!Q.done){
   /* No brief for these rooms: the house is hot where it was seen to be, not where the attack was sent. */
   res=this.clearBuildingDrill(sec,men,teams,contact,{...t,id:C.key,at:null});
   if(!res){sec.status=prefixed('CLEARING THE HOUSE IN CONTACT: ',sec.status);return;}
  }else res=Q&&Q.task===C.key&&Q.failed?'failed':true;
  (sec.cqbContactDone||(sec.cqbContactDone=[])).push(C.b);
  sec.cqbContact=null;
  if(res==='failed'){
   FM.stats.contactFailed++;
   sec.phase='failed';sec.failedAt=this.time;sec.leaveBuilding=C.b;
   return baseAttack.call(this,sec,men,teams,contact,t,style,stance);
  }
  FM.stats.contactDone++;
  /* The attack goes on from where it was: the same phase, its route asked again from here. */
  if(C.task===t.id)sec.phase=C.phase;
  sec.bound=null;sec.route=null;
  this.log?.(sec.key+' / ON AGAIN',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' has cleared the house and goes on with the attack.');
 }else if(sec.phase!=='consolidate'&&sec.phase!=='failed'&&!(sec.cqc&&!sec.cqc.done&&sec.cqc.task===t.id)&&this.time>=(sec.cqbContactNext||0)){
  sec.cqbContactNext=this.time+FM.contact.every;
  /* A section with fewer than two men able to go through a door does not take a house: it fixes it and reports it, and
     its attack goes on as it can (able as cqc.js counts the entry team: not treating, dragging, carrying, down, stunned,
     and on his feet). */
  const able=men.filter((u     )=>u.treating==null&&u.dragging==null&&u.carryingFor==null&&!(u.downUntil>this.time)&&!(u.stunUntil>this.time)&&
   !(u.injury&&u.injury.mobility&&u.injury.mobility!=='walk')&&!(u.errand&&u.errand.care!=null)).length;
  const H=able>=2?contactHouse(this,sec,men,t):null;
  if(H){
   const key=t.id+':'+H.b.id+':contact';
   sec.cqbContact={key,b:H.b.id,task:t.id,phase:sec.phase||'approach',since:this.time,lastAt:this.time,axis:H.axis,over:H.over};
   FM.stats.contact++;
   this.beginClearing(sec,men,H.b,key);
   const lead=this.sectionLeader?this.sectionLeader(sec.key):men[0];
   this.shout?.(sec,lead||men[0],H.axis?'CONTACT, THAT HOUSE! WE CLEAR IT!':'THEY\'RE IN THE HOUSE OVER THE OBJECTIVE! CLEAR IT!','priority');
   this.commandEvent?.(sec.team,'CONTACT',sec.key+' clearing a building in contact ('+(H.axis?'on its axis':'overlooking the objective')+')');
   const res=this.clearBuildingDrill(sec,men,teams,contact,{...t,id:key,at:null});
   if(!res)return;
  }
 }
 return baseAttack.call(this,sec,men,teams,contact,t,style,stance);
};

/* ---- defenders' posts by `hold` (§7.10; FLOW's hook in cqc.js buildingDefence calls this for each man's post) ------
   A window or door post from buildingDefence is already the drilled one: back in the room, off the opening's line. What a
   man does with it is what he knows: A_hold keeps him there; the rest of him goes up to the frame "to see out" — the
   naive choice, and the one that gets a man seen (doctrine §2). Continuous in A, no step. */
P.cqbDefPost=function(u     ,post     ,b     ,plan     ){
 if(!part('defend')||!u||!post||!post.p||(post.kind!=='window'&&post.kind!=='door'))return post;
 FM.stats.posts++;
 const A=this.cqbAvail?this.cqbAvail(u,'hold'):1;
 if(A>=.999)return post;
 plan=plan||(this.planOf?this.planOf(b):b);
 const list=post.kind==='window'?plan&&plan.windows:(plan&&plan.doors||[]).filter((d     )=>d.exterior);
 let o=null,od=Infinity;
 for(const w of list||[]){const d=Math.hypot(w.x-post.p.x,w.y-post.p.y);if(d<od){od=d;o=w;}}
 if(!o||od>4)return post;
 const rid=post.room!=null?post.room:o.room!=null?o.room:o.rooms?o.rooms[0]:null;
 const r=plan.rooms&&plan.rooms.find((q     )=>q.id===rid);
 const cx=r?r.cx:b.x,cy=r?r.cy:b.y;
 const nx=o.axis==='v'?(cx>o.x?1:-1):0,ny=o.axis==='v'?0:(cy>o.y?1:-1);
 const frame={x:o.x+nx*FM.post.frame,y:o.y+ny*FM.post.frame};
 /* As far towards the frame as the floor lets him: furniture by the window keeps him back. */
 let p=null;
 for(let k=0;k<=10&&!p;k++){
  const f=(1-A)*(1-k/10),q={x:post.p.x+(frame.x-post.p.x)*f,y:post.p.y+(frame.y-post.p.y)*f};
  if(!this.blocked||!this.blocked(q.x+1e-6,q.y+1e-6,.3))p=q;
 }
 if(!p||(r&&!(p.x>r.x0&&p.x<r.x1&&p.y>r.y0&&p.y<r.y1))||Math.hypot(p.x-post.p.x,p.y-post.p.y)<.05)return post;
 FM.stats.postsMoved++;
 return{...post,p:{x:p.x,y:p.y},naive:1-A};
};

/* ---- halts out of doorways (§7.10): both of the outbreak's halt paths ----------------------------------------------
   The quiet team's halt is set in quietTeamReads when the infected's minds model is on, and inline in stepOutbreak when
   it is not (outbreak.js); both run inside stepOutbreak, so the halts it gave this step are read here, after it, as
   withdraw.js reads the quiet team's errands: each new halt's place goes through FLOW's P.cqbHaltSpot. A man in the
   middle of clearing a house (a close-quarters slot) does not stop to look and listen where the file would: the room
   is the looking, and a stack that kneels for twenty seconds on a doorway is the doorway's. */
const baseStepOB=P.stepOutbreak;
if(baseStepOB)P.stepOutbreak=function(dt     ){
 const O=this.outbreak,t=this.time;
 /* The rescue's own clock — a minute's looking round once the team is at the house (outbreak.js OB.gather) — waits
    while the house is being cleared: the clearing is the looking. Not for ever: a clearing held up for longer than
    `house.most` lets the clock run. */
 const H=O&&O.cqbHouse;
 if(H&&H.started&&!H.done&&O.atHouseAt!=null&&part('outbreak')){
  if(H.startAt==null)H.startAt=t;
  const sec=H.by&&this.sectionAI&&this.sectionAI[H.by],Q=sec&&sec.cqc;
  if(Q&&Q.b===H.b&&!Q.done&&t-H.startAt<FM.house.most)O.atHouseAt=t;
 }
 if(!O||!O.stealth||!part('outbreak')||Math.floor(t*2)===Math.floor((t-dt)*2))return baseStepOB.call(this,dt);
 const team=this.soldiersNow?this.soldiersNow():[];
 const before=new Array(team.length);
 for(let i=0;i<team.length;i++)before[i]=team[i].errand;
 const r=baseStepOB.call(this,dt);
 const spot=this.cqbHaltSpot&&!this.cqbHaltSpot.cqbStub;
 for(let i=0;i<team.length;i++){
  const u=team[i],e=u.errand;
  if(!e||e===before[i]||e.why!=='halt'||!e.at)continue;
  FM.stats.halts++;
  if(u.slot&&u.slot.cqb){const was=before[i];u.errand=was&&this.time<=was.until?was:null;u.slotMoved=true;FM.stats.haltsInRoom++;continue;}
  if(!spot)continue;
  const b=this.buildingWith?this.buildingWith(e.at,1.5):null;
  const at=this.cqbHaltSpot(u,e.at,b);
  if(!at||(Math.abs(at.x-e.at.x)<.05&&Math.abs(at.y-e.at.y)<.05))continue;
  FM.stats.haltsMoved++;
  e.at={x:at.x,y:at.y};
  u.path=this.pathTo?this.pathTo(u,e.at):[];
  u.intent='Stop, look, listen: out of the doorway';
 }
 return r;
};

/* ---- the outbreak's target house, and the House mode's soldier (§7.10) ----------------------------------------------
   Both missions send the section to a building by a MOVE given at the start (outbreak.js and mode-house.js mission
   hooks): in file, or one man to the stair. A section leader briefed that the house is the job does not walk into it in
   file when he gets there, and he does not wait for an order to come back by the net to tell him to clear it (in the
   outbreak's quiet a re-plan can take a minute or more to reach him): he clears it, as his section's own drill, and then
   goes on with the move. One section a house; the others go on as they were told. */
const roomsLeft=(sim     ,team     ,b     )=>b.rooms.some((r     )=>!sim.roomCleared(team,b,r));
/* The house a section moving under this MOVE has to clear now, if any: {b, key, H, purpose, goal}. */
function missionHouse(sim     ,sec     ,men     ,t     ){
 if(!t||t.type!=='MOVE'||sec.team!==0)return null;
 const O=sim.outbreak;
 if(O){
  if(!part('outbreak'))return null;
  const key=O.mission;
  if((key!=='rescue'&&key!=='demolish')||O.phase==='OUT'||(key==='rescue'&&O.gathered)||(O.M&&O.M.plugin&&O.M.plugin.task))return null;
  const b=O.target;
  if(!b||b.ruined||!b.rooms||!b.rooms.length||!b.doors)return null;
  const H=O.cqbHouse||(O.cqbHouse={b:b.id,by:null,done:false,started:false,startAt:null});
  if(H.done||(H.by&&H.by!==sec.key))return null;
  if(!roomsLeft(sim,0,b)){H.done=true;FM.stats.houseClear++;return null;}
  /* The move is to the house (a room of it, or the people in and round it), and he is at it. */
  if(!H.started){
   if(!inBox(t.at,b,FM.house.near))return null;
   const L=sim.sectionLeader?sim.sectionLeader(sec.key):men[0];
   if(!L||toBox(L,b)>FM.house.near)return null;
   H.started=true;H.by=sec.key;H.startAt=sim.time;
  }
  return{b,H,key:'house:'+b.id,purpose:key,goal:null};
 }
 if(sim.scenario==='house'&&sim.houseExit){
  if(!part('houseMode')||!sim.cqbTakeBuilding||sim.cqbTakeBuilding.cqbStub)return null;
  const b=(sim.buildings||[])[0];
  const H=sim.cqbHouseRun||(sim.cqbHouseRun={done:false,read:false,b:b?b.id:null});
  if(H.done||!b)return null;
  /* (House 6.7.4, S.cqbAloneModel) ...if his own book lets a man clear alone. The playbooks say whether one may
     (`alone`); modern infantry's is false, a fire team of up to four, and the House's soldier is modern infantry on every
     seed. As a section of one he went for all eight rooms: over 24 seeds he held none in nine, stood stacked on one door up
     to thirteen minutes because the stack waits for the fight round it to end and in the House it does not, and the
     herds that come as the countryside hears him (from 15 of them to as many as 124) were there before he was through.
     He makes for the stair instead and fights what he meets on the way, as a man alone does. A book that lets a man go
     alone (the townspeople's) still clears. */
  if(AL.on&&men.length===1){
   const pb=sim.cqbPlaybook?sim.cqbPlaybook(men[0]):null;
   if(pb&&pb.book.alone===false){H.done=true;H.alone=pb.key;AL.stats.alone++;return null;}
  }
  if(!b.rooms&&!H.read){
   H.read=true;
   const plan=planFromWalls(sim,b);
   if(plan){b.rooms=plan.rooms;b.doors=plan.doors;b.windows=plan.windows;b.kind=b.kind||'house';b.planRead=true;b._plan=null;FM.stats.housePlan++;}
  }
  if(!b.rooms||!b.rooms.length||!b.doors)return null;
  /* Out of the north door and at the stair: the stair is the job now. */
  const man=men[0];
  if(man&&Math.hypot(man.x-sim.houseExit.x,man.y-sim.houseExit.y)<6){H.done=true;return null;}
  return{b,H,key:'house:'+b.id,purpose:'reach',goal:{x:sim.houseExit.x,y:sim.houseExit.y}};
 }
 return null;
}
const baseMove=P.moveDrill;
if(baseMove)P.moveDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 const W=men.length&&this.clearBuildingDrill&&this.beginClearing?missionHouse(this,sec,men,t):null;
 if(!W)return baseMove.call(this,sec,men,teams,contact,t);
 const Q=sec.cqc;
 if(!(Q&&Q.task===W.key&&Q.b===W.b.id)){
  this.beginClearing(sec,men,W.b,W.key);
  if(W.purpose==='reach')FM.stats.houseMode++;else FM.stats.outbreakClear++;
  const lead=this.sectionLeader?this.sectionLeader(sec.key):men[0];
  this.shout?.(sec,lead||men[0],W.purpose==='reach'?'ROOM BY ROOM. EYES ON THE DOORS.':'THAT\'S THE HOUSE. WE CLEAR IT, ROOM BY ROOM.','routine');
 }
 /* No brief for these rooms: the house is hot where it is seen to be, not where the move was sent. */
 const res=sec.cqc.done?(sec.cqc.failed?'failed':true):this.clearBuildingDrill(sec,men,teams,contact,{...t,id:W.key,at:null,building:W.b.id,purpose:W.purpose,goal:W.goal});
 if(!res){sec.status=prefixed('CLEARING '+(W.b.label?W.b.label:'THE HOUSE')+': ',sec.status);return;}
 W.H.done=true;
 sec.route=null;sec.bound=null;
 return baseMove.call(this,sec,men,teams,contact,t);
};

/* A building's plan read from its walls, for one built with none (the House mode's: mode-house.js lays walls, gaps and
   sills and records no rooms). Where a man's middle can stand is worked out on a quarter-metre grid against the walls,
   sills and boards in the footprint (standing, below 1.8 m, as operations.js's blocked counts them; furniture is not a
   wall, and a table in the hall does not make two rooms of it); a cell is in a DOORWAY where
   the room left round it is under a metre either way, which is a gap of about 1.6 m or less once his own width is taken
   off; the rest falls into ROOMS, each a run of open floor. A doorway touching two rooms is a door between them, one
   touching the edge of the footprint a door to the outside. Windows are the sills and boarded panes in the outer walls.
   Room sides are put on the wall lines the building's walls stand on, as district-gen.js records its own. Nothing in the
   building changes: this describes what is there. Null if it does not read as two rooms or more with a way in. */
function planFromWalls(sim     ,b     ){
 const C=.25,R=.29,NARROW=1,X0=b.x-b.w/2,Y0=b.y-b.d/2,nx=Math.round(b.w/C),ny=Math.round(b.d/C);
 /* Walls, sills and boards — the thin things — divide a house into rooms; a table in the hall does not. */
 const objs=(sim.objects||[]).filter((o     )=>o.hp>0&&(o.z||0)<1.8&&Math.min(o.w,o.d)<=.6&&Math.abs(o.x-b.x)<b.w/2+1+o.w/2&&Math.abs(o.y-b.y)<b.d/2+1+o.d/2);
 const free=new Uint8Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const x=X0+(i+.5)*C,y=Y0+(j+.5)*C;let ok=1;
  for(const o of objs)if(Math.abs(x-o.x)<o.w/2+R&&Math.abs(y-o.y)<o.d/2+R){ok=0;break;}
  free[j*nx+i]=ok;
 }
 /* Open floor each way through a cell. */
 const hr=new Uint16Array(nx*ny),vr=new Uint16Array(nx*ny);
 for(let j=0;j<ny;j++){let i=0;while(i<nx){if(!free[j*nx+i]){i++;continue;}let k=i;while(k<nx&&free[j*nx+k])k++;for(let q=i;q<k;q++)hr[j*nx+q]=k-i;i=k;}}
 for(let i=0;i<nx;i++){let j=0;while(j<ny){if(!free[j*nx+i]){j++;continue;}let k=j;while(k<ny&&free[k*nx+i])k++;for(let q=j;q<k;q++)vr[q*nx+i]=k-j;j=k;}}
 const narrow=(c     )=>free[c]&&Math.min(hr[c],vr[c])*C<=NARROW;
 /* Rooms: open floor that is not doorway, joined side to side. */
 const region=new Int32Array(nx*ny).fill(-1),cells=[];
 for(let c=0;c<nx*ny;c++){
  if(!free[c]||narrow(c)||region[c]>=0)continue;
  const id=cells.length,list=[c];region[c]=id;
  for(let q=0;q<list.length;q++){const a=list[q],i=a%nx,j=(a-i)/nx;
   for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=nx||jj>=ny)continue;const n=jj*nx+ii;
    if(free[n]&&!narrow(n)&&region[n]<0){region[n]=id;list.push(n);}}}
  cells.push(list);
 }
 /* A scrap of floor smaller than a man can turn in is part of the doorway it hangs off. */
 const keep=cells.map(l=>l.length*C*C>=1);
 /* The wall lines: where the building's thin walls stand. */
 const vx       =[],hy       =[];
 for(const o of objs){if(Math.min(o.w,o.d)>.6)continue;if(o.w<=o.d)vx.push(o.x);else hy.push(o.y);}
 const snap=(v     ,lines     )=>{let best=v,bd=.5;for(const l of lines){const d=Math.abs(l-v);if(d<bd){bd=d;best=l;}}return Math.round(best*100)/100;};
 const rooms       =[],roomOf=new Map();
 cells.forEach((l,id)=>{
  if(!keep[id])return;
  let i0=nx,i1=0,j0=ny,j1=0;for(const c of l){const i=c%nx,j=(c-i)/nx;if(i<i0)i0=i;if(i>i1)i1=i;if(j<j0)j0=j;if(j>j1)j1=j;}
  const r     ={id:rooms.length,x0:snap(X0+i0*C-R-.21,vx),y0:snap(Y0+j0*C-R-.21,hy),x1:snap(X0+(i1+1)*C+R+.21,vx),y1:snap(Y0+(j1+1)*C+R+.21,hy),roof:true};
  const w=r.x1-r.x0,d=r.y1-r.y0;
  r.kind=Math.max(w,d)>=2.5*Math.min(w,d)&&Math.min(w,d)<6?'corridor':'room';
  r.cx=(r.x0+r.x1)/2;r.cy=(r.y0+r.y1)/2;r.area=Math.max(1,(w-1)*(d-1));
  roomOf.set(id,r.id);rooms.push(r);
 });
 if(rooms.length<2)return null;
 /* Doorways: the doorway cells, joined; each touching two rooms is a door, one touching the footprint's edge and a room is
    a way in. */
 const seen=new Uint8Array(nx*ny),doors=[];
 const isDoorCell=(c     )=>free[c]&&(narrow(c)||(region[c]>=0&&!keep[region[c]]));
 for(let c=0;c<nx*ny;c++){
  if(seen[c]||!isDoorCell(c))continue;
  const list=[c];seen[c]=1;const touch=new Set();let edge=false;
  for(let q=0;q<list.length;q++){const a=list[q],i=a%nx,j=(a-i)/nx;
   if(i===0||j===0||i===nx-1||j===ny-1)edge=true;
   for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=nx||jj>=ny)continue;const n=jj*nx+ii;
    if(!free[n])continue;
    if(isDoorCell(n)){if(!seen[n]){seen[n]=1;list.push(n);}}
    else if(region[n]>=0&&roomOf.has(region[n]))touch.add(roomOf.get(region[n]));}}
  const rs     =[...touch].sort((a     ,b     )=>a-b);
  const pts=list.map(a=>{const i=a%nx;return{x:X0+(i+.5)*C,y:Y0+((a-i)/nx+.5)*C};});
  const span=(f     )=>{let lo=Infinity,hi=-Infinity;for(const p of pts){const v=f(p);if(v<lo)lo=v;if(v>hi)hi=v;}return[lo,hi];};
  if(edge&&rs.length>=1){
   /* Which side of the footprint, and where along it. */
   const r     =rooms[rs[0]],side=[[Math.abs(span((p     )=>p.x)[0]-X0),'w'],[Math.abs(X0+b.w-span((p     )=>p.x)[1]),'e'],[Math.abs(span((p     )=>p.y)[0]-Y0),'n'],[Math.abs(Y0+b.d-span((p     )=>p.y)[1]),'s']].sort((a     ,c     )=>a[0]-c[0])[0][1];
   const vert=side==='w'||side==='e',line=side==='w'?X0:side==='e'?X0+b.w:side==='n'?Y0:Y0+b.d;
   const near=pts.filter(p=>Math.abs((vert?p.x:p.y)-line)<1);const at=(near.length?near:pts).reduce((s,p)=>s+(vert?p.y:p.x),0)/(near.length||pts.length);
   const [lo,hi]=span((p     )=>vert?p.y:p.x);
   doors.push({axis:vert?'v':'h',x:Math.round((vert?line:at)*100)/100,y:Math.round((vert?at:line)*100)/100,w:Math.round(Math.min(2,hi-lo+C+2*R)*100)/100,rooms:[r.id,-1],exterior:true});
   continue;
  }
  for(let a=0;a<rs.length;a++)for(let z=a+1;z<rs.length;z++){
   const A     =rooms[rs[a]],B     =rooms[rs[z]];
   let axis=null,line=0;
   if(Math.abs(A.x1-B.x0)<.6||Math.abs(B.x1-A.x0)<.6){axis='v';line=Math.abs(A.x1-B.x0)<.6?(A.x1+B.x0)/2:(B.x1+A.x0)/2;}
   else if(Math.abs(A.y1-B.y0)<.6||Math.abs(B.y1-A.y0)<.6){axis='h';line=Math.abs(A.y1-B.y0)<.6?(A.y1+B.y0)/2:(B.y1+A.y0)/2;}
   if(!axis)continue;
   const near=pts.filter(p=>Math.abs((axis==='v'?p.x:p.y)-line)<.6);if(!near.length)continue;
   const along=near.map(p=>axis==='v'?p.y:p.x),at=along.reduce((s,v)=>s+v,0)/along.length;
   const w=Math.max(...along)-Math.min(...along)+C+2*R;
   doors.push({axis,x:Math.round((axis==='v'?line:at)*100)/100,y:Math.round((axis==='v'?at:line)*100)/100,w:Math.round(Math.min(2,w)*100)/100,rooms:[A.id,B.id],exterior:false});
  }
 }
 if(!doors.some(d=>d.exterior))return null;
 /* Windows: sills and boarded panes standing in the outer walls. */
 const windows=[];
 for(const o of objs){
  if(Math.min(o.w,o.d)>.6)continue;
  const low=(o.z||0)<.1&&o.h<1.3,boarded=o.material==='wood'&&o.h>=2.5&&Math.max(o.w,o.d)<=2;
  if(!low&&!boarded)continue;
  const vert=o.w<=o.d,onWall=vert?Math.min(Math.abs(o.x-X0),Math.abs(o.x-X0-b.w))<.3:Math.min(Math.abs(o.y-Y0),Math.abs(o.y-Y0-b.d))<.3;
  if(!onWall)continue;
  const inX=vert?(o.x<b.x?o.x+.8:o.x-.8):o.x,inY=vert?o.y:(o.y<b.y?o.y+.8:o.y-.8);
  const r     =rooms.find(q=>inX>q.x0&&inX<q.x1&&inY>q.y0&&inY<q.y1);
  if(r)windows.push({axis:vert?'v':'h',x:Math.round(o.x*100)/100,y:Math.round(o.y*100)/100,room:r.id,boarded});
 }
 return{rooms,doors,windows};
}
S.cqbPlanFromWalls=(sim     ,b     )=>planFromWalls(sim,b);
})();
