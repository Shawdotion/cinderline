/* GENERATED from src/hold-depth.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Holding in depth 7.0.7 — the defenders read the house the way the assault will have to come through it.

   A section holding a building (cqc.js buildingDefence) put every man at a window or an outer door on the side the enemy
   was on, and one spare in the middle: the whole defence was its first room. A team that got through a door met one man
   beside it and then a house with nobody in it, because everybody was at the front windows looking out. That is how a
   man who has never been taught holds a house, and it should stay so for him. A man who has been taught (cqb-know.js
   `hold`, the defender's point) holds it from the inside out:

   THE HEART AND THE WAYS IN. The leader picks what he is holding: the room the hostages are kept in when there are any
   (the Stronghold), else the room deepest from the openings on the threatened side. From every way in (an outer door
   on that side, a window he knows a man can climb through), the way through the house to the heart, room by room.
   Doors that many of those ways pass through, and doors near the heart, are where the house is held.

   THE AMBUSH FROM DEPTH. A man on such a door stands on the far side of the room behind it, off the line straight
   through the doorway, where a man coming through sees the room in front of him before he sees the corner the defender
   is in; in the dark part of the room if there is one (interior-light.js: the assault comes from the light); with his
   back near a wall and seen from as few of the room's other openings as the room allows. He fights the door from there.

   FALLING BACK. As the assault takes rooms, the ways in start from the rooms it holds: the posts move a room deeper, and
   the men on them go back to them. The last post is the heart's own door.

   THROUGH THE WALL. A man who has been taught to fire into likely places (`byfire`), at a post whose door leads from a
   room the assault is in, and who cannot see anybody, fires where they were last reported, through the doorway or the
   partition: a stud wall does not stop a rifle round (ballistics.js), and the bang of a breach tells everybody in the
   house where the stack is.

   HOW MUCH OF IT. The leader's knowledge of holding (cqbKnows 'hold', as he was taught, not as frightened as he is now)
   sets how many of the men he puts in depth: none below 0.25 (robbers and desperate men know nothing of it; they stand at
   the windows), all but the watch from 0.65. One man stays at the window that sees the way they come until they are in.
   Nothing is rolled; the plan is the geometry of the house read by what the leader knows.

   THE REBOUND. A grenade thrown through a doorway or a window from inside, at a stack outside or into the next room,
   catches the frame often enough, or is posted round it and bursts at the doorway, and its fragments come back through
   the opening among the men who threw it: soldiers holding a house put 219 of their own fragments into each other in
   five matches (7.0.5's battery), each throw checked only for mates near where it was meant to land, past a brick wall.
   A man who has been taught what stops fragments (cqb 'cover') does not throw through an opening while his own are
   within eight metres of him with nothing but air or studding between (the army's own rule for buildings with thin
   walls: fragments go through them); one who has not been taught, throws anyway.

   S.holdDepthModel.on is the switch; off, buildingDefence and the throw are 7.0.5's to the bit. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const HD=S.holdDepthModel||(S.holdDepthModel={on:true});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('holdDepthModel'))L.push('holdDepthModel');}
Object.assign(HD,{
 know:[.25,.65],          // the leader's knowledge of holding: from none of the men in depth to all but the watch
 spot:{near:2.2,far:6.5,best:3.8,angle:.8,inset:.6,step:.5},   // metres from the door, the best angle off its line (rad)
 window:.4,               // a window as a way in, against an outer door's 1
 through:{know:.35,young:6,burst:2.5,rest:12},   // byfire to fire through; a report's age (s); seconds of one burst;
                         // seconds before another: the rest of the time his eyes are on his door
 rebound:{know:.35,r:8},  // what he must know of cover (cqb 'cover') to hold it; his own within r of him are in it
 stats:{plans:0,depthPosts:0,fallbacks:0,through:0,rebound:0}
});
const on=()=>HD.on===true;
const H=S.cqcHelpers||{};
const frame=H.frame,inRoom=H.inRoom,setSlot=H.setSlot;
const ramp=(k     ,a     ,b     )=>clamp((k-a)/(b-a),0,1);

/* The leader: the one the rest would follow (leadership), and what he knows of holding a house. */
P.holdDepthLeader=function(sec     ,men     ){
 const lead=this.sectionLeader?.(sec.key);
 if(lead&&men.includes(lead))return lead;
 const lv=(u     )=>{const p=this.ensurePerson?this.ensurePerson(u):null;return p&&p.skills&&p.skills.leadership||0;};
 return men.slice().sort((a     ,c     )=>lv(c)-lv(a)||a.id-c.id)[0]||null;
};

/* Rooms by doors, the hops from `from` (a list of rooms) to every room. */
function hops(plan     ,from     ){
 const d=new Map();let q     =[];
 for(const r of from){d.set(r.id,0);q.push(r.id);}
 while(q.length){const nq=[];
  for(const id of q)for(const o of plan.doors){
   if(!o.rooms.includes(id))continue;
   const n     =o.rooms[0]===id?o.rooms[1]:o.rooms[0];
   if(n==null||n<0||d.has(n))continue;
   d.set(n,d.get(id)+1);nq.push(n);
  }
  q=nq;
 }
 return d;
}

/* The house as the leader reads it, against where they are coming from (fa, the bearing out of the building towards
   them) and the rooms they hold already. */
P.holdDepthRead=function(b     ,plan     ,fa     ,breached     ){
 const roomById=(id     )=>plan.rooms.find((r     )=>r.id===id);
 const out=(o     ,r     )=>{const F=frame({axis:o.axis,x:o.x,y:o.y},r);return DM.atan2(-F.ny,-F.nx);};
 /* the ways in: rooms they hold now, or else the outer doors and the windows on their side, weighted */
 const entries=[];
 if(breached.length)for(const r of breached)entries.push({room:r,w:1});
 else{
  for(const o of plan.doors){if(!o.exterior)continue;const r=roomById(o.rooms[0]);if(!r)continue;
   const al=DM.cos(out(o,r)-fa);entries.push({room:r,w:al>.15?1:.4});}
  for(const o of plan.windows||[]){const r=roomById(o.room);if(!r)continue;
   const al=DM.cos(out(o,r)-fa);if(al>.15)entries.push({room:r,w:HD.window});}
 }
 if(!entries.length)return null;
 /* the heart: the hostages' room, or the room deepest from the ways in */
 const M=this.stronghold;
 let core=M&&M.b===b.id&&M.room!=null&&M.hostages&&M.hostages.length?roomById(M.room):null;
 if(core&&breached.includes(core))core=null;
 if(!core){
  const from=hops(plan,entries.map(e=>e.room));
  core=plan.rooms.filter((r     )=>!breached.includes(r)&&r.kind!=='corridor').sort((a     ,c     )=>(from.get(c.id)??-1)-(from.get(a.id)??-1)||(c.area||0)-(a.area||0)||a.id-c.id)[0]||null;
 }
 if(!core)return null;
 const toCore=hops(plan,[core]);
 /* each way in walked to the heart; the doors it goes through, weighted */
 const doors=new Map();
 for(const e of entries){
  let cur=e.room,guard=0;
  while(cur&&cur.id!==core.id&&guard++<20){
   const dc=toCore.get(cur.id);if(dc==null)break;
   let pick=null;
   for(const o of plan.doors){
    if(!o.rooms.includes(cur.id))continue;
    const n=o.rooms[0]===cur.id?o.rooms[1]:o.rooms[0];
    if(n==null||n<0||toCore.get(n)!==dc-1)continue;
    if(!pick||plan.doors.indexOf(o)<plan.doors.indexOf(pick.o))pick={o,n};
   }
   if(!pick)break;
   const inner=roomById(pick.n);
   if(inner&&!breached.includes(inner)){
    const k=plan.doors.indexOf(pick.o),was=doors.get(k)||{o:pick.o,from:cur,into:inner,w:0,dc:toCore.get(pick.n)};
    was.w+=e.w;doors.set(k,was);
   }
   cur=inner;
  }
 }
 const maxD=Math.max(1,...[...toCore.values()]);
 const list=[...doors.values()].map(v=>({...v,score:v.w*(1+.5*(1-v.dc/maxD))})).sort((a,c)=>c.score-a.score||a.dc-c.dc||plan.doors.indexOf(a.o)-plan.doors.indexOf(c.o));
 return{core,doors:list,toCore};
};

/* Where a man holds a door from depth: the far side of the room behind it, off its line, in the dark, back to a wall,
   seen from as few of the room's other openings as can be. */
P.holdDepthSpot=function(plan     ,o     ,r     ,taken     ){
 const F=frame(o,r),Z=HD.spot,openings=[];
 for(const q of plan.doors)if(q!==o&&q.rooms.includes(r.id))openings.push(q);
 for(const w of plan.windows||[])if(w.room===r.id)openings.push(w);
 const lux=this.luxAt?(p     )=>{try{return this.luxAt({x:p.x,y:p.y,z:1.4})||0;}catch(e){return 0;}}:null;
 let best=null,bs=-Infinity;
 for(let x=r.x0+Z.inset;x<=r.x1-Z.inset+1e-6;x+=Z.step)for(let y=r.y0+Z.inset;y<=r.y1-Z.inset+1e-6;y+=Z.step){
  const p={x,y},dx=x-o.x,dy=y-o.y,dd=Math.hypot(dx,dy);
  if(dd<Z.near||dd>Z.far)continue;
  if(this.blocked(x,y,.3))continue;
  if(plan.doors.some((q     )=>Math.hypot(q.x-x,q.y-y)<1.3)||(plan.windows||[]).some((q     )=>Math.hypot(q.x-x,q.y-y)<1.05))continue;
  if(taken.some((q     )=>Math.hypot(q.x-x,q.y-y)<1.2))continue;
  /* he must see the doorway, at a man's height, on his side of it (a shut door is where it will open: the leaf itself
     stood in every line to the door of the hostages' room) */
  if(this.ray({x,y,z:1.4},{x:o.x+F.nx*.4,y:o.y+F.ny*.4,z:1.4}))continue;
  const off=Math.abs(Math.acos(clamp((dx*F.nx+dy*F.ny)/dd,-1,1)));
  const sAngle=1-Math.abs(off-Z.angle)/Z.angle;
  const sDist=1-Math.abs(dd-Z.best)/Z.best;
  const wall=Math.min(x-r.x0,r.x1-x,y-r.y0,r.y1-y),sWall=wall<1.1?.4:0;
  let seen=0;for(const q of openings)if(!this.ray({x:q.x,y:q.y,z:1.4},{x,y,z:1.4}))seen++;
  const sDark=lux?1/(1+lux(p)/40):0;
  const s=sAngle*1.6+sDist+sWall+sDark*.8-seen*.7;
  if(s>bs){bs=s;best=p;}
 }
 return best;
};

/* The rebound: a man in a building throwing through an opening, with his own near him and nothing hard between, does
   not throw, if he knows what stops fragments. */
const brickAt=(sim     ,a     ,c     ,h     )=>{for(const o of sim.collisionCandidates?sim.collisionCandidates({x:a.x,y:a.y,z:h},{x:c.x,y:c.y,z:h}):[]){
 if(o.hp<=0||!CinderMaterials.of(o).stopsFrags||(o.z||0)>h)continue;
 if(CinderSim.segmentBox({x:a.x,y:a.y,z:h},{x:c.x,y:c.y,z:h},o))return true;}return false;};
const baseThrow=P.throwGrenade;
if(baseThrow)P.throwGrenade=function(u     ,at     ,kind     ){
 /* ...posted in the house, or the Stronghold's guard, who holds it as much as any of them but is no longer posted (7.3.2) */
 if(on()&&u&&at&&!(u.hands&&u.hands.act==='grenade')&&(kind==null||kind==='FRAG'||kind==='HE')&&(u.slot&&u.slot.task==='cqc-defend'||u.sh&&u.sh.role==='guard')){
  const b=this.buildingWith?this.buildingWith(u,0):null,plan=b&&this.planOf(b);
  const rIn=(p     )=>plan&&plan.rooms.find((r     )=>p.x>r.x0&&p.x<r.x1&&p.y>r.y0&&p.y<r.y1)||null;
  const mine=rIn(u);
  if(mine&&rIn(at)!==mine&&(this.cqbKnows?this.cqbKnows(u,'cover'):1)>=HD.rebound.know){
   const exposed=(v     )=>v&&v!==u&&!v.dead&&!v.pw&&Math.hypot(v.x-u.x,v.y-u.y)<HD.rebound.r&&!(brickAt(this,u,v,.8)&&brickAt(this,u,v,1.5));
   const near=this.units.some((v     )=>v.team===u.team&&v.alive&&!v.hostage&&exposed(v))||
    (this.stronghold&&this.stronghold.hostages||[]).some((id     )=>{const h=this.units[id];return h&&h.hostage&&!h.hostage.out&&exposed(h);});
   if(near){HD.stats.rebound++;return false;}
  }
 }
 return baseThrow.call(this,u,at,kind);
};
const baseDef=P.buildingDefence;
if(baseDef)P.buildingDefence=function(sec     ,men     ,contact     ,t     ,b     ,quiet     ){
 const r0=baseDef.call(this,sec,men,contact,t,b,quiet);
 if(!r0||!on()||!sec.bdef||!frame||!setSlot)return r0;
 /* a section holding a house, not one that has just cleared it (cqc.js clearDrill consolidates through here too) */
 if(t&&t.building!=null)return r0;
 /* ...and one holding it from inside: a pair containing the back of it from the garden is told to defend a point by the
    house, not the house (the Stronghold's, mode-stronghold.js) */
 if(!t||!t.at||!(Math.abs(t.at.x-b.x)<b.w/2&&Math.abs(t.at.y-b.y)<b.d/2))return r0;
 const plan=this.planOf(b);
 if(!plan||plan.generic||plan.rooms.length<3)return r0;
 const lead=this.holdDepthLeader(sec,men);if(!lead)return r0;
 const kL=this.cqbKnows?this.cqbKnows(lead,'hold'):0;
 const share=ramp(kL,HD.know[0],HD.know[1]);
 if(share<=0)return r0;
 /* who is free to post: not a man with his own work (the Stronghold's guard with the hostages) */
 const free=men.filter((u     )=>!(u.sh&&u.sh.role==='guard')&&!u.manual);
 if(free.length<2)return r0;
 const breached=plan.rooms.filter((r     )=>this.roomHot(sec,b,r)&&this.sectionPicture(sec.key).some((rep     )=>this.time-rep.time<15&&inRoom(r,rep,-.2)));
 const recent=contact&&this.time-contact.time<40?contact:null;
 let face=recent||t.face;
 if(!face){const a=this.enemyBearing(sec.team,b);face={x:b.x+DM.cos(a)*80,y:b.y+DM.sin(a)*80};}
 const fa=DM.atan2(face.y-b.y,face.x-b.x);
 const key=Math.round(fa/.7)+':'+breached.map((r     )=>r.id).join(',')+':'+free.map((u     )=>u.id).join(',');
 let D=sec.hdep;
 if(!D||D.key!==key||D.b!==b.id||this.time-D.at>30){
  const read=this.holdDepthRead(b,plan,fa,breached);
  const was=D&&D.b===b.id?D:null;
  D=sec.hdep={key,b:b.id,at:this.time,slots:{},core:read?read.core.id:null,room:was?was.room:{}};
  if(read&&read.doors.length){
   HD.stats.plans++;
   /* the watch: until they are in, one man stays at the window the defence gave him */
   const watch=!breached.length?free.filter((u     )=>sec.bdef.slots[u.id]&&sec.bdef.slots[u.id].kind==='window').sort((a     ,c     )=>a.id-c.id).slice(0,1):[];
   const pool=free.filter((u     )=>!watch.includes(u));
   const n=Math.min(pool.length,Math.round(share*pool.length));
   const kOf=(u     )=>this.cqbKnows?this.cqbKnows(u,'hold'):0;
   const order=pool.slice().sort((a     ,c     )=>((c.weapon==='MG')       )-((a.weapon==='MG')       )||kOf(c)-kOf(a)||a.id-c.id).slice(0,n);
   /* one room each first, the doors most of the ways in pass through first: four men in the one corridor every way
      went through were one burst of the first man in */
   const seq       =[],used=new Set();
   for(const d of read.doors)if(!used.has(d.into.id)){used.add(d.into.id);seq.push(d);}
   for(const d of read.doors)if(!seq.includes(d))seq.push(d);
   /* (The arena 7.189) the depth posts the side's other sections hold in this building are taken */
   const taken       =[];
   for(const k in this.sectionAI||{}){const o=this.sectionAI[k];if(!o||o===sec||o.team!==sec.team||!o.hdep||o.hdep.b!==b.id||this.time-o.hdep.at>30)continue;
    for(const id in o.hdep.slots){const v=this.unitById?this.unitById(+id):this.units.find((w     )=>w.id===+id),z=o.hdep.slots[id];if(z&&z.p&&v&&v.alive&&v.squad===k&&v.slot&&v.slot.task==='cqc-defend')taken.push(z.p);}}
   order.forEach((u     ,i     )=>{
    const d     =seq[i%seq.length];
    const p       =this.holdDepthSpot(plan,d.o,d.into,taken);if(!p)return;
    taken.push(p);
    D.slots[u.id]={p,face:{x:d.o.x,y:d.o.y},from:d.from.id,into:d.into.id,door:plan.doors.indexOf(d.o)};
    HD.stats.depthPosts++;
    /* a man whose post is now a room nearer the heart than the one he held is falling back */
    const prev=D.room[u.id];
    if(prev!=null&&prev!==d.into.id&&(read.toCore.get(d.into.id)??99)<(read.toCore.get(prev)??99))HD.stats.fallbacks++;
    D.room[u.id]=d.into.id;
   });
  }
 }
 for(const u of free){
  const s=D.slots[u.id];if(!s)continue;
  const from=plan.rooms.find((r     )=>r.id===s.from);
  const hot=from&&breached.includes(from);
  /* through the wall: they are in the room his door leads from, he sees nobody, he was taught to fire into it */
  let fire={mode:'free'};
  if(hot&&!(u.seen&&u.seen.some((id     )=>{const e=this.entity?.(id);return e&&e.alive&&e.team!==u.team;}))&&this.cqbAvail&&this.cqbAvail(u,'byfire')>=HD.through.know){
   const rep=this.sectionPicture(sec.key).filter((q     )=>this.time-q.time<HD.through.young&&inRoom(from,q,-.2)).sort((a     ,c     )=>c.time-a.time)[0];
   /* never into a room his own or the people they hold are in: he knows where they are, and blind rounds find them */
   const kept=rep&&this.units.some((v     )=>v!==u&&!v.dead&&(v.team===u.team&&v.alive&&!v.pw||v.hostage&&!v.hostage.out)&&(inRoom(from,v,-.2)||Math.hypot(v.x-rep.x,v.y-rep.y)<4));
   /* one burst when they are first heard, then his eyes back on his door: traced, the men in depth fired thirty rounds
      each through the wall at a report, turned to it, and every one of them was shot by the man who came through the
      door he was there to cover, without having seen him */
   if(rep&&!kept){
    const start=u._hdThru!=null&&this.time-u._hdThru<HD.through.burst;
    const again=u._hdThru==null||this.time-u._hdThru>=HD.through.rest;
    if(again){u._hdThru=this.time;HD.stats.through++;}
    if(start||again)fire={mode:'area',at:{x:rep.x,y:rep.y}}       ;
   }
  }
  setSlot(u,{x:s.p.x,y:s.p.y,posture:'fire',cqcPosture:'crouch',pace:'run',task:'cqc-defend',fire,face:s.face,grenade:!!hot,
   why:hot?(fire.mode==='area'?'In depth: firing into the room they are in':'In depth: they are through the next door'):'In depth: covering the door from the far side of the room'});
 }
 return r0;
};
})();
