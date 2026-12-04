/* GENERATED from src/ground-sense.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Honours 2.8 — reading the ground.

   A section moving where the enemy is known to be does not walk the shortest line across a field. It
   goes the way it cannot be seen from where the enemy is — along the hedge, down the lane, behind the
   fold — and it keeps its head down along a bank that only covers a man crouching. The route-finder
   knew about slope, wire, mines and light, and about the twelve metres round a man's last contact; it
   knew nothing about what the enemy could see. A flanking assault went round by whichever side a coin
   had fixed, across the open, and was shot to pieces on the way to a form-up point on the edge of
   the map.

   THE GROUND AS A SIDE SEES IT. For each side, a coarse map of how exposed each piece of ground is to
   the places its own picture says the enemy is — never where the enemy actually is: four-metre
   pieces (six on the big maps), a sight line from each known position's eye to a crouching man there.
   A piece is worked out the first time anybody asks about it and kept until the picture moves, so
   ground nobody is planning across is never looked at.

   WHAT USES IT.
   - The section's route: planned on the ground map itself — each piece costing its length and more
     for every known position that can see it — and walked between its turning points by the ordinary
     route-finder. (The first version costed the one-metre route-finder step by step instead; every
     route became the search's worst case, battles ran at half speed and sections waited for routes
     that never came.)
   - The flank: an attack's form-up point is chosen from ground on either flank that the objective
     cannot see, reached by the least exposed route (`bestFlank`, replacing ai-company.js's).
   - Posture on the move, along a bank or a hedge that covers a man crouching but not standing
     (ai-soldier.js).
   - Engineers: where a position will be seen from (engineering.js).

   Deterministic: sight lines only, no dice, and nothing at all for a side that knows of nobody. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

const GROUND={
 cell:6,               // metres a side of one piece of ground (eight on maps wider than bigAt)
 bigAt:220,
 refresh:4,            // seconds: the soonest a moved picture is looked at again
 stale:30,             // seconds: the longest the same picture is trusted without looking again
 reach:340,            // metres: a known position further than this does not see the ground
 eye:1.5,              // a man looking out of a position
 target:.95,           // ...at a man crouching
 weight:1.3,           // a piece of ground costs this much more for each position that can see it
 cap:2.5,              // ...counted up to this many positions
 budget:2400,          // new sight lines worked out in one step; past it a piece is estimated for now
 eyes:6,               // positions counted at once
 age:75,               // seconds a report stays a position somebody is watching from
 merge:10,             // metres within which two reports are the same position
 minRoute:24,          // metres: a shorter move is just walked
 leg:3,                // pieces of ground between turning points on a planned route
 fup:[[.55,34],[.85,34],[.55,48],[.85,48],[1.15,40]],  // form-up point candidates: bearing off the axis, distance
 off:false             // for measuring: the ground read as if nobody knew of anybody
};
S.groundModel=GROUND;

/* Where a side believes the enemy is looking from: its picture's recent reports, one to a position,
   and anything the operation has told it (a briefed objective). */
P.knownEyes=function(team     ){
 const out       =[];
 const pic=this.picture?this.picture(team):[];
 const recent=[];
 for(const r of pic)if(this.time-r.time<GROUND.age)recent.push(r);
 recent.sort((a,b)=>b.time-a.time);
 for(const r of recent){if(out.some(e=>dist(e,r)<GROUND.merge))continue;out.push({x:r.x,y:r.y});if(out.length>=GROUND.eyes)break;}
 if(this.briefedEnemy)for(const b of this.briefedEnemy(team)||[])
  if(out.length<GROUND.eyes&&!out.some(e=>dist(e,b)<GROUND.merge))out.push({x:b.x,y:b.y});
 return out;
};

P.groundField=function(team     ){
 this._groundFields??=[null,null];
 let f=this._groundFields[team];
 /* The picture is looked at no more than every few seconds, and the ground worked out again only
    when the picture has moved or the walls have. */
 if(f&&this.time-f.checked<GROUND.refresh&&this.time>=f.checked&&f.version===this.gridVersion)return f;
 const eyes=GROUND.off?[]:this.knownEyes(team);
 const key=eyes.map((e     )=>Math.round(e.x/GROUND.merge)+':'+Math.round(e.y/GROUND.merge)).join(';');
 if(f&&f.key===key&&this.time-f.at<GROUND.stale&&this.time>=f.at&&f.version===this.gridVersion){f.checked=this.time;return f;}
 const C=this.map.w>GROUND.bigAt?8:GROUND.cell,nx=Math.ceil(this.map.w/C),ny=Math.ceil(this.map.h/C);
 f={team,key,at:this.time,checked:this.time,version:this.gridVersion,nx,ny,C,eyes,
  cells:eyes.length?new Float32Array(nx*ny).fill(-1):null,views:[],
  open:eyes.length?new Int8Array(nx*ny).fill(-1):null};
 this._groundFields[team]=f;
 return f;
};
/* How many known positions see the ground at (x,y), weighted down with distance, and what the side
   has learned about it by being shot at there. 0 is ground nobody is known to watch. */
P.groundExposure=function(team     ,x     ,y     ,field     ){
 /* Ways 7.8 (ways.js): the fields a side keeps, read at the point; the lazy map below is the off path. */
 if(this.waysOn&&this.waysOn())return this.waysExposure(team,x,y);
 const f=field||this.groundField(team);
 const learned=this.dangerAt?this.dangerAt(team,x,y):0;
 if(!f.cells)return learned;
 const i=clamp(Math.floor(x/f.C),0,f.nx-1),j=clamp(Math.floor(y/f.C),0,f.ny-1);
 return cellExposure(this,f,i,j)+learned;
};
/* What one known position can see is kept for as long as that position is on the picture: when the
   picture moves, only the positions that are new cost anything. */
function eyeView(sim     ,f     ,e     ){
 const store=sim._eyeViews??=new Map();
 const key=f.C+':'+Math.round(e.x)+':'+Math.round(e.y)+':'+f.version;
 let v=store.get(key);
 if(!v){
  v={x:e.x,y:e.y,z:(sim.heightAt?.(e.x,e.y)||0)+GROUND.eye,grid:new Int8Array(f.nx*f.ny).fill(-1)};
  store.set(key,v);
  if(store.size>32)store.delete(store.keys().next().value);
 }
 return v;
}
function cellExposure(sim     ,f     ,i     ,j     ){
 const k=j*f.nx+i,was=f.cells[k];
 if(was>=0)return was;
 /* A spread of sight lines per step, so that a picture that has just changed is never worked out
    all at once in one frame: past the budget a piece of ground is taken to be seen by half the
    positions in reach of it, and worked out properly when it is next asked about. */
 const spent=sim._groundSpent&&sim._groundSpent.t===sim.time?sim._groundSpent:(sim._groundSpent={t:sim.time,n:0});
 if(spent.n>=GROUND.budget){let near=0;const cx=(i+.5)*f.C,cy=(j+.5)*f.C;for(const e of f.eyes)if(Math.hypot(cx-e.x,cy-e.y)<GROUND.reach)near++;return near*.5;}
 const cx=(i+.5)*f.C,cy=(j+.5)*f.C;
 const to={x:cx,y:cy,z:(sim.heightAt?.(cx,cy)||0)+GROUND.target};
 let n=0;
 for(let m=0;m<f.eyes.length;m++){
  const e=f.eyes[m],d=Math.hypot(cx-e.x,cy-e.y);
  if(d>GROUND.reach)continue;
  if(d<3){n+=1;continue;}
  const v=f.views[m]||(f.views[m]=eyeView(sim,f,e));
  let seen=v.grid[k];
  if(seen<0){seen=(sim.losBlocked?sim.losBlocked(v,to,null,null):sim.ray(v,to))?0:1;v.grid[k]=seen;spent.n++;}
  if(seen)n+=d<120?1:1-(d-120)/(GROUND.reach-120)*.6;
 }
 f.cells[k]=n;
 return n;
}
/* Whether a man can get through the piece of ground at all (its middle is not inside a wall). */
function cellOpen(sim     ,f     ,i     ,j     ){
 const k=j*f.nx+i;
 if(f.open[k]>=0)return f.open[k]===1;
 const ok=!sim.blocked(Math.round((i+.5)*f.C),Math.round((j+.5)*f.C),.45);
 f.open[k]=ok?1:0;
 return ok;
}
/* ---- what a side has learned about the ground --------------------------------------------------

   Ground where our men have been hit, or pinned, is ground somebody is watching — whether or not
   anybody saw who. A section does not need to have found the sniper to know that the gap in the
   hedge is where Jones was shot: it learns it, and the next man goes round. Kept per side on the
   same pieces of ground, fading over a couple of minutes (somebody watching a gap does not watch it
   for ever), and counted in with what the side can see (routes, form-up points, engineers). It is
   the simplest kind of learning there is — being shot at — and it works on any ground, in any mode,
   against anything, because it asks nothing about where the enemy is. */
const DANGER={hit:1.4,pinned:.22,halfLife:100,spread:.45,every:1};
S.dangerModel=DANGER;
P.dangerGrid=function(team     ){
 this._danger??=[null,null];
 const C=this.map.w>GROUND.bigAt?8:GROUND.cell,nx=Math.ceil(this.map.w/C),ny=Math.ceil(this.map.h/C);
 let d=this._danger[team];
 if(!d||d.C!==C||d.nx!==nx||d.ny!==ny)d=this._danger[team]={C,nx,ny,v:new Float32Array(nx*ny),any:false};
 return d;
};
P.noteDanger=function(team     ,x     ,y     ,w     ){
 if(this.waysOn&&this.waysOn()){this.waysDeposit(team,x,y,w);return;}
 const d=this.dangerGrid(team),i=clamp(Math.floor(x/d.C),0,d.nx-1),j=clamp(Math.floor(y/d.C),0,d.ny-1);
 for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
  const a=i+di,b=j+dj;if(a<0||b<0||a>=d.nx||b>=d.ny)continue;
  d.v[b*d.nx+a]+=w*(di||dj?DANGER.spread:1);
 }
 d.any=true;
};
P.dangerAt=function(team     ,x     ,y     ){
 if(this.waysOn&&this.waysOn())return this.waysAt(team,x,y).danger;
 const d=this._danger&&this._danger[team];
 if(!d||!d.any)return 0;
 return d.v[clamp(Math.floor(y/d.C),0,d.ny-1)*d.nx+clamp(Math.floor(x/d.C),0,d.nx-1)];
};
/* Once a second: who of ours has just been hit, or is pinned, and where — and the old lessons fade. */
const baseStep=P.step;
P.step=function(dt     ){
 baseStep.call(this,dt);
 /* Ways 7.8: the lessons are the fields' (ways.js ways.learn), at their resolution, with the cracks counted too. */
 if(this.waysOn&&this.waysOn())return;
 if(this.time<(this._dangerAt||0))return;
 this._dangerAt=this.time+DANGER.every;
 const fade=Math.pow(.5,DANGER.every/DANGER.halfLife);
 for(const d of this._danger||[]){if(!d||!d.any)continue;let any=false;for(let i=0;i<d.v.length;i++){d.v[i]*=fade;if(d.v[i]<.02)d.v[i]=0;else any=true;}d.any=any;}
 for(const u of this.units){
  if(u.zombie||u.vehicle||u.editorRemoved||u.team==null)continue;
  const hurt=(u.wounds?u.wounds.length:0)+(u.dead?1:0)+(u.exOut?1:0);
  const was=u._dangerHurt;
  if(was!==undefined&&hurt>was)this.noteDanger(u.team,u.x,u.y,DANGER.hit);
  u._dangerHurt=hurt;
  if(u.alive&&u.suppression>.7)this.noteDanger(u.team,u.x,u.y,DANGER.pinned);
 }
};
/* Whether the way from one piece of ground to its neighbour is shut by a wall on the line between
   their middles (tested at the half-way point and a quarter either side of it). */
function edgeShut(sim     ,f     ,k     ,di     ,dj     ){
 f.edges??=new Int8Array(f.nx*f.ny*8).fill(-1);
 const d=DIRS.findIndex(o=>o[0]===di&&o[1]===dj),e=k*8+d;
 if(f.edges[e]>=0)return f.edges[e]===1;
 const i=k%f.nx,j=(k/f.nx)|0,ax=(i+.5)*f.C,ay=(j+.5)*f.C,bx=ax+di*f.C,by=ay+dj*f.C;
 let shut=false;
 for(const t of [.25,.5,.75])if(sim.blocked(Math.round(ax+(bx-ax)*t),Math.round(ay+(by-ay)*t),.3)){shut=true;break;}
 f.edges[e]=shut?1:0;
 return shut;
}
/* Whether a side knows of anybody, or has learned anything: when it has neither, nothing below
   costs anything. */
P.groundActive=function(team     ){
 if(this.waysOn&&this.waysOn()){const W=this.ways(),t=team===1?1:0,co=W.holders.get("co:"+t);
  /* as 7.7.1 read it: the company has a position in view, or the side has learnt the ground; without the holder
     the section's route and the flank fell back to the plain search until the side was first hurt */
  return !!(co&&co.any)||W.side[t].any;}
 const f=this.groundField(team);return !!f.cells||!!(this._danger&&this._danger[team]&&this._danger[team].any);};

/* ---- routes ---------------------------------------------------------------------------------------- */

const DIRS=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
/* The least-seen way across the ground map from one place to another: A* over the pieces of ground.
   Returns the pieces, what they are seen from in total (exposure × metres), and the length. */
P.groundPath=function(team     ,from     ,to     ){
 /* Ways 7.8: the same planner over the fields, at their own scale, at the asker's weighting (minds.js sets the leader's). */
 if(this.waysOn&&this.waysOn())return this.waysPlan(team,from,to,this._groundWeight??GROUND.weight);
 const f=this.groundField(team);
 const danger=this._danger&&this._danger[team]&&this._danger[team].any?this._danger[team]:null;
 if(!f.cells&&!danger)return null;
 if(!f.open)f.open=new Int8Array(f.nx*f.ny).fill(-1);
 const C=f.C,nx=f.nx,ny=f.ny,N=nx*ny;
 const ci=(p     )=>clamp(Math.floor(p.x/C),0,nx-1),cj=(p     )=>clamp(Math.floor(p.y/C),0,ny-1);
 const s=cj(from)*nx+ci(from),goal=cj(to)*nx+ci(to),gi=goal%nx,gj=(goal/nx)|0;
 const g=new Float64Array(N).fill(Infinity),par=new Int32Array(N).fill(-1),done=new Uint8Array(N);
 const heap       =[];
 const push     =(k     ,fv     )=>{heap.push([fv,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
 const pop     =()=>{const top       =heap[0],last       =heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return top;};
 g[s]=0;push(s,0);
 let loops=0;
 while(heap.length&&loops++<N*2){
  const [,k]=pop();
  if(done[k])continue;done[k]=1;
  if(k===goal)break;
  const i=k%nx,j=(k/nx)|0;
  for(const [di,dj,dd] of DIRS){
   const a=i+di,b=j+dj;
   if(a<0||b<0||a>=nx||b>=ny)continue;
   const q=b*nx+a;
   if(done[q])continue;
   const open=q===goal||cellOpen(this,f,a,b);
   /* A wall along the edge between two pieces of ground — a bank, a hedge — is a wall: going from
      one to the other is going round it, which the planner must know or it plans through the side of
      a sunken lane. */
   if(edgeShut(this,f,k,di,dj))continue;
   /* A piece whose middle is inside a building is not refused — a wall may run through the middle of
      four metres of good ground — but it is dear, and the walk between turning points finds the way. */
   const e=Math.min((f.cells?cellExposure(this,f,a,b):0)+(danger?danger.v[q]:0),GROUND.cap);
   /* How much a known watcher counts is the planner's (minds.js: the section leader's fieldcraft). */
   const cost=g[k]+C*dd*(1+(this._groundWeight??GROUND.weight)*e)+(open?0:C*4);
   /* A little greedy (the estimate is inflated by a fifth): near enough the least-seen way, for a
      fraction of the ground looked at. */
   if(cost<g[q]){g[q]=cost;par[q]=k;push(q,cost+1.2*C*Math.hypot(a-gi,b-gj));}
  }
 }
 if(par[goal]<0&&goal!==s)return null;
 const cells=[];for(let k=goal;k>=0&&cells.length<=N;k=par[k]){cells.push(k);if(k===s)break;}
 cells.reverse();
 let seen=0;for(const k of cells)seen+=((f.cells&&f.cells[k]>0?f.cells[k]:0)+(danger?danger.v[k]:0))*C;
 return{cells,exposure:seen,length:cells.length*C,f};
};

/* The section's route: across ground the enemy is known to be watching, the planned way between
   its turning points; everywhere else, as before. */
const baseRoute=P.sectionRoute;
P.sectionRoute=function(sec     ,from     ,to     ){
 const fresh=sec.route&&sec.routeTo&&dist(sec.routeTo,to)<=4&&this.time-sec.routeAt<=18;
 if(fresh||!baseRoute)return baseRoute?baseRoute.call(this,sec,from,to):[];
 /* A route that is not planned through cover is not one: the drills that walk a covered route in file
    and bound along it must not go on doing so on the next, ordinary one. */
 if(dist(from,to)<GROUND.minRoute||sec.task&&sec.task.forced||!this.groundActive(sec.team)){sec.routeCovered=false;return baseRoute.call(this,sec,from,to);}
 /* (The way 7.287) planned for the section's man, as the plain route is (ai-section.ts: S.sectionWalker), so the plan
    prices the ground he would walk (way.ts) as well as what is seen of it */
 const WM=S.mountainWayModel,as=WM&&WM.on===true&&S.sectionWalker?S.sectionWalker(this,sec.key):undefined;
 const plan=this.groundPath(sec.team,as!==undefined?{x:from.x,y:from.y,team:sec.team,as}:from,to);
 if(!plan||plan.cells.length<3){sec.routeCovered=false;return baseRoute.call(this,sec,from,to);}
 const f=plan.f,turns=[];
 /* Ways 7.8: on the fields' finer cells a turning point every so many metres, not every so many cells. */
 if(this.waysOn&&this.waysOn()){
  for(const p of this.waysTurns(plan,S.waysModel.leg))turns.push(this.standable(p));
  if(turns.length&&dist(turns[turns.length-1],to)<S.waysModel.leg*.5)turns.pop();
 }else for(let n=GROUND.leg;n<plan.cells.length-1;n+=GROUND.leg){
  const k=plan.cells[n];
  turns.push(this.standable({x:(k%f.nx+.5)*f.C,y:(((k/f.nx)|0)+.5)*f.C}));
 }
 turns.push(to);
 const threat=sec.threat;
 const route=[];let at={x:from.x,y:from.y},fails=0;
 for(const w of turns){
  const leg=this.pathTo(as!==undefined?{x:at.x,y:at.y,team:sec.team,memory:threat?{x:threat.x,y:threat.y,time:this.time}:null,as}:{x:at.x,y:at.y,team:sec.team,memory:threat?{x:threat.x,y:threat.y,time:this.time}:null},w);
  /* (The way 7.287) two legs running that cannot be walked: the way between these turning points is not his, and each
     leg after them would be asked from the same place again, longer each time (on the pass 24 searches in one step, a
     second and a half); the plain route follows its own plan */
  if(!leg.length){if(dist(at,w)>3){if(as!==undefined&&++fails>=2){sec.routeCovered=false;return baseRoute.call(this,sec,from,to);}continue;}route.push(this.standable(w));at=w;continue;}
  fails=0;
  route.push(...leg);at=leg[leg.length-1];
 }
 if(!route.length){sec.routeCovered=false;return baseRoute.call(this,sec,from,to);}
 sec.route=[{x:Math.round(from.x),y:Math.round(from.y)},...route];sec.routeTo={...to};sec.routeAt=this.time;sec.routeCovered=true;
 return sec.route;
};

/* ---- the flank ------------------------------------------------------------------------------------

   A form-up point: somewhere on one flank or the other, close enough to assault from and out of
   the objective's sight, reached by the route the enemy sees least of — which is the route the
   section will walk, so a lane or a hedge line that leads there is what makes one flank better. */
P.bestFlank=function(obj     ,from     ,side     ,team     ){
 if(team==null)return this.flankPoint(obj,from,side);
 /* An objective inside a building a section is already beside is not flanked from open ground: the
    assault closes on the building by rushes and the section clears it from a door (cqc.js). Walking
    round the outside of a shoot house to a "flank" was walking past every window in it. */
 const house=this.buildingWith?this.buildingWith(obj,.5):null;
 if(house&&Math.max(Math.abs(from.x-house.x)-house.w/2,Math.abs(from.y-house.y)-house.d/2)<30)return{x:from.x,y:from.y,direct:true};
 const theta=CinderDMath.atan2(from.y-obj.y,from.x-obj.x);
 const span=dist(from,obj);
 const eye={x:obj.x,y:obj.y,z:(this.heightAt?.(obj.x,obj.y)||0)+GROUND.eye};
 const hz=this.heightAt?(a     ,b     )=>this.heightAt(a,b):()=>0;
 const cands       =[];
 for(const s of [side,-side])for(const [off,r0] of GROUND.fup){
  const r=Math.min(r0,Math.max(16,span*.7));
  const p=this.standable({x:obj.x+CinderDMath.cos(theta+s*off)*r,y:obj.y+CinderDMath.sin(theta+s*off)*r});
  if(p.x<3||p.y<3||p.x>this.map.w-3||p.y>this.map.h-3)continue;
  if(cands.some(c=>dist(c,p)<6))continue;
  const hidden=!!this.ray(eye,{x:p.x,y:p.y,z:hz(p.x,p.y)+GROUND.target});
  cands.push({...p,side:s,hidden,pre:(hidden?0:6)+(s===side?0:.4)+Math.abs(dist(p,obj)-40)*.02});
 }
 if(!cands.length)return this.flankPoint(obj,from,side);
 if(!this.groundActive(team)){cands.sort((a,b)=>a.pre-b.pre);const c=cands[0];return{x:c.x,y:c.y,fup:true,hidden:c.hidden};}
 let best=null;
 cands.sort((a,b)=>a.pre-b.pre);
 /* How many he weighs is the commander's (minds.js: his fieldcraft); four is the middle of the band. */
 for(const c of cands.slice(0,this._flankOptions||4)){
  const plan=this.groundPath(team,from,c);
  if(!plan)continue;
  const cost=plan.exposure*.06+plan.length*.02+c.pre;
  if(!best||cost<best.cost)best={...c,cost};
 }
 return best?{x:best.x,y:best.y,fup:true,hidden:best.hidden}:this.flankPoint(obj,from,side);
};

/* ---- a position, as the places it is watched from --------------------------------------------------

   A position is not a point. A copse is held from its edge, a house from its doors and windows, a
   trench from its parapet — and a point in the middle of a building with no windows sees nothing at
   all, so a brief that said "the enemy is in the chapel" told the ground map that nothing could see
   anything, and the section walked round the end of its start wall into two rifles. Where a position
   is looked out of: just outside each door of a building it is in (no more than four), otherwise the
   place itself and a ring round it. */
P.positionEyes=function(p     ){
 const b=this.buildingWith?this.buildingWith(p,.5):null;
 if(b&&this.planOf){
  const out       =[];
  for(const d of this.planOf(b).doors||[]){
   if(!(d.exterior||d.rooms&&d.rooms.includes(-1)))continue;
   const o=d.axis==='v'?{x:Math.sign(d.x-b.x)||1,y:0}:{x:0,y:Math.sign(d.y-b.y)||1};
   const q=this.standable({x:d.x+o.x*1.8,y:d.y+o.y*1.8});
   if(!out.some(e=>dist(e,q)<4))out.push({x:q.x,y:q.y});
   if(out.length>=4)break;
  }
  if(out.length)return out;
 }
 const out=[{x:p.x,y:p.y}];
 for(let k=0;k<4&&out.length<4;k++){
  const a=k*Math.PI/2+.4,q={x:p.x+CinderDMath.cos(a)*7,y:p.y+CinderDMath.sin(a)*7};
  if(q.x<2||q.y<2||q.x>this.map.w-2||q.y>this.map.h-2||this.blocked(Math.round(q.x),Math.round(q.y),.3))continue;
  out.push(q);
 }
 return out;
};

/* ---- on the move ----------------------------------------------------------------------------------- */

/* Along a bank, a hedge or a wall that covers a man crouching but not a man standing, a man moving
   near a known enemy keeps his head down. */
P.crouchCover=function(u     ,threat     ){
 if(!threat)return false;
 return this.protectedAt(u,threat,'crouch')&&!this.protectedAt(u,threat,'stand');
};

if(typeof module!=='undefined'&&module.exports)module.exports={GROUND};
})();
