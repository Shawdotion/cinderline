/* GENERATED from src/map-build.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The map raised (The sand table 7.406): a drawn map's record (map-doc.ts) made into the battle's own ground, walls, men
   and orders.

   WHO MAKES WHAT. Nothing here is a second model of a thing the battle has. A panel or a barrier is a structure of the
   battle with the arena's look (arena.ts piece); a house is planned and raised by the district's generator
   (district-gen.ts), its rooms cleared by cqc.ts; the hills and hollows are the relief and its raster (battlefield.ts
   groundLayer), a trench is a cut (mode-trench.ts), a river the waters' (waters.ts addRiver), a road is graded and
   drained as roads are; the ground laid over it is sim.grounds, read by the feet, the grass and the drawing alike;
   trees, lamps, wire, mines, loose things, vehicles and men each come from the one maker the rest of the game uses.
   What is new is only the reading of a record.

   A ROUND LIKE ANY OTHER. A map on an arena floor is the arena's round with one more problem in its table ('drawn'), so
   its walls, its starts, its sides, its review and its board are the arena's code and not a copy of it. An unchanged
   drawing of one of the arena's own problems fights the same battle as the problem, to the bit
   (tests/test-sandtable-7406.cjs): the record loses nothing on the way through. Open country of any size takes the same
   road with no hall round it. A map over another battle's ground (base 'battle') is laid on when that battle has been
   set up.

   ORDERS. A side has a job and so may each group placed by hand; a job is one of the battle's own tasks (S._newTask:
   DEFEND, ATTACK, CLEAR, MOVE) given by the company as every order is, and what the men make of it is theirs. A group may
   wait for something before its job begins, and may come on later. What a waiting group waits for is what its side knows
   (its picture), never what the map knows: an ambush is sprung by men who have seen somebody come. */
(function(root     ){
'use strict';
const S=root.CinderSim&&root.CinderSim.Simulation;if(!S||!S.mapClean||!S.arenaProblems)return;
const P=S.prototype,PAL=S.arenaPalette,STUFF=S.mapStuff,PROPS=S.mapProps,WHO=S.mapWho,PR=S.arenaProblems;
const clamp=(v        ,a        ,b        )=>v<a?a:v>b?b:v;
const lcg=(seed        )=>{let k=seed>>>0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296;};};
/* a number of its own for each item and round: which of a map's chances fall this time */
const roll=(id        ,seed        )=>{let n=(2166136261^seed)>>>0;for(let i=0;i<id.length;i++){n^=id.charCodeAt(i);n=Math.imul(n,16777619)>>>0;}n^=n>>>15;n=Math.imul(n,2246822519)>>>0;n^=n>>>13;return(n>>>0)/4294967296;};
/* how long a run of each stuff is laid in one piece, m: a wall a gun can open is laid in lengths, so that it opens a hole
   and not the whole side of a yard (district-gen.ts's walls run from one opening to the next) */
const RUN     ={brick:4,block:4,timber:3,stud:3,low:3,stone:4,sandbags:3,bund:6,fence:3,hedge:4};

/* what a battle was made from, and what each item of it came to: kept beside the battle, never on it */
const FROM=new WeakMap         ();
S.mapOf=(sim     )=>{const C=FROM.get(sim);return C?C.m:null;};

/* ---- the pieces ------------------------------------------------------------------------------------------------------ */
/* One length of a stuff: the arena's piece (its call, its fields, in its order) where the stuff has the arena's look. */
function piece(C     ,cx        ,cy        ,len        ,t        ,h        ,yaw        ,D     ,q     ){
 const sim=C.sim,ax=Math.abs(Math.sin(yaw))<1e-6,ay=Math.abs(Math.cos(yaw))<1e-6,z=q.z||0,hp=q.hp||D.hp,mat=D.material;
 const o=ax?sim.object(cx,cy,len,t,h,mat,hp,z):ay?sim.object(cx,cy,t,len,h,mat,hp,z):sim.object(cx,cy,len,t,h,mat,hp,z);
 if(!ax&&!ay)o.yaw=yaw;
 if(D.look){o.look=q.look||D.look;o.tint=q.tint||D.tint;o.lookSeed=clamp(Math.round((z+h)*20),0,255);}
 else{if(D.fixture)o.fixture=D.fixture;if(D.shape)o.shape=D.shape;if(D.partition)o.partition=true;if(q.tint||D.tint)o.tint=q.tint||D.tint;if(D.bond)o.bond=D.bond;}
 if(q.building!=null)o.building=q.building;
 if(q.nc)o.noCross=true;
 return o;
}
const planOf=(C     ,it     )=>it.b?C.plans[it.b]:null;
function wall(C     ,it     ){
 const D=STUFF[it.stuff],b=planOf(C,it),z0=it.z||0,q={tint:it.tint,look:it.look,hp:it.hp,building:b?b.id:undefined,nc:it.nc};
 const legs=S.mapLegs(it),n=legs.length,most=RUN[it.stuff]||1e9;
 legs.forEach((l     ,i        )=>{
  const ux=(l.x1-l.x0)/l.L,uy=(l.y1-l.y0)/l.L,yaw=Math.atan2(uy,ux),next=it.closed?legs[(i+1)%n]:legs[i+1];
  /* where it turns into the next leg it is carried on past the corner by what fills it: half its thickness at a right
     angle, as much as its two faces need to meet at any other */
  let ext=0;if(next&&n>1){const vx=(next.x1-next.x0)/next.L,vy=(next.y1-next.y0)/next.L,c=clamp(ux*vx+uy*vy,-1,1);ext=c>.9999?0:it.th/2*Math.min(1.6,Math.sqrt((1-c)/Math.max(1e-6,1+c)));}
  const run=(a        ,e        ,za        ,zb        )=>{if(e-a<.12||zb-za<.02)return;const k=Math.max(1,Math.ceil((e-a)/most-1e-9)),w=(e-a)/k;
   for(let j=0;j<k;j++){const s=a+j*w,f=k===1?e:s+w,m=(s+f)/2;piece(C,l.x0+ux*m,l.y0+uy*m,f-s,it.th,zb-za,yaw,D,{...q,z:z0+za});}};
  let cur=0;
  for(const o of l.open){
   const a=o.s-o.w/2,e=o.s+o.w/2;if(a>cur)run(cur,a,0,it.h);
   if(o.how==='window'||o.how==='port'){const hd=o.head;run(a,e,0,Math.min(o.sill,it.h));if(it.h>hd)run(a,e,hd,it.h);
    if(o.glass&&it.h>=hd){const m=(a+e)/2,p=piece(C,l.x0+ux*m,l.y0+uy*m,e-a,.02,hd-o.sill,yaw,{material:'glass',hp:8},{z:z0+o.sill,building:q.building});p.pane=true;p.clear=true;}
    /* a plan given whole (an arena problem's) has its windows found from these, as the arena's own are */
    if(b&&b._raw&&(l.x0===l.x1||l.y0===l.y1))(b._win||(b._win=[])).push(l.y0===l.y1?{axis:'h',x:(l.x0+ux*a+l.x0+ux*e)/2,y:l.y0,w:o.w,sill:o.sill,head:hd}:{axis:'v',x:l.x0,y:(l.y0+uy*a+l.y0+uy*e)/2,w:o.w,sill:o.sill,head:hd});}
   else if(o.top!=null&&it.h-o.top>.05)run(a,e,o.top,it.h);
   cur=Math.max(cur,e);
  }
  if(cur<l.L+ext)run(cur,l.L+ext,0,it.h);
 });
}
const FRONT=['s','w','n','e'],HEAD=['e','s','w','n'];
const quarter=(yaw        )=>{const k=yaw/(Math.PI/2),r=Math.round(k);return Math.abs(k-r)<1e-4?((r%4)+4)%4:-1;};
function prop(C     ,it     ){
 const D=PROPS[it.k],s=it.s||1,q=quarter(it.yaw),w=D.w*s,d=D.d*s,o=C.sim.object(it.x,it.y,q===1||q===3?d:w,q===1||q===3?w:d,D.h*s,D.material,it.hp||D.hp,it.z||0);
 if(D.fixture)o.fixture=D.fixture;if(D.furniture)o.furniture=D.furniture;
 if(q<0)o.yaw=it.yaw;else o.face=FRONT[q];
 if(it.tint)o.tint=it.tint;
 return o;
}
/* a parked car: its body to hide behind and the engine at its front to live behind (town-raise.ts) */
function car(C     ,it     ){
 const q=quarter(it.yaw),L=4.4,W=1.8,c=Math.cos(it.yaw),s=Math.sin(it.yaw),turn=q===1||q===3,sim=C.sim;
 const o=sim.object(it.x,it.y,turn?W:L,turn?L:W,1.45,'steel',260);o.fixture='car';o.carBody=true;if(q<0)o.yaw=it.yaw;else o.face=HEAD[q];if(it.tint)o.tint=it.tint;
 const e=sim.object(it.x+c*(L/2-.6),it.y+s*(L/2-.6),turn?W-.4:1,turn?1:W-.4,.8,'steel',900,.25);e.fixture='engine';e.engine=true;if(q<0)e.yaw=it.yaw;
}
/* a house of the district's: planned by its generator from its footprint, kind and seed, or by the hand that drew it. The
   plan on its own is asked for too, by whoever wants the house as walls to change one by one (sand-samples.ts). */
const housePlan=S.mapHousePlan=(it     )=>{
 const x0=Math.round(it.x-it.w/2),y0=Math.round(it.y-it.d/2),x1=x0+it.w,y1=y0+it.d,rnd=lcg(it.seed*2654435761>>>0^0x68736531);
 const spec     ={x0,y0,x1,y1,kind:it.kind,material:it.stuff,rnd,front:it.front,ruin:it.ruin===true};
 let plan     ;
 if(it.rooms)plan={outer:{x0:Math.min(...it.rooms.map((r     )=>r.x0)),y0:Math.min(...it.rooms.map((r     )=>r.y0)),x1:Math.max(...it.rooms.map((r     )=>r.x1)),y1:Math.max(...it.rooms.map((r     )=>r.y1))},
  rooms:it.rooms.map((r     ,i        )=>({id:i,x0:r.x0,y0:r.y0,x1:r.x1,y1:r.y1,kind:r.kind||'room',roof:true})),solid:[],courtyard:null,
  doors:(it.doors||[]).map((d     )=>({axis:d.axis,c:d.axis==='v'?d.x:d.y,at:d.axis==='v'?d.y:d.x,w:d.w,rooms:d.rooms,exterior:!!d.exterior})),
  windows:(it.windows||[]).map((w     )=>({axis:w.axis,c:w.axis==='v'?w.x:w.y,at:w.axis==='v'?w.y:w.x,w:w.w,room:w.room,sill:w.sill,head:w.head}))};
 else plan=S.districtPlanBuilding(spec);
 if(it.storeys>1){
  /* the floors over it: the same rooms, a window where the ground floor has its way in */
  const up=()=>({outer:plan.outer,rooms:plan.rooms.map((r     )=>({...r})),solid:plan.solid,courtyard:plan.courtyard,doors:plan.doors.filter((d     )=>!d.exterior),
   windows:plan.windows.concat(plan.doors.filter((d     )=>d.exterior).map((d     )=>({axis:d.axis,c:d.c,at:d.at,w:Math.min(1.4,d.w),room:d.rooms[0]})))});
  spec.upper=[];for(let k=1;k<it.storeys;k++)spec.upper.push(up());spec.storeyH=3;
 }
 return{spec,plan};
};
function house(C     ,it     ){const {spec,plan}=housePlan(it),b=C.sim.raiseBuilding(spec,plan);C.plans[it.id]=b;return b;}
const treeRow=(sim     )=>{const T=S.treeModel;return T.biomes[(sim.biome&&sim.biome.key)||'summer']||T.biomes.summer;};
function wood(C     ,it     ){
 const sim=C.sim,T=S.treeModel,B=treeRow(sim),r=lcg(it.seed*2246822519>>>0^0x776f6f64),n=Math.max(1,Math.round(Math.PI*it.r*it.r*(T.copse||.02)*it.dens));
 sim.zones.push({x:it.x,y:it.y,r:it.r,type:'grove'});
 const kind=()=>{if(it.k)return it.k;let t=0;for(const q of B.mix)t+=q[1];let x=r()*t;for(const q of B.mix){x-=q[1];if(x<=0)return q[0];}return B.mix[0][0];};
 for(let i=0,tries=0;i<n&&tries<n*6;tries++){const a=r()*Math.PI*2,d=Math.sqrt(r())*it.r,x=it.x+Math.cos(a)*d,y=it.y+Math.sin(a)*d;
  if(sim.trees.some((t     )=>!t.felled&&Math.hypot(t.x-x,t.y-y)<(T.spacing||2))||!sim.treeRoom(x,y,.3))continue;sim.makeTree(x,y,kind(),r,B);i++;}
}
/* a trench along its legs, each leg a cut as wide as it is and carried on past its corners so that they meet */
function trench(C     ,it     ){
 const sim=C.sim,p=S.mapLine(it),w=it.w/2;
 for(let i=0;i+1<p.length;i++){const [ax,ay]=p[i],[bx,by]=p[i+1];
  if(Math.abs(ax-bx)<.05||Math.abs(ay-by)<.05)sim.addCut(Math.min(ax,bx)-w,Math.min(ay,by)-w,Math.max(ax,bx)+w,Math.max(ay,by)+w,it.depth,'trench',{drawn:true});
  else{const L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.ceil(L/(w*1.2)));   // a slanting leg in square bites, as a sap is dug
   for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n;sim.addCut(x-w,y-w,x+w,y+w,it.depth,'trench',{drawn:true});}}}
}
function river(C     ,it     ){
 const p=S.mapLine(it),L=S.mapLen(p),at=(s        )=>{let d=s*L;for(let i=0;i+1<p.length;i++){const a=p[i],b=p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l||i+2===p.length){const t=l>0?clamp(d/l,0,1):0;return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,a:Math.atan2(b[1]-a[1],b[0]-a[0])};}d-=l;}return null;};
 C.sim.addRiver({points:p,width:it.w,depth:it.depth,fords:(it.fords||[]).map((s        )=>({at:s})),bridges:(it.bridges||[]).map((b     )=>{const q     =at(b.s);return{x:q.x,y:q.y,angle:q.a+Math.PI/2,width:b.w,up:true};})});
}

/* ---- the men --------------------------------------------------------------------------------------------------------
   Where each man of a group stands before anything is in his way: abreast across the way they face, one behind another,
   strewn round the point, or all round it facing out. */
S.mapSpots=function(it     ){
 const out       =[],c=Math.cos(it.yaw),s=Math.sin(it.yaw),n=it.n,g=it.gap;
 for(let k=0;k<n;k++){let u=0,v=0,a=it.yaw;   // u along the way he faces, v across it
  if(it.form==='file')u=-k*g;
  else if(it.form==='loose'){const r=g*.62*Math.sqrt(k),t=k*2.39996323;u=r*Math.cos(t);v=r*Math.sin(t);}
  else if(it.form==='ring'){const r=n<2?0:Math.max(1.2,g*n/6.283185307),t=k/n*6.283185307;u=r*Math.cos(t);v=r*Math.sin(t);a=it.yaw+t;}
  else{const per=Math.min(n,12),row=Math.floor(k/per),m=Math.min(per,n-row*per);v=(k%per-(m-1)/2)*g;u=-row*1.8;}
  out.push({x:it.x+u*c-v*s,y:it.y+u*s+v*c,a});}
 return out;
};
S.mapRoles=(it     )=>{const l=it.roles&&it.roles.length?it.roles:WHO[it.who].roles,out          =[];for(let k=0;k<it.n;k++)out.push(k<l.length?l[k]:l.length>1?l[1+(k-1)%(l.length-1)]:l[0]);return out;};
function men(C     ,it     ){
 const sim=C.sim,m=C.m,t=it.side,sd=m.sides[t],roles=S.mapRoles(it),spots=S.mapSpots(it),taken=sim.units.filter((u     )=>u.alive&&Math.hypot(u.x-it.x,u.y-it.y)<60),made       =[];
 const name=(t?'RED ':'BLUE ')+(it.name||it.id).toUpperCase(),arms=it.arms||(it.who==='rifles'&&!it.roles?sd.arms:'kit'),W=sim.map.w,H=sim.map.h;
 const free=(x        ,y        )=>x>1&&y>1&&x<W-1&&y<H-1&&!(sim.blocked&&sim.blocked(x,y,.32))&&taken.every((p     )=>Math.hypot(p.x-x,p.y-y)>.7);
 for(let i=0,k=0;i<it.n;k++){
  const n=Math.min(8,it.n-i),key=it.n>8?name+' '+(k+1):name,pos       =[];
  sim.squads.push({key,team:t,type:'ASSAULT',initial:n,index:sim.squads.length,aggression:1,flankSign:t?1:-1,placed:{x:it.x,y:it.y},drawn:{job:it.job||null,from:it.id,yaw:it.yaw,pos}});
  for(let j=0;j<n;j++,i++){
   /* his place, or the nearest clear ground to it: rings out a hand's breadth at a time */
   let p     =spots[i];if(!free(p.x,p.y))search:for(let r=.3;r<9;r+=.3)for(let a=0,q=Math.ceil(r*12);a<q;a++){const x=spots[i].x+r*Math.cos(a/q*6.283185307),y=spots[i].y+r*Math.sin(a/q*6.283185307);if(free(x,y)){p={x,y,a:spots[i].a};break search;}}
   const u=sim.newInfantry(t,roles[i],key,{x:p.x,y:p.y});taken.push(u);pos.push({x:p.x,y:p.y});made.push(u);
   u.angle=p.a;u.path=[];u.goal=null;u.manual=false;u.stanceOrder=it.stance||'auto';u.posture=it.stance||'stand';u.roe=it.roe||'free';if(it.roe==='hold')u.roeOrder='hold';
   sim.arenaGrade(u,it.grade||sd.grade);sim.arenaArm(u,arms);
   if(S.arenaKit.on===true&&sim.scenario==='arena'){u.teamKit=S.arenaKit.sides[t]||null;}
   if(it.job&&it.job.how==='still')u.mapStill=true;
   if(j===S.mapWho[it.who].lead)u.isCommander=true;   // (ai-net.ts: he keeps the appointment)
   if(/^(SNIPER|MARKSMAN|ANTIMAT)$/.test(roles[i])){u.hide={x:p.x,y:p.y};u.hideSince=sim.time||0;}   // (where he is put is where he fires from, until he is told otherwise: marksmanship.ts)
   if(sim.menMoved)sim.menMoved(u);
  }
  /* (a section gives the first of its places to its gun, ai-section.ts lineSlots: so the gun's own is put first) */
  const g=made.slice(-n).findIndex((u     )=>u.weapon==='MG');if(g>0)pos.unshift(pos.splice(g,1)[0]);
 }
 return made;
}
/* a man set out as a target (a practice floor's): he looks, and he fires at what he sees, and he goes nowhere (sandbox.ts's
   static figure, for a round) */
if(S.soldierShape&&S.soldierShape.fields)S.soldierShape.fields.push('mapStill');
const think=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(!u.mapStill||!this.arena)return think.apply(this,arguments       );
 this.perceive(u);u.path=[];u.posture=u.stanceOrder==='auto'?'stand':u.stanceOrder;u.intent='Standing where he was put';
};
function vehicle(C     ,it     ){
 const sim=C.sim,v=sim.makeVehicle(it.side,it.k,{x:it.x,y:it.y,angle:it.yaw},'drawn-'+it.id);
 v.placed={x:it.x,y:it.y};v.drawn={job:it.job||null,from:it.id,yaw:it.yaw};
 if(!sim.tank&&(it.k==='tank'||v.weapon))sim.tank=v;
 return v;
}

/* a plan given whole is used while the walls are the ones it was taken from (map-doc.ts mapWallSign); after that its rooms
   are found, with those of every other building drawn here (rooms) */
function planned(C     ,i     ,b     ){
 b._raw=i.raw===true&&i.of===S.mapWallSign(C.m.items,i);if(!b._raw)return;   // (a shed the problem gave no rooms has none in a copy either)
 if(i.rooms)b.rooms=i.rooms.map((r     ,k        )=>C.A.room(k,r.x0,r.y0,r.x1,r.y1,r.kind));if(i.doors)b.doors=i.doors.map((d     )=>({...d,rooms:d.rooms.slice()}));
}
/* ---- each kind, and when it is laid: the land, what lies on it, what stands on it, what grows, what is left lying about ---- */
const MAKE     ={
 hill:[0,(C     ,i     )=>{C.sim.relief.push({x:i.x,y:i.y,r:i.r,h:i.h});}],
 crater:[0,(C     ,i     )=>{C.sim.relief.push({x:i.x,y:i.y,r:i.r,h:-i.h,micro:'crater'});}],
 river:[1,river],trench:[1,trench],
 road:[1,(C     ,i     )=>{const r     ={points:S.mapLine(i).map((p     )=>[p[0],p[1]]),width:i.w};if(i.track)r.track=true;else r.surface=i.surface;if(i.pave)r.pave=i.pave;C.sim.roads.push(r);}],
 patch:[1,(C     ,i     )=>{C.sim.zones.push({x:i.x,y:i.y,r:i.r,type:i.k});}],
 plan:[2,(C     ,i     )=>{planned(C,i,C.plans[i.id]=C.A.building(i.x,i.y,i.w,i.d,i.kind,i.roof===true));}],
 wall:[2,wall],prop:[2,prop],car:[2,car],house:[2,house],
 block:[2,(C     ,i     )=>{const b=planOf(C,i);piece(C,i.x,i.y,i.w,i.d,i.h,i.yaw,STUFF[i.stuff],{z:i.z,tint:i.tint,hp:i.hp,building:b?b.id:undefined});}],
 tree:[3,(C     ,i     )=>{C.sim.makeTree(i.x,i.y,i.k,lcg(i.seed*2654435761>>>0^0x74726565),treeRow(C.sim));}],
 wood:[3,wood],
 bush:[3,(C     ,i     )=>{const s=C.sim;s.foliage.push({id:s.foliage.length,x:i.x,y:i.y,r:i.r,z0:0,z1:i.h,density:.7+.55*(s.leafShare?s.leafShare(treeRow(s)):1),bush:true,gone:false,shape:3});}],
 lamp:[4,(C     ,i     )=>{C.sim.addLight({x:i.x,y:i.y,z:i.z,kind:i.k,yaw:i.yaw,colour:i.colour,on:i.on!==false});}],
 thing:[4,(C     ,i     )=>{const s=C.sim,at={x:i.x,y:i.y,yaw:i.yaw};if(i.k==='stick'&&s.stickAdd){let h=7;for(const c of String(i.id))h=Math.imul(h,31)+c.charCodeAt(0)|0;s.stickAdd(h>>>0,at,{});}else if(s.thingAdd)s.thingAdd(i.k,at);}],
 wire:[4,(C     ,i     )=>{for(let k=0;k+1<i.p.length;k++)C.sim.layWireBelt(i.side<0?null:i.side,i.p[k][0],i.p[k][1],i.p[k+1][0],i.p[k+1][1],k===0?i.gaps||[]:[]);}],
 mines:[4,(C     ,i     )=>{C.sim.layMinefield(i.side<0?null:i.side,{x:i.x,y:i.y,angle:i.yaw,length:i.w,depth:i.d,count:i.n,marked:i.marked,mix:{AP:.7*(1-i.tank),APB:.3*(1-i.tank),AT:i.tank},label:i.name||null});}],
 vehicle:[5,vehicle],men:[6,men]
};
/* the stages of the ground: anything of these changes the land itself, and what stands on it must be laid again */
S.mapGroundKinds=['hill','crater','river','trench','road','patch'];
const LISTS=['objects','trees','foliage','zones','roads','relief','things','belts','minefields','mines','units','vehicles','buildings','squads'];
/* (Quarters 7.424) an item that goes down through the floor: what it was laid as, all of it at once (falling-covers.ts) */
function falls(C     ,it     ,n        ){
 const sim=C.sim,made=sim.objects.slice(n);if(!made.length||!sim.coverFalls)return;
 sim.coverFalls(made,it.t==='tree'?sim.trees[sim.trees.length-1]:null,it.falls);
}
function lay(C     ,it     ){
 const M=MAKE[it.t];if(!M)return;
 if(!C.by){const n=C.sim.objects.length;M[1](C,it);if(it.falls>0)falls(C,it,n);return;}
 /* on the table each item's pieces are remembered, so that it can be lifted and laid again on its own */
 const s=C.sim,n     ={};for(const k of LISTS)n[k]=s[k]?s[k].length:0;const l=s.power&&s.power.lights?s.power.lights.length:0;
 M[1](C,it);
 const r     ={};for(const k of LISTS)if(s[k]&&s[k].length>n[k])r[k]=s[k].slice(n[k]);if(s.power&&s.power.lights&&s.power.lights.length>l)r.lights=s.power.lights.slice(l);
 for(const o of r.objects||[])o.mapItem=it.id;
 C.by.set(it.id,r);
}
function stage(C     ,a        ,b        ){
 for(let k=a;k<=b;k++)for(const it of C.m.items){const M=MAKE[it.t];if(!M||M[0]!==k)continue;
  if(it.late&&!C.by)continue;
  /* a thing that is there only some of the rounds; what is grouped comes and goes together */
  if(it.odds!=null&&!C.by&&roll(it.g||it.id,C.sim.operationSeed>>>0)>=it.odds)continue;
  lay(C,it);}
}
/* the heights drawn on the table, over whatever the hills came to: read between the grid's points along a curve that
   passes through them (Catmull and Rom's), so that a coarse grid makes slopes and not facets */
function heights(C     ){
 const g=C.m.ground.h,sim=C.sim;if(!g)return;
 const n=g.nx,m=g.ny,d=S.mapReadHeights(g.d,n*m),s=g.s;
 while(sim.relief.length<=24)sim.relief.push({x:0,y:0,r:1,h:0});   // (groundLayer lays on an indexed ground only: more than 24 features)
 const at=(i        ,j        )=>d[(j<0?0:j>=m?m-1:j)*n+(i<0?0:i>=n?n-1:i)]/100;
 const cr=(a        ,b        ,c        ,e        ,t        )=>b+.5*t*(c-a+t*(2*a-5*b+4*c-e+t*(3*(b-c)+e-a)));
 sim.groundLayer((x        ,y        )=>{const u=x/s,v=y/s,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j;
  if(fu===0&&fv===0)return at(i,j);
  const row=(q        )=>cr(at(i-1,q),at(i,q),at(i+1,q),at(i+2,q),fu);return cr(row(j-1),row(j),row(j+1),row(j+2),fv);});
}
const uneven=(m     )=>!!m.ground.h||m.items.some((i     )=>i.t==='hill'||i.t==='crater'||i.t==='river'||i.t==='trench'||i.t==='road');
function land(C     ){
 const m=C.m,sim=C.sim;
 stage(C,0,0);heights(C);
 if(m.ground.paint)sim.grounds=m.ground.paint.map((p     )=>p.line?{kind:p.kind,line:p.line.length>1?p.line:[p.line[0],[p.line[0][0]+.05,p.line[0][1]]],width:p.width}:{kind:p.kind,poly:p.poly});
 stage(C,1,1);
}
/* the rooms the drawn walls close, put to the plans drawn over them, or to a building of their own where there is none */
function rooms(C     ){
 const m=C.m,sim=C.sim,legs       =[],plans=m.items.filter((i     )=>i.t==='plan');
 for(const it of m.items)if(it.t==='wall'&&!(it.b&&C.plans[it.b]&&C.plans[it.b]._raw))for(const l of S.mapLegs(it))legs.push(l);
 const found=legs.length?S.mapRooms(legs):[];
 for(const f of found){
  const p=plans.find((q     )=>C.plans[q.id]&&!C.plans[q.id]._raw&&f.x>q.x-q.w/2&&f.x<q.x+q.w/2&&f.y>q.y-q.d/2&&f.y<q.y+q.d/2),b=p?C.plans[p.id]:C.spare&&C.spare.length?C.spare.shift():C.A.building(f.x,f.y,f.w,f.d,'house',false);
  if(p&&b.rooms)continue;
  b.x=f.x;b.y=f.y;b.w=f.w;b.d=f.d;b.rooms=f.rooms;b.doors=f.doors;b.windows=f.windows;b._found=true;if(b.gone)b.gone=false;
  for(const o of sim.objects)if(o.building==null&&(o.z||0)<2&&Math.abs(o.x-f.x)<=f.w/2+.6&&Math.abs(o.y-f.y)<=f.d/2+.6&&(o.look||o.material==='brick'||o.material==='wood'||o.material==='concrete'||o.material==='frame'))o.building=b.id;
 }
 for(const b of sim.buildings)b._raw=undefined;
 return found.length;
}
S.mapPlaceOf=(m     ,id     )=>{const i=id&&m.items.find((q     )=>q.id===id);if(!i||i.x==null)return null;const w=i.w!=null?i.w:(i.r||4)*2,d=i.d!=null?i.d:(i.r||4)*2;return{id:i.id,name:i.n||'the place',x:i.x,y:i.y,w,d,x0:i.x-w/2,y0:i.y-d/2,x1:i.x+w/2,y1:i.y+d/2,t:i.t};};

/* ---- the problem ------------------------------------------------------------------------------------------------------
   One more of the arena's problems, kept out of its lists (not enumerable): its board has six, and this one has no floor
   of its own to be picked for. */
const cur=()=>{const d=S.settings&&S.settings.map;return d&&d.name?d:null;};
const DRAWN     ={
 key:'drawn',grade:3,sizes:{includes:()=>true},
 get label(){const d=cur();return d?String(d.name).slice(0,60):'A drawn map';},
 get asks(){const d=cur();return d&&d.note?String(d.note).slice(0,300):'A map from the sand table.';},
 get cut(){const d=cur(),l=d&&Array.isArray(d.items)?d.items:[];let n=0;for(const i of l){if(i&&(i.t==='plan'||i.t==='house'))return true;if(i&&i.t==='wall'&&i.h>=2.2&&i.stuff!=='barrier')n++;}return n>24;},
 build(sim     ,A     ,F     ){
  const C=FROM.get(sim);C.A=A;
  land(C);stage(C,2,2);rooms(C);
  const box=(i     )=>[i.x-i.w/2,i.y-i.d/2,i.x+i.w/2,i.y+i.d/2],st       =[null,null];
  for(const i of C.m.items)if(i.t==='start')st[i.side]=box(i);
  const goals=C.m.items.filter((i     )=>i.t==='goal');
  return{starts:st,zones:goals.map((i     )=>{const b=box(i);return{x0:b[0],y0:b[1],x1:b[2],y1:b[3],paint:i.tint||PAL.amber,id:i.id,name:i.n||null};}),
   sectors:goals.length&&C.m.style==='battle'?goals.map((i     ,k        )=>({name:(i.n||'PLACE '+(k+1)).toUpperCase(),x:i.x,y:i.y})):undefined};
 },
 plan:orders,resolve,timeUp,due
};
Object.defineProperty(PR,'drawn',{value:DRAWN,enumerable:false,configurable:true});

/* ---- raising it --------------------------------------------------------------------------------------------------------- */
const TAB     =S.mapTables=S.mapTables||{};   // (the sand table's own battle: sand-table.ts sets `next` before it makes one)
function begin(sim     ,m     ){const C     ={sim,m,A:S.arenaApi(sim),plans:{},by:TAB.next?new Map():null};if(TAB.next){TAB.next=false;sim.onTable=true;}FROM.set(sim,C);return C;}
if(Array.isArray(S.battleShape))S.battleShape.push('onTable');
const arenaBuild=P.arenaBuild;
P.arenaBuild=function(spec     ){
 const d=spec&&spec.problem==='drawn'?S.settings&&S.settings.map:null;
 if(!d)return arenaBuild.call(this,spec);
 const m=S.mapClean(d),C=begin(this,m),same=m.sides[0].arms===m.sides[1].arms;
 const q={...spec,floor:m.base.how==='floor'?m.base.floor:'cell',men:[m.sides[0].men,m.sides[1].men],arms:same?m.sides[0].arms:'kit',tiers:[m.sides[0].grade,m.sides[1].grade]};
 if(m.base.how==='floor'&&m.base.deep)q.deep=m.base.deep;
 if(m.base.how==='open')openBuild(this,C,q);else arenaBuild.call(this,q);
 if(!same)for(const u of this.units)this.arenaArm(u,m.sides[u.team].arms);
 settle(C);
 /* (Quarters 7.424) and what lies on its floor, when everything that stands there does */
 if(m.scatter&&this.arenaScatter)this.arenaScatter(m.scatter,this.units.filter((u     )=>!u.vehicle).length);
};
/* Open country of a size of its own: the arena's round with no hall round it. What the skirmish grew goes, as it does there,
   and with it whatever lay on that ground: its rivers, its snow, its fields, its wire. */
function openBuild(sim     ,C     ,spec     ){
 const m=C.m,W=m.base.w,H=m.base.h,L=Math.max(W,H),A=C.A=S.arenaApi(sim);
 sim.scenario='arena';sim.map={w:W,h:H};
 for(const k of ['objects','buildings','zones','relief','roads','dressing','trees','foliage','standDiscs','vehicles','transports','sites','facilityProjects','ammoCaches','smokes','grounds','mines','minefields','belts','lanes'])sim[k]=[];
 for(const k of ['smokeField','tank','cuts','_cutGrid','channels','_chanIndex','waterBodies','groundBeyond','snow','lieFields','lie','_groundBake','_reliefIdx','_pads','_seatDug','floors','stands','_reliefGrid'])if(sim[k]!=null)sim[k]=k==='_seatDug'?undefined:null;
 if(sim.indexMines)sim.indexMines();
 const F={key:'drawn',label:m.name,L,indoor:false,limit:Math.round(clamp(L*2.4,300,1800)),apron:0,pitch:1,note:m.note};
 sim.arena={floor:'drawn',floorRec:F,problem:'drawn',L,w:W,h:H,match:spec.men.slice(),tiers:spec.tiers,arms:spec.arms,lights:'on',cut:false,starts:null,zones:[],asks:DRAWN.asks,label:DRAWN.label,rec:null,floorKind:null,gallery:null};
 if(m.base.edge==='walls'){const t=.3,o=(look        )=>({h:3.6,t,look,tint:PAL.bound,noCross:true});
  A.wall(-t/2,-t/2,W+t/2,-t/2,o('panel'));A.wall(-t/2,H+t/2,W+t/2,H+t/2,o('panel'));A.wall(-t/2,-t/2,-t/2,H+t/2,o('panelBlue'));A.wall(W+t/2,-t/2,W+t/2,H+t/2,o('panelRed'));}
 /* (the seats are made again when all of it stands: settle) */
 const made=DRAWN.build(sim,A,F),st=(t        ,n        )=>{const b=made.starts[t];if(b)return[clamp(b[0],1.2,W-1.2),clamp(b[1],1.2,H-1.2),clamp(b[2],1.2,W-1.2),clamp(b[3],1.2,H-1.2)];
  const d=Math.max(3,Math.min(W*.18,3+Math.ceil(n/4)*1.6)),h=Math.min(H*.6,4+n*1.6),y0=H/2-h/2;return t?[W-2-d,y0,W-2,y0+h]:[2,y0,2+d,y0+h];};
 sim.arena.starts=[st(0,spec.men[0]),st(1,spec.men[1])];sim.arena.zones=made.zones;
 sim.objects.forEach((o     ,i        )=>o.id=i);sim._indoorsIx=null;
 sim.sectors=(made.sectors||[{name:'FLOOR',x:W/2,y:H/2}]).map((p     ,i        )=>({...p,id:i,control:0,owner:-1,weight:1,contested:false}));
 const [sa,sb]=sim.arena.starts;sim.bases=[(sa[0]+sa[2])/2,(sb[0]+sb[2])/2];
 sim.rebuildSpatial();sim.arenaSides(spec.men[0],spec.men[1]);sim.rebuildSpatial();
 sim.operationLimit=F.limit;
 sim.log('THE SAND TABLE',m.name+' · '+W+' × '+H+' m.'+(m.note?' '+m.note.slice(0,200):''));
}
/* What comes after the walls and the two sides: the ground trodden level under what stands on it and each piece seated on
   it, then what grows, the lamps and the loose things, the vehicles and the groups placed by hand. */
function settle(C     ){
 const sim=C.sim,m=C.m,A=sim.arena,land=uneven(m);
 for(const q of sim.squads)q.drawn={job:m.sides[q.team].job,from:null,yaw:null,pos:null};
 if(m.items.some((i     )=>MAKE[i.t]&&MAKE[i.t][0]===3)){sim.rebuildSpatial();stage(C,3,3);sim.markCrushable?.();}
 if(land||m.base.how==='open'){if(sim.layPads)sim.layPads();if(sim._sealed&&sim.sealSeats)sim.sealSeats();}
 if(m.base.how==='open'&&sim.snowLay){const B=sim.biome;if(B&&B.snowCover)while(sim.relief.length<=24)sim.relief.push({x:0,y:0,r:1,h:0});sim.snowLay();}
 sim.rebuildSpatial();if(sim.trees.length||sim.foliage.length||m.base.how==='open'){sim._treeWorld=sim.objects;sim.rebuildFoliage();}
 const n0=sim.units.length+sim.vehicles.length;stage(C,4,6);
 /* (the net chosen again only where there is somebody new to be on it: who leads is picked by what each man is worth, and
    the arena picks its leaders before it has graded them) */
 if(sim.units.length+sim.vehicles.length!==n0&&sim.resetCommandNet)sim.resetCommandNet();
 A.drawn=m.id;A.label=m.name;A.asks=m.note||A.asks;
 A.names=[m.sides[0].name,m.sides[1].name];
 A.late=m.items.filter((i     )=>i.t==='men'&&i.late&&!C.by).map((i     )=>({id:i.id,side:i.side,n:i.n}));
 A.awake={};A.route={};A.since=null;A.brief=sim.squads.filter((q     )=>q.drawn&&q.drawn.from&&stays(q.drawn.job||m.sides[q.team].job)).map((q     )=>q.key);A.led=[m.sides[0].job,m.sides[1].job,...m.items.map((i     )=>i.t==='men'?i.job:null)].some((j     )=>j&&(j.wake||j.how==='patrol'));
 A.match=[0,1].map(t=>sim.units.filter((u     )=>u.team===t&&!u.civilian).length);
 if(m.rule.limit)sim.operationLimit=m.rule.limit;if(m.rule.how==='none')sim.operationLimit=1e9;
 if(m.style==='battle')sim.scenario='drawn';
 sim.rebuildSpatial();sim._sightField=undefined;sim._sightWorld=undefined;
 if(sim.indexMines&&sim.mines&&sim.mines.length)sim.indexMines();
}

/* ---- orders ---------------------------------------------------------------------------------------------------------------- */
/* told to stay where it was put: until what it waits for has come, or for good */
function stays(j     ){return !!j&&(!!j.wake||(j.how==='hold'||j.how==='still')&&!j.at);}
const secOf=(sim     ,key        )=>sim.squads.find((q     )=>q.key===key);
/* What a group waits for, by what its side knows: the picture its commander has of the others. `truth` for the map's own
   hand (a group that comes on), which reads the field. */
function met(sim     ,team        ,w     ,at     ,picture       ,truth         ){
 const m=S.mapOf(sim),near=(p     )=>Math.hypot(p.x-at.x,p.y-at.y),up=S.arenaUp;
 const known=truth?sim.units.filter((u     )=>u.team!==team&&up(u)):picture.filter((r     )=>sim.time-r.time<20);
 if(w.how==='time')return sim.time>=w.n;
 if(w.how==='shot')return sim.stats.shots>0;
 if(w.how==='seen')return truth?sim.units.some((u     )=>u.team===team&&u.alive&&u.seen&&u.seen.length):known.length>0;
 if(w.how==='near')return known.some((p     )=>near(p)<=w.n);
 if(w.how==='zone'){const z=S.mapPlaceOf(m,w.at);return !!z&&known.some((p     )=>p.x>=z.x0&&p.x<=z.x1&&p.y>=z.y0&&p.y<=z.y1);}
 if(w.how==='down')return sim.units.filter((u     )=>u.team===team&&!u.civilian&&!up(u)).length>=w.n;
 return true;
}
S.mapWakeMet=met;
/* the side of a building the others would come at: the point of its walls nearest their start */
const facing=(sim     ,team        ,b     )=>{const s=S.arenaStartOf(sim.arena,1-team);return b.rooms&&b.rooms.length>1?{x:clamp(s.x,b.x-b.w/2,b.x+b.w/2),y:clamp(s.y,b.y-b.d/2,b.y+b.d/2)}:s;};
function orders(sim     ,team        ,free       ,picture       ,tasks     ,why       ){
 const C=FROM.get(sim);if(!C)return false;
 const m=C.m,A=sim.arena,T=S._newTask,D=S.sectionDrill,seekers       =[],say=(s        )=>{if(!why.includes(s))why.push(s);};
 const holdAt=(q     ,sq     ,reason        ,more      )=>{
  const d=sq&&sq.drawn,pos=d&&d.pos&&d.pos.length?d.pos:(A.route['p:'+q.key]||(A.route['p:'+q.key]=sim.units.filter((u     )=>u.squad===q.key&&u.team===team&&u.alive).sort((a     ,b     )=>(a.weapon==='MG'?-1:0)-(b.weapon==='MG'?-1:0)).map((u     )=>({x:u.x,y:u.y}))));   // (the gun's place first, as above)
  const s=A.starts[team],rd=(v        )=>Math.round(v*1e6)/1e6,at=d&&d.from?sq.placed:{x:rd((s[0]+s[2])/2),y:rd((s[1]+s[3])/2)};
  const face=d&&d.yaw!=null?{x:at.x+Math.cos(d.yaw)*40,y:at.y+Math.sin(d.yaw)*40}:S.arenaStartOf(A,1-team);
  tasks[q.key]=T('DEFEND',at,{face,positions:pos.length?pos:undefined,reason,...(more||{})});
 };
 let k=0;const n=free.length;
 for(const q of free){
  const sq=secOf(sim,q.key),d=sq&&sq.drawn,job=d&&d.job||m.sides[team].job||{how:'seek'};
  /* one that waits stays where it was put, its fire held if it was told to, until what it waits for has come (its own to
     say: map.leaders, below) */
  if(job.wake&&!A.awake[q.key]){holdAt(q,sq,'Waiting');say('Waiting');continue;}
  const pl=job.at?C.plans[job.at]:null,z=job.at?S.mapPlaceOf(m,job.at):null;
  if(job.how==='hold'||job.how==='still'){
   if(pl&&pl.rooms&&pl.rooms.length){const rm=pl.rooms.length>1?pl.rooms.slice().sort((a     ,b     )=>b.area-a.area)[k%pl.rooms.length]:null;
    tasks[q.key]=T('DEFEND',rm?{x:rm.cx,y:rm.cy}:{x:pl.x,y:pl.y},{face:facing(sim,team,pl),reason:'Holding '+(z&&z.name!=='the place'?z.name:'the building')});}
   else if(z){const face=S.arenaStartOf(A,1-team),h=sim.positionNear?sim.positionNear(team,{x:z.x,y:z.y},face,{radius:Math.max(4,Math.min(z.w,z.d)/2)}):null;
    tasks[q.key]=T('DEFEND',h?{x:clamp(h.x,z.x0,z.x1),y:clamp(h.y,z.y0,z.y1)}:{x:z.x,y:z.y},{face,reason:'Holding '+z.name});}
   else holdAt(q,sq,'Holding');
   say('Holding');k++;continue;
  }
  if(job.how==='clear'&&pl){tasks[q.key]=T('CLEAR',{x:pl.x,y:pl.y},{building:pl.id,reason:'Clear '+(z&&z.name!=='the place'?z.name:'the building')});say('Clearing');k++;continue;}
  if(job.how==='cross'&&z){
   /* into the place by the nearest of it, by bounds: some down and firing while the rest go (arena.ts gauntlet) */
   const mx=(z.x0+z.x1)/2,my=(z.y0+z.y1)/2,tall=z.d>=z.w,p=Math.max(z.w,z.d)<8?{x:mx,y:my}:tall?{x:mx,y:clamp(q.at.y,z.y0+3,z.y1-3)}:{x:clamp(q.at.x,z.x0+3,z.x1-3),y:my};
   tasks[q.key]=T('MOVE',p,{reason:'Across to '+z.name,label:z.name,pace:'sprint',arrive:2,pressOn:true,bound:'always',rushLeg:D.rushLeg,rushTime:D.rushTime});say('Getting across');k++;continue;
  }
  if(job.how==='take'&&z){
   const inside=q.at.x>=z.x0-1&&q.at.x<=z.x1+1&&q.at.y>=z.y0-1&&q.at.y<=z.y1+1,them=picture.some((r     )=>sim.time-r.time<15&&r.x>=z.x0-6&&r.x<=z.x1+6&&r.y>=z.y0-6&&r.y<=z.y1+6),off=n>1?(k-(n-1)/2)*Math.min(5,Math.min(z.w,z.d)/n):0;
   if(inside&&!them)tasks[q.key]=T('DEFEND',{x:z.x,y:clamp(z.y+off,z.y0+1,z.y1-1)},{face:sim.faceFor?sim.faceFor(team,z,picture):S.arenaStartOf(A,1-team),reason:'Keeping '+z.name});
   else tasks[q.key]=T('ATTACK',{x:z.x,y:clamp(z.y+off,z.y0+1,z.y1-1)},{goNow:true,forced:true,label:z.name,reason:'Taking '+z.name});
   say('Taking '+z.name);k++;continue;
  }
  if(job.how==='patrol'&&job.path&&job.path.length){
   /* along his points at a walk; whoever they meet on the way they fight */
   if(!picture.some((r     )=>sim.time-r.time<20&&Math.hypot(r.x-q.at.x,r.y-q.at.y)<80)){
    const p=job.path[A.route['r:'+q.key]|0];   // (the corner he makes for: map.leaders counts them off)
    if(p){tasks[q.key]=T('MOVE',{x:p[0],y:p[1]},{pace:job.pace||'walk',arrive:3,label:'the route',reason:'On patrol'});say('On patrol');}
    else{const e=job.path[job.path.length-1];tasks[q.key]=T('DEFEND',{x:e[0],y:e[1]},{face:sim.faceFor?sim.faceFor(team,q.at,picture):S.arenaStartOf(A,1-team),reason:'At the end of the route'});say('Holding');}
    k++;continue;}
  }
  seekers.push(q);k++;
 }
 if(seekers.length)S.arenaSeek(sim,team,seekers,picture,tasks,why);
 return true;
}

/* ---- the end ------------------------------------------------------------------------------------------------------------------ */
const inside=(z     ,u     )=>u.x>=z.x0&&u.x<=z.x1&&u.y>=z.y0&&u.y<=z.y1;
const WIN=['VICTORY','DEFEAT'],nm=(sim     ,t        )=>sim.arena.names?sim.arena.names[t]:t?'Red':'Blue';
function resolve(sim     ,a       ,b       ){
 const m=S.mapOf(sim);if(!m)return null;
 const R=m.rule,A=sim.arena,z=S.mapPlaceOf(m,R.at),mine=R.side?b:a,theirs=R.side?a:b;
 if(R.how==='cross'&&z&&mine.length&&!(A.late||[]).some((l     )=>l.side===R.side)&&mine.every((u     )=>inside(z,u)))
  return[WIN[R.side],nm(sim,R.side)+' got across in '+Math.round(sim.time)+' s, '+mine.length+' of '+A.match[R.side]+' in '+z.name+'.'];
 if(R.how==='take'&&z){
  const n=mine.filter((u     )=>inside(z,u)).length,held=n>0&&n>=Math.ceil(R.need*mine.length)&&!theirs.some((u     )=>inside(z,u));
  if(!held)A.since=null;else if(A.since==null)A.since=sim.time;
  if(A.since!=null&&sim.time-A.since>=R.secs)return[WIN[R.side],nm(sim,R.side)+' took '+z.name+' and kept it '+Math.round(R.secs)+' s, '+n+' of '+A.match[R.side]+' in it.'];
 }
 return null;
}
function timeUp(sim     ,a       ,b       ){
 const m=S.mapOf(sim);if(!m)return null;
 const R=m.rule,z=S.mapPlaceOf(m,R.at),mine=R.side?b:a,other=1-R.side;
 if(R.how==='hold'&&z){const n=mine.filter((u     )=>inside(z,u)).length;return n?[WIN[R.side],'Time: '+nm(sim,R.side)+' still holds '+z.name+', '+n+' of '+sim.arena.match[R.side]+' in it.']:null;}
 if(R.how==='cross'&&z){const n=mine.filter((u     )=>!inside(z,u)).length;return n?[WIN[other],'Time: '+n+' of '+nm(sim,R.side)+' short of '+z.name+'.']:null;}
 if(R.how==='take'&&z)return[WIN[other],'Time: '+z.name+' was not taken.'];
 if(R.how==='last_out')return mine.length?[WIN[R.side],'Time: '+nm(sim,R.side)+' is still there, '+mine.length+' of '+sim.arena.match[R.side]+'.']:null;
 return null;
}
/* men not yet on the field, by side; a map with no end is never decided by who is down */
function due(sim     ){const m=S.mapOf(sim),A=sim.arena;if(!m)return null;if(m.rule.how==='none')return[1,1];const n=[0,0];for(const l of A.late||[])n[l.side]+=l.n;return n;}

/* What a group was told beforehand its leader does of himself. "Wait for the first shot, then come in at the back" and
   "round by these four corners" are orders he already has: the next of them is his to give, at once, by what he and his men
   see and have been told. It is not the company commander's, who thinks every eight seconds, lets an order stand for
   twenty-two (ai-company.ts), and may be down: two men told to come in at the first shot stood outside for fifty-four
   seconds, since the man who would have sent them was the first to fall. */
if(root.CinderEngine)root.CinderEngine.system({name:'map.leaders',reads:['men.state'],writes:['men.state'],phase:'end',
 when:(sim     )=>!!(sim.arena&&sim.arena.led)&&!sim.result,
 run(sim     ){
  const A=sim.arena;if(sim.time<(A.ledAt||0))return;A.ledAt=sim.time+.25;
  const C=FROM.get(sim);if(!C)return;
  for(const sq of sim.squads){
   const d=sq.drawn,job=d&&d.job||C.m.sides[sq.team].job,waits=!!(job&&job.wake)&&!A.awake[sq.key],round=!!job&&!waits&&job.how==='patrol'&&!!job.path&&job.path.length>0;if(!waits&&!round)continue;
   const men=sim.sectionMembers(sq.key),node=sim.commandNet&&sim.commandNet.squads&&sim.commandNet.squads[sq.key];if(!men.length||!node)continue;
   const at={x:men.reduce((s        ,u     )=>s+u.x,0)/men.length,y:men.reduce((s        ,u     )=>s+u.y,0)/men.length},picture=sim.sectionPicture(sq.key)||[];
   if(waits){
    if(!met(sim,sq.team,job.wake,at,picture,false))continue;
    A.awake[sq.key]=sim.time;for(const u of sim.units)if(u.squad===sq.key&&u.team===sq.team){u.roeOrder='free';u.stanceOrder='auto';}
   }else{
    /* a corner is reached by whoever leads: a section in travelling overwatch has its other half thirty metres behind
       (pace.ts), and its middle never comes to the corner while it waits there for the next */
    const key='r:'+sq.key,i=A.route[key]|0,p=job.path[i];if(!p||!men.some((u     )=>Math.hypot(u.x-p[0],u.y-p[1])<6))continue;
    A.route[key]=i+1<job.path.length?i+1:job.loop?0:job.path.length;
   }
   /* (a section a player holds the reins of is freed to fire, and goes where he says; one whose leader is down waits for the next) */
   if(sim.sectionUnderAI&&!sim.sectionUnderAI(sq.key,sq.team)||sim.time<(node.successionUntil||0))continue;
   told(sim,sq,men,at,picture,node);
  }}
});
/* the order its leader gives himself: his men have it at once, and the company's commander knows of it */
function told(sim     ,sq     ,men       ,at     ,picture       ,node     ){
 const tasks     ={};orders(sim,sq.team,[{key:sq.key,squad:sq,at,men:men.length,ammo:1}],picture,tasks,[]);
 const t=tasks[sq.key];if(!t)return;t.issued=sim.time;t.by='section';
 const co=sim.companyNode(sq.team);if(co){co.issued??={};co.issued[sq.key]=t;}
 node.order={squad:sq.key,intent:t.type,task:t,objective:t.objectiveId??null,goal:{x:t.at.x,y:t.at.y},issued:sim.time,commander:null,received:sim.time};
}
/* A group placed by hand and told to stay there knows it before anything begins, and has it before its men first think.
   The company's first word is a second or two in coming, and by then they had gone looking for cover of their own, a sniper
   from his window, two riflemen into each other's places. A side's own men, set out in their start as the arena sets them
   out, hear it from their commander as they do there: an unchanged floor is the arena's round. */
if(root.CinderEngine)root.CinderEngine.system({name:'map.briefed',reads:['men.state'],writes:['men.state'],phase:'start',
 when:(sim     )=>!!(sim.arena&&sim.arena.brief&&sim.arena.brief.length)&&!sim.result,
 run(sim     ){
  const l=sim.arena.brief;sim.arena.brief=null;if(!FROM.get(sim))return;
  for(const key of l){
   const sq=secOf(sim,key),men=sq?sim.sectionMembers(key):[],node=sim.commandNet&&sim.commandNet.squads&&sim.commandNet.squads[key];if(!men.length||!node||sim.sectionUnderAI&&!sim.sectionUnderAI(key,sq.team))continue;
   told(sim,sq,men,{x:men.reduce((s        ,u     )=>s+u.x,0)/men.length,y:men.reduce((s        ,u     )=>s+u.y,0)/men.length},[],node);
  }}
});

/* The groups that come on later, looked at four times a second: made then, where they were drawn, by the same maker as
   the rest. */
if(root.CinderEngine)root.CinderEngine.system({name:'map.arrivals',reads:['men.state'],writes:['men.state'],phase:'end',
 when:(sim     )=>!!(sim.arena&&sim.arena.late&&sim.arena.late.length)&&!sim.result,
 run(sim     ){
  if(sim.time<(sim.arena.lateAt||0))return;sim.arena.lateAt=sim.time+.25;
  const C=FROM.get(sim);if(!C)return;
  for(const l of sim.arena.late.slice()){const it=C.m.items.find((i     )=>i.id===l.id);
   if(!it){sim.arena.late=sim.arena.late.filter((q     )=>q!==l);continue;}
   if(!met(sim,it.side,it.late,it,[],true))continue;
   sim.arena.late=sim.arena.late.filter((q     )=>q!==l);
   for(const u of men(C,it)){sim.arena.match[it.side]++;S.arenaRecordMan(sim,u);if(stays(it.job||C.m.sides[it.side].job)&&!(sim.arena.brief||(sim.arena.brief=[])).includes(u.squad))sim.arena.brief.push(u.squad);}
   if(sim.resetCommandNet)sim.resetCommandNet();sim.rebuildSpatial();sim.planAt=0;
   sim.log(it.side?'RED':'BLUE',(it.name||WHO[it.who].label)+' on the field, '+it.n+' strong.');
  }}
});

/* ---- a map over another battle's ground -------------------------------------------------------------------------------------
   The battle is set up as it was, all of it; then the map's changes are laid on it: what was taken away, then what was
   put there. This file is loaded after every other that sets a battle up, so its wrap has the finished ground. */
/* What was changed is noted as it was, so that the table can put a thing back without raising the whole battle again. */
const gone=(sim     ,g     )=>{
 const back       =[],set=(o     ,q     )=>{for(const k in q){back.push([o,k,o[k]]);o[k]=q[k];}};
 const near=(o     ,r        )=>o.mapItem==null&&Math.abs(o.x-g.x)<r&&Math.abs(o.y-g.y)<r,drop=(o     )=>set(o,{hp:0,editorRemoved:true});
 if(g.k==='object'){const o=sim.objects.find((q     )=>q.hp>0&&!q.editorRemoved&&near(q,.06)&&(g.w==null||Math.abs(q.w-g.w)<.06&&Math.abs(q.d-g.d)<.06));if(o)drop(o);}
 else if(g.k==='building'){const b=sim.buildings.find((q     )=>near(q,.6));if(b){for(const o of sim.objects)if(o.building===b.id&&o.hp>0)drop(o);set(b,{gone:true,rooms:[],doors:[],windows:[],w:0,d:0});}}
 else if(g.k==='tree'){const t=(sim.trees||[]).find((q     )=>!q.felled&&near(q,.12));if(t){for(const id of [t.trunk,t.stump,...(t.log||[])]){const o=id!=null?sim.objects[id]:null;if(o)drop(o);}if(t.crown!=null&&sim.foliage[t.crown])set(sim.foliage[t.crown],{gone:true});set(t,{felled:true,removed:true});sim.foliageLook=(sim.foliageLook||0)+1;}}
 else if(g.k==='bush'){const f=(sim.foliage||[]).find((q     )=>q.bush&&!q.gone&&near(q,.12));if(f){set(f,{gone:true});sim.foliageLook=(sim.foliageLook||0)+1;}}
 else if(g.k==='man'){const u=sim.units.find((q     )=>!q.editorRemoved&&near(q,.6));if(u)set(u,{alive:false,dead:true,editorRemoved:true});}
 else if(g.k==='vehicle'){const v=sim.vehicles.find((q     )=>!q.editorRemoved&&near(q,.6));if(v)set(v,{alive:false,hp:0,editorRemoved:true});}
 return back;
};
/* THE GROUND KEEPS ITS OWN SEED. A battle's seed grows its country as well as throwing its dice, so a map over a battle is
   always set up with that battle's: another number asked for is another throw of the dice, by the same men on the same
   ground. It is kept with the settings (luck), so a RESTART, or a thread handed them, throws the same. */
const thrown=(sim     ,n        )=>{let h=n>>>0;h=Math.imul(h^h>>>16,0x45d9f3b);h=Math.imul(h^h>>>16,0x45d9f3b);h=(h^h>>>16)>>>0;
 sim.diceSeed=(sim.diceSeed^h)>>>0;sim.seed=(sim.seed^h)>>>0;for(const l of [sim.units,sim.vehicles])for(const q of l)if(q._dice)q._dice=null;};
const setup=P.setup;
P.setup=function(){
 const st=S.settings,d=st&&st.map,B=d&&d.base&&d.base.how==='battle'?d.base:null;
 if(B){const own=B.seed>>>0,n=this.seed>>>0;if(n!==own){st.luck=n;this.seed=own;this.diceSeed=own;}}
 const r=setup.apply(this,arguments       );
 if(!B||FROM.has(this))return r;
 const m=S.mapClean(d),C=begin(this,m),items=m.items;
 for(const i of items)if(i.t==='gone'){const back=gone(this,i);if(C.by)C.by.set(i.id,{back});}
 if(m.base.men==='mine'){for(const u of this.units)if(!u.civilian){u.alive=false;u.dead=true;u.editorRemoved=true;}for(const v of this.vehicles){v.alive=false;v.hp=0;v.editorRemoved=true;}this.units=this.units.filter((u     )=>u.civilian);this.vehicles=[];this.squads=[];}
 for(const k of ['trees','foliage','zones','roads','relief','dressing'])if(!this[k])this[k]=[];
 const n0=this.relief.length;land(C);if(this.relief.length!==n0){this._reliefVer=(this._reliefVer|0)+1;this._reliefIdx=null;}
 stage(C,2,2);rooms(C);this.rebuildSpatial();stage(C,3,3);
 if(this.layPads)this.layPads();if(this._sealed&&this.sealSeats)this.sealSeats();
 this.rebuildSpatial();if(this.rebuildFoliage)this.rebuildFoliage();
 stage(C,4,6);
 if(this.resetCommandNet)this.resetCommandNet();this.rebuildSpatial();if(this.indexMines&&this.mines)this.indexMines();
 this._sightField=undefined;this._sightWorld=undefined;
 if(st.luck!=null)thrown(this,st.luck);
 return r;
};

/* ---- launching one ------------------------------------------------------------------------------------------------------------ */
S.mapLaunch=function(d     ){
 const m=S.mapClean(d),[a,b]=m.sides,L=m.look;
 if(m.base.how==='battle')return{...m.base.settings,map:m,loopSame:true,luck:null};
 const o=S.arenaLaunch({floor:m.base.how==='floor'?m.base.floor:'cell',problem:'drawn',match:Math.max(1,a.men)+':'+Math.max(1,b.men),tiers:[a.grade,b.grade],arms:a.arms===b.arms?a.arms:'kit',lights:L.lights||(L.time==='night'?'off':L.time==='dusk'?'dim':'on')});
 o.map=m;o.factionBlue=a.army;o.factionRed=b.army;o.timeOfDay=L.time;o.weather=L.weather;o.biome=L.biome;if(L.month)o.season=L.month;
 return o;
};

/* ---- the table's own battle: an item lifted and laid again without the rest ------------------------------------------------------
   Only for the battle laid out on the sand table, which nobody ever steps. What an item came to is taken off it the way the
   field's own tools take things (sandbox.ts, trees.ts: nothing left standing, marked as removed), and it is laid afresh at
   the end of the lists. The land itself is not: a hill moves everything on it, and that map is raised again. */
S.mapLift=function(sim     ,id        ){
 const C=FROM.get(sim),r=C&&C.by&&C.by.get(id);if(!C||!C.by)return false;
 for(const o of sim.objects)if(o.mapItem===id){o.hp=0;o.editorRemoved=true;}   // (all of them: a run on a slope was stepped into panels since)
 if(r){
  if(r.back){for(let k=r.back.length;k--;){const [o,q,v]=r.back[k];o[q]=v;}sim.foliageLook=(sim.foliageLook||0)+1;}
  for(const t of r.trees||[]){t.felled=true;t.removed=true;}for(const f of r.foliage||[])f.gone=true;if(r.trees||r.foliage)sim.foliageLook=(sim.foliageLook||0)+1;
  for(const k of ['units','vehicles','squads','zones','things','belts','minefields','mines'])if(r[k]){const s=new Set(r[k]);sim[k]=sim[k].filter((q     )=>!s.has(q));}
  for(const b of r.buildings||[]){b.w=0;b.d=0;b.gone=true;b.rooms=[];b.doors=[];b.windows=[];}
  for(const l of r.lights||[]){l.on=false;l.broken=true;}if(r.lights&&sim.power)sim.power.dirty=true;
  C.by.delete(id);
 }
 delete C.plans[id];C.moved=true;return true;
};
S.mapPut=function(sim     ,it     ){const C=FROM.get(sim);if(!C||!C.by)return false;if(it.t==='gone'){C.by.set(it.id,{back:gone(sim,it)});return true;}if(!MAKE[it.t])return false;lay(C,it);C.moved=true;return true;};
/* The rooms of the walls as they now stand. The table lays a changed wall on its own, and what rooms it makes is asked for
   when somebody wants to know (its checks, sand-study.ts): a few milliseconds, too many for each frame of a wall being pulled. */
S.mapFindRooms=function(sim     ){
 const C=FROM.get(sim);if(!C||!C.by||!C.moved)return false;C.moved=false;
 const drawn=C.m.items.filter((i     )=>i.t==='plan'&&C.plans[i.id]),kept=new Set(drawn.map((i     )=>C.plans[i.id]));
 /* those that no plan was drawn over are put by and used again, the first first: a house that has not changed keeps its number */
 const spare=C.spare||(C.spare=[]),was=new Set        ();
 for(const b of sim.buildings)if(b._found&&!kept.has(b)){b.w=0;b.d=0;b.gone=true;b.rooms=[];b.doors=[];b.windows=[];b._found=false;spare.push(b);was.add(b.id);}
 if(was.size)for(const o of sim.objects)if(was.has(o.building))o.building=undefined;
 spare.sort((p     ,q     )=>p.id-q.id);
 for(const i of drawn){const b=C.plans[i.id];b.rooms=undefined;b.doors=undefined;b.windows=undefined;planned(C,i,b);}
 rooms(C);return true;
};
S.mapReindex=function(sim     ){sim.rebuildSpatial();if(sim.rebuildFoliage&&sim.foliage)sim.rebuildFoliage();if(sim.indexMines&&sim.mines)sim.indexMines();sim._sightField=undefined;sim._sightWorld=undefined;};
S.mapPieces=(sim     ,id        )=>{const C=FROM.get(sim);return C&&C.by?C.by.get(id)||null:null;};
/* the record the table's battle was made from, told of a change the table has made to it in place */
S.mapRemember=(sim     ,m     )=>{const C=FROM.get(sim);if(C)C.m=m;};
})(typeof globalThis!=='undefined'?globalThis:this);
