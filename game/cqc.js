/* GENERATED from src/cqc.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close quarters 2.3 — clearing a building and holding one.

   The 2.2 section drills fought across open ground and stopped at a building's door: the assault
   "reached the objective" when half the section was within a few metres of a point, whether that
   point was in a field or in the back room of a school. With buildings that have rooms, that is
   not an assault, it is a queue at the front door.

   A building is taken a room at a time, and every room is the same small drill, rehearsed until
   nobody has to think about it:

     STACK     the entry team lines up against the wall beside the door, on the near side, out of
               the doorway — the doorway is where people die.
     PREPARE   if anybody might be in the room, something goes in first: a blast grenade into a
               room somebody is known to be in, a stun grenade into one nobody knows about. Then
               everybody waits for the bang.
     ENTER     on the bang, straight through the door and away from it: the first man to the far
               corner on the side he did not stack on, the second to the other corner, the rest
               deeper in. Nobody stops in the doorway. This is the one order the section carries
               out through fire: a man who goes flat in a doorway blocks it for everybody behind him.
     CLEAR     each man's corner of the room looked at; nobody in it; "CLEAR!" — and the next door.

   The rest of the section is not idle: outside, it covers the building's windows; inside, a man
   holds each door off the rooms already cleared that leads to a room that is not, so nobody comes
   out behind the entry team. A room that goes wrong — the entry team shot up in the doorway — is
   backed out of, and gets a lethal grenade the second time.

   Holding a building is the other side of it. Men fight from back inside the rooms, not at the
   windows — set back, in the shadow, where the window frames their arc and hides them — the gun at
   the window with the widest field, and a man on each door facing the enemy, off to the side of it,
   waiting for whoever comes through. When somebody does get in, the men in the next rooms turn to
   the doors into that room, and the grenades go in to them.

   Reads the building plans district-gen.js records; a building without one (the older walled
   compounds, the authored small maps) is treated as one room with its openings found on the
   ground. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
/* Close Quarters 2's parts (cqb-contract.js), read through a guard: a test that loads part of the stack has no contract. */
const cqbPart=(p     )=>!!(S.cqb2Part&&S.cqb2Part('cqbFlowModel',p));
const baseAttack=P.attackDrill,baseDefend=P.defendDrill,baseClear=P.clearDrill,baseExec=P.executeSlot,baseSetup=P.setup;

const CQC={
 stackWait:25,             // seconds the entry team waits to be stacked before it goes anyway
 stackReach:1.4,           // metres from his stack position at which a man is stacked
 entryTime:6,              // seconds to get through the door and onto the corners
 clearHold:2.5,            // seconds a room has to be quiet with our men in it to be clear
 areaPerMan:28,            // ...for this much floor per man in it; a bigger room per man takes longer,
 aloneHold:2.2,            // ...up to this many times as long
 hot:30,                   // seconds a report of somebody in a room keeps it a room with somebody in it
 fallback:.5,              // share of the entry team lost in one room before it backs out
 breakShare:.5,            // share of the section lost in the building before the clearing is given up
 attempts:3,               // tries at one room before the section stops and holds what it has
 /* Metres from a building at which an assault turns into clearing it. Was 28 — and the stack walked
    the last twenty-odd metres to the door at a run, upright, in the open, which is where the
    village exercises were lost. The assault now closes by rushes to within this, then stacks
    (Honours 2.8). */
 engage:13,
 perRoom:2,                // defenders to a room at the windows
 doorGuard:2.6,            // metres in from a door that a man guarding it stands
 flow:.45,                 // seconds between one man and the next through the door (Close Quarters 5.6)
 look:[.8,3],              // seconds a room is looked over with everybody on his point: small room and good eyes to big and poor
 cadence:.1                // seconds between a clearing section's looks at its drill
};
/* The walk a man clears a building at, weapon up, and the quicker one through the door. */
if(S.paces){S.paces.cqb??={label:'Close-quarters walk',factor:.8,effort:.003};S.paces.entry??={label:'Through the door',factor:1.3,effort:.012};}
S.cqcModel=CQC;

/* ---- plans ------------------------------------------------------------------------------------- */

/* A building's plan: rooms and doors. Generated buildings carry their own; anything else is one
   room whose openings are found on the ground, and found again when a wall comes down. */
P.planOf=function(b     ){
 if(!b)return null;
 if(b.rooms&&b.doors)return b;
 if(b._plan&&b._plan.v===this.gridVersion)return b._plan;
 const x0=Math.round(b.x-b.w/2),x1=Math.round(b.x+b.w/2),y0=Math.round(b.y-b.d/2),y1=Math.round(b.y+b.d/2);
 const room={id:0,x0,y0,x1,y1,kind:'room',cx:b.x,cy:b.y,area:Math.max(1,(x1-x0-1)*(y1-y0-1)),roof:true};
 const doors       =[];
 const scan=(axis     ,c     ,lo     ,hi     )=>{let run=null;
  for(let a=lo+1;a<=hi-1;a++){
   const x=axis==='v'?c:a,y=axis==='v'?a:c,free=!this.blocked(x,y,.29);
   if(free){if(!run)run={a0:a,a1:a};run.a1=a;}
   if(run&&(!free||a===hi-1)){const mid=Math.round((run.a0+run.a1)/2);
    doors.push({axis,x:axis==='v'?c:mid,y:axis==='v'?mid:c,w:run.a1-run.a0+1,rooms:[0,-1],exterior:true});run=null;}
  }};
 scan('h',y0,x0,x1);scan('h',y1,x0,x1);scan('v',x0,y0,y1);scan('v',x1,y0,y1);
 return b._plan={v:this.gridVersion,rooms:[room],doors,windows:[],generic:true};
};
P.buildingWith=function(p     ,pad     ){
 pad=pad||0;
 for(const b of this.buildings||[])if(Math.abs(p.x-b.x)<b.w/2+pad&&Math.abs(p.y-b.y)<b.d/2+pad)return b;
 return null;
};
P.roomOf=function(b     ,p     ){
 const plan=this.planOf(b);if(!plan)return null;
 for(const r of plan.rooms)if(p.x>r.x0+.15&&p.x<r.x1-.15&&p.y>r.y0+.15&&p.y<r.y1-.15)return r;
 return null;
};
const inRoom=(r     ,p     ,m=.15)=>p.x>r.x0+m&&p.x<r.x1-m&&p.y>r.y0+m&&p.y<r.y1-m;
/* A door's frame as seen from room `r`: the normal pointing INTO r, and the direction along the
   wall. */
function frame(d     ,r     ){
 if(d.axis==='v')return{nx:Math.abs(r.x0-d.x)<.6?1:-1,ny:0,tx:0,ty:1};
 return{nx:0,ny:Math.abs(r.y0-d.y)<.6?1:-1,tx:1,ty:0};
}
const roomKey=(b     ,r     )=>b.id+':'+r.id;
P.roomCleared=function(team     ,b     ,r     ){const m=this.cqcState?.cleared[team];return !!(m&&m.has(roomKey(b,r)));};
P.markCleared=function(team     ,b     ,r     ,on     ){
 const m=this.cqcState.cleared[team];
 if(on)m.set(roomKey(b,r),this.time);else m.delete(roomKey(b,r));
};

/* Who is known to be in a room, from a section's picture: reports inside it, young enough. */
P.roomHot=function(sec     ,b     ,r     ){
 for(const rep of this.sectionPicture(sec.key))
  if(this.time-rep.time<CQC.hot&&inRoom(r,rep,-.3))return rep;
 return null;
};
/* An enemy one of us can see in the room now. */
P.enemySeenIn=function(men     ,r     ){
 for(const u of men)for(const id of u.seen||[]){
  const e=this.entity(id);
  if(e&&e.alive&&!e.pw&&!e.incapacitated&&!e.vehicle&&inRoom(r,e,-.2))return e;
 }
 return null;
};

/* A point a man can stand on inside a room, as near as possible to `p`. */
P.floorIn=function(r     ,p     ){
 const q={x:clamp(p.x,r.x0+1,r.x1-1),y:clamp(p.y,r.y0+1,r.y1-1)};
 const s=this.standable(q);
 if(inRoom(r,s,.5))return s;
 for(let ring=1;ring<=3;ring++)for(let a=0;a<8;a++){
  const t=a*Math.PI/4,x=Math.round(q.x+CinderDMath.cos(t)*ring),y=Math.round(q.y+CinderDMath.sin(t)*ring);
  if(inRoom(r,{x,y},.5)&&!this.blocked(x,y,.3))return{x,y};
 }
 return{x:Math.round(q.x),y:Math.round(q.y)};
};

/* ---- clearing ---------------------------------------------------------------------------------- */

/* The building an attack has to clear: the one the objective is in, or one next to it that the
   enemy has been seen or heard in. */
P.objectiveBuilding=function(sec     ,t     ,contact     ){
 const b=this.buildingWith(t.at,.8);
 if(b&&this.planOf(b).rooms.length&&!b.ruined)return b;
 const reps=this.sectionPicture(sec.key).filter((r     )=>this.time-r.time<25&&dist(r,t.at)<30);
 for(const r of reps){const h=this.buildingWith(r,.3);if(h&&!h.ruined&&this.planOf(h).rooms.length)return h;}
 return null;
};

/* From where a man stands, the part of a room there is to look at: a point on the bearing that halves
   it, and how far either side of that bearing it goes. */
function roomSpan(p     ,r     ,wide     ){
 const b=[[r.x0+.3,r.y0+.3],[r.x1-.3,r.y0+.3],[r.x1-.3,r.y1-.3],[r.x0+.3,r.y1-.3]].map(([x,y])=>CinderDMath.atan2(y-p.y,x-p.x)).sort((a,c)=>a-c);
 let gap=0,at=0;
 for(let i=0;i<b.length;i++){const next=i+1<b.length?b[i+1]:b[0]+2*Math.PI,g=next-b[i];if(g>gap){gap=g;at=i;}}
 const start=b[(at+1)%b.length],span=2*Math.PI-gap,mid=start+span/2;
 /* Close Quarters 2 (`sectors`, §4.7): no ±90° clamp. A man alone in a long hall stood south of a screen facing east,
    and the armed figure 9-12 m north was just outside the clamp on every seed (study item 6): he owns the whole room,
    and looks over his shoulder at the part of it he has not seen because it is unseen, not because an arc allows it. */
 return{face:{x:p.x+CinderDMath.cos(mid)*3,y:p.y+CinderDMath.sin(mid)*3},width:clamp(span/2,.5,wide?Math.PI:Math.PI/2)};
}
function setSlot(u     ,slot     ){
 const old=u.slot;u.slot=slot;
 if(!old||Math.abs(old.x-slot.x)>.9||Math.abs(old.y-slot.y)>.9)u.slotMoved=true;
}
/* For Close Quarters 2's files (cqb-door.js), which drive the same slots: the same helpers, not copies. */
S.cqcHelpers={setSlot,roomSpan,frame,inRoom,model:CQC};

/* Dead space: the part of a room none of the men in it can see from where they stand. Returns a place in
   the room from which most of it would be seen, and the man nearest to it, if it is worth moving for;
   else null. The floor is looked at on a grid, at the height of a man kneeling behind something. */
P.deadSpace=function(men     ,r     ){
 men=(Array.isArray(men)?men:[men]).filter(Boolean);
 if(!men.length)return null;
 const pts=[];
 for(let x=r.x0+.8;x<=r.x1-.8;x+=1.5)for(let y=r.y0+.8;y<=r.y1-.8;y+=1.5)if(!this.blocked(x,y,.3))pts.push({x,y});
 if(pts.length<4)return null;
 const eye=(p     ,q     )=>!this.ray({x:p.x,y:p.y,z:1.55},{x:q.x,y:q.y,z:1.0});
 const hidden=pts.filter(q=>!men.some((u     )=>eye(u,q)));
 if(hidden.length<Math.max(2,pts.length*.12))return null;
 let best=null,score=hidden.length*.5;
 for(const c of pts){
  if(men.some((u     )=>dist(c,u)<2))continue;
  const n=hidden.filter(q=>eye(c,q)).length;
  if(n>score){score=n;best=c;}
 }
 if(!best)return null;
 const man=men.slice().sort((a     ,b     )=>dist(a,best)-dist(b,best))[0];
 return{spot:best,man};
};

/* ---- reading a door and the room behind it (Close Quarters 5.6) -----------------------------------------

   Nothing here is a fixed pattern for a fixed house. Whatever the door, and whatever is behind it, the team works
   out from what is there where it stacks, where each man goes and what he looks at: how much wall there is either
   side of the door to stand against and which way the team came; inside, which way each man goes (across from the
   side he stacked on, if the room goes that way — through the door they cross, and nobody stands in it), what part
   of the room he answers for, and the place along the wall from which he sees the most of that part. A corridor, an
   L behind a screen, a room with a counter in it or a door in its corner each come out as what they are: a door in
   a corner has no wall on one side, so nobody stacks there and both men go the way the room goes, the second
   deeper; a room the first man sees all of from his point still gets the second man, because seeing is not
   covering — each man covers his own part of it, his sector. */

/* A place a man can stand at or within a pace of p: tried there, then stepping away from the wall (bx, by) and
    along it (ax, ay), to the hand's breadth — inside room r if there is one. */
P.freeNear=function(p     ,r     ,bx     ,by     ,ax     ,ay     ){
 for(const k of [0,.15,.3,.45,.6,.8,1]){
  for(const [ox,oy] of [[0,0],[bx,by],[ax,ay],[-ax,-ay],[bx+ax,by+ay]]){
   if(k===0&&(ox||oy))continue;
   const q={x:p.x+ox*k,y:p.y+oy*k};
   if((!r||inRoom(r,q,.25))&&!this.blocked(q.x,q.y,.27))return q;
  }
 }
 return null;
};
/* How much wall there is to stand against either side of a door, on the side the team is on. */
P.doorWall=function(d     ,from     ,F     ){
 const out     ={};
 for(const s of [1,-1]){
  let len=0;
  for(let a=(d.w||1.2)/2+.3;a<=4.6;a+=.25){
   const x=d.x-F.nx*.5+F.tx*s*a,y=d.y-F.ny*.5+F.ty*s*a;
   if(from&&!inRoom(from,{x,y},.15))break;
   if(this.blocked(x,y,.24))break;
   len=a-(d.w||1.2)/2;
  }
  out[s]=len;
 }
 return out;
};
/* The stack: all on one side when there is the wall for it — the side the team is coming from, so nobody crosses
   the open door to get there — or split either side of it when there are three or four and both sides have the
   wall; pressed to the wall, a pace apart, the first man at the edge of the door. Where each man looks: the first
   two across the doorway into the room, the last back the way they came. */
P.stackFor=function(d     ,from     ,F     ,n     ,approach     ,threats     ){
 const wall=this.doorWall(d,from,F),half=(d.w||1.2)/2;
 const need=(k     )=>.35+.75*(k-1)+.35;
 /* Seen from a doorway onto rooms not yet cleared (threats): a man on that wall is a man somebody behind that door
    can shoot while he waits. Of the sides that have the wall, the one out of their sight — and if the team must
    stack in sight of one, its last man covers that door rather than the way they came. */
 const seenFrom=(p     )=>(threats||[]).filter((t     )=>!this.ray({x:t.x-t.nx*.9,y:t.y-t.ny*.9,z:1.5},{x:p.x,y:p.y,z:1.3}));
 const spot=(s     ,k     )=>({x:d.x-F.nx*.45+F.tx*s*(half+.35+.75*k),y:d.y-F.ny*.45+F.ty*s*(half+.35+.75*k)});
 const exposure=(s     )=>{let e=0;for(let k=0;k<n;k++)e+=seenFrom(spot(s,k)).length;return e;};
 let side0=Math.sign((approach.x-d.x)*F.tx+(approach.y-d.y)*F.ty)||1;
 if(threats&&threats.length&&wall[-side0]>=need(n)&&exposure(-side0)<exposure(side0))side0=-side0;
 let layout;
 if(n>=3&&wall[1]>=need(Math.ceil(n/2))&&wall[-1]>=need(Math.ceil(n/2))&&!(threats&&threats.length&&exposure(side0)<exposure(-side0)))layout='split';
 else if(wall[side0]>=need(n))layout=side0;
 else if(wall[-side0]>=need(n))layout=-side0;
 else layout=wall[1]>=wall[-1]?1:-1;
 const pos=[];
 /* As many along the wall as there is wall for; the rest one behind the other, back from the door — the way a team
    lines up at the end of a narrow corridor. Places are worked out to the hand's breadth, not to the metre grid: a
    metre out from the wall is a metre further into the doorway's view, and a metre the other way is through it. */
 const room=(s     )=>Math.max(1,Math.floor((wall[s]-.35)/.75+1e-6));
 for(let i=0;i<n;i++){
  const s     =layout==='split'?(i%2?-side0:side0):layout,k=layout==='split'?Math.floor(i/2):i;
  const onWall=Math.min(k,room(s)-1),behind=k-onWall;
  const along=half+.35+.75*onWall;
  const p={x:d.x-F.nx*(.45+.8*behind)+F.tx*s*along,y:d.y-F.ny*(.45+.8*behind)+F.ty*s*along};
  const q=this.freeNear(p,from,-F.nx,-F.ny,F.tx*s,F.ty*s)||(from?this.floorIn(from,p):this.standable(p));
  pos.push({x:q.x,y:q.y,side:s,k});
 }
 const s1     =pos[0].side;
 let watch=null,most=0;
 for(const t of threats||[]){let k=0;for(const p of pos)if(!this.ray({x:t.x-t.nx*.9,y:t.y-t.ny*.9,z:1.5},{x:p.x,y:p.y,z:1.3}))k++;if(k>most){most=k;watch={x:t.x,y:t.y};}}
 return{layout,pos,side0,wall,watch,
  face:{x:d.x+F.nx*1.4-F.tx*s1*(half+.6),y:d.y+F.ny*1.4-F.ty*s1*(half+.6)},
  rear:watch||(from?{x:from.cx,y:from.cy}:{x:d.x-F.nx*6+F.tx*s1*2,y:d.y-F.ny*6+F.ty*s1*2})};
};
const READS=new Map();
/* The room from this door, for a team of `n` stacked like this: for each man, the side he goes to, the place he
   goes to, the way in to it (through the door and along the wall), the corner he looks at first, and his part of
   the room — the way he faces and how wide. */
P.roomRead=function(b     ,d     ,r     ,F     ,stack     ,n     ,team     ,sidesWant     ){
 /* The room's other ways in that lead to rooms nobody has cleared, or outside: the places a man in this room can be
    shot from by somebody he has not seen yet. Whoever covers one does it from the side of it, where he sees the
    doorway without standing in the line of it from deep in the next room. */
 const plan=this.planOf(b),threats=[];
 for(const o of plan.doors){
  if(o===d||!o.rooms.includes(r.id))continue;
  const other=o.rooms[0]===r.id?o.rooms[1]:o.rooms[0];
  const ro=other>=0?plan.rooms.find((x     )=>x.id===other):null;
  if(ro&&team!=null&&this.roomCleared(team,b,ro))continue;
  const G=frame(o,r);
  threats.push({x:o.x,y:o.y,nx:G.nx,ny:G.ny,w:o.w||1.1,ext:other<0});
 }
 const key=b.id+':'+d.x+':'+d.y+':'+r.id+':'+n+':'+stack.layout+':'+stack.side0+':'+this.gridVersion+':'+threats.map(t=>t.x+','+t.y).join(';')+(sidesWant?':s'+sidesWant.join(','):'')+(cqbPart('chain')?':pv':'');
 const hit=READS.get(key);if(hit)return hit;
 if(READS.size>500)READS.clear();
 const half=(d.w||1.2)/2,area=Math.max(1,(r.x1-r.x0)*(r.y1-r.y0)),step=area>80?1:.75;
 const pts=[];
 for(let x=r.x0+.55;x<=r.x1-.55;x+=step)for(let y=r.y0+.55;y<=r.y1-.55;y+=step)if(!this.blocked(x,y,.28))pts.push({x,y});
 const along=(p     )=>(p.x-d.x)*F.tx+(p.y-d.y)*F.ty,deep=(p     )=>(p.x-d.x)*F.nx+(p.y-d.y)*F.ny;
 const lo=F.tx?r.x0-d.x:r.y0-d.y,hi=F.tx?r.x1-d.x:r.y1-d.y;
 const ext     ={'1':Math.max(0,hi-half),'-1':Math.max(0,-lo-half)};
 const depth=F.nx?(F.nx>0?r.x1-d.x:d.x-r.x0):(F.ny>0?r.y1-d.y:d.y-r.y0);
 const open=(s     )=>ext[s]>=1;
 /* Which way each man goes. */
 const sides       =[];
 /* Close Quarters 2 (cqb-door.js): the sides the men actually went, read from what the man ahead did, when they are not
    the plan's ("opposite" read from movement, §5.4). */
 if(sidesWant)for(let i=0;i<n;i++){const s=sidesWant[i]||1;sides.push(open(s)?s:-s);}
 else for(let i=0;i<n;i++){
  if(stack.layout==='split'){const s=-stack.pos[i].side;sides.push(open(s)?s:-s);}
  else{const S0=stack.layout,first=open(-S0)?-S0:S0;sides.push(i%2===0?first:open(-first)?-first:first);}
 }
 const at=(a     ,dp     )=>this.floorIn(r,{x:d.x+F.tx*a+F.nx*dp,y:d.y+F.ty*a+F.ny*dp});
 /* Where the drill would put him: the first two along the wall they came in by, a metre off it, a metre short of
    the side wall (or no further than three from the door in a long room); a second man on the same side, deeper;
    the third and fourth deeper still, inside the first two. */
 const anchors=sides.map((s,i)=>{
  const e=ext[s],twin     =sides.slice(0,i).filter(x=>x===s).length;
  if(i<2&&!twin)return at(s*(half+clamp(e-1,.6,3.2)),Math.min(1,Math.max(.6,depth-.6)));
  return at(s*(half+clamp(e*.4,.5,2)),clamp(depth*(twin>1?.7:.5),1.6,Math.max(1.6,depth-.8)));
 });
 /* What each answers for: the part of the room nearest his place — his side, or the near or far of it. */
 const owner=pts.map(p=>{let best=0,bd=Infinity;anchors.forEach((q,i)=>{const dd=Math.hypot(p.x-q.x,p.y-q.y);if(dd<bd){bd=dd;best=i;}});return best;});
 if(n===1)owner.fill(0);
 const sees=(c     ,q     )=>!this.ray({x:c.x,y:c.y,z:1.55},{x:q.x,y:q.y,z:1.0});
 const funnel=(p     )=>Math.abs(along(p))<half+.35&&deep(p)<2;
 const pods       =[];
 for(let i=0;i<n;i++){
  let mine=pts.filter((p,k)=>owner[k]===i);
  if(mine.length>36){const k=mine.length/36;mine=mine.filter((p,j)=>Math.floor(j/k)!==Math.floor((j-1)/k));}
  /* Of the places near where the drill puts him, the one that sees the most of his part, nearest that place. */
  let best=null,bs=-Infinity;
  for(const c of pts){
   const off=Math.hypot(c.x-anchors[i].x,c.y-anchors[i].y);
   if(off>2.6||funnel(c)||this.blocked(c.x,c.y,.42))continue;
   if(pods.some(p=>Math.hypot(p.x-c.x,p.y-c.y)<1.3))continue;
   let v=0;for(const q of mine)if(sees(c,q))v++;
   /* Against each of those doorways: a man standing in front of one is seen from deep inside the room beyond
      it; a man who sees it from the side covers it. */
   let door=0;
   for(const t of threats){
    const dx=c.x-t.x,dy=c.y-t.y,dd=Math.hypot(dx,dy)||1,cos=(dx*t.nx+dy*t.ny)/dd;
    if(cos>.8&&dd<7)door-=2.5*(1-dd/7);
    else if(cos>.15&&cos<.8&&dd<6&&sees(c,{x:t.x+t.nx*.3,y:t.y+t.ny*.3}))door+=.8;
   }
   const s=6*(mine.length?v/mine.length:1)-off*1.2+door;
   if(s>bs){bs=s;best=c;}
  }
  const p=best||anchors[i];
  let fx=0,fy=0;for(const q of mine){const l=Math.hypot(q.x-p.x,q.y-p.y)||1;fx+=(q.x-p.x)/l;fy+=(q.y-p.y)/l;}
  const fa=mine.length?CinderDMath.atan2(fy,fx):CinderDMath.atan2(F.ny,F.nx);
  let w=.45;for(const q of mine){const qa=CinderDMath.atan2(q.y-p.y,q.x-p.x),da=Math.abs(CinderDMath.atan2(CinderDMath.sin(qa-fa),CinderDMath.cos(qa-fa)));if(da>w)w=da;}
  const s=sides[i];
  /* The way in: just through the door, a little to his side of it; then along the wall, a metre in, to his
     place — unless his place is deep in the room, when it is straight there from the door. */
  const thr=at(s*Math.min(.25,half*.4),.7);
  const hugAlong=clamp(Math.abs(along(p))-half,0,1.3);
  const via=deep(p)>2.2?[thr]:[thr,at(s*(half+hugAlong*.6),Math.min(1,deep(p)))];
  /* Close Quarters 2 (FLOW, the chain): the pivot just outside the opening on his line in, so a man stacked beside the
     frame turns round it in one step instead of being routed out and back round it by the walking grid (the merge found
     Nos. 1 and 2 stepping 0.3 m away from the door after the GO, 0.8 s each). Dropped by cqbRoute once he is past it. */
  if(cqbPart('chain')){const a0=s*Math.min(.25,half*.4);via.unshift({x:d.x+F.tx*a0-F.nx*.5,y:d.y+F.ty*a0-F.ny*.5});}
  /* The corner nearest him on his side, which is the first thing that can kill him once he is through. */
  const corner={x:d.x+F.tx*(s>0?hi-.3:lo+.3)+F.nx*.4,y:d.y+F.ty*(s>0?hi-.3:lo+.3)+F.ny*.4};
  pods.push({x:p.x,y:p.y,side:s,via,corner,face:{x:p.x+CinderDMath.cos(fa)*3,y:p.y+CinderDMath.sin(fa)*3},arc:clamp(w,.45,Math.PI/2)});
 }
 const read={pods,sides,ext,depth,threats};
 READS.set(key,read);
 return read;
};
/* Close-quarters movement: through the points given (the door, the wall), straight where nothing is in the way, by
   the route-finder where something is. */
P.clearLine=function(a     ,b     ){
 const n=Math.max(1,Math.ceil(dist(a,b)/.25));
 for(let i=1;i<=n;i++){const t=i/n;if(this.blocked(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,.24))return false;}
 return true;
};
P.cqbRoute=function(u     ,s     ){
 const pts=[...(s.via||[]),{x:s.x,y:s.y}];
 /* Points of the way already behind him are dropped: he goes on from where he is. */
 while(pts.length>1&&dist(u,pts[1])<dist(pts[0],pts[1]))pts.shift();
 const out=[];let at={x:u.x,y:u.y};
 for(const p of pts){
  if(this.clearLine(at,p))out.push({x:p.x,y:p.y});
  else{
   const leg=this.pathTo({x:at.x,y:at.y,team:u.team,memory:u.memory},p);
   if(!leg.length)return this.pathTo(u,{x:s.x,y:s.y});
   out.push(...leg);
  }
  at=p;
 }
 return out;
};

P.beginClearing=function(sec     ,men     ,b     ,taskId     ){
 sec.cqc={b:b.id,task:taskId,phase:'pick',since:this.time,target:null,attempts:0,entry:[],done:false,startMen:men.length};
 /* Close Quarters 2 (cqb-team.js, `pool`): a man already lost to the clearing (a broken leg, on escort) is not one of
    the men it starts with. */
 if(cqbPart('pool'))sec.cqc.startMen=men.filter((u     )=>!this.cqbPoolLost(u)).length;
 sec.drill='CLEAR';
 this.log?.(sec.key+' / CLEARING',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' is clearing the '+(b.kind||'building')+', room by room.');
};

/* The next door to go through: from outside, or from a room already cleared, into one that is not. */
P.nextEntry=function(sec     ,men     ,b     ){
 const plan=this.planOf(b),team=sec.team;
 const c=men.length?{x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length}:b;
 const cleared=(r     )=>r&&this.roomCleared(team,b,r);
 const cands       =[];
 for(const d of plan.doors){
  const [ia,ib]=d.rooms;
  const ra=plan.rooms.find((r     )=>r.id===ia),rb=ib>=0?plan.rooms.find((r     )=>r.id===ib):null;
  const sides=[[ra,rb],[rb,ra]];
  for(const [into,from] of sides){
   if(!into||cleared(into))continue;
   const fromOk=from?cleared(from):d.exterior;
   if(!fromOk)continue;
   /* Hot rooms first when they are close — that is where the fight is — and otherwise the nearest,
      so the clearing works through the building rather than hopping about it. */
   if(sec.cqc&&sec.cqc.bad&&sec.cqc.bad.has(d.x+':'+d.y+':'+into.id))continue;
   const hot=this.roomHot(sec,b,into);
   const s=Math.hypot(d.x-c.x,d.y-c.y)+(hot?-4:0)+(into.kind==='corridor'?-3:0);
   cands.push({s,door:d,into,from:from||null});
  }
 }
 /* By the way there, not as the crow flies: the nearest few by distance are checked for an actual
    route to the near side of the door, and a door with no way to it is not a door. */
 cands.sort((a,b)=>a.s-b.s);
 if(!cands.length)return null;
 /* From where a man actually is: the centre of a section can be inside a wall. */
 const lead     =[...men].sort((a,b)=>dist(a,cands[0].door)-dist(b,cands[0].door))[0]||c;
 const proxy={x:Math.round(lead.x),y:Math.round(lead.y),team,memory:lead.memory};
 let best=null,score=Infinity;
 for(const q of cands.slice(0,4)){
  const F=frame(q.door,q.into);
  const near=q.from?this.floorIn(q.from,{x:q.door.x-F.nx,y:q.door.y-F.ny}):this.standable({x:q.door.x-F.nx*1.2,y:q.door.y-F.ny*1.2});
  const route=Math.hypot(near.x-proxy.x,near.y-proxy.y)<2?[near]:this.pathTo(proxy,near);
  if(!route.length)continue;
  const s=route.length+(q.s-Math.hypot(q.door.x-c.x,q.door.y-c.y));
  if(s<score){score=s;best={door:q.door,into:q.into,from:q.from};}
 }
 /* No route found to any of them: still the nearest, not "nothing left to clear". */
 if(!best)best={door:cands[0].door,into:cands[0].into,from:cands[0].from};
 return best;
};

P.clearBuildingDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 const Q=sec.cqc,b=this.buildings[Q.b];
 if(!b){sec.cqc=null;return false;}
 const plan=this.planOf(b);
 sec.drill='CLEAR';
 /* Close Quarters 2 (design/CQB2.md §5.3, §5.12): who can go (`pool`) and the order through the house (`house`) are
    cqb-team.js's when the switches are on; off, everything below is 6.3.4's. */
 const POOL=cqbPart('pool'),HOUSE=cqbPart('house');
 /* ...and with `team` the section is a team (cqb-team.js): its men carry it (u.cqbt), their calls are sounds
    (cqb-calls.js), the numbers, the size and the chain through the door are read from the men (cqb-door.js). */
 const TEAM=cqbPart('team'),T=TEAM?this.cqbTeamFor(sec,men,b):null;
 if(T){
  T.drivenAt=this.time;
  if(Q.phaseWas!==Q.phase){if(Q.phaseWas!=null)this.cqbTeamLog(T,Q,'phase',{from:Q.phaseWas,secs:this.time-Q.phaseAt});Q.phaseWas=Q.phase;Q.phaseAt=this.time;}
  this.cqbTeamState(T,Q);
 }
 /* A section that has lost half its men in the building has lost the fight for it. It stops
    feeding men to a door that is killing them, and holds what it has from cover. */
 /* ...after it has lost somebody. With the floor of one, a man clearing alone had "lost half" before
    he had moved, and gave up at the start line (Boarding 2.9, found by the depot's shoot-house drill). */
 /* ...and a man who cannot go through a door any more (a broken leg, a prisoner to walk back) is lost to it as surely as
    a man who is dead: counted alive, the crippled section never reached its half and kept feeding them to the door. */
 const have=POOL?men.filter((u     )=>!this.cqbPoolLost(u)).length:men.length;
 if(Q.startMen&&have<Q.startMen&&have<=Math.max(1,Math.floor(Q.startMen*(1-CQC.breakShare)))){
  Q.done=true;Q.failed=true;
  this.shout?.(sec,men[0],'BACK! GET BACK!','flash');
  if(T)this.cqbTeamEnd(T,'failed');
  this.log?.(sec.key+' / CLEARING FAILED',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' has lost half its men in the '+(b.kind||'building')+' and has pulled back.');
  this.commandEvent?.(sec.team,'CONTACT',sec.key+' clearing failed');
  return 'failed';
 }
 /* Rooms we can see somebody in are not clear, whatever we thought. */
 for(const r of plan.rooms)if(this.roomCleared(sec.team,b,r)&&this.enemySeenIn(men,r))this.markCleared(sec.team,b,r,false);
 /* Close Quarters 2 (`posts`, §5.12, CC3): a cleared room the building's graph has turned suspect (a window nobody
    watched, a door left unheld: SEE's picture) is a room to clear again, and the re-clear is counted (M29). */
 if(T&&cqbPart('posts')&&this.roomCover&&!this.roomCover.cqbStub)
  for(const r of plan.rooms)if(this.roomCleared(sec.team,b,r)){const rc=this.roomCover(T,b,r);
   /* ...when there is a reason to: somebody seen or heard there since (the section's picture). A room that is only
      possibly re-entered (a door nobody could post) is counted as suspect, not walked back into: a pair that cannot post
      every door went round the house for ever behind a hider who was only possible (the shoot house, with SEE's picture
      in). Once per room in a clearing [E]. */
   const again=T.recleared||(T.recleared={});
   if(rc&&rc.suspect&&!again[r.id]){
    /* "Since": a report newer than the room's clearing, of somebody still a question (not a board down, not an unarmed
       figure the drill has read, not a prisoner or the dead). The merge found pairs walking back into the corridor for
       a report from before they had cleared it. */
    const clearedAt=this.cqcState.cleared[sec.team].get(roomKey(b,r))??-Infinity;
    const since=this.sectionPicture(sec.key).some((rep     )=>{if(!(rep.time>clearedAt)||this.time-rep.time>=CQC.hot||!inRoom(r,rep,-.3))return false;
     const e=rep.id!=null&&this.entity?this.entity(rep.id):null;
     return !(e&&(e.alive===false||e.pw||e.surrendered||e.captive||e.drillTarget&&(!e.drillTarget.up||e.drillTarget.kind==='noshoot')));});
    if(since){again[r.id]=this.time;this.markCleared(sec.team,b,r,false);T.reclears=(T.reclears||0)+1;this.cqbEmit?.('cqb:reclear',T.id,{b:b.id,r:r.id});}
    else{const sus=T.suspects||(T.suspects={});if(!sus[r.id]){sus[r.id]=this.time;T.suspectCount=(T.suspectCount||0)+1;}}
   }}
 /* Close Quarters 2 (D3): a room the team left held, not cleared (cqb-door.js), is cleared when SEE's picture of it says
    so (the team passing through it sees the rest once the rooms past its doorways are taken), and is held no longer when
    somebody is seen in it, or the building's graph has turned it suspect with a report from it since it was held. */
 if(T&&Q.held&&Q.held.size&&this.roomCover&&!this.roomCover.cqbStub)
  for(const r of plan.rooms){const h=Q.held.get(r.id);if(!h)continue;
   if(this.roomCleared(sec.team,b,r)){Q.held.delete(r.id);continue;}
   const rc=this.roomCover(T,b,r);
   if(rc&&rc.clear){Q.held.delete(r.id);this.markCleared(sec.team,b,r,true);
    this.cqbEmit?.('cqb:room-clear',T.id,{b:b.id,r:r.id,t:Math.round(this.time*10)/10,on:'sight',held:true});continue;}
   if(this.enemySeenIn(men,r)||rc&&rc.suspect&&this.sectionPicture(sec.key).some((rep     )=>rep.time>h.t&&this.time-rep.time<CQC.hot&&inRoom(r,rep,-.3))){
    Q.held.delete(r.id);this.cqbEmit?.('cqb:reclear',T.id,{b:b.id,r:r.id,held:true});}
  }
 /* The entry team: four riflemen if the section has them — not the gun, which covers from
    outside — refilled from the rest when men go down. */
 /* The entry team: the able men nearest the door — riflemen before the gun, which covers — and a
    man who is dressing his own wound, carrying somebody or flat on his back is replaced. */
 const able=POOL?(u     )=>this.cqbPoolOut(u)==null&&!(Q.skip&&Q.skip.has(u.id)):
  (u     )=>u.treating==null&&u.dragging==null&&u.carryingFor==null&&!(u.downUntil>this.time)&&!(u.stunUntil>this.time);
 const heavy=(u     )=>u.weapon==='MG'||u.weapon==='AT'||u.weapon==='MARKSMAN'||u.weapon==='MEDIC'?1:0;
 const SIZE=!!T&&cqbPart('size');
 let want=Math.min(4,Math.max(2,men.length-1));
 if(SIZE&&Q.plan&&Q.target)want=Q.plan.want;
 const pickTeam=(door     )=>{
  const pool=men.filter(able).sort((a     ,b     )=>heavy(a)-heavy(b)||dist(a,door)-dist(b,door));
  Q.entry=pool.slice(0,want).map((u     )=>u.id);
 };
 Q.entry=Q.entry.filter((id     )=>{const u=men.find((v     )=>v.id===id);return u&&able(u);});
 if(Q.target&&Q.entry.length<want&&Q.phase!=='entry'&&Q.phase!=='clear'){
  const pool=men.filter((u     )=>able(u)&&!Q.entry.includes(u.id)).sort((a     ,b     )=>heavy(a)-heavy(b)||dist(a,Q.target.door)-dist(b,Q.target.door));
  while(Q.entry.length<want&&pool.length)Q.entry.push(pool.shift().id);
 }
 const entry=Q.entry.map((id     )=>men.find((u     )=>u.id===id)).filter(Boolean);
 const support=men.filter((u     )=>!Q.entry.includes(u.id));
 if(Q.phase==='pick'){
  if(HOUSE&&t&&t.goal&&!Q.goal)Q.goal={x:t.goal.x,y:t.goal.y};
  /* Close Quarters 2 (`house`): by the way there, with the door already chosen kept, and never the same failure twice
     without a change; the bad list that was cleared and retried (the six-times door ping-pong) goes. */
  let next=HOUSE?this.cqbNextDoor(sec,entry.length?entry:men,b):this.nextEntry(sec,entry.length?entry:men,b);
  if(!HOUSE&&!next&&Q.bad&&Q.bad.size){Q.bad.clear();next=this.nextEntry(sec,entry.length?entry:men,b);}
  /* Close Quarters 2 (`house`): a task with a goal (the House mode's stair: FORCES hands it as {goal}) is done when the
     room the goal is in is held; the rooms off the way are left (REACH, §5.9, in its Stage 1 form). */
  const goal=HOUSE?Q.goal:null,goalRoom=goal?plan.rooms.find((q     )=>inRoom(q,goal,-.3)):null;
  if(goalRoom&&this.roomCleared(sec.team,b,goalRoom)){
   Q.done=true;
   this.log?.(sec.key+' / REACHED',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' has cleared the way through the '+(b.kind||'building')+'.');
   if(T){this.cqbEmit?.('cqb:building-clear',T.id,{b:b.id,reach:true,t:Math.round(this.time*10)/10});this.cqbTeamEnd(T,'done');}
   return true;
  }
  if(!next&&plan.rooms.some((r     )=>!this.roomCleared(sec.team,b,r))){
   /* Rooms left that there is no way into from anything we hold. Hold what we have. */
   Q.phase='stalled';Q.since=this.time;
   /* ...and what it holds is not a door to go back to: with the last room's door still the target, the hold ended in a
      stack on a room already cleared. */
   if(HOUSE){Q.target=null;Q.read=null;}
   /* Close Quarters 2 (D3): rooms held and not cleared are said, never counted clear. */
   if(T&&Q.held&&Q.held.size)this.cqbTeamLog(T,Q,'stall',{why:'held up: '+Q.held.size+' room'+(Q.held.size>1?'s':'')+' held, not cleared'});
   return false;
  }
  /* Close Quarters 2 (D3, §4.4b): "BUILDING CLEAR" when SEE's picture of the building agrees, with coverage driving: every
     room in it cleared by sight or on the leader's reading, or cleared and since turned suspect (re-cleared on a report,
     above; counted in the call). A room the team counts cleared that SEE's picture never had cleared is cleared again
     first. Not strictly allClear: a team that cannot post every window on contested ground would otherwise never call
     the building it has cleared room by room (the graph keeps running after the call, §4.4b). */
  if(!next&&T&&this.coverHouse&&!this.coverHouse.cqbStub){
   const H=this.coverHouse(T,b);
   if(H){
    const again=plan.rooms.filter((q     )=>{const st=H.rooms[q.id];return st&&st.state!=='clear'&&st.state!=='suspect';});
    if(again.length){
     for(const q of again)this.markCleared(sec.team,b,q,false);
     this.cqbTeamLog(T,Q,'stall',{why:'cleared again: '+again.length+' room'+(again.length>1?'s':'')+' SEE\'s picture never had cleared'});
     return false;
    }
    Q.suspectAtCall=plan.rooms.filter((q     )=>H.rooms[q.id]&&H.rooms[q.id].state==='suspect').length;
   }
  }
  if(!next){
   Q.done=true;
   this.shout?.(sec,entry[0]||men[0],'BUILDING CLEAR!','priority');
   this.log?.(sec.key+' / BUILDING CLEAR',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' has cleared the '+(b.kind||'building')+'.');
   this.commandEvent?.(sec.team,'SITREP',sec.key+' building clear');
   if(T){this.cqbEmit?.('cqb:building-clear',T.id,{b:b.id,t:Math.round(this.time*10)/10,suspect:Q.suspectAtCall||0});this.cqbTeamEnd(T,'done');}
   return true;
  }
  Q.target=next;Q.phase='stack';Q.since=this.time;Q.nearAt=null;Q.thrown=null;
  if(HOUSE){Q.eta=null;Q.checkAt=null;Q.left=null;Q.skip=null;}
  /* How many go in (cqb-team.js, `size`): what the room takes, if the leader can see it, by his knowledge. */
  if(SIZE){const L=men.find((u     )=>u.id===T.leader)||men[0];Q.plan=this.cqbTeamSize(T,b,next.into,next.door,men.filter(able),L);want=Q.plan.want;}
  /* The leader's read of the door (FORCES' MINDS.door): begun now, on the way; the team waits on it only if it is there
     first. */
  Q.doorRead=null;
  if(T&&this.cqbDoorRead&&!this.cqbDoorRead.cqbStub){const L=men.find((u     )=>u.id===T.leader)||men[0];if(L)Q.doorRead=this.cqbDoorRead(L,b,next.into,{n:want})||null;}
  pickTeam(next.door);
  return false;
 }
 /* Held up, or nothing picked to go into: hold what we have before anything asks where the door is (Beachhead 4.6 —
    stalled straight from the pick, with rooms left and no way into them, it came here with no door and threw). */
 if(Q.phase==='stalled'||!Q.target){
  if(Q.phase!=='stalled'){Q.phase='pick';return false;}
  this.holdDrill(sec,men,contact,'Held up clearing the building: holding the rooms already taken');
  sec.status='CLEARING: HELD UP';
  if(!Q.reported){Q.reported=true;this.commandEvent?.(sec.team,'CONTACT',sec.key+' held up in a building');}
  if(this.time-Q.since>40){Q.phase=Q.target?'stack':'pick';Q.attempts=CQC.attempts-1;Q.since=this.time;Q.thrown=null;}
  return false;
 }
 const {door:d,into:r,from}=Q.target;
 const F=frame(d,r);
 /* How deep the room is from the door: where a grenade goes. */
 const depth=F.nx?(F.nx>0?r.x1-d.x:d.x-r.x0):(F.ny>0?r.y1-d.y:d.y-r.y0);
 /* A room is hot if somebody has been seen or heard in it — or if it is the room the attack was
    sent to take: the brief says the enemy is there (Honours 2.8). */
 const hot=this.roomHot(sec,b,r)||(t&&t.at&&inRoom(r,t.at,-.3)?{x:t.at.x,y:t.at.y,time:this.time,briefed:true}:null);
 /* The door and the room, read from what is there (Close Quarters 5.6): the stack on the side of the door with the
    wall to stand against, and the side the team is coming from; in the room, where each man goes and what he
    answers for. Read once for this door and this team — and again if the team changes size. */
 if(!Q.read||Q.read.n!==entry.length||Q.read.door!==d||Q.read.v!==this.gridVersion){
  const n=Math.max(1,entry.length);
  const c=entry.length?{x:entry.reduce((s     ,u     )=>s+u.x,0)/entry.length,y:entry.reduce((s     ,u     )=>s+u.y,0)/entry.length}:{x:d.x-F.nx*3,y:d.y-F.ny*3};
  /* The doors off the room the team is stacking in that lead to rooms nobody has cleared. */
  const near       =[];
  if(from)for(const o of plan.doors){
   if(o===d||!o.rooms.includes(from.id))continue;
   const other=o.rooms[0]===from.id?o.rooms[1]:o.rooms[0],ro=other>=0?plan.rooms.find((x     )=>x.id===other):null;
   if(ro&&this.roomCleared(sec.team,b,ro))continue;
   const G=frame(o,from);near.push({x:o.x,y:o.y,nx:G.nx,ny:G.ny,hot:!!(ro&&this.roomHot(sec,b,ro))});
  }
  const stack=this.stackFor(d,from,F,n,c,near);
  /* Which of the stack's places can be seen through a door from a room somebody is known to be in: there a man waits
     on one knee. Overlooked by rooms nobody has shown himself in, a stack stays on its feet, ready to go. */
  stack.low=stack.pos.map((p     )=>near.some(t=>t.hot&&!this.ray({x:t.x-t.nx*.9,y:t.y-t.ny*.9,z:1.5},{x:p.x,y:p.y,z:1.3})));
  Q.read={n:entry.length,door:d,v:this.gridVersion,stack,near,room:this.roomRead(b,d,r,F,stack,n,sec.team)};
  /* Close Quarters 2 (cqb-team.js, `numbers`): numbers by position, the least way from each man to each place, with what
     each man's state costs (the fresher man leads). Only before the go: through the door the order is the order. */
  if(T&&Q.phase==='stack'&&cqbPart('numbers')&&entry.length>1){
   const order=this.cqbNumbers(T,Q,entry,stack.pos,T.leader);
   if(order!==entry){Q.entry=order.map((u     )=>u.id);entry.splice(0,entry.length,...order);}
  }
 }
 const STK=Q.read.stack,RM=Q.read.room;
 const stackAt=(i     )=>STK.pos[Math.min(i,STK.pos.length-1)];
 const podOf=(i     )=>RM.pods[i%RM.pods.length];

 /* The rest of the section. Outside: in cover watching the building. Inside: a man on each door
    off the cleared rooms into a room that is not, and the others out of the way. */
 this.clearingSupport(sec,support,b,plan,Q);

 /* Close Quarters 2 (cqb-door.js, `chain`): a loaded stance in the stack, each man's trunk between what he watches and
    the first leg of his way, so his first step needs no turn: No. 1 on the threshold and the near frame, No. 2 past him
    across the doorway, No. 3 the other way along the corridor, the last man the rear [P, doctrine §4]. 6.3.4 faced the
    whole stack across the doorway, and every man turned about 90° at GO. */
 const CHAIN=!!T&&cqbPart('chain');
 const stackFace=(i     ,last     )=>{
  if(last)return STK.rear;
  if(!CHAIN)return STK.face;
  if(i===0){const p=stackAt(0),s=Math.sign((p.x-d.x)*F.tx+(p.y-d.y)*F.ty)||1;return{x:d.x+F.nx*.8-F.tx*s*.2,y:d.y+F.ny*.8-F.ty*s*.2};}
  if(i===1)return STK.face;
  return STK.rear;
 };
 /* Close Quarters 2 (DEVICES' devices.js, through the contract's P.deviceFor): what goes in first, when that file is in
    and the team is a team. Its answer is taken whole: {kind, by, at} is thrown, {kind: null} is nothing, and null (its
    switch off, or the file not in) leaves 6.3.4's choice below. */
 const deviceOf=(stage     ,at     )=>T&&this.deviceFor&&!this.deviceFor.cqbStub?this.deviceFor(entry,d,r,{b,stage,hot:!!hot,briefed:!!(hot&&hot.briefed),at})||null:null;
 const throwIt=(dv     ,at     ,why     ,reach     )=>{
  const by=dv.by!=null?(typeof dv.by==='object'?dv.by:entry.find((u     )=>u.id===dv.by)):entry.find((u     )=>(u.grenadeLoad?.[dv.kind]||0)>0&&dist(u,d)<reach);
  const to=dv.at||at;
  if(!by||this.grenadeSafe&&!this.grenadeSafe(by,to,dv.kind))return false;
  if(!this.throwGrenade(by,to,dv.kind))return false;
  Q.thrown={kind:dv.kind,at:this.time,by:by.id};by.intent=why;return true;
 };
 if(Q.phase==='stack'){
  /* On the wall beside the door, up on his feet with his weapon up, at the walk a man can shoot from: the first
     man's muzzle across the doorway, the last man's back the way they came. */
  entry.forEach((u     ,i     )=>{const p=stackAt(i),last=i>0&&i===entry.length-1;
   setSlot(u,{x:p.x,y:p.y,cqb:true,posture:'fire',cqcPosture:STK.low&&STK.low[Math.min(i,STK.low.length-1)]?'crouch':'stand',pace:!this.indoors(u)&&dist(u,p)>14?'walk':'cqb',fire:{mode:'free'},
    face:stackFace(i,last),ready:true,task:'cqc',danger:Q.read.near,why:last?(STK.watch?'On the door, covering the door across from it':'On the door, covering the way they came'):'Stacked on the door, out of the doorway'});});
  /* Stacked when the two who go first are on the door and the rest are close behind; nobody waits
     for the last man to shuffle the final metre. */
  const stacked=entry.every((u     ,i     )=>dist(u,stackAt(i))<(i<2?CQC.stackReach:3));
  /* Close Quarters 2 (`pool`, §5.3, CC12): ready at the door. A man on his place with less than half a magazine left
     reloads while the stack waits ("RELOADING!", then "UP!"); the threshold is the `stack` tenet's (being ready at the
     door is its drill), so the untrained go through with what is left in the magazine. */
  if(T&&cqbPart('pool'))entry.forEach((u     ,i     )=>{
   const c=u.cqbt||(u.cqbt=S.cqbtMake());
   if(c.reloadAt!=null&&!(u.reloadUntil>this.time)){c.reloadAt=null;this.shout?.(sec,u,'UP!','routine');}
   if(c.reloadAt!=null||u.reloadUntil>this.time||dist(u,stackAt(i))>=CQC.stackReach||this.cqbContact(u)||!this.reloadWeapon)return;
   const w=this.ensureWeapon?this.ensureWeapon(u):null,mag=w&&w.magazine||30;
   if(mag>1&&(u.rounds||0)<mag*.5*this.cqbAvail(u,'stack')&&((u.reserveRounds||0)>0||Array.isArray(u.magazines)&&u.magazines.some((m     )=>m&&m.rounds>0))){
    this.reloadWeapon(u);
    if(u.reloadUntil>this.time){c.reloadAt=this.time;this.shout?.(sec,u,'RELOADING!','routine');}
   }
  });
  /* Close Quarters 2 (§5.4): the player as No. 1 is the point, and the team waits for him; if he stays away from the door
     6 s [E] the leader gives the point to somebody else (cqb-team.js numbers him last for it). */
  if(T&&entry[0]&&entry[0].possessed){
   if(dist(entry[0],stackAt(0))>=CQC.stackReach){Q.playerHeldAt??=this.time;if(this.time-Q.playerHeldAt>6&&!Q.playerPassed){Q.playerPassed=true;Q.read=null;}}
   else Q.playerHeldAt=null;
  }
  /* A room somebody is known to be in does not wait for the whole team to line up under its
     door: the first man on the door puts a grenade in, and the others close up while it goes. */
  if(hot&&!Q.thrown&&entry[0]&&dist(entry[0],stackAt(0))<CQC.stackReach+.4){
   const at=this.floorIn(r,{x:d.x+F.nx*Math.min(depth-1,2.6),y:d.y+F.ny*Math.min(depth-1,2.6)});
   /* Never a petrol bomb: the team is about to go through that door, and the room would still be
      burning when it did. */
   /* ...a stun grenade too, if that is all there is (Honours 2.8): a man who stands on a defended
      door until his partner has lined up behind him is a man the room has been watching. */
   const dv=deviceOf('door',at);
   if(dv){if(dv.kind)throwIt(dv,at,'Grenade into the room from the door',3.5);}
   else for(const kind of ['HE','FRAG','FLASH']){
    const man=entry.find((u     )=>(u.grenadeLoad?.[kind]||0)>0&&dist(u,d)<3.5);
    if(!man)continue;
    if(this.grenadeSafe&&!this.grenadeSafe(man,at,kind))continue;
    if(this.throwGrenade(man,at,kind)){Q.thrown={kind,at:this.time,by:man.id};man.intent='Grenade into the room from the door';break;}
   }
  }
  const wait=from?CQC.stackWait*.55:CQC.stackWait;
  /* The wait is counted from when the men are nearly there, not from when they were told: a team
     that starts fifty metres off is walking, not failing to stack. A door nobody is getting near
     at all, in the time the walk should take, is a door without a way to it. */
  const lead=entry[0];
  if(lead&&dist(lead,stackAt(0))<7){if(Q.nearAt==null)Q.nearAt=this.time;}
  else if(!HOUSE&&Q.nearAt==null&&lead&&this.time-Q.since>20+dist(lead,stackAt(0))*1.2){Q.nearAt=this.time-wait-1;}
  const waited=Q.nearAt!=null?this.time-Q.nearAt:0;
  sec.status='CLEARING: STACKING ON THE DOOR';
  if(HOUSE){
   /* Close Quarters 2: the patience is the walk's own time by the way there, and a team that is not getting there
      finds out why before it does anything else (cqb-team.js cqbPatience). */
   const v=this.cqbPatience(sec,Q,entry,stackAt,stacked);
   if(v){
    const key=d.x+':'+d.y+':'+r.id,sig=this.cqbFailSig(sec,men,b);
    this.cqbEmit?.('cqb:stall',sec.team,{why:v.why,act:v.act,door:key,t:Math.round(this.time*10)/10});
    if(v.act==='team'){
     /* Men not coming: the men are re-picked, not the door. */
     Q.skip??=new Set();for(const id of v.drop)Q.skip.add(id);
     Q.entry=Q.entry.filter((id     )=>!Q.skip.has(id));Q.eta=null;Q.checkAt=null;Q.read=null;
     return false;
    }
    (Q.fails??=[]).push({key,why:v.act==='room'?'room':'door',room:r.id,sig,t:this.time});
    if(Q.fails.length>24)Q.fails.shift();
    Q.commit=null;
    Q.phase=v.act==='hold'?'stalled':'pick';Q.since=this.time;Q.read=null;
    return false;
   }
  }else if(!stacked&&waited>wait&&entry.slice(0,2).some((u     ,i     )=>dist(u,stackAt(i))>=CQC.stackReach+1)){
   /* The two who go first never got to the door. It is not the door: try another. */
   (Q.bad??=new Set()).add(d.x+':'+d.y+':'+r.id);
   Q.phase='pick';Q.since=this.time;Q.read=null;
   return false;
  }
  /* Not with a fight going on round the door: the stack fights first, and goes in when it is over. */
  const fighting=entry.some((u     )=>{const e=this.cqbContact(u);return e&&!inRoom(r,e,-.2);});
  if(fighting){sec.status='CLEARING: CONTACT AT THE DOOR';Q.nearAt=this.time;return false;}
  if(Q.doorRead&&Q.doorRead.due>this.time){sec.status='CLEARING: THE LEADER READS THE DOOR';return false;}
  if(stacked||waited>wait){
   Q.phase='prep';Q.since=this.time;
   /* Close Quarters 2 (`calls`): the ready signal. A practised stack passes a silent squeeze forward from the last man,
      a touch at about 0.15-0.2 s a man (simple reaction to touch); the untrained talk at the door, "ready?" ... "ready.",
      and "STACKED!" is a sound the room hears [§5.5, E]. Which it is follows the leader's `stack` and `calls`, chosen by a
      hash of the team and the door, not a die. */
   if(T&&cqbPart('calls')){
    const L=entry.find((u     )=>u.id===T.leader)||entry[0],A=L?Math.min(this.cqbAvail(L,'stack'),this.cqbAvail(L,'calls')):1;
    const h=((T.id*2654435761+(d.x*131+d.y)*40503)>>>0)/4294967296;
    Q.silent=h<A;
    Q.readyAt=this.time+(Q.silent?.18*Math.max(0,entry.length-1):1.2);
    if(!Q.silent&&entry[0])this.shout?.(sec,entry[0],'STACKED!','routine');
   }else if(entry[0])this.shout?.(sec,entry[0],'STACKED!','routine');
  }
  return false;
 }
 if(Q.phase==='prep'){
  entry.forEach((u     ,i     )=>{const p=stackAt(i),last=i>0&&i===entry.length-1;
   setSlot(u,{x:p.x,y:p.y,cqb:true,posture:'fire',cqcPosture:STK.low&&STK.low[Math.min(i,STK.low.length-1)]?'crouch':'stand',pace:'cqb',fire:{mode:'free'},face:stackFace(i,last),ready:true,task:'cqc',danger:Q.read.near,why:'On the door, ready to go'});});
  if(!Q.thrown){
   /* Something in first. A room somebody is known to be in gets a blast grenade (a fragmentation
      one if that is all there is); a room nobody knows about gets a stun grenade; a room that
      is plainly empty — small, seen into, nothing reported — gets nobody's last grenade. */
   const at=this.floorIn(r,{x:d.x+F.nx*Math.min(depth-1,2.6),y:d.y+F.ny*Math.min(depth-1,2.6)});
   /* A petrol bomb used to be the fallback for a hot room on a second attempt, and the entry went
      in the moment the bottle broke — through the door into the fire. */
   /* A team with only a couple of stun grenades does not spend them on rooms nobody is known to be
      in: they are for the room that is defended (Honours 2.8 — the pairs used both on the empty side
      rooms and met the far room with nothing). */
   const bangs=entry.reduce((n     ,u     )=>n+(u.grenadeLoad?.FLASH||0),0);
   const order=hot?['HE','FRAG','FLASH']:bangs>=3?['FLASH']:[];
   let threw=false;
   const dv=deviceOf('prep',at);
   if(dv){if(dv.kind)threw=throwIt(dv,at,'Grenade into the room before the entry',4.5);}
   else for(const kind of order){
    const man=entry.find((u     )=>(u.grenadeLoad?.[kind]||0)>0&&dist(u,d)<4.5);
    if(!man)continue;
    if(this.grenadeSafe&&!this.grenadeSafe(man,at,kind))continue;
    if(this.throwGrenade(man,at,kind)){threw=true;Q.thrown={kind,at:this.time,by:man.id};man.intent='Grenade into the room before the entry';break;}
   }
   if(!threw)Q.thrown={kind:null,at:this.time};
  }
  /* Kit 6.7.3: still in No. 1's hands (kit.js, out and the pin pulled) it has not gone in: the bang is from its release */
  const waiting=Q.thrown.kind&&(this.grenadeInHand&&this.grenadeInHand(this.unitById(Q.thrown.by))||
   (this.grenades||[]).some((g     )=>g.owner===Q.thrown.by&&g.born>=Q.thrown.at-.01));
  sec.status=Q.thrown.kind?'CLEARING: '+(Q.thrown.kind==='FLASH'?'STUN GRENADE IN':'GRENADE IN'):'CLEARING: ENTRY';
  /* In on the bang — or, with nothing thrown, on the squeeze: the moment the team is set, not a second later. */
  if(!waiting&&this.time-Q.thrown.at>(Q.thrown.kind?.3:.05)&&!(Q.readyAt>this.time)){
   Q.phase='entry';Q.since=this.time;Q.entryMen=entry.length;Q.goAt=this.time;
   /* A silent stack goes on No. 1's move, and says nothing the room can hear. */
   if(!(T&&Q.silent))this.shout?.(sec,entry[0]||men[0],'GO! GO!','flash');
  }
  return false;
 }
 /* Close Quarters 2 (cqb-door.js, `chain`): through the door and the room, by the men's own cues. */
 if(CHAIN&&(Q.phase==='entry'||Q.phase==='clear'))
  return this.cqbEntry({sec,men,b,plan,Q,T,entry,r,d,F,STK,RM,stackAt,hot});
 if(Q.phase==='entry'||Q.phase==='clear'){
  /* Through the door one behind the other, close: each man goes when the man in front of him is through it, or
     when he should have been — never two in the doorway, and never a man left standing outside it. Through, he
     goes along the wall to his own point, his muzzle on the corner nearest him first and then over his part of the
     room; and the entry is carried out through fire. */
  /* A man clearing a room alone has nobody taking the other corners: his sector is the whole room, and
     his eyes go over all of it from where he stands (senses.js reads `arc`). With the arc of one man in
     a four-man entry he looked at a third of the room and called it clear (Boarding 2.9, found by the
     depot's solo shoot-house drill). */
  const alone=entry.length===1;
  const SECTORS=cqbPart('sectors');
  entry.forEach((u     ,i     )=>{
   let go;
   if(S.locomotionModel&&S.locomotionModel.on){
    /* Move 6.1: with a body under him a man takes the time he takes to get going and through, so a clock of 0.45 s
       a man put the next man into the doorway with the one in front still in it. He goes when the man in front is
       through it, 0.9 m past the door line, read from where that man actually is; the clock stays only as a long
       backstop (four times) for a man in front who has stopped in it. */
    const ahead=i>0?entry[i-1]:null,Fd=ahead&&Q.target?frame(Q.target.door,r):null;
    const through=!!(ahead&&Fd&&(ahead.x-Q.target.door.x)*Fd.nx+(ahead.y-Q.target.door.y)*Fd.ny>.9);
    go=Q.phase==='clear'||i===0||through||this.time-Q.since>=i*CQC.flow*4||!!ahead&&inRoom(r,ahead,.3);
   }else go=Q.phase==='clear'||i===0||this.time-Q.since>=i*CQC.flow||!!entry[i-1]&&inRoom(r,entry[i-1],.3);
   if(!go){const p=stackAt(i);
    setSlot(u,{x:p.x,y:p.y,cqb:true,posture:'fire',cqcPosture:'stand',pace:'cqb',fire:{mode:'free'},face:STK.face,ready:true,task:'cqc',why:'Next through the door'});return;}
   /* Part of the room hidden from all of them (a screen, a long hall's far end, the far side of a
      counter): the man nearest to where it can be seen goes there and looks before anybody calls it
      clear. */
   const pod=podOf(i);
   const checking=Q.phase==='clear'&&Q.deadSpot&&u.id===Q.deadMan;
   const p=checking?Q.deadSpot:pod;
   const span=checking||alone?roomSpan(p,r,SECTORS):null;
   const inside=inRoom(r,u,.3);
   setSlot(u,{x:p.x,y:p.y,cqb:true,posture:'fire',cqcPosture:'stand',pace:Q.phase==='entry'&&!inside?'entry':'cqb',forced:Q.phase==='entry',
    fire:{mode:'free'},via:inside||checking?null:pod.via,first:inside||checking?null:pod.corner,
    face:span?span.face:pod.face,arc:span?span.width:pod.arc,ready:true,task:'cqc',grenade:false,
    why:!inside?'Through the door':checking?'Checking the dead space':alone?'In the room, looking over all of it':'On his point, covering his part of the room'});
  });
  const lost=(Q.entryMen||entry.length)-entry.length;
  if(Q.entryMen&&lost/Q.entryMen>=CQC.fallback&&entry.length<2){
   /* Shot up in the doorway. Back out, and the next time a lethal grenade goes in first. */
   Q.attempts++;
   this.shout?.(sec,entry[0]||men[0],'BACK! BACK!','flash');
   this.log?.(sec.key+' / ENTRY FAILED',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' was stopped in the doorway and has backed out.');
   Q.phase=Q.attempts>=CQC.attempts?'stalled':'stack';Q.since=this.time;Q.thrown=null;
   return false;
  }
  const inAll=entry.every((u     )=>inRoom(r,u,.4));
  if(Q.phase==='entry'&&(inAll||this.time-Q.since>CQC.entryTime+entry.length*CQC.flow)){Q.phase='clear';Q.since=this.time;Q.quietSince=null;}
  const enemy=this.enemySeenIn(men,r);
  if(Q.phase==='clear'&&!entry.some((u     )=>inRoom(r,u,.4))&&this.time-Q.since>8){
   /* Nobody made it in. Back to the door and do it again. */
   Q.attempts++;Q.phase=Q.attempts>=CQC.attempts?'stalled':'stack';Q.since=this.time;Q.thrown=null;
   return false;
  }
  if(Q.phase==='clear'){
   if(enemy){Q.quietSince=null;sec.status='CLEARING: FIGHTING IN THE ROOM';}
   else{
    sec.status='CLEARING: IN THE ROOM';
    /* A room is not clear because men are in it but because every part of it has been looked at: the look starts
       when each man is on his point (or has had time to be), and takes as long as a room that size takes the
       eyes of men this good — a small room and a good team a second or so, a big one or a poor team three. */
    const there=(u     ,i     )=>{const p=Q.deadSpot&&u.id===Q.deadMan?Q.deadSpot:podOf(i);return dist(u,p)<1.1;};
    if(S.locomotionModel&&S.locomotionModel.on){
     /* Move 6.1: "on his point" and "had time to be" read from the men, not the clock. With a body a man is still
       walking in a metre short of his point, and a look started then was a look taken on the move, half of it with
       his trunk coming round (a room called clear with an armed man standing in it). He is on it when he is at it
       (as near as his slot asks, cqc.js executeCqbSlot) or stopped beside it. After six seconds a man who has stopped
       short of it and is not going on counts as being where he will be; twelve is the backstop for anything else. */
     const still=(u     )=>!(u.path&&u.path.length)&&((u._vx||0)*(u._vx||0)+(u._vy||0)*(u._vy||0))<.04;
     const onIt=(u     ,i     )=>{const p=Q.deadSpot&&u.id===Q.deadMan?Q.deadSpot:podOf(i),d=dist(u,p);
      return d<.45||d<1.1&&((u._vx||0)*(u._vx||0)+(u._vy||0)*(u._vy||0))<.09;};
     const placed=entry.every((u     ,i     )=>onIt(u,i)||this.time-Q.since>6&&still(u));
     if(placed||this.time-Q.since>12)Q.quietSince??=this.time;
    }else{
    const placed=entry.every(there);
    if(placed||this.time-Q.since>6)Q.quietSince??=this.time;
    }
    const eye=entry.reduce((s     ,u     )=>s+(this.skill?this.skill(u,'fieldcraft'):.5),0)/Math.max(1,entry.length);
    const hold=clamp((CQC.look[0]+(r.area||30)/(Math.max(1,entry.length)*CQC.areaPerMan))*(1.35-.7*eye),CQC.look[0],CQC.look[1]);
    const mover=Q.deadMan!=null?entry.find((u     )=>u.id===Q.deadMan):null;
    if(mover&&Q.deadSpot&&dist(mover,Q.deadSpot)>1.2)Q.quietSince=null;
    const held=Q.quietSince!=null&&this.time-Q.quietSince>=hold&&entry.some((u     )=>inRoom(r,u,.4));
    if(held&&!Q.deadChecked){
     Q.deadChecked=true;
     const dead=this.deadSpace(entry,r);
     /* ...unless getting there means walking past a doorway onto rooms nobody has cleared — down a corridor past its
        side doors to see round a baffle at the end of it. That is left until those rooms are clear: the man who
        went first in the old drill was shot from a side room on his way. */
     /* Close Quarters 2 (`sectors`, §4.8): an opening is a threat only if it is onto space nobody has reason to think
        clear. The street the team came in from is not uncleared space; it was a threat here only because outside has no
        room record, and it vetoed the lone man's one look at the armed figure behind the hall's screen on every seed
        (study item 6). It stays a threat while the section has seen or heard somebody out there by it. */
     const threatsNow=SECTORS?(RM.threats||[]).filter((t     )=>!t.ext||this.sectionPicture(sec.key).some((rep     )=>this.time-rep.time<25&&Math.hypot(rep.x-t.x,rep.y-t.y)<12&&!this.buildingWith(rep,.2))):RM.threats;
     const exposed=dead&&(threatsNow||[]).some((t     )=>{
      const seg=(a     ,b2     )=>{const n=Math.max(1,Math.ceil(dist(a,b2)/.5));for(let k=0;k<=n;k++){const p={x:a.x+(b2.x-a.x)*k/n,y:a.y+(b2.y-a.y)*k/n};
       const dx=p.x-t.x,dy=p.y-t.y,dd=Math.hypot(dx,dy)||1;if(dd<7&&(dx*t.nx+dy*t.ny)/dd>.55&&!this.ray({x:t.x-t.nx*.6,y:t.y-t.ny*.6,z:1.5},{x:p.x,y:p.y,z:1.3}))return true;}return false;};
      return seg(dead.man,dead.spot);
     });
     if(dead&&!exposed){Q.deadSpot=dead.spot;Q.deadMan=dead.man.id;Q.quietSince=null;return false;}
    }
    if(held){
     this.markCleared(sec.team,b,r,true);
     this.shout?.(sec,entry.find((u     )=>inRoom(r,u,.4))||entry[0],'CLEAR!','routine');
     Q.phase='pick';Q.since=this.time;Q.deadChecked=false;Q.deadSpot=null;Q.deadMan=null;Q.read=null;
    }
   }
  }else sec.status='CLEARING: ENTRY';
  return false;
 }
 if(Q.phase==='stalled'){
  // It has not been possible to take this room. Hold what we have, and tell the company.
  this.holdDrill(sec,men,contact,'Held up clearing the building: holding the rooms already taken');
  sec.status='CLEARING: HELD UP';
  if(!Q.reported){Q.reported=true;this.commandEvent?.(sec.team,'CONTACT',sec.key+' held up in a building');}
  if(this.time-Q.since>40){Q.phase='stack';Q.attempts=CQC.attempts-1;Q.since=this.time;Q.thrown=null;}
  return false;
 }
 return false;
};

/* The men who are not in the entry team while it works. */
/* The Stronghold 7.0.3 (S.supportLiftModel): the lift is known, not only heard. A support man who missed "GO" went on
   firing onto the room his friends had gone into, because seeing them was asked only at that moment, with them already
   through the door and out of his sight: in a section assault on a held house (the gallery's assault:7:corner:4) the two
   men outside put five rounds into three of their own in three seconds, every hit of the fight. A man who has watched
   the stack form on the door knows they are going in; so does one who heard the bang of what went in first. And nobody
   fires at the door itself once the stack is on it: the first man is beside it, and breaching, in front of it. */
const LIFTM=S.supportLiftModel||(S.supportLiftModel={on:true,see:45,bang:60,stats:{saw:0,bang:0,lifted:0}});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('supportLiftModel'))L.push('supportLiftModel');}
P.clearingSupport=function(sec     ,support     ,b     ,plan     ,Q     ){
 if(!support.length)return;
 if(LIFTM.on===true&&Q.target){
  const k=Q.target.door.x+','+Q.target.door.y+'>'+Q.target.into.id;
  if(Q.liftFor!==k){Q.liftFor=k;Q.saw={};}
  if((Q.phase==='stack'||Q.phase==='prep')&&this.time>=(Q.sawAt||0)){
   Q.sawAt=this.time+1;
   const sp=Q.read&&Q.read.stack&&Q.read.stack.pos;
   if(sp)for(const u of support)if(!Q.saw[u.id]&&sp.slice(0,2).some((p     )=>dist(u,p)<LIFTM.see&&!this.ray({x:u.x,y:u.y,z:1.5},{x:p.x,y:p.y,z:1.3}))){Q.saw[u.id]=1;LIFTM.stats.saw++;}
  }
 }
 /* Close Quarters 2 (`support`, §5.15): worked out again only when something it depends on has changed (the team's
    phase, its door, the rooms held, who is in support, the ground, the section's picture of the enemy), not ten times a
    second: it was more than half of the drill's cost (critique-perf F4). In between, each man keeps the place he was
    given. */
 if(cqbPart('support')){
  let rep=0,last=0;for(const x of this.sectionPicture(sec.key))if(this.time-x.time<30){rep++;if(x.time>last)last=x.time;}
  const key=[b.id,Q.target&&(Q.phase==='stack'||Q.phase==='prep')?1:0,Q.target?Q.target.door.x+','+Q.target.door.y+'>'+Q.target.into.id:'',
   plan.rooms.filter((r     )=>this.roomCleared(sec.team,b,r)).map((r     )=>r.id).join(','),support.map((u     )=>u.id).join(','),this.gridVersion,rep,Math.round(last/5),
   /* ...and, lifting and shifting (`team`), what each has heard since the go, and once a second what he can see. */
   Q.goAt!=null&&(Q.phase==='entry'||Q.phase==='clear')&&this.cqbHeard?support.map((u     )=>this.cqbHeard(u,['GO','ROOM CLEAR','SHORT ROOM'],Q.goAt-.01)?1:0).join('')+Math.floor(this.time):'',
   /* (S.supportLiftModel) who has seen the stack, and whether the stack is on the door */
   LIFTM.on===true?Object.keys(Q.saw||{}).join(',')+(Q.nearAt!=null?'n':'')+
    /* ...and where the rest of the section is, to two metres, and who of it is down: what the fire is kept off */
    this.units.filter((v     )=>v.team===sec.team&&v.squad===sec.key&&!v.dead&&!support.includes(v)).map((v     )=>Math.round(v.x/2)+','+Math.round(v.y/2)+(v.alive&&!v.incapacitated?'':'d')).join(';'):''].join('|');
  const C=Q.supCache;
  if(C&&C.key===key&&support.every((u     )=>C.slots.has(u.id))){for(const u of support)setSlot(u,C.slots.get(u.id));return;}
  this.clearingSupportNow(sec,support,b,plan,Q);
  Q.supCache={key,slots:new Map(support.map((u     )=>[u.id,u.slot]))};
  return;
 }
 return this.clearingSupportNow(sec,support,b,plan,Q);
};
P.clearingSupportNow=function(sec     ,support     ,b     ,plan     ,Q     ){
 const team=sec.team;
 const cleared=plan.rooms.filter((r     )=>this.roomCleared(team,b,r));
 if(!cleared.length){
  /* Nobody in yet: cover the building from outside, from cover, a spread of angles on it. */
  const c={x:b.x,y:b.y};
  const base=Q.target?Q.target.door:c;
  /* While the entry team is getting to the door, fire goes onto the room it is going into — its
     windows and the door itself — to keep the heads in it down. Lifted once the team is in. */
  const aims       =[];
  if(Q.target&&(Q.phase==='stack'||Q.phase==='prep')){
   const R=Q.target.into;
   for(const w of plan.windows||[])if(w.room===R.id)aims.push({x:w.x,y:w.y});
   /* (S.supportLiftModel) the door only while the stack is still on its way to it */
   if(!(LIFTM.on===true&&(Q.nearAt!=null||Q.phase==='prep')&&aims.length))aims.push({x:Q.target.door.x,y:Q.target.door.y});
  }
  /* Close Quarters 2 (`support`, §5.15, CC13): lift and shift by what each man of the support has heard and seen. Until he
     hears "GO" (or sees his friends at the room) he keeps firing onto the room they are going into; once he knows they are
     going in he lifts from it and shifts to the windows of rooms beyond it, two rooms or more away by the plan, never the
     room next to theirs. A man who missed the call fires into the room his friends have entered: the real failure, from
     hearing, never from a rule. */
  const LIFT=cqbPart('support')&&cqbPart('team')&&Q.target&&Q.goAt!=null&&(Q.phase==='entry'||Q.phase==='clear');
  const aimsFor     =(u     )=>{
   if(!LIFT)return aims;
   const into=Q.target.into,goHeard=this.cqbHeard&&this.cqbHeard(u,['GO','ROOM CLEAR','SHORT ROOM'],Q.goAt-.01);
   const seesThem=!goHeard&&(Q.entry||[]).some((id     )=>{const v=this.unitById?this.unitById(id):this.units[id];
    return v&&v.alive&&dist(v,Q.target.door)<3&&dist(u,v)<40&&!this.ray({x:u.x,y:u.y,z:1.5},{x:v.x,y:v.y,z:1.3});});
   /* (S.supportLiftModel) ...or knows it from before the go: he watched the stack on the door, or heard the bang */
   const knows=LIFTM.on===true&&(Q.saw&&Q.saw[u.id]||Q.thrown&&Q.thrown.kind&&dist(u,Q.target.door)<LIFTM.bang);
   if(knows&&!goHeard&&!seesThem)LIFTM.stats.lifted++;
   if(!goHeard&&!seesThem&&!knows){const a=[];for(const w of plan.windows||[])if(w.room===into.id)a.push({x:w.x,y:w.y});a.push({x:Q.target.door.x,y:Q.target.door.y});return a;}
   const G=this.cqbRoomGraph?this.cqbRoomGraph(b):null;if(!G)return[];
   /* Rooms two doors or more from the one they are in, not cleared. */
   const near=new Set([into.id]);for(const dd of G.doorsOf.get(into.id)||[])for(const id of dd.rooms)if(id>=0)near.add(id);
   const a=[];for(const w of plan.windows||[]){const rr=G.byId.get(w.room);if(rr&&!near.has(w.room)&&!this.roomCleared(team,b,rr))a.push({x:w.x,y:w.y});}
   return a;
  };
  support.forEach((u     ,i     )=>{
   const a=CinderDMath.atan2(base.y-c.y,base.x-c.x)+(i-(support.length-1)/2)*.5;
   const R=Math.max(b.w,b.d)/2+9;
   const want=this.standable(this.clampMap({x:c.x+CinderDMath.cos(a)*R,y:c.y+CinderDMath.sin(a)*R}));
   const cov=this.findCover(u,c,want,{radius:6,fire:true,allowExposed:true});
   const p=cov||want;
   let mine=aimsFor(u);
   /* (S.supportLiftModel) ...and never onto a window or door with one of his own beside it, nor along a line that passes
      one lying wounded: the stack is under those windows, and a man down by the wall was hit eight times in five seconds
      by the fire meant for the room above him (line-of-fire.js clears a man lying under the line, and area fire is not
      laid that finely). */
   if(LIFTM.on===true&&mine.length){
    const own=this.units.filter((v     )=>v!==u&&v.team===sec.team&&!v.dead&&!v.pw&&!v.editorRemoved&&!v.hostage&&Math.hypot(v.x-u.x,v.y-u.y)<60);
    const segNear=(a     ,c     ,p     ,r     )=>{const dx=c.x-a.x,dy=c.y-a.y,l=dx*dx+dy*dy||1,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1);return Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y)<r;};
    mine=mine.filter((a     )=>!own.some((v     )=>Math.hypot(v.x-a.x,v.y-a.y)<3.5||(!v.alive||v.incapacitated||v.posture==='prone')&&segNear(u,a,v,1.1)));
    if(!mine.length)LIFTM.stats.lifted++;
   }
   const aim=mine.length?mine[i%mine.length]:null;
   setSlot(u,{x:p.x,y:p.y,posture:'fire',pace:'run',fire:aim?{mode:'area',at:{x:aim.x,y:aim.y}}:{mode:'free'},face:aim||c,task:'cqc-support',
    why:aim?'Fire onto the windows of the room the others are going into':'Covering the building while the others go in'});
  });
  return;
 }
 /* Inside: the doors from cleared rooms into rooms that are not — other than the one being
    entered — each get a man, off to the side of it; everybody else waits in a cleared room. */
 const holds=[];
 for(const d of plan.doors){
  if(Q.target&&d===Q.target.door)continue;
  const ra=plan.rooms.find((r     )=>r.id===d.rooms[0]),rb=d.rooms[1]>=0?plan.rooms.find((r     )=>r.id===d.rooms[1]):null;
  for(const [mine,theirs] of [[ra,rb],[rb,ra]]){
   if(!mine||!this.roomCleared(team,b,mine))continue;
   if(theirs&&this.roomCleared(team,b,theirs))continue;
   if(!theirs&&!d.exterior)continue;
   const F=frame(d,mine);
   const p=this.floorIn(mine,{x:d.x+F.nx*CQC.doorGuard+F.tx*1.4,y:d.y+F.ny*CQC.doorGuard+F.ty*1.4});
   holds.push({p,face:{x:d.x,y:d.y},cone:{x:d.x,y:d.y,nx:F.nx,ny:F.ny}});
  }
 }
 /* Close Quarters 2 (cqb-team.js, `posts`): the doorways the team's way passes in front of are posted first. */
 const posted=this.cqbPostOrder?this.cqbPostOrder(sec,b,plan,Q,holds):holds;
 const stage=cleared[cleared.length-1];
 support.forEach((u     ,i     )=>{
  const h=posted[i];
  if(h)setSlot(u,{x:h.p.x,y:h.p.y,posture:'fire',cqcPosture:'crouch',pace:'run',fire:{mode:'free'},face:h.face,task:'cqc-support',grenade:true,why:'Holding a door onto a room not yet cleared'});
  else{const p=this.floorIn(stage,{x:stage.cx+(i%2?1:-1),y:stage.cy+(i%3-1)});
   setSlot(u,{x:p.x,y:p.y,posture:'fire',cqcPosture:'crouch',pace:'run',fire:{mode:'free'},face:{x:b.x,y:b.y},task:'cqc-support',why:'In a cleared room, ready to go in next'});}
 });
};

/* ---- holding a building -------------------------------------------------------------------------- */

P.buildingDefence=function(sec     ,men     ,contact     ,t     ,b     ,quiet     ){
 const plan=this.planOf(b);
 if(!plan.windows||!plan.windows.length)return false;
 /* Posts are for the men free to take them: not the Stronghold's guard, whose work is the hostages (hold-depth.js holds
    him out the same way). Posted, he kept his place by the hostages, as the Stronghold pins him, but took the post's
    arc for his eyes, a window across the room he was not at, and watched it in place of their door until a noise
    turned him (7.3.2). */
 men=men.filter((u     )=>!(u.sh&&u.sh.role==='guard'));
 const recent=contact&&this.time-contact.time<40?contact:null;
 let face=recent||t.face;
 if(!face){const a=this.enemyBearing(sec.team,b);face={x:b.x+CinderDMath.cos(a)*80,y:b.y+CinderDMath.sin(a)*80};}
 const fa=CinderDMath.atan2(face.y-b.y,face.x-b.x);
 /* Anybody of theirs inside? The rooms they are in, from the section's picture. */
 const breached       =[];
 for(const r of plan.rooms)if(this.roomHot(sec,b,r)&&this.sectionPicture(sec.key).some((rep     )=>this.time-rep.time<15&&inRoom(r,rep,-.2)))breached.push(r);
 const key=Math.round(fa/.7)+':'+breached.map(r=>r.id).join(',')+':'+men.map((u     )=>u.id).join(',');
 const D=sec.bdef;
 if(!D||D.key!==key||D.b!==b.id||this.time-D.at>30){
  const posts     =[];
  /* Windows on the threatened sides: a man set back from each, in the room, not in the frame. */
  for(const w of plan.windows){
   const r=plan.rooms.find((q     )=>q.id===w.room);if(!r||breached.includes(r))continue;
   const F=frame({axis:w.axis,x:w.x,y:w.y},r);
   const out=CinderDMath.atan2(-F.ny,-F.nx),align=CinderDMath.cos(out-fa);
   if(align<.15)continue;
   const p=this.floorIn(r,{x:w.x+F.nx*1.4,y:w.y+F.ny*1.4});
   posts.push({p,score:align*3+(r.kind==='hall'?.5:0),room:r.id,face:{x:w.x-F.nx*40,y:w.y-F.ny*40},kind:'window'});
  }
  /* Doors: the exterior doors on the threatened side, each covered from inside and off to the side. */
  for(const d of plan.doors){
   if(!d.exterior)continue;
   const r=plan.rooms.find((q     )=>q.id===d.rooms[0]);if(!r||breached.includes(r))continue;
   const F=frame(d,r);const out=CinderDMath.atan2(-F.ny,-F.nx),align=CinderDMath.cos(out-fa);
   const p=this.floorIn(r,{x:d.x+F.nx*CQC.doorGuard+F.tx*1.5,y:d.y+F.ny*CQC.doorGuard+F.ty*1.5});
   posts.push({p,score:1.5+align*1.5,room:r.id,face:{x:d.x,y:d.y},kind:'door'});
  }
  /* A room they are in: every door into it from a room of ours is covered, and those men may
     throw into it. */
  for(const r of breached)for(const d of plan.doors){
   if(!d.rooms.includes(r.id))continue;
   const other=plan.rooms.find((q     )=>q.id!==r.id&&d.rooms.includes(q.id));if(!other||breached.includes(other))continue;
   const F=frame(d,other);
   const p=this.floorIn(other,{x:d.x+F.nx*CQC.doorGuard+F.tx*1.3,y:d.y+F.ny*CQC.doorGuard+F.ty*1.3});
   posts.push({p,score:6,room:other.id,face:{x:d.x,y:d.y},kind:'breach'});
  }
  /* Never in a doorway — any doorway, not only the one a post was meant for: a room with three
     doors has a post near one of them that is in the way of another. */
  const clearOfDoors=(p     )=>!plan.doors.some((d     )=>Math.hypot(p.x-d.x,p.y-d.y)<1.3)&&!(plan.windows||[]).some((w     )=>Math.hypot(p.x-w.x,p.y-w.y)<1.05);
  for(const q of posts)if(!clearOfDoors(q.p)){
   const r=plan.rooms.find((z     )=>z.id===q.room);let moved=null;
   for(let ring=1;ring<=2&&!moved;ring++)for(let a=0;a<8&&!moved;a++){
    const c={x:Math.round(q.p.x+CinderDMath.cos(a*Math.PI/4)*ring),y:Math.round(q.p.y+CinderDMath.sin(a*Math.PI/4)*ring)};
    if(r&&inRoom(r,c,.5)&&!this.blocked(c.x,c.y,.3)&&clearOfDoors(c))moved=c;
   }
   if(moved)q.p=moved;else q.score=-1e9;
  }
  for(let i=posts.length-1;i>=0;i--)if(posts[i].score<-1e8)posts.splice(i,1);
  posts.sort((a     ,b     )=>b.score-a.score);
  const slots     ={},perRoom     ={};
  /* (The arena 7.189) the posts the side's other sections already hold in this building are taken: with two sections in one
     house each posted its men on the same places, from its own count */
  for(const k in this.sectionAI||{}){const o=this.sectionAI[k];if(!o||o===sec||o.team!==sec.team||!o.bdef||o.bdef.b!==b.id||this.time-o.bdef.at>30)continue;
   for(const id in o.bdef.slots){const z=o.bdef.slots[id],v=this.unitById?this.unitById(+id):this.units.find((w     )=>w.id===+id);
    if(!z||z.kind==='reserve'||!z.at||!v||!v.alive||v.squad!==k||!(v.slot&&v.slot.task==='cqc-defend'))continue;
    for(const q of posts)if(!q.taken&&Math.hypot(q.p.x-z.at.x,q.p.y-z.at.y)<1){q.taken=true;if(q.kind==='window')perRoom[q.room]=(perRoom[q.room]||0)+1;}}}
  const order=[...men].sort((a,b)=>(a.weapon==='MG'?-1:0)-(b.weapon==='MG'?-1:0)||a.id-b.id);
  for(const u of order){
   let pick     =null;
   for(const q of posts){
    if(q.taken)continue;
    if(q.kind==='window'&&(perRoom[q.room]||0)>=CQC.perRoom)continue;
    if(u.weapon==='MG'&&q.kind!=='window'&&posts.some((z     )=>!z.taken&&z.kind==='window'))continue;
    pick=q;break;
   }
   if(!pick){
    // Nowhere left at a window or a door: in reserve in the middle of the building.
    const mid     =plan.rooms.filter((r     )=>!breached.includes(r)).sort((p     ,q     )=>Math.hypot(p.cx-b.x,p.cy-b.y)-Math.hypot(q.cx-b.x,q.cy-b.y))[0];
    if(mid){let p=this.floorIn(mid,{x:mid.cx,y:mid.cy});
     if(plan.doors.some((d     )=>Math.hypot(p.x-d.x,p.y-d.y)<1.3))p=this.floorIn(mid,{x:mid.cx+1,y:mid.cy+1});
     slots[u.id]={p,face,kind:'reserve'};}
    continue;
   }
   pick.taken=true;perRoom[pick.room]=(perRoom[pick.room]||0)+1;
   /* Close Quarters 2 (FORCES' cqb-forces.js, §5.15): each post scored by the man's `hold`; the post itself when off. */
   let post={p:pick.p,face:pick.face,kind:pick.kind,room:pick.room};
   if(this.cqbDefPost&&!this.cqbDefPost.cqbStub)post=this.cqbDefPost(u,post,b,plan)||post;
   slots[u.id]={p:post.p,face:post.face,kind:post.kind,at:pick.p};
  }
  sec.bdef={key,b:b.id,at:this.time,slots};
 }
 const why     ={window:'Back from the window, in the room, covering his arc',door:'Covering the door from the side of the room',
  breach:'They are in the next room: covering the door into it',reserve:'In reserve inside the building'};
 for(const u of men){
  const s=sec.bdef.slots[u.id];if(!s)continue;
  setSlot(u,{x:s.p.x,y:s.p.y,posture:'fire',cqcPosture:s.kind==='reserve'?'crouch':undefined,pace:'run',task:'cqc-defend',
   fire:recent&&s.kind==='window'?{mode:'area',at:{x:recent.x,y:recent.y}}:{mode:'free'},face:s.face,grenade:s.kind==='breach',
   why:why[s.kind]||'Holding the building'});
 }
 if(!quiet){sec.drill='DEFEND';sec.status=breached.length?'FIGHTING IN THE BUILDING':recent?'ENGAGED FROM THE BUILDING':'HOLDING THE BUILDING';}
 return true;
};

/* ---- wiring into the drills ------------------------------------------------------------------------ */

const Q_b=(sec     )=>sec.cqc?sec.cqc.b:null;
if(baseAttack)P.attackDrill=function(sec     ,men     ,teams     ,contact     ,t     ,style     ,stance     ){
 /* Out of a building the section has failed to take: back the way it came, covering itself, to
    where it formed up — not holding in the rooms it got to, where the men who beat it can see it. */
 if(sec.phase==='failed'&&sec.leaveBuilding!=null){
  const b=this.buildings[sec.leaveBuilding];
  const inside=b&&men.some((u     )=>Math.abs(u.x-b.x)<b.w/2+2&&Math.abs(u.y-b.y)<b.d/2+2);
  if(inside&&this.withdrawDrill){
   const back=sec.assemblyPoint||this.rallyPoint?.(sec.team,sec.centre||men[0])||men[0];
   this.withdrawDrill(sec,men,teams,contact,{...t,type:'WITHDRAW',at:back});
   sec.status='PULLING OUT OF THE BUILDING';
   return;
  }
  sec.leaveBuilding=null;
 }
 if(sec.cqc&&sec.cqc.task===t.id&&!sec.cqc.done){
  const done=this.clearBuildingDrill(sec,men,teams,contact,t);
  if(!done)return;
  if(done==='failed'){sec.phase='failed';sec.failedAt=this.time;sec.leaveBuilding=Q_b(sec);}
  else{sec.phase='consolidate';sec.consolidatedAt=this.time;}
 }
 baseAttack.call(this,sec,men,teams,contact,t,style,stance);
 /* The assault has reached a building that is the objective, or that the enemy on the objective
    is in: it becomes the clearing of that building. */
 if(sec.phase==='assault'&&!(sec.cqc&&sec.cqc.task===t.id)){
  const b=this.objectiveBuilding(sec,t,contact);
  if(b&&men.some((u     )=>Math.abs(u.x-b.x)<b.w/2+CQC.engage&&Math.abs(u.y-b.y)<b.d/2+CQC.engage)){
   const plan=this.planOf(b);
   if(plan.rooms.some((r     )=>!this.roomCleared(sec.team,b,r)))this.beginClearing(sec,men,b,t.id);
  }
 }
};
if(baseDefend)P.defendDrill=function(sec     ,men     ,contact     ,t     ,stance     ,quiet     ){
 const b=t&&t.at&&!t.positions?this.buildingWith(t.at,3):null;
 if(b&&!b.ruined&&this.buildingDefence(sec,men,contact,t,b,quiet))return;
 return baseDefend.call(this,sec,men,contact,t,stance,quiet);
};
P.clearDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 if(t&&t.building!=null){
  const b=this.buildings[t.building];
  if(!b){this.holdDrill(sec,men,contact,'Holding');return;}
  if(!sec.cqc||sec.cqc.task!==t.id)this.beginClearing(sec,men,b,t.id);
  const res=sec.cqc.done?(sec.cqc.failed?'failed':true):this.clearBuildingDrill(sec,men,teams,contact,t);
  if(res==='failed'){this.holdDrill(sec,men,contact,'The clearing failed: holding in cover');sec.status='CLEARING FAILED';return;}
  if(res){
   this.buildingDefence(sec,men,contact,{...t,type:'DEFEND',at:{x:b.x,y:b.y}},b,true);
   sec.drill='CONSOLIDATE';sec.status='BUILDING CLEAR';
  }
  return;
 }
 if(baseClear)return baseClear.call(this,sec,men,teams,contact,t);
 this.holdDrill(sec,men,contact,'Holding');
};

/* Indoors a man fights on his feet or on a knee. The posture a close-quarters slot asks for is
   the one he takes, unless he is pinned or throwing. */
/* ...and a man in the clearing drill (a slot marked `cqb`) moves the way men clearing a building move (Close
   Quarters 5.6): up on his feet with his weapon up, at a walk he can shoot from — quicker through the door itself —
   along the way he was given, his muzzle on what he was told to watch rather than on where his feet are going; and
   none of the open-ground drill — no rushes, no going down behind cover to come up and look, no stopping short of
   his place because somebody is close: whatever he sees he shoots as he goes. */
if(baseExec)P.executeSlot=function(u     ){
 const s=u.slot;
 if(s&&s.cqb)return this.executeCqbSlot(u);
 u.holdFace=null;u.weaponUp=false;
 baseExec.call(this,u);
 if(s&&s.cqcPosture&&!u.pinned&&!(u.throwUntil>this.time)&&(u.stanceOrder==='auto'||!u.stanceOrder)){
  if(dist(u,s)<1.2||s.cqcPosture==='stand')u.posture=s.cqcPosture;
 }
};
/* An enemy he can see, close enough to matter in a building: the nearest, standing, not giving himself up. */
P.cqbContact=function(u     ){
 let best=null,bd=30;
 /* (Raise 7.124) A man he sees and has had no line to put a round on for a second and a half (operations.js shoot: the eye
    has a sliver of him past a door's edge, the muzzle a hand's breadth to the side has the wall) does not hold him where
    he stands: he goes on with his part of the drill, and moving gives him the line or takes the man out of his eye. He
    had stood on such a sliver for the rest of a drill. */
 const ns=u.noShot,blind=ns&&this.time-ns.last<.5&&ns.last-ns.t>=1.5?ns.id:null;
 for(const id of u.seen||[]){if(id===blind)continue;const e=this.entity(id);if(!e||!e.alive||e.vehicle||e.pw||e.incapacitated||e.surrendered||e.team===u.team)continue;const d=dist(u,e);if(d<bd){bd=d;best=e;}}
 return best;
};
/* SEE's wanted bearing taken by its weight (u.att = {muzzle, w}, coverage.js); with coverage off there is no u.att. It
   leads only inside the slot's own sector (its half-width, else its arc): his eyes work his part, his muzzle stays in it.
   (The merge found a man "covering" a figure with his muzzle 1.1 rad off him, led by a fixation elsewhere.) */
function muzzleLead(u     ,b     ,sim     ){
 const s=u.slot,lim=s&&s.sector&&s.sector.w!=null?s.sector.w:s&&s.arc!=null?s.arc:Math.PI;
 const w=clamp(u.att.w??1,0,1),d=clamp(CinderDMath.atan2(CinderDMath.sin(u.att.muzzle-b),CinderDMath.cos(u.att.muzzle-b)),-lim,lim);
 const m=b+w*d;
 /* His eyes may go past a mate; his muzzle does not: a bearing that lays it across a friend within 6 m (his body, 0.28 m
    either side) stays on the slot's own line. (The merge measured muzzles on mates in 65% of elite pairs' entries with
    the lead, 18% without.) The carry that lowers it is Stage 2's (cqb-muzzle.js). */
 if(sim)for(const v of sim.units){if(v===u||!v.alive||v.team!==u.team||v.vehicle)continue;const dx=v.x-u.x,dy=v.y-u.y,dd=Math.hypot(dx,dy);
  if(dd<.3||dd>6)continue;const a=CinderDMath.atan2(dy,dx);if(Math.abs(CinderDMath.atan2(CinderDMath.sin(a-m),CinderDMath.cos(a-m)))<CinderDMath.atan2(.28,dd))return b;}
 return m;
}
P.executeCqbSlot=function(u     ){
 const s=u.slot,far=dist(u,s)>.45;
 u.weaponUp=!!s.ready;u.rush=null;u.peek=null;u.coverDown=false;u.crouchAlong=false;u.coverAt=null;
 /* Somebody in front of him: he fights him from where he is — on his way to a door or along a corridor he stops,
    turns on him and shoots. Only going through a door does he keep moving, because a man who stops in a doorway
    blocks it and dies in it. (Walking on to his place in the stack with his weapon on the door he meant to go
    through was how the corridor was lost to defenders who came out into it.) */
 const foe=far&&!s.forced?this.cqbContact(u):null;
 if(foe){
  /* Unless his place is the pace aside that opens his line past a mate (mates-fire.ts: the check-fire shift, u.firm,
     which its arbiter hands him as his slot): that one he walks to, facing the man he fights. The stop took it for a
     walk to the stack and wiped it like any other, so he stood behind the mate with his muzzle on the mate's back (the
     shoot house, a pair of regulars, seed 5: 0.7 m for 2.6 s). And his muzzle keeps the carry's rule here as everywhere
     else in the drill: a mate in its line within 6 m brings it down once he has seen him (cqbCarry), and it comes up
     for the shot when the line is clear (2026-12-07). */
  const f=u.firm,shift=!!(f&&f.kind==='clear'&&s.x===f.x&&s.y===f.y);
  if(!shift)u.path=[];else if(!u.path.length)u.path=[{x:s.x,y:s.y}];
  u.slotMoved=true;u.slotPace='cqb';
  if(!u.pinned&&!(u.throwUntil>this.time)&&!(u.downUntil>this.time)&&(u.stanceOrder==='auto'||!u.stanceOrder))u.posture=s.cqcPosture||'stand';
  u.angle=CinderDMath.atan2(foe.y-u.y,foe.x-u.x);u.holdFace=shift?u.angle:null;
  this.cqbCarry(u);
  this.firePlan(u,s,false);
  u.intent=shift?'Contact: a pace aside to open his line':'Contact: stopped to fight it';
  return;
 }
 if(far){
  if(u.slotMoved||!u.path.length&&this.time>(u.slotPathAt||0)){
   u.slotMoved=false;u.slotPathAt=this.time+.8;
   u.path=this.cqbRoute(u,s);u.goal={x:s.x,y:s.y};u.tacticalGoal={x:s.x,y:s.y};
  }
  u.slotPace=s.pace||'cqb';
  /* In front of a doorway onto rooms nobody has cleared he does not walk: he crosses it quickly, at the pace he goes
     through a door at, and walks again once he is out of its sight. */
  if(u.slotPace==='cqb'&&s.danger&&s.danger.some((t     )=>{const dx=u.x-t.x,dy=u.y-t.y,dd=Math.hypot(dx,dy)||1;
   return dd<8&&(dx*t.nx+dy*t.ny)/dd>.35&&!this.ray({x:t.x-t.nx*.9,y:t.y-t.ny*.9,z:1.5},{x:u.x,y:u.y,z:1.3});}))u.slotPace='entry';
  /* His muzzle while he moves (sim.js keeps it there): the corner nearest him until he is through the door, then
     his part of the room; on his way to a door, what the slot says to watch. */
  const look=s.first||s.face;
  u.holdFace=look?CinderDMath.atan2(look.y-u.y,look.x-u.x):null;
  /* Close Quarters 2 (SEE's coverage.js, §4.7): his muzzle leads to where his eyes are going, by A_corner·A_sectors. */
  if(u.holdFace!=null&&u.att&&typeof u.att.muzzle==='number')u.holdFace=muzzleLead(u,u.holdFace,this);
 }else{
  u.path=dist(u,s)>.2&&!this.blocked(s.x,s.y,.23)?[{x:s.x,y:s.y}]:[];
  u.slotMoved=false;u.slotPace='cqb';u.holdFace=null;u.tacticalGoal={x:s.x,y:s.y};
  const seen=(u.seen||[]).length?this.entity(u.seen[0]):null;
  if(s.face&&!seen)u.angle=u.att&&typeof u.att.muzzle==='number'?muzzleLead(u,CinderDMath.atan2(s.face.y-u.y,s.face.x-u.x),this):CinderDMath.atan2(s.face.y-u.y,s.face.x-u.x);
 }
 if(!u.pinned&&!(u.throwUntil>this.time)&&!(u.downUntil>this.time)&&(u.stanceOrder==='auto'||!u.stanceOrder))u.posture=s.cqcPosture||'stand';
 this.cqbCarry(u);
 this.firePlan(u,s,far);
};
/* Close Quarters 1.1 (6.4.2), the carry (`cqbFlowModel.muzzle`): a man whose raised muzzle lies on a mate within 6 m
   (his body, 0.28 m either side of the line, as the measure reads it) brings it down to the low ready, the muzzle at
   the floor ahead of him, once he has seen it, and up again when the line is clear. Seeing it is what he knows of
   `muzzle` (FORCES): his correction comes MZ.react / A seconds after the mate came into his line, so the drilled man has
   it down in a fifth of a second, a half-trained one in half a second or more, and a man who never learned it never
   (he sweeps his mates, as townsmen do). Stage 1 measured muzzles on mates in 35-85% of pair entries, two thirds of it
   No. 2 standing "next through the door" with his rifle through the doorway on No. 1's back.
   It is not free: from low ready the muzzle has to come up before any aim begins (SEE's own mount, 0.2 s, the figure
   its race prices a man at the low ready with), so a man who carries low is that much slower on a figure that appears. */
const MZ={react:.15,mount:.2,reach:6,body:.28},NEAR       =[];
S.cqbCarryModel=MZ;
if(S.soldierShape)S.soldierShape.fields.push('_carryLow','_carryUpAt','_mzOnAt');
P.cqbCarry=function(u     ){
 if(!S.cqb2Part('cqbFlowModel','muzzle'))return;
 /* Up for any reason: clearing (weaponUp), his section's belief that it is compromised, or an infected he is covering
    (Reckoning: rkUp, coverZ; until those are written, only weaponUp). */
 if(!(u.weaponUp||u.rkUp===true||u.coverZ!=null)){if(u._carryLow)u._carryLow=false;u._mzOnAt=null;return;}
 /* Where it points and where he is turning it: a mate anywhere in the arc between is one the turn would sweep, and a man
    who knows brings it down before the turn crosses him, not after (and keeps it down while he scans past him). */
 const f=u.facing??u.angle??0,want=u.holdFace!=null?u.holdFace:(u.angle??f);
 const tw=want-f,turn=CinderDMath.atan2(CinderDMath.sin(tw),CinderDMath.cos(tw));
 let on=null;
 /* the men index's candidates within reach, in the roll's order: the same first man the whole roll gave */
 const near       =this.menNear?this.menNear(u.x,u.y,MZ.reach*Math.SQRT2,NEAR):null,U=this.units;
 for(let i=0,n=near?near.length:U.length;i<n;i++){const v=near?U[near[i]]:U[i];
  if(v===u||!v.alive||v.team!==u.team||v.vehicle||v.drillTarget)continue;
  const dx=v.x-u.x,dy=v.y-u.y;if(Math.abs(dx)>MZ.reach||Math.abs(dy)>MZ.reach)continue;
  const d=Math.hypot(dx,dy);if(d<.3||d>MZ.reach)continue;
  const a0=CinderDMath.atan2(dy,dx)-f,a=CinderDMath.atan2(CinderDMath.sin(a0),CinderDMath.cos(a0)),w=CinderDMath.atan2(MZ.body,d);
  if(Math.abs(a)<w||(turn>0?a>-w&&a<turn+w:a<w&&a>turn-w)){on=v;break;}
 }
 if(!on){
  /* The line is clear: up again (the mount runs from now), if he had it down. */
  if(u._carryLow){u._carryLow=false;u._carryUpAt=this.time+MZ.mount;}
  u._mzOnAt=null;return;
 }
 if(u._mzOnAt==null)u._mzOnAt=this.time;
 const A=this.cqbAvail?clamp(+this.cqbAvail(u,'muzzle')||0,0,1):1;
 if(A>0&&this.time-u._mzOnAt>=MZ.react/A){u._carryLow=true;u.weaponUp=false;}
};
/* A man at the low ready, or still bringing it up, fires nothing until it is up; a fresh aim begins once it is. */
const baseShootCarry=P.shoot;
if(baseShootCarry)P.shoot=function(u     ,target     ){
 if(!u||u.zombie||!target||!(u._carryLow||u._carryUpAt>this.time))return baseShootCarry.call(this,u,target);
 const t=this.time;
 if(u._carryLow){u._carryLow=false;u.weaponUp=true;u._carryUpAt=t+MZ.mount;u._mzOnAt=null;}
 const left=u._carryUpAt-t;
 u.aimReady=Math.max(u.aimReady||0,t+left);
 const set=u.aimReady,r=baseShootCarry.call(this,u,target);
 if(u.aimReady!==set&&u.aimReady>t)u.aimReady+=left;
 return r;
};
/* A man in the clearing drill thinks as fast as a room needs: a door, a corner, a man in it are answered inside a
   fifth of a second, not in the half second the open ground allows. */
const baseThinkCqc=P.thinkUnit;
P.thinkUnit=function(u     ){
 baseThinkCqc.call(this,u);
 if(u&&u.slot&&u.slot.cqb&&u.think>.22)u.think=.14+this.random()*.08;
};
/* A section in the middle of a room — stacked, going in, looking it over — is drilled every tenth of a second: the
   squeeze that sends the team through the door and the call of "clear" that sends it on to the next do not wait for
   the section's next look at the battle a second later. */
const baseDrillSection=P.drillSection;
if(baseDrillSection)P.drillSection=function(sec     ){
 const r=baseDrillSection.call(this,sec);
 const Q=sec&&sec.cqc;
 if(Q&&!Q.done&&sec.drill==='CLEAR'&&(Q.phase==='pick'||Q.phase==='stack'||Q.phase==='prep'||Q.phase==='entry'||Q.phase==='clear'))
  sec.next=Math.min(sec.next,this.time+CQC.cadence);
 return r;
};

P.setup=function(){
 baseSetup.call(this);
 this.cqcState={cleared:[new Map(),new Map()]};
 for(const b of this.buildings||[])b._plan=null;
};
})();
