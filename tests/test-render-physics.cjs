/* The performance layer and the ragdoll.

   Two kinds of check. The simulation fast paths must give the SAME answers as the code they
   stand in for — not close answers, the same ones — so they are compared directly against the
   original over thousands of rays in real battle geometry, and whole battles are compared by a
   full-precision state digest against the chain with the fast path removed. The ragdoll is
   presentation, so what is checked is that it behaves like a body: it ends on the ground, keeps
   its bone lengths, never produces a non-finite number, stops against walls, falls the way
   bodies.js says it falls, and comes apart only where it was cut. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
require(base+'ragdoll.js');
const S=CinderSim.Simulation,P=S.prototype;
const {Ragdoll,livingPose,J,JOINTS}=CinderRagdoll;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

function battle(seed,squads=6,mapSize=180){
 S.settings={...(S.settings||{}),squads,mapSize,mode:'skirmish',environment:'winter'};
 const sim=new S(seed);if(sim.setAutoplay)sim.setAutoplay(true);return sim;
}
const slowLOS=function(source,target,ignore,b){const r=this.ray(source,target,ignore);return !!(r&&r.o!==b);};

test('Line of sight: the early-exit path returns exactly what the full ray returns',()=>{
 let checked=0,blocked=0;
 for(const seed of [404,91,2026]){
  const sim=battle(seed);
  for(let i=0;i<60*6;i++)sim.step(1/60);
  const men=sim.units.filter(u=>u.alive);
  for(const a of men)for(const b of men){
   if(a===b)continue;
   for(const [sz,tz] of [[1.65,1.4],[.4,.4],[1.1,.95]]){
    const source={x:a.x,y:a.y,z:sim.heightAt(a.x,a.y)+sz},target={x:b.x,y:b.y,z:sim.heightAt(b.x,b.y)+tz};
    const fast=sim.losBlocked(source,target,null,b),slow=slowLOS.call(sim,source,target,null,b);
    assert.equal(fast,slow,`seed ${seed} ${a.id}->${b.id}`);
    checked++;if(slow)blocked++;
   }
  }
  // Vehicles as observers and as targets take the original path and must agree too.
  for(const v of sim.vehicles)for(const b of men){
   const source={x:v.x,y:v.y,z:sim.heightAt(v.x,v.y)+2},target={x:b.x,y:b.y,z:sim.heightAt(b.x,b.y)+1.4};
   assert.equal(sim.losBlocked(source,target,v,b),slowLOS.call(sim,source,target,v,b));checked++;
  }
 }
 assert.ok(checked>20000,'enough rays: '+checked);
 assert.ok(blocked>checked*.2&&blocked<checked*.98,'a mix of clear and blocked lines: '+blocked+'/'+checked);
});

function digest(sim){
 const h=crypto.createHash('sha1');
 h.update(sim.time+'|'+JSON.stringify(sim.stats));
 for(const u of sim.units)h.update([u.id,u.x,u.y,u.alive,u.posture,u.suppression,u.hp,(u.seen||[]).join(',')].join(';'));
 for(const o of sim.objects)h.update(String(o.hp));
 return h.digest('hex');
}
test('A whole battle is identical with and without the fast path',()=>{
 const fast=P.losBlocked;
 for(const seed of [7,404]){
  const a=battle(seed,6);for(let i=0;i<60*15;i++)a.step(1/60);
  P.losBlocked=slowLOS;
  try{const b=battle(seed,6);for(let i=0;i<60*15;i++)b.step(1/60);assert.equal(digest(a),digest(b),'seed '+seed);}
  finally{P.losBlocked=fast;}
 }
});

/* 2.5: the router and the terrain probe have faster forms; each must give the reference's answer. */
const samePath=(p,q)=>p.length===q.length&&p.every((c,i)=>c.x===q[i].x&&c.y===q[i].y);
test('Routes: the memoised router returns exactly the reference router\'s route',()=>{
 /* 6.3.3: with Traverse off. The reference router is the 2.5 one and knows no crossings; a man who can get over a wall
    is now routed over it by the router and its classic twin alike (test-engine-60-routes.cjs holds those two together
    with crossings on). What this checks is the memo's exactness, which crossings do not touch. */
 const TVM=S.traverseModel,tw=TVM&&TVM.on;if(TVM)TVM.on=false;
 /* 7.8: with Ways off too. A foot route over 60 m is planned coarse on the fields and walked a leg at a time, and the reference
    router knows no legs; test-ways-78.cjs holds the leg search to the classic's answer and test-engine-60-routes.cjs the fast
    search to the classic's with the model on. */
 const WM=S.waysModel,ww=WM&&WM.on;if(WM)WM.on=false;
 try{
 let checked=0;
 for(const [mode,seed,size] of [['skirmish',404,180],['trench',7,180]]){
  S.settings={...(S.settings||{}),squads:4,mapSize:size,mode,environment:'winter',garrison:24};
  const sim=new S(seed);sim.setAutoplay(true);
  const fast=P.pathTo;
  P.pathTo=function(u,target,vehicle){
   const a=fast.call(this,u,target,vehicle),b=this.pathToReference(u,target,vehicle);
   assert(samePath(a,b),mode+' seed '+seed+': a route differs at t='+this.time.toFixed(2));checked++;return b;};
  try{for(let i=0;i<30*25;i++)sim.step(1/30);}finally{P.pathTo=fast;}
 }
 assert(checked>150,'only '+checked+' routes were compared');
 }finally{if(TVM)TVM.on=tw;if(WM)WM.on=ww;}
});
test('Ground: the coarse-grid terrain probe returns exactly the reference probe\'s answer',()=>{
 const sim=battle(91,4,240);
 let r=99;const R=()=>{r=(1664525*r+1013904223)>>>0;return r/4294967296;};
 const same=(p,q)=>p===null&&q===null||!!(p&&q&&p.t===q.t);
 for(let k=0;k<60000;k++){
  const a={x:R()*sim.map.w,y:R()*sim.map.h,z:(R()-.3)*3},len=R()<.5?R()*20:R()*200,ang=R()*6.283;
  const b={x:a.x+Math.cos(ang)*len,y:a.y+Math.sin(ang)*len,z:(R()-.3)*3};
  const cap=R()<.4?undefined:R()*1.1;
  assert(same(sim.groundHit(a,b,cap),sim.groundHitReference(a,b,cap)),'segment '+k+' differs');
 }
});
test('A whole battle is identical with the reference router and terrain probe',()=>{
 /* 6.3.3: with Traverse off, as the routes check above: the reference router knows no crossings. */
 const pathTo=P.pathTo,ground=P.groundHit,TVM=S.traverseModel,tw=TVM&&TVM.on;if(TVM)TVM.on=false;
 const WM=S.waysModel,ww=WM&&WM.on;if(WM)WM.on=false;   /* 7.8: and no fields or legs, which the reference router has not */
 try{
 const a=battle(2026,6);for(let i=0;i<60*15;i++)a.step(1/60);
 P.pathTo=P.pathToReference;P.groundHit=P.groundHitReference;
 try{const b=battle(2026,6);for(let i=0;i<60*15;i++)b.step(1/60);assert.equal(digest(a),digest(b));}
 finally{P.pathTo=pathTo;P.groundHit=ground;}
 }finally{if(TVM)TVM.on=tw;if(WM)WM.on=ww;}
});

test('Aid posts: the cached lookup agrees with a full filter of the structures',()=>{
 const sim=battle(55,4);for(let i=0;i<60*3;i++)sim.step(1/60);
 for(const team of [0,1]){
  const want=sim.objects.filter(o=>o.hp>0&&o.fixture==='aid'&&(o.team===undefined||o.team===team));
  assert.deepEqual(sim.aidPosts(team),want);
 }
 // A post built during the battle is found, and one destroyed is not.
 const o=sim.object?sim.object(20,20,3,3,2,'brick',100):null;
 if(o){o.fixture='aid';o.team=0;assert.ok(sim.aidPosts(0).includes(o));o.hp=0;assert.ok(!sim.aidPosts(0).includes(o));}
});

/* ---- the ragdoll ------------------------------------------------------------------------------ */
const pose=new Float32Array(JOINTS*3);
function fall(mode,opt={}){
 livingPose(pose,{x:10,y:10,g:0,facing:0,posture:opt.posture||'stand',moving:!!opt.speed,pace:'run',phase:.5,aiming:true,weapon:'RIFLE'});
 const rd=new Ragdoll(pose,{mode,duration:opt.duration||.8,facing:0,fall:opt.fall||{x:1,y:0},carry:{x:opt.speed||0,y:0},
  seed:opt.seed||3,heightAt:opt.heightAt||(()=>0),boxes:opt.boxes||[],settle:opt.settle,side:1});
 for(let i=0;i<600&&!rd.done;i++)rd.step(1/60);
 return rd;
}
/* (Right-handed 7.234) in this world (x east, y south, a left-handed frame) his front is across x up, across his left
   shoulder to his right: he is face down when that points down. Up x across was his front only while every man was his
   own mirror image. */
function faceDown(rd){const P=rd.p,ax=P[J.rSh*3]-P[J.lSh*3],ay=P[J.rSh*3+1]-P[J.lSh*3+1],ux=P[3]-P[0],uy=P[4]-P[1];return ax*uy-ay*ux<0;}

test('Every way of going down ends on the ground, finite, with bones the length they were',()=>{
 for(const mode of ['dropped','crumpled','folded','pitched','slumped'])for(const posture of ['stand','crouch','prone']){
  const rd=fall(mode,{posture,speed:mode==='pitched'?4:0,duration:mode==='folded'?1.5:.8});
  assert.ok(rd.done,mode+' '+posture+' comes to rest');
  for(let i=0;i<rd.n*3;i++)assert.ok(Number.isFinite(rd.p[i]));
  for(let i=0;i<15;i++)assert.ok(rd.p[i*3+2]<.45,`${mode}/${posture} joint ${i} is down (${rd.p[i*3+2].toFixed(2)})`);
  for(const c of rd.cons)if(c[4]===0)assert.ok(Math.abs(rd.dist(c[0],c[1])-c[2])<.01,'bone kept its length');
 }
});

test('A running man goes down along his run and on his face; a dropped man goes down under himself',()=>{
 const run=fall('pitched',{speed:4,settle:'face',duration:1.07});
 assert.ok(run.p[0]>11,'carried forward by his own speed: '+run.p[0].toFixed(2));
 assert.ok(faceDown(run),'face down');
 const drop=fall('dropped',{duration:.74});
 assert.ok(Math.abs(drop.p[0]-10)<.6,'barely displaced: '+drop.p[0].toFixed(2));
});

test('The time to reach the ground is a fall, not a teleport',()=>{
 livingPose(pose,{x:0,y:0,g:0,facing:0,posture:'stand'});
 const rd=new Ragdoll(pose,{mode:'dropped',duration:.74,facing:0,seed:5,heightAt:()=>0});
 let t=0;while(rd.p[J.chest*3+2]>.45&&t<3){rd.step(1/60);t+=1/60;}
 // A free fall from chest height is about half a second; a limp collapse through the knees
 // can only be slower than that.
 assert.ok(t>.45&&t<2.5,'chest down after '+t.toFixed(2)+' s');
});

test('A wall stops a body and a slope carries it',()=>{
 const wall={x:10.7,y:10,z:0,w:.4,d:4,h:2.5};
 const rd=fall('pitched',{speed:5,boxes:[wall]});
 for(let i=0;i<15;i++)assert.ok(rd.p[i*3]<wall.x-wall.w/2+.02,'no joint through the wall');
 const slope=(x,y)=>(x-10)*.3;
 const s=fall('dropped',{heightAt:slope});
 for(let i=0;i<15;i++)assert.ok(s.p[i*3+2]>=slope(s.p[i*3],s.p[i*3+1])-.001,'above the ground everywhere');
});

test('Cutting a limb separates exactly that limb, and the trunk stays whole',()=>{
 const rd=fall('dropped');
 const n0=rd.n;
 const gone=rd.sever(J.lSh,J.lEl,{x:0,y:3,z:3});
 assert.ok(gone.has(J.lEl)&&gone.has(J.lHa)&&!gone.has(J.chest)&&!gone.has(J.rHa));
 assert.equal(rd.n,n0+1,'one twin joint for the cut');
 rd.done=false;for(let i=0;i<600&&!rd.done;i++)rd.step(1/60);
 /* The part that left is no longer at the stump. (This used to read the stump-to-elbow distance,
    which is the upper arm's own length when nothing has moved at all, so it passed whether or not
    the arm went anywhere; the twin joint the cut made is what actually left.) */
 assert.ok(rd.dist(J.lSh,n0)>.1,'the arm went somewhere: '+rd.dist(J.lSh,n0).toFixed(2)+' m from the stump');
 assert.ok(Math.abs(rd.dist(J.lSh,J.rSh)-.38)<.02,'the shoulders are still a pair');
 assert.equal(rd.sever(J.lSh,J.lEl,{x:0,y:0,z:0}),null,'a limb cannot be cut twice');
});

/* Before 2.3 about one fall in ten threw a limb a metre or more back into the air a second after
   the body had landed, and the worst put the whole man nearly four metres up: the knee hinge and
   the late roll both moved joints without cancelling the velocity that moving them created. */
test('Nothing launches: a body that has landed stays on the ground',()=>{
 let worst=0,where='';
 for(const alive of [0,1])for(const mode of ['dropped','crumpled','folded','pitched','slumped'])
  for(const posture of ['stand','crouch','prone'])for(const settle of ['side','face','back'])for(let seed=1;seed<=4;seed++){
   livingPose(pose,{x:10,y:10,g:0,facing:0,posture,moving:mode==='pitched',pace:'run',phase:.5,aiming:true,weapon:'RIFLE'});
   const rd=new Ragdoll(pose,{mode,duration:mode==='folded'?1.5:.8,facing:0,fall:{x:1,y:0},carry:{x:mode==='pitched'?4:0,y:0},
    seed,heightAt:()=>0,settle,side:seed%2?1:-1,alive,woundJoint:J.chest});
   for(let f=0;f<480;f++){rd.done=false;rd.step(1/60);
    if(rd.t>1.6)for(let j=0;j<15;j++)if(rd.p[j*3+2]>worst){worst=rd.p[j*3+2];where=`${mode}/${posture}/${settle}/${seed}/${alive?'wounded':'dead'}`;}}
  }
 assert.ok(worst<.9,'highest joint after landing '+worst.toFixed(2)+' m ('+where+')');
});

test('A wounded man who is awake keeps moving on the ground; a dead one lies still',()=>{
 const run=alive=>{
  livingPose(pose,{x:10,y:10,g:0,facing:0,posture:'stand',aiming:true,weapon:'RIFLE'});
  const rd=new Ragdoll(pose,{mode:'folded',duration:1.5,facing:0,seed:7,heightAt:()=>0,settle:'side',side:1,alive,woundJoint:J.pelvis});
  for(let i=0;i<300;i++)rd.step(1/60);
  const before=Float32Array.from(rd.p);let travel=0;
  for(let i=0;i<180;i++){rd.step(1/60);}
  for(let j=0;j<15;j++)travel+=Math.hypot(rd.p[j*3]-before[j*3],rd.p[j*3+1]-before[j*3+1],rd.p[j*3+2]-before[j*3+2]);
  const trunk=Math.max(rd.p[J.pelvis*3+2],rd.p[J.chest*3+2]);
  return{travel,trunk,rd};
 };
 const awake=run(1),dead=run(0);
 assert.ok(awake.travel>.05,'the casualty moves: '+awake.travel.toFixed(3));
 assert.ok(dead.travel<.02,'the body does not: '+dead.travel.toFixed(3));
 assert.ok(awake.trunk<.45,'and he is still lying down: trunk at '+awake.trunk.toFixed(2)+' m');
 // His hand is on the wound, or close to it.
 const P=awake.rd.p,hand=Math.min(awake.rd.dist(J.lHa,J.pelvis),awake.rd.dist(J.rHa,J.pelvis));
 assert.ok(hand<.35,'a hand on the wound: '+hand.toFixed(2)+' m');
 void P;
});

test('A held body hangs from the hands holding it',()=>{
 livingPose(pose,{x:10,y:10,g:0,facing:0,posture:'prone',weapon:'RIFLE'});
 const rd=new Ragdoll(pose,{mode:'slumped',duration:.5,facing:0,seed:2,heightAt:()=>0});
 for(let i=0;i<120;i++)rd.step(1/60);
 // Dragged by the collar: both shoulders held half a metre up, moving at a walk.
 for(let f=0;f<240;f++){
  const x=10+f/60*1.2;
  rd.setPins([{j:J.lSh,x:x+.1,y:10.18,z:.5,k:.5},{j:J.rSh,x:x+.1,y:9.82,z:.5,k:.5}]);
  rd.step(1/60);
 }
 const P=rd.p;
 assert.ok(Math.abs(P[J.lSh*3+2]-.5)<.08,'the shoulders are where the hands are');
 assert.ok(P[J.pelvis*3]<P[J.chest*3],'the trunk trails behind the hands');
 assert.ok(Math.min(P[J.lFo*3+2],P[J.rFo*3+2])<.15,'the feet drag on the ground');
 for(let i=0;i<rd.n*3;i++)assert.ok(Number.isFinite(P[i]));
 // Let go, and he goes back to the ground.
 rd.setPins(null);for(let i=0;i<180;i++)rd.step(1/60);
 assert.ok(rd.p[J.chest*3+2]<.35,'set down: chest at '+rd.p[J.chest*3+2].toFixed(2));
});

test('The ragdoll is deterministic',()=>{
 const a=fall('crumpled',{seed:11}),b=fall('crumpled',{seed:11});
 assert.deepEqual([...a.p],[...b.p]);
});

console.log(n+' passed');
