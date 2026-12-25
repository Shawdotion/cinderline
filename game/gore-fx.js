/* GENERATED from src/gore-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What a round does to a wall, and what a shell does to a man.

   Three things the battlefield never showed, all of them presentation, none of them able to
   move anything the simulation reads:

   IMPACTS. A round that strikes masonry leaves a pock mark where it struck, throws chips of
   whatever the wall is made of on ballistic arcs, and raises a puff of that material's dust.
   Timber splinters. Sandbags spit sand. Steel sparks. Armour rings and sparks. The ground takes
   rounds as well, and throws up earth or snow. How much of each is the round's energy — a
   cube-root scale, so a .50 visibly does more than a 5.56 without a 5.56 doing nothing.

   DESTRUCTION. A section of wall that fails comes down as masonry, and the rubble stays where it
   fell. A vehicle whose magazine goes up loses its turret, which goes up and comes down.

   WHAT A SHELL DOES TO A MAN. bodies.js is right that a rifle bullet does not knock a man down,
   and it is right for the same arithmetic that says a shell landing at his feet takes him apart:
   the momentum of a fragment is grams times kilometres a second, and at half a metre from a
   mortar bomb there are a great many of them. So gibs come from BLAST DISTANCE and CHARGE —
   within about half a metre of a grenade, a metre and a half of a heavy shell — and from very
   heavy rounds, above the energy bodies.js already treats as disruptive: a .50 or a cannon round
   takes a limb or a head. Never from a rifle round. And only to a man the simulation has put
   down: a limb lying beside a man still standing would be the renderer contradicting the model.

   `Gore` is a setting. RESTRAINED keeps to UPDATE-BLOOD-RESTRAINT.md: no gibs short of a man at
   the burst itself, no splash on walls. FULL is the default the player asked for. OFF draws
   none of it. None of the three changes a wound, a death, a fall or anybody's position.

   Randomness is this file's own, seeded from where and when each event happened, so a replay
   throws the same chips the same way. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderSim)return;
const {Simulation:S}=CinderSim,P=S.prototype;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- setting ---------------------------------------------------------------------------------- */
let gore='full';
try{gore=localStorage.getItem('cinderline.gore')||'full';}catch(e){}
const LEVELS=['full','restrained','off'];

/* ---- simulation → presentation ----------------------------------------------------------------

   Watched at the battle's outlet (outlet.js; One way 7.247: these were wrappers, put on once the page had loaded so as
   to be outermost, which the outlet now is). Each records what happened as the battle's call ends; a hull's strike and a
   burst take what they need as the call begins (the round as it met the plate, the men standing in it). They never call
   back into the simulation, never draw from its random stream, never write to anything it owns. */
const queue       =[];
function emit(sim     ,e     ){if(queue.length<3000){e.sim=sim;e.t=sim.time;queue.push(e);}}
const OUT=S.outlet,HAS=(k     )=>typeof P[k]==='function';
if(OUT&&HAS('recordSurfaceImpact'))OUT.watch('recordSurfaceImpact',{after(sim     ,a     ,r     ,_     ,threw     ){
 if(threw)return;
 const o=a[0],p=a[1],h=a[2];
 emit(sim,{type:'wall',x:p.x,y:p.y,z:p.z,axis:h.axis,nx:h.nx,ny:h.ny,vx:p.vx,vy:p.vy,vz:p.vz,energy:p.energy||0,material:o.material,kind:p.kind,o,p,part:h.part});
}});
/* (Crisp strikes) every round the battle's step ends, read off the step itself: a round fired into the ground a few
   metres off lives less than a frame, and the frames' own count (what was in the air last frame and is not now) never
   saw it land */
if(OUT&&HAS('updateProjectiles'))OUT.watch('updateProjectiles',{
 before(sim     ){return sim.projectiles;},
 after(sim     ,a     ,r     ,before     ,threw     ){
  if(threw)return;
  if(before&&before.length){const now=new Set(sim.projectiles);for(const p of before)if(!now.has(p))emit(sim,{type:'ended',p,x:p.x,y:p.y,z:p.z});}
 }});
if(OUT&&HAS('vehicleImpact'))OUT.watch('vehicleImpact',{
 /* (Both sides) the round as it met the plate, and where on the hull (hull-plan.ts hullHit: the solid, the point in the
    hull's frame, the face's normal) and how the hull and its turret stood: a ricochet turns the round in the call */
 before(sim     ,a     ){
  const v=a[0],p=a[1],h=a[2];
  return{vx:p.vx,vy:p.vy,vz:p.vz,E:p.energy||0,at:h&&h.lf!=null&&h.solid?{lf:h.lf,lr:h.lr,lz:h.lz,solid:h.solid,nx:h.nx,ny:h.ny,nz:h.nz}:null,
   ang:v.angle||0,ta:v.turretAngle};
 },
 after(sim     ,a     ,r     ,k     ,threw     ){
  if(threw||!k)return;
  const v=a[0],p=a[1];
  emit(sim,{type:'armour',x:p.x,y:p.y,z:p.z,vx:k.vx,vy:k.vy,vz:k.vz,energy:k.E,kind:p.kind,v,p,at:k.at,ang:k.ang,ta:k.ta,
   outcome:r&&r.outcome,cookoff:!!(r&&r.effects&&r.effects.includes('ammunition detonated'))});
 }});
if(OUT&&HAS('applyProjectileHit'))OUT.watch('applyProjectileHit',{after(sim     ,a     ,r     ,_     ,threw     ){
 if(threw)return;
 const u=a[0],p=a[1];
 /* A marking round on the depot's exercise (mode-exercise.js) leaves paint, not a wound; and a drill's
    figure (drills.js) is a board, which takes a hole (drill-fx.js). */
 if(p&&p.training||u&&u.drillTarget)return;
 const imp=u.lastImpulse&&u.lastImpulse.time===sim.time?u.lastImpulse:null;
 /* (Which side 7.238) the side of him the round met: the wound's own (an arm's or a leg's, injuries.ts; one of the
    infected's, zbody.ts hitPart), else the battle's rule on its point (wounds.ts sideOn), as for a man already dead */
 let side=null;const W=u.wounds;if(W)for(let i=W.length-1;i>=0&&W[i].time===sim.time;i--)if(W[i].side){side=W[i].side;break;}
 const zp=u.zb&&u.zb.lastPart;if(!side&&zp&&zp.time===sim.time&&zp.side)side=zp.side==='l'?'L':'R';
 if(!side&&sim.sideOn&&p.x!=null&&p.y!=null)side=sim.sideOn(u,p.x,p.y);
 emit(sim,{type:'flesh',u,x:p.x,y:p.y,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz,energy:p.energy||0,
  deposited:imp?imp.energy:0,region:imp?imp.region:null,side,kind:p.kind,p});
}});
if(OUT&&HAS('blast'))OUT.watch('blast',{
 before(sim     ,a     ){
  const p=a[0],k=p.blastScale||1,reach=5*k,near=[];
  for(const u of sim.units)if(u.alive&&!u.editorRemoved&&Math.hypot(u.x-p.x,u.y-p.y)<reach)near.push(u);
  return{k,near};
 },
 after(sim     ,a     ,r     ,t     ,threw     ){
  if(threw||!t)return;
  const p=a[0];
  emit(sim,{type:'blast',x:p.x,y:p.y,z:p.z,k:t.k,victims:t.near.map((u     )=>({u,d:Math.hypot(u.x-p.x,u.y-p.y),killed:!u.alive}))});
 }});

/* ---- presentation randomness ------------------------------------------------------------------ */
let seed=1;
function reseed(...v       ){let h=0x9e3779b9;for(const x of v)h=Math.imul(h^Math.round(x*97),2654435761)>>>0;seed=h||1;}
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function rr(a     ,b     ){return a+rnd()*(b-a);}

/* ---- state ------------------------------------------------------------------------------------- */
const CHUNK_CAP=2600,MOTE_CAP=2400,SPARK_CAP=900,MARK_CAP=1600,WALL_CAP=3200;
let chunks       =[],motes       =[],sparks       =[],marks       =[],wallMarks       =[],wallDirty=true;
const SPD=window.CinderSim&&CinderSim.Simulation?(CinderSim.Simulation.speedDraw||(CinderSim.Simulation.speedDraw={on:true})):{on:false};
let simRef     =null,lastObjects=new Map(),lastVehicles=new Map(),projectiles     =new Set(),wallHit=new WeakSet(),fallsAt     =null;
const pendingGibs=new Map();                 // unit → {spec, until}
const vstate=new WeakMap();                  // vehicle → {turretOff, burning, smokeAt}
let API     =null;

function reset(sim     ){
 simRef=sim;chunks=[];motes=[];sparks=[];marks=[];wallMarks=[];wallDirty=true;strokeSeq=0;strokeRoots=[];
 lastObjects=new Map();lastVehicles=new Map();projectiles=new Set();pendingGibs.clear();
 /* (Clear air 7.174) where the battle's record of falls is up to as this battle is first drawn */
 fallsAt=sim&&sim.fallsMark?sim.fallsMark():null;
 queue.length=0;
}
/* (Already fought 7.407) The battle's clock was taken somewhere else (fought-play.ts: a fought battle wound on or back). What was
   in the air belongs to the moment left; what lies on the ground or a wall stays if it was there by now; and what came down or
   was wrecked meanwhile is not news (update, below, would throw all of it up at once). */
addEventListener('cinder:moment',(e     )=>{
 const s=e.detail&&e.detail.sim;if(!s||s!==simRef)return;
 const t=s.time,then=(m     )=>!(m.born>t),n=wallMarks.length;
 chunks=[];motes=[];sparks=[];queue.length=0;pendingGibs.clear();marks=marks.filter(then);wallMarks=wallMarks.filter(then);if(wallMarks.length!==n)wallDirty=true;
 projectiles=new Set(s.projectiles);fallsAt=s.fallsMark?s.fallsMark():null;lastObjects=new Map();lastVehicles=new Map();
 for(const v of s.vehicles||[])lastVehicles.set(v,v.hp>0&&!v.destroyed);
});

/* ---- material --------------------------------------------------------------------------------- */
function palette(){return (typeof sim!=='undefined'&&sim.palette&&sim.palette())||{};}
function hexRGB(h     ){const n=parseInt((h||'#888888').slice(1,7),16);return[(n>>16)&255,(n>>8)&255,n&255];}
function material(name     )     {const M     =materialOf(name);M.name=name;return M;}
function materialOf(name     ){
 const P=palette();
 const mas=(P.masonry||['#8d9297','#858b91','#989b9c','#7c858f']).map(hexRGB);
 const bag=(P.sandbag||['#9b9c94','#92978f','#a0a29b']).map(hexRGB);
 const timber=hexRGB(P.timber||'#8d8068');
 switch(name){
  case'brick':case'veneer':return{chip:mas,dust:[mas[0][0]*1.1,mas[0][1]*1.05,mas[0][2]],hole:[60,48,40],chips:1,splinter:false,spark:0};
  case'concrete':return{chip:mas,dust:[200,200,196],hole:[74,76,74],chips:1,splinter:false,spark:.12};
  case'sand':return{chip:bag,dust:[196,184,150],hole:[96,90,72],chips:.25,splinter:false,spark:0};
  case'wood':return{chip:[timber,[timber[0]*.8,timber[1]*.8,timber[2]*.8]],dust:[182,160,120],hole:[52,44,32],chips:.8,splinter:true,spark:0};
  case'steel':return{chip:[[90,98,100]],dust:[150,150,150],hole:[40,44,46],chips:.15,splinter:false,spark:1};
  /* (Crisp strikes) a sheet throws a little fibre, not stone; a pane its glass */
  case'canvas':case'paper':return{chip:[],dust:[228,222,206],hole:[40,40,40],chips:0,splinter:false,spark:0,puff:.3};
  case'glass':case'laminate':return{chip:[[214,228,236],[190,210,222]],dust:[230,236,240],hole:[50,56,60],chips:1.4,splinter:true,spark:0,puff:.4};
  /* (Clean edges) a stud wall's board: gypsum crumbs and its white dust */
  case'frame':return{chip:[[226,222,214],[208,204,196]],dust:[232,230,224],hole:[60,58,54],chips:.5,splinter:false,spark:0,puff:.8};
  default:return{chip:mas,dust:[190,188,182],hole:[70,70,70],chips:.8,splinter:false,spark:0};
 }
}
function groundMaterial(){
 const P=palette();
 const snow=!!P.snowCover||!P.ground;
 const g=hexRGB(P.ground||'#e8ecef');
 return{dust:snow?[236,240,244]:[Math.min(255,g[0]*.95),Math.min(255,g[1]*.92),Math.min(255,g[2]*.85)],
  chip:[[g[0]*.72,g[1]*.7,g[2]*.66]],mark:snow?[120,126,132]:[g[0]*.55,g[1]*.52,g[2]*.48],ground:snow?[236,240,244]:g,snow};
}

/* ---- spawning ----------------------------------------------------------------------------------- */
function mote(o     ){if(motes.length<MOTE_CAP)motes.push(Object.assign({age:0,drag:1.2,buoy:0,grav:0,squash:1,kind:0,a0:.5,rot:rnd()*6.28,vx:0,vy:0,vz:0},o));}
/* (Sparks) the page's one kind of spark is sparks.ts's: a single one is a jet of one, exactly along its way */
const ST=()     =>{const X=(window       ).CinderStrikes;return X&&X.on()?X:null;},tracers=()     =>(window       ).CinderTracers;
/* a plasma bolt's strike, which boils what it meets and does not break it: plasma-fx.ts */
const PX=(p     )     =>{if(!p||!p.plasma)return null;const X=(window       ).CinderPlasmaFX;return X&&X.on()?X:null;};
/* the moment it struck, inside the step: how long the round took to get there from where the step found it */
const bornAt=(e     )=>{const p=e.p,s=simRef&&simRef.stepSeconds||1/60,v=e.vx!=null?Math.hypot(e.vx,e.vy,e.vz):p?Math.hypot(p.vx,p.vy,p.vz):0;
 if(!p||p.px==null||!(v>1))return e.t;return e.t-s+Math.min(s,Math.hypot(e.x-p.px,e.y-p.py,e.z-p.pz)/v);};
const flameOf=(p     )=>{const T=tracers();return T&&T.flame?T.flame(p):null;};
/* (Sparks) when the strike now being played was: its mark is on the wall from then, as its sparks are, and not from the end of the step
   it came in, which the picture has not reached yet (a hole was there a picture before the round) */
let struckAt     =null;
const since=()=>struckAt!=null?struckAt:simRef?simRef.time:0;
function spark(x     ,y     ,z     ,vx     ,vy     ,vz     ,life     ){
 if(ST()){const S=(window       ).CinderSparks,v=Math.hypot(vx,vy,vz)||1e-3,g=simRef&&simRef.heightAt?simRef.heightAt(x,y)||0:0;
  S.hot({x,y,z,t:simRef?simRef.time:0,ax:vx/v,ay:vy/v,az:vz/v,cone:0,n:1,v,least:1,L:4,T:2350,burn:life*.45,cool:life*.5,light:4,size:.0034,bounce:.4,floor:{nx:0,ny:0,h:Math.max(.02,z-g)}});return;}
 if(sparks.length<SPARK_CAP)sparks.push({x,y,z,vx,vy,vz,life,age:0});}
function chunk(o     ){
 if(chunks.length>=CHUNK_CAP){
  // Evict the oldest settled piece; if none has settled, drop the new one.
  const i     =chunks.findIndex(c=>c.settled&&!c.keep);
  if(i<0)return null;chunks.splice(i       ,1);
 }
 const a=rnd()*6.28,b=rnd()*6.28;
 const c=Object.assign({qx:Math.sin(a/2)*Math.cos(b),qy:Math.sin(a/2)*Math.sin(b),qz:0,qw:Math.cos(a/2),
  wx:rr(-12,12),wy:rr(-12,12),wz:rr(-12,12),bounces:0,settled:false,age:0,life:1e9},o);
 chunks.push(c);return c;
}
function groundMark(x     ,y     ,r     ,angle     ,rgb     ,alpha     ,kind     ,life      ){
 if(marks.length>=MARK_CAP)marks.shift();
 // The ground does not move, so its height is taken once rather than every frame.
 const z     =simRef&&simRef.heightAt?simRef.heightAt(x,y):0;
 marks.push({x,y,z,r,angle,rgb,alpha,kind:kind||0,born:since(),life:life||1e9,seed:rnd()});
}
/* (Crisp strikes) a strike's own mark on a face (strike-marks.ts mark): laid along the round's line, kind 9 */
function wallStrike(x     ,y     ,z     ,mk     ,rgb     ,o     ){
 if(wallMarks.length>=WALL_CAP)wallMarks.shift();
 wallMarks.push({x,y,z,kind:9,born:since(),o,rgb,alpha:1,size:mk.su,sv:mk.sv,ux:mk.u[0],uy:mk.u[1],uz:mk.u[2],nx3:mk.n[0],ny3:mk.n[1],nz3:mk.n[2],seed:mk.seed,p3:mk.p3,p4:mk.p4,clip:mk.clip||null});
 wallDirty=true;
}
function wallMark(x     ,y     ,z     ,axis     ,sign     ,size     ,rgb     ,alpha     ,kind     ,o     ,nx      ,ny      ){
 if(wallMarks.length>=WALL_CAP)wallMarks.shift();
 /* (Walls at any angle 7.67) on a turned face: its own outward normal, nx, ny */
 wallMarks.push({x,y,z,axis,sign,size,rgb,alpha,kind,born:since(),o,seed:rnd(),rot:rnd()*6.28,nx,ny});
 wallDirty=true;
}

/* Dust out of a face, along its normal and a little along the round (back along it where it went in, along = -0.3; on
   with it where it came out, 0.6), and chips. */
function faceDebris(e     ,x        ,y        ,z        ,n          ,M     ,s        ,frag         ,along        ){
 /* (Sparks) thrown as what it is made of breaks (strikes.ts): its dust, its chips, its sparks, its splinters */
 const X=ST(),B=PX(e.p);
 if(B){if(!(along>0))B.face({x,y,z,t:bornAt(e),n,v:[e.vx,e.vy,e.vz],E:e.energy,kind:M.name,dust:M.dust,chip:M.chip,wall:e.axis!=='z',gas:e.p.gas});return;}
 if(X){X.face({x,y,z,t:bornAt(e),n,v:[e.vx,e.vy,e.vz],s,kind:M.name,dust:M.dust,chip:M.chip,frag,out:along>0,wall:e.axis!=='z',flame:flameOf(e.p)});return;}
 const speed=Math.hypot(e.vx,e.vy,e.vz)||1;
 const puffs=frag?1:Math.round(1+s*1.5);
 for(let i=0;i<puffs;i++){
  const v=rr(.4,1.4)*(.6+s*.3);
  mote({x:x+n[0]*.05,y:y+n[1]*.05,z:z+n[2]*.05,vx:n[0]*v+along*e.vx/speed+rr(-.3,.3),vy:n[1]*v+along*e.vy/speed+rr(-.3,.3),vz:n[2]*v+rr(0,.5),
   r0:(.04*s+.03)*(M.puff||1),r1:(rr(.18,.34)*s+.1)*(M.puff||1),life:rr(.7,1.5)*(.7+s*.2),rgb:M.dust,a0:rr(.45,.7),drag:2.4,buoy:.25,kind:0});
 }
 // Chips.
 const count=Math.round((frag?rr(0,1.5):rr(2,5)*s)*M.chips);
 for(let i=0;i<count;i++){
  const v=rr(2,6)*(.7+s*.25);
  const rgb=M.chip[Math.floor(rnd()*M.chip.length)];
  const sz=M.splinter?[rr(.02,.04),rr(.08,.18),rr(.01,.02)]:[rr(.02,.06)*Math.sqrt(s),rr(.02,.05)*Math.sqrt(s),rr(.015,.04)*Math.sqrt(s)];
  chunk({x:x+n[0]*.04,y:y+n[1]*.04,z:z+n[2]*.04,vx:n[0]*v+rr(-1.6,1.6),vy:n[1]*v+rr(-1.6,1.6),vz:n[2]*v+rr(.5,3),
   w:sz[0],d:sz[1],h:sz[2],rgb,life:rr(6,14)});
 }
}
/* A round into a wall. */
function wallImpact(e     ){
 reseed(e.x,e.y,e.z,e.t);
 let M=material(e.material);
 const frag=e.kind==='fragment';
 const s=clamp(Math.cbrt(Math.max(1,e.energy)/1700),.35,4);
 const n=[0,0,0];if(e.nx!==undefined&&e.axis!=='z'){n[0]=e.nx;n[1]=e.ny;}else n[e.axis==='x'?0:e.axis==='y'?1:2]=-Math.sign(e.axis==='x'?e.vx:e.axis==='y'?e.vy:e.vz)||1;   // (Walls at any angle) a turned face's own normal
 /* (Crisp strikes) the strike's own mark (strike-marks.ts): its size from the round and the face (a 5.56's hole in a
    sheet 5 mm, its crater in concrete 4 cm), laid along the round's line, its grain this strike's; it was one masonry
    pock for every face, a bruise five to fifteen centimetres across spun to a random angle. Not on the fixtures drawn as
    something other than their collision box (a boulder's box is not its surface, and the mark would hang in the air),
    nor on a range's targets, which move and keep their marks on their own faces (range-targets.ts, gl-range.ts). */
 const SMk=(window       ).CinderStrikeMarks;
 if((e.axis!=='z'||e.z>.3)&&!(e.o&&(e.o.fixture==='boulder'||e.o.fixture==='hedgehog'||e.o.rtMark))){
  const through=!!(e.p&&e.p.ignored instanceof Set&&e.o&&e.p.ignored.has(e.o.id)),vel=[e.vx,e.vy,e.vz];
  /* (Clean edges) what this face of it is made of: a stud wall's boards outside and its board in (strike-marks.ts faceMaterial) */
  const fm=SMk&&SMk.faceMaterial?SMk.faceMaterial(e.o,e.material,n):e.material;
  if(fm!==e.material)M=material(fm);   // and what it throws
  const mk=SMk?SMk.mark(simRef,e.p,fm,n,e.energy,through,e.x,e.y,e.z,e.t,vel):null;
  /* (Clean edges) cut where its face ends (strike-marks.ts clip): a crater on a corner was drawn half in the air */
  if(mk){if(SMk.clip)SMk.clip(simRef,e.o,e.x,e.y,e.z,mk,e.part);wallStrike(e.x,e.y,e.z,mk,mk.kind==='masonry'||mk.kind==='fill'?M.dust:mk.rgb,e.o);}
  else if(!SMk)wallMark(e.x,e.y,e.z,e.axis,n[0]+n[1]+n[2],(frag?.035:.055)*Math.sqrt(s)+.02,M.hole,.92,3,e.o,e.axis!=='z'?e.nx:undefined,e.axis!=='z'?e.ny:undefined);
  /* (Clean edges) THE WAY OUT. A round through a thing leaves it by its far face, on its own line (strike-marks.ts
     exitOf: where that line leaves the thing's box), and that face shows it: a sheet its hole without the wipe, board its
     paper torn out, timber blown out, masonry the plug the round pushed off its back (exitMark), with what that throws
     flying on with the round. Not by its foot into the ground, nor out of a trunk (a tree, a log, a stump is drawn round
     in its square box: a mark on the box's far face would stand off the bark). */
  const round=e.o&&(e.o.fixture==='tree'||e.o.fixture==='log'||e.o.fixture==='stump');
  if(mk&&through&&SMk.exitOf&&!round){
   const sp=Math.hypot(e.vx,e.vy,e.vz)||1,X=SMk.exitOf(simRef,e.o,e.x,e.y,e.z,[e.vx/sp,e.vy/sp,e.vz/sp],e.part);
   /* (out by its underside only from a part off the ground: a table's top) */
   const xf=X&&SMk.faceMaterial?SMk.faceMaterial(e.o,e.material,X.n):e.material;
   const xm=X&&!(X.k===2&&X.sn<0&&e.part==null)&&X.z>(simRef&&simRef.heightAt?simRef.heightAt(X.x,X.y):0)+.02?SMk.exitMark(simRef,e.p,xf,X.n,e.energy,X.T,mk.depth||0,X.x,X.y,X.z,e.t,vel):null;
   if(xm){
    const MX=material(xm.kind==='board'?'frame':xf);
    SMk.clip(simRef,e.o,X.x,X.y,X.z,xm,e.part);
    wallStrike(X.x,X.y,X.z,xm,xm.kind==='masonry'||xm.kind==='fill'?MX.dust:xm.rgb,e.o);
    faceDebris(e,X.x,X.y,X.z,xm.n,MX,s,frag,.6);
   }
  }
 }
 faceDebris(e,e.x,e.y,e.z,n,M,s,frag,-.3);
 if(!ST()&&rnd()<M.spark+(e.energy>8000?.4:0))for(let i=0;i<Math.round(rr(2,6)*s);i++){
  const v=rr(4,12);spark(e.x,e.y,e.z,n[0]*v+rr(-3,3),n[1]*v+rr(-3,3),n[2]*v+rr(0,4),rr(.12,.35));
 }
 if(e.p&&e.p.plasma)plasmaStrike(e.x,e.y,e.z,n,e.energy,e.axis,e.o);
}
/* A plasma bolt (machines-arms.js) ends in a flash of the gas it is made of, and what it struck is burnt, not chipped
   alone: a scorch a hand or two across round the hole, by the energy it still had, a moment of the face glowing, and
   a curl of smoke. `n` the face's normal (null for the ground). */
function plasmaStrike(x     ,y     ,z     ,n     ,E     ,axis     ,o     ){
 const s=clamp(Math.sqrt(Math.max(1,E)/9000),.25,1.2),nx=n?n[0]:0,ny=n?n[1]:0,nz=n?n[2]:1;
 if(!PX({plasma:true})){      // (Sparks: else what it throws is plasma-fx.ts's, and here is only the mark it leaves)
 mote({x:x+nx*.04,y:y+ny*.04,z:z+nz*.04,r0:.08,r1:.55*s+.15,life:.14,rgb:[214,196,255],a0:.95,kind:1,drag:0});
 mote({x:x+nx*.03,y:y+ny*.03,z:z+nz*.03,r0:.05,r1:.18*s,life:rr(.5,.9),rgb:[255,150,70],a0:.6,kind:1,drag:0});
 mote({x:x+nx*.06,y:y+ny*.06,z:z+nz*.06,vx:nx*.4,vy:ny*.4,vz:.5,r0:.06,r1:rr(.3,.5)*s+.1,life:rr(1.2,2.2),rgb:[70,66,64],a0:.4,drag:1.2,buoy:.3});
 for(let i=0;i<Math.round(3+5*s);i++){const v=rr(3,9);spark(x,y,z,nx*v+rr(-3,3),ny*v+rr(-3,3),nz*v+rr(0,3),rr(.15,.4));}
 }
 if(!n){groundMark(x,y,rr(.09,.15)*s+.04,rnd()*6.28,[34,30,28],.6,0,400);return;}
 if(!(o&&(o.fixture==='boulder'||o.fixture==='hedgehog')))wallMark(x,y,z,axis,nx+ny+nz,rr(.07,.12)*s+.03,[30,26,24],.62,0,o);
}
/* ---- what a stroke leaves (The hall floor) ------------------------------------------------------------------------------
   A laser-guided discharge (stroke.ts) leaves what its root does to the surface it lands on, from the pulse's own numbers
   (rec: what it struck, where, its voltage, its charge, the energy in the load):
   - STEEL: an arc spot. The root gets the electrodes' fall, about 18 V times the charge (0.04 J a pulse), and steel takes
     it away: no burn, only a speck of a crater, dull and dark. Roots within a hand of one another make one speckled
     patch that darkens as they come.
   - A PANEL'S SKIN (the arena's composite, a wall's render): the current crosses its surface to the floor (stroke.ts,
     600 ohm) and a third of the pulse's energy is spent in it, so the resin chars where the discharge spread before it
     found its way: a burn at the root with a branching figure round it (a Lichtenberg figure), reaching as far as the
     voltage creeps over a surface (about 2 kV a centimetre: 15 cm at 30 kV); each pulse there darkens it.
   - THE FLOOR: the Lab's is conductive over its grid, so a small pitted burn; soil a scorched spot.
   - FLASH (the laser alone, 4.8 J a pulse ablating the surface): a pale spot where the paint is gone, charred at its rim.
   - In the air: a wisp of burnt resin off a skin or the floor, spatter sparks off steel. A burst burns milligrams, so the
     smoke is a wisp and gone in seconds, and the battle's smoke (which a laser reads) is not touched.
   Deterministic from the record: the seed is where and when. */
let strokeSeq=0,strokeRoots       =[];
function strokeEvents(sim     ){
 const EN     =(globalThis       ).CinderEngine;if(!EN||!EN.since)return;
 for(const ev of EN.since(sim,strokeSeq)){strokeSeq=Math.max(strokeSeq,ev.seq);if((ev.type==='stroke'||ev.type==='laserflash')&&ev.data)strokeMark(sim,ev.data);
  else if(ev.type==='lightning'&&ev.data)lightningMark(sim,ev.data);
  if((ev.type==='stroke'||ev.type==='lightning')&&ev.data&&ev.data.u!=null)suitMark(sim,ev.data);}
}
/* (Marks on the suit) where an arc's root met a man, the same mark a root leaves on anything (strokeMark): the Lab's
   aluminised suit takes it as a metal face does, arc spots burnt in its coating, a patch that darkens and widens a little
   with each root in it; cloth, and anything lightning reaches, the burn and its figure, as far as the voltage creeps over
   the surface. Kept with him by the struck part and the side the channel came from against his facing, so it moves and
   turns with him; drawn by gl-world.ts on his body as it is drawn (suitMarksOf). */
const SUIT=new Map           ();
const SUIT_JOINT     ={brain:'head',chest:'chest',abdomen:'pelvis',arms:'arm',legs:'leg'};
/* how far a root's burn creeps over a surface (2 kV a centimetre) and how hot the root was: as for a skin or the floor */
const creep=(kV        )=>clamp(kV/2*.01,.03,.2),rootHeat=(rec     )=>(rec.Eload||0)+.04*(rec.q||0)/2e-3;
function suitMark(sim     ,rec     ){
 const u=sim.unitById?sim.unitById(rec.u):null;if(!u||u.mech)return;
 reseed(u.x,u.y,rec.bz||0,rec.t||0);
 const joint=SUIT_JOINT[rec.region||'chest']||'chest',light=rec.kind==='lightning';
 const ang=Math.atan2((rec.ay??u.y)-u.y,(rec.ax??u.x)-u.x)-(u.angle||0);
 let L=SUIT.get(u.id);if(!L){L=[];SUIT.set(u.id,L);}
 const spots=!!(u.hallKit&&u.hallKit.on)&&!light,heat=rootHeat(rec);
 const near=L.find((m     )=>m.joint===joint&&Math.abs(Math.atan2(Math.sin(m.ang-ang),Math.cos(m.ang-ang)))<.6);
 if(near){near.n++;
  if(near.kind===7){near.alpha=Math.min(.95,near.alpha+.03);near.size=Math.min(.07,near.size*1.01);}
  else near.alpha=Math.min(.95,near.alpha+clamp(heat*.004,.005,.04));
  return;}
 if(L.length>=12)L.shift();
 L.push({joint,ang,n:1,kind:spots?7:8,size:spots?.025:light?.2:creep((rec.V||0)/1e3),alpha:spots?.35:clamp(.25+heat*.02,.25,.8),
  rgb:spots?[52,40,30]:[34,28,22],seed:rnd(),streak:light});
}
/* (Lightning strikes, lightning.ts) where lightning went into something, at its first stroke: on soil a scorched star a metre or two
   across, the branching burn of its current racing out through the wet grass (more of it for more current) and a puff of
   steam; on a tree a long strip of bark blown off down its trunk; on steel arc spots and a spray of molten sparks. */
function lightningMark(sim     ,rec     ){
 if(rec.k!==0||rec.bx==null)return;
 reseed(rec.bx,rec.by,rec.bz,rec.t);
 const o=rec.oid!=null&&sim.objects?(sim.objects[rec.oid]&&sim.objects[rec.oid].id===rec.oid?sim.objects[rec.oid]:sim.objects.find((q     )=>q.id===rec.oid)):null;
 const kA=(rec.I||3e4)/1e3,fresh=sim.time-(rec.t||0)<1;
 if(rec.struck==='ground'||rec.struck==='man'||!o){
  const z=sim.heightAt?sim.heightAt(rec.bx,rec.by)||0:0,size=clamp(.5+kA/50,.5,2.5);
  groundMark(rec.bx,rec.by,size,rnd()*6.28,[28,24,20],.75,8,1e9);
  groundMark(rec.bx,rec.by,size*.25,rnd()*6.28,[18,16,14],.85,1,1e9);
  if(fresh)for(let i=0;i<3;i++)mote({x:rec.bx+rr(-.3,.3),y:rec.by+rr(-.3,.3),z:z+.1,vx:rr(-.3,.3),vy:rr(-.3,.3),vz:rr(.6,1.4),r0:.1,r1:rr(.5,1.1),life:rr(1.2,2.4),rgb:[196,196,198],a0:.35,drag:1.2,buoy:.5});
  return;
 }
 const b=sim.worldBox?sim.worldBox(o):o,metal=rec.struck==='metal'||rec.struck==='tower'||rec.struck==='vehicle';
 if(rec.struck==='tree'){
  /* down the trunk on the side the leader came from: a strip, as tall as half the tree */
  const at=faceAt(sim,o,rec.ax,rec.ay,b.z+b.h*.6),n=[at.nx,at.ny,at.nz];
  for(let i=0;i<6;i++){const zz=b.z+b.h*(.9-i*.13);wallMark(at.x+n[0]*.003,at.y+n[1]*.003,zz,at.axis==='t'?'x':at.axis,n[0]+n[1]+n[2],.07,[206,190,160],.8,10,o,at.axis==='z'?undefined:n[0],at.axis==='z'?undefined:n[1]);}
  if(fresh)mote({x:at.x+n[0]*.1,y:at.y+n[1]*.1,z:b.z+b.h*.5,vx:n[0]*.4,vy:n[1]*.4,vz:.5,r0:.1,r1:rr(.6,1),life:rr(1.5,2.5),rgb:[200,200,202],a0:.3,drag:1.3,buoy:.5});
  return;
 }
 const at=faceAt(sim,o,rec.bx,rec.by,rec.bz),n=[at.nx,at.ny,at.nz];
 if(metal){
  for(let i=0;i<3;i++)wallMark(at.x+n[0]*.003+rr(-.05,.05),at.y+n[1]*.003+rr(-.05,.05),at.z+rr(-.05,0),at.axis==='t'?'x':at.axis,n[0]+n[1]+n[2],.05,[34,34,38],.7,7,o,at.axis==='z'?undefined:n[0],at.axis==='z'?undefined:n[1]);
  if(fresh)for(let i=0;i<12;i++){const v=rr(2,7);spark(at.x,at.y,at.z,n[0]*v+rr(-3,3),n[1]*v+rr(-3,3),n[2]*v+rr(0,3),rr(.2,.6));}
  return;
 }
 wallMark(at.x+n[0]*.003,at.y+n[1]*.003,at.z+n[2]*.003,at.axis==='t'?'x':at.axis,n[0]+n[1]+n[2],clamp(.3+kA/100,.3,1.2),[30,26,22],.75,8,o,at.axis==='z'?undefined:n[0],at.axis==='z'?undefined:n[1]);
}
/* The face of a structure nearest a point: its outward normal and the point on it (the battle's box: centre x,y, bottom z,
   turned by yaw). */
function faceAt(sim     ,o     ,x        ,y        ,z        ){
 const b=sim.worldBox?sim.worldBox(o):o,c=b.yc==null?1:b.yc,s=b.ys||0,dx=x-b.x,dy=y-b.y,lx=dx*c+dy*s,ly=-dx*s+dy*c,lz=z-(b.z+b.h/2);
 const hx=b.w/2,hy=b.d/2,hz=b.h/2,ex=Math.abs(lx)-hx,ey=Math.abs(ly)-hy,ez=Math.abs(lz)-hz;
 /* the face the point is nearest (or furthest outside): x, y or the top */
 let ax='x';if(ey>ex&&ey>=ez)ax='y';else if(ez>ex&&ez>ey)ax='z';
 const qx=ax==='x'?Math.sign(lx||1)*hx:clamp(lx,-hx,hx),qy=ax==='y'?Math.sign(ly||1)*hy:clamp(ly,-hy,hy),qz=ax==='z'?hz:clamp(lz,-hz,hz);
 const nlx=ax==='x'?Math.sign(lx||1):0,nly=ax==='y'?Math.sign(ly||1):0,nx=ax==='z'?0:nlx*c-nly*s,ny=ax==='z'?0:nlx*s+nly*c;
 const square=Math.abs(c)>.999||Math.abs(s)>.999;
 return{x:b.x+qx*c-qy*s,y:b.y+qx*s+qy*c,z:b.z+b.h/2+qz,nx,ny,nz:ax==='z'?1:0,axis:ax==='z'?'z':square?(Math.abs(nx)>.5?'x':'y'):'t'};
}
/* a mark at a root, or more on the one already there (within `near` metres, on the same thing) */
function rootMark(key     ,x        ,y        ,z        ,near        ,make     ,grow     ){
 for(let i=strokeRoots.length-1;i>=0;i--){const r=strokeRoots[i];if(r.key===key&&Math.abs(r.x-x)<near&&Math.abs(r.y-y)<near&&Math.abs(r.z-z)<near){grow(r.m);return r.m;}}
 const m=make();if(!m)return null;
 strokeRoots.push({key,x,y,z,m});if(strokeRoots.length>600)strokeRoots.shift();
 return m;
}
function strokeMark(sim     ,rec     ){
 if(rec.kind==='air'||rec.on==='air'||rec.on==='man'||rec.bx==null)return;
 reseed(rec.bx,rec.by,rec.bz,rec.t);
 const o=rec.oid!=null&&sim.objects?(sim.objects[rec.oid]&&sim.objects[rec.oid].id===rec.oid?sim.objects[rec.oid]:sim.objects.find((q     )=>q.id===rec.oid)):null,flash=rec.kind==='flash',metal=!flash&&rec.kind==='metal';
 /* the root: on the struck thing's nearest face, or on the ground under the channel's end */
 let at     ;
 if(o&&o.hp>0&&!o.editorRemoved)at=faceAt(sim,o,rec.bx,rec.by,rec.bz);
 else at={x:rec.bx,y:rec.by,z:sim.heightAt?sim.heightAt(rec.bx,rec.by)||0:0,nx:0,ny:0,nz:1,axis:'z'};
 const ground=!(o&&o.hp>0&&!o.editorRemoved),n=[at.nx,at.ny,at.nz],kV=(rec.V||0)/1e3;
 /* the marks stay; what is in the air is only for a stroke of the moment (a stroke read late, the battle run on with
    nobody drawing it, leaves its mark and no sparks or smoke now) */
 const fresh=sim.time-(rec.t||0)<1;
 const lay=(size        ,rgb          ,alpha        ,kind        ,near        ,grow     )=>rootMark(ground?'g':o.id,at.x,at.y,at.z,near,()=>{
   if(ground){groundMark(at.x,at.y,size,rnd()*6.28,rgb,alpha,kind,1e9);return marks[marks.length-1];}
   if(at.axis==='z'&&at.z<.3)return null;
   wallMark(at.x+n[0]*.003,at.y+n[1]*.003,at.z+n[2]*.003,at.axis==='t'?'x':at.axis,n[0]+n[1]+n[2],size,rgb,alpha,kind,o,at.axis==='z'?undefined:n[0],at.axis==='z'?undefined:n[1]);
   return wallMarks[wallMarks.length-1];},grow);
 if(flash){
  /* the paint ablated: a pale spot a centimetre across with a charred rim, a little wider with each pulse on it */
  lay(.012,[214,208,196],.85,10,.03,(m     )=>{if(m.size!=null)m.size=Math.min(.03,m.size*1.04);if(m.r!=null)m.r=Math.min(.03,m.r*1.04);wallDirty=true;});
  if(fresh)mote({x:at.x+n[0]*.03,y:at.y+n[1]*.03,z:at.z+n[2]*.03,vx:n[0]*.3,vy:n[1]*.3,vz:.25,r0:.015,r1:rr(.05,.09),life:rr(.6,1.1),rgb:[150,146,140],a0:.3,drag:1.5,buoy:.35});
  return;
 }
 if(metal){
  /* arc spots: a patch that speckles darker with each root in it; spatter off the root */
  lay(.025,[38,40,44],.35,7,.05,(m     )=>{m.alpha=Math.min(.95,m.alpha+.03);if(m.size!=null)m.size=Math.min(.07,m.size*1.01);if(m.r!=null)m.r=Math.min(.07,m.r*1.01);wallDirty=true;});
  if(fresh)for(let i=0;i<Math.round(rr(1,3));i++){const v=rr(2,5);spark(at.x,at.y,at.z,n[0]*v+rr(-2,2),n[1]*v+rr(-2,2),n[2]*v+rr(0,2),rr(.08,.2));}
  return;
 }
 /* a skin or the floor: the burn and its figure, as far as the voltage creeps over a surface (2 kV a centimetre); the
    Lab's conductive floor only a small pitted burn, soil a scorch */
 const E=sim.earthAt?sim.earthAt(at.x,at.y):null,grid=ground&&!!(E&&E.grid);
 const reach=ground?(grid?.02:.04):clamp(kV/2*.01,.03,.2);
 const heat=(rec.Eload||0)+.04*(rec.q||0)/2e-3;
 lay(reach,ground?(grid?[30,28,30]:[44,36,28]):[34,28,22],clamp(.25+heat*.02,.25,.8),ground?(grid?3:1):8,ground?.04:.08,
  (m     )=>{m.alpha=Math.min(.95,m.alpha+clamp(heat*.004,.005,.04));wallDirty=true;});
 /* the wisp: burnt resin, more for more heat, from a skin far more than from the floor */
 if(fresh&&rnd()<clamp(heat*.05,.05,.6))mote({x:at.x+n[0]*.04,y:at.y+n[1]*.04,z:at.z+n[2]*.04,vx:n[0]*.2,vy:n[1]*.2,vz:.3,r0:.02,r1:rr(.08,.16)*(ground?.6:1),life:rr(1.2,2.6),rgb:[92,88,84],a0:clamp(.12+heat*.01,.12,.35),drag:1.4,buoy:.35});
}
/* (Both sides) A round's mark on a hull, kept in the hull's own frame (forward, left, up from its datum; on the turret, the
   turret's) and laid each frame where the hull is drawn (gl-world.ts drawArmourMarks: its drawn place, heading, attitude
   and turret bearing): ball flattened on the plate as on any steel (strike-marks.ts), a round through it its hole, a round
   turned off it its smear drawn out along its line; cut at the edges of the solid it struck (hull-plan.ts), where no other
   solid of the hull carries the face on. A hull the plan does not cover keeps no mark. */
const ARMOUR=new WeakMap(),ARMOUR_CAP=120;
function armourMark(e     ){
 const SMk=(window       ).CinderStrikeMarks,A=e.at,v=e.v;
 if(!SMk||!SMk.clipIn||!A||!v||e.outcome==='near burst')return;
 const n=A.nz!=null?[0,0,A.nz]:[A.nx||0,A.ny||0,0];
 const mat=simRef&&simRef.vehicleSkin?simRef.vehicleSkin(v):'armor';
 const mk=SMk.mark(simRef,e.p,mat,n,e.energy,e.outcome==='perforated',e.x,e.y,e.z,e.t,[e.vx,e.vy,e.vz]);
 if(!mk)return;
 const c=Math.cos(e.ang),s=Math.sin(e.ang),tu=!!A.solid.turret,rel=tu&&e.ta!=null?e.ta-e.ang:0,cr=Math.cos(rel),sr=Math.sin(rel);
 /* world (level) directions into the hull's frame, and on into the turret's */
 const dir=(w          )=>{const f=w[0]*c+w[1]*s,l=-w[0]*s+w[1]*c;return tu?[f*cr+l*sr,-f*sr+l*cr,w[2]]:[f,l,w[2]];};
 const pt=tu?[A.lf*cr+A.lr*sr,-A.lf*sr+A.lr*cr,A.lz]:[A.lf,A.lr,A.lz];
 const local={n:dir(mk.n),u:dir(mk.u),su:mk.su,sv:mk.sv,clip:null};
 const box=(o     )=>({x:(o.f0+o.f1)/2,y:(o.r0+o.r1)/2,z:o.z0,w:o.f1-o.f0,d:o.r1-o.r0,h:o.z1-o.z0,src:o});
 const S=(window       ).CinderSim&&CinderSim.Simulation,pl=S&&S.hullPlan?S.hullPlan(simRef,v):null;
 const mine=box(A.solid),others=pl&&pl.solids?pl.solids.filter((o     )=>!!o.turret===tu&&o!==A.solid).map(box):[];
 SMk.clipIn(mine,pt[0],pt[1],pt[2],local,others);
 let L=ARMOUR.get(v);if(!L){L=[];ARMOUR.set(v,L);}
 if(L.length>=ARMOUR_CAP)L.shift();
 L.push({tu,f:pt[0],l:pt[1],h:pt[2],nf:local.n,uf:local.u,su:mk.su,sv:mk.sv,rgb:mk.rgb,seed:mk.seed,p3:mk.p3,p4:mk.p4,clip:local.clip});
}
function armourImpact(e     ){
 reseed(e.x,e.y,e.z,e.t);
 armourMark(e);
 const s=clamp(Math.cbrt(Math.max(1,e.energy)/1700),.4,5);
 const X=ST();
 if(X&&e.outcome!=='near burst'){
  /* (Sparks) off the face it met, as the hull has it (hull-plan.ts), or back the way it came */
  const A=e.at,vv=Math.hypot(e.vx,e.vy,e.vz)||1,n=A&&A.nz!=null?[0,0,A.nz]:A&&(A.nx||A.ny)?[A.nx||0,A.ny||0,0]:[-e.vx/vv,-e.vy/vv,-e.vz/vv];
  const B=PX(e.p),o={x:e.x,y:e.y,z:e.z,t:bornAt(e),n,v:[e.vx,e.vy,e.vz],kind:'steel',dust:[118,118,116],chip:null,wall:true};
  if(B)B.face({...o,E:e.energy,gas:e.p.gas});else X.face({...o,s,frag:e.kind==='fragment',flame:flameOf(e.p)});
  if(e.p&&e.p.plasma)plasmaStrike(e.x,e.y,e.z,n,e.energy,null,{fixture:'boulder'});
  if(e.cookoff)cookOff(e.v);
  return;
 }
 const sp=e.kind==='fragment'?2:Math.round(rr(5,10)*Math.min(3,s));
 for(let i=0;i<sp;i++){const a=rnd()*6.28,v=rr(3,11);spark(e.x,e.y,e.z,Math.cos(a)*v,Math.sin(a)*v,rr(1,6),rr(.12,.4));}
 mote({x:e.x,y:e.y,z:e.z,r0:.06,r1:.25*s,life:.12,rgb:[255,220,160],a0:.9,kind:1,drag:0});
 mote({x:e.x,y:e.y,z:e.z,r0:.1,r1:.4*s,life:rr(.8,1.4),rgb:[120,120,118],a0:.4,drag:1.5,buoy:.4});
 if(e.p&&e.p.plasma){const sp=Math.hypot(e.vx,e.vy,e.vz)||1;plasmaStrike(e.x,e.y,e.z,[-e.vx/sp,-e.vy/sp,-e.vz/sp],e.energy,null,{fixture:'boulder'});}
 if(e.cookoff)cookOff(e.v);
}
function groundImpact(p     ,sim     ){
 reseed(p.x,p.y,sim.time);
 const G=groundMaterial(),z=sim.heightAt?sim.heightAt(p.x,p.y):0;
 const s=clamp(Math.cbrt(Math.max(1,p.energy||1000)/1700),.3,3);
 const X=ST(),B=(window       ).CinderBlastFX;
 if(X&&B&&B.earthOf){
  /* (Sparks) as the ground there breaks (strikes.ts): what a boot would meet (footing.ts), a burst's own colours of it */
  const h=(x     ,y     )=>sim.heightAt?sim.heightAt(x,y)||0:0,e=.3,gx=(h(p.x+e,p.y)-h(p.x-e,p.y))/(2*e),gy=(h(p.x,p.y+e)-h(p.x,p.y-e))/(2*e),l=Math.hypot(gx,gy,1);
  const foot=sim.footingAt?sim.footingAt(p.x,p.y):null;if(G.snow&&foot&&!(foot.snow>.03))foot.snow=.1;
  const o={x:p.x,y:p.y,z,t:bornAt({p,x:p.x,y:p.y,z,t:sim.time}),n:[-gx/l,-gy/l,1/l],v:[p.vx,p.vy,p.vz],foot,look:B.earthOf({ground:foot?foot.ground:'soil',snow:0}),ground:G.ground},A=PX(p);
  if(A)A.ground({...o,E:p.energy||0,gas:p.gas});else X.ground({...o,s,frag:p.kind==='fragment',flame:flameOf(p)});
 }else{
 mote({x:p.x,y:p.y,z:z+.05,vx:rr(-.2,.2),vy:rr(-.2,.2),vz:rr(.6,1.4)*s,r0:.05,r1:rr(.2,.35)*s+.05,life:rr(.6,1.2),rgb:G.dust,a0:.55,drag:2,buoy:.1,kind:0});
 const n=p.kind==='fragment'?(rnd()<.4?1:0):Math.round(rr(1,4)*s);
 for(let i=0;i<n;i++){const a=rnd()*6.28,v=rr(1,3);chunk({x:p.x,y:p.y,z:z+.03,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rr(1.5,4),w:.03,d:.025,h:.02,rgb:G.chip[0],life:rr(3,8)});}
 }
 /* (Crisp strikes) its hole and what it threw up, laid along its line, a furrow where it came in low (strike-marks.ts);
    it was a blob at a random angle */
 const SMk=(window       ).CinderStrikeMarks,mk=SMk?SMk.mark(sim,p,G.snow?'snow':'ground',[0,0,1],p.energy||0,false,p.x,p.y,z,sim.time):null;
 if(mk){if(marks.length>=MARK_CAP)marks.shift();
  marks.push({x:p.x,y:p.y,z,r:mk.su,sv:mk.sv,angle:Math.atan2(mk.u[1],mk.u[0]),rgb:G.ground,alpha:.95,kind:9,born:since(),life:90,seed:mk.seed,p3:mk.p3,p4:mk.p4});}
 else groundMark(p.x,p.y,rr(.03,.06)*Math.sqrt(s),rnd()*6.28,G.mark,.35,0,90);
 if(p.plasma)plasmaStrike(p.x,p.y,z+.03,null,p.energy||9000,null,null);
}

/* A man hit. The simulation has already done the wound; this is the mist, the splash on a
   wall behind him if there is one close enough, and — for the rounds heavy enough — the gib,
   held until the simulation says whether he went down. */
function fleshImpact(e     ){
 /* A frame of the Foundry has no flesh: what a round does to it is sparks and spall (machines-fx.js), never blood. */
 if(e.u&&e.u.mech)return;
 reseed(e.x,e.y,e.z,e.t);
 if(gore==='off')return;
 const speed=Math.hypot(e.vx,e.vy,e.vz)||1,dx=e.vx/speed,dy=e.vy/speed,dz=e.vz/speed;
 const s=clamp(Math.cbrt(Math.max(1,e.deposited||e.energy*.5)/800),.4,3.5);
 const full=gore==='full';
 /* A plasma bolt into a man: the flash, and the burning it leaves (machines-arms.js cauterises the wound) — smoke
    off him rather than a mist of blood, little of which a seared wound throws. It burns; it does not tear, so its
    energy, which is a .50's at the muzzle, takes no limb off a man as a .50's does. */
 if(e.p&&e.p.plasma){
  const B=PX(e.p);if(B){B.flesh({x:e.x,y:e.y,z:e.z,t:bornAt(e),v:[e.vx,e.vy,e.vz],E:e.energy,gas:e.p.gas});return;}
  mote({x:e.x,y:e.y,z:e.z,r0:.06,r1:.4,life:.12,rgb:[214,196,255],a0:.9,kind:1,drag:0});
  mote({x:e.x,y:e.y,z:e.z,vx:dx*.3,vy:dy*.3,vz:.4,r0:.05,r1:.3,life:rr(1,1.8),rgb:[86,80,76],a0:.4,drag:1.4,buoy:.3});
  return;
 }
 mote({x:e.x,y:e.y,z:e.z,vx:dx*.6,vy:dy*.6,vz:.2,r0:.05,r1:(full?.22:.14)*s,life:rr(.25,.45),rgb:[110,18,14],a0:full?.65:.45,drag:3,kind:0});
 if(full&&e.energy>1400){
  // Exit mist, forward along the round.
  mote({x:e.x+dx*.25,y:e.y+dy*.25,z:e.z,vx:dx*2.2,vy:dy*2.2,vz:dz*2+.3,r0:.06,r1:.3*s,life:rr(.3,.55),rgb:[122,22,16],a0:.5,drag:3.5,kind:0});
  // And on a wall behind him, if there is one within two metres.
  const hit=rayBoxes(e.x,e.y,e.z,dx,dy,dz,2.2);
  if(hit)wallMark(hit.x,hit.y,hit.z,hit.axis,hit.sign,clamp(.08+s*.06,.08,.3)*(1-hit.t/2.6),[92,16,12],.7,0,hit.o);
 }
 /* Above the energy bodies.js already calls disruptive — a .50 or a cannon round — and only
    cannon-class energy when restrained. */
 if((e.deposited||0)>=(full?6000:20000)){
  const spec={kind:'round',region:e.region||'chest',energy:e.deposited,dir:{x:dx,y:dy,z:dz},at:{x:e.x,y:e.y,z:e.z},side:e.side};
  queueGib(e.u,spec,e.t);
 }
}
function blastEvent(e     ){
 reseed(e.x,e.y,e.t);
 if(!API)return;
 const cube=Math.cbrt(e.k);
 /* Bodies already down get moved by the wave: limbs, not the trunk, which is where the
    simulation says it is. By how much is the blast wind's own number for a man lying on the
    ground — blast-throw.js's arithmetic, read and never written — rather than a flat few metres
    a second: that flat figure was throwing corpses about under every burst nearby, which is the
    film version the blast model exists to refuse. */
 const sim     =simRef||(typeof window!=='undefined'&&window.sim)||null;
 for(const [u,st] of API.bodies){
  const d=Math.hypot(u.x-e.x,u.y-e.y);
  if(d>=2.6*cube+1||!st.rd.p)continue;
  let v;
  /* The blast wind's own figure, as it is: it used to be half as much again, capped at six metres a second,
     and a body lying near a mortar bomb was thrown about like a doll (Factions 4.3). */
  if(sim&&sim.blastEffectOn)v=sim.blastEffectOn({x:u.x,y:u.y,z:API.hAt(u.x,u.y),posture:'prone'},{x:e.x,y:e.y,z:e.z??API.hAt(e.x,e.y)+.3,blastScale:e.k},false).velocity;
  else v=clamp(e.k*1.4/(d+.6),.2,3);
  /* the same wind moves a wrecked frame as its mass, not a man's (machines.js blastEffectOn does it for the living) */
  if(u.mech&&u.mb&&u.mb.mass)v*=78/u.mb.mass;
  if(v>.15)st.rd.kick(e.x,e.y,(e.z||0),Math.min(v,4),1.6*cube+1);
 }
 /* (The hall floor) a burst against a wall blackens it: the fireball's soot on each face within the reach of the ground's
    scorch (blast-fx.ts, 1.0 k^0.6 + 0.35 m), darker the nearer, on the face turned to it; whatever the gore setting */
 if(sim&&sim.collisionCandidates){
  const R=1.0*Math.pow(e.k,.6)+.35,z0=e.z!=null?e.z:API.hAt(e.x,e.y)+.3,seen=new Set();
  for(const [a,b] of [[{x:e.x-R,y:e.y-R},{x:e.x+R,y:e.y+R}],[{x:e.x-R,y:e.y+R},{x:e.x+R,y:e.y-R}]])for(const o of sim.collisionCandidates(a,b)){
   if(seen.has(o)||!o||o.hp<=0||o.vehicle||o.editorRemoved||o.fixture==='boulder'||o.fixture==='hedgehog')continue;seen.add(o);
   const f=faceAt(sim,o,e.x,e.y,z0),d=Math.hypot(f.x-e.x,f.y-e.y,f.z-z0);
   if(d>=R||f.axis==='z')continue;
   const fz=Math.max(f.z,(API.hAt(f.x,f.y)||0)+.2);
   wallMark(f.x+f.nx*.003,f.y+f.ny*.003,fz,f.axis==='t'?'x':f.axis,f.nx+f.ny,Math.min(R,(R-d)*1.2+.2),[22,19,17],clamp(1.05*(1-d/R),.2,.8),1,o,f.nx,f.ny);
  }
 }
 if(gore==='off')return;
 for(const v of e.victims){
  /* (a frame comes apart by what machines.js says it lost, thrown by machines-fx.js: nothing of a man's here) */
  if(v.u.alive||v.u.mech)continue;
  const d=v.d,full=gore==='full';
  /* Traumatic amputation by blast is a thing of very close range: a man on top of the burst, or within a
     body's length of a shell. A hand grenade at a metre and a half cost a man two or three limbs, and one at
     two metres a hand or a foot half the time, which is the film version, not the surgeons' (Factions 4.3).
     Fragments still do what fragments do: that is the wound model's, not this. */
  let level=0;
  if(d<(full?.5:.35)*cube)level=3;
  else if(full&&d<.9*cube)level=2;
  else if(full&&d<1.5*cube&&rnd()<.35)level=1;
  if(level)queueGib(v.u,{kind:'blast',level,k:e.k,d,from:{x:e.x,y:e.y,z:e.z}},e.t);
 }
}
function queueGib(u     ,spec     ,t     ){
 const st     =API&&API.bodies.get(u);
 if(st&&st.rd)applyGib(u,st,spec);
 else pendingGibs.set(u,{spec,until:t+1.6});
}

/* Taking a body apart: the joints of the ragdoll part, the pieces carry the impulse, and there
   is flesh and blood in the air and on the ground and walls around him. */
function applyGib(u     ,st     ,spec     ){
 const rd=st.rd,J=CinderRagdoll.J;
 reseed(u.id,u.x,u.y);
 const P=rd.p;
 const cx=(P[0]+P[3])/2,cy=(P[1]+P[4])/2,cz=(P[2]+P[5])/2;
 let dir,speed,level;
 if(spec.kind==='blast'){
  const dx=cx-spec.from.x,dy=cy-spec.from.y,l=Math.hypot(dx,dy)||1;
  dir={x:dx/l,y:dy/l,z:.8};speed=clamp(spec.k*6/(spec.d+.35),2,10);level=spec.level;
 }else{
  dir=spec.dir;speed=clamp(spec.energy/2500,3,12);
  level=spec.energy>=20000?(spec.region==='chest'||spec.region==='abdomen'?3:2):1;
 }
 const imp=(m     )=>({x:dir.x*speed*m+rr(-1.5,1.5),y:dir.y*speed*m+rr(-1.5,1.5),z:(dir.z||.3)*speed*m*.6+rr(1,4)});
 const cut=(a     ,b     ,m     )=>rd.sever(a,b,imp(m));
 /* (Which side 7.238) the limb on the side the round met him, as his wound has it; a coin only for a hit with no side */
 const left=spec.side==='L'||spec.side==='R'?spec.side==='L':rnd()<.5;
 if(spec.kind==='round'&&level===1){
  if(spec.region==='brain')cut(J.chest,J.head,.5);
  else if(spec.region==='arms')left?cut(J.lSh,J.lEl,.5):cut(J.rSh,J.rEl,.5);
  else if(spec.region==='legs')left?cut(J.lKn,J.lFo,.4):cut(J.rKn,J.rFo,.4);
  else{// chest/abdomen: a large exit wound, and now and then the arm on the side it struck
   if(rnd()<.35)left?cut(J.lSh,J.lEl,.4):cut(J.rSh,J.rEl,.4);
  }
 }else if(level===1){
  /* (Which side 7.238) a hand or a foot: the one the battle took off if his wounds say so (injuries.ts amputation, below
     the knee or the elbow), else the one of the four lying nearest the burst; it had been any of the four */
  const ends=[[J.lKn,J.lFo,'legs','L'],[J.rKn,J.rFo,'legs','R'],[J.lEl,J.lHa,'arms','L'],[J.rEl,J.rHa,'arms','R']]         ;
  const A=u.injury&&u.injury.amputation,F=spec.from||{x:cx,y:cy,z:cz},fz=F.z!=null?F.z:API.hAt(F.x,F.y)+.3;
  let pick=A?ends.find(e=>e[2]===A.region&&e[3]===A.side):null;
  if(!pick){let best=Infinity;for(const e of ends){const j=e[1]*3,d=Math.hypot(P[j]-F.x,P[j+1]-F.y,P[j+2]-fz);if(d<best){best=d;pick=e;}}}
  cut(pick[0],pick[1],.5);
 }else if(level===2){
  const limbs=[[J.lSh,J.lEl],[J.rSh,J.rEl],[J.lHi,J.lKn],[J.rHi,J.rKn]];
  const n=1+Math.floor(rnd()*3);
  for(let i=0;i<n;i++){const k=Math.floor(rnd()*limbs.length);const [a,b]=limbs.splice(k,1)[0];cut(a,b,.7);}
  if(rnd()<.3)cut(J.chest,J.head,.8);
 }else{
  cut(J.chest,J.head,1);cut(J.lSh,J.lEl,.9);cut(J.rSh,J.rEl,.9);cut(J.lHi,J.lKn,.8);cut(J.rHi,J.rKn,.8);
  rd.split(imp(.7));
 }
 // Flesh and kit in the air.
 const bits=level===3?Math.round(rr(14,24)):level===2?Math.round(rr(6,12)):Math.round(rr(2,6));
 const cloth=u.team?[106,99,87]:[74,86,77];
 for(let i=0;i<bits;i++){
  const v=imp(rr(.4,1.1)),red=rnd()<.6;
  chunk({x:cx+rr(-.2,.2),y:cy+rr(-.2,.2),z:cz+rr(0,.3),vx:v.x,vy:v.y,vz:v.z,w:rr(.04,.12),d:rr(.03,.09),h:rr(.02,.06),
   rgb:red?[rr(90,125),rr(14,24),rr(12,18)]:cloth,blood:red,life:1e9});
 }
 const mist=level===3?5:level===2?3:2;
 for(let i=0;i<mist;i++)mote({x:cx,y:cy,z:cz+.3,vx:dir.x*rr(.5,2),vy:dir.y*rr(.5,2),vz:rr(.3,1.5),r0:.1,r1:rr(.4,.9)*(level/2+.5),life:rr(.4,.9),rgb:[112,20,15],a0:.55,drag:2.5,kind:0});
 // Blood on the ground under and around him, and on any wall within reach.
 groundMark(cx,cy,rr(.25,.45)*(level/2+.5),rnd()*6.28,[88,15,12],.55,0);
 for(let i=0;i<level*3;i++){const a=rnd()*6.28,r=rr(.4,1.8)*level*.6;groundMark(cx+Math.cos(a)*r,cy+Math.sin(a)*r,rr(.04,.14),a,[104,18,14],.5,0);}
 if(gore==='full')for(let i=0;i<level*4;i++){
  const a=rnd()*6.28,dz=rr(-.1,.5),hit=rayBoxes(cx,cy,cz+.2,Math.cos(a),Math.sin(a),dz,1.4+level*.6);
  if(hit)wallMark(hit.x,hit.y,hit.z,hit.axis,hit.sign,rr(.08,.22)*(1-hit.t/3),[90,15,12],.72,0,hit.o);
 }
 st.gibbed=level;
}

/* A vehicle's magazine going up. The turret leaves the hull. */
function cookOff(v     ){
 const s=vstate.get(v)||{};vstate.set(v,s);
 if(s.turretOff)return;
 s.turretOff=true;s.burning=true;
 reseed(v.x,v.y,simRef?simRef.time:0);
 const cls     =(simRef&&simRef.vehicleClass&&simRef.vehicleClass(v))||{};
 const g     =simRef&&simRef.heightAt?simRef.heightAt(v.x,v.y):0;
 const tw=cls.turretW??2.1,td=cls.turretD??1.7,th=cls.turretH??.52,tz=cls.turretZ??((v.h||2)-.45);
 const a=rnd()*6.28,up=rr(9,14);
 const c=chunk({x:v.x,y:v.y,z:g+tz,vx:Math.cos(a)*rr(1,3),vy:Math.sin(a)*rr(1,3),vz:up,w:tw,d:td,h:th,
  rgb:hexRGB(cls.turretColor||'#828b7b').map(x=>x*.6),keep:true,life:1e9,heavy:true,
  wx:rr(-3,3),wy:rr(-3,3),wz:rr(-4,4)});
 if(c){c.barrel=cls.barrel??2.3;}
 const X=ST();if(X){X.cookOff(v.x,v.y,g+tz,simRef?simRef.time:0);return;}   // (Sparks) a jet of fire for a second and more
 for(let i=0;i<24;i++){const b=rnd()*6.28,sp=rr(5,16);spark(v.x,v.y,g+tz,Math.cos(b)*sp,Math.sin(b)*sp,rr(4,14),rr(.4,1.2));}
 for(let i=0;i<6;i++)mote({x:v.x,y:v.y,z:g+tz+1,vx:rr(-1,1),vy:rr(-1,1),vz:rr(3,7),r0:.8,r1:rr(2.5,4),life:rr(.5,.9),rgb:[255,190,110],a0:.9,kind:3,drag:1});
}
/* A structure that failed. What was wall is now masonry on the ground. */
/* (Glass) a pane that falls comes down out of its opening in pieces, and its marks go with it */
function paneFalls(o     ,sim     ){
 reseed(o.x,o.y,o.id);
 const M=material('glass'),b=sim&&sim.worldBox?sim.worldBox(o):o,base=b.z||0,n=Math.round(clamp(Math.max(o.w,o.d)*o.h*12,6,26));
 const along=o.w>o.d;
 for(let i=0;i<n;i++){const s=rr(-.5,.5),u=rr(0,1);
  chunk({x:o.x+(along?s*o.w:rr(-.02,.02)),y:o.y+(along?rr(-.02,.02):s*o.d),z:base+u*b.h,vx:(along?0:1)*rr(-1.2,1.2)+rr(-.3,.3),vy:(along?1:0)*rr(-1.2,1.2)+rr(-.3,.3),vz:rr(-.4,.8),
   w:rr(.03,.14),d:rr(.02,.1),h:.006,rgb:M.chip[Math.floor(rnd()*M.chip.length)],life:rr(60,180)});}
 const before=wallMarks.length;wallMarks=wallMarks.filter(m=>m.o!==o);if(wallMarks.length!==before)wallDirty=true;
}
function collapse(o     ,sim     ){
 if(o.pane){paneFalls(o,sim);return;}
 if(o.sunk)return;   // (Quarters 7.424) gone down through the floor, not broken
 reseed(o.x,o.y,sim.time);
 const M=material(o.material);
 const g=sim.heightAt?sim.heightAt(o.x,o.y):0,base=(o.z||0)+g;
 const vol=o.w*o.d*o.h;
 const X=ST(),n=Math.round(clamp(vol*(X?5:9),X?6:10,X?40:70));
 if(X){const a=(o.yaw||0)+(o.w>=o.d?0:Math.PI/2);X.fall({x:o.x,y:o.y,z:base,w:Math.max(o.w,o.d),d:Math.min(o.w,o.d),h:o.h,ux:Math.cos(a),uy:Math.sin(a)},M,sim.time);}   // (Sparks) its dust and its crumbs
 for(let i=0;i<n;i++){
  const x=o.x+rr(-.5,.5)*o.w,y=o.y+rr(-.5,.5)*o.d,z=base+rr(0,o.h);
  const a=rnd()*6.28,v=rr(.5,3.5);
  const big=rnd()<.3;
  chunk({x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rr(0,4),w:big?rr(.2,.45):rr(.08,.2),d:big?rr(.15,.35):rr(.06,.16),h:big?rr(.1,.25):rr(.05,.12),
   rgb:M.chip[Math.floor(rnd()*M.chip.length)],life:big?1e9:rr(30,90),heavy:big});
 }
 if(!X)for(let i=0;i<Math.round(clamp(vol,3,9));i++)
  mote({x:o.x+rr(-.5,.5)*o.w,y:o.y+rr(-.5,.5)*o.d,z:base+rr(.2,o.h),vx:rr(-.6,.6),vy:rr(-.6,.6),vz:rr(.2,1),
   r0:.6,r1:rr(2,3.5),life:rr(3,6),rgb:M.dust,a0:.55,drag:.6,buoy:.12,kind:0});
 // Its pock marks go with it.
 const before=wallMarks.length;wallMarks=wallMarks.filter(m=>m.o!==o);if(wallMarks.length!==before)wallDirty=true;
}
function vehicleDestroyed(v     ,sim     ){
 reseed(v.x,v.y,sim.time);
 const s=vstate.get(v)||{};vstate.set(v,s);s.burning=true;
 const g=sim.heightAt?sim.heightAt(v.x,v.y):0;
 for(let i=0;i<16;i++){const a=rnd()*6.28,sp=rr(2,7);chunk({x:v.x,y:v.y,z:g+1.4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vz:rr(2,7),w:rr(.1,.4),d:rr(.08,.3),h:rr(.03,.1),rgb:[62,66,62],life:1e9});}
 const X=ST();if(X){X.wreck(v.x,v.y,g+1.2,sim.time);return;}
 for(let i=0;i<4;i++)mote({x:v.x,y:v.y,z:g+1.5,vx:rr(-1,1),vy:rr(-1,1),vz:rr(2,4),r0:.6,r1:rr(1.8,3),life:rr(.4,.7),rgb:[255,180,100],a0:.85,kind:3,drag:1});
}

/* ---- the presentation's own ray -------------------------------------------------------------
   Against the static boxes the renderer already indexes, so nothing here touches the
   simulation's collision grid (which keeps per-call stamps and caches). */
function rayBoxes(x     ,y     ,z     ,dx     ,dy     ,dz     ,len     ){
 if(!API)return null;
 let best=null;
 for(const b of API.boxesNear(x+dx*len/2,y+dy*len/2,len/2+1)){
  const hit=CinderSim.segmentBox({x,y,z},{x:x+dx*len,y:y+dy*len,z:z+dz*len},b);
  if(hit&&hit.t>.02&&(!best||hit.t<best.t))best={t:hit.t*len,axis:hit.axis,o:b.o,frac:hit.t,nx:hit.nx,ny:hit.ny};
 }
 if(!best)return null;
 const f=best.frac;
 const sign=-(best.axis==='x'?Math.sign(dx):best.axis==='y'?Math.sign(dy):Math.sign(dz))||1;
 return{x:x+dx*len*f,y:y+dy*len*f,z:z+dz*len*f,axis:best.axis,sign,t:best.t,o:best.o,nx:best.nx,ny:best.ny};
}

/* ---- per frame -------------------------------------------------------------------------------- */
function update(sim     ,dt     ,api     ){
 API=api;
 if(sim!==simRef)reset(sim);
 // Events from this battle only.
 for(const e of queue){
  if(e.sim!==sim)continue;
  struckAt=ST()&&(e.p||e.vx!=null)?bornAt(e.type==='ended'?{p:e.p,x:e.p.x,y:e.p.y,z:e.p.z,t:e.t}:e):null;
  if(e.type==='wall'){wallHit.add(e.p);wallImpact(e);}
  else if(e.type==='armour'){wallHit.add(e.p);armourImpact(e);}
  else if(e.type==='flesh'){wallHit.add(e.p);fleshImpact(e);}
  else if(e.type==='blast')blastEvent(e);
  else if(e.type==='ended'){
   /* a round that ended on the ground (not on a wall, a man or a hull first, not a rocket's burst) */
   const p=e.p,TR=(window       ).CinderTracers;if(TR&&TR.ended)TR.ended(p,e.t);   // (Sparks) its light is drawn to where it struck
   if(wallHit.has(p)||p.kind==='rocket')continue;
   const g=sim.heightAt?sim.heightAt(p.x,p.y):0;
   /* (Sparks) into water: where its way went in through the top of it */
   const X=ST(),wd=X&&sim.waterDepth?sim.waterDepth(p.x,p.y):0;
   if(wd>.05&&p.z<g+wd+.4&&p.z>g-.2){const lvl=g+wd,k=p.vz<-1&&p.z<lvl?Math.min(.05,(lvl-p.z)/-p.vz):0;
    const B=PX(p);if(B){B.water({x:p.x-p.vx*k,y:p.y-p.vy*k,z:lvl,t:bornAt({p,x:p.x,y:p.y,z:p.z,t:e.t})-k,v:[p.vx,p.vy,p.vz],E:p.energy||0,gas:p.gas});continue;}
    X.water({x:p.x-p.vx*k,y:p.y-p.vy*k,z:lvl,t:bornAt({p,x:p.x,y:p.y,z:p.z,t:e.t})-k,v:[p.vx,p.vy,p.vz],s:clamp(Math.cbrt(Math.max(1,p.energy||1000)/1700),.3,4),frag:p.kind==='fragment'});continue;}
   if(Math.abs(p.z-g)<.06&&p.x>0&&p.y>0&&p.x<sim.map.w&&p.y<sim.map.h)groundImpact(p,sim);
  }
 }
 queue.length=0;struckAt=null;
 /* (The hall floor) the strokes since the last frame, from the battle's own record of them (the engine's events) */
 strokeEvents(sim);
 /* (Crisp strikes) rounds that ended on the ground come from the step's own record now (the 'ended' events above) */
 projectiles=new Set(sim.projectiles);
 // Structures that failed, vehicles that died.
 /* (Clear air 7.174) the structures that came down since the last picture are the battle's record of falls
    (operations.js fallsSince), so a picture no longer walks every structure on the map: on the 172's field that walk
    was 373,172 of them and 29 ms of every picture. Only when the record cannot say (switched off, or more fell than its
    ring keeps) is every structure walked, as before. */
 const fell=fallsAt!=null&&sim.fallsSince?sim.fallsSince(fallsAt):null;
 if(fell){
  if(lastObjects.size)lastObjects=new Map();
  /* (By hand 7.37.9: a door opened has not failed; it swings, breach.js and gl-world.js's door-swing layer) */
  /* (Small things in the hand) and not what a man has only picked up (things.ts setAside: its box stands for nothing while he has it): a
     crate taken in his arms left the wreck of a crate where it had been */
  for(const f of fell){const o=f.o;if(!(o.hp>0)&&!o.editorRemoved&&!(o.leaf&&o.leafOpen)&&!o.away)collapse(o,sim);}
 }else for(const o of sim.objects){
  const was=lastObjects.get(o),alive=o.hp>0&&!o.editorRemoved;
  if(was===true&&!alive&&!o.editorRemoved&&!(o.leaf&&o.leafOpen)&&!o.away)collapse(o,sim);
  /* (Speed 7.3, S.speedDraw: setting a key to the value it has leaves the map as it was) */
  if(!SPD.on||was!==alive)lastObjects.set(o,alive);
 }
 fallsAt=sim.fallsMark?sim.fallsMark():null;
 for(const v of sim.vehicles){
  const alive=v.hp>0&&!v.destroyed,wasV=lastVehicles.get(v);
  if(wasV===true&&!alive)vehicleDestroyed(v,sim);
  if(!SPD.on||wasV!==alive)lastVehicles.set(v,alive);
 }
 // Gibs waiting for their body.
 for(const [u,g] of pendingGibs){
  if(sim.time>g.until||u.alive&&sim.time>g.until-1){pendingGibs.delete(u);continue;}
  // A man who went down off screen still comes apart: his body is made now, not when seen.
  const st=u.alive?null:api.ensureBody(u);
  if(st&&st.rd&&!u.alive){applyGib(u,st,g.spec);pendingGibs.delete(u);}
 }
 if(dt>0)integrate(sim,dt);
 GLStats();
}
function GLStats(){if(window.CinderGL)window.CinderGL.stats.fx=chunks.length+motes.length+sparks.length;}

function integrate(sim     ,dt     ){
 const hAt=sim.heightAt?(x     ,y     )=>sim.heightAt(x,y):()=>0;
 // Soft particles.
 let j=0;
 for(const m of motes){
  m.age+=dt;if(m.age>=m.life)continue;
  const d=Math.max(0,1-m.drag*dt);
  m.vx*=d;m.vy*=d;m.vz=m.vz*d+(m.buoy-m.grav)*dt;
  const w=sim.wind||{x:0,y:0};
  m.x+=(m.vx+w.x*.25)*dt;m.y+=(m.vy+w.y*.25)*dt;m.z+=m.vz*dt;
  motes[j++]=m;
 }
 motes.length=j;
 j=0;
 for(const s of sparks){
  s.age+=dt;if(s.age>=s.life)continue;
  s.vz-=9.81*dt;const d=Math.max(0,1-2.4*dt);s.vx*=d;s.vy*=d;s.vz*=d;
  s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
  if(s.z<hAt(s.x,s.y))continue;
  sparks[j++]=s;
 }
 sparks.length=j;
 j=0;
 const steps=Math.max(1,Math.ceil(dt/.02)),h=dt/steps;
 for(const c of chunks){
  c.age+=dt;
  if(c.age>c.life&&c.settled)continue;
  if(!c.settled){
   for(let k=0;k<steps;k++){
    c.vz-=9.81*h;
    const drag=c.heavy?.02:.35;c.vx*=1-drag*h;c.vy*=1-drag*h;
    c.x+=c.vx*h;c.y+=c.vy*h;c.z+=c.vz*h;
    // Quaternion from angular velocity.
    const hx=c.wx*h*.5,hy=c.wy*h*.5,hz=c.wz*h*.5,qx=c.qx,qy=c.qy,qz=c.qz,qw=c.qw;
    c.qx+=hx*qw+hy*qz-hz*qy;c.qy+=hy*qw+hz*qx-hx*qz;c.qz+=hz*qw+hx*qy-hy*qx;c.qw+=-hx*qx-hy*qy-hz*qz;
    const ql=Math.hypot(c.qx,c.qy,c.qz,c.qw)||1;c.qx/=ql;c.qy/=ql;c.qz/=ql;c.qw/=ql;
    // Walls.
    if(API)for(const b of API.boxesNear(c.x,c.y,.3)){
     const dx=c.x-b.x,dy=c.y-b.y;
     /* (Walls at any angle 7.67) a turned one in its own frame, out along its own face */
     if(b.yaw){const lx=dx*b.yc+dy*b.ys,ly=-dx*b.ys+dy*b.yc,qx=b.w/2+.02-Math.abs(lx),qy=b.d/2+.02-Math.abs(ly);
      if(qx<=0||qy<=0||c.z>b.z+b.h+.02||c.z<b.z)continue;
      if(b.z+b.h-c.z<Math.min(qx,qy)&&c.vz<=0){c.z=b.z+b.h+.02;c.vz=-c.vz*.25;c.vx*=.6;c.vy*=.6;continue;}
      const ax=qx<qy,k=ax?qx:qy,nx=ax?(lx>0?b.yc:-b.yc):(ly>0?-b.ys:b.ys),ny=ax?(lx>0?b.ys:-b.ys):(ly>0?b.yc:-b.yc);
      c.x+=nx*k;c.y+=ny*k;const vn=c.vx*nx+c.vy*ny;c.vx-=1.3*vn*nx;c.vy-=1.3*vn*ny;continue;}
     const px=b.w/2+.02-Math.abs(dx),py=b.d/2+.02-Math.abs(dy);
     if(px<=0||py<=0||c.z>b.z+b.h+.02||c.z<b.z)continue;
     if(b.z+b.h-c.z<Math.min(px,py)&&c.vz<=0){c.z=b.z+b.h+.02;c.vz=-c.vz*.25;c.vx*=.6;c.vy*=.6;}
     else if(px<py){c.x+=dx>0?px:-px;c.vx=-c.vx*.3;}else{c.y+=dy>0?py:-py;c.vy=-c.vy*.3;}
    }
    const g=hAt(c.x,c.y)+Math.min(c.w,c.d,c.h)*.5;
    if(c.z<g){
     c.z=g;
     /* what it leaves where it lands: blood, or (a frame's piece, machines-fx.js) its own fluid */
     if((c.blood||c.mark)&&!c.marked){c.marked=true;groundMark(c.x,c.y,rr(.04,.1)*(c.markR||1),rnd()*6.28,c.mark||[96,16,12],.55,0);}
     if(Math.abs(c.vz)>1.2&&c.bounces<3){c.vz=-c.vz*(c.heavy?.18:.3);c.vx*=.55;c.vy*=.55;c.wx*=.5;c.wy*=.5;c.wz*=.5;c.bounces++;}
     else{
      c.vz=0;c.vx*=.8;c.vy*=.8;c.wx*=.7;c.wy*=.7;c.wz*=.7;
      if(Math.hypot(c.vx,c.vy)<.08){c.settled=true;c.age=0;if(c.long)layFlat(c,hAt(c.x,c.y));if(c.life<1e8)c.life=c.life;break;}
     }
    }
   }
  }
  chunks[j++]=c;
 }
 chunks.length=j;
}

/* A long piece (a frame's arm or legs, machines-fx.js) comes to rest lying along the ground, not stood on its end where
   its tumble left it: its long axis (`c.long`, local x or z) turned level along the heading it had, and its height the
   half of whatever is now its depth. */
function layFlat(c     ,g     ){
 const x=c.qx,y=c.qy,z=c.qz,w=c.qw;
 const ax=c.long==='z'?[2*(x*z+w*y),2*(y*z-w*x)]:[1-2*(y*y+z*z),2*(x*y+w*z)];
 const h=Math.atan2(ax[1],ax[0])||0,cy=Math.cos(h/2),sy=Math.sin(h/2);
 if(c.long==='z'){const s=Math.SQRT1_2;c.qx=-sy*s;c.qy=cy*s;c.qz=sy*s;c.qw=cy*s;c.z=g+c.w*.5;}   // yaw(h)·pitch(90°): local z laid along h
 else{c.qx=0;c.qy=0;c.qz=sy;c.qw=cy;c.z=g+c.h*.5;}
 c.wx=c.wy=c.wz=0;
}
/* Quaternion rotation of a local offset (a piece's part). */
function qrot(c     ,o     ){
 const x=c.qx,y=c.qy,z=c.qz,w=c.qw,vx=o[0],vy=o[1],vz=o[2];
 const tx=2*(y*vz-z*vy),ty=2*(z*vx-x*vz),tz=2*(x*vy-y*vx);
 return[vx+w*tx+y*tz-z*ty,vy+w*ty+z*tx-x*tz,vz+w*tz+x*ty-y*tx];
}

/* ---- drawing ---------------------------------------------------------------------------------- */
function submit(api     ){
 const C=window.CinderGLCore;
 for(const c of chunks){
  if(!api.inView(c.x,c.y))continue;
  const fade=c.settled&&c.life<1e8?clamp(1-(c.age-c.life*.8)/(c.life*.2),0,1):1;
  if(fade<=0)continue;
  /* (a round piece, a frame's skull: its box is only what it bounces with, and it is drawn as a ball) */
  if(c.ball)api.disc(c.x,c.y,c.z,c.ball,1,C.rgba(c.rgb[0],c.rgb[1],c.rgb[2],fade),1,api.DISC_SHADED);
  else api.boxI(c.x,c.y,c.z-c.h*.5,c.w,c.d,c.h,[c.qx,c.qy,c.qz,c.qw],C.rgba(c.rgb[0],c.rgb[1],c.rgb[2],fade),1);
  if(c.barrel){
   // The gun on a thrown turret, along its own long axis.
   const x=c.qx,y=c.qy,z=c.qz,w=c.qw;
   const fx=1-2*(y*y+z*z),fy=2*(x*y+w*z),fz=2*(x*z-w*y);
   api.seg(c.x,c.y,c.z,c.x+fx*c.barrel,c.y+fy*c.barrel,c.z+fz*c.barrel,.1,c.barrelW||2,c.barrelRGB?C.rgba(c.barrelRGB[0],c.barrelRGB[1],c.barrelRGB[2],fade):C.rgba(50,56,52,1),api.SEG_SHADED);
  }
  /* A piece made of several (a frame's limb, its legs from the waist, a hound's turret, machines-fx.js): each part a box
     at its own place on the piece, turned with it; and its lamps (an optic still lit as the head goes) dimming out. */
  if(c.parts)for(const q of c.parts){
   const o=qrot(c,q.o);
   api.boxI(c.x+o[0],c.y+o[1],c.z+o[2]-q.h*.5,q.w,q.d,q.h,[c.qx,c.qy,c.qz,c.qw],C.rgba(q.rgb[0],q.rgb[1],q.rgb[2],fade),1);
  }
  const lk     =c.lamps&&simRef?1-(simRef.time-(c.born||0))/(c.lampFor||1):0;
  if(lk>0)for(const L of c.lamps){const o=qrot(c,L.o);api.glowParticle(c.x+o[0],c.y+o[1],c.z+o[2],L.r,C.rgba(L.rgb[0],L.rgb[1],L.rgb[2],lk*lk*(L.a||1)),1);}
 }
 for(const m of motes){
  if(!api.inView(m.x,m.y,m.z+4))continue;         // a rising column is seen above its base
  const t=m.age/m.life,r=m.r0+(m.r1-m.r0)*(1-(1-t)*(1-t));
  const a=m.a0*(t<.12?t/.12:Math.pow(1-(t-.12)/.88,1.4));
  const col=C.rgba(m.rgb[0],m.rgb[1],m.rgb[2],a);
  if(m.kind===0)api.particle(m.x,m.y,m.z,r,col,0,m.squash,0,m.rot);
  else api.glowParticle(m.x,m.y,m.z,r,col,m.kind);
 }
 for(const s of sparks){
  const f=1-s.age/s.life;
  api.seg(s.x-s.vx*.018,s.y-s.vy*.018,s.z-s.vz*.018,s.x,s.y,s.z,.02,1,C.rgba(255,180+60*f,90+80*f,f),api.SEG_GLOW);
 }
 const now     =simRef?simRef.time:0,seenTo=ST()&&(window       ).CinderGL.timeDrawn?(window       ).CinderGL.timeDrawn():1e9;
 for(const m of marks){
  if(m.born>seenTo||!api.inView(m.x,m.y))continue;
  const age=now-m.born;
  if(age>m.life)continue;
  const fade=m.life<1e8?clamp(1-age/m.life,0,1):clamp(1-age/400,.55,1);
  api.groundDecal(m.x,m.y,m.r,m.sv!=null?m.sv:m.r*.9,m.angle,C.rgba(m.rgb[0],m.rgb[1],m.rgb[2],m.alpha*fade),m.kind,m.seed,1,m.p3||0,m.p4||0,m.z);
 }
 if(wallDirty){
  wallDirty=false;
  const b=api.wallBatch;b.reset();
  /* (Quarters 7.424) a mark on a cover going down through the floor goes with it, and is gone with it */
  const GLs=window.CinderGL,sinks=!!(GLs&&GLs.sinking);if(sinks)wallDirty=true;
  for(const w of wallMarks){
   if(w.o&&w.o.sunk)continue;
   if(w.born>seenTo){wallDirty=true;continue;}   // not struck yet, in the picture: with the next
   const o=b.alloc(),f=b.f,dz=sinks&&w.o?GLs.sunkBy(w.o):0;
   if(w.ux!==undefined){
    f[o]=w.x;f[o+1]=w.y;f[o+2]=w.z-dz;f[o+3]=w.size;f[o+4]=w.ux;f[o+5]=w.uy;f[o+6]=w.uz;f[o+7]=w.sv;
    f[o+8]=w.nx3;f[o+9]=w.ny3;f[o+10]=w.nz3;f[o+11]=9;
    b.u[o+12]=C.rgba(w.rgb[0],w.rgb[1],w.rgb[2],w.alpha);f[o+13]=w.seed;f[o+14]=1;f[o+15]=w.p3;f[o+16]=w.p4;
    /* (Clean edges) where its face ends, or 0: not cut */
    const k=w.clip;f[o+17]=k?k[0]:0;f[o+18]=k?k[1]:0;f[o+19]=k?k[2]:0;f[o+20]=k?k[3]:0;f[o+21]=k?k[4]:0;
    continue;
   }
   const n=[0,0,0];let u;
   /* (Walls at any angle 7.67) a mark on a turned face: its normal, and along the face */
   if(w.nx!==undefined&&w.axis!=='z'){n[0]=w.nx;n[1]=w.ny;u=[-w.ny,w.nx,0];}
   else{n[w.axis==='x'?0:w.axis==='y'?1:2]=w.sign;u=w.axis==='z'?[Math.cos(w.rot),Math.sin(w.rot),0]:w.axis==='x'?[0,1,0]:[1,0,0];}
   // Spin the pock mark within the wall plane so no two are aligned.
   const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
   const c=Math.cos(w.rot),s=Math.sin(w.rot);
   const uu=[u[0]*c+v[0]*s,u[1]*c+v[1]*s,u[2]*c+v[2]*s];
   f[o]=w.x;f[o+1]=w.y;f[o+2]=w.z-dz;f[o+3]=w.size;
   f[o+4]=uu[0];f[o+5]=uu[1];f[o+6]=uu[2];f[o+7]=w.size*(w.kind===0?.8:1);
   f[o+8]=n[0];f[o+9]=n[1];f[o+10]=n[2];f[o+11]=w.kind;
   b.u[o+12]=C.rgba(w.rgb[0],w.rgb[1],w.rgb[2],w.alpha);
   f[o+13]=w.seed;f[o+14]=1;f[o+15]=0;f[o+16]=0;f[o+17]=0;f[o+18]=0;f[o+19]=0;f[o+20]=0;f[o+21]=0;
  }
  b.upload();
 }
 // Burning and knocked-out vehicles smoke.
 if(simRef)for(const v of simRef.vehicles){
  const s=vstate.get(v);
  const dead=v.hp<=0||v.destroyed;
  if(!dead&&!(v.fire>0)&&!(v.hp<(v.maxHp||500)*.5))continue;
  const st=s||{};if(!s)vstate.set(v,st);
  st.smokeAt=(st.smokeAt||0)-1;
  if(st.smokeAt<=0&&motes.length<MOTE_CAP-50){
   st.smokeAt=dead?4:10;
   const g=simRef.heightAt?simRef.heightAt(v.x,v.y):0;
   mote({x:v.x+rr(-.6,.6),y:v.y+rr(-.6,.6),z:g+(v.h||2),vx:rr(-.2,.2),vy:rr(-.2,.2),vz:rr(.8,1.6),r0:.4,r1:rr(1.8,3.2),life:rr(4,8),rgb:dead?[46,44,42]:[96,98,100],a0:dead?.55:.35,drag:.3,buoy:.15});
   if(dead&&(v.fire>0||st.burning))mote({x:v.x,y:v.y,z:g+(v.h||2)*.8,r0:.3,r1:rr(.8,1.4),life:rr(.4,.8),rgb:[255,160,70],a0:.7,kind:3,vz:1.2,drag:.5});
  }
 }
}

/* ---- hooks the renderer calls ------------------------------------------------------------------ */
window.CinderGore={
 reset,update,submit,
 bodyCreated(u     ,st     ){const g=pendingGibs.get(u);if(g&&!u.alive){applyGib(u,st,g.spec);pendingGibs.delete(u);}},
 vehicleState(v     ){return vstate.get(v)||null;},
 vehicleDrawn(){},
 staticChanged(){wallDirty=true;},
 /* (Sparks) what a round throws up here, and off a face of this: colours, 0 to 255 (strikes.ts, tracers.ts) */
 ground:groundMaterial,material,
 get level(){return gore;},
 setLevel(l     ){gore=LEVELS.includes(l)?l:'full';try{localStorage.setItem('cinderline.gore',gore);}catch(e){}updateButton();},
 counts:()=>({chunks:chunks.length,motes:motes.length,sparks:sparks.length,marks:marks.length,wall:wallMarks.length,queue:queue.length}),
 /* (Both sides) the marks on a hull, in its own frame (gl-world.ts drawArmourMarks lays them where it is drawn) */
 armourMarks:(v     )=>ARMOUR.get(v)||null,
 debug:()=>({chunks,motes,sparks,marks,wallMarks}),
 /* (Marks on the suit) the marks on a man, for the drawing (gl-world.ts) */
 suitMarksOf(id     ){return SUIT.get(id)||null;},
 /* The spawners, for machines-fx.js (7.0.20): its sparks, spall, smoke, fluid and thrown pieces go into this file's
    particles and pieces, under the same caps, the same physics and the same Gore setting, and are cleared with them. */
 fx:{mote,spark,chunk,groundMark,wallMark,rayBoxes,plasmaStrike,reseed,get sim(){return simRef;}}
};
function updateButton(){
 const b     =document.querySelector('#goreToggle');if(!b)return;
 b.textContent='GORE '+(gore==='full'?'FULL':gore==='restrained'?'LOW':'OFF');
 b.title=gore==='full'?'Gibs where the blast or the calibre warrants them, blood on walls. Click for restrained.':
  gore==='restrained'?'Restrained: only a man at the burst itself is taken apart; no blood on walls. Click to turn off.':
  'No gibs, no wall blood. The simulation is unchanged by this setting. Click for full.';
}
function addButton(){
 const tools=document.querySelector('.view-tools');
 if(!tools||document.querySelector('#goreToggle'))return;
 const b=document.createElement('button');
 b.id='goreToggle';b.style.cssText='width:auto;font-size:9px;letter-spacing:1px;padding:0 6px';
 b.onclick=()=>window.CinderGore.setLevel(LEVELS[(LEVELS.indexOf(gore)+1)%LEVELS.length]);
 tools.append(b);updateButton();
}
addEventListener('DOMContentLoaded',addButton);
if(document.readyState!=='loading')setTimeout(addButton,0);
})();
