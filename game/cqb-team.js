/* GENERATED from src/cqb-team.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close Quarters 2 — the team (FLOW, Stage 1; design/CQB2.md §5.1, §5.3, §5.4, §5.11, §5.12, §5.15).

   A team is any one to six men of one side asked to go through a building. In Stage 1 the teams are sections (and a
   section of one: the lone man runs the same code, owning every sector himself). The section's drill in cqc.js stays the
   phase machine the rest of the game reads (sec.cqc: pick, stack, prep, entry, clear), and each decision inside it that
   was a clock, a template or a guess is handed here when cqbFlowModel is on:

   WHO GOES (`pool`). The entry team took any man who was not treating, dragging, carrying, flat or stunned. A man with a
   broken leg crawled eighteen seconds in a doorway; a man escorting a prisoner was given "GO! GO!" from the collection
   point; and because crippled men still counted as men, the section never reached its "lost half" and fed them to the
   door (study item 5: 22% of section room episodes; those rooms went unentered 38% of the time against 14%). Now a man
   is out of the entry team if he cannot walk or fight, has broken, is on escort or guard, is going to a casualty, is
   pinned by fire that is still coming, or has nothing to fire. The lasting reasons count him as lost.

   THE ORDER THROUGH THE HOUSE (`house`). The next door was the nearest by the crow, a door the lead could not reach in
   13.75 s by the crow went on a bad list, and an empty bad list was cleared and the same door tried again: the section
   in `assault:41:defend:3:1:2` went between two doors six times in five minutes. Now the door is chosen by the way there
   (inside, room to room through what the team holds; outside, the route-finder's length for the two best), less what the
   way crosses in front of open doors onto rooms nobody has cleared, with the fight's room, the hall that posts the most
   doors and the dead-end room off the one the team is in preferred, and the door already chosen kept unless another is
   clearly better. Patience is the walk's own time by route. A team that cannot get through finds out why before it does
   anything else: men not coming (re-pick the men, not the door); no way to the door (another way into the same room);
   no way into the room (another room); nothing left (hold, "held up"). It never tries the same thing again without
   something having changed.

   Switches: S.cqbFlowModel (cqb-contract.js), its parts `pool` and `house` here. Off, cqc.js runs 6.3.4's drill to the bit. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
/* FLOW's figures (S.cqbFlowParams), kept apart from the switch table, whose fields are the parts. */
const FP=S.cqbFlowParams||(S.cqbFlowParams={});
const part=(p     )=>S.cqb2Part('cqbFlowModel',p);
Object.assign(FP,{
 /* The pool (§5.3). Pinned counts only with fire still coming: suppression this high, or a round past him this
    recently (AI2's study found pinned flags left standing for 396 s). */
 pinnedSupp:.2,pinnedRecent:5,
 /* The order through the house (§5.12), metres [E for every weight]. */
 house:{exposurePosted:3,exposureOpen:8,hot:4,circulation:3,leaf:1,commit:4,cone:.55,coneRange:7,outdoorRoutes:2},
 /* Patience by route: the walk at the close-quarters pace, and slack for the stack to form [E]. */
 patience:{speed:1.2,slack:6,share:.25,progress:1,check:3}
});

const inRoom=(r     ,p     ,m=.15)=>p.x>r.x0+m&&p.x<r.x1-m&&p.y>r.y0+m&&p.y<r.y1-m;
function frame(d     ,r     ){
 if(d.axis==='v')return{nx:Math.abs(r.x0-d.x)<.6?1:-1,ny:0,tx:0,ty:1};
 return{nx:0,ny:Math.abs(r.y0-d.y)<.6?1:-1,tx:1,ty:0};
}
S.cqbFrame=frame;
const pathLen=(from     ,path     )=>{let L=0,a=from;for(const p of path||[]){L+=Math.hypot(p.x-a.x,p.y-a.y);a=p;}return L;};
const doorKey=(d     ,r     )=>d.x+':'+d.y+':'+r.id;

/* ---- the pool (§5.3) ---------------------------------------------------------------------------------------------
   Why a man cannot be in the entry team now, or null. `lasting` reasons make him lost to the clearing (the "lost half"
   rule in cqc.js counts him); the passing ones (treating, dragging, flat, stunned, pinned, on his way to a casualty)
   only keep him out of this door. */
const LASTING=new Set(['cannot walk','cannot fight','broken','escort','guard','no rounds']);
P.cqbPoolOut=function(u     ){
 if(!u||!u.alive||u.incapacitated)return'down';
 if(u.treating!=null)return'treating';
 if(u.dragging!=null||u.carryingFor!=null)return'carrying';
 if(u.downUntil>this.time)return'flat';
 if(u.stunUntil>this.time)return'stunned';
 const I=u.injury||null;
 if(I&&I.mobility&&I.mobility!=='walk')return'cannot walk';
 if(I&&I.canFight===false)return'cannot fight';
 if(u.broken)return'broken';
 if(u.escortDuty)return'escort';
 if(u.guardDuty!=null)return'guard';
 const e=u.errand;
 if(e&&e.until>this.time&&(e.care!=null||e.victim!=null))return'casualty';
 if(u.pinned&&((u.suppression||0)>FP.pinnedSupp||this.time-(u.nearMissAt??-99)<FP.pinnedRecent))return'pinned';
 if((u.rounds||0)<=0&&!((u.reserveRounds||0)>0)&&!(Array.isArray(u.magazines)&&u.magazines.some((m     )=>m&&m.rounds>0)))return'no rounds';
 return null;
};
P.cqbPoolLost=function(u     ){const w=this.cqbPoolOut(u);return!!w&&LASTING.has(w);};
S.cqbPoolLasting=LASTING;

/* ---- the building as rooms and doors --------------------------------------------------------------------------------
   The plan as a graph for the order through the house: for each room its doors, and for each door the two rooms. Kept
   on the plan object (it is rebuilt when the plan is). */
function graphOf(plan     ){
 if(plan._cqbGraph)return plan._cqbGraph;
 const byId=new Map(plan.rooms.map((r     )=>[r.id,r])),doorsOf=new Map(plan.rooms.map((r     )=>[r.id,[]]));
 for(const d of plan.doors)for(const id of d.rooms)if(id>=0&&doorsOf.has(id))(doorsOf.get(id)       ).push(d);
 return plan._cqbGraph={byId,doorsOf};
}
P.cqbRoomGraph=function(b     ){const plan=this.planOf(b);return plan?graphOf(plan):null;};

/* From the team inside, through the rooms it holds: the length of the way from `from` (a point in a held room) to the
   near side of each door of the held rooms, door to door in straight lines, Dijkstra over the doors (a few dozen at most).
   `held`: cleared, or held and not cleared (D3: the hall left held while the rooms off it are taken). */
function insideRoutes(sim     ,b     ,plan     ,team     ,from     ,held     ){
 const G=graphOf(plan);
 const start=plan.rooms.find((r     )=>inRoom(r,from,-.2));
 const D=new Map();               // door -> metres
 if(!start||!held(start))return{D,start:null};
 const heap=[];                   // [metres, door, room the man is in when he reaches it]
 for(const d of G.doorsOf.get(start.id)||[])heap.push([Math.hypot(d.x-from.x,d.y-from.y),d,start]);
 while(heap.length){
  let k=0;for(let i=1;i<heap.length;i++)if(heap[i][0]<heap[k][0])k=i;
  const [m,d,room]     =heap.splice(k,1)[0];
  if(D.has(d))continue;
  D.set(d,m);
  /* Through it into the room on its far side, if that room is held: its other doors are reachable. */
  const other     =d.rooms[0]===room.id?d.rooms[1]:d.rooms[0];
  const ro     =other>=0?G.byId.get(other):null;
  if(!held(ro))continue;
  for(const e of G.doorsOf.get(ro.id)||[]       )if(e!==d&&!D.has(e))heap.push([m+Math.hypot(e.x-d.x,e.y-d.y),e,ro]);
 }
 return{D,start};
}

/* The doorways a straight walk from a to b passes in front of: openings onto rooms not cleared (or outside, when the
   team has reason to think somebody is out there), within the cone a man deep in the next room sees out of. */
function conesCrossed(sim     ,threats     ,a     ,b     ){
 const H=FP.house,out=[];
 for(const t of threats){
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/.5));
  for(let k=0;k<=n;k++){
   const p={x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n},dx=p.x-t.x,dy=p.y-t.y,dd=Math.hypot(dx,dy)||1;
   if(dd<H.coneRange&&(dx*t.nx+dy*t.ny)/dd>H.cone){out.push(t);break;}
  }
 }
 return out;
}
/* Openings off the rooms the team holds that lead to rooms it does not, faced out of the held room, that nobody of
   the team is watching: a doorway a mate in the room has his eyes and weapon on (he called it, or his point covers it)
   is held, and walking past it is not walking past an open door. */
function heldThreats(sim     ,b     ,plan     ,team     ,watchers     ,ours     ){
 const G=graphOf(plan),out=[];
 for(const d of plan.doors){
  const [ia,ib]=d.rooms,ra=G.byId.get(ia),rb=ib>=0?G.byId.get(ib):null;
  for(const [mine,theirs] of [[ra,rb],[rb,ra]]){
   if(!mine||!ours(mine))continue;
   if(!theirs||sim.roomCleared(team,b,theirs))continue;
   const F=frame(d,mine);
   const held=(watchers||[]).some((w     )=>inRoom(mine,w,-.1)&&Math.hypot(w.x-d.x,w.y-d.y)<8&&
    !sim.ray({x:w.x,y:w.y,z:1.5},{x:d.x+F.nx*.3,y:d.y+F.ny*.3,z:1.2}));
   if(held)continue;
   out.push({x:d.x,y:d.y,nx:F.nx,ny:F.ny,door:d,room:theirs});   // the cone: out of the uncleared room into ours
  }
 }
 return out;
}
/* The windows of rooms not cleared, faced out: an outdoor leg past one is a walk in front of an opening onto space
   nobody has cleared, the same as a doorway inside. */
function windowThreats(sim     ,b     ,plan     ,team     ){
 const G=graphOf(plan),out=[];
 for(const w of plan.windows||[]){
  const r=G.byId.get(w.room);if(!r||sim.roomCleared(team,b,r))continue;
  const F=frame({axis:w.axis,x:w.x,y:w.y},r);
  out.push({x:w.x,y:w.y,nx:-F.nx,ny:-F.ny,window:w,room:r});
 }
 return out;
}

/* ---- the next door (§5.12) ----------------------------------------------------------------------------------------
   route + exposure − hot − circulation − leaf − commit, in metres; the lowest wins. Returns {door, into, from, score,
   route, why} or null (nothing left that can be reached: the caller decides between "held up" and "building clear"). */
P.cqbNextDoor=function(sec     ,men     ,b     ){
 const plan=this.planOf(b),team=sec.team,Q=sec.cqc,H=FP.house,G=graphOf(plan);
 const cleared=(r     )=>r&&this.roomCleared(team,b,r);
 /* Rooms left held, not cleared (D3, cqb-door.js): the team stands in them and goes on from them, and they are not
    counted clear. One is gone back into when something has changed since it was held (a room cleared since), and then
    first when every room off it has been cleared (what it was held on), else only when nothing else is left: never the
    same failure twice without a change. */
 const HELD=Q&&Q.held&&Q.held.size?Q.held:null;
 const heldR=(r     )=>!!(r&&HELD&&HELD.has(r.id)),base=(r     )=>cleared(r)||heldR(r);
 const nCleared=HELD?plan.rooms.filter(cleared).length:0;
 const changed=(r     )=>HELD.get(r.id).n<nCleared;
 const around=(r     )=>(G.doorsOf.get(r.id)||[]).every((e     )=>{const o=e.rooms[0]===r.id?e.rooms[1]:e.rooms[0];const ro=o>=0?G.byId.get(o):null;return !ro||cleared(ro);});
 const c=men.length?{x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length}:{x:b.x,y:b.y};
 /* From where a man actually is: the centre of a section can be inside a wall. */
 const lead=men.length?[...men].sort((a,b2)=>dist(a,c)-dist(b2,c))[0]:null;
 const at=lead?{x:lead.x,y:lead.y}:c;
 const fails=Q&&Q.fails||[];
 const sig=this.cqbFailSig(sec,men,b);
 const failed=(d     ,into     ,why      )=>fails.some((f     )=>f.sig===sig&&(f.why==='room'?f.room===into.id:f.key===doorKey(d,into)));
 const inside=insideRoutes(this,b,plan,team,at,base);
 const all=this.sectionMembers(sec.key);
 const threats=heldThreats(this,b,plan,team,all,base);
 const wins=windowThreats(this,b,plan,team);
 /* Men who could be posted on an opening the way passes: those not in the entry team (support), and the entry team's
    own beyond the two who go first. */
 const spare=Math.max(0,all.length-Math.min(2,men.length));
 const cands       =[];
 const gather=(lastResort     )=>{
  for(const d of plan.doors){
   const [ia,ib]=d.rooms,ra=G.byId.get(ia),rb=ib>=0?G.byId.get(ib):null;
   for(const [into,from] of [[ra,rb],[rb,ra]]){
    if(!into||cleared(into))continue;
    if(heldR(into)&&!(changed(into)&&(lastResort||around(into))))continue;
    if(!heldR(into)&&lastResort)continue;
    if(from?!base(from):!d.exterior)continue;
    if(failed(d,into))continue;
    cands.push({door:d,into,from:from||null});
   }
  }
 };
 gather(false);
 if(!cands.length&&HELD)gather(true);
 if(!cands.length)return null;
 /* The way there. Inside, through what the team holds. Outside (or into the building from outside), the route-finder's
    own length, for the two best by the crow; the rest are not doors until those two have failed (never the crow's line). */
 const proxy={x:Math.round(at.x),y:Math.round(at.y),team,memory:lead&&lead.memory};
 const outside=[];
 for(const q of cands){
  const F=frame(q.door,q.into);
  q.near=q.from?this.floorIn(q.from,{x:q.door.x-F.nx,y:q.door.y-F.ny}):this.standable({x:q.door.x-F.nx*1.2,y:q.door.y-F.ny*1.2});
  if(q.from&&inside.D.has(q.door)){q.route=inside.D.get(q.door);q.path=null;q.legs=true;}
  else outside.push(q);
 }
 outside.sort((a,b2)=>Math.hypot(a.near.x-at.x,a.near.y-at.y)-Math.hypot(b2.near.x-at.x,b2.near.y-at.y));
 const cache=Q?(Q.routeCache??=new Map()):new Map();
 let tried=0;
 for(const q of outside){
  if(tried>=H.outdoorRoutes){q.route=null;continue;}
  const key=q.door.x+':'+q.door.y+':'+q.into.id+'@'+proxy.x+','+proxy.y+':'+this.gridVersion;
  let L=cache.get(key);
  if(L===undefined){
   const near=Math.hypot(q.near.x-proxy.x,q.near.y-proxy.y)<2;
   const path=near?[q.near]:this.pathTo(proxy,q.near);
   if(path&&path.length){
    /* The windows of uncleared rooms the way passes in front of, leg by leg. */
    let a=proxy;const hit=new Set();
    for(const p of path){for(const t of conesCrossed(this,wins,a,p))hit.add(t);a=p;}
    L={len:pathLen(proxy,path),wins:hit.size};
   }else L=null;
   if(cache.size>64)cache.clear();
   cache.set(key,L);
  }
  q.route=L?L.len:null;q.wins=L?L.wins:0;tried++;
 }
 let best=null;
 for(const q of cands){
  if(q.route==null)continue;
  let exposure=0,n=0;
  /* What the way passes in front of: inside, the straight leg from the team to the door, past doorways nobody watches;
     outside, the windows of rooms nobody has cleared. Each is a post if there is a man for it, and a risk if not. */
  if(q.legs&&threats.length)n=conesCrossed(this,threats.filter(t=>t.door!==q.door),at,q.near).length;
  else if(!q.legs)n=q.wins||0;
  for(let i=0;i<n;i++)exposure+=i<spare?H.exposurePosted:H.exposureOpen;
  const hot=this.roomHot(sec,b,q.into)?H.hot:0;
  const nd=(G.doorsOf.get(q.into.id)||[]).length;
  const circ=q.into.kind==='corridor'||q.into.kind==='hall'&&nd>=3?H.circulation:0;
  const leaf=q.from&&nd===1&&inRoom(q.from,at,-.2)?H.leaf:0;
  const commit=Q&&Q.commit&&Q.commit.key===doorKey(q.door,q.into)?H.commit:0;
  /* REACH (a goal: the House mode's stair): the rooms on the way to it first, by how far the room is from it. */
  const toward=Q&&Q.goal?Math.hypot((q.into.cx??(q.into.x0+q.into.x1)/2)-Q.goal.x,(q.into.cy??(q.into.y0+q.into.y1)/2)-Q.goal.y):0;
  const s=q.route+exposure-hot-circ-leaf-commit+toward;
  if(this._cqbDebug)this._cqbDebug.push({door:q.door.x+','+q.door.y,into:q.into.id,from:q.from&&q.from.id,route:+q.route.toFixed(1),inside:!!q.legs,n,exposure,hot,circ,leaf,commit,s:+s.toFixed(1),at:at.x.toFixed(1)+','+at.y.toFixed(1)});
  if(!best||s<best.score)best={door:q.door,into:q.into,from:q.from,score:s,route:q.route,
   why:(hot?'the fight is there':circ?'the hall posts the most doors':leaf?'a dead end off this room':commit?'kept':'the nearest by the way there')};
 }
 if(!best&&outside.length&&tried<outside.length){
  /* The two best by the crow had no way to them: the next two. */
  for(const q of outside.slice(0,tried))fails.push({key:doorKey(q.door,q.into),why:'door',room:q.into.id,sig,t:this.time});
  if(Q)Q.fails=fails;
  return this.cqbNextDoor(sec,men,b);
 }
 if(best&&Q)Q.commit={key:doorKey(best.door,best.into),at:this.time};
 return best;
};
/* What has to change before a failure may be tried again: the men, the ground (a wall down), or the enemy's picture. */
P.cqbFailSig=function(sec     ,men     ,b     ){
 let rep=0,last=0;
 for(const r of this.sectionPicture(sec.key))if(this.time-r.time<30){rep++;if(r.time>last)last=r.time;}
 return men.map((u     )=>u.id).sort((a     ,c     )=>a-c).join('.')+'|'+this.gridVersion+'|'+rep+':'+Math.round(last);
};

/* ---- patience by route, and the diagnosis (§5.12) ---------------------------------------------------------------
   Called by cqc.js while the team is going to the door it picked. `stackAt(i)` is No. i's place. Returns null while
   the team is still coming as fast as the way allows, or what to do: {act:'team', drop:[ids]} (men not coming: re-pick
   the men), {act:'door'} (no way to this door: another way into the same room), {act:'room'} (no way into the room:
   another room), {act:'hold'} (nothing left). */
P.cqbPatience=function(sec     ,Q     ,entry     ,stackAt     ,stacked     ){
 const PT=FP.patience,now=this.time;
 if(stacked||!entry.length)return null;
 const near=(u     ,i     )=>dist(u,stackAt(i))<2.4;
 /* The expected arrival, from the way there at the close-quarters walk, with slack; set when the door was picked. */
 if(Q.eta==null){
  const lead=entry[0],route=Q.target&&Q.target.route!=null?Q.target.route:dist(lead,stackAt(0));
  Q.eta=now+route/PT.speed*(1+PT.share)+PT.slack;Q.progressAt=now;Q.left=route;
 }
 if(now<Q.eta)return null;
 /* Due. Before anything else: is the lead still getting nearer by the way there? A walk round by the street is a walk,
    not a failure: the patience runs on from where he is. */
 if(now-(Q.checkAt||-99)<PT.check)return null;
 Q.checkAt=now;
 const lead=entry[0],first2=entry.slice(0,2);
 if(first2.every(near))return null;
 const proxy={x:Math.round(lead.x),y:Math.round(lead.y),team:lead.team,memory:lead.memory};
 const path=dist(lead,stackAt(0))<2?[stackAt(0)]:this.pathTo(proxy,stackAt(0));
 const left=path&&path.length?pathLen(proxy,path):null;
 if(left!=null&&Q.left!=null&&Q.left-left>PT.progress){Q.left=left;Q.eta=now+left/PT.speed*(1+PT.share)+PT.slack*.5;return null;}
 /* 1. Men not coming: somebody of the first two is there, or could be, and another is not moving to it. Re-pick the men. */
 const stuck=first2.filter((u     ,i     )=>!near(u,i)&&!((u._speed||0)>.3&&u.path&&u.path.length));
 if(left!=null&&stuck.length&&stuck.length<entry.length)return{act:'team',drop:stuck.map((u     )=>u.id),why:'men not coming'};
 /* 2. No way to this door: another way into the same room. 3. None into the room: another room. */
 if(left==null){
  const plan=this.planOf(this.buildings[Q.b]),G=graphOf(plan),into=Q.target.into;
  const others=(G.doorsOf.get(into.id)||[]).filter((d     )=>d!==Q.target.door);
  return others.length?{act:'door',why:'no way to the door'}:{act:'room',why:'no way into the room'};
 }
 /* He is on a way to it and getting no nearer: the way is not a way (a fight across it, a jam). Another door into the room. */
 Q.left=left;
 return{act:'door',why:'no progress to the door'};
};

/* ==== the team (§5.1, `team`) =====================================================================================
   The record a team keeps, on the battle (sim.cqbTeams) and on each man (u.cqbt.team). In Stage 1 a section that starts
   clearing a building is a team, and a section of one is a team of one. The record holds who is in it and who leads, the
   building, the state the caller reads (MOVING, STACKED, ENTERING, IN, DOMINATED, CLEAR, HELD UP, DONE, FAILED), the roles
   at the door (number, side, rank, point), its posts, its last calls, and a log for each room of where the seconds went. */
Object.assign(FP,{teamLog:24,teamIdle:5});
/* A team nobody drives any more ends (the merge): a section re-tasked mid-clearing (the company's DEFEND, the rescue's
   people found and the move to the aircraft) left its team STACKED, and its men in SEE's clearing tier while they walked
   away. clearBuildingDrill marks T.drivenAt each think; a team not driven for FP.teamIdle [E] s is ended and its men are
   their section's again. */
if(S.onStepStart)S.onStepStart('cqb-team-idle',function(         ){
 const L=this.cqbTeams;if(!L||!L.length||!part('team'))return;
 if(this.time<(this._cqbIdleNext||0))return;this._cqbIdleNext=this.time+1;
 for(const T of L.slice())if(this.time-(T.drivenAt??T.since??this.time)>FP.teamIdle){this.cqbEmit?.('cqb:state',T.id,{state:'DONE',why:'not driven'});this.cqbTeamEnd(T,'idle');}
});
P.cqbTeamMake=function(men     ,by     ,opts     ){
 if(!part('team'))return null;
 opts=opts||{};
 const list=(this.cqbTeams||(this.cqbTeams=[]));
 const id=(this._cqbTeamN=(this._cqbTeamN||0)+1);
 const node=by&&by.key&&this.commandNet&&this.commandNet.squads?this.commandNet.squads[by.key]:null;
 const lead=men.find((u     )=>node&&u.id===node.leader)||men[0]||null;
 const T={id,side:men[0]?men[0].team:by&&by.team,sec:by&&by.key!=null?by.key:null,men:men.map((u     )=>u.id),leader:lead?lead.id:null,
  mode:opts.mode||'CLEAR',b:opts.b??null,goal:opts.goal||null,state:'MOVING',since:this.time,door:null,roles:{},posts:[],
  log:[],room:null,lost:[],made:this.time};
 list.push(T);
 for(const u of men){const c=u.cqbt||(u.cqbt=S.cqbtMake());c.team=id;}
 this.cqbEmit?.('cqb:team',id,{sec:T.sec,men:T.men.slice(),b:T.b});
 return T;
};
P.cqbTeamById=function(id     ){const L=this.cqbTeams;if(!L||id==null)return null;for(const T of L)if(T.id===id)return T;return null;};
/* The section's team, made when it starts clearing and kept in step with the section's men (a man who joins is in it, a
   man who has gone is not). */
P.cqbTeamFor=function(sec     ,men     ,b     ){
 if(!part('team')||!sec||!sec.cqc)return null;
 const Q=sec.cqc;
 let T=Q.team!=null?this.cqbTeamById(Q.team):null;
 if(!T){T=this.cqbTeamMake(men,sec,{b:b.id,mode:'CLEAR'});if(!T)return null;Q.team=T.id;Q.log={};}
 const ids=men.map((u     )=>u.id);
 if(ids.length!==T.men.length||ids.some((id     ,i     )=>T.men[i]!==id)){
  for(const id of T.men)if(!ids.includes(id)){const u=this.unitById?this.unitById(id):this.units[id];if(u&&u.cqbt&&u.cqbt.team===T.id)u.cqbt.team=null;}
  for(const u of men){const c=u.cqbt||(u.cqbt=S.cqbtMake());c.team=T.id;}
  T.men=ids;
  if(!ids.includes(T.leader)){const node=this.commandNet&&this.commandNet.squads?this.commandNet.squads[sec.key]:null;T.leader=ids.includes(node&&node.leader)?node.leader:ids[0]??null;}
 }
 return T;
};
/* The entry point for a whole building (§5.1). In Stage 1 the teams that take buildings are sections (a section of
   one is the House mode's soldier): the section begins clearing `b` under the task key given (or its own), and its
   drill (cqc.js clearDrill / clearBuildingDrill) carries it out; opts.goal makes it REACH in its Stage 1 form (done when
   the room the goal is in is held). Police, townspeople and Bring-in come in Stage 2 (their driver): for them, false,
   the contract's answer. Returns true when the section has it. */
P.cqbTakeBuilding=function(team     ,b     ,opts     ){
 if(!part('team')||!b)return false;
 opts=opts||{};
 const A=this.sectionAI||{};
 let sec=null;
 if(typeof team==='string')sec=A[team]||null;
 else if(Array.isArray(team))sec=team[0]&&team[0].squad!=null?this.sectionState(team[0].squad):null;
 else if(team&&team.sec!=null)sec=A[team.sec]||null;
 else if(team&&team.key!=null&&A[team.key]===team)sec=team;
 if(!sec)return false;
 const men=this.sectionMembers(sec.key);if(!men.length)return false;
 const key=opts.key||('take:'+b.id+':'+(opts.purpose||opts.mode||'clear'));
 if(!sec.cqc||sec.cqc.task!==key||sec.cqc.b!==b.id)this.beginClearing(sec,men,b,key);
 if(opts.goal)sec.cqc.goal={x:opts.goal.x,y:opts.goal.y};
 if(opts.purpose)sec.cqc.purpose=opts.purpose;
 return true;
};
/* The phase the drill is in, as the team's state for any caller. */
const STATE     ={pick:'MOVING',stack:'STACKED',prep:'STACKED',entry:'ENTERING',clear:'IN',stalled:'HELD UP'};
P.cqbTeamState=function(T     ,Q     ,dominated     ){
 if(!T)return;
 const s=Q.done?(Q.failed?'FAILED':'DONE'):dominated?'DOMINATED':STATE[Q.phase]||'MOVING';
 if(s!==T.state){T.state=s;T.since=this.time;this.cqbEmit?.('cqb:state',T.id,{state:s});}
};
/* The end of a team: its men are their section's again (their shouts go back on the net). */
P.cqbTeamEnd=function(T     ,why     ){
 if(!T)return;
 for(const id of T.men){const u=this.unitById?this.unitById(id):this.units[id];if(u&&u.cqbt&&u.cqbt.team===T.id){u.cqbt.team=null;u._vCap=null;}}
 T.state=why==='failed'?'FAILED':'DONE';T.ended=this.time;
 const L=this.cqbTeams;if(L){const i=L.indexOf(T);if(i>=0)L.splice(i,1);}
};
/* Where the seconds went, room by room (M12): the time in each phase, the stalls with their reasons, the calls. */
P.cqbTeamLog=function(T     ,Q     ,what     ,data     ){
 if(!T)return;
 const key=Q.target?Q.target.door.x+','+Q.target.door.y+'>'+Q.target.into.id:'-';
 let row=T.log.length?T.log[T.log.length-1]:null;
 if(!row||row.key!==key){row={key,from:this.time,phases:{},stalls:[],calls:[],men:(Q.entry||[]).slice()};T.log.push(row);if(T.log.length>FP.teamLog)T.log.shift();}
 if(what==='phase'){const p=row.phases;p[data.from]=(p[data.from]||0)+data.secs;}
 else if(what==='stall')row.stalls.push({t:Math.round(this.time*10)/10,...data});
 else if(what==='call')row.calls.push({t:Math.round(this.time*10)/10,w:data});
};

/* ==== numbers by position (§5.4, `numbers`, `rotate`) =================================================================
   At each door the leader gives out numbers 1..n by the least total way from each man to each place in the stack, with
   what each man is costed in metres [E for every weight]: the leader as No. 1 (+3 m: he is No. 2 or 3, to see and decide);
   a heavy weapon at the front (+10 m); and, with `rotate`, the state each man is in, so that a fresher man leads: his legs
   (u.fatigue, 6 m at the most), his heart (arousal over 115 bpm, 4 m at 175), his magazine (less than one costs him a place
   at the back), and a wound to an arm (slower hands). A leader who does not weigh these (FORCES' `size`, A low) sends the
   same man first every time, until he is spent: the doctrine's room-30 problem, from the model. Brute force over the
   orders (24 for four men). */
Object.assign(FP,{numbers:{leader:3,heavy:10,fatigue:6,heart:4,heartFrom:115,heartSpan:60,rounds:8,arm:2,routeNear:6}});
function perms(n     ){const out       =[];const a=[...Array(n).keys()];const go=(k     )=>{if(k===n){out.push(a.slice());return;}for(let i=k;i<n;i++){[a[k],a[i]]=[a[i],a[k]];go(k+1);[a[k],a[i]]=[a[i],a[k]];}};go(0);return out;}
const PERMS=[[],[[0]],perms(2),perms(3),perms(4),perms(5)];
P.cqbNumbers=function(T     ,Q     ,entry     ,places     ,leaderId     ){
 const n=entry.length;if(n<2||n>5||!places||places.length<n)return entry;
 const N=FP.numbers,A=this.cqbAvail(this.unitById?this.unitById(leaderId)??entry[0]:entry[0],'size');
 const rotate=part('rotate');
 /* The way from each man to the door, once (his route length where the crow would cross a wall). */
 const d0=places[0];
 const way=entry.map((u     )=>{
  const c=Math.hypot(u.x-d0.x,u.y-d0.y);
  if(c<N.routeNear&&this.clearLine({x:u.x,y:u.y},d0))return{c,extra:0};
  const path=this.pathTo({x:Math.round(u.x),y:Math.round(u.y),team:u.team,memory:u.memory},d0);
  return{c,extra:path&&path.length?Math.max(0,pathLen(u,path)-c):20};
 });
 const cost=(u     ,i     ,k     )=>{
  const p=places[k];
  let m=Math.hypot(u.x-p.x,u.y-p.y)+way[i].extra;
  if(k===0&&u.id===leaderId)m+=N.leader*A;
  if(k<2&&(u.weapon==='MG'||u.weapon==='AT'||u.weapon==='MARKSMAN'))m+=N.heavy*A;
  if(rotate){
   const front=k===0?1:k===1?.8:k===2?.4:0;
   m+=front*A*(N.fatigue*clamp(u.fatigue||0,0,1)+N.heart*clamp(((this.arousalBpm?this.arousalBpm(u):u.bpm||0)-N.heartFrom)/N.heartSpan,0,1));
   const w=this.weaponSpec?this.weaponSpec(u):null,mag=w&&w.magazine||30;
   if((u.rounds||0)<mag*.34)m+=N.rounds*A*(n-1-k)/Math.max(1,n-1);
   const I=u.injury;if(I&&I.limbs)m+=front*A*N.arm*clamp((I.limbs.lArm||0)+(I.limbs.rArm||0),0,2);
  }
  /* The player as No. 1 who has not gone: after 6 s the leader gives the point to somebody else (§5.4). */
  if(k===0&&u.possessed&&Q.playerHeldAt!=null&&this.time-Q.playerHeldAt>6)m+=100;
  return m;
 };
 let best=null,bc=Infinity;
 for(const p of PERMS[n]){let s=0;for(let k=0;k<n;k++){s+=cost(entry[p[k]],p[k],k);if(s>=bc)break;}if(s<bc){bc=s;best=p;}}
 return best?best.map((i     )=>entry[i]):entry;
};

/* ==== how many go in (§5.3, `size`) ================================================================================
   The room's capacity: SEE's (the points that each add at least a tenth of the room's danger), or, until SEE's file is
   in or with coverage off, the doctrine's table by the room's size: a closet one man from the threshold; under 14 m^2 two
   (a 3 x 4 m room); under 22 m^2 three (4 x 5 m); over that four [D/E, FLOW's table]. The leader's wanted count mixes it
   with everybody, by his `size` availability: a drilled leader sends what the room takes, up to the playbook's four; an
   untrained one sends everybody. He knows the capacity only if the stack and the door have shown him 60% or more of the
   room [E]; otherwise he plans four, and No. 1 or No. 2 calls "SHORT ROOM!" from his point. */
Object.assign(FP,{size:{closet:1.8,closetArea:4.5,two:14,three:22,max:4,known:.6,sample:1}});
P.cqbRoomCapacity=function(T     ,b     ,r     ){
 const c=this.coverCapacity&&!this.coverCapacity.cqbStub?this.coverCapacity(T,b,r):null;
 const n=typeof c==='number'?c:c&&c.n;
 const Z=FP.size,w=r.x1-r.x0,d=r.y1-r.y0,a=w*d;
 const closet=Math.min(w,d)<Z.closet||a<Z.closetArea;
 /* SEE's count is of points that each SEE a tenth of the danger more; one man cannot watch two hard corners at once, so
    outside a closet the first two always go in (doctrine: Nos. 1 and 2 enter every room; FM 3-06.11) and SEE's reading
    adds to that. The merge found SEE's count giving one man for a bare 8 x 8 m room, who then could not both cover the
    unarmed figure and search. */
 if(n!=null&&n>0)return closet?n:Math.max(2,n);
 return closet?1:a<Z.two?2:a<Z.three?3:4;
};
/* The share of the room the stack and the doorway show from outside, from the two front places of the stack. */
P.cqbSeenFromDoor=function(b     ,r     ,d     ,F     ,front     ){
 const Z=FP.size,pts=[];
 for(let x=r.x0+.5;x<=r.x1-.5;x+=Z.sample)for(let y=r.y0+.5;y<=r.y1-.5;y+=Z.sample)if(!this.blocked(x,y,.28))pts.push({x,y});
 if(!pts.length)return 1;
 const eyes=[{x:d.x-F.nx*.6,y:d.y-F.ny*.6},...(front||[])];
 let n=0;for(const q of pts)if(eyes.some(e=>!this.ray({x:e.x,y:e.y,z:1.55},{x:q.x,y:q.y,z:1})))n++;
 return n/pts.length;
};
P.cqbTeamSize=function(T     ,b     ,r     ,d     ,pool     ,leader     ){
 const Z=FP.size,cap=this.cqbRoomCapacity(T,b,r);
 const F=S.cqbFrame(d,r);
 const seen=this.cqbSeenFromDoor(b,r,d,F,null);
 const known=seen>=Z.known;
 const A=leader?this.cqbAvail(leader,'size'):1;
 /* The playbook's most for one room (FORCES' P.cqbPlaybook: four for a modern section, two for police, pairs in 1944). */
 const book=leader&&this.cqbPlaybook&&!this.cqbPlaybook.cqbStub?this.cqbPlaybook(leader):null;
 const most=book&&book.book&&book.book.team&&book.book.team.max>0?book.book.team.max:Z.max;
 const n=pool.length,max=Math.min(most,n);
 const plan=known?Math.min(cap,max):max;
 const want=Math.max(1,Math.min(n,Math.round(A*plan+(1-A)*n)));
 return{cap,known,seen,want,key:d.x+':'+d.y+':'+r.id};
};

/* ==== the handover of people found (§5.11, `handover`) ================================================================
   prisoners.js chooses who walks a prisoner back. While the building is not cleared, a man of an entry team costs more
   than anybody else for it, so he is taken only when nobody else can do it (the study's six minutes began with entry man 0
   collecting, searching and escorting from 45.7 s). The leader hands people found to support or the follow-on. */
P.cqbEscortCost=function(u     ){
 if(!part('handover')||!u||u.cqbt==null||u.cqbt.team==null)return 0;
 const T=this.cqbTeamById(u.cqbt.team);if(!T||T.state==='DONE'||T.state==='FAILED')return 0;
 const sec=T.sec!=null&&this.sectionAI?this.sectionAI[T.sec]:null,Q=sec&&sec.cqc;
 if(!Q||Q.done)return 0;
 return(Q.entry||[]).includes(u.id)?1:0;
};

/* ==== posts (§5.12, `posts`) =========================================================================================
   Inside, the doors from the rooms held into rooms that are not are posted, from support, the ones that matter first: a
   doorway whose cone the team's way to its next door crosses, then the nearest to it. A team with nobody to spare clears as
   it goes (the exposure in cqbNextDoor makes the door it cannot post the next one). Returns the holds in the order they are
   to be filled. */
P.cqbPostOrder=function(sec     ,b     ,plan     ,Q     ,holds     ){
 if(!part('posts')||!holds.length||!Q.target)return holds;
 const at=Q.read&&Q.read.stack?Q.read.stack.pos[0]:{x:Q.target.door.x,y:Q.target.door.y};
 const lead=(Q.entry||[]).map((id     )=>this.unitById?this.unitById(id):this.units[id]).find(Boolean);
 const from=lead?{x:lead.x,y:lead.y}:at;
 const scored=holds.map((h     )=>{
  const t=h.cone;
  let on=false;
  if(t){const n=Math.max(1,Math.ceil(Math.hypot(at.x-from.x,at.y-from.y)/.5));
   for(let k=0;k<=n&&!on;k++){const p={x:from.x+(at.x-from.x)*k/n,y:from.y+(at.y-from.y)*k/n},dx=p.x-t.x,dy=p.y-t.y,dd=Math.hypot(dx,dy)||1;
    if(dd<6&&(dx*t.nx+dy*t.ny)/dd>FP.house.cone)on=true;}}
  return{h,s:(on?0:100)+Math.hypot(h.p.x-at.x,h.p.y-at.y)};
 });
 scored.sort((a     ,b2     )=>a.s-b2.s);
 Q.posts=scored.filter((x     )=>x.s<100).map((x     )=>({x:x.h.p.x,y:x.h.p.y}));
 return scored.map((x     )=>x.h);
};
})();
