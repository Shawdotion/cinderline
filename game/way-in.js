/* GENERATED from src/way-in.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The way in 7.0.4 — a team's way through a building to what it came for, and the leader's choice of where to go in.

   In 7.0.3 a team with an aim in a building (the hostages' room; the House mode's stair) took the building as the
   clearing drill takes any: the next door by the way there, the rooms nearer the aim a little preferred, every dead end
   off the way cleared on the way. The Stronghold had a way of its own to the hostages and passed its corridor instead of
   clearing it; nothing else did. And which outer door was the door was the nearest by the walk, or, in the Stronghold,
   the one nearer the hostages as the crow flies.

   Now a team that has an aim in a building goes by the way there, and its leader chooses the way in.

   THE WAY (`way`): the building as rooms and openings, each step priced in the seconds it is expected to take: the walk
   at the close-quarters pace; a shut door's opening (an outer one of a house being held is locked, and takes what the
   best way through it the team carries takes; a door the team has been at is what it turned out to be); every room on
   the way that is not the team's yet, the time it takes to take one that size, more for one somebody is known to be in;
   a corridor, the seconds it takes to pass through. The least of them from where the team is to the aim; the first room
   on it that is not the team's is the next door. A door that failed is not tried again without a change (cqb-team.js's
   failures), so the way goes round it.

   THE HALL (`halls`): a corridor on the way is passed through, not cleared as a room. Once the team is in it and has
   seen nobody in it for a second it is the team's ("HALL CLEAR!"), and the doors off it are the posted men's
   (cqc.js clearingSupport).

   THE WAY IN (`choose`): from outside, every opening of the building is a way in: its doors, and the windows a man can
   get through (traverse.js: a sill under his vault, the pane out first, one man at a time). Each is priced as the rest
   of the way is: the walk round to it by the route-finder's own length, the windows of rooms not cleared that the walk
   passes in front of, the opening, and the way inside from it to the aim. A window costs what the whole team takes to
   get through it, and the first man is alone in the room until the second is in. What the leader knows sets what he
   sees of all this (cqb-know.js): the way inside is his `buildings` (without it he goes by the crow's line from the
   opening to the aim), the windows the walk passes are his `outside`, and a window is a way in to him as far as he knows
   breaching (`breach`): a man never taught it rates it worse than it is, by up to half a minute. Weighted by what he can
   use, never a cliff. The operator finds the window beside the aim; the recruit goes to the door nearest it.

   Switch: S.wayInModel (S.livingSwitches), parts way, halls, choose. Off, the drill is 7.0.3's to the bit and the
   Stronghold chooses and routes as 7.0.3 did (its own fixes of this edition stay: mode-stronghold.js, breach.js).
   Deterministic: no dice. Figures EST. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const WI=S.wayInModel||(S.wayInModel={on:true,way:true,halls:true,choose:true});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('wayInModel'))L.push('wayInModel');}
Object.assign(WI,{
 pace:1.2,                   // m/s inside, the close-quarters walk (cqb-team.js's patience)
 walk:1.5,                   // m/s outside, on the way round to the opening (traverse.js prices a route's metres at it)
 room:{base:7,area:.3,hot:8},// s to take a room on the way: the stack, the entry and the look; more by its floor; one somebody is known in
 hall:2.5,                   // s to pass through a corridor
 hallLook:1,                 // s in a corridor with nobody seen before it is passed
 shut:1,                     // s for a shut door that opens
 locked:{charge:9,ram:4,shotgun:3.5,kick:8},   // s for a locked one by the best the team carries
 glass:.7,                   // s to smash a pane out
 alone:.6,                   // of the seconds men are inside a window short of the team, by how few, more seconds; twice in a room somebody is known in
 unknown:30,                 // s a window costs, at most, a leader never taught to go in by one
 exposure:4,                 // s for each window of a room not cleared that the walk round passes in front of
 cone:.55,coneRange:7,       // the cone a man deep in a room sees out of (cqb-team.js's)
 commit:3,                   // s: the way in already chosen is kept unless another is clearly better
 routes:5,                   // ways round to openings the route-finder is asked for at most, best first
 stats:{ways:0,picks:0,windows:0,doors:0,halls:0}
});
const on=(p     )=>WI.on===true&&(!p||WI[p]!==false);
S.wayInOn=on;
const inRoom=(r     ,p     ,m=.15)=>p.x>r.x0+m&&p.x<r.x1-m&&p.y>r.y0+m&&p.y<r.y1-m;
const frame=(d     ,r     )=>d.axis==='v'?{nx:Math.abs(r.x0-d.x)<.6?1:-1,ny:0,tx:0,ty:1}:{nx:0,ny:Math.abs(r.y0-d.y)<.6?1:-1,tx:1,ty:0};
const mid=(r     )=>({x:r.cx??(r.x0+r.x1)/2,y:r.cy??(r.y0+r.y1)/2});
const pathLen=(from     ,path     )=>{let L=0,a=from;for(const p of path||[]){L+=Math.hypot(p.x-a.x,p.y-a.y);a=p;}return L;};

/* ---- the openings ---------------------------------------------------------------------------------------------------- */

/* The windows of `b` a man can get through: the plan's windows that traverse.js has as a crossing (the wall under the
   sill, with the head over it), with what the crossing is. */
function windowsOf(sim     ,b     ,plan     ){
 if(!plan.windows||!plan.windows.length||!sim.traverseSurvey)return[];
 const R=sim.traverseSurvey();if(!R)return[];
 const key=R.n+':'+sim.gridVersion;
 if(plan._wiWin&&plan._wiWin.key===key)return plan._wiWin.list;
 const list=[];
 for(const w of plan.windows){
  const o=R.windows.find((o     )=>o.hp>0&&Math.abs(o.x-w.x)<.7&&Math.abs(o.y-w.y)<.7&&(o.building==null||o.building===b.id));
  if(!o)continue;
  /* floor to land on, either side: a bed or a kitchen counter under the sill is not a way in (the first houses offered
     the bedroom window over the bed, and the men sent through it were routed round to the next room's window by the
     route-finder, which knew better) */
  const r=plan.rooms.find((q     )=>q.id===w.room);if(!r)continue;
  const F=frame(w,r);
  if(sim.blocked(w.x+F.nx*.7,w.y+F.ny*.7,.3)||sim.blocked(w.x-F.nx*.8,w.y-F.ny*.8,.3))continue;
  /* and a point of the route-finder's one-metre grid in it, a man's half-width in from either jamb: a 0.9 m window off
     the whole metre has none, and the men sent through the corridor's went round to the front door instead, three
     times (the 7.0.3 doors had the same trouble) */
  const along=w.axis==='v'?w.y:w.x,half=(w.w||1.2)/2-.25;
  if(Math.abs(along-Math.round(along))>half)continue;
  /* the drill reads an opening as a door: its axis, its place, its width and the rooms either side; the same object
     every time, for the drill compares them */
  const d=w._wiDoor||(w._wiDoor={axis:w.axis,x:w.x,y:w.y,w:Math.max(.6,(w.w||1.2)-.1),rooms:[w.room,-1],exterior:true,window:true,
   label:(r.label?r.label+' ':'')+'window'});
  d.cross=o;list.push(d);
 }
 plan._wiWin={key,list};
 return list;
}
P.wayInWindows=function(b     ){const plan=this.planOf(b);return plan?windowsOf(this,b,plan):[];};
/* A man's seconds through window `d`, Infinity if he cannot get through it. */
function climbOf(sim     ,u     ,d     ){
 const o=d.cross;
 return S.traverseTime?S.traverseTime(sim,u,'window',o._tvTop,o._tvOpen,o._tvD):Infinity;
}
/* The seconds to get the team through an opening: a door's leaf (what can be seen of it), or a window, one man at a
   time, the first alone inside until the second is in. */
function openingSecs(sim     ,d     ,men     ,hot     ){
 if(d.window){
  const ts=men.map((u     )=>climbOf(sim,u,d));
  if(!ts.length||ts.some((t     )=>!isFinite(t)))return Infinity;
  /* the first man is alone in the room while the second climbs, two are while the third does, and so on */
  const all=ts.reduce((s     ,t     )=>s+t,0),alone=ts.reduce((s     ,t     ,i     )=>i?s+t/i:s,0);
  return(d.cross._tvGlass?WI.glass:0)+all+alone*WI.alone*(hot?2:1);
 }
 const rec=sim.leafOn?sim.leafOn(d):null;
 if(!rec)return 0;
 /* shut is what anybody sees; locked is a guess until somebody has been at it: an outer door of a house being held is
    locked, a door inside as likely not */
 const tried=rec.log&&rec.log.length>0;
 const locked=tried?rec.locked||rec.barricade>0:!!d.exterior;
 if(!locked)return WI.shut;
 /* what the breacher will use: breach.js's own order, the charge before the ram before the shotgun before the boot */
 /* (A mate's hands 7.251) a charge breacher's charges are his charges (u.charges), and one may be in his hand */
 const has=(k     )=>men.some((u     )=>u.breach&&(k==='charge'?!!u.breach.charge&&(sim.chargeCount?sim.chargeCount(u):(u.charges|0))>0:u.breach[k]));
 const how=['charge','ram','shotgun'].find(has)||'kick';
 return WI.locked[how]*(tried&&rec.barricade?1+rec.barricade:1);
}
/* The seconds a room on the way costs: nothing if it is the team's (or the aim, whose taking is the same by every way),
   a corridor its passing, any other room its taking. */
function roomSecs(sim     ,sec     ,b     ,r     ,goal     ){
 if(r===goal||sim.roomCleared(sec.team,b,r))return 0;
 if(r.kind==='corridor'&&on('halls'))return WI.hall;
 const area=r.area||(r.x1-r.x0)*(r.y1-r.y0);
 return WI.room.base+WI.room.area*area+(sim.roomHot(sec,b,r)?WI.room.hot:0);
}

/* The windows of rooms not cleared, faced out, and whether a straight leg passes in front of one: an approach past them
   is a walk in front of openings onto space nobody has cleared (cqb-team.js's windowThreats and conesCrossed). */
function windowCones(sim     ,b     ,plan     ,team     ){
 const out=[];
 for(const w of plan.windows||[]){
  const r=plan.rooms.find((q     )=>q.id===w.room);if(!r||sim.roomCleared(team,b,r))continue;
  const F=frame(w,r);out.push({x:w.x,y:w.y,nx:-F.nx,ny:-F.ny});
 }
 return out;
}
function passed(cones     ,path     ,from     ){
 const hit=new Set();let a=from;
 for(const p of path){
  const n=Math.max(1,Math.ceil(Math.hypot(p.x-a.x,p.y-a.y)/.5));
  for(const t of cones){if(hit.has(t))continue;
   for(let k=0;k<=n;k++){const q={x:a.x+(p.x-a.x)*k/n,y:a.y+(p.y-a.y)*k/n},dx=q.x-t.x,dy=q.y-t.y,dd=Math.hypot(dx,dy)||1;
    if(dd<WI.coneRange&&(dx*t.nx+dy*t.ny)/dd>WI.cone){hit.add(t);break;}}}
  a=p;
 }
 return hit.size;
}

/* ---- the way ------------------------------------------------------------------------------------------------------- */

/* The least seconds from room `start` (entered at point `at`) to room `goal`, through the building's doors, and the
   steps of it. `skip(d,into)` drops a step (a door that failed). Outside is room -1: a team inside that can only get to
   the aim round the outside goes round, at the walk, a third longer than the crow's line. */
function wayFrom(sim     ,sec     ,b     ,plan     ,start     ,at     ,goal     ,men     ,skip     ){
 const best=new Map([[start,{cost:0,at,via:null}]]),done=new Set(),open=[start];
 const roomOf=(id     )=>id>=0?plan.rooms.find((q     )=>q.id===id)||null:null;
 while(open.length){
  let k=0;for(let i=1;i<open.length;i++)if(best.get(open[i]) .cost<best.get(open[k]) .cost)k=i;
  const r=open.splice(k,1)[0];if(done.has(r))continue;done.add(r);if(r===goal.id)break;
  const cur     =best.get(r);
  for(const d of plan.doors){
   if(!d.rooms.includes(r))continue;
   const o=d.rooms[0]===r?d.rooms[1]:d.rooms[0];if(done.has(o))continue;
   const into=roomOf(o);if(o>=0&&!into)continue;
   if(skip&&into&&skip(d,into))continue;
   const walk=r<0?Math.hypot(d.x-cur.at.x,d.y-cur.at.y)*1.33/WI.walk:Math.hypot(d.x-cur.at.x,d.y-cur.at.y)/WI.pace;
   const c=cur.cost+walk+(into?openingSecs(sim,d,men,!!sim.roomHot(sec,b,into))+roomSecs(sim,sec,b,into,goal):0);
   if(!isFinite(c))continue;
   const was=best.get(o);
   if(!was||c<was.cost){best.set(o,{cost:c,at:{x:d.x,y:d.y},via:{d,from:r}}       );open.push(o);}
  }
 }
 const end=best.get(goal.id);if(!end)return null;
 const steps=[];for(let r=goal.id;best.get(r) .via;r=(best.get(r)       ) .via .from){const v     =best.get(r) .via;steps.unshift({d:v.d,from:roomOf(v.from),into:roomOf(r)});}
 return{cost:end.cost,steps};
}

/* What the leader can use of what he knows: the plan of a building, the read from outside, breaching. A calm man's
   use of each (cqb-know.js); 1 for everybody when that file is out or off. */
function knowing(sim     ,L     ){
 const A=(k     )=>L&&sim.cqbAvail?clamp(sim.cqbAvail(L,k),0,1):1;
 return{buildings:A('buildings'),outside:A('outside'),breach:A('breach')};
}

/* The leader's way in from outside: every opening priced by the walk round to it, what the walk passes, the opening and
   the way inside from it, as he sees them. Returns the list, best first: {d, into, walk, route, seen, open, inside,
   crow, price, steps}. */
P.wayInChoose=function(sec     ,men     ,b     ,goal     ,opts     ){
 opts=opts||{};
 const plan=this.planOf(b),team=sec.team,Q=sec.cqc||{};
 if(!plan||!goal||!men.length)return[];
 const all=this.sectionMembers?this.sectionMembers(sec.key):men;
 const T=Q.team!=null&&this.cqbTeamById?this.cqbTeamById(Q.team):null;
 const L=opts.leader||(T&&all.find((u     )=>u.id===T.leader))||men[0];
 const K=knowing(this,L);
 const c=men.reduce((s     ,u     )=>({x:s.x+u.x/men.length,y:s.y+u.y/men.length}),{x:0,y:0});
 /* from where a man of the team actually is (the middle of a team can be inside a wall), or where it forms up */
 const lead=opts.from||[...men].sort((a,b2)=>dist(a,c)-dist(b2,c))[0];
 const proxy={x:Math.round(lead.x),y:Math.round(lead.y),team,memory:lead.memory};
 const fails=Q.fails||[],sig=fails.length&&this.cqbFailSig?this.cqbFailSig(sec,men,b):null;
 const failed=(d     ,into     )=>fails.some((f     )=>f.sig===sig&&(f.why==='room'?f.room===into.id:f.key===d.x+':'+d.y+':'+into.id));
 const cands       =[];
 const add=(d     )=>{
  const into=plan.rooms.find((q     )=>q.id===(d.rooms[0]<0?d.rooms[1]:d.rooms[0]));if(!into||failed(d,into))return;
  if(this.roomCleared(team,b,into)&&into!==goal&&!opts.cleared)return;
  const F=frame(d,into);
  const near=this.standable({x:d.x-F.nx*1.2,y:d.y-F.ny*1.2});
  const hot=!!this.roomHot(sec,b,into);
  const open=openingSecs(this,d,men,hot);if(!isFinite(open))return;
  const way=into===goal?{cost:0,steps:[]}:wayFrom(this,sec,b,plan,into.id,{x:d.x,y:d.y},goal,men,failed);if(!way)return;
  const inside=roomSecs(this,sec,b,into,goal)+way.cost;
  const crow=Math.hypot(d.x-mid(goal).x,d.y-mid(goal).y)/WI.pace;
  /* a window to a leader who was never taught to go in by one: worse than it is, by up to half a minute */
  const unknown=d.window?(1-K.breach)*WI.unknown:0;
  cands.push({d,into,near,open,inside,crow,unknown,steps:[{d,from:null,into},...way.steps],
   bound:Math.hypot(near.x-proxy.x,near.y-proxy.y)/WI.walk+open+unknown+K.buildings*inside+(1-K.buildings)*crow});
 };
 for(const d of plan.doors)if(d.exterior)add(d);
 if(on('choose'))for(const d of windowsOf(this,b,plan))add(d);
 cands.sort((a,c2)=>a.bound-c2.bound);
 /* The walk round, by the route-finder, for the best few by the least they could be: a way round is never shorter than
    the crow's line, so once the next one's least is over the best found, the rest are not looked at. */
 const cones=windowCones(this,b,plan,team);
 const cache=Q.wiCache??(Q.wiCache=new Map());
 let asked=0,bestPrice=Infinity;
 for(const q of cands){
  if(q.bound>=bestPrice||asked>=WI.routes){q.price=Infinity;continue;}
  const key=q.d.x+':'+q.d.y+':'+q.into.id+'@'+proxy.x+','+proxy.y+':'+this.gridVersion;
  let R=cache.get(key);
  if(R===undefined){
   const path=Math.hypot(q.near.x-proxy.x,q.near.y-proxy.y)<2?[q.near]:this.pathTo(proxy,q.near);
   R=path&&path.length?{len:pathLen(proxy,path),seen:passed(cones.filter(t=>Math.hypot(t.x-q.d.x,t.y-q.d.y)>.5),path,proxy)}:null;
   if(cache.size>64)cache.clear();
   cache.set(key,R);asked++;
  }
  if(!R){q.price=Infinity;continue;}
  q.route=R.len;q.walk=R.len/WI.walk;q.seen=R.seen;
  q.price=q.walk+K.outside*q.seen*WI.exposure+q.open+q.unknown+K.buildings*q.inside+(1-K.buildings)*q.crow-
   (Q.wayIn&&Q.wayIn===q.d?WI.commit:0);
  if(q.price<bestPrice)bestPrice=q.price;
 }
 const list       =cands.filter(q=>isFinite(q.price)).sort((a,c2)=>a.price-c2.price);
 WI.stats.picks++;
 return list;
};

/* The next door for a team with an aim (cqb-team.js cqbNextDoor's answer): the first room on the way to it that is not
   the team's, and, from outside, the way in the leader chose. */
const baseNext=P.cqbNextDoor;
if(baseNext)P.cqbNextDoor=function(sec     ,men     ,b     ){
 const Q=sec.cqc;
 if(!on('way')||!Q||!Q.goal||!men.length)return baseNext.call(this,sec,men,b);
 const plan=this.planOf(b);if(!plan||!plan.rooms||!plan.doors)return baseNext.call(this,sec,men,b);
 const goal=plan.rooms.find((q     )=>inRoom(q,Q.goal,-.3));
 if(!goal||this.roomCleared(sec.team,b,goal))return baseNext.call(this,sec,men,b);
 const c=men.reduce((s     ,u     )=>({x:s.x+u.x/men.length,y:s.y+u.y/men.length}),{x:0,y:0});
 const lead=[...men].sort((a,b2)=>dist(a,c)-dist(b2,c))[0];
 const here=plan.rooms.find((q     )=>inRoom(q,lead,-.2));
 const fails=Q.fails||[],sig=fails.length&&this.cqbFailSig?this.cqbFailSig(sec,men,b):null;
 const failed=(d     ,into     )=>fails.some((f     )=>f.sig===sig&&(f.why==='room'?f.room===into.id:f.key===d.x+':'+d.y+':'+into.id));
 WI.stats.ways++;
 let steps=null,route=null,why='the way to the aim',list=null;
 /* Inside, from the room the team is in, cleared or not: a team that has come into a room some other way than the drill
    meant (a window it was routed round to) goes on from where it is. Asked for a way in from outside, the clearing
    drill's own answer had none for it, and it held up for good in a room nobody had cleared. */
 if(here){
  const way=wayFrom(this,sec,b,plan,here.id,{x:lead.x,y:lead.y},goal,men,failed);
  if(way)steps=way.steps;
 }else{
  list=this.wayInChoose(sec,men,b,goal);
  if(list.length){const w=list[0];steps=w.steps;route=w.route;Q.wayIn=w.d;Q.wayInList=list.slice(0,4).map((q     )=>({x:q.d.x,y:q.d.y,window:!!q.d.window,into:q.into.id,
   price:Math.round(q.price),walk:Math.round(q.walk||0),seen:q.seen||0,open:Math.round(q.open),inside:Math.round(q.inside)}));
   why=w.d.window?'in by the window: the way to the aim':'in by this door: the way to the aim';
   if(w.d.window)WI.stats.windows++;else WI.stats.doors++;}
 }
 if(!steps)return baseNext.call(this,sec,men,b);
 const step=steps.find((st     )=>st.into&&!this.roomCleared(sec.team,b,st.into));
 if(!step)return baseNext.call(this,sec,men,b);
 return{door:step.d,into:step.into,from:step.from&&step.from.id>=0?step.from:null,score:0,
  route:route??Math.hypot(step.d.x-lead.x,step.d.y-lead.y)+1,why};
};

/* ---- the hall ------------------------------------------------------------------------------------------------------ */
/* A corridor on the way to the aim is passed through: it is a straight space the men see all of as they come into it, and
   the doors off it are for the men posted on them. Taken as a room, the corridor was a stack, an entry and a look over
   every metre of it, a fifth of the time between the door going in and the hostages' room (the Stronghold 7.0.3). */
const baseDrill=P.clearBuildingDrill;
if(baseDrill)P.clearBuildingDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 const Q0=sec.cqc,was=Q0&&Q0.phase,win=Q0&&Q0.target&&Q0.target.door.window?Q0.target:null;
 const res=baseDrill.call(this,sec,men,teams,contact,t);
 const Q=sec.cqc;
 /* A window nobody got in by (the drill backs the team out to try the same opening again) is a failure of that way in,
    as a door with no way to it is (cqb-team.js): the leader chooses again, without it. */
 if(on('choose')&&win&&Q===Q0&&was==='clear'&&(Q.phase==='stack'||Q.phase==='stalled')){
  /* signed with the men the next door is chosen for (the entry team), or the failure would never be recognised */
  const b=this.buildings[Q.b],E=(Q.entry||[]).map((id     )=>men.find((u     )=>u.id===id)).filter(Boolean);
  (Q.fails??=[]).push({key:win.door.x+':'+win.door.y+':'+win.into.id,why:'door',room:win.into.id,sig:this.cqbFailSig?this.cqbFailSig(sec,E.length?E:men,b):null,t:this.time});
  if(Q.fails.length>24)Q.fails.shift();
  Q.commit=null;Q.wayIn=null;Q.phase='pick';Q.since=this.time;Q.read=null;Q.thrown=null;
  return res;
 }
 if(!on('halls')||res!==false||!Q||Q.done||!Q.goal||!Q.target||(Q.phase!=='entry'&&Q.phase!=='clear'))return res;
 const r=Q.target.into;if(!r||r.kind!=='corridor'||inRoom(r,Q.goal,-.3)){Q._wiHallAt=null;return res;}
 const b=this.buildings[Q.b];if(!b)return res;
 const inside=men.filter((u     )=>inRoom(r,u,.2));
 if(!inside.length||this.enemySeenIn(men,r)){Q._wiHallAt=null;return res;}
 Q._wiHallAt??=this.time;
 if(this.time-Q._wiHallAt<WI.hallLook)return res;
 this.markCleared(sec.team,b,r,true);
 this.shout?.(sec,inside[0],'HALL CLEAR!','routine');
 Q.phase='pick';Q.since=this.time;Q.deadChecked=false;Q.deadSpot=null;Q.deadMan=null;Q.read=null;Q._wiHallAt=null;
 WI.stats.halls++;
 return res;
};
})();
