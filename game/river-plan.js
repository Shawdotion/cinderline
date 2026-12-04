/* GENERATED from src/river-plan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Over the river 7.4.1 — the plan: what the raid's commander reads off the mall before the aircraft take off, and what his
   section commanders do with it on the ground.

   THE READING. The mall has no windows in its outer walls. From inside it sees out only through its doors, so the ground
   round it is of two kinds: ground some doorway looks onto, and dead ground that none does. A raid that knows the
   difference can come up to the walls unseen. The commander reads each outside door as a man standing just inside it
   would see through it, and each of the guard's posts the raid knows of as the men in it would. How far inside a doorway
   he reckons that man stands is his fieldcraft: an old hand knows a man at a door sees half the world (a metre and a half
   in); a novice reckons a door looks straight out (seven metres in, which is a narrow cone). From that he chooses:

     THE WAYS IN      for each assault section an outside door with a short way inside to the room the case is in, and
                      not a main entrance (what a garrison watches first); and a place beside it, against the wall, to
                      form up on that no door looks onto.
     THE LANDINGS     for each aircraft, ground its rotor is clear on, near where its section has to go, that no door and
                      no post looks onto, with as little seen ground as he can find on the way from it.
     THE CUT-OFF      the block, lying up where it sees the mouths of the back doors (the furthest inside from the ways
                      in: a man getting out with something goes the other way) and no door sees it.
     THE FIRE BASE    the support at the terminal's windows across the car park, its guns on the mall's front.

   THE ORDERS. Each section has its part before take-off and does it on landing without waiting to be told. In 7.4 the
   sections waited for an order, and the commander, out of touch through the walls, never sent the support or the block
   theirs: they sat where they had landed. The section commanders move on through their parts themselves; the commander's
   own orders on the ground (fetch the case, the way out) come over the net, through an aircraft overhead when there are
   too many walls between the sets (rotors.ts).

   SMOKE. A section leader whose next move crosses ground he reckons a doorway, a post or a man he has seen looks onto puts
   smoke between that eye and the crossing as the move begins. As he reads it: a man who reckons a door sees only straight
   out does not think a crossing beside it is watched.

   THE ESCORTS ON THE DOORS. A section under fire from the mall or a building calls an escort onto where it thinks the fire
   comes from, as near as the caller's observation puts it; the escort runs in with its cannon, never with any of ours
   near the burst (rotors.ts).

   Nothing here runs outside a battle with S.settings.scenario 'river'. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const RV=S.riverModel;if(!RV)return;
const PLAN=RV.plan={
 inside:[7,1.5],                // m inside a doorway its watcher is reckoned to stand: a novice's reading, an old hand's
 eye:1.6,body:1,                // m: the watcher's eye; a man crouching outside
 reach:320,                     // m a doorway is reckoned to see out to
 post:{eye:1.2,reach:480,air:420,weight:.4},  // the guard's posts (the escorts work them over before the transports
                                     // come); a post's guns reach an aircraft this far
 air:22,                        // m: an aircraft's height on the last stretch of its approach
 cabin:3,                       // m: the height a landed aircraft is seen at (its cabin's roof)
 trail:6,                       // s between the aircraft putting down: the cut-off first, then the support, then the assault
 rings:[60,210,18],             // a landing: this far from where its section goes, on rings this far apart
 ringGap:20,                    // m between the points on a ring
 line:10,                       // m between the points read along a way
 stage:{out:3,along:[5,8,11,14]},     // a forming-up place: out from the wall, along it from its door
 cut:{near:[18,90],step:7,men:3.4,off:15,cover:.3},  // the cut-off's ground: this far from the back doors' mouths and
                                     // off the walls; its men this far apart; what cover from the main door is worth
 walks:10,                      // the likeliest landings whose way in is walked out
 perMetre:.3,                   // what a metre of the walk in costs, against 20 for a stretch an eye looks onto
 lzDoor:45,                     // m: no landing nearer than this to the mouth of a door
 second:{len:170,way:1},        // a second way in is taken only with a landing this near it and this little seen
 approach:[450,200],            // m out along its approach where an aircraft slows, and slows again
 route:{entry:2400,turn:[2080,1760],corridors:[null,1180,330],step:40,perMetre:.05},  // the ways in from the river: where
                                // they start, where they turn, the corridors (straight; the south; the north), how often
                                // a route is read, what a metre of it costs against 30 for a stretch a door sees
 smoke:{range:[28,22,10],eyes:2,near:200,tries:4},  // a thrower's reach standing, crouching, lying (a smoke grenade's half-kilo
                                     // at the speed an arm gives it); how many eyes one crossing is screened from; a seen man
                                     // that near; how many looks a crossing gets while its throwers turn
 call:{every:2,again:45,wait:15,fresh:6,pressure:.2,error:[16,2],danger:60},
 stats:{reads:0,lines:0,smokes:0,calls:0}
};
const on=(sim     )=>RV.on===true&&sim&&sim.scenario==='river'&&!!sim.river;
const lerp=(a     ,b     ,t     )=>a+(b-a)*t;
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
const ground=(sim     ,p     )=>sim.heightAt?sim.heightAt(clamp(p.x,0,sim.map.w),clamp(p.y,0,sim.map.h)):0;

/* ---- the reading ------------------------------------------------------------------------------------------------- */

/* A clear line as the plan reckons one: every door open (which leaves are shut is the defence's business, and the raid
   cannot know it). */
function clear(sim     ,a     ,b     ){
 PLAN.stats.lines++;
 const cands=sim.collisionCandidates?sim.collisionCandidates(a,b):sim.solids();
 for(const o of cands){
  if(o.rotorMark||o.leaf)continue;
  if(CinderSim.segmentBox(a,b,sim.worldBox?sim.worldBox(o):o))return false;
 }
 return true;
}
/* The eyes the plan reckons with: one `depth` inside each outside door of the building, and one at each post. A watcher
   stands in the room the door opens into, with the doorway in sight: never deeper than that room (a staff door opens
   onto a corridor four metres across; reckoned seven metres in, the novice's watcher stood behind the corridor's far
   wall and the door was blind to him), nor behind something that hides the doorway from him. */
function eyesOf(sim     ,b     ,posts     ,depth     ){
 const out=[];
 for(const d of b.doors||[]){
  if(!d.exterior)continue;
  const n=d.axis==='h'?{x:0,y:Math.sign(b.y-d.y)}:{x:Math.sign(b.x-d.x),y:0};
  const q=(b.rooms||[]).find((r     )=>r.id===innerRoom(d)),z=ground(sim,d)+PLAN.eye;
  const room=q?(d.axis==='h'?q.y1-q.y0:q.x1-q.x0):depth+.5;
  let k=Math.min(depth,room-.5);
  while(k>.6&&!clear(sim,{x:d.x+n.x*k,y:d.y+n.y*k,z},{x:d.x-n.x*.3,y:d.y-n.y*.3,z}))k-=.5;
  out.push({kind:'door',d,n,x:d.x+n.x*k,y:d.y+n.y*k,z,reach:PLAN.reach,weight:1,depth:k,
   mouth:{x:d.x-n.x*2,y:d.y-n.y*2},label:d.label,main:d.w>=6});
 }
 for(const p of posts||[])out.push({kind:'post',x:p.x,y:p.y,z:ground(sim,p)+PLAN.post.eye,reach:PLAN.post.reach,weight:PLAN.post.weight,
  label:'the post at the '+p.key,post:p});
 return out;
}
/* The eyes that look onto ground point p, at a man crouching there. */
function seenBy(sim     ,E     ,p     ,cache     ){
 const k=(p.x>>1)*2048+(p.y>>1);
 let v=cache&&cache.get(k);if(v)return v;
 v=[];const at={x:p.x,y:p.y,z:ground(sim,p)+PLAN.body};
 for(const e of E){
  const dx=p.x-e.x,dy=p.y-e.y;
  if(dx*dx+dy*dy>e.reach*e.reach)continue;
  /* a doorway sees only out beyond its own wall */
  if(e.n&&(p.x-e.d.x)*e.n.x+(p.y-e.d.y)*e.n.y>-.3)continue;
  if(clear(sim,e,at))v.push(e);
 }
 if(cache)cache.set(k,v);
 return v;
}
const weightOf=(v     )=>v.reduce((s     ,e     )=>s+e.weight,0);
/* The way inside, room to room through the doors (the raid has the building's plan: a mall's fire plan is a public
   thing), from an outside door to the middle of a room: metres. */
function insideWay(b     ,door     ,goalId     ){
 const start=door.rooms[0]>=0?door.rooms[0]:door.rooms[1];if(start==null||start<0)return Infinity;
 const best=new Map([[start,{c:0,x:door.x,y:door.y}]]),done=new Set(),open=[start];
 while(open.length){
  let k=0;for(let i=1;i<open.length;i++)if(best.get(open[i]) .c<best.get(open[k]) .c)k=i;
  const r=open.splice(k,1)[0];if(done.has(r))continue;done.add(r);
  const cur     =best.get(r);
  if(r===goalId){const q=b.rooms.find((x     )=>x.id===r);return cur.c+(q?Math.hypot(q.cx-cur.x,q.cy-cur.y):0);}
  for(const d of b.doors){
   if(d.exterior||!d.rooms.includes(r))continue;
   const o=d.rooms[0]===r?d.rooms[1]:d.rooms[0];if(o<0||done.has(o))continue;
   const c=cur.c+Math.hypot(d.x-cur.x,d.y-cur.y),was=best.get(o);
   if(!was||c<was.c){best.set(o,{c,x:d.x,y:d.y});open.push(o);}
  }
 }
 return Infinity;
}
const innerRoom=(d     )=>d.rooms[0]>=0?d.rooms[0]:d.rooms[1];
const inBuilding=(sim     ,p     ,m     )=>sim.buildings.some((B     )=>Math.abs(p.x-B.x)<B.w/2+m&&Math.abs(p.y-B.y)<B.d/2+m);

/* The places to form up beside a door: against the wall, along it from the door either side, that no eye looks onto. */
function stagesBy(sim     ,E     ,cache     ,b     ,e     ,taken     ,apart     ){
 const along=e.d.axis==='h'?{x:1,y:0}:{x:0,y:1},out=[];
 for(const a of PLAN.stage.along)for(const s of [1,-1]){
  const p={x:e.d.x-e.n.x*PLAN.stage.out+along.x*a*s,y:e.d.y-e.n.y*PLAN.stage.out+along.y*a*s};
  if(Math.abs(p.x-b.x)>b.w/2+PLAN.stage.out+.5||Math.abs(p.y-b.y)>b.d/2+PLAN.stage.out+.5)continue;
  if(taken.some((q     )=>dist(q,p)<apart))continue;
  const q=sim.standable(p);if(!q||dist(q,p)>2)continue;
  if(seenBy(sim,E,q,cache).length)continue;
  out.push(q);
 }
 return out;
}
const nearestTo=(list     ,p     )=>list.slice().sort((a     ,c     )=>dist(a,p)-dist(c,p))[0]||null;
/* Ground for an aircraft to put down on for a section going to T: its rotor clear, off every doorstep, as few eyes on it
   as can be found, and as little seen ground on the way from it to T. */
function landingFor(sim     ,E     ,cache     ,T     ,R     ,taken     ,air     ){
 const [r0,r1,dr]=PLAN.rings,cands     =[],mouths=E.filter((e     )=>e.kind==='door').map((e     )=>e.mouth);
 /* the eyes on a landing: on the men getting out of it, and on the aircraft itself, its cabin three metres up over a row
    of parked cars that hides a crouching man */
 const onLanding=(p     )=>{const v=new Set(seenBy(sim,E,p,cache));for(const e of airSeen(sim,E,p,PLAN.cabin,air))v.add(e);return weightOf([...v]);};
 for(let r=r0;r<=r1;r+=dr){
  const n=Math.max(8,Math.round(r*2*Math.PI/PLAN.ringGap));
  for(let k=0;k<n;k++){
   const a=k/n*2*Math.PI,p={x:T.x+DM.cos(a)*r,y:T.y+DM.sin(a)*r};
   if(p.x<R||p.y<R||p.x>sim.map.w-R||p.y>sim.map.h-R)continue;
   if(taken.some((q     )=>dist(q,p)<R*2))continue;
   if(sim.waterDepth&&sim.waterDepth(p.x,p.y)>0)continue;
   if(inBuilding(sim,p,R))continue;
   /* a helicopter on a doorstep is heard and seen by everybody inside, whatever the angle */
   if(mouths.some((m     )=>dist(m,p)<PLAN.lzDoor))continue;
   cands.push({x:p.x,y:p.y,r,seen:weightOf(seenBy(sim,E,p,cache))});
  }
 }
 cands.sort((a     ,c     )=>a.seen-c.seen||a.r-c.r);
 /* the way from each of the likeliest, as the men would walk it (round a building, not through it), read every ten
    metres: what is seen on it costs, and so does its length */
 let best=null,bs=Infinity,walked=0;
 for(const c of cands){
  if(c.seen*1000>=bs||walked>=PLAN.walks)break;
  if(c.seen*1000+c.r*.1>=bs)continue;
  /* the aircraft itself, asked only of the ones that might be chosen */
  if(!c.full){c.full=true;const s=onLanding(c);if(s>c.seen){c.seen=s;if(c.seen*1000+c.r*.1>=bs)continue;}}
  if(!sim.rotorClear(c.x,c.y,R))continue;
  walked++;
  const w=wayRead(sim,E,cache,c,roundPath(sim,c,T));
  const score=c.seen*1000+w.seen*20+w.len*PLAN.perMetre;
  if(score<bs){best={x:c.x,y:c.y,seen:c.seen,way:w.seen,len:Math.round(w.len),r:c.r};bs=score;}
 }
 return best;
}
/* The way a man walks from a to T: straight when no building stands across it, and round one that does by its corners, a
   few metres off its walls, whichever way round is shorter (the route-finder would say the same here, at a hundred times
   the cost: the ground round the mall is open). The last leg, into T, need only clear the building itself: T may be the
   mouth of one of its doors, two metres out, and a leg into it tested against the corners' margin was always refused,
   so every walk to a door was read straight through the mall. Two buildings across the line: the route-finder, unless
   `quick` (a section commander in the middle of a fight does not stop to work out a route: the straight line). */
function roundPath(sim     ,a     ,T     ,quick      ){
 const pad=3,seg=(p     ,q     ,B     ,m     )=>CinderSim.segmentBox({x:p.x,y:p.y,z:1},{x:q.x,y:q.y,z:1},{x:B.x,y:B.y,z:0,w:B.w+m*2,d:B.d+m*2,h:3});
 const across=sim.buildings.filter((B     )=>seg(a,T,B,1));
 if(!across.length)return[T];
 if(across.length>1){if(quick)return[T];const p=sim.pathTo({x:Math.round(a.x),y:Math.round(a.y),team:0},{x:T.x,y:T.y});return p&&p.length?p:[T];}
 const B=across[0],hx=B.w/2+pad,hy=B.d/2+pad;
 const K=[{x:B.x-hx,y:B.y-hy},{x:B.x+hx,y:B.y-hy},{x:B.x+hx,y:B.y+hy},{x:B.x-hx,y:B.y+hy}];
 let best=null,bl=Infinity;
 const tryWay=(w     )=>{let l=0,p=a;for(const q of w){if(seg(p,q,B,q===T?0:pad-.5))return;l+=dist(p,q);p=q;}if(l<bl){bl=l;best=w;}};
 for(let i=0;i<4;i++){tryWay([K[i],T]);tryWay([K[i],K[(i+1)%4],T]);tryWay([K[i],K[(i+3)%4],T]);}
 return best||[T];
}
/* A way (a start and a path) read every PLAN.line metres: how many of its points an eye looks onto, and its length. */
function wayRead(sim     ,E     ,cache     ,from     ,path     ){
 let seen=0,len=0,a=from,carry=0;
 for(const b of path){
  const l=Math.hypot(b.x-a.x,b.y-a.y);
  for(let s=PLAN.line-carry;s<l;s+=PLAN.line){const t=s/l;if(seenBy(sim,E,{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t},cache).length)seen++;}
  carry=(carry+l)%PLAN.line;len+=l;a=b;
 }
 return{seen,len};
}
/* The eyes that see an aircraft low over ground point p, h metres up: a doorway through its opening (the lintel hides
   one that is close and high), a post out to the reach of its guns on an aircraft. */
function airSeen(sim     ,E     ,p     ,h     ,cache     ){
 const k=(p.x>>1)*2048+(p.y>>1);
 let v=cache&&cache.get(k);if(v)return v;
 v=[];const at={x:p.x,y:p.y,z:ground(sim,p)+h};
 for(const e of E){
  const reach=e.kind==='post'?PLAN.post.air:e.reach,dx=p.x-e.x,dy=p.y-e.y;
  if(dx*dx+dy*dy>reach*reach)continue;
  if(e.n&&(p.x-e.d.x)*e.n.x+(p.y-e.d.y)*e.n.y>-.3)continue;
  if(clear(sim,e,at))v.push(e);
 }
 if(cache)cache.set(k,v);
 return v;
}
/* An aircraft's way in to its landing, from where it crosses the river: in along a corridor (straight, or low along the
   south or the north of the airfield), round onto one of seven bearings for the last stretch, slowing twice on it. Of
   them all, the route the doorways and the posts see least of, never over the mall, and not much longer than it need be. */
function routeFor(sim     ,E     ,b     ,lz     ,lane     ,cache     ){
 const A=PLAN.approach,R=PLAN.route,bad=(x     ,y     )=>x<0||y<0||x>sim.map.w||y>sim.map.h;
 let best=null,bs=Infinity;
 for(const a of [0,-Math.PI/4,Math.PI/4,-Math.PI/2,Math.PI/2,-3*Math.PI/4,3*Math.PI/4]){
  const dx=DM.cos(a),dy=DM.sin(a),far={x:lz.x+dx*A[0],y:lz.y+dy*A[0],v:40},near={x:lz.x+dx*A[1],y:lz.y+dy*A[1],v:28};
  if(bad(far.x,far.y))continue;
  /* the last stretch never over the mall, low and slowing: that is a gift to everybody in it (the landing itself may be
     beside it) */
  const over=(p     ,q     ,m     )=>CinderSim.segmentBox({x:p.x,y:p.y,z:1},{x:q.x,y:q.y,z:1},{x:b.x,y:b.y,z:0,w:b.w+m*2,d:b.d+m*2,h:3});
  if(over(far,near,40)||over(near,lz,5))continue;
  for(const via of R.corridors){
   const y=via==null?(lane+far.y)/2:via,route=[{x:R.entry,y:lane},{x:R.turn[0],y}];
   if(far.x<R.turn[1])route.push({x:R.turn[1],y:via==null?far.y:via});
   route.push(far,near);
   /* every forty metres of it, the last stretch and the landing included */
   let s=0,len=0,p=route[0];
   for(const q of route.slice(1).concat([lz])){
    const l=Math.hypot(q.x-p.x,q.y-p.y);len+=l;
    for(let t=R.step;t<l;t+=R.step){
     const x=p.x+(q.x-p.x)*t/l,y=p.y+(q.y-p.y)*t/l;
     if(Math.abs(x-b.x)<b.w/2+30&&Math.abs(y-b.y)<b.d/2+30)s+=60;
     s+=weightOf(airSeen(sim,E,{x,y},PLAN.air,cache))*30;
    }
    p=q;if(s+len*R.perMetre>=bs)break;
   }
   s+=len*R.perMetre;
   if(s<bs){bs=s;best={a,dx,dy,route,len:Math.round(len),cost:Math.round(s)};}
  }
 }
 return best;
}
/* The cut-off: where the mouths of the back doors are seen from ground no eye looks onto, off the building's own walls
   (a man coming out of a door would be on top of men lying against them), in cover if there is any. A door counts by how
   far inside it is from the ways in, and by how much it faces the town the help would come from: a man getting out with
   something goes away from the raid and toward his own side. Its men's places are the best such points round the best. */
function cutOff(sim     ,E     ,cache     ,b     ,ways     ,town     ){
 const doors=E.filter((e     )=>e.kind==='door');
 const tl=Math.hypot(town.x-b.x,town.y-b.y)||1,tx=(town.x-b.x)/tl,ty=(town.y-b.y)/tl;
 for(const e of doors){
  e.away=Infinity;for(const w of ways)e.away=Math.min(e.away,insideWay(b,w.door.d,innerRoom(e.d)));
  const mx=e.mouth.x-b.x,my=e.mouth.y-b.y,ml=Math.hypot(mx,my)||1;
  e.toward=(1+(mx*tx+my*ty)/ml)/2;
 }
 const far=Math.max(1,...doors.map((e     )=>isFinite(e.away)?e.away*e.toward:0));
 for(const e of doors)e.backWeight=isFinite(e.away)?e.away*e.toward/far:0;
 const back=doors.filter((e     )=>e.backWeight>=.5),mains=doors.filter((e     )=>e.main);
 if(!back.length)return null;
 const [n0,n1]=PLAN.cut.near,st=PLAN.cut.step;
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 for(const e of back){x0=Math.min(x0,e.mouth.x);x1=Math.max(x1,e.mouth.x);y0=Math.min(y0,e.mouth.y);y1=Math.max(y1,e.mouth.y);}
 const cands=[];
 for(let x=Math.max(4,x0-n1);x<=Math.min(sim.map.w-4,x1+n1);x+=st)for(let y=Math.max(4,y0-n1);y<=Math.min(sim.map.h-4,y1+n1);y+=st){
  const p={x,y};
  if(Math.abs(x-b.x)<b.w/2+PLAN.cut.off&&Math.abs(y-b.y)<b.d/2+PLAN.cut.off)continue;
  if(inBuilding(sim,p,1.5))continue;
  const eye={x,y,z:ground(sim,p)+.9};
  let sees=0,look=null,lw=0,near=1e9;
  for(const e of back){
   const d=Math.hypot(e.mouth.x-x,e.mouth.y-y);if(d<n0||d>n1)continue;
   if(!clear(sim,eye,{x:e.mouth.x,y:e.mouth.y,z:ground(sim,e.mouth)+1.2}))continue;
   sees+=e.backWeight;if(e.backWeight>lw){lw=e.backWeight;look=e;}near=Math.min(near,d);
  }
  if(!sees)continue;
  if(seenBy(sim,E,p,cache).length)continue;
  const q=sim.standable(p);if(!q||dist(q,p)>1.5)continue;
  /* cover from the nearest main entrance, where a garrison that came out after them would come from (cover from the door
     it watches it cannot have: it must see that door's mouth) */
  const main=mains.slice().sort((a     ,c     )=>dist(a.mouth,q)-dist(c.mouth,q))[0];
  const cover=main&&sim.protectedAt&&sim.protectedAt(q,main.mouth)?PLAN.cut.cover:0;
  cands.push({x:q.x,y:q.y,sees,look,score:sees+cover-near/300});
 }
 if(!cands.length)return null;
 cands.sort((a,c)=>c.score-a.score);
 const top=cands[0],pos=[top];
 /* its men: the nearest ground round it, a pace or two apart, that is just as unseen and sees the same door */
 const mz={x:top.look.mouth.x,y:top.look.mouth.y,z:ground(sim,top.look.mouth)+1.2},near=[];
 for(let dx=-12;dx<=12;dx+=2.5)for(let dy=-12;dy<=12;dy+=2.5){
  const p={x:top.x+dx,y:top.y+dy};
  if(Math.hypot(dx,dy)>12||Math.abs(p.x-b.x)<b.w/2+PLAN.cut.off&&Math.abs(p.y-b.y)<b.d/2+PLAN.cut.off||inBuilding(sim,p,1.5))continue;
  near.push(p);
 }
 near.sort((a,c)=>dist(a,top)-dist(c,top));
 for(const p of near){
  if(pos.length>=10)break;
  if(pos.some(q=>dist(q,p)<PLAN.cut.men))continue;
  const q=sim.standable(p);if(!q||dist(q,p)>1)continue;
  if(seenBy(sim,E,q,cache).length||!clear(sim,{x:q.x,y:q.y,z:ground(sim,q)+.9},mz))continue;
  pos.push(q);
 }
 return{at:{x:top.x,y:top.y},face:{x:top.look.mouth.x,y:top.look.mouth.y},positions:pos.map(q=>({x:q.x,y:q.y})),
  back:back.map((e     )=>({x:e.mouth.x,y:e.mouth.y,label:e.label,weight:e.backWeight})),look:top.look.label,sees:top.sees};
}
/* The fire base: the terminal's windows on the side toward the mall, two places at each. */
function fireBase(sim     ,b     ){
 const T=sim.buildings.find((B     )=>B.kind==='terminal');
 const fallback={at:{x:RV.support.x,y:RV.support.y},face:{x:b.front.x,y:b.front.y},positions:null};
 if(!T)return fallback;
 const pos=[];
 for(const w of (T.windows||[]).filter((w     )=>w.axis==='h'&&w.y>T.y))for(const dx of [-2,2]){
  const p={x:w.x+dx,y:w.y-1.4},q=sim.standable(p);if(q&&dist(q,p)<1.5)pos.push(q);}
 return pos.length?{at:{x:T.x,y:T.y},face:{x:b.front.x,y:b.front.y},positions:pos,building:T.id}:fallback;
}

/* The commander's reading, at the briefing: sim.river.read. */
P.riverRead=function(){
 const M=this.river,b=this.buildings[M.b],Pl=this.riverPlace;
 const cdr=this.units[M.commander],craft=cdr&&this.skill?this.skill(cdr,'fieldcraft'):.5;
 const depth=lerp(PLAN.inside[0],PLAN.inside[1],craft);
 const E     =eyesOf(this,b,Pl.posts,depth),cache=new Map();
 PLAN.stats.reads++;
 const goal=b.roomOf.cctv;
 for(const e of E)if(e.kind==='door')e.inside=insideWay(b,e.d,goal.id);
 /* the landings, in the order the aircraft are loaded: the two assaults, the support, the cut-off */
 const T=this.rotorById(M.helis[0]).type,R=T.rotorR+(S.rotorModel.lzMargin||3.5),taken       =[],lz=[],cabin=new Map();
 const land=(to     ,i     )=>{const p     =landingFor(this,E,cache,to,R,taken,cabin)||{...RV.lz[i],seen:null,way:null,len:null};taken.push(p);
  lz[i]={x:p.x,y:p.y,seen:p.seen,way:p.way,len:p.len};return p;};
 /* the first way in: the shortest way inside to the case, a main entrance never; its section lands near the door and
    forms up on the side of it that it comes from */
 const doorsIn     =E.filter((e     )=>e.kind==='door'&&!e.main&&isFinite(e.inside)).sort((a     ,c     )=>a.inside-c.inside);
 const ways=[];
 for(const e of doorsIn){
  const st=stagesBy(this,E,cache,b,e,[],0);if(!st.length)continue;
  const p=land(e.mouth,0);ways.push({door:e,stage:nearestTo(st,p),label:e.label});break;
 }
 /* nowhere to form up unseen by any of them: the east doors after all, the old plan's (their own eye carries the normal and
    the mouth the rest of the reading uses) */
 if(!ways.length){const ed     =E.find((e     )=>e.kind==='door'&&e.d===b.east);land(ed.mouth,0);ways.push({door:ed,stage:this.standable(RV.fup),label:ed.label});}
 /* the second: the next such door with a landing of its own near it, in dead ground; or else the first again, the second
    section forming up the other side of it to follow the first in */
 const w1     =ways[0];
 for(const e of doorsIn){
  if(e===w1.door||e.inside>w1.door .inside*2.5)continue;
  const st=stagesBy(this,E,cache,b,e,[w1.stage],12);if(!st.length)continue;
  const p     =landingFor(this,E,cache,e.mouth,R,taken,cabin);
  if(!p||p.seen>0||p.way>PLAN.second.way||p.len>PLAN.second.len)continue;
  taken.push(p);lz[1]={x:p.x,y:p.y,seen:p.seen,way:p.way,len:p.len};
  ways.push({door:e,stage:nearestTo(st,p),label:e.label});break;
 }
 if(ways.length<2){
  const st=stagesBy(this,E,cache,b,w1.door,[w1.stage],8);
  const p=land(st.length?nearestTo(st,lz[0]):w1.stage,1);
  ways.push({door:w1.door,stage:st.length?nearestTo(st,p):w1.stage,label:w1.label,follow:true});
 }
 const B0=S.riverPlace.barracks,town={x:B0.gate,y:B0.y0};
 const cut=cutOff(this,E,cache,b,ways,town);
 const base=fireBase(this,b);
 land(base.at,2);
 land(cut?cut.at:RV.block,3);
 const air=new Map(),app=lz.map((p,i)=>routeFor(this,E,b,p,RV.start.lane[i],air));
 M.read={craft,depth,eyes:E,ways:ways.map((w     )=>({label:w.label,door:{x:w.door .d.x,y:w.door .d.y},stage:w.stage,inside:Math.round(w.door .inside||0),follow:!!w.follow})),
  cut,base,lz,app,cells:cache.size};
 this.riverEvent('plan','The plan: in by '+(ways[1].follow?ways[0].label+', both assault sections':ways.map(w=>w.label).join(' and '))+'; the cut-off on '+(cut?cut.look:'the road')+
  '; the support at the terminal\'s windows ('+(craft>=.6?'an old hand\'s':craft>=.4?'a fair':'a novice\'s')+' reading of the doors).');
 return M.read;
};

/* ---- the orders: each section's part, given before take-off ------------------------------------------------------ */

/* The assault's clearing task for the case where the raid last knew it to be: in the camera room, which is what the
   raid's intelligence said, until one of its men has seen it somewhere else (dropped where its carrier fell, being
   carried or burned in the last twenty seconds). The task names the place, so that a clearing re-aimed at a new place is
   a new order to the company (a CLEAR of the mall is otherwise the same order wherever its goal is). */
P.riverClearTask=function(){
 const M=this.river,b=this.buildings[M.b],C=M.case,R=b.roomOf;
 const known=C&&C.seenAt!=null&&(C.state==='DROPPED'?C.seenAt>=(C.droppedAt||0):(C.state==='DEF'||C.state==='SETTING')&&this.time-C.seenAt<20);
 const goal=known?{x:C.x,y:C.y}:{x:R.cctv.cx,y:R.cctv.cy};
 return{goal,make:()=>S._newTask('CLEAR',{x:b.x,y:b.y},{building:b.id,goal,objectiveId:'case@'+Math.round(goal.x/6)+','+Math.round(goal.y/6),
  reason:'For the post and the case'})};
};
const orderOf=(sim     ,key     ,t     ,M     )=>({squad:key,intent:t.type,task:t,objective:null,goal:{x:t.at.x,y:t.at.y},issued:sim.time,
 commander:M.commander,received:sim.time,brief:true});
P.riverBriefIssue=function(){
 const M=this.river,R=M.read;if(!R)return;
 M.brief={};
 RV.raid.forEach((G     ,i     )=>{
  let t=null;
  if(G.job==='assault'){
   const w=R.ways[i]||R.ways[0];
   t=S._newTask('MOVE',w.stage,{pace:'run',bound:'auto',label:'the forming-up place',reason:'To form up by '+w.label+', in dead ground'});
   M.brief[G.key]={i:0,task:t,way:w,since:null};
  }else if(G.job==='support'){
   const F=R.base;
   t=S._newTask('DEFEND',F.at,{face:F.face,positions:F.positions,reason:'The fire base: the terminal\'s windows, on the mall\'s front'});
   M.brief[G.key]={i:1,task:t};
  }else{
   const K=R.cut;
   t=K?S._newTask('DEFEND',K.at,{face:K.face,positions:K.positions,cutoff:true,reason:'The cut-off: lying up on the back doors, unseen'}):
    S._newTask('DEFEND',this.standable(RV.block),{face:RV.block.face,reason:'The junction: the road the quick reaction force comes by'});
   M.brief[G.key]={i:1,task:t};
  }
  M.tasks[G.key]=t;
  const node=this.commandNet&&this.commandNet.squads&&this.commandNet.squads[G.key];
  if(node)node.order=orderOf(this,G.key,t,M);
  /* ...and the company knows it gave it: the planner, finding nothing on its own record, sent each section its brief
     again as a new order, and the section commanders, taking that for something else, never went on to their next part */
  const co=this.companyNode&&this.companyNode(0);if(co)(co.issued??={})[G.key]=t;
 });
};
/* A section commander goes on through his part himself: formed up by his door, he takes his section in. */
P.riverBrief=function(){
 const M=this.river;if(!M.brief||M.extractAt!=null)return;
 for(const G of RV.raid){
  const B=M.brief[G.key];if(!B||B.i!==0)continue;
  const men=this.sectionMembers(G.key).filter((u     )=>u.alive&&!u.aboardHost);if(!men.length)continue;
  if(B.since==null)B.since=this.time;
  /* formed up is where the men who can go are: not a man treating or carrying a casualty behind, a man who has gone to
     ground and will not come out, or one who cannot walk (a section whose medic stayed with a man by the landing never
     counted as formed up, and with it went its commander's part of the raid) */
  const able=men.filter((u     )=>!u.manual&&u.treating==null&&u.dragging==null&&!(u.injury&&u.injury.mobility&&u.injury.mobility!=='walk'));
  const by=able.length?able:men;
  const c={x:by.reduce((s     ,u     )=>s+u.x,0)/by.length,y:by.reduce((s     ,u     )=>s+u.y,0)/by.length},d=dist(c,B.way.stage);
  if(!(d<10||this.time-B.since>50&&d<40))continue;
  B.formedAt??=this.time;
  /* a section following another through its door goes in once the first is in, or after half a minute formed up */
  if(B.way.follow){
   const first=RV.raid[0].key,lead=M.brief[first];
   const leadIn=lead&&lead.i===1&&this.sectionMembers(first).some((u     )=>u.alive&&!u.aboardHost&&this.indoors&&this.indoors(u));
   if(!leadIn&&this.time-B.formedAt<30)continue;
  }
  /* the commander has given it something else, arrived or still on its way over the net */
  const node=this.commandNet&&this.commandNet.squads&&this.commandNet.squads[G.key],co=this.companyNode&&this.companyNode(0);
  if(node&&node.order&&node.order.task&&node.order.task.id!==B.task.id)continue;
  if(co&&co.issued&&co.issued[G.key]&&co.issued[G.key].id!==B.task.id)continue;
  const t=this.riverClearTask().make();
  B.i=1;B.task=t;M.tasks[G.key]=t;
  if(node)node.order=orderOf(this,G.key,t,M);
  if(co)(co.issued??={})[G.key]=t;
  this.riverEvent('brief',G.name+' is formed up by '+B.way.label+': going in.');
 }
};

/* ---- smoke for a crossing ---------------------------------------------------------------------------------------- */

/* The eyes a section leader reckons with: the plan's, read to his own fieldcraft (kept per reading). */
P.riverEyesFor=function(u     ){
 const M=this.river,b=this.buildings[M.b];
 const craft=this.skill?this.skill(u,'fieldcraft'):.5,depth=Math.round(lerp(PLAN.inside[0],PLAN.inside[1],craft));
 const K=M.eyesBy??(M.eyesBy=new Map());
 let E=K.get(depth);
 if(!E){E={eyes:eyesOf(this,b,this.riverPlace.posts,depth),cache:new Map()};K.set(depth,E);}
 return E;
};
/* A new move: if the leader reckons an eye on the ground it crosses, smoke between them as the move begins. */
P.riverScreen=function(){
 const M=this.river;
 const done=M.screened??(M.screened={});
 for(const G of RV.raid){
  const sec=this.sectionAI&&this.sectionAI[G.key],t=sec&&sec.task;
  if(!t||done[G.key]===t.id)continue;
  /* read once the section is on the ground to cross it, every man out: the part it was given before take-off is read
     when the last of them is out of the aircraft */
  if(this.units.some((u     )=>u.squad===G.key&&u.aboardHost&&!u.dead))continue;
  const men=this.sectionMembers(G.key).filter((u     )=>u.alive&&!u.aboardHost&&!u.incapacitated);if(!men.length)continue;
  done[G.key]=t.id;
  if(!['MOVE','ATTACK','WITHDRAW','DEFEND'].includes(t.type)||!t.at)continue;
  const L=this.sectionLeader(G.key)||men[0];
  const c={x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length},len=dist(c,t.at);
  if(len<15)continue;
  /* what looks onto the crossing, as he reads it: the doors and posts, and the men his section has seen */
  const {eyes,cache}=this.riverEyesFor(L);
  const seenMen=(this.sectionPicture?this.sectionPicture(G.key):[]).filter((r     )=>this.time-r.time<20&&dist(r,c)<PLAN.smoke.near)
   .map((r     )=>({kind:'man',x:r.x,y:r.y,z:ground(this,r)+1.4,reach:PLAN.smoke.near,weight:1,label:'the enemy he has seen'}));
  const all=eyes.concat(seenMen),hits=new Map();
  /* the way as the men will walk it, round a building in its way (the men's own paths are not laid yet for a move just
     given; and no route search here, in the middle of a think) */
  const path=roundPath(this,c,t.at,true);
  let a0=c,carry=0;
  for(const b1 of path){
   const l=Math.hypot(b1.x-a0.x,b1.y-a0.y);
   for(let s=PLAN.line-carry;s<l;s+=PLAN.line){
    const q={x:a0.x+(b1.x-a0.x)*s/l,y:a0.y+(b1.y-a0.y)*s/l};
    const v=seenBy(this,all,q,seenMen.length?null:cache);
    /* each eye's own stretch of it: the smoke for an eye goes between it and the stretch it looks onto */
    for(const e of v){const h=hits.get(e);if(h){h.n++;h.last=q;}else hits.set(e,{n:1,first:q,last:q});}
   }
   carry=(carry+l)%PLAN.line;a0=b1;
  }
  if(!hits.size)continue;
  const ranked=[...hits.entries()].sort((a,c2)=>c2[1].n-a[1].n).slice(0,PLAN.smoke.eyes);
  const hasSmoke=(u     )=>{if(this.initGrenades)this.initGrenades(u);return this.grenadeCount?this.grenadeCount(u,'SMOKE')>0:u.smokeCharges>0;};
  const used=new Set();let threw=0;
  for(const [e,{first,last}] of ranked){
   const from=first,eyeAt=e.mouth||{x:e.x,y:e.y};
   const to={x:from.x+(last.x-from.x)*Math.min(1,25/Math.max(1,dist(from,last))),y:from.y+(last.y-from.y)*Math.min(1,25/Math.max(1,dist(from,last)))};
   /* placed by the leader's own knowledge of smoke and with his men's grenades in it (smoke.ts screenPoint) */
   const ideal=this.screenPoint?this.screenPoint(from,eyeAt,to,G.key,men):{x:(from.x+eyeAt.x)/2,y:(from.y+eyeAt.y)/2};
   /* a man for each grenade, with his hands free: the leader if he can, else whoever is nearest where it is going */
   const thrower=men.filter((u     )=>!used.has(u)&&!u.hands&&u.suppression<.85&&hasSmoke(u))
    .sort((a     ,c2     )=>(a===L?-1:0)-(c2===L?-1:0)||dist(a,ideal)-dist(c2,ideal))[0];
   if(!thrower||!this.throwGrenade)continue;
   used.add(thrower);
   /* where it should go, or as far toward it as he can throw: a crossing whose watched stretch is forty metres off is
      screened by a cloud thrown out toward the eye, not by one he cannot reach */
   const arm=PLAN.smoke.range[thrower.posture==='prone'?2:thrower.posture==='crouch'?1:0];
   const reach=Math.min(1,arm/Math.max(1,dist(thrower,ideal)));
   const at={x:thrower.x+(ideal.x-thrower.x)*reach,y:thrower.y+(ideal.y-thrower.y)*reach};
   if(!this.throwGrenade(thrower,at,'SMOKE'))continue;
   threw++;PLAN.stats.smokes++;
   thrower.intent='Smoke: screening the crossing from '+e.label;
   (M.smokes??=[]).push({t:Math.round(this.time),key:G.key,x:at.x,y:at.y,from:e.label});
   this.riverEvent('smoke',G.name+' puts smoke down: screening the crossing from '+e.label+'.');
  }
  /* nobody could throw yet (a man not facing it turns first, senses.js, and is asked again): look again at the next
     think, a few times */
  const T=M.screenTries??(M.screenTries={});
  if(!threw&&(T[G.key]=(T[G.key]||0)+1)<PLAN.smoke.tries)done[G.key]=null;else T[G.key]=0;
 }
};

/* ---- the escorts called onto the doors ---------------------------------------------------------------------------- */

/* A section shot at from the mall or a building, out in the open itself, calls an escort onto where the fire comes from. */
P.riverCalls=function(){
 const M=this.river,C=PLAN.call;
 if(this.time<(M.callAt||0))return;M.callAt=this.time+C.every;
 /* an escort that can run in: on station or on a run, a pilot in his seat, rounds for the cannon (one put down by a hit,
    still alive and armed on the ground, cannot answer anything) */
 const guns=M.escorts.map((id     )=>this.rotorById(id)).filter((g     )=>g&&(g.state==='ORBIT'||g.state==='ATTACK')&&!(g.crew[0].out&&g.crew[1].out)&&
  g.guns[0]&&g.guns[0].ammo>0&&g.then!=='out');
 if(!guns.length||!this.rotorCall)return;
 const b=this.buildings[M.b],calls=M.calls??(M.calls=[]);
 for(const G of RV.raid){
  const L=this.sectionLeader(G.key);
  if(!L||!L.alive||!L.radio||L.aboardHost||this.indoors&&this.indoors(L))continue;
  const men=this.sectionMembers(G.key).filter((u     )=>u.alive&&!u.aboardHost);if(!men.length)continue;
  const pressure=men.reduce((s     ,u     )=>s+(u.suppression||0),0)/men.length;
  if(pressure<C.pressure&&!men.some((u     )=>u.lastHit&&this.time-u.lastHit.time<C.fresh))continue;
  /* one call at a time: the last given a few seconds to be answered */
  if(calls.some((c     )=>c.key===G.key&&this.time-c.t<C.wait))continue;
  /* where it is coming from: the freshest of the section's picture that an aircraft's cannon could reach. A man in a
     building is reached through the opening he fires from, a door or a window he is at; deep inside a building with no
     windows, nothing from the air reaches him, and nobody calls a gunship onto a roof. */
  const pic=(this.sectionPicture?this.sectionPicture(G.key):[]).filter((r     )=>this.time-r.time<C.fresh).sort((a     ,c     )=>c.time-a.time);
  let spot=null,what=null;
  for(const r of pic){
   const B=this.buildings.find((B     )=>Math.abs(r.x-B.x)<B.w/2+1&&Math.abs(r.y-B.y)<B.d/2+1);
   let s=null,w=null;
   if(!B){s={x:r.x,y:r.y};w='the open';}
   else{
    const outer=(o     )=>Math.abs(Math.abs(o.x-B.x)-B.w/2)<.6||Math.abs(Math.abs(o.y-B.y)-B.d/2)<.6;
    const ways=(B.doors||[]).filter((d     )=>d.exterior).concat((B.windows||[]).filter(outer)).map((d     )=>({d,k:Math.hypot(d.x-r.x,d.y-r.y)})).sort((a     ,c     )=>a.k-c.k);
    const o=ways[0];
    if(o&&o.k<(B===b?9:3)){s={x:o.d.x,y:o.d.y};w=o.d.label||(B.label?'a window of '+B.label:'a window');}
   }
   /* a place he would bring the cannon down near his own men, or one called a moment ago, is passed over for the next */
   if(!s||this.units.some((u     )=>u.team===0&&u.alive&&!u.aboardHost&&dist(u,s)<C.danger)||calls.some((c     )=>dist(c,s)<12&&this.time-c.t<C.again))continue;
   spot=s;what=w;break;
  }
  if(!spot)continue;
  /* what he says is where he thinks it is: as near as his observation puts it */
  const obs=this.skill?this.skill(L,'observation'):.5,err=lerp(C.error[0],C.error[1],obs),k=calls.length;
  const a=hash(this.seed,L.id,k,31)*Math.PI*2,r0=err*Math.sqrt(hash(this.seed,L.id,k,37));
  const said={x:spot.x+DM.cos(a)*r0,y:spot.y+DM.sin(a)*r0};
  const g=guns.slice().sort((p     ,q     )=>dist(p,said)-dist(q,said))[0];
  this.rotorCall(g,{x:said.x,y:said.y,label:'the fire from '+what,by:L.id,key:G.key});
  calls.push({t:this.time,x:spot.x,y:spot.y,said,err:Math.round(err*10)/10,what,key:G.key,gun:g.callsign});
  PLAN.stats.calls++;
  this.riverEvent('call',G.name+' calls '+g.callsign+' onto the fire from '+what+'.');
 }
};

/* (Lift after lift 7.5 reads its own ground with the same tools: lift-plan.js.) */
S.riverPlanTools={eyesOf,seenBy,insideWay,clear,landingFor,roundPath,wayRead,airSeen,stagesBy,innerRoom,weightOf};
})();
