/* GENERATED from src/mode-trench.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Trench 2.2 — lines of trenches, fought for a bay at a time.

   The old Trench mode was one line of sandbags on flat ground and an endless queue of men walking
   at it. That is a shooting gallery. Trench warfare is something else, and it is the shape of the
   ground that makes it so:

   THE TRENCH IS A HOLE. Every line here is dug into the terrain the rounds and the eyes use: a
   fire trench 1.8 m deep, with a fire step 0.85 m up on each side. A man standing on the step shows
   his head over the parapet and can shoot; crouch, or step down onto the floor, and he is below
   the ground and nothing that flies flat can reach him. A shell has to land in his bay.

   IT IS CUT IN BAYS. Between every pair of bays is a traverse — a block of earth the trench goes
   round the back of — so nobody can see or fire along more than one bay, and a shell or a grenade
   in one bay stays in that bay. That geometry is why a trench, once entered, is not taken all at
   once: it is taken bay by bay, by a bombing party that throws a grenade over the next traverse,
   goes round the corner behind the burst, and does it again.

   THERE ARE LINES. Each side has a front line, a support line thirty-odd metres behind it and a
   reserve line behind that, joined by zig-zag communication trenches, with dugouts cut under the
   back wall three and a half metres down. Between the two front lines is no man's land: wire in
   front of each line, and shell holes.

   GROUND IS HELD BY THE LENGTH. Every twenty-two metres of fire trench has an owner, and it
   changes hands when one side is in it and the other is not. Both sides attack — a set-piece
   behind a barrage that lifts as the assault goes over, and the counter-attack to retake a length
   before the other side has turned its parapet round, which is the whole of the doctrine of
   defence in depth. You win by taking their reserve line, you lose by losing yours, and at the
   end of the day the ground held is the score. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,resolve=P.resolveObjectives,heightAt=P.heightAt,groundHit=P.groundHit,
      routeCost=P.routeCost,blast=P.blast,defendDrill=P.defendDrill,attackDrill=P.attackDrill,
      coverPoints=P.coverPointsNear;

const TRENCH={
 map:{w:220,h:260},
 /* Line centre y for each side: front, support, reserve. Blue holds the south, Red the north. */
 lines:{0:[170,203,233],1:[90,57,27]},
 x0:6,bay:8,traverse:3,
 depth:{step:.95,floor:1.8,comm:1.8,dugout:3.4},
 step:1,floor:1.2,                  // widths of each fire step and of the floor between them
 parapet:{h:.35,d:.7,at:2.3,w:5},   // sandbags: the top is 1.3 m over the step, shoulder high
 parados:{h:.35,d:.7,at:2.3,w:5},   // ...and the back
 traverseTop:.9,                    // the traverse block stands this high above the ground
 comms:[.2,.5,.8],                  // communication trenches, as fractions of the frontage
 dugoutEvery:3,
 lengthBays:2,
 wire:[13,21],
 craters:[80,1.6,3.4],              // count, radius range
 take:8,                            // seconds alone in a length before it changes hands
 sections:{front:2,support:2,reserve:1},
 section:['RIFLE','RIFLE','MG','RIFLE','RIFLE','MEDIC','RIFLE'],
 draft:[150,210],draftSize:3,pool:15,
 barrage:{prep:[40,55],every:[1,1.7],scale:[1.3,2.4],spread:10,lift:6,sos:[25,35]},
 opening:[90,300],                  // seconds before a side's first set-piece attack
 attackEvery:[190,300],             // seconds between one side's set-piece attacks
 attackOdds:1.25,
 counterWithin:120,
 limit:3600
};
S.trenchModel=TRENCH;
const isTrench=(sim     )=>sim.mode==='trench';
P.isTrenchMode=function(){return isTrench(this);};

/* ---- the ground: cuts ------------------------------------------------------------------------

   A cut is a rectangle of ground lowered by a depth. Height is the relief plus the deepest cut
   over a point. Cuts are indexed on a two-metre grid so asking the height of a point costs a
   couple of rectangle tests. */
const CG=2;
P.addCut=function(x0     ,y0     ,x1     ,y1     ,depth     ,kind     ,meta     ){
 const c={x0:Math.min(x0,x1),y0:Math.min(y0,y1),x1:Math.max(x0,x1),y1:Math.max(y0,y1),depth,kind,...meta};
 (this.cuts??=[]).push(c);this._cutGrid=null;return c;
};
P.cutIndex=function(){
 if(this._cutGrid)return this._cutGrid;
 const w=Math.ceil(this.map.w/CG)+1,h=Math.ceil(this.map.h/CG)+1,g=new Array(w*h);
 for(let i=0;i<this.cuts.length;i++){const c=this.cuts[i];
  for(let gx=Math.max(0,Math.floor(c.x0/CG));gx<=Math.min(w-1,Math.floor(c.x1/CG));gx++)
   for(let gy=Math.max(0,Math.floor(c.y0/CG));gy<=Math.min(h-1,Math.floor(c.y1/CG));gy++)(g[gy*w+gx]??=[]).push(c);}
 return this._cutGrid={w,h,g};
};
P.cutAt=function(x     ,y     ){
 if(!this.cuts||!this.cuts.length)return null;
 const I=this.cutIndex(),gx=Math.floor(x/CG),gy=Math.floor(y/CG);
 if(gx<0||gy<0||gx>=I.w||gy>=I.h)return null;
 const list=I.g[gy*I.w+gx];if(!list)return null;
 let best=null;
 for(const c of list)if(x>=c.x0&&x<c.x1&&y>=c.y0&&y<c.y1&&(!best||c.depth>best.depth))best=c;
 return best;
};
/* Relief in this mode is only shell holes, and there are a lot of them: indexed too. */
P.trenchRelief=function(x     ,y     ){
 const R=this._reliefGrid;
 if(!R)return heightAt.call(this,x,y);
 const gx=Math.floor(x/8),gy=Math.floor(y/8);
 if(gx<0||gy<0||gx>=R.w||gy>=R.h)return 0;
 const list=R.g[gy*R.w+gx];if(!list)return 0;
 let h=0;for(const p of list){const q=((x-p.x)**2+(y-p.y)**2)/(p.r*p.r);if(q<1)h+=p.h*(1-q)**2;}
 return h;
};
P.indexRelief=function(){
 const w=Math.ceil(this.map.w/8)+1,h=Math.ceil(this.map.h/8)+1,g=new Array(w*h);
 for(const p of this.relief){
  for(let gx=Math.max(0,Math.floor((p.x-p.r)/8));gx<=Math.min(w-1,Math.floor((p.x+p.r)/8));gx++)
   for(let gy=Math.max(0,Math.floor((p.y-p.r)/8));gy<=Math.min(h-1,Math.floor((p.y+p.r)/8));gy++)(g[gy*w+gx]??=[]).push(p);}
 this._reliefGrid={w,h,g};
};
P.heightAt=function(x     ,y     ){
 if(!this.cuts||!this.cuts.length)return heightAt.call(this,x,y);
 const h=this.trenchRelief(x,y),c=this.cutAt(x,y);
 return c?h-c.depth:h;
};
/* Where a line meets the ground. Cuts only ever lower the ground, so the first place a line meets
   the uncut ground is the earliest it can meet the cut ground: find that, and if it is in a cut,
   carry on sampling from there until the line either hits a wall of the cut or climbs back out. */
P.groundHit=function(a     ,b     ,cap     ){
 if(!this.cuts||!this.cuts.length)return groundHit.call(this,a,b,cap);
 const base=groundHit.call(this,a,b,cap);
 if(!base)return null;
 let t=base.t;
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=Math.hypot(dx,dy,dz)||1;
 const stepT=Math.min(1,.25/len);
 const inCut=(x     ,y     )=>!!this.cutAt(x,y);
 let prev=t;
 for(let guard=0;guard<4000;guard++){
  if(cap!==undefined&&cap!==null&&t>cap)return null;
  if(t>1)return null;
  const x=a.x+dx*t,y=a.y+dy*t,z=a.z+dz*t;
  if(z<=this.heightAt(x,y)){
   if(t===prev)return{t};
   let lo=prev,hi=t;
   for(let j=0;j<10;j++){const m=(lo+hi)/2;if(a.z+dz*m<=this.heightAt(a.x+dx*m,a.y+dy*m))hi=m;else lo=m;}
   return{t:hi};
  }
  /* Out of every cut and above the ground: the plain answer holds for the rest of the line. */
  if(!inCut(x,y)&&z>this.trenchRelief(x,y)+.01){
   const rest=groundHit.call(this,{x,y,z},b);
   if(!rest)return null;
   const nt=t+(1-t)*rest.t;
   if(nt<=t+1e-6)return{t:nt};
   prev=t;t=nt;continue;
  }
  prev=t;t=Math.min(1.0000001,t+stepT);
 }
 return null;
};
/* In this mode open ground is dangerous ground: a route that stays below the surface is worth a
   longer walk. */
P.cutFlag=function(x     ,y     ){return this.cutAt(x,y)?1:0;};
P.routeCost=function(u     ,a     ,b     ,vehicle     ){
 const base=routeCost?routeCost.call(this,u,a,b,vehicle):0;
 if(!isTrench(this)||vehicle||!this.cuts)return base;
 /* Once per cell per search, through the router's cell cache (slot 2), not once per edge. */
 const cut=this._pathCell?this._pathCell(2,b.x,b.y,this.cutFlag):this.cutFlag(b.x,b.y);
 return base+(cut?0:.35);
};
/* The same, as a number for the cell stepped into (Engine 6.0, operations.js). */
P.routeCost.layer={inner:routeCost,prepare(u     ,vehicle     ){
 if(!isTrench(this)||vehicle||!this.cuts)return null;
 return function(           x     ,y     ){return (+this.cutFlag(x,y))?0:.35;};
}};

/* ---- building the ground ------------------------------------------------------------------------ */

P.buildFireTrench=function(team     ,index     ,Y     ){
 const T=TRENCH,s=team===0?-1:1;              // s: the direction the enemy is, in y
 const bays=[],made=[];
 const pitch=T.bay+T.traverse;
 const stepA=Y+s*1.6,stepB=Y+s*.6,floorA=Y+s*.6,floorB=Y-s*.6,rearA=Y-s*.6,rearB=Y-s*1.6;
 let k=0;
 for(let a=T.x0;a+T.bay<=this.map.w-T.x0;a+=pitch,k++){
  const line=index,len=Math.floor(k/T.lengthBays);
  const bay     ={team,line,k,x0:a,x1:a+T.bay,y:Y,enemySide:s,length:null,
   centre:{x:Math.round(a+T.bay/2),y:Y},
   stepFront:[],stepRear:[],floor:[]};
  this.addCut(a,stepA,a+T.bay,stepB,T.depth.step,'step',{bay});
  this.addCut(a,floorA,a+T.bay,floorB,T.depth.floor,'floor',{bay});
  this.addCut(a,rearA,a+T.bay,rearB,T.depth.step,'rear',{bay});
  for(let x=Math.ceil(a+.6);x<=Math.floor(a+T.bay-.6);x++){
   bay.stepFront.push({x,y:Math.round(Y+s*1)});bay.floor.push({x,y:Y});bay.stepRear.push({x,y:Math.round(Y-s*1)});}
  const dug=k%T.dugoutEvery===1;
  /* Parapet in front, parados behind: sandbags with a gap at each end of the bay, which is where
     men go over the top and where the trench turns round the traverse. */
  const par=this.object(a+T.bay/2,Y+s*T.parapet.at,T.parapet.w,T.parapet.d,T.parapet.h,'sand',520);
  par.fixture='parapet';par.team=team;made.push(par);
  if(!dug){const pd=this.object(a+T.bay/2,Y-s*T.parados.at,T.parados.w,T.parados.d,T.parados.h,'sand',420);pd.fixture='parados';pd.team=team;made.push(pd);}
  /* The dugout: a room cut under the back wall, roofed at ground level with timber and earth. */
  if(dug){
   const d0=Y-s*1.6,d1=Y-s*4.3;
   const cut=this.addCut(a+2.3,d0,a+5.7,d1,T.depth.dugout,'dugout',{bay,team});
   const roof=this.object(a+4,(d0+d1)/2,3.6,Math.abs(d1-d0)+.2,.6,'sand',2600,T.depth.dugout-.2);
   roof.fixture='dugout-roof';roof.team=team;made.push(roof);
   bay.dugout={x:a+4,y:Math.round((d0+d1)/2),cut,roof,spots:[]};
   for(let x=Math.ceil(a+2.8);x<=Math.floor(a+5.2);x++)for(let y=Math.ceil(Math.min(d0,d1)+.3);y<=Math.floor(Math.max(d0,d1)-.3);y++)bay.dugout.spots.push({x,y});
  }
  bays.push(bay);
  /* Round the back of the traverse to the next bay. */
  if(a+pitch+T.bay<=this.map.w-T.x0){
   this.addCut(a+T.bay-1,Y-s*1.6,a+pitch+1,Y-s*3.0,T.depth.floor,'passage',{bay,team});
   const top=this.object(a+T.bay+T.traverse/2,Y,T.traverse,3.2,T.traverseTop,'sand',900);
   top.fixture='traverse';top.team=team;made.push(top);
   bay.passage={x:Math.round(a+T.bay+T.traverse/2),y:Math.round(Y-s*2.3)};
  }
 }
 return bays;
};
P.buildCommTrench=function(team     ,x     ,yFrom     ,yTo     ){
 const T=TRENCH,d=T.depth.comm,y0=Math.min(yFrom,yTo),y1=Math.max(yFrom,yTo);
 /* Straight for four metres at each end, zig-zag between: a straight communication trench is a
    lane for a machine gun firing down it. */
 this.addCut(x-.8,y0,x+.8,y0+4,d,'comm',{team});
 this.addCut(x-.8,y1-4,x+.8,y1,d,'comm',{team});
 let side=1;
 for(let y=y0+3.2;y<y1-4;y+=6.5){
  const yb=Math.min(y+7.3,y1-3.2),ox=x+side*2;
  this.addCut(ox-.8,y,ox+.8,yb,d,'comm',{team});
  this.addCut(Math.min(x,ox)-.8,y,Math.max(x,ox)+.8,y+1.6,d,'comm',{team});
  this.addCut(Math.min(x,ox)-.8,yb-1.6,Math.max(x,ox)+.8,yb,d,'comm',{team});
  side=-side;
 }
};
P.buildWire=function(team     ,Y     ){
 const T     =TRENCH,s=team===0?-1:1;
 for(const off of T.wire)for(let x=10;x<this.map.w-10;x+=9.5){
  /* Gaps, which the defender knows about and has ranged: an attack goes through the gap. */
  if(((x+off*3+team*17)%47)<9)continue;
  this.zones.push({x,y:T.lines[team][0]+s*off,r:4.6,type:'wire',team});
 }
};

P.setupTrench=function(){
 const T     =TRENCH;
 this.map={...T.map};
 this.objects=[];this.buildings=[];this.zones=[];this.relief=[];this.roads=[];this.cuts=[];
 this.sites=[];this.smokes=[];if(this.smokeField)this.smokeField=null;this.ammoCaches=[];this.vehicles=[];this.tank=null;this.transports=[];
 this.sectors=[];this.sectorScore=[0,0];
 this.trench={bays:[],lengths:[],lines:{0:[],1:[]},barrage:[null,null],attacks:[null,null],
  lastAttack:[-99,-99],nextAttack:[0,0],draftAt:[0,0],pool:[T.pool,T.pool],lost:[[],[]],gained:[0,0],events:[]};
 for(const team of [0,1]){
  T.lines[team].forEach((Y     ,index     )=>{
   const bays=this.buildFireTrench(team,index,Y);
   this.trench.lines[team][index]=bays;
   this.trench.bays.push(...bays);
  });
  /* Communication trenches between each pair of lines, joining at a bay's corner. */
  const L=T.lines[team],s=team===0?-1:1;
  for(const f of T.comms){
   const pitch=T.bay+T.traverse,bay=Math.round((this.map.w*f-T.x0)/pitch);
   const x=T.x0+bay*pitch+.5;
   for(let i=0;i<2;i++)this.buildCommTrench(team,x,L[i]-s*1.6,L[i+1]+s*1.6);
  }
  this.buildWire(team,T.lines[team][0]);
 }
 /* No man's land: shell holes, a few stumps and pickets, nothing tall. */
 const f0=T.lines[1][0]+6,f1=T.lines[0][0]-6;
 for(let i=0;i<T.craters[0];i++){
  const x=4+this.random()*(this.map.w-8),y=f0+this.random()*(f1-f0);
  if(this.zones.some((z     )=>z.type==='wire'&&dist(z,{x,y})<3))continue;
  const r=T.craters[1]+this.random()*(T.craters[2]-T.craters[1]);
  this.relief.push({x,y,r,h:-(.7+this.random()*.9)});
 }
 for(let i=0;i<14;i++){
  const x=6+this.random()*(this.map.w-12),y=f0+8+this.random()*(f1-f0-16);
  const o=this.object(x,y,.5+this.random()*1.6,.4+this.random()*.6,.35+this.random()*.6,this.random()<.6?'wood':'steel',80);
  o.fixture='debris';
 }
 this.indexRelief();
 /* Lengths: every two bays of every fire trench. */
 for(const b of this.trench.bays){
  const key=b.team+':'+b.line+':'+Math.floor(b.k/T.lengthBays);
  let L=this.trench.lengths.find((l     )=>l.key===key);
  if(!L){L={key,id:this.trench.lengths.length,team:b.team,line:b.line,owner:b.team,control:b.team?-1:1,bays:[],contested:false,
   name:(b.team?'Red ':'Blue ')+['front','support','reserve'][b.line]+' line, '+(Math.floor(b.k/T.lengthBays)+1)};this.trench.lengths.push(L);}
  L.bays.push(b);b.length=L;
 }
 for(const L of this.trench.lengths){
  const xs=L.bays.map((b     )=>b.centre.x);L.x=Math.round((Math.min(...xs)+Math.max(...xs))/2);L.y=L.bays[0].y;
  L.x0=Math.min(...L.bays.map((b     )=>b.x0));L.x1=Math.max(...L.bays.map((b     )=>b.x1));
 }
 this.bases=[this.map.w/2,this.map.w/2];
 /* Nobody goes over at first light by arrangement with the other side. Each commander looks at
    the line for a while — sentries, patrols of fire, the odd shell — and picks his own moment. */
 this.trench.nextAttack=[0,1].map(()=>TRENCH.opening[0]+this.random()*(TRENCH.opening[1]-TRENCH.opening[0]));
 this.rebuildSpatial();
 this._cutGrid=null;
 this.garrisonTrenches();
 /* Guns for both sides, off the map behind each side's lines. */
 if(this.support)for(const team of [0,1]){
  const s=this.support[team];
  s.battery={x:this.map.w/2,y:team===0?this.map.h+1200:-1200};
  s.available={mortar:8,gun:6};s.readyAt={mortar:0,gun:0};s.missions=[];s.stations={};
 }
 this.operationLimit=TRENCH.limit;
 this.log('TRENCH','Two trench systems, three lines each, and seventy-odd metres of no man\'s land. Take their reserve line; do not lose yours.');
};

/* The garrison: sections by line, each man on a fire step. */
P.garrisonTrenches=function(){
 const T=TRENCH;
 this.units=[];this.squads=[];
 const want=Math.round(S.settings?.garrison??0);
 const per=T.section.length;
 for(const team of [0,1]){
  let n=0;
  const plan=[['front',T.sections.front],['support',T.sections.support],['reserve',T.sections.reserve]];
  if(want>0){const total=clamp(Math.round(want/per),2,9);plan[0][1]=Math.max(1,Math.round(total*.4));plan[2][1]=Math.max(0,Math.round(total*.2));plan[1][1]=Math.max(0,total-plan[0][1]-plan[2][1]);}
  plan.forEach(([name,count]     ,line)=>{
   const bays=this.trench.lines[team][line];
   for(let i     =0;i<count;i++){
    const key=team?'RED '+(n+1):(['ALPHA','BRAVO','CHARLIE','DELTA','ECHO','FOXTROT','GOLF','HOTEL','INDIA'][n]||'SECTION '+(n+1));
    this.squads.push({key,team,type:line===0?'ASSAULT':line===1?'SUPPORT':'ASSAULT',initial:per,index:n,aggression:1,flankSign:n%2?1:-1,homeLine:line});
    /* Spread along the line: each section its own share of the frontage. */
    const span=bays.length/count,first=Math.floor(i*span);
    T.section.forEach((role,j)=>{
     const bay=bays[Math.min(bays.length-1,first+Math.floor(j*span/per))];
     const p=bay.stepFront[j%bay.stepFront.length];
     const u=this.newInfantry(team,j===0&&n===0?'RIFLE':role,key,{x:p.x,y:p.y});
     if(n===1&&j===6)u.weapon=u.role='ENGINEER';
     u.posture='crouch';u.stanceOrder='auto';u.angle=team===0?-Math.PI/2:Math.PI/2;
    });
    n++;
   }
  });
 }
 this.units.forEach((u     ,i     )=>u.id=i);
 for(const u of this.units)this.ensureWeapon?.(u);
 this.resetCommandNet();
 this.sectionAI={};this.plans={};
 this.planAt=0;
 /* Standing orders. A garrison does not stand about waiting to be told to man the fire step: every
    section of ours starts holding the stretch of trench it was put in, and keeps doing so until
    the player gives it something else. */
 if(this.giveSectionTask)for(const q of this.squads.filter((q     )=>q.team===0)){
  const men=this.units.filter((u     )=>u.squad===q.key);
  const lengths       =[...new Set(men.map((u     )=>this.trench.lengths.find((L     )=>this.inLength(u,L))).filter(Boolean))];
  if(!lengths.length)continue;
  const positions=lengths.flatMap(L=>this.lengthPositions(L,this.enemyFaceFor(0)));
  const at={x:Math.round(lengths.reduce((s,L     )=>s+L.x,0)/lengths.length),y:lengths[0].y};
  const t=S._newTask('DEFEND',at,{by:'player',positions,lengthIds:lengths.map((L     )=>L.id),trench:true,reason:'Hold '+this.lengthsName(lengths)+' (standing orders)'});
  const node=this.commandNet.squads[q.key];
  if(node)node.order={squad:q.key,intent:'DEFEND',task:t,goal:at,issued:0,received:0};
 }
};

/* The player's orders in a trench, read from where the section is and what was clicked. An assault
   on a length of the trench the section is already fighting in is a bombing party along it; an
   assault on a length across no man's land goes over the top from the nearest point of our own
   line. Everything else is the ordinary order. */
P.trenchTaskFor=function(key     ,kind     ,at     ,men     ,forced     ){
 if(!isTrench(this)||!this.trench||!men.length)return null;
 const tr=this.trench,team=men[0].team;
 if(kind==='hold'||kind==='cover'){
  const c={x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length};
  const here=tr.lengths.find((L     )=>this.inLength(c,L));
  if(!here)return null;
  /* The fire step faces whichever way the enemy is: a length taken from them is held from its
     parados, facing back the way they will come to retake it. */
  return S._newTask('DEFEND',{x:here.x,y:here.y},{by:'player',positions:this.lengthPositions(here,this.enemyFaceFor(team)),lengthIds:[here.id],trench:true,
   label:here.name,reason:'Ordered: man the fire step of '+here.name});
 }
 if(!['assault','flank'].includes(kind))return null;
 const target=tr.lengths.find((L     )=>at.x>=L.x0-1&&at.x<=L.x1+1&&Math.abs(at.y-L.y)<5);
 if(!target||target.owner===team)return null;
 const c={x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length};
 const here=tr.lengths.find((L     )=>this.inLength(c,L));
 if(here&&here.team===target.team&&here.line===target.line){
  const dir=target.x>here.x?1:-1;
  return S._newTask('CLEAR',{x:target.x,y:target.y},{by:'player',lengthId:target.id,line:target.line,trenchTeam:target.team,dir,
   from:{x:here.x,y:here.y},label:target.name,reason:'Bombing along the trench into '+target.name});
 }
 /* Over the top: from the nearest length of ours facing it. */
 const ours=tr.lengths.filter((L     )=>L.owner===team).sort((a     ,b     )=>Math.abs(a.x-target.x)+Math.abs(a.y-target.y)*.5-(Math.abs(b.x-target.x)+Math.abs(b.y-target.y)*.5))[0];
 const assemble=ours?this.lengthPositions(ours,this.enemyFaceFor(team))[0]:null;
 return S._newTask('ATTACK',{x:target.x,y:target.y},{by:'player',lengthId:target.id,trench:true,barrage:false,assemble,
  label:target.name,reason:'Over the top at '+target.name});
};

/* Fire-step and dugout spots as cover the section drills can choose between. */
P.coverPointsNear=function(near     ,radius     ){
 const out=coverPoints?coverPoints.call(this,near,radius):[];
 if(!this.trench)return out;
 for(const b of this.trench.bays){
  if(b.centre.x<near.x-radius-6||b.centre.x>near.x+radius+6||Math.abs(b.y-near.y)>radius+6)continue;
  for(const p of b.stepFront)out.push({x:p.x,y:p.y,ground:true,trench:'step'});
  for(const p of b.stepRear)out.push({x:p.x,y:p.y,ground:true,trench:'rear'});
 }
 return out;
};

/* ---- who holds what -------------------------------------------------------------------------- */

/* In a length: anywhere in its bays, the passages behind its traverses or its dugouts. A man
   sitting in a dugout is still holding the length: the attacker has to come and get him out. */
/* A run of lengths in words: "Blue front line, lengths 1–5", not five names strung together. */
P.lengthsName=function(list     ){
 const groups     ={};
 for(const L of list)(groups[L.team+':'+L.line]??=[]).push(L);
 return Object.values(groups).map((g     )=>{
  const line=g[0].name.replace(/, \d+$/,'');
  const nums=[...new Set(g.map((L     )=>+L.name.match(/(\d+)$/)[1]))].sort((a     ,b     )=>a-b);
  const runs       =[];for(const n of nums){const r=runs[runs.length-1];if(r&&n===r[1]+1)r[1]=n;else runs.push([n,n]);}
  return line+(nums.length>1?', lengths ':', length ')+runs.map(([a,b])=>a===b?a:a+'–'+b).join(', ');
 }).join('; ');
};
P.inLength=function(u     ,L     ){return u.x>=L.x0-.5&&u.x<=L.x1+.5&&Math.abs(u.y-L.y)<4.6;};
P.updateLengths=function(dt     ){
 const T=TRENCH;
 for(const L of this.trench.lengths){
  let a=0,b=0;
  for(const u of this.units){if(!u.alive||u.incapacitated||u.zombie)continue;if(!this.inLength(u,L))continue;if(u.team===0)a++;else b++;}
  L.contested=a>0&&b>0;L.men=[a,b];
  const was=L.owner;
  /* Control runs from +1 (ours) to -1 (theirs): all the way across in `take` seconds alone. */
  if(a&&!b)L.control=clamp(L.control+2*dt/T.take,-1,1);
  else if(b&&!a)L.control=clamp(L.control-2*dt/T.take,-1,1);
  if(L.control>=1)L.owner=0;else if(L.control<=-1)L.owner=1;
  if(was!==L.owner){
   L.changedAt=this.time;
   this.trench.lost[was].push({id:L.id,time:this.time});
   this.log(L.owner===0?'TRENCH / TAKEN':'TRENCH / LOST',L.name+(L.owner===0?' is ours.':' has been taken by the enemy.'));
   this.commandEvent?.(L.owner,'SITREP',L.name+' taken');
   this.planAt=0;
  }
 }
};
/* Every length a side holds, and the one line of each side it is fighting from. */
P.trenchHeld=function(team     ){return this.trench.lengths.filter((L     )=>L.owner===team);};
P.trenchScore=function(team     ){
 /* Enemy trench held counts by how deep it is: the front line is a foothold, the reserve line is
    the breakthrough. */
 return this.trench.lengths.filter((L     )=>L.owner===team&&L.team!==team).reduce((s     ,L     )=>s+[1,2,4][L.line],0);
};

/* ---- barrages ---------------------------------------------------------------------------------

   Real shells from the real fire-support model, programmed: a preparation on the target for the
   better part of a minute, walking up and down it, and then it lifts — which is the signal for the
   assault, and the start of the race between the attackers crossing and the defenders coming up
   out of their dugouts. */
P.startBarrage=function(team     ,targets     ,seconds     ,kind     ){
 const T=TRENCH.barrage;
 this.trench.barrage[team]={targets:targets.map((t     )=>({x:t.x,y:t.y,x0:t.x0,x1:t.x1})),until:this.time+seconds,next:this.time,kind:kind||'gun',started:this.time};
 this.log(team===0?'BARRAGE / OURS':'BARRAGE / INCOMING',team===0?'Our guns are on '+targets.length+' length'+(targets.length>1?'s':'')+' of their trench for '+Math.round(seconds)+' seconds.':'Heavy shelling on our line. They will come when it lifts.');
};
P.barrageLifted=function(team     ){const b=this.trench?.barrage[team];return !b||this.time>=b.until;};
P.stepBarrages=function(){
 const T=TRENCH.barrage;
 for(const team of [0,1])for(const b of [this.trench.barrage[team],this.trench.sos?.[team]]){
  if(!b||this.time>=b.until||this.time<b.next)continue;
  b.next=this.time+T.every[0]+this.random()*(T.every[1]-T.every[0]);
  const t=b.targets[Math.floor(this.random()*b.targets.length)];
  const x=clamp((t.x0??t.x-8)+this.random()*((t.x1??t.x+8)-(t.x0??t.x-8)),3,this.map.w-3);
  const y=clamp(t.y+(this.random()-.5)*T.spread,3,this.map.h-3);
  const scale=T.scale[0]+this.random()*(T.scale[1]-T.scale[0]);
  /* The programme is of impacts, not of firings: the guns fired these half a minute ago, so the
     round is rescheduled to land in a couple of seconds and keeps its descent and its whistle. */
  if(this.scheduleShell){
   this.scheduleShell({kind:b.kind,team,id:null},{x,y},scale);
   const shell=this.incoming[this.incoming.length-1];
   if(shell){const warn=shell.at-shell.whistleAt;shell.at=this.time+1.5+this.random()*1.5;shell.whistleAt=shell.at-warn;shell.whistled=false;}
  }else this.blast({x,y,z:(this.heightAt?.(x,y)||0)+.4,blastScale:scale,owner:null,team});
 }
};
/* A side knows it is being shelled when shells are bursting round its own men: every burst is
   heard, and where it was is a thing anybody near it can tell you. */
P.blast=function(p     ){
 blast.call(this,p);
 if(this.trench&&p&&(p.supportKind||p.blastScale>1)){
  this.trench.events.push({x:p.x,y:p.y,time:this.time,team:p.team});
  if(this.trench.events.length>120)this.trench.events.shift();
 }
};
P.shellingNear=function(team     ,at     ,radius     ,within     ){
 return (this.trench?.events||[]).some((e     )=>e.team!==team&&this.time-e.time<within&&dist(e,at)<radius);
};

/* ---- the commander's plan ---------------------------------------------------------------------- */

(S.missionHooks??=[]).push(function(           team     ){
 if(!isTrench(this)||!this.trench)return null;
 return{type:'CUSTOM',plan:this.planTrench};
});

/* The fire-step positions of a run of lengths, facing the other side. */
P.lengthPositions=function(L     ,face     ){
 const out=[];
 for(const b of L.bays){
  /* Which step faces the enemy depends on whose trench it was dug as. */
  const front=(face===undefined?b.enemySide:face)===b.enemySide?b.stepFront:b.stepRear;
  for(let i=0;i<front.length;i+=2)out.push(front[i]);
 }
 return out;
};
P.enemyFaceFor=function(team     ){return team===0?-1:1;};
/* Which way the enemy is, and where a side falls back to: north and south here, not east and west. */
P.enemyAxis=function(team     ){return isTrench(this)&&this.trench?(team===0?-Math.PI/2:Math.PI/2):null;};
P.rallyFor=function(team     ,from     ){
 if(!isTrench(this)||!this.trench)return null;
 const reserve=this.trench.lines[team][2]||[];
 const bay=reserve.slice().sort((a     ,b     )=>Math.abs(a.centre.x-(from?from.x:this.map.w/2))-Math.abs(b.centre.x-(from?from.x:this.map.w/2)))[0];
 return bay?{x:bay.floor[1]?.x??bay.centre.x,y:bay.y}:null;
};

P.planTrench=function(team     ,free     ,picture     ,tasks     ,why     ,stance     ){
 const T=TRENCH,tr=this.trench,task=S._newTask;
 const co=this.companyNode(team);
 co.trench??={roles:{}};
 const roles=co.trench.roles;
 const face=this.enemyFaceFor(team);
 const held=tr.lengths.filter((L     )=>L.owner===team);
 const enemyHeld=tr.lengths.filter((L     )=>L.owner!==team);
 /* The line we are fighting from: for every length, how far forward it is. */
 const forwardness=(L     )=>team===0?-L.y:L.y;
 const frontY=held.length?Math.max(...held.map(forwardness)):-Infinity;
 const front=held.filter((L     )=>forwardness(L)>=frontY-4).sort((a     ,b     )=>a.x-b.x);
 /* A length is exposed when it touches enemy-held trench in the same line. */
 const exposed=held.filter((L     )=>enemyHeld.some((E     )=>E.team===L.team&&E.line===L.line&&Math.abs(E.x-L.x)<30));
 const attack=tr.attacks[team];
 let pool=free.slice();
 const byKey=(k     )=>pool.find((q     )=>q.key===k);
 const assign=(q     ,t     )=>{tasks[q.key]=t;roles[q.key]=t;pool=pool.filter((x     )=>x!==q);};
 const keep=(q     )=>{const r=roles[q.key];if(r){tasks[q.key]=r;pool=pool.filter((x     )=>x!==q);return true;}return false;};

 /* 1. An attack under way keeps its sections until it has finished or failed. */
 if(attack&&!attack.done){
  const alive=attack.keys.filter((k     )=>byKey(k));
  const statusOf=(k     )=>this.sectionAI?.[k]?.status;
  const finished=alive.every((k     )=>['ON OBJECTIVE','ASSAULT FAILED','IN POSITION','CLEARED','BLOCKED'].includes(statusOf(k)))||!alive.length||this.time-attack.started>240;
  if(finished){attack.done=true;tr.lastAttack[team]=this.time;for(const k of attack.keys)delete roles[k];
   why.push('The attack on '+attack.name+' is over');}
  else for(const k of alive)keep(byKey(k));
 }
 /* 2. Counter-attack: a length of ours lost recently, and a section free to go and get it back.
       The quickest way into a lost length is along the trench from the next one still held. */
 const lost=tr.lost[team].filter((e     )=>this.time-e.time<T.counterWithin).map((e     )=>tr.lengths[e.id]).filter((L     )=>L.owner!==team);
 if(lost.length&&pool.length&&!(attack&&!attack.done)){
  const L=lost[0];
  const neighbour=held.filter((H     )=>H.team===L.team&&H.line===L.line).sort((a     ,b     )=>Math.abs(a.x-L.x)-Math.abs(b.x-L.x))[0];
  const q=pool.slice().sort((a     ,b     )=>dist(a.at,L)-dist(b.at,L))[0];
  if(q&&neighbour){
   const dir=L.x>neighbour.x?1:-1;
   assign(q,task('CLEAR',{x:L.x,y:L.y},{lengthId:L.id,line:L.line,trenchTeam:L.team,dir,from:{x:neighbour.x,y:neighbour.y},
    reason:'Counter-attack: bombing back into '+L.name}));
   why.push('Counter-attacking '+L.name+' along the trench');
  }else if(q){
   assign(q,task('ATTACK',{x:L.x,y:L.y},{lengthId:L.id,trench:true,reason:'Counter-attack over the top: '+L.name}));
   why.push('Counter-attacking '+L.name+' over the top');
  }
 }
 /* 3. A set-piece attack, when it is time and the odds are there. */
 const ready=this.time>=tr.nextAttack[team]&&!(attack&&!attack.done)&&pool.length>=3;
 if(ready){
  tr.nextAttack[team]=this.time+T.attackEvery[0]+this.random()*(T.attackEvery[1]-T.attackEvery[0]);
  /* Targets: the enemy's most forward lengths opposite us, weakest as we believe it. */
  const enemyFront=enemyHeld.filter((E     )=>{const ef=team===0?E.y:-E.y;const best=Math.max(...enemyHeld.map((x     )=>team===0?x.y:-x.y));return ef>=best-4;});
  const scored=enemyFront.map((E     )=>({E,est:this.estimateNear(picture,E,24)})).sort((a     ,b     )=>a.est.men-b.est.men||Math.abs(a.E.x-this.map.w/2)-Math.abs(b.E.x-this.map.w/2));
  const pick=scored[0];
  if(pick){
   const E=pick.E,pair=enemyFront.filter((x     )=>Math.abs(x.x-E.x)<30).slice(0,2);
   const mine=pool.reduce((s     ,q     )=>s+q.men,0);
   const odds=mine/Math.max(1,pick.est.men*2);
   if(odds>=T.attackOdds||this.stanceOf(team).key==='aggressive'){
    const byDist=pool.slice().sort((a     ,b     )=>Math.abs(a.at.x-E.x)-Math.abs(b.at.x-E.x));
    const assaulters=byDist.slice(0,2),supporter=byDist[2];
    const jump=front.slice().sort((a     ,b     )=>Math.abs(a.x-E.x)-Math.abs(b.x-E.x))[0];
    const prep=T.barrage.prep[0]+this.random()*(T.barrage.prep[1]-T.barrage.prep[0]);
    this.startBarrage(team,pair,prep);
    const keys=[];
    for(const [i,q] of assaulters.entries()){
     const target=pair[i%pair.length];
     const at=jump?jump.bays[Math.min(jump.bays.length-1,i)].stepFront[1]:q.at;
     assign(q,task('ATTACK',{x:target.x,y:target.y},{lengthId:target.id,trench:true,barrage:true,assemble:at,
      reason:'Set-piece attack on '+target.name}));keys.push(q.key);
    }
    if(supporter&&jump){assign(supporter,task('SUPPORT',this.lengthPositions(jump,face)[0]||jump,{target:{x:E.x,y:E.y},positions:this.lengthPositions(jump,face),
     reason:'Covering the attack on '+E.name+' from our line'}));keys.push(supporter.key);}
    tr.attacks[team]={name:E.name,keys,started:this.time,targets:pair.map((x     )=>x.id),done:false};
    why.push('Set-piece attack on '+E.name+' behind a '+Math.round(prep)+'-second barrage');
   }
  }
 }
 /* 4. Everybody else holds the line: exposed flanks first, then the front, a section to every four
       lengths of it — which is thin, and is what a front line was — and one section kept back in
       the support line as the reserve that counter-attacks, if there are enough to spare one. */
 const defendTargets=[...exposed,...front.filter((L     )=>!exposed.includes(L))];
 const depth=held.filter((L     )=>!defendTargets.includes(L)).sort((a     ,b     )=>forwardness(b)-forwardness(a));
 for(const q of pool.slice()){
  const r=roles[q.key];
  if(r&&r.type==='DEFEND'&&r.lengthIds&&r.lengthIds.every((id     )=>tr.lengths[id].owner===team)&&
   (r.reserve||r.lengthIds.some((id     )=>defendTargets.some(L=>L.id===id))))keep(q);
 }
 const covered=new Set(Object.values(roles).filter((r     )=>r.type==='DEFEND'&&r.lengthIds&&!r.reserve).flatMap((r     )=>r.lengthIds));
 const hasReserve=Object.values(roles).some((r     )=>r.reserve&&Object.keys(roles).some(k=>roles[k]===r&&tasks[k]===r));
 const spare=hasReserve?0:1;
 const open=defendTargets.filter(L=>!covered.has(L.id));
 const hold=(q     ,take     ,extra     )=>{
  const positions=take.flatMap((L     )=>this.lengthPositions(L,face));
  const at={x:Math.round(take.reduce((s     ,L     )=>s+L.x,0)/take.length),y:take[0].y};
  assign(q,task('DEFEND',at,{positions,lengthIds:take.map((L     )=>L.id),trench:true,...extra}));
 };
 while(open.length&&pool.length>(pool.length>=2?spare:0)){
  const q=pool.slice().sort((a     ,b     )=>Math.min(...open.map(L=>dist(L,a.at)))-Math.min(...open.map(L=>dist(L,b.at))))[0];
  open.sort((a,b)=>dist(a,q.at)-dist(b,q.at));
  const take=[open[0]];
  for(const L of open.slice(1).sort((a,b)=>Math.abs(a.x-take[0].x)-Math.abs(b.x-take[0].x)))
   if(take.length<4&&L.line===take[0].line&&L.team===take[0].team&&take.some(t=>Math.abs(L.x-t.x)<30))take.push(L);
  for(const L of take)open.splice(open.indexOf(L),1);
  hold(q,take,{reason:'Holding '+this.lengthsName(take)});
 }
 /* The reserve, in the nearest held length behind the front. */
 for(const q of pool.slice()){
  const back=depth.slice().sort((a     ,b     )=>dist(a,q.at)-dist(b,q.at))[0]||held.slice().sort((a     ,b     )=>dist(a,q.at)-dist(b,q.at))[0];
  if(!back)break;
  hold(q,[back],{reserve:true,reason:'Company reserve in '+back.name});
 }
 if(!why.length)why.push('Holding '+held.length+' lengths of trench');
};

/* ---- trench drills ------------------------------------------------------------------------------ */

/* Holding a trench: each man on a fire-step position, unless the line is being shelled, in which
   case everybody but a sentry every other bay is in the dugout — and when it lifts, everybody runs
   back up, which is the race the whole attack is built around. */
P.defendDrill=function(sec     ,men     ,contact     ,t     ,stance     ,quiet     ){
 if(!isTrench(this)||!t||!t.positions||!t.positions.length)return defendDrill.call(this,sec,men,contact,t,stance,quiet);
 const c=sec.centre||men[0];
 const shelled=this.shellingNear(sec.team,c,45,6);
 const face=this.enemyFaceFor(sec.team);
 if(shelled&&!sec.standTo){
  sec.shelter=true;
  /* Who goes where is decided once, when the shelling starts, from the section's own frontage —
     not re-decided every second from wherever the men happen to have got to. */
  if(!sec.shelterMap){
   const at=t.at||c;
   const dugs=this.trench.bays.filter((b     )=>b.dugout&&b.team===b.length.owner&&Math.abs(b.y-at.y)<8&&dist(b.dugout,at)<60).sort((a     ,b     )=>dist(a.dugout,at)-dist(b.dugout,at));
   const spots=dugs.flatMap((b     )=>b.dugout.spots);
   sec.shelterMap={};
   men.forEach((u     ,i     )=>{sec.shelterMap[u.id]=i===0&&men.length>3?{...t.positions[0],sentry:true}:spots[i]||t.positions[i%t.positions.length];});
  }
  men.forEach((u     ,i     )=>{
   const p=sec.shelterMap[u.id]||(sec.shelterMap[u.id]=t.positions[i%t.positions.length]);
   const same=u.slot&&u.slot.x===p.x&&u.slot.y===p.y;
   u.slot={x:p.x,y:p.y,posture:p.sentry?'fire':'low',pace:'run',fire:{mode:'free'},face:{x:p.x,y:p.y+face*60},
    why:p.sentry?'Sentry on the fire step through the bombardment':'In the dugout: sitting out the bombardment'};
   if(!same)u.slotMoved=true;
  });
  sec.drill='DEFEND';sec.status='UNDER BOMBARDMENT';
  return;
 }
 if(sec.shelter&&!shelled){sec.shelter=false;sec.shelterMap=null;sec.standTo=this.time+20;
  this.log?.(sec.key+' / STAND TO',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+': the shelling has lifted — up the steps and onto the fire step.');}
 if(sec.standTo&&this.time>sec.standTo)sec.standTo=null;
 const recent=contact&&this.time-contact.time<30?contact:null;
 const taken=new Set();
 const order=[...men].sort((a,b)=>(a.weapon==='MG'?-1:0)-(b.weapon==='MG'?-1:0)||a.id-b.id);
 /* Mates 6.9 (mates-section.js, mateTrenchModel): the steps given out in the men's order along the trench, so that nobody
    walks past a mate to reach his. Null when off: the nearest free step in man order, as before. */
 const steps=this.mateTrenchSteps?this.mateTrenchSteps(sec,order,t.positions):null;
 for(const u of order){
  let best=steps?steps.get(u.id)||null:null,bd=Infinity;
  if(!steps)for(const p of t.positions){const k=p.x+':'+p.y;if(taken.has(k))continue;const d=dist(u,p)+(u.slot&&u.slot.x===p.x&&u.slot.y===p.y?-6:0);if(d<bd){bd=d;best=p;}}
  const p=best||t.positions[0];taken.add(p.x+':'+p.y);
  const look=recent&&dist(recent,p)<90?recent:{x:p.x,y:p.y+face*60};
  const same=u.slot&&u.slot.x===p.x&&u.slot.y===p.y;
  u.slot={x:p.x,y:p.y,posture:'fire',pace:sec.standTo?'sprint':'run',fire:recent?{mode:'area',at:{x:recent.x,y:recent.y}}:{mode:'free'},face:look,
   forced:!!sec.standTo,why:sec.standTo?'Stand to: back up onto the fire step':recent?'On the fire step, engaging':'On the fire step, watching his front'};
  if(!same)u.slotMoved=true;
 }
 sec.drill='DEFEND';sec.status=sec.standTo?'STANDING TO':recent?'ENGAGED':'IN POSITION';
};

/* Covering fire from our own fire step onto the length being attacked, lifting when our own men
   get into it. */
const supportDrill=P.supportDrill;
P.supportDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 if(!isTrench(this)||!t||!t.positions||!t.positions.length)return supportDrill.call(this,sec,men,teams,contact,t);
 this.defendDrill(sec,men,contact,{...t,type:'DEFEND'},null,true);
 const target=t.target||t.at;
 const ours=this.units.some((u     )=>u.alive&&u.team===sec.team&&dist(u,target)<22);
 for(const u of men)if(u.slot&&!sec.shelter){u.slot.fire=ours?{mode:'free',lifted:true}:{mode:'area',at:{x:target.x+(this.random()-.5)*12,y:target.y}};
  u.slot.why=ours?'Fire lifted: our men are in their trench':'Covering fire onto their trench';}
 sec.drill='SUPPORT';sec.status=sec.shelter?'UNDER BOMBARDMENT':ours?'FIRE LIFTED':'FIRING';
 if(sec.status==='FIRING'&&!sec.fireStart)sec.fireStart=this.time;
};

/* Over the top. The assault waits in its own front line for the barrage to lift, then goes
   across in rushes and into the enemy trench, and consolidates on the far fire step. */
P.attackDrill=function(sec     ,men     ,teams     ,contact     ,t     ,style     ,stance     ){
 if(!isTrench(this)||!t||!t.trench)return attackDrill.call(this,sec,men,teams,contact,t,style,stance);
 if(!sec.phase)sec.phase='assemble';
 const L=this.trench.lengths[t.lengthId];
 if(sec.phase==='assemble'){
  const at=t.assemble||sec.centre;
  const lifted=!t.barrage||this.barrageLifted(sec.team);
  men.forEach((u     ,i     )=>{const p=this.standable({x:at.x+(i-(men.length-1)/2)*1.6,y:at.y});
   u.slot={x:p.x,y:p.y,posture:'low',pace:'run',fire:{mode:'hold'},face:L||t.at,why:'In the jumping-off trench, waiting for the barrage to lift'};if(!u.slotSet||u.slotSet.x!==p.x||u.slotSet.y!==p.y){u.slotMoved=true;u.slotSet={x:p.x,y:p.y};}});
  sec.drill='ASSEMBLE';sec.status='WAITING FOR THE LIFT';
  if(lifted&&men.every((u     )=>dist(u,u.slot)<3||this.time-sec.since>60)){
   sec.phase='cross';sec.assault={startMen:men.length,since:this.time};sec.bound=null;sec.route=null;
   this.log?.(sec.key+' / OVER THE TOP',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' is going over.');
   this.shout?.(sec,this.sectionLeader?.(sec.key)||men[0],'OVER THE TOP! GO!','flash');
  }
  return;
 }
 if(sec.phase==='cross'){
  sec.drill='ASSAULT';
  const a=sec.assault;
  if(men.length<=a.startMen*.4){sec.phase='failed';this.log?.(sec.key+' / ATTACK FAILED',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' has been stopped in no man\'s land.');return;}
  const target=L?L.bays[Math.floor(L.bays.length/2)].floor[1]||L:t.at;
  this.boundSlots(sec,teams,target,contact||target,{leg:14,pace:'sprint',timeout:7});
  for(const u of men)if(u.slot){u.slot.grenade=true;u.slot.why=u.slot.posture==='move'?'Across no man\'s land':'Down in a shell hole, firing while the others go';}
  sec.status='CROSSING';
  const inside=men.filter((u     )=>L&&this.inLength(u,L)).length;
  if(inside>=Math.ceil(men.length/2)){sec.phase='hold';sec.consolidatedAt=this.time;
   this.log?.(sec.key+' / IN THEIR TRENCH',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' is into '+L.name+'.');}
  return;
 }
 if(sec.phase==='hold'&&L){
  /* In their trench: face the way they will come back, from the step on that side. */
  const face=this.enemyFaceFor(sec.team);
  this.defendDrill(sec,men,contact,{...t,type:'DEFEND',positions:this.lengthPositions(L,face)},stance,true);
  sec.drill='CONSOLIDATE';sec.status=L.owner===sec.team?'ON OBJECTIVE':'CONSOLIDATING';
  return;
 }
 this.holdDrill(sec,men,contact,'The attack failed: in shell holes short of their wire');
 sec.status='ASSAULT FAILED';
};

/* Bombing along a trench. The party moves up to the corner of the traverse; the bomber throws over
   it into the next bay; after the burst the first two go round the corner, and if the bay is
   clear everybody follows. Then the next traverse. */
P.clearDrill=function(sec     ,men     ,teams     ,contact     ,t     ){
 const tr=this.trench;
 if(!tr){this.holdDrill(sec,men,contact,'Holding');return;}
 const line=tr.bays.filter((b     )=>b.team===t.trenchTeam&&b.line===t.line).sort((a     ,b     )=>a.k-b.k);
 const L=tr.lengths[t.lengthId];
 const bayOf=(u     )=>line.find((b     )=>u.x>=b.x0-1&&u.x<=b.x1+1&&Math.abs(u.y-b.y)<3.2);
 if(!sec.clear){
  /* Start from the nearest bay of ours on that line. */
  const start=line.filter((b     )=>b.length.owner===sec.team).sort((a     ,b     )=>Math.abs(a.centre.x-t.from.x)-Math.abs(b.centre.x-t.from.x))[0]||line[0];
  sec.clear={k:start.k,phase:'approach',since:this.time,thrown:0};
 }
 const C=sec.clear;
 const here=line.find((b     )=>b.k===C.k),next=line.find((b     )=>b.k===C.k+t.dir);
 const endReached=!next||L&&!L.bays.includes(next)&&L.bays.includes(here)&&L.owner===sec.team;
 if(endReached||L&&L.owner===sec.team&&!L.contested){
  const face=this.enemyFaceFor(sec.team);
  this.defendDrill(sec,men,contact,{...t,type:'DEFEND',positions:L?this.lengthPositions(L,face):here.stepFront},null,true);
  sec.drill='CONSOLIDATE';sec.status='CLEARED';return;
 }
 const corner=here.passage&&t.dir>0?here.passage:next&&next.passage&&t.dir<0?next.passage:{x:Math.round((here.centre.x+next.centre.x)/2),y:here.y-here.enemySide*2};
 /* The bomber is picked once for each traverse and kept: the man with bombs nearest it, the one with
    most of them if it is close. Picked by count alone, a draft that had just come up the communication
    trench with a full bag was made the bomber a hundred metres from the traverse, and the party at it
    waited for him (Combined Arms 3.0 — once the men beyond the traverse fired back over it, the party
    that got there was not the one it had set off as). */
 let bomber=C.bomber!=null?this.unitById(C.bomber):null;
 if(!bomber||!men.includes(bomber)||!(bomber.grenades>0)){
  bomber=men.filter((u     )=>u.grenades>0).sort((a     ,b     )=>Math.round(dist(a,corner)/3)-Math.round(dist(b,corner)/3)||(b.grenades||0)-(a.grenades||0)||a.id-b.id)[0]||null;
  C.bomber=bomber?bomber.id:null;
 }
 const lead=[...men].sort((a,b)=>((b===bomber)       )-((a===bomber)       )||(b.grenades||0)-(a.grenades||0)||a.id-b.id);
 const suspected=next.length.owner!==sec.team||this.sectionPicture(sec.key).some((r     )=>this.time-r.time<20&&r.x>=next.x0-1&&r.x<=next.x1+1&&Math.abs(r.y-next.y)<4);
 const put=(u     ,p     ,why     ,pace     ,posture     ,fire      )=>{const s=u.slot;u.slot={x:p.x,y:p.y,posture:posture||'fire',pace:pace||'run',fire:fire||{mode:'free'},face:next.centre,why};if(!s||s.x!==p.x||s.y!==p.y)u.slotMoved=true;};
 /* The men at the corner are the ones with the bombs, the one with the most first: in section order, a
    party that had thrown some of its grenades on the way up had its bomber at the back of the bay, three
    metres short of the traverse he was to bomb over, and waited there (Combined Arms 3.0). */
 if(C.phase==='approach'){
  lead.forEach((u,i)=>{const p=i<3?corner:here.floor[Math.min(here.floor.length-1,i)];put(u,p,i<3?'At the corner of the traverse':'Behind the bombers',u.dist>30?'run':'run','crouch');});
  /* Ready when the bomber is at the corner: the bomb does not wait for the men behind him. */
  if((bomber?dist(bomber,corner)<2.5:lead.slice(0,Math.min(3,lead.length)).every(u=>dist(u,corner)<2.5))||this.time-C.since>30){C.phase=suspected&&bomber?'bomb':'rush';C.since=this.time;}
  sec.status='BOMBING: CLOSING ON THE TRAVERSE';
 }else if(C.phase==='bomb'){
  lead.forEach((u,i)=>put(u,i<3?corner:here.floor[Math.min(here.floor.length-1,i)],'Waiting for the bomb','walk','crouch'));
  if(!C.threw&&bomber&&dist(bomber,corner)<3){
   const aim=next.floor[Math.floor(next.floor.length/2)]||next.centre;
   if(this.throwGrenade(bomber,aim)){C.threw=this.time;C.thrown++;bomber.intent='Bombing: grenade over the traverse';}
   else C.threw=this.time-3;
  }
  /* Kit 6.7.3: the count is from the bomb leaving his hand, not from his reaching for it (kit.js: out and the pin pulled
     first); counted from the reach, the rush went round before its own bomb */
  if(C.threw&&bomber&&this.grenadeInHand&&this.grenadeInHand(bomber))C.threw=this.time;
  if(C.threw&&this.time-C.threw>5.2){C.phase='rush';C.since=this.time;C.threw=null;}
  if(!bomber){C.phase='rush';C.since=this.time;}
  sec.status='BOMBING: GRENADE OVER THE TRAVERSE';
 }else if(C.phase==='rush'){
  men.forEach((u     ,i     )=>{const spots=next.floor.concat(next.stepFront);put(u,i<2?spots[i%spots.length]:i<4?corner:here.floor[Math.min(here.floor.length-1,i)],
   i<2?'Round the corner into the next bay':'Following the bombers up','sprint',i<2?'move':'crouch');if(i<2&&u.slot)u.slot.forced=true;});
  const inBay=men.filter((u     )=>{const b=bayOf(u);return b&&b.k===next.k;});
  const enemyInBay=men.some((u     )=>(u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&e.alive&&!e.incapacitated&&e.x>=next.x0-1&&e.x<=next.x1+1&&Math.abs(e.y-next.y)<3.5;}));
  if(inBay.length>=Math.min(2,men.length)&&!enemyInBay){C.k=next.k;C.phase='approach';C.since=this.time;C.bomber=null;}
  else if(this.time-C.since>14){
   /* Held at the corner. Another bomb if anybody has one; if nobody does, the party blocks the
      trench where it is and says so, and the company decides what happens next. */
   if(bomber){C.phase='bomb';C.since=this.time;}
   else{C.blocked=true;}
  }
  sec.status=C.blocked?'BLOCKED':'BOMBING: INTO THE NEXT BAY';
  if(C.blocked){const face=this.enemyFaceFor(sec.team);
   this.defendDrill(sec,men,contact,{...t,type:'DEFEND',positions:here.stepFront.concat(here.floor)},null,true);sec.status='BLOCKED';}
 }
 sec.drill='CLEAR';
};

/* ---- the clock ------------------------------------------------------------------------------------ */

P.trenchDrafts=function(){
 const T=TRENCH,tr=this.trench;
 for(const team of [0,1]){
  if(this.time<tr.draftAt[team])continue;
  tr.draftAt[team]=this.time+T.draft[0]+this.random()*(T.draft[1]-T.draft[0]);
  if(tr.pool[team]<=0)continue;
  /* Up the communication trench from the rear, to the weakest section. */
  const secs=this.squads.filter((q     )=>q.team===team&&!q.destroyed).map((q     )=>({q,n:this.units.filter((u     )=>u.alive&&u.squad===q.key).length})).filter((s     )=>s.n>0).sort((a     ,b     )=>a.n-b.n);
  if(!secs.length)continue;
  const n=Math.min(T.draftSize,tr.pool[team]);tr.pool[team]-=n;
  const comm=this.cuts.filter((c     )=>c.kind==='comm'&&c.team===team).sort((a     ,b     )=>team===0?b.y1-a.y1:a.y0-b.y0)[0];
  for(let i=0;i<n;i++){
   const p=comm?this.standable({x:(comm.x0+comm.x1)/2,y:team===0?comm.y1-1-i:comm.y0+1+i}):{x:this.map.w/2,y:team===0?this.map.h-4:4};
   const u=this.newInfantry(team,this.random()<.2?'MG':'RIFLE',secs[0].q.key,p);u.posture='crouch';
  }
  if(team===0)this.log('DRAFT',n+' men have come up the communication trench and joined '+(this.squadCallsign?this.squadCallsign(secs[0].q.key):secs[0].q.key)+'. '+tr.pool[0]+' more in the depot.');
 }
};
/* Defensive fire: a side that sees men in no man's land coming at it calls its guns down on them. */
P.trenchSOS=function(){
 const T=TRENCH,tr=this.trench;
 for(const team of [0,1]){
  if(this.time<(tr.sosAt?.[team]||0))continue;
  const reports=this.picture(team).filter((r     )=>this.time-r.time<6&&r.y>TRENCH.lines[1][0]+8&&r.y<TRENCH.lines[0][0]-8);
  if(reports.length<3)continue;
  (tr.sosAt??=[0,0])[team]=this.time+90;
  const mass=this.contactMass(reports);
  if(!mass)continue;
  const span=T.barrage.sos[0]+this.random()*(T.barrage.sos[1]-T.barrage.sos[0]);
  (tr.sos??=[null,null])[team]={targets:[{x:mass.x,y:mass.y,x0:mass.x-18,x1:mass.x+18}],until:this.time+span,next:this.time+4,kind:'mortar',started:this.time,sos:true};
  this.log(team===0?'SOS FIRE':'ENEMY SOS FIRE',team===0?'Men in no man\'s land: the mortars are firing on them.':'Their guns have come down on no man\'s land.');
 }
};

P.setup=function(){
 setup.call(this);
 if(!isTrench(this))return;
 /* A route along a zig-zag trench is long and mostly sideways: the ordinary search runs out of
    budget before it finds one, and a man with no route stands in the open. */
 this.pathBudget=40000;this.pathWeight=1.35;
 this.setupTrench();
};
P.step=function(dt     ){
 if(this.result&&isTrench(this))return;
 step.call(this,dt);
 if(!isTrench(this)||!this.trench||this.result)return;
 if(this.tick%15===0)this.updateLengths(.5);
 this.stepBarrages();
 if(this.tick%30===0){this.trenchDrafts();this.trenchSOS();}
};
P.resolveObjectives=function(dt     ){
 if(!isTrench(this)||!this.trench)return resolve.call(this,dt);
 const tr=this.trench;
 const reserve=(team     )=>tr.lengths.filter((L     )=>L.team===team&&L.line===2);
 const broken=(team     )=>{const r=reserve(team);return r.filter((L     )=>L.owner!==team).length>=Math.ceil(r.length*.5);};
 const score=[this.trenchScore(0),this.trenchScore(1)];
 const total=tr.lengths.filter((L     )=>L.team===1).reduce((s     ,L     )=>s+[1,2,4][L.line],0);
 this.capture=clamp(score[0]/total,0,1);
 this.sectorScore=score;
 const alive=[0,1].map(t=>this.units.some((u     )=>u.alive&&u.team===t));
 if(broken(1)){this.result='VICTORY';this.endReason='Their reserve line is ours: the position is broken';}
 else if(broken(0)){this.result='DEFEAT';this.endReason='They are through our reserve line';}
 else if(!alive[1]){this.result='VICTORY';this.endReason='Their garrison is gone';}
 else if(!alive[0]){this.result='DEFEAT';this.endReason='Our garrison is gone';}
 else if(this.time>=this.operationLimit){
  this.result=score[0]>score[1]?'VICTORY':score[0]<score[1]?'DEFEAT':'DRAW';
  this.endReason='The day is over: '+score[0]+' against '+score[1]+' in trench taken';
 }
};

/* What the interface shows. */
P.trenchStatus=function(){
 if(!isTrench(this)||!this.trench)return null;
 const tr=this.trench;
 const lines=[0,1].map(team=>[0,1,2].map(line=>{const ls=tr.lengths.filter((L     )=>L.team===team&&L.line===line);
  return{held:ls.filter((L     )=>L.owner===team).length,lost:ls.filter((L     )=>L.owner!==team).length,contested:ls.filter((L     )=>L.contested).length,total:ls.length};}));
 return{lengths:tr.lengths.map((L     )=>({id:L.id,team:L.team,line:L.line,owner:L.owner,contested:L.contested,x:L.x,y:L.y,x0:L.x0,x1:L.x1,name:L.name})),
  lines,score:[this.trenchScore(0),this.trenchScore(1)],
  barrage:[0,1].map(t=>tr.barrage[t]&&this.time<tr.barrage[t].until?Math.ceil(tr.barrage[t].until-this.time):0),
  attack:[0,1].map(t=>tr.attacks[t]&&!tr.attacks[t].done?tr.attacks[t].name:null),
  pool:tr.pool.slice(),
  defenders:this.units.filter((u     )=>u.alive&&u.team===0).length,attackers:this.units.filter((u     )=>u.alive&&u.team===1).length};
};
})();
