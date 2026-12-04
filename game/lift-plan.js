/* GENERATED from src/lift-plan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Lift after lift 7.5 — the plan: what the brigade's planners read off the airfield before each lift, and what its
   sections do with it on the ground.

   THE READING. The raid's commander read one mall (river-plan.js); the planners read the whole airfield the same way,
   with the same tools: every door and window of every building a cell is believed to hold is an eye, read as a man a
   few paces inside it would see through it (how far in is the planners' fieldcraft: a fair reading); every post is an
   eye; and so is every frame the brigade has seen in the open in the last minute. Ground none of them looks onto is
   dead ground. Before each lift they choose:

     WHAT TO TAKE     the objectives the brigade has not taken, in its order (the river end first, where the aircraft come
                      in; then the terminal, the mall, the hangars, the flats), each given as many aircraft as the frames
                      believed there need at the year's men to a frame, less the men already on it. At least two
                      aircraft to an objective: a company, never a section alone. What is left over goes where most is
                      still needed.
     THE PARTS        each aircraft's assault section is given a part of its objective: a building to clear, a post to
                      take, the parked aircraft to walk through; its support section, a fire position on the same part.
     THE WAYS IN      for a building, a door with somewhere beside it, against the wall, that no eye looks onto; for a
                      post, dead ground forty to ninety metres off it.
     THE LANDINGS     ground the rotor is clear on near the way in, off every doorstep, as few eyes on it and on the walk
                      from it as can be found (river-plan.js landingFor).
     THE ROUTES       in from the far bank along one of three corridors and onto one of seven bearings for the last 450 m,
                      the one the cells see least of, never with its last stretch over a building a cell holds.
     THE GUNSHIPS     briefed on the posts and the openings that look onto the landings.

   THE ORDERS. Each section has its part before take-off and goes through it on landing without waiting to be told, as
   the raid's did: an assault formed up by its door takes its section in; a part done, it goes on to the next part of
   its objective. An objective taken, the commander sends its sections on to the next (the company's planner, over the
   net). Smoke for crossings and calls to the gunships are the raid's rules, read against this battle's eyes.

   Nothing here runs outside a battle with S.settings.scenario 'lift'. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const LF=S.liftModel,RT=S.riverPlanTools;if(!LF||!RT)return;
const PLAN     =LF.plan={
 craft:.65,                     // the planners' fieldcraft, as the raid's commander's (0 a novice, 1 an old hand)
 inside:[7,1.5],                // m inside an opening its watcher is reckoned to stand, a novice's reading to an old hand's
 eye:1.6,                       // m: a watcher's eye
 reach:{door:320,window:300},   // m an opening is reckoned to see out to
 post:{eye:1.2,reach:480,weight:1},  // (the raid's were .4: the escorts worked its posts over first. A frame in a ring of
                                // sandbags is as sure a shot as one at a window.)
 frame:{reach:400,fresh:60},    // a frame seen in the open: how far it is reckoned to see, how long it is remembered (s)
 air:22,                        // m: an aircraft's height on the last stretch of its approach
 trail:5,                       // s between a lift's aircraft putting down
 approach:[450,200],            // m out along its approach where an aircraft slows, and slows again
 route:{entry:2400,turn:[2080,1760],corridors:[null,1180,330],step:60,perMetre:.05,grid:16},
 bearings:[0,-Math.PI/4,Math.PI/4,-Math.PI/2,Math.PI/2,-3*Math.PI/4,3*Math.PI/4],
 lz:{rings:[60,240,30],far:[270,480,30],gap:30,door:45,walks:6,perMetre:.3},  // a landing's rings (and further out,
                                // when nothing near is unseen), the points on them, off a doorstep, the walks read, what a
                                // metre of the walk costs against 20 for a seen stretch
 stage:{out:3,along:[5,8,11,14]},
 open:{rings:[40,90,10],gap:12},  // a post's or the apron's forming-up place: dead ground this far off it
 perAircraft:20,minAircraft:2,
 /* What the planners send to the point of attack, against what the commander reckons the frames there need: twice. Given
    only what each objective was reckoned to need, the first lift went in as two companies, one on the tower and one on the
    terminal; the terminal's had to land south of the mall to find dead ground, fought the mall's frames on the way, and
    after ten minutes had not reached the terminal. Massed, a lift takes one objective, and the ground it takes is dead
    ground for the next. */
 mass:2,
 formed:{near:10,wait:50,far:40},  // formed up: the section within this of its place, or this long and within that
 retry:45,                      // s a failed assault gathers itself before it goes in again
 sendEvery:30,                  // s between fire bases sent in on one objective whose assault is spent
 smoke:{range:[28,22,10],eyes:2,near:200,tries:4},
 call:{every:2,again:45,wait:15,fresh:6,pressure:.2,error:[16,2],danger:60},
 stats:{reads:0,ms:0,lines:0,smokes:0,calls:0}
};
const on=(sim     )=>LF.on===true&&sim&&sim.scenario==='lift'&&!!sim.lift;
const lerp=(a     ,b     ,t     )=>a+(b-a)*t;
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
const ground=(sim     ,p     )=>sim.heightAt?sim.heightAt(clamp(p.x,0,sim.map.w),clamp(p.y,0,sim.map.h)):0;
const outer=(B     ,o     )=>Math.abs(Math.abs(o.x-B.x)-B.w/2)<.6||Math.abs(Math.abs(o.y-B.y)-B.d/2)<.6;
const inBuilding=(sim     ,p     ,m     )=>sim.buildings.some((B     )=>Math.abs(p.x-B.x)<B.w/2+m&&Math.abs(p.y-B.y)<B.d/2+m);
const centroid=(men     )=>({x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length});

/* ---- the reading ----------------------------------------------------------------------------------------------------- */

/* An opening as an eye: the watcher `depth` inside it in the room it opens into, with the opening in sight (river-plan.js
   eyesOf, for windows as well as doors). */
function opening(sim     ,b     ,d     ,kind     ,depth     ,o     ){
 const n=d.axis==='h'?{x:0,y:Math.sign(b.y-d.y)||1}:{x:Math.sign(b.x-d.x)||1,y:0};
 const rid=kind==='door'?RT.innerRoom(d):d.room;
 const q=(b.rooms||[]).find((r     )=>r.id===rid),z=ground(sim,d)+PLAN.eye;
 const room=q?(d.axis==='h'?q.y1-q.y0:q.x1-q.x0):depth+.5;
 let k=Math.min(depth,room-.5);
 while(k>.6&&!RT.clear(sim,{x:d.x+n.x*k,y:d.y+n.y*k,z},{x:d.x-n.x*.3,y:d.y-n.y*.3,z}))k-=.5;
 return{kind,d,n,x:d.x+n.x*k,y:d.y+n.y*k,z,reach:PLAN.reach[kind],weight:1,depth:k,mouth:{x:d.x-n.x*2,y:d.y-n.y*2},
  label:kind==='door'?(d.label&&d.label!=='a door'?d.label:'a door of '+o.name):'a window of '+o.name,main:kind==='door'&&d.w>=6,obj:o.key,b:b.id};
}
/* The eyes the planners reckon with, for the objectives not yet taken: their openings and posts; the cell among the
   parked aircraft where the reconnaissance put it; the frames seen in the open in the last minute. */
function eyesOf(sim     ,objs     ,depth     ,seen     ){
 const out=[],M=sim.lift;
 /* a post whose frames the brigade has seen go down is no longer an eye: as many down at it as the reconnaissance put
    there */
 const downAt=(p     )=>M?M.seenDown.filter((d     )=>M.confirmed.has(d.id)&&Math.hypot(d.x-p.x,d.y-p.y)<12).length:0;
 for(const o of objs){
  for(const id of o.buildings){
   const b=sim.buildings[id];
   for(const d of b.doors||[])if(d.exterior)out.push(opening(sim,b,d,'door',depth,o));
   for(const w of b.windows||[])if(outer(b,w))out.push(opening(sim,b,w,'window',depth,o));
  }
  for(const p of o.posts)if(downAt(p)<Math.max(1,o.cell.perPost))
   out.push({kind:'post',x:p.x,y:p.y,z:ground(sim,p)+PLAN.post.eye,reach:PLAN.post.reach,weight:PLAN.post.weight,label:'the post at the '+p.key,post:p,obj:o.key});
  if(o.cell.apron)for(const p of o.spots||[])out.push({kind:'frame',x:p.x,y:p.y,z:ground(sim,p)+1.6,reach:PLAN.frame.reach,weight:.5,label:'the frames among the parked aircraft',obj:o.key});
 }
 for(const r of seen)out.push({kind:'frame',x:r.x,y:r.y,z:ground(sim,r)+1.6,reach:PLAN.frame.reach,weight:1,label:'a frame seen there'});
 return out;
}
/* A point read on a coarse grid: the planners read the ground in squares, not in footsteps, and two aircraft's routes
   over the same squares share the reading. */
function snap(p     ,g     ){return{x:Math.round(p.x/g)*g,y:Math.round(p.y/g)*g};}

/* A forming-up place for a building: beside one of its doors, against the wall, as few eyes on it as can be found
   (none, if there is such a place), and not where another section of this lift forms up. */
function stageFor(sim     ,E     ,cache     ,b     ,taken     ,k     ){
 const doors=E.filter((e     )=>e.kind==='door'&&e.b===b.id);
 const cands=[];
 for(const e of doors){
  const along=e.d.axis==='h'?{x:1,y:0}:{x:0,y:1};
  for(const a of PLAN.stage.along)for(const s of [1,-1]){
   const p={x:e.d.x-e.n.x*PLAN.stage.out+along.x*a*s,y:e.d.y-e.n.y*PLAN.stage.out+along.y*a*s};
   if(Math.abs(p.x-b.x)>b.w/2+PLAN.stage.out+.5||Math.abs(p.y-b.y)>b.d/2+PLAN.stage.out+.5)continue;
   if(taken.some((q     )=>dist(q,p)<12))continue;
   const q=sim.standable(p);if(!q||dist(q,p)>2)continue;
   cands.push({x:q.x,y:q.y,door:e,seen:RT.weightOf(RT.seenBy(sim,E,q,cache)),main:e.main});
  }
 }
 if(!cands.length)return null;
 /* the least seen; a main entrance last, which is what a garrison watches first; the next section of the same lift at
    the next best door */
 cands.sort((a,c)=>a.seen-c.seen||(a.main?1:0)-(c.main?1:0)||hash(sim.seed,a.x|0,a.y|0,k)-hash(sim.seed,c.x|0,c.y|0,k));
 const used=new Set(taken.map((t     )=>t.door));
 const pick=cands.find(c=>!used.has(c.door.label+'@'+(c.door.d.x|0)+','+(c.door.d.y|0)))||cands[0];
 return{x:pick.x,y:pick.y,seen:pick.seen,door:pick.door.label+'@'+(pick.door.d.x|0)+','+(pick.door.d.y|0),label:pick.door.label};
}
/* Dead ground near a point in the open (a post, the apron): on rings round it, the least seen, then the nearest. */
function openStage(sim     ,E     ,cache     ,at     ,taken     ){
 const [r0,r1,dr]=PLAN.open.rings;let best=null,bs=Infinity;
 for(let r=r0;r<=r1;r+=dr){
  const n=Math.max(8,Math.round(r*2*Math.PI/PLAN.open.gap));
  for(let k=0;k<n;k++){
   const a=k/n*2*Math.PI,p={x:at.x+DM.cos(a)*r,y:at.y+DM.sin(a)*r};
   if(p.x<6||p.y<6||p.x>sim.map.w-6||p.y>sim.map.h-6||inBuilding(sim,p,2))continue;
   if(sim.waterDepth&&sim.waterDepth(p.x,p.y)>0)continue;
   if(taken.some((q     )=>dist(q,p)<12))continue;
   const s=RT.weightOf(RT.seenBy(sim,E,p,cache))*100+r*.05;
   if(s<bs){const q=sim.standable(p);if(q&&dist(q,p)<2){bs=s;best={x:q.x,y:q.y,seen:Math.floor(s/100)};}}
  }
 }
 return best;
}
/* Ground for an aircraft to put down on for a section going to T: river-plan.js's reading on coarser rings (eight
   aircraft a lift, read in the time it takes to load them); and if every place near is in some eye's view, further out,
   where a longer walk in dead ground is better than a landing in sight. (Near the terminal every landing within 240 m
   was seen from one of its posts or windows, and its companies were shot getting out of the aircraft.) */
function landingFor(sim     ,E     ,cache     ,T     ,R     ,taken     ,air     ){
 const near=landingOn(sim,E,cache,T,R,taken,air,PLAN.lz.rings);
 if(near&&!(near.seen>0))return near;
 const far=landingOn(sim,E,cache,T,R,taken,air,PLAN.lz.far);
 return far&&(!near||far.score<near.score)?far:near;
}
function landingOn(sim     ,E     ,cache     ,T     ,R     ,taken     ,air     ,rings     ){
 const L=PLAN.lz,[r0,r1,dr]=rings,cands     =[],mouths=E.filter((e     )=>e.kind==='door').map((e     )=>e.mouth);
 for(let r=r0;r<=r1;r+=dr){
  const n=Math.max(8,Math.round(r*2*Math.PI/L.gap));
  for(let k=0;k<n;k++){
   const a=k/n*2*Math.PI,p={x:T.x+DM.cos(a)*r,y:T.y+DM.sin(a)*r};
   if(p.x<R||p.y<R||p.x>sim.map.w-R||p.y>sim.map.h-R)continue;
   if(taken.some((q     )=>dist(q,p)<R*2))continue;
   if(sim.waterDepth&&sim.waterDepth(p.x,p.y)>0)continue;
   if(inBuilding(sim,p,R))continue;
   if(mouths.some((m     )=>dist(m,p)<L.door))continue;
   cands.push({x:p.x,y:p.y,r,seen:RT.weightOf(RT.seenBy(sim,E,snap(p,4),cache))});
  }
 }
 cands.sort((a     ,c     )=>a.seen-c.seen||a.r-c.r);
 let best=null,bs=Infinity,walked=0;
 for(const c of cands){
  if(c.seen*1000>=bs||walked>=L.walks)break;
  if(!c.full){c.full=true;const v=new Set(RT.seenBy(sim,E,snap(c,4),cache));for(const e of RT.airSeen(sim,E,snap(c,4),3,air))v.add(e);const s=RT.weightOf([...v]);if(s>c.seen)c.seen=s;if(c.seen*1000+c.r*.1>=bs)continue;}
  if(!sim.rotorClear(c.x,c.y,R))continue;
  walked++;
  const w=RT.wayRead(sim,E,cache,c,RT.roundPath(sim,c,T,true));
  const score=c.seen*1000+w.seen*20+w.len*L.perMetre;
  if(score<bs){best={x:c.x,y:c.y,seen:c.seen,way:w.seen,len:Math.round(w.len),r:c.r,score};bs=score;}
 }
 return best;
}
/* An aircraft's way in to its landing from the far bank (river-plan.js routeFor, every building a cell holds kept out
   from under its last stretch). */
function routeFor(sim     ,E     ,builds     ,lz     ,lane     ,cache     ){
 const A=PLAN.approach,R=PLAN.route,bad=(x     ,y     )=>x<0||y<0||x>sim.map.w||y>sim.map.h;
 const over=(p     ,q     ,m     )=>builds.some((b     )=>CinderSim.segmentBox({x:p.x,y:p.y,z:1},{x:q.x,y:q.y,z:1},{x:b.x,y:b.y,z:0,w:b.w+m*2,d:b.d+m*2,h:3}));
 let best=null,bs=Infinity;
 for(const a of PLAN.bearings){
  const dx=DM.cos(a),dy=DM.sin(a),far={x:lz.x+dx*A[0],y:lz.y+dy*A[0],v:40},near={x:lz.x+dx*A[1],y:lz.y+dy*A[1],v:28};
  if(bad(far.x,far.y))continue;
  if(over(far,near,30)||over(near,lz,5))continue;
  for(const via of R.corridors){
   const y=via==null?(lane+far.y)/2:via,route=[{x:R.entry,y:lane},{x:R.turn[0],y}];
   if(far.x<R.turn[1])route.push({x:R.turn[1],y:via==null?far.y:via});
   route.push(far,near);
   let s=0,len=0,p=route[0];
   for(const q of route.slice(1).concat([lz])){
    const l=Math.hypot(q.x-p.x,q.y-p.y);len+=l;
    for(let t=R.step;t<l;t+=R.step){
     const x=p.x+(q.x-p.x)*t/l,y=p.y+(q.y-p.y)*t/l;
     if(builds.some((b     )=>Math.abs(x-b.x)<b.w/2+30&&Math.abs(y-b.y)<b.d/2+30))s+=60;
     s+=RT.weightOf(RT.airSeen(sim,E,snap({x,y},R.grid),PLAN.air,cache))*30;
    }
    p=q;if(s+len*R.perMetre>=bs)break;
   }
   s+=len*R.perMetre;
   if(s<bs){bs=s;best={a,dx,dy,route,len:Math.round(len),cost:Math.round(s)};}
  }
 }
 return best;
}

/* Frames the brigade has seen in the open lately: eyes the planners add to the doors and windows. */
function seenInOpen(sim     ){
 const M=sim.lift,pic=sim.liftPicture?sim.liftPicture():[];
 return pic.filter((r     )=>sim.time-r.time<PLAN.frame.fresh&&!inBuilding(sim,r,0)).map((r     )=>({x:r.x,y:r.y}));
}
/* The men of the brigade on the ground for an objective: its sections' men standing. */
function menOn(sim     ,o     ){
 const M=sim.lift;let n=0;
 for(const k in M.sec){const R=M.sec[k];if(R.obj!==o.key)continue;for(const u of sim.sectionMembers(k))if(u.alive&&!u.incapacitated&&!u.aboardHost)n++;}
 return n;
}

/* The planners' reading for a lift: sim.lift.lifts[n].plan. */
P.liftRead=function(L     ){
 const M=this.lift,t0=Date.now();
 PLAN.stats.reads++;
 const open=M.objectives.filter((o     )=>o.state!=='TAKEN');
 const depth=lerp(PLAN.inside[0],PLAN.inside[1],PLAN.craft);
 const E=eyesOf(this,open,depth,seenInOpen(this)),cache=new Map(),air=new Map();
 const builds=open.flatMap((o     )=>o.buildings.map((id     )=>this.buildings[id]));
 const n=L.aircraft.length;
 /* what to take: in the brigade's order, each objective as many aircraft as its frames need, two at the least */
 const want=new Map();
 for(const o of open)want.set(o.key,Math.max(0,Math.ceil((o.believed*M.perFrame*PLAN.mass-menOn(this,o))/PLAN.perAircraft)));
 const alloc       =[];let left=n;
 for(const o of open){
  if(!left)break;
  const w=want.get(o.key);if(w<=0)continue;
  let k=Math.min(left,Math.max(PLAN.minAircraft,w));
  if(left-k===1)k=left;
  for(let i=0;i<k;i++)alloc.push(o);
  left-=k;
 }
 /* left over (or nothing wanted anywhere: frames unaccounted for): where most is still needed, or the first not taken */
 while(left>0&&open.length){
  const o       =open.slice().sort((a     ,c     )=>(want.get(c.key)-alloc.filter(x=>x===c).length*2)-(want.get(a.key)-alloc.filter(x=>x===a).length*2))[0];
  alloc.push(o);left--;
 }
 const R=this.rotorById(L.aircraft[0]).type.rotorR+(S.rotorModel.lzMargin||3.5);
 const stages       =[],lzs       =[],aircraft       =[],count=new Map();
 alloc.forEach((o,i)=>{
  const k=count.get(o.key)||0;count.set(o.key,k+1);
  /* its part: the parts of the objective in turn */
  const pi=o.parts.length?k%o.parts.length:0,part=o.parts[pi];
  let stage=null,door=null,doorKey=null;
  if(part&&part.kind==='building'){const s     =stageFor(this,E,cache,this.buildings[part.id],stages,k);if(s){stage={x:s.x,y:s.y};door=s.label;doorKey=s.door;stages.push({x:s.x,y:s.y,door:s.door});}}
  if(!stage&&part){const s     =openStage(this,E,cache,part,stages);if(s){stage={x:s.x,y:s.y};stages.push(stage);}}
  const T=stage||(part?{x:part.x,y:part.y}:o.at);
  const lz     =landingFor(this,E,cache,T,R,lzs,air)||this.rotorSpot(T,this.rotorById(L.aircraft[i]).type,200,lzs)||{x:T.x+80,y:T.y};
  lzs.push(lz);
  const h=this.rotorById(L.aircraft[i]);
  const route=routeFor(this,E,builds,lz,h.lane,air);
  aircraft.push({obj:o.key,part:{assault:pi,support:pi},stage,door,doorKey,lz:{x:lz.x,y:lz.y},seen:lz.seen??null,way:lz.way??null,len:lz.len??null,route});
 });
 /* the gunships' brief: the posts of the objectives this lift goes for, and the openings that look onto its landings */
 const brief=[],goes=[...new Set(alloc.map(o=>o.key))];
 for(const key of goes){
  const o=M.objectives.find((x     )=>x.key===key);
  for(const p of o.posts)brief.push({x:p.x,y:p.y,label:'the post at the '+p.key});
  const looks=new Map();
  for(const A of aircraft){if(A.obj!==key)continue;for(const e of RT.seenBy(this,E,snap(A.lz,4),cache).concat(A.stage?RT.seenBy(this,E,snap(A.stage,4),cache):[]))if(e.obj===key&&e.d)looks.set(e,(looks.get(e)||0)+1);}
  [...looks.entries()].sort((a,c)=>c[1]-a[1]).slice(0,3).forEach(([e])=>brief.push({x:e.d.x,y:e.d.y,label:e.label}));
 }
 const names=goes.map(k=>M.objectives.find((o     )=>o.key===k).name);
 const plan     ={aircraft,brief,eyes:E.length,depth,targets:names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0]||'',
  seenLandings:aircraft.filter(A=>A.seen>0).length};
 PLAN.stats.ms+=Date.now()-t0;plan.ms=Date.now()-t0;
 return plan;
};

/* ---- the sections' parts --------------------------------------------------------------------------------------------- */

const objOf=(sim     ,key     )=>sim.lift.objectives.find((o     )=>o.key===key)||null;
/* A section's task for where it is in its part: forming up, going in, its fire position. Kept while it is the same task,
   so that a section is not given its own order over again (a new order starts a section's drill afresh). */
P.liftTaskFor=function(R     ,men     ){
 const M=this.lift,o=objOf(this,R.obj);
 if(!o)return null;
 const part=o.parts[R.part]||o.parts[0];
 const same=(type     ,at     ,extra      )=>R.task&&R.task.type===type&&dist(R.task.at,at)<4&&(!extra||R.task.building===extra.building)?R.task:null;
 if(R.job==='support'){
  /* the fire position: off the axis, at range, where the part's nearest opening (or the post) can be seen from */
  const c=men.length?centroid(men):part;
  if(!R.sbf||R.sbfFor!==R.obj+':'+R.part){
   let focal={x:part.x,y:part.y};
   if(part.kind==='building'){
    const b=this.buildings[part.id],ways=(b.doors||[]).filter((d     )=>d.exterior).concat((b.windows||[]).filter((w     )=>outer(b,w)));
    const w=ways.slice().sort((a     ,q     )=>dist(a,c)-dist(q,c))[0];if(w)focal={x:w.x,y:w.y};
   }
   R.sbf=this.sbfPosition?this.sbfPosition(0,focal,c,1):this.standable({x:(c.x+focal.x)/2,y:(c.y+focal.y)/2});
   R.sbfFor=R.obj+':'+R.part;R.focal=focal;
  }
  return same('DEFEND',R.sbf)||S._newTask('DEFEND',R.sbf,{face:R.focal,reason:'The fire base: on '+part.label+' while the assault goes in'});
 }
 if(R.phase==='STAGE'&&R.stage)return same('MOVE',R.stage)||S._newTask('MOVE',R.stage,{pace:'run',bound:'auto',label:'the forming-up place',
  reason:'To form up '+(R.door?'by '+R.door:'in dead ground')+', for '+part.label});
 if(part.kind==='building'){
  const b=this.buildings[part.id];
  return same('CLEAR',{x:b.x,y:b.y},{building:b.id})||S._newTask('CLEAR',{x:b.x,y:b.y},{building:b.id,objectiveId:'lift:'+o.key+':'+R.part,reason:'Clearing '+part.label});
 }
 const at=this.standable({x:part.x,y:part.y});
 return same('ATTACK',at)||S._newTask('ATTACK',at,{objectiveId:'lift:'+o.key+':'+R.part,reason:part.kind==='post'?'For '+part.label:'Through '+part.label});
};
/* The section commander's own order: written straight into his section's node, as the brief was before take-off, and
   the company told it gave it (river-plan.js riverBriefIssue: otherwise the planner sends it again as a new order). */
P.liftOrder=function(R     ,t     ){
 const M=this.lift;
 R.task=t;M.tasks[R.key]=t;M.brief[R.key]={task:t};
 const node=this.commandNet&&this.commandNet.squads&&this.commandNet.squads[R.key];
 if(node)node.order={squad:R.key,intent:t.type,task:t,objective:null,goal:{x:t.at.x,y:t.at.y},issued:this.time,commander:M.commander,received:this.time,brief:true};
 const co=this.companyNode&&this.companyNode(0);if(co)(co.issued??={})[R.key]=t;
};
/* The next part of its objective for a section whose part is done: the nearest not done. */
P.liftNextPart=function(R     ,men     ){
 const o=objOf(this,R.obj);if(!o)return false;
 const c=men.length?centroid(men):o.at;
 const open=o.parts.map((p     ,i     )=>({p,i})).filter((x     )=>!this.liftPartDone(o,x.p));
 if(!open.length)return false;
 const nx=open.sort((a     ,b     )=>dist(a.p,c)-dist(b.p,c))[0];
 if(nx.i===R.part)return false;
 R.part=nx.i;R.stage=null;R.door=null;R.phase='IN';R.sbf=null;
 return true;
};
/* A forming-up place for a part of an objective, read as the planners read one before a lift, against the airfield as the
   brigade now knows it (the objectives still held, the posts not yet seen to fall). */
P.liftStage=function(o     ,part     ){
 const M=this.lift,open=M.objectives.filter((x     )=>x.state!=='TAKEN');
 const key=open.map((x     )=>x.key).join(',')+':'+M.confirmed.size;
 if(!M.planEyes||M.planEyes.key!==key)M.planEyes={key,E:eyesOf(this,open,lerp(PLAN.inside[0],PLAN.inside[1],PLAN.craft),[]),cache:new Map()};
 const {E,cache}=M.planEyes;
 const taken=Object.values     (M.sec).filter(r=>r.stage&&r.obj===o.key).map(r=>({x:r.stage.x,y:r.stage.y,door:r.doorKey}));
 if(part.kind==='building'){const s=stageFor(this,E,cache,this.buildings[part.id],taken,M.lifts.length);if(s)return s;}
 return openStage(this,E,cache,part,taken);
};
/* On to the next objective, its own being taken: the nearest of those the brigade has not taken with frames believed in
   it, else the nearest not taken; an assault section to a forming-up place by it in dead ground first. Sent straight in,
   the tower's sections went for the terminal's doors across four hundred metres of open apron. */
P.liftOnward=function(R     ,men     ){
 const M=this.lift,c=men.length?centroid(men):{x:1100,y:800};
 const open=M.objectives.filter((o     )=>o.state!=='TAKEN');
 if(!open.length){R.obj=null;return null;}
 const o=open.slice().sort((a     ,b     )=>(b.believed>0       )-(a.believed>0       )||dist(a.at,c)-dist(b.at,c))[0];
 R.obj=o.key;R.part=o.parts.map((p     ,i     )=>({p,i})).sort((a     ,b     )=>dist(a.p,c)-dist(b.p,c))[0].i;
 R.stage=null;R.door=null;R.doorKey=null;R.sbf=null;R.onward=(R.onward||0)+1;
 const part=o.parts[R.part];
 if(R.job==='assault'&&part){const s=this.liftStage(o,part);if(s&&dist(s,c)>30){R.stage={x:s.x,y:s.y};R.door=s.label||null;R.doorKey=s.door||null;}}
 R.phase=R.stage?'STAGE':'IN';R.since=this.time;
 return o;
};

/* The section commanders through their parts: out of the aircraft, to the forming-up place; formed up, in; a part done,
   the next part. */
P.liftBrief=function(){
 const M=this.lift;
 for(const k in M.sec){
  const R=M.sec[k];if(!R.obj)continue;
  const men=this.sectionMembers(k).filter((u     )=>u.alive&&!u.aboardHost);
  if(!men.length)continue;
  if(R.phase==='AIR'){
   /* every man out who is coming out (river-plan.js reads a section's crossing once the last of them is) */
   if(this.units.some((u     )=>u.squad===k&&u.aboardHost&&!u.dead))continue;
   R.phase=R.stage&&R.job==='assault'?'STAGE':'IN';R.since=this.time;
   this.liftOrder(R,this.liftTaskFor(R,men));
   continue;
  }
  const o=objOf(this,R.obj);if(!o||o.state==='TAKEN')continue;
  if(R.job==='assault'&&R.phase==='STAGE'){
   const able=men.filter((u     )=>!u.manual&&u.treating==null&&u.dragging==null&&!(u.injury&&u.injury.mobility&&u.injury.mobility!=='walk'));
   const c=centroid(able.length?able:men),d=dist(c,R.stage);
   if(R.since==null)R.since=this.time;
   if(!(d<PLAN.formed.near||this.time-R.since>PLAN.formed.wait&&d<PLAN.formed.far))continue;
   R.formedAt=this.time;R.phase='IN';
   this.liftOrder(R,this.liftTaskFor(R,men));
   this.liftEvent('brief','Section '+k+' is formed up'+(R.door?' by '+R.door:'')+': going in for '+(o.parts[R.part]||o.parts[0]).label+'.');
   continue;
  }
  const part=o.parts[R.part];
  /* An assault that failed (cqc.js: half its men lost in the building; ai-section.js: short of the objective) holds in
     cover for good. Its commander, with four men or more who can still go, takes it in again once it has gathered
     itself; with fewer it gives fire for the next section instead. Left holding, the tower's first assault sat in cover
     beside the door it had failed at for the rest of the battle. */
  if(R.job==='assault'&&R.phase==='IN'&&part){
   const sec=this.sectionAI&&this.sectionAI[k];
   if(sec&&/FAILED/.test(sec.status||'')){
    if(R.failedAt==null)R.failedAt=this.time;
    const able=men.filter((u     )=>!u.incapacitated&&!(u.injury&&u.injury.mobility&&u.injury.mobility!=='walk')).length;
    if(able>=4&&this.time-R.failedAt>=PLAN.retry){
     R.failedAt=null;R.tries=(R.tries||0)+1;R.task=null;
     this.liftOrder(R,this.liftTaskFor(R,men));
     this.liftEvent('brief','Section '+k+' goes in again for '+part.label+', '+able+' men.');
    }else if(able<4){
     R.job='support';R.sbf=null;R.task=null;R.failedAt=null;
     this.liftOrder(R,this.liftTaskFor(R,men));
     this.liftEvent('brief','Section '+k+' is too few to go in again: it gives fire for the next.');
    }
    continue;
   }
   R.failedAt=null;
  }
  /* its part done and the objective not yet: the next part of it */
  if(part&&this.time>=(R.partLook||0)){R.partLook=this.time+3;
   if(this.liftPartDone(o,part)&&this.liftNextPart(R,men))this.liftOrder(R,this.liftTaskFor(R,men));}
 }
 this.liftSendSupport();
};
/* An objective whose assault is spent: its fire base goes in. A part of it not yet done with no assault section on it
   that has four men who can go is given the support section nearest it that has, one every PLAN.sendEvery seconds. Without
   it the tower's five spent assaults left the block uncleared while seven support sections, sixty men, lay in their fire
   positions round it for ten minutes, and the commander held the next lift because he had men enough standing. */
P.liftSendSupport=function(){
 const M=this.lift;
 const able=(k     )=>this.sectionMembers(k).filter((u     )=>u.alive&&!u.aboardHost&&!u.incapacitated&&!(u.injury&&u.injury.mobility&&u.injury.mobility!=='walk'));
 for(const o of M.objectives){
  if(o.state==='TAKEN'||o.assaultedAt==null||this.time<(o.sendAt||0))continue;
  const secs=Object.values     (M.sec).filter(R=>R.obj===o.key&&R.phase!=='AIR');
  const going=secs.filter((R     )=>R.job==='assault'&&able(R.key).length>=4);
  for(const [i,p] of o.parts.entries()){
   if(going.some((R     )=>R.part===i)||this.liftPartDone(o,p))continue;
   const sup=secs.filter((R     )=>R.job==='support').map((R     )=>({R,men:able(R.key)})).filter(x=>x.men.length>=4)
    .map(x=>({...x,d:dist(centroid(x.men),p)})).sort((a,b)=>a.d-b.d)[0];
   if(!sup)continue;
   const R     =sup.R;
   R.job='assault';R.part=i;R.sbf=null;R.task=null;R.failedAt=null;R.stage=null;R.door=null;R.doorKey=null;
   if(sup.d>60){const s=this.liftStage(o,p);if(s&&dist(s,centroid(sup.men))>30){R.stage={x:s.x,y:s.y};R.door=s.label||null;R.doorKey=s.door||null;}}
   R.phase=R.stage?'STAGE':'IN';R.since=this.time;
   this.liftOrder(R,this.liftTaskFor(R,sup.men));
   this.liftEvent('brief','Section '+R.key+', a fire base, goes in for '+p.label+': the assault on it is spent.');
   o.sendAt=this.time+PLAN.sendEvery;
   break;
  }
 }
};

/* ---- the plans of both sides, for the company planners -------------------------------------------------------------- */

(S.missionHooks??=[]).push(function(           team     ){
 if(!on(this))return null;
 const M=this.lift;
 if(team===0)return{type:'CUSTOM',plan(           t     ,free     ,picture     ,tasks     ,why     ){
  const onward=new Map();
  for(const q of free){
   const R=M.sec[q.key];
   if(!R){tasks[q.key]=M.tasks[q.key]||(M.tasks[q.key]=S._newTask('DEFEND',q.at,{reason:'Holding'}));continue;}
   const men=this.sectionMembers(q.key).filter((u     )=>!u.aboardHost);
   /* still in the air: its part before take-off, so that it is on its way the moment it is out */
   if(!men.length||R.phase==='AIR'){
    if(!R.task&&R.obj){const any=this.sectionMembers(q.key);R.task=this.liftTaskFor(R,any.length?any:[]);M.brief[q.key]={task:R.task};}
    if(R.task)tasks[q.key]=R.task;
    continue;
   }
   /* its objective taken: the commander sends it on to the next */
   let o=objOf(this,R.obj);
   if(!o||o.state==='TAKEN'){
    o=this.liftOnward(R,men);
    if(o){R.task=null;R.task=this.liftTaskFor(R,men);M.tasks[q.key]=R.task;M.brief[q.key]={task:R.task};
     onward.set(o.name,(onward.get(o.name)||0)+1);}
   }
   if(o){tasks[q.key]=R.task||(R.task=this.liftTaskFor(R,men));continue;}
   /* nothing left to take and frames still about: after the freshest the brigade knows of */
   const fresh=picture.filter((r     )=>this.time-r.time<90).sort((a     ,b     )=>b.time-a.time)[0];
   if(fresh){
    const B=this.buildings.find((B     )=>Math.abs(fresh.x-B.x)<B.w/2&&Math.abs(fresh.y-B.y)<B.d/2);
    const same=R.task&&R.task.hunt&&dist(R.task.at,fresh)<15;
    tasks[q.key]=same?R.task:(R.task=B?S._newTask('CLEAR',{x:B.x,y:B.y},{building:B.id,goal:{x:fresh.x,y:fresh.y},hunt:true,reason:'After the frame seen there'}):
     S._newTask('ATTACK',this.standable(fresh),{hunt:true,reason:'After the frame seen there'}));
    M.tasks[q.key]=R.task;M.brief[q.key]={task:R.task};
   }else tasks[q.key]=R.task&&R.task.type==='DEFEND'?R.task:(R.task=S._newTask('DEFEND',q.at,{reason:'The airfield is taken: holding, watching for what is unaccounted for'}));
  }
  for(const [name,n] of onward)this.liftEvent('onward',n+' section'+(n>1?'s go':' goes')+' on to '+name+'.');
  why.push('The airfield: lift '+M.lifts.length+(M.reckon?', '+M.reckon.believed+' frames believed standing':''));
 }};
 /* the works: each cell holds its part of the airfield; the cell among the parked aircraft goes for whatever lands near it */
 return{type:'CUSTOM',plan(           t     ,free     ,picture     ,tasks     ,why     ){
  for(const q of free){
   const C=M.cells.find((c     )=>c.key===q.key),o=C&&objOf(this,C.obj);
   if(!o){tasks[q.key]=M.tasks[q.key]||(M.tasks[q.key]=S._newTask('DEFEND',q.at,{reason:'Holding'}));continue;}
   const cached=M.tasks[q.key];
   if(o.cell.reserve){
    const near=picture.filter((r     )=>this.time-r.time<20&&dist(r,o.at)<450).sort((a     ,b     )=>dist(a,o.at)-dist(b,o.at))[0];
    if(near){
     const at=this.standable({x:Math.round(near.x/15)*15,y:Math.round(near.y/15)*15});
     tasks[q.key]=cached&&cached.type==='ATTACK'&&dist(cached.at,at)<20?cached:(M.tasks[q.key]=S._newTask('ATTACK',at,{reason:'Clearing the line: the men who landed near the apron'}));
     continue;
    }
   }
   tasks[q.key]=cached&&cached.type==='DEFEND'?cached:(M.tasks[q.key]=S._newTask('DEFEND',o.at,{positions:o.spots,face:{x:2300,y:o.at.y},reason:'Holding '+o.name}));
  }
  why.push('Keep the line clear: hold the airfield');
 }};
});

/* ---- smoke for a crossing (river-plan.js riverScreen, against this battle's eyes) ------------------------------------- */

P.liftEyesFor=function(u     ){
 const M=this.lift,open=M.objectives.filter((o     )=>o.state!=='TAKEN');
 const craft=this.skill?this.skill(u,'fieldcraft'):.5,depth=Math.round(lerp(PLAN.inside[0],PLAN.inside[1],craft));
 const key=depth+':'+open.map((o     )=>o.key).join(',')+':'+M.confirmed.size;
 const K=M.eyesBy??(M.eyesBy=new Map());
 let E=K.get(key);
 if(!E){
  /* readings of ground that has changed since (an objective taken, a post seen to fall) are not asked again */
  const tail=key.slice(key.indexOf(':'));
  for(const k of [...K.keys()])if(!k.endsWith(tail))K.delete(k);
  E={eyes:eyesOf(this,open,depth,[]),cache:new Map()};K.set(key,E);
 }
 return E;
};
P.liftScreen=function(){
 const M=this.lift;
 const done=M.screened??(M.screened={});
 for(const k in M.sec){
  const R=M.sec[k],t=R.task;
  if(!t||done[k]===t.id||R.phase==='AIR')continue;
  const men=this.sectionMembers(k).filter((u     )=>u.alive&&!u.aboardHost&&!u.incapacitated);if(!men.length)continue;
  done[k]=t.id;
  if(!['MOVE','ATTACK'].includes(t.type)||!t.at)continue;
  const L=this.sectionLeader(k)||men[0];
  const c=centroid(men),len=dist(c,t.at);
  if(len<15)continue;
  const {eyes,cache}=this.liftEyesFor(L);
  const seenMen=(this.sectionPicture?this.sectionPicture(k):[]).filter((r     )=>this.time-r.time<20&&dist(r,c)<PLAN.smoke.near)
   .map((r     )=>({kind:'man',x:r.x,y:r.y,z:ground(this,r)+1.4,reach:PLAN.smoke.near,weight:1,label:'the frame he has seen'}));
  const all=eyes.concat(seenMen),hits=new Map();
  const path=RT.roundPath(this,c,t.at,true);
  let a0=c,carry=0;
  for(const b1 of path){
   const l=Math.hypot(b1.x-a0.x,b1.y-a0.y);
   for(let s=10-carry;s<l;s+=10){
    const q={x:a0.x+(b1.x-a0.x)*s/l,y:a0.y+(b1.y-a0.y)*s/l};
    for(const e of RT.seenBy(this,all,q,seenMen.length?null:cache)){const h=hits.get(e);if(h){h.n++;h.last=q;}else hits.set(e,{n:1,first:q,last:q});}
   }
   carry=(carry+l)%10;a0=b1;
  }
  if(!hits.size)continue;
  const ranked=[...hits.entries()].sort((a,c2)=>c2[1].n-a[1].n).slice(0,PLAN.smoke.eyes);
  const hasSmoke=(u     )=>{if(this.initGrenades)this.initGrenades(u);return this.grenadeCount?this.grenadeCount(u,'SMOKE')>0:u.smokeCharges>0;};
  const used=new Set();let threw=0;
  for(const [e,{first,last}] of ranked){
   const eyeAt=e.mouth||{x:e.x,y:e.y},f=Math.min(1,25/Math.max(1,dist(first,last)));
   const to={x:first.x+(last.x-first.x)*f,y:first.y+(last.y-first.y)*f};
   const ideal=this.screenPoint?this.screenPoint(first,eyeAt,to,k,men):{x:(first.x+eyeAt.x)/2,y:(first.y+eyeAt.y)/2};
   const thrower=men.filter((u     )=>!used.has(u)&&!u.hands&&u.suppression<.85&&hasSmoke(u))
    .sort((a     ,c2     )=>(a===L?-1:0)-(c2===L?-1:0)||dist(a,ideal)-dist(c2,ideal))[0];
   if(!thrower||!this.throwGrenade)continue;
   used.add(thrower);
   const arm=PLAN.smoke.range[thrower.posture==='prone'?2:thrower.posture==='crouch'?1:0],reach=Math.min(1,arm/Math.max(1,dist(thrower,ideal)));
   const at={x:thrower.x+(ideal.x-thrower.x)*reach,y:thrower.y+(ideal.y-thrower.y)*reach};
   if(!this.throwGrenade(thrower,at,'SMOKE'))continue;
   threw++;PLAN.stats.smokes++;
   thrower.intent='Smoke: screening the crossing from '+e.label;
   (M.smokes??=[]).push({t:Math.round(this.time),key:k,x:at.x,y:at.y,from:e.label});
  }
  const T=M.screenTries??(M.screenTries={});
  if(!threw&&(T[k]=(T[k]||0)+1)<PLAN.smoke.tries)done[k]=null;else T[k]=0;
 }
};

/* ---- the gunships called onto the fire (river-plan.js riverCalls, for every section of every lift) ------------------ */

P.liftCalls=function(){
 const M=this.lift,C=PLAN.call;
 if(this.time<(M.callAt||0))return;M.callAt=this.time+C.every;
 const guns=M.escorts.map((id     )=>this.rotorById(id)).filter((g     )=>g&&(g.state==='ORBIT'||g.state==='ATTACK')&&!(g.crew[0].out&&g.crew[1].out)&&
  g.guns[0]&&g.guns[0].ammo>0&&g.then!=='out');
 if(!guns.length||!this.rotorCall)return;
 const calls=M.calls??(M.calls=[]);
 for(const k in M.sec){
  const L=this.sectionLeader(k);
  if(!L||!L.alive||!L.radio||L.aboardHost||this.indoors&&this.indoors(L))continue;
  const men=this.sectionMembers(k).filter((u     )=>u.alive&&!u.aboardHost);if(!men.length)continue;
  const pressure=men.reduce((s     ,u     )=>s+(u.suppression||0),0)/men.length;
  if(pressure<C.pressure&&!men.some((u     )=>u.lastHit&&this.time-u.lastHit.time<C.fresh))continue;
  if(calls.some((c     )=>c.key===k&&this.time-c.t<C.wait))continue;
  const pic=(this.sectionPicture?this.sectionPicture(k):[]).filter((r     )=>this.time-r.time<C.fresh).sort((a     ,c     )=>c.time-a.time);
  let spot=null,what=null;
  for(const r of pic){
   const B=this.buildings.find((B     )=>Math.abs(r.x-B.x)<B.w/2+1&&Math.abs(r.y-B.y)<B.d/2+1);
   let s=null,w=null;
   if(!B){s={x:r.x,y:r.y};w='the open';}
   else{
    const ways=(B.doors||[]).filter((d     )=>d.exterior).concat((B.windows||[]).filter((o     )=>outer(B,o))).map((d     )=>({d,k:Math.hypot(d.x-r.x,d.y-r.y)})).sort((a     ,c     )=>a.k-c.k);
    const o=ways[0];
    if(o&&o.k<(B.kind==='mall'?9:4)){s={x:o.d.x,y:o.d.y};w=o.d.sill!=null?'a window of '+(B.label||'a building').replace(/^an? /,'the '):(o.d.label&&o.d.label!=='a door'?o.d.label:'a door of '+(B.label||'a building').replace(/^an? /,'the '));}
   }
   if(!s||this.units.some((u     )=>u.team===0&&u.alive&&!u.aboardHost&&dist(u,s)<C.danger)||calls.some((c     )=>dist(c,s)<12&&this.time-c.t<C.again))continue;
   spot=s;what=w;break;
  }
  if(!spot)continue;
  const obs=this.skill?this.skill(L,'observation'):.5,err=lerp(C.error[0],C.error[1],obs),n=calls.length;
  const a=hash(this.seed,L.id,n,31)*Math.PI*2,r0=err*Math.sqrt(hash(this.seed,L.id,n,37));
  const said={x:spot.x+DM.cos(a)*r0,y:spot.y+DM.sin(a)*r0};
  const g=guns.slice().sort((p     ,q     )=>dist(p,said)-dist(q,said))[0];
  this.rotorCall(g,{x:said.x,y:said.y,label:'the fire from '+what,by:L.id,key:k});
  calls.push({t:this.time,x:spot.x,y:spot.y,said,err:Math.round(err*10)/10,what,key:k,gun:g.callsign});
  if(calls.length>200)calls.splice(0,calls.length-200);
  PLAN.stats.calls++;
  this.liftEvent('call','Section '+k+' calls '+g.callsign+' onto the fire from '+what+'.');
 }
};

S.liftPlanTools={eyesOf,stageFor,openStage,landingFor,routeFor,menOn};
})();
