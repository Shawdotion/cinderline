/* GENERATED from src/police-cars.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (First Night), area C — the patrol car (LIVING-PLAN §8.3 C; precinct.md §2.7; research: design-work/precinct
   /police §2). The lorry's pattern (places.js): a vehicle class, unarmed, soft-skinned, held off the battle's vehicle
   AI (it is driven here, by its officers, on a road route), with:

     COVER       doors are concealment, not cover: most pistol rounds go through both door skins, and 5.56 through any
                 door (POLICE Magazine "Lead vs. Steel"; Athlon). The engine block and the wheels are cover. The hull is
                 0.002 m of steel a side and 0.06 m RHA-equivalent at the front (the block; EST).
     THE TRUNK   the long gun (the patrol rifle with two magazines of 28, or the pump gun; EST about two cars in three
                 carry the rifle), a box of ammunition (EST 50 x 9 mm, 60 x 5.56), a trauma kit and an AED (UW-Whitewater
                 GO 41.3.2; JHU; Idaho State Police). Getting the gun is a walk to the car and 6-12 s at the trunk (EST).
     THE LIGHTBAR a light men see by (power.js P.addLight), lit where the car stops: the scene it lights is a scene
                 an officer can read.
     THE SIREN   a sound the infected hear: 128 dB at 1 m, which with the town's housing carries 230 m by day and about
                 690 m at night (LIVING-PLAN Appendix A.2, B 0.07). Officers run with lights and siren and kill the
                 siren on the approach (common practice, EST 150 m out); one who believes noise brings them goes dark
                 sooner (EST 350 m), and runs in with lights only.

   Cars are made by dispatch.js when a unit reaches the window, and driven here from the edge to where they park: short
   of the scene (EST 15-30 m) on the way they came. Arriving, the officers get out (dispatch.js makes them).

   The switch is S.policeModel.on (police.js). The class is data; no car exists unless dispatch makes one. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const POLICE=S.policeModel;

const CARS={
 speed:{run:13,near:6,crawl:2.5},     // m/s: code 3 across town (EST), the last sixty metres, round a body in the road
 near:60,
 held:4,                              // s held up in the road before the officers get out and walk (EST)
 park:[15,30],                        // m short of the scene (EST)
 kill:{normal:150,dark:350},          // m from the scene at which the siren is killed (EST)
 sirenEvery:2,                        // s between the siren's sound events
 reach:{day:230,dusk:405,night:688},  // m a siren carries (Appendix A.2, B 0.07)
 rifleShare:.65,                      // cars with the patrol rifle rather than the pump gun (EST)
 box:{p9:50,r556:60},                 // the trunk's ammunition box (EST)
 trunkTime:[6,12],                    // s at the trunk for the long gun (EST)
 lightbar:{I:1200,z:1.9,colour:[.35,.5,1]},
 stats:{cars:0,parked:0,sirenSeconds:0}
};
S.policeCarModel=CARS;

/* 6.3.1 — THE CAR BY ITS ROADS, AND THE OFFICER BACK INTO IT (S.carFixModel). Found in play on FIRST NIGHT: an officer
   stood beside his car, "Contact: someone's breaking into my house" over his head, and never went; the car stood across
   a hedge at the edge of a garden; and the player could not put him back into it. Three things, each enough:
   - THE CAR'S ROUTE. A car coming in was routed over the ground's metre grid (pathTo, a vehicle's 1.2 m radius) with the
     battle's search budget (12,000 cells), which runs out for a scene more than about 150 m in; the route came back
     empty and the car was sent in a straight line at the scene's road point, through gardens, until the first hedge or
     wall stopped it, and it parked there, its hull in the hedge (seeds 1-4 of the standard town: the cars coming in
     from the side edges, every time). A car is driven by the roads: the map's roads as a graph (cut where they cross or
     one ends on another; the grown town's own street graph, town-raise.js, first), from the road it is on to the road
     point nearest the scene, and parked short of it where its hull stands clear of walls, fences and the other cars.
     Off the roads (a map with none), the grid with room for the distance; no way at all, it stays where it is.
   - THE OFFICER'S ROUTE. His walk to a scene 150-530 m off was searched with the same budget and came back empty, and
     the errand asked again, empty, at every think: he stood (police-ai.js now walks a long way as the town's people do,
     town-lod.js planRoute).
   - THE CAR HAD NO SEATS. The patrol car was a class with no seats, so nobody could get into it, the player's "get in"
     was refused and an officer once out of his car was on foot for the night. It has five (two in front, three in the
     cage; a police interceptor utility), its front doors (boarding.js), and an officer with a job a long way off goes
     back to it, gets in and drives (police-ai.js policeDriveTo): the car takes the road to the job, parks short of it
     and they get out. A car that cannot go (gone, burning, the road blocked a minute ago, too far from him) is not
     waited for: he walks, and if the job is far he asks for another unit. The player can put officers in it ("get
     in") and send it anywhere (a move order to the car); with nobody in it, it does not move.
   The switch is S.carFixModel.on (S.livingSwitches, S.living2Switches). Off, the car's drive and the officers' jobs are as they were (the
   seats are the class's either way: with the switch off nobody but the player gets in, and the car then waits). */
const CARFIX={on:true,
 seats:5,                             // two in front, three in the cage (a police interceptor utility; EST)
 budget:{perMetre:100,most:150000},   // cells a ground route may open, by its length (as town-lod.js's walk)
 rideFar:120,                         // m: a job further than this is driven to (EST: a block and a half)
 reach:90,                            // m: the furthest he goes back for his car (EST)
 foot:450,                            // m: further than this with no car, he asks for another unit (EST: six minutes on foot)
 waitPartner:20,                      // s the car waits for a partner who is on his way to it
 noDrive:60,                          // s a car stopped short (blocked, held up) is not driven again
 retry:30,                            // s before a decision not to drive is looked at again
 stats:{roadRoutes:0,groundRoutes:0,noRoute:0,rides:0,noRide:0,mounts:0,asked:0,blocked:0,orders:0}};
S.carFixModel=CARFIX;
/* A Stage 2 model (recorded in UPDATE-LIVING-2.md §3), listed in both lists as the others are. */
for(const L of [S.livingSwitches||(S.livingSwitches=[]),S.living2Switches||(S.living2Switches=[])])if(!L.includes('carFixModel'))L.push('carFixModel');

/* 6.3.3 — ON HIS WAY TO A PRIORITY CALL (S.enRouteModel). Found in the 6.3.2 merge (UPDATE-632.md §5): an officer sent
   across the district to a priority call met the town's armed residents on the way and dealt with each in turn —
   commands, up to him, a word — and never went; then the people he had gathered stood in front of his car and held
   it until he got out and walked. Two things:
   - AN ARMED RESIDENT ON THE WAY (civ-arms.js). An officer going to a priority call (code 3: priority 0 or 1 on the
     board, not yet there, or going back to his car or riding in it to get there) notes a man with a gun who is no
     threat to anybody and goes on, as officers responding are trained to: the call he was sent to is somebody being
     attacked now (EST; departments' code 3 policy). He stops for him only when the man is a threat (points it, fires
     at a person: civ-arms.js's own reading) or is in his way: on top of him (`close`), or within `lane` of the next
     `ahead` metres of his route.
   - PEOPLE IN FRONT OF THE CAR. A person on his feet in front of a car pulling away steps out of its way to the nearer
     side, at a walk (`step`), as people do when a police car moves off; the car waits for him and does not count it
     as held up. Somebody who cannot step aside (a wall each side), the infected, the down and the dead hold it as
     before, and after 4 s the officers get out and walk.
   Off, as 6.3.2. */
const ENROUTE={on:true,
 priority:1,                          // board priority at or under which he is on a code 3 call
 arrived:40,                          // m from the scene: there
 close:5,lane:4,ahead:30,             // m: on top of him; either side of his route; how far along it
 step:1.4,                            // m/s a person steps out of a car's way (a walk)
 stats:{noted:0,stopped:0,stepped:0}};
S.enRouteModel=ENROUTE;
for(const L of [S.livingSwitches||(S.livingSwitches=[]),S.living2Switches||(S.living2Switches=[])])if(!L.includes('enRouteModel'))L.push('enRouteModel');

if(S.vehicleClasses&&!S.vehicleClasses.patrolcar){
 S.vehicleClasses.patrolcar={
  key:'patrolcar',name:'Patrol car',role:'Police interceptor utility',
  w:5.05,d:2,h:1.78,mass:2.2,navRadius:1.2,speed:6,wheeled:true,offRoad:.6,
  /* (No clipping 7.155) its passengers' seats the cage's three: its two in front are its stations (Driver, Passenger). At
     five, its fourth and fifth passengers had sat in its first and second, a man in a man */
  guns:[],mounts:[],stations:['Driver','Passenger'],seats:CARFIX.seats-2,lorry:true,noTurret:true,police:true,
  /* (Mount up 7.150) its two in front where their seats are, behind the front doors' hinges (they had sat 1.38 m forward,
     their heads through the bonnet) */
  crewAt:{Driver:[.3,-.42],Passenger:[.3,.42]},   // (Real sides 7.239) a police interceptor utility's driver on its left (boarding.js driveSide)
  /* (To scale 7.153) its cabin measured (vehicles.ts MULE_CAB has the fields): an interceptor utility's seats, high over its
     floor as such a car's are, under its roof at 1.62 m, a seated man of 1.78 m in his helmet 11 cm under it. Its men had
     sat on a saloon's floor, 0.26 m up, sunk 0.3 m under their roof. */
  cab:{floor:.4,hip:.64,roof:1.62,skin:.06,belt:.98,sill:.45,top:1.6,leaf:[.4,1.66],x:[-1.5,1.0],recline:.33,reclineFront:.2,stow:'lap'},
  armor:{front:.06,side:.002,rear:.002,top:.001,turret:.001,running:.002,exposed:.001},
  traverse:0,muzzleZ:1.4,turretZ:1.6,turretW:.1,turretD:.1,turretH:.1,barrel:0,barrelWidth:0,
  hullColor:'#e8e8e6',turretColor:'#16191f',trackColor:'#151515',label:'▭ POLICE'
 };
}
/* Its doors (boarding.js): the two front doors, one man through each (EST: seconds to open, sit and shut). */
if(S.boardingModel&&S.boardingModel.kinds&&!S.boardingModel.kinds.patrolcar)
 S.boardingModel.kinds.patrolcar={label:'the front doors',doors:[{x:.15,y:1},{x:.15,y:-1}],in:[1.6,2.6],out:[1,1.6]};

/* A car for a police unit, at a point: held from the battle's vehicle AI, its trunk filled by its own dice. */
P.makePatrolCar=function(row     ,at     ,angle     ){
 if(!POLICE.on)return null;
 const v=this.makeVehicle(0,'patrolcar',{x:at.x,y:at.y,angle:angle||0},'car '+row.callsign);
 v.placeHeld=true;v.squad=row.callsign;v.intent='Responding';
 /* Its seats are empty: the officers are the row's until they get out, and nobody else came in it (occupants.js would
    otherwise fill them with passengers). */
 v.occupants=[];v.seatsEmptied=true;v._occupantOwner=v.id;v.crew=(v.crew||[]).filter((c     )=>!c.passenger);
 const r=S.livingDice?S.livingDice(this.operationSeed||this.seed||1,(row.id|0)+7001,1):.5;
 v.police={unit:row.id,callsign:row.callsign,siren:false,lights:true,parked:false,route:[],scene:null,
  trunk:{gun:r<CARS.rifleShare?'ar15p':'r870',box:{...CARS.box},kit:true,aed:true},light:null,sirenAt:0,arrivedAt:null};
 CARS.stats.cars++;this.policeCarsAny=true;
 return v;
};
P.policeCars=function(){return(this.vehicles||[]).filter((v     )=>v.police&&v.hp>0&&!v.editorRemoved);};
P.carOf=function(u     ){if(!u||!u.police||u.police.car==null)return null;return(this.vehicles||[]).find((v     )=>v.id===u.police.car)||null;};
/* The trunk's side of the car: where a man stands to open it. */
P.trunkPoint=function(v     ){const a=v.angle||0;return{x:v.x-CinderDMath.cos(a)*(v.w/2+.7),y:v.y-CinderDMath.sin(a)*(v.w/2+.7)};};
/* The engine block's side, away from a threat: where a man takes cover behind the car. */
P.carCoverPoint=function(v     ,from     ){
 const a=v.angle||0,fx=CinderDMath.cos(a),fy=CinderDMath.sin(a);
 const nose={x:v.x+fx*(v.w/2-.9),y:v.y+fy*(v.w/2-.9)};
 const tx=from?from.x-nose.x:fx,ty=from?from.y-nose.y:fy,tl=Math.hypot(tx,ty)||1;
 const p={x:nose.x-tx/tl*1.6,y:nose.y-ty/tl*1.6};
 return this.standable?this.standable(p,.3):p;
};

/* The nearest point of a road to a point (the map's roads, as the district laid them), or null. */
P.roadPointNear=function(p     ){
 let best=null,bd=Infinity;
 for(const r of this.roads||[]){
  const pts=r.points||[];
  for(let i=0;i+1<pts.length;i++){
   const ax=pts[i][0],ay=pts[i][1],bx=pts[i+1][0],by=pts[i+1][1],dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1;
   const t=clamp(((p.x-ax)*dx+(p.y-ay)*dy)/l,0,1),x=ax+dx*t,y=ay+dy*t,d=Math.hypot(x-p.x,y-p.y);
   if(d<bd){bd=d;best={x:clamp(x,3,this.map.w-3),y:clamp(y,3,this.map.h-3),d};}
  }
 }
 return best;
};
/* Where a road leaves the map nearest a point of its edge: a car comes in on a road. */
P.roadEntryNear=function(p     ){
 let best=null,bd=Infinity;
 for(const r of this.roads||[]){
  for(const q of [r.points[0],r.points[r.points.length-1]]){
   if(!q)continue;const x=q[0],y=q[1];
   if(x>2&&y>2&&x<this.map.w-2&&y<this.map.h-2)continue;
   const d=Math.hypot(x-p.x,y-p.y);if(d<bd){bd=d;best={x:clamp(x,3,this.map.w-3),y:clamp(y,3,this.map.h-3)};}
  }
 }
 return best;
};
/* Send a car along a road route to park short of a scene (`scene` {x, y}): to the nearest road to it, by the roads. */
P.patrolCarDrive=function(v     ,scene     ,opts     ){
 opts=opts||{};
 const C=v.police;C.scene={x:scene.x,y:scene.y};
 const nav={x:v.x,y:v.y,navRadius:1.2};
 const goal=this.roadPointNear(scene)||(this.standable?this.standable(scene,1.4):scene);
 let route=this.pathTo?this.pathTo(nav,goal,true):[];
 if(!route||!route.length)route=[{x:goal.x,y:goal.y}];
 /* Where to stop: back along the route from the scene, at the distance a car stops short. */
 const want=opts.parkAt||(CARS.park[0]+(CARS.park[1]-CARS.park[0])*(S.livingDice?S.livingDice(this.operationSeed||1,(C.unit|0)+7002,2):.5));
 const pts=[{x:v.x,y:v.y},...route];
 let cut=pts.length-1;
 while(cut>1&&dist(pts[cut],scene)<want)cut--;
 C.route=route.slice(0,Math.max(1,cut));
 C.siren=!opts.dark;C.dark=!!opts.dark;C.parked=false;C.sirenAt=this.time;
 C.kill=opts.dark?CARS.kill.dark:CARS.kill.normal;
 return C.route.length;
};

/* ---- 6.3.1: by the roads (S.carFixModel, above) ------------------------------------------------------------------------ */
/* The map's roads as a graph: each road's points, cut where another crosses it, and the end of a road that stops at
   another's kerb joined to it. Made once a battle, again if the roads change. */
function roadGraph(sim     ){
 const R=sim.roads||[],G0=sim._carRoadGraph;
 if(G0&&G0.src===R&&G0.n===R.length)return G0;
 const segs     =[];
 for(const r of R){
  if(r.kind==='bulb')continue;
  const p=r.points||[];
  for(let i=0;i+1<p.length;i++){const ax=p[i][0],ay=p[i][1],bx=p[i+1][0],by=p[i+1][1];if(ax===bx&&ay===by)continue;segs.push({ax,ay,bx,by,half:(r.width||4)/2,cuts:[0,1],ids:null});}
 }
 const n=segs.length,links=[];
 for(let i=0;i<n;i++){
  const s=segs[i],x0=Math.min(s.ax,s.bx)-1,x1=Math.max(s.ax,s.bx)+1,y0=Math.min(s.ay,s.by)-1,y1=Math.max(s.ay,s.by)+1;
  for(let j=i+1;j<n;j++){
   const q=segs[j];
   if(Math.max(q.ax,q.bx)<x0||Math.min(q.ax,q.bx)>x1||Math.max(q.ay,q.by)<y0||Math.min(q.ay,q.by)>y1)continue;
   const rx=s.bx-s.ax,ry=s.by-s.ay,qx=q.bx-q.ax,qy=q.by-q.ay,den=rx*qy-ry*qx;
   if(den===0)continue;   // parallel: end to end at most, which the points' keys join
   const t=((q.ax-s.ax)*qy-(q.ay-s.ay)*qx)/den,u=((q.ax-s.ax)*ry-(q.ay-s.ay)*rx)/den;
   if(t>=-1e-9&&t<=1+1e-9&&u>=-1e-9&&u<=1+1e-9){s.cuts.push(clamp(t,0,1));q.cuts.push(clamp(u,0,1));}
  }
 }
 for(let i=0;i<n;i++){
  const s=segs[i];
  for(const [ex,ey] of [[s.ax,s.ay],[s.bx,s.by]]){
   let best=null;
   for(let j=0;j<n;j++){
    if(j===i)continue;
    const q=segs[j],dx=q.bx-q.ax,dy=q.by-q.ay,t=clamp(((ex-q.ax)*dx+(ey-q.ay)*dy)/(dx*dx+dy*dy),0,1),x=q.ax+dx*t,y=q.ay+dy*t,d=Math.hypot(x-ex,y-ey);
    if(d>.01&&d<=q.half+s.half+1&&(!best||d<best.d))best={j,t,d};
   }
   if(best){segs[best.j].cuts.push(best.t);links.push({x:ex,y:ey,j:best.j,t:best.t,d:best.d});}
  }
 }
 const ix=new Map(),X       =[],Y       =[],adj       =[];
 const node=(x     ,y     )=>{const k=Math.round(x*4)+':'+Math.round(y*4);let i=ix.get(k);if(i==null){i=X.length;ix.set(k,i);X.push(x);Y.push(y);adj.push([]);}return i;};
 const edge     =(a     ,b     ,l     )=>{if(a!==b){adj[a].push(b,l);adj[b].push(a,l);}};
 for(const s of segs){
  s.cuts=[...new Set(s.cuts)].sort((a     ,b     )=>a-b);
  s.ids=s.cuts.map((t     )=>node(s.ax+(s.bx-s.ax)*t,s.ay+(s.by-s.ay)*t));
  const L=Math.hypot(s.bx-s.ax,s.by-s.ay);
  for(let k=0;k+1<s.ids .length;k++)edge(s.ids [k],s.ids [k+1],(s.cuts[k+1]-s.cuts[k])*L);
 }
 for(const l of links){const q=segs[l.j];edge(node(l.x,l.y),node(q.ax+(q.bx-q.ax)*l.t,q.ay+(q.by-q.ay)*l.t),l.d);}
 return sim._carRoadGraph={src:R,n:R.length,segs,X,Y,adj};
}
/* Where a point meets the graph: the nearest road point, and the two cuts either side of it. */
function attach(G     ,p     ){
 let best=null;
 for(const s of G.segs){
  const dx=s.bx-s.ax,dy=s.by-s.ay,t=clamp(((p.x-s.ax)*dx+(p.y-s.ay)*dy)/(dx*dx+dy*dy),0,1),x=s.ax+dx*t,y=s.ay+dy*t,d=Math.hypot(x-p.x,y-p.y);
  if(!best||d<best.d)best={s,t,x,y,d};
 }
 if(!best)return null;
 const s=best.s,L=Math.hypot(s.bx-s.ax,s.by-s.ay);let k=0;
 while(k+2<s.cuts.length&&s.cuts[k+1]<=best.t)k++;
 return{x:best.x,y:best.y,seg:s,k,a:s.ids[k],b:s.ids[k+1],la:(best.t-s.cuts[k])*L,lb:(s.cuts[k+1]-best.t)*L};
}
/* Points every two metres along a line of points, inside the map. */
function along(pts     ,w     ,h     ){
 const out=[];
 for(let k=0;k+1<pts.length;k++){
  const p=pts[k],q=pts[k+1],m=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.y-p.y)/2));
  for(let j=k?1:0;j<=m;j++)out.push({x:clamp(p.x+(q.x-p.x)*j/m,1,w-1),y:clamp(p.y+(q.y-p.y)*j/m,1,h-1)});
 }
 return out;
}
/* A route by the roads from a to b (each taken to its nearest road point), as points two metres apart; null when the
   roads do not join them. A grown town's window has its plan's street graph (town-raise.js), which is asked first. */
P.carRoadRoute=function(a     ,b     ){
 if(this.townStreetRoute){const r=this.townStreetRoute(a,b);if(r&&r.length)return r;}
 const G=roadGraph(this);if(!G.segs.length)return null;
 const A=attach(G,a),B=attach(G,b);if(!A||!B)return null;
 const pts=[{x:A.x,y:A.y}];
 if(A.seg!==B.seg||A.k!==B.k){
  const N=G.X.length,g=new Float64Array(N).fill(Infinity),par=new Int32Array(N).fill(-1),done=new Uint8Array(N),open       =[];
  const h=(i     )=>Math.hypot(G.X[i]-B.x,G.Y[i]-B.y);
  const push=(i     ,v     ,from     )=>{if(v<g[i]){g[i]=v;par[i]=from;open.push(i);}};
  push(A.a,A.la,-1);push(A.b,A.lb,-1);
  let end=-1,endF=Infinity;
  while(open.length){
   let k=0,kf=Infinity;
   for(let j=0;j<open.length;j++){const f=g[open[j]]+h(open[j]);if(f<kf||f===kf&&open[j]<open[k]){kf=f;k=j;}}
   const i=open[k];open[k]=open[open.length-1];open.pop();
   if(done[i])continue;done[i]=1;
   if(kf>=endF)break;
   const e=i===B.a?B.la:i===B.b?B.lb:-1;
   if(e>=0&&g[i]+e<endF){endF=g[i]+e;end=i;}
   const L=G.adj[i];for(let j=0;j<L.length;j+=2)if(!done[L[j]])push(L[j],g[i]+L[j+1],i);
  }
  if(end<0)return null;
  const chain=[];for(let i=end;i>=0;i=par[i])chain.unshift(i);
  for(const i of chain)pts.push({x:G.X[i],y:G.Y[i]});
 }
 pts.push({x:B.x,y:B.y});
 return along(pts,this.map.w,this.map.h);
};
/* The way a car goes from where it is to the road point nearest a place: by the roads, else over the ground with room
   for the distance; null when there is none. */
P.patrolCarRoute=function(v     ,to     ){
 const goal=this.roadPointNear(to);
 let r=goal?this.carRoadRoute(v,goal):null;
 if(r&&r.length){CARFIX.stats.roadRoutes++;return r;}
 const g=goal||(this.standable?this.standable(to,1.4):to);
 r=this.pathTo({x:v.x,y:v.y,navRadius:1.2},g,true,{budget:Math.min(CARFIX.budget.most,Math.max(12000,Math.round(dist(v,g)*CARFIX.budget.perMetre)))});
 if(r&&r.length){CARFIX.stats.groundRoutes++;return r;}
 return null;
};
/* Whether a car can stand at a point facing a way: its hull clear of walls, fences, hedges and parked cars, and of
   the other vehicles. */
P.carFits=function(v     ,p     ,a     ){
 const c=CinderDMath.cos(a),s=CinderDMath.sin(a),k=(v.w||5)/2-.9;
 for(const f of [-k,0,k]){const x=p.x+c*f,y=p.y+s*f;if(x<2.5||y<2.5||x>this.map.w-2.5||y>this.map.h-2.5||this.blocked(x,y,.9,true))return false;}
 for(const o of this.vehicles||[]){if(o===v||!(o.hp>0)||o.editorRemoved||o.departed)continue;if(Math.hypot(o.x-p.x,o.y-p.y)<((o.w||5)+(v.w||5))/2+.4)return false;}
 return true;
};
const driveBefore=P.patrolCarDrive;
P.patrolCarDrive=function(v     ,scene     ,opts     ){
 if(CARFIX.on!==true)return driveBefore.call(this,v,scene,opts);
 opts=opts||{};
 const C=v.police;C.scene={x:scene.x,y:scene.y};
 C.parked=false;C.stopWhy=null;C.heldSince=null;
 /* The lightbar goes with the car: the light where it stood goes out. */
 if(C.light){C.light.on=false;C.light=null;}
 const route=this.patrolCarRoute(v,scene);
 if(!route){CARFIX.stats.noRoute++;C.route=[];C.siren=false;return 0;}
 const want=opts.parkAt||(CARS.park[0]+(CARS.park[1]-CARS.park[0])*(S.livingDice?S.livingDice(this.operationSeed||1,(C.unit|0)+7002,2):.5));
 const pts=[{x:v.x,y:v.y},...route];
 let cut=pts.length-1;
 while(cut>1&&dist(pts[cut],scene)<want)cut--;
 /* ...and back from there to where the car stands clear. */
 while(cut>1&&!this.carFits(v,pts[cut],CinderDMath.atan2(pts[cut].y-pts[cut-1].y,pts[cut].x-pts[cut-1].x)))cut--;
 C.route=route.slice(0,Math.max(1,cut));
 C.siren=!opts.dark;C.dark=!!opts.dark;C.sirenAt=this.time;
 C.kill=opts.dark?CARS.kill.dark:CARS.kill.normal;
 return C.route.length;
};
/* A parked car with officers in it: when the ones coming to it are in (or have had their time), it goes where the one
   driving means to go (his job, police-ai.js; or the player's order), and they get out there (parkPatrolCar). */
P.patrolCarRide=function(v     ){
 const C=v.police;
 const aboard=(v.occupants||[]).filter((o     )=>!o.dismounted&&o.unitId!=null).map((o     )=>this.unitById(o.unitId)).filter((u     )=>u&&this.embarked&&this.embarked(u));
 if(!aboard.length){C.boardedAt=null;return false;}
 if(C.boardedAt==null)C.boardedAt=this.time;
 if(v.lift)return false;   // the player's men still getting in (embark.js keeps the lift)
 const coming=this.units.filter((u     )=>u.alive&&u.mountTarget===v.id);
 if(coming.length&&!C.order&&this.time-C.boardedAt<CARFIX.waitPartner)return false;
 const lead=aboard.find((u     )=>u.police&&u.police.drive&&u.police.drive.go&&!u.manual)||null;
 const to=C.order||(lead&&lead.police.drive.to);
 if(!to){for(const u of aboard)u.intent='In the car: waiting for orders';return false;}
 for(const u of coming){u.mountTarget=null;u.embusUntil=null;u.intent='The car has gone without him: on foot';}
 const dark=!!(this.dispatch&&this.dispatch.quiet)||aboard.some((u     )=>this.lesson&&this.lesson(u,'noise')>=.6);
 const order=!!C.order;C.order=null;C.boardedAt=null;
 const n=this.patrolCarDrive(v,to,{dark});
 if(!n){
  CARFIX.stats.noRide++;C.noDriveUntil=this.time+CARFIX.noDrive;
  this.debus(v.id,'No way there by road: out on foot');
  return false;
 }
 C.ride={by:(lead||aboard[0]).id,to:{x:to.x,y:to.y},at:this.time,order};CARFIX.stats.rides++;
 /* (the chassis 7.27) the people following an officer who drives off stay where they stand and wait there: before, their
    escort kept them at the heels of the men aboard, so they followed the car as it backed off, stepped aside, stepped
    back into its way, and it stood 40 s among them (FIRST NIGHT seed 1, design-work/chassis/main/carorder.cjs) */
 if(this.chassisBody&&this.chassisBody(v)){const ids=new Set(aboard.map((u     )=>u.id));for(const c of this.units)if(c.alive&&c.civ&&c.civ.met&&ids.has(c.civ.leader)){c.civ.leader=null;c.civ.waitAt={x:c.x,y:c.y};}}
 v.intent=order?'Driving where it was sent':'Driving to the call';
 for(const u of aboard)u.intent='In the car: '+(order?'driving where he was sent':'driving to the call');
 this.policeLog?.('DRIVE',lead||aboard[0],'driving to '+(order?'where he was sent':'the call')+', '+Math.round(dist(v,to))+' m',10);
 return true;
};
/* At the end of a ride they get out; a car stopped short of where it was going is not driven again for a while. */
P.patrolCarRideEnd=function(v     ){
 const C=v.police;C.ride=null;
 if(C.stopWhy){C.noDriveUntil=this.time+CARFIX.noDrive;CARFIX.stats.blocked++;}
 this.debus(v.id,C.stopWhy==='blocked'?'The road is blocked: out on foot':C.stopWhy==='held'?'Held up in the road: out':'Out at the call');
 for(const u of this.units)if(u.police&&u.police.car===v.id&&u.alive)u.police.drive=null;
};

/* The cars: along their routes, the siren, the lightbar where they stop, and the officers out (dispatch.js). */
function sirenReach(sim     ){
 const tod=(S.settings&&S.settings.timeOfDay)||'day',dark=sim.ambientLight?sim.ambientLight():tod==='night'?.05:1;
 return dark<.2?CARS.reach.night:dark<.6?CARS.reach.dusk:CARS.reach.day;
}
P.stepPatrolCars=function(dt     ){
 if(!POLICE.on)return;
 for(const v of this.vehicles||[]){
  const C=v.police;if(!C||v.hp<=0||v.editorRemoved)continue;
  /* (6.3.1) A parked car with somebody in it goes where he means to go. */
  /* (the chassis 7.26) on its wheels the car is driven by its driver (reinforcements.js chassisDrive): this file says
     where it goes and how fast it may, and nothing here moves it */
  const body=this.chassisBody?this.chassisBody(v):null;
  if(C.parked){if(body)this.chassisPark(v,dt);if(CARFIX.on===true&&v.occupants&&v.occupants.length)this.patrolCarRide(v);continue;}
  if(!C.route)continue;
  const next=C.route[0];
  /* (a car still rolling at the end of its route is brought to a stand before it is parked) */
  if(!next){if(body&&Math.abs(v.speedSigned||0)>=.3){this.chassisDrive(v,C.route,{},dt);continue;}this.parkPatrolCar(v);continue;}
  const d=dist(v,next),toScene=C.scene?dist(v,C.scene):Infinity;
  /* Something in the road (a man, one of them, a body being dragged): slow to walking pace round it. */
  /* (the chassis 7.26: a car cannot stop in a car's length, so its driver looks as far ahead as he needs to stop, at
     4 m/s^2 after 0.6 s, EST, and slows to a crawl for anybody in the road there; the old two and a half metres still
     stop it) */
  const un=body?Math.abs(v.speedSigned||0):0,reach=body?v.w/2+2.5+un*un/8+un*.6:0,lim=body?Math.max(6,reach+1):6;
  let ahead=false,stepping=false,slowFor=false;const a=CinderDMath.atan2(next.y-v.y,next.x-v.x),ax=CinderDMath.cos(a),ay=CinderDMath.sin(a);
  for(const u of this.units){
   if(!u.alive||u.editorRemoved||u.lifted)continue;
   const rx=u.x-v.x,ry=u.y-v.y;if(Math.abs(rx)>lim||Math.abs(ry)>lim)continue;
   const along=rx*ax+ry*ay,side=-rx*ay+ry*ax;
   if(body&&along>=v.w/2+2.5&&along<reach&&Math.abs(side)<v.d/2+.6){slowFor=true;continue;}
   if(along>0&&along<v.w/2+2.5&&Math.abs(side)<v.d/2+.6){
    /* (6.3.3, S.enRouteModel) On his feet, he steps out of its way to the nearer side, or the other if that is walled. */
    if(ENROUTE.on===true&&!u.zombie&&!u.vehicle&&!u.incapacitated&&!u.mounted&&u.posture!=='prone'&&!(this.embarked&&this.embarked(u))){
     const st=ENROUTE.step*dt,s0=side>=0?1:-1;let went=false;
     for(const s of [s0,-s0]){const nx=u.x-ay*s*st,ny=u.y+ax*s*st;if(!this.blocked(nx,ny,.23,true)){u.x=nx;u.y=ny;went=true;break;}}
     /* (the chassis 7.27) one waiting where the police left him, who has stepped aside for the car, waits where he stepped
        to: before, he walked back to his place, which lay in the car's way as it backed off, and stepped aside again, and
        the car stood 40 s among the people waiting by it (FIRST NIGHT seed 1, design-work/chassis/main/carorder.cjs) */
     if(went&&body&&u.civ&&u.civ.waitAt&&!u.civ.waitAt.staging)u.civ.waitAt={x:u.x,y:u.y};
     if(went){const W=C.stepped||(C.stepped=new Set());if(!W.has(u.id)){W.add(u.id);ENROUTE.stats.stepped++;}stepping=true;u.intent='Steps out of the way of the car';continue;}
    }
    ahead=true;break;
   }
  }
  /* Stage 2: with the store open the infected are its rows, not units (z-store.js): the same look along the road, at
     them (the store's squares near the car). With no store they are units, and the loop above has met them. */
  if(!ahead&&this.Z&&this.forInfectedNear)this.forInfectedNear(v.x,v.y,body?Math.max(8.5,lim+2.5):8.5,(z     )=>{
   if(ahead||!z.alive)return;
   const rx=z.x-v.x,ry=z.y-v.y;if(Math.abs(rx)>lim||Math.abs(ry)>lim)return;
   const along=rx*ax+ry*ay,side=Math.abs(-rx*ay+ry*ax);
   if(body&&along>=v.w/2+2.5&&along<reach&&side<v.d/2+.6){slowFor=true;return;}
   if(along>0&&along<v.w/2+2.5&&side<v.d/2+.6)ahead=true;
  });
  let speed=ahead||stepping?0:toScene<CARS.near?CARS.speed.near:CARS.speed.run;
  if(slowFor&&speed>CARS.speed.crawl)speed=CARS.speed.crawl;
  /* Held up (somebody standing in the road, a hull in the way): after a few seconds of it he stops the car there
     and the officers get out and walk. */
  /* (Somebody stepping out of its way is not holding it up so soon: it waits for him, up to three times as long.) */
  if(speed===0){C.heldSince??=this.time;if(this.time-C.heldSince>(ahead?CARS.held:CARS.held*3)){C.route=[];C.stopWhy='held';this.parkPatrolCar(v);continue;}}else C.heldSince=null;
  if(body){
   /* its driver along the route: stopped for somebody in the road (hard, he is close), held by a hull ahead, or
      pushing against something it cannot pass (a car that cannot go on stops where it is, and its officers walk) */
   const r=this.chassisDrive(v,C.route,{top:speed,stop:speed===0,urgent:ahead},dt);
   v.turretAngle=v.angle;
   if(r.state==='stuck'){
    /* (once for a place) round what held it: he backs off a length (chassisDrive), and takes a way round the place onto
       his road a dozen metres past it; held there again, or no way round, the road is blocked and the officers walk.
       (A hole 0.77 m deep in the middle of a 5 m road held a car whose way round on the verge was flat: FIRST NIGHT.) */
    const spot=v._cvBad&&v._cvBad[v._cvBad.length-1];let way=null;
    if(spot&&!(C.roundAt&&Math.hypot(C.roundAt.x-spot.x,C.roundAt.y-spot.y)<8)&&this.chassisWayRound){
     C.roundAt={x:spot.x,y:spot.y};
     const past=Math.hypot(spot.x-v.x,spot.y-v.y)+12;let run=0,px=v.x,py=v.y,k=0;
     for(;k<C.route.length;k++){run+=Math.hypot(C.route[k].x-px,C.route[k].y-py);px=C.route[k].x;py=C.route[k].y;if(run>=past)break;}
     if(k<C.route.length){const w=this.chassisWayRound(v,C.route[k]);if(w.length)way=w.concat(C.route.slice(k+1));}
    }
    if(way)C.route=way;else{C.route=[];C.stopWhy='blocked';}
   }
   else if(r.state==='held'&&speed>0){C.hullSince??=this.time;if(this.time-C.hullSince>CARS.held){C.route=[];C.stopWhy='held';}}
   else C.hullSince=null;
  }
  else if(speed>0){
   const step=Math.min(d,speed*dt),nx=v.x+ax*step,ny=v.y+ay*step;
   /* Not through a wall: a car that cannot go on stops where it is, and its officers walk the rest. */
   if(this.blocked(nx,ny,.9,true)&&!this.blocked(v.x,v.y,.9,true)){C.route=[];C.stopWhy='blocked';this.parkPatrolCar(v);continue;}
   v.angle=a;v.turretAngle=a;
   v.x=nx;v.y=ny;
   if(d-step<.4)C.route.shift();
  }
  /* The siren, killed on the approach. */
  if(C.siren&&toScene<C.kill){C.siren=false;this.log?.('POLICE',C.callsign+' kills the siren '+Math.round(toScene)+' m out.');}
  if(C.siren&&this.time>=C.sirenAt){
   C.sirenAt=this.time+CARS.sirenEvery;CARS.stats.sirenSeconds+=CARS.sirenEvery;
   this.policeSound('siren',v.x,v.y,sirenReach(this),v.id);
   this.sound?.('siren',{x:v.x,y:v.y,vehicle:true,angle:v.angle});
  }
  if(!C.route.length&&(!body||Math.abs(v.speedSigned||0)<.3))this.parkPatrolCar(v);
 }
};
P.parkPatrolCar=function(v     ){
 const C=v.police;if(C.parked)return;
 C.parked=true;C.siren=false;C.route=[];C.arrivedAt=this.time;v.intent='Parked: lights on';
 CARS.stats.parked++;
 if(this.addLight&&(this.power||S.settings&&S.settings.timeOfDay!=='day')){
  const L=CARS.lightbar;
  C.light=this.addLight({kind:'work',x:v.x,y:v.y,z:L.z,I:L.I,colour:L.colour,team:0,extra:{lightbar:true,car:v.id}});
 }
 this.policeCarArrived?.(v);
 /* (6.3.1) Officers who drove here get out. */
 if(CARFIX.on===true&&C.ride)this.patrolCarRideEnd(v);
};
/* (6.3.1) The player's "get in" to a patrol car: they walk to it (nobody is in it to bring it to them). */
const mountBefore=P.mountUp;
if(mountBefore)P.mountUp=function(ids     ,vehicleId     ,opts     ){
 const r=mountBefore.call(this,ids,vehicleId,opts);
 const v=(this.vehicles||[]).find((x     )=>x.id===vehicleId);
 if(v&&v.police&&v.lift&&v.lift.phase==='pickup'){
  const L=v.lift,E=S.embarkModel||{wait:40};
  const men=L.riders.map((id     )=>this.unitById(id)).filter(Boolean),far=men.reduce((m     ,u     )=>Math.max(m,dist(u,v)),0);
  L.phase='loading';L.at={x:v.x,y:v.y};L.until=this.time+E.wait+far/1.2;v.path=[];
  for(const u of men)if(u.mountTarget===v.id)u.intent='Moving to embus';
  if(r&&!r.error)r.note='They walk to the car.';
 }
 return r;
};
/* (6.3.1) The player's move order to a patrol car: whoever is in it drives it there by the roads, and they get out
   there. With nobody in it, it does not move. */
const orderBefore=P.groupOrder;
if(orderBefore)P.groupOrder=function(ids     ,kind     ,at     ,opts     ){
 if(CARFIX.on===true&&POLICE.on&&ids&&ids.length&&at&&kind!=='hold'){
  const cars=ids.map((id     )=>typeof id==='string'?(this.vehicles||[]).find((v     )=>v.id===id&&v.police&&v.hp>0&&!v.editorRemoved)||null:null);
  if(cars.every(Boolean)){
   let went=0,why='Nobody is in the car to drive it: put an officer in it first.';
   for(const v of cars){
    const C=v.police;
    if(!(v.occupants||[]).some((o     )=>!o.dismounted&&o.unitId!=null))continue;
    if(v.lift)this.endLift?.(v,null);
    if(!C.parked&&C.ride){if(this.patrolCarDrive(v,at,{dark:C.dark})){C.ride.to={x:at.x,y:at.y};C.ride.order=true;went++;}else why='No way there by road.';continue;}
    C.order={x:at.x,y:at.y};
    if(this.patrolCarRide(v))went++;else why='No way there by road.';
   }
   CARFIX.stats.orders++;
   return went?{said:'Driving there.',note:'By the roads; they get out when it stops.'}:{error:why};
  }
 }
 return orderBefore.call(this,ids,kind,at,opts);
};
/* Somebody at the trunk takes the long gun (police-arms.js). Returns the gun, or null. */
P.takeLongGun=function(u     ,v     ){
 const C=v&&v.police;if(!C||!C.trunk.gun||!u||!u.police)return null;
 if(dist(u,this.trunkPoint(v))>3)return null;
 const gun=C.trunk.gun;
 if(!this.policeArmUp(u,gun))return null;
 C.trunk.gun=null;
 this.policeLog?.('FETCH',u,'has the '+(gun==='r870'?'shotgun':'patrol rifle')+' from the car',10);
 return gun;
};
if(S.onStepEnd)S.onStepEnd('policeCars',function(           dt     ){if(POLICE.on&&this.vehicles&&this.vehicles.length&&this.policeCarsAny)this.stepPatrolCars(dt);});
/* (the chassis 7.26) A patrol car on a body has one driver, and he is here: stepPatrolCars works its pedals (at the step's
   end) on its road route, or parks it. vehicle-drive.js's driver, which runs earlier in the step, saw a car with no route
   of its own (v.path) and parked it every step, so the chassis only ever read the park and the car never moved (FIRST
   NIGHT, review-movers fncar.cjs). It is left to him unless it has been given a route of its own. */
const vehicleDriveBefore=P.driveVehicle;
if(vehicleDriveBefore)P.driveVehicle=function(v     ,dt     ){
 const C=v&&v.police;
 if(C&&(C.route||C.parked)&&!(v.path&&v.path.length)&&this.chassisBody&&this.chassisBody(v)){
  v._driven=true;
  if(!this._hullsSeparated){this._hullsSeparated=true;this.separateHulls&&this.separateHulls();}
  return;
 }
 return vehicleDriveBefore.call(this,v,dt);
};
})();
