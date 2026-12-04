/* Engine 6.0 — the picture between the steps (draw-tween.js, game.js frame, gl-world.js, pov-control.js).

   Shape and direction, and exactness where the claim is exactness. The battle steps at a fixed rate and the screen
   draws whenever it draws; the drawing now puts everything between the last two steps, steps on a budget of wall
   time, turns a watched man's head as a head turns and his legs the way he is going. None of that may touch the
   battle, so the first checks are that a battle stepped for the drawing — every step bracketed, every man, vehicle
   and round read between the steps at every frame — ends bit for bit where the same battle stepped bare does. Then:
   that between two steps a man is on the straight line between them and his trunk turns the short way, and that a
   jump is drawn as a jump; that at sixty frames a second on a thirtieth-of-a-second step a man moving is drawn
   moving on every frame, evenly, where he used to stand still on every other one; that a battle too dear for real
   time plays a step a picture instead of in lurches; that a watched head turns from rest, no faster than a head,
   into rest; and that the drawn legs no longer flick at a threshold. Runs in about a minute. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
const order=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
const TW=require(base+'draw-tween.js');
const S=CinderSim.Simulation;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
function battle(mode,seed,squads=4,mapSize=180){
 S.settings={mode,squads,mapSize,environment:'winter',armour:'full',transport:'full'};
 const sim=new S(seed);if(sim.setAutoplay)sim.setAutoplay(true);return sim;
}
const {wrap}=TW,PI=Math.PI,DEG=180/PI;
let seedR=12345;const rnd=()=>(seedR=(Math.imul(seedR,1103515245)+12345)>>>0)/4294967296;
const men=sim=>sim.units.filter(u=>!u.vehicle);
/* What the drawing would have read had it been a page: every man, vehicle and round, between the steps. */
const RB={};
function readAll(sim){
 let acc=0;
 for(const u of sim.units){const x=TW.x(u),y=TW.y(u),a=TW.angle(u),h=TW.head(u),t=TW.travel(u);acc+=(x||0)+(y||0)+(a||0)+(h||0)+(t||0);}
 for(const v of sim.vehicles||[]){const x=TW.x(v),y=TW.y(v),a=TW.angle(v),t=TW.turret(v);acc+=(x||0)+(y||0)+(a||0)+(t||0);}
 for(const p of sim.projectiles||[]){TW.round(p,RB);acc+=RB.hx+RB.tx;}
 return acc;
}

test('The drawing is loaded with the page, after the battle: draw-tween.js comes after portraits.js (so a headless battle never sees it) and before game.js and gl-world.js, which read it',()=>{
 const at=f=>order.indexOf(f);
 assert(at('draw-tween.js')>at('portraits.js'),'draw-tween.js must load after portraits.js');
 assert(at('draw-tween.js')<at('game.js')&&at('draw-tween.js')<at('gl-world.js')&&at('draw-tween.js')<at('pov-control.js'),'draw-tween.js must load before the files that read it');
 assert.equal(typeof globalThis.CinderTween,'undefined','loading the battle must not have loaded the drawing');
});

test('The short way round: angles are put between steps through the nearer side, and wrap stays in -π..π',()=>{
 const a=350/DEG,b=10/DEG;
 assert(Math.abs(wrap(TW.lerpAngle(a,b,.5)))<1e-12,'350° to 10° halfway is 0°');
 assert(Math.abs(wrap(TW.lerpAngle(b,a,.25)-5/DEG))<1e-12,'10° to 350° a quarter of the way is 5°');
 for(let i=0;i<1000;i++){const x=(rnd()-.5)*100;const w=wrap(x);assert(w>=-PI&&w<PI);assert(Math.abs(Math.sin(w)-Math.sin(x))<1e-9&&Math.abs(Math.cos(w)-Math.cos(x))<1e-9);}
});

test('A battle stepped for the drawing is the same battle, bit for bit: every step bracketed and everything read between the steps at every frame, against the same battle stepped bare (Object.is on every man, vehicle and round)',()=>{
 for(const [mode,seed,squads,map,secs] of [['skirmish',7,4,180,40],['battle',11,6,240,30]]){
  const bare=battle(mode,seed,squads,map),drawn=battle(mode,seed,squads,map),h=1/30;
  let frames=0;
  for(let i=0;i<secs*30&&!bare.result;i++){
   bare.step(h);
   TW.before(drawn);drawn.step(h);TW.after(drawn);
   /* Two frames a step, at an arbitrary point between the steps each time. */
   for(let k=0;k<2;k++){TW.frame(drawn,rnd(),h);readAll(drawn);frames++;}
   if(i%150===149||bare.result){
    assert.equal(drawn.units.length,bare.units.length);
    for(let j=0;j<bare.units.length;j++){
     const a=bare.units[j],b=drawn.units[j];
     for(const k of ['x','y','facing','head','_travel','_speed','hp','suppression','fatigue','alive','posture','intent','aimTarget'])
      assert(Object.is(a[k],b[k]),mode+' '+seed+' t='+bare.time.toFixed(2)+' man '+a.id+' '+k+': '+a[k]+' vs '+b[k]);
    }
    for(let j=0;j<(bare.vehicles||[]).length;j++){const a=bare.vehicles[j],b=drawn.vehicles[j];for(const k of ['x','y','angle','turretAngle','hp'])assert(Object.is(a[k],b[k]),'vehicle '+a.id+' '+k);}
    assert.equal(drawn.projectiles.length,bare.projectiles.length);
    for(let j=0;j<bare.projectiles.length;j++)for(const k of ['x','y','z'])assert(Object.is(bare.projectiles[j][k],drawn.projectiles[j][k]));
   }
  }
  /* A fight to step through (6.3.2: with bodies, physique.js, the skirmish on seed 7 fires 20 rounds in its 40 s where it
     fired more; the check is the drawing's, not the fight's size). */
  assert(bare.stats.shots>10,mode+': expected a fight, saw '+bare.stats.shots+' shots');
  assert.equal(JSON.stringify(drawn.stats),JSON.stringify(bare.stats));
  console.log('  '+mode+' seed '+seed+': '+Math.round(bare.time)+' s, '+bare.units.length+' men, '+(bare.vehicles||[]).length+' vehicles, '+bare.stats.shots+' shots, '+frames+' frames read between the steps, identical');
 }
});

test('Between two steps a man is on the straight line between where they left him, his trunk and head turned the short way; at the end of the step he is exactly where the battle has him',()=>{
 const sim=battle('skirmish',5),h=1/30;
 for(let i=0;i<300;i++)sim.step(h);
 let checked=0,turned=0,moved=0;
 for(let s=0;s<120;s++){
  const prev=sim.units.map(u=>({x:u.x,y:u.y,a:u.angle,hd:u.head,alive:u.alive,mounted:u.mounted,vehicle:u.vehicle,carried:u.carried,drag:u.draggedBy}));
  TW.before(sim);sim.step(h);TW.after(sim);
  for(const al of [0,.25,.5,.75,1]){
   TW.frame(sim,al,h);
   sim.units.forEach((u,j)=>{
    const p=prev[j];
    const same=p.alive===u.alive&&!!p.mounted===!!u.mounted&&!!p.vehicle===!!u.vehicle&&!!p.carried===!!u.carried&&(p.drag!=null)===(u.draggedBy!=null);
    const near=Math.hypot(u.x-p.x,u.y-p.y)<=TW.LIMIT.man;
    if(al===1||!same||!near){assert(Object.is(TW.x(u),u.x)&&Object.is(TW.y(u),u.y),'live where he cannot be put between');if(al===1)assert(Object.is(TW.angle(u),u.angle));return;}
    assert(Object.is(TW.x(u),p.x+(u.x-p.x)*al)&&Object.is(TW.y(u),p.y+(u.y-p.y)*al),'man '+u.id+' off the line at '+al);
    const d=wrap(u.angle-p.a);
    if(Math.abs(d)<=TW.SNAP)assert(Math.abs(wrap(TW.angle(u)-(p.a+d*al)))<1e-12,'trunk of man '+u.id);
    else assert(Object.is(TW.angle(u),u.angle),'a placement is not a turn');
    const dh=wrap(u.head-p.hd);
    if(Math.abs(dh)<=TW.SNAP)assert(Math.abs(wrap(TW.head(u)-(p.hd+dh*al)))<1e-12,'head of man '+u.id);
    checked++;if(Math.abs(d)>1e-4)turned++;if(Math.hypot(u.x-p.x,u.y-p.y)>1e-3)moved++;
   });
  }
 }
 assert(checked>5000&&moved>500&&turned>200,'too little to check: '+checked+' '+moved+' '+turned);
 console.log('  '+checked+' man-frames between steps, '+moved+' of them moving and '+turned+' turning');
});

test('A jump is drawn where he lands, not slid there: further than a man can go in a step, a change of state in it, or a move made after it',()=>{
 const sim=battle('skirmish',9),h=1/30;
 for(let i=0;i<200;i++)sim.step(h);
 const ms=men(sim).filter(u=>u.alive).slice(0,3);assert(ms.length===3);
 const [a,b,c]=ms;
 TW.before(sim);sim.step(h);
 const ax=a.x,ay=a.y;a.x+=10;          // a teleport inside the step
 const bm=b.mounted;b.mounted=!bm;     // got into (or out of) something in it
 TW.after(sim);
 TW.frame(sim,.5,h);
 assert(Object.is(TW.x(a),a.x)&&Object.is(TW.y(a),a.y),'ten metres in a step is a jump');
 assert(Object.is(TW.x(b),b.x),'a man who changed state in the step is drawn where he is');
 const cx=TW.x(c);c.x+=.4;            // an editor moving him after the step
 assert(Object.is(TW.x(c),c.x),'a man moved after the step is drawn where he was put');
 c.x-=.4;assert(Object.is(TW.x(c),cx),'and back between the steps once he is where the step left him');
 a.x=ax;a.y=ay;b.mounted=bm;
 /* A step taken without the drawing seeing it leaves nothing to put between: everything is live. */
 sim.step(h);TW.frame(sim,.5,h);
 assert(!TW.valid&&Object.is(TW.x(c),c.x)&&TW.alpha===1);
});

test('At sixty frames a second on a thirtieth-of-a-second step a man is drawn moving on every frame and evenly, where he stood still on every other one; and his trunk turns on every frame',()=>{
 const sim=battle('skirmish',3),h=1/30,F=1/60;
 for(let i=0;i<240;i++)sim.step(h);
 let acc=0;
 const track=new Map();
 for(let f=0;f<900;f++){
  acc+=F;
  const r=TW.runSteps(acc,h,1e9,10,()=>0,()=>{TW.before(sim);sim.step(h);TW.after(sim);});acc=r.acc;
  TW.frame(sim,acc/h,h);
  for(const u of sim.units){
   if(!u.alive||u.vehicle||u.mounted)continue;
   let t=track.get(u);if(!t){t={raw:[],drawn:[],ra:[],da:[]};track.set(u,t);}
   t.raw.push([u.x,u.y]);t.drawn.push([TW.x(u),TW.y(u)]);t.ra.push(u.angle);t.da.push(TW.angle(u));
  }
 }
 /* Per frame, how far he went; among frames inside a stretch where he was moving at a steady pace. */
 const stat={raw:{still:0,n:0,uneven:0},drawn:{still:0,n:0,uneven:0},rawA:{still:0,n:0},drawnA:{still:0,n:0}};
 for(const t of track.values()){
  const N=t.raw.length;if(N<20)continue;
  const step=(P,i)=>Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
  for(let i=4;i<N;i++){
   /* Moving steadily: over the four frames (two steps) around this one, the battle moved him a similar amount each step. */
   const s1=Math.hypot(t.raw[i][0]-t.raw[i-2][0],t.raw[i][1]-t.raw[i-2][1]),s0=Math.hypot(t.raw[i-2][0]-t.raw[i-4][0],t.raw[i-2][1]-t.raw[i-4][1]);
   if(s0<.02||s1<.02||Math.abs(s1-s0)>.15*s0)continue;
   for(const k of ['raw','drawn']){
    const P=t[k],d=step(P,i),dp=step(P,i-1);stat[k].n++;
    if(d<1e-9)stat[k].still++;
    if(Math.abs(d-dp)>.5*Math.max(d,dp))stat[k].uneven++;
   }
  }
  for(let i=4;i<N;i++){
   const w1=Math.abs(wrap(t.ra[i]-t.ra[i-2])),w0=Math.abs(wrap(t.ra[i-2]-t.ra[i-4]));
   if(w0<.02||w1<.02||w0>1||w1>1)continue;
   for(const [k,A] of [['rawA',t.ra],['drawnA',t.da]]){stat[k].n++;if(Math.abs(wrap(A[i]-A[i-1]))<1e-9)stat[k].still++;}
  }
 }
 const pc=(a,b)=>(100*a/Math.max(1,b)).toFixed(1)+'%';
 console.log('  walking, '+stat.drawn.n+' man-frames: standing still on '+pc(stat.raw.still,stat.raw.n)+' of frames drawn from the latest step, '+pc(stat.drawn.still,stat.drawn.n)+' drawn between steps; uneven (a frame\'s move half again or less than the last) '+pc(stat.raw.uneven,stat.raw.n)+' -> '+pc(stat.drawn.uneven,stat.drawn.n));
 console.log('  turning, '+stat.drawnA.n+' man-frames: trunk still on '+pc(stat.rawA.still,stat.rawA.n)+' -> '+pc(stat.drawnA.still,stat.drawnA.n)+' of frames');
 assert(stat.drawn.n>2000&&stat.drawnA.n>200,'too few steady frames: '+stat.drawn.n+' '+stat.drawnA.n);
 assert(stat.raw.still/stat.raw.n>.4,'drawn from the latest step, every other frame should stand still');
 assert(stat.drawn.still/stat.drawn.n<.01,'between the steps, he should move on every frame');
 assert(stat.drawn.uneven/stat.drawn.n<.1&&stat.raw.uneven/stat.raw.n>.8);
 assert(stat.rawA.still/stat.rawA.n>.4&&stat.drawnA.still/stat.drawnA.n<.01);
});

test('A tracer\'s tail is never drawn behind where its round came from: a burst\'s fragments, a mounted gun\'s rounds and the player\'s own, none of which move in the step they are made in',()=>{
 /* Behind the origin along the line of flight, in metres, of the tail as drawn (`RB`) and as it would be one whole
    step's flight behind the head; the origin is where the round was when it was first seen after a step. */
 const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation']};
 const behind=(p,O,tx,ty,tz)=>{const dx=p.x-p.px,dy=p.y-p.py,dz=p.z-p.pz,L=Math.hypot(dx,dy,dz);return L<1e-6?0:-((tx-O[0])*dx+(ty-O[1])*dy+(tz-O[2])*dz)/L;};
 function tails(settings,seed,secs,each){
  S.settings=JSON.parse(JSON.stringify(settings));
  const sim=new S(seed);sim.setAutoplay(true);
  const h=sim.stepSeconds||1/30,origin=new WeakMap(),st={};
  const watch=(p,O,k)=>{
   if(!Number.isFinite(p.x+p.y+p.z+p.px+p.py+p.pz))return;
   TW.round(p,RB);const s=st[k]||(st[k]={frames:0,wouldBe:0,drawn:0});s.frames++;
   if(RB.fresh)return;
   if(behind(p,O,RB.hx-(p.x-p.px),RB.hy-(p.y-p.py),RB.hz-(p.z-p.pz))>.05)s.wouldBe++;
   if(behind(p,O,RB.tx,RB.ty,RB.tz)>1e-9)s.drawn++;
  };
  for(let i=0;i<Math.round(secs/h)&&!sim.result;i++){
   each?.(sim,i);
   for(const p of sim.projectiles)if(!origin.has(p))origin.set(p,[p.px,p.py,p.pz]);
   TW.before(sim);sim.step(h);TW.after(sim);
   for(const p of sim.projectiles)if(!origin.has(p))origin.set(p,[p.px,p.py,p.pz]);
   for(const al of [.02,.3,.7]){TW.frame(sim,al,h);for(const p of sim.projectiles)watch(p,origin.get(p),p.player?'player':p.kind==='fragment'?'fragment':typeof p.owner==='string'&&p.owner.includes(':mount:')?'mounted':'round');}
  }
  return st;
 }
 const land=tails({...tac,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',fireSupport:'mortars',squads:6,landingScale:'company',landingPrep:{}},2,50);
 const armour=tails({...tac,environment:'woodland',mode:'skirmish',mapSize:360,squads:12,armour:'auto',transport:'seeded',fireSupport:'combined'},2,25);
 /* The player's round, fired between steps (possess.js), straight up and a little out so nothing stops it at once. */
 let fired=0;
 const player=tails({mode:'skirmish',squads:4,mapSize:180,environment:'winter',armour:'none',transport:'none'},4,5,(sim,i)=>{
  if(i<60||i%20)return;
  const u=sim.units.find(v=>v.alive&&v.team===0&&!v.vehicle&&!v.mounted);if(!u)return;
  if(!u.possessed)sim.possess(u);u.cooldown=0;u.reloadUntil=0;
  const o={x:u.x,y:u.y,z:sim.heightAt(u.x,u.y)+1.5},a=i*.7,c=Math.cos(a),s=Math.sin(a);
  const r=sim.playerFire(u,null,{launch:{origin:o,dir:{x:.3*c,y:.3*s,z:.954},up:{x:-.954*c,y:-.954*s,z:.3},right:{x:-s,y:c,z:0}},ads:true});
  if(r&&r.fired)fired++;
 });
 console.log('  frames of tails drawn behind where the round came from, against those one whole step\'s flight behind would have been: '+JSON.stringify({landing:land,armour,player}));
 for(const [name,st] of [['landing',land],['armour',armour],['player',player]])for(const k in st)assert.equal(st[k].drawn,0,name+' '+k+': a tail was drawn behind where its round came from');
 assert(land.fragment&&land.fragment.wouldBe>20,'the landing\'s fragments never needed it, so this proves nothing: '+JSON.stringify(land.fragment));
 assert(armour.mounted&&armour.mounted.wouldBe>5,'no mounted gun\'s round needed it: '+JSON.stringify(armour));
 assert(fired>=3&&player.player&&player.player.wouldBe>0,'the player\'s rounds did not need it ('+fired+' fired): '+JSON.stringify(player));
});

test('Stepping keeps to a budget of wall time: cheap steps catch up, dear ones run a step a picture and the debt is let go; every step is the same step',()=>{
 const h=1/60;
 const run=(acc,cost,budget)=>{let t=0,steps=[];const r=TW.runSteps(acc,h,budget,10,()=>t,()=>{steps.push(h);t+=cost;});return{...r,steps};};
 let r=run(5*h,1,12);assert.equal(r.n,5);assert(r.acc<h&&r.dropped===0,'cheap steps catch up the whole debt');
 r=run(3.5*h,20,12);assert.equal(r.n,1);assert(r.acc===h&&Math.abs(r.dropped-1.5*h)<1e-12,'a dear step runs once and the rest is let go');
 r=run(5*h,5,12);assert.equal(r.n,2,'a third step at the mean of two would overrun');
 r=run(.5*h,5,12);assert.equal(r.n,0);assert(r.acc===.5*h&&r.dropped===0);
 assert(r.steps.every(s=>s===h));
 /* The frame loop, emulated: 60 Hz pictures, a step that costs 20 ms and a picture that costs 5. The old loop (up to
    ten steps a frame, elapsed capped at 80 ms) against the new. */
 const VS=1000/60;
 function loop(budgeted,cost,render,frames){
  let wall=0,last=0,acc=0,tick=0;const per=[],drawn=[];
  for(let f=0;f<frames;f++){
   const elapsed=Math.min(.08,(wall-last)/1000);last=wall;acc+=elapsed;
   let n=0;const t0=wall;
   if(budgeted){const r=TW.runSteps(acc,h,12,10,()=>wall,()=>{wall+=cost;tick++;});acc=r.acc;n=r.n;}
   else while(acc>=h&&n++<10){wall+=cost;acc-=h;tick++;}
   wall+=render;per.push(n);drawn.push(budgeted?tick*h-(1-Math.min(1,acc/h))*h:tick*h);
   wall=Math.ceil(wall/VS)*VS;          // the next picture waits for the screen
  }
  const fr=per.slice(20),dd=drawn.slice(21).map((d,i)=>d-drawn[20+i]);
  const mean=dd.reduce((a,b)=>a+b,0)/dd.length,sd=Math.sqrt(dd.reduce((a,b)=>a+(b-mean)**2,0)/dd.length);
  return{stepsPerFrame:[Math.min(...fr),Math.max(...fr)],rate:mean/(VS*Math.ceil((cost+render)/VS)/1000),jerk:sd/mean,fps:1000/(wall/frames)};
 }
 const old=loop(false,20,5,200),neu=loop(true,20,5,200);
 console.log('  20 ms steps: old loop '+old.fps.toFixed(0)+' fps, '+old.stepsPerFrame.join('-')+' steps a picture, battle drawn per picture varies '+(old.jerk*100).toFixed(0)+'%; budgeted '+neu.fps.toFixed(0)+' fps, '+neu.stepsPerFrame.join('-')+' a picture, varies '+(neu.jerk*100).toFixed(0)+'%');
 assert.deepEqual(neu.stepsPerFrame,[1,1],'a step a picture');
 assert(neu.jerk<.01,'the battle moves the same amount every picture');
 assert(neu.fps>old.fps*1.5,'and the pictures come faster');
 const cheap=loop(true,2,5,200);
 assert(Math.abs(cheap.rate-1)<.02,'a cheap battle still runs in real time: '+cheap.rate.toFixed(3));
});

test('A watched man\'s head turns as a head does: from rest, no faster than about 600 degrees a second, into rest, never past where it is going, the short way round',()=>{
 for(const fps of [30,60,144])for(const deg of [10,30,90,170]){
  const s=TW.headInit(0),dt=1/fps,tgt=deg/DEG;let x=0,peak=0,first=null,over=0,back=0;
  for(let i=0;i<fps*1.5;i++){const nx=TW.headTurn(s,tgt,dt),v=(nx-x)/dt;if(first==null)first=v;peak=Math.max(peak,v);over=Math.max(over,nx-tgt);if(nx<x-1e-12)back++;x=nx;}
  assert(peak*DEG<=600.5,deg+'° at '+fps+' fps peaked at '+(peak*DEG).toFixed(0)+'°/s');
  assert(over<1e-6&&back===0,'no overshoot, no coming back');
  assert(Math.abs(x-tgt)<.002,'and it gets there');
  if(fps>=60&&deg>=30)assert(first<.25*peak,'it starts from rest: first frame '+(first*DEG).toFixed(0)+' of a peak of '+(peak*DEG).toFixed(0)+'°/s');
  if(fps===60&&deg===90)console.log('  90° at 60 fps: first frame '+(first*DEG).toFixed(0)+'°/s, peak '+(peak*DEG).toFixed(0)+'°/s (the lag it replaces: '+(PI/2*Math.min(1,22/60)*60*DEG).toFixed(0)+'°/s in the first frame)');
 }
 /* From 170° to -170° is twenty degrees through 180, not three hundred and forty back through 0. */
 const s=TW.headInit(170/DEG);let maxStep=0,x=170/DEG;
 for(let i=0;i<120;i++){const nx=TW.headTurn(s,-170/DEG,1/60);maxStep=Math.max(maxStep,Math.abs(wrap(nx-x)));x=nx;}
 assert(Math.abs(wrap(x+170/DEG))<1e-3&&maxStep<.1,'the short way');
 /* Round and round: the numbers stay small. */
 const r=TW.headInit(0);for(let i=0;i<6000;i++)TW.headTurn(r,wrap(i*.05),1/60);
 assert(Math.abs(r.x)<5*PI&&Math.abs(r.r)<5*PI,'wound up to '+r.x);
});

test('The drawn legs go the way he is going without flicking: smooth through the old 1.1-radian line, and one change of mind on the backwards line, not one a frame',()=>{
 const dt=1/60,trunk=0;
 /* Drifting across the old side-step threshold (1.1 rad off the trunk), ±0.15 rad, at a walk. */
 let m={},oldJ=0,newJ=0,prevNew=null,prevOld=null;
 for(let i=0;i<240;i++){
  const off=1.1+.15*Math.sin(i*.4),vx=1.4*Math.cos(off),vy=1.4*Math.sin(off);
  const yaw=TW.legsStep(m,vx,vy,trunk,true,dt).yaw;
  const old=Math.abs(off)<=1.1?off:Math.sign(off)*.6;
  if(prevNew!=null){newJ=Math.max(newJ,Math.abs(wrap(yaw-prevNew)));oldJ=Math.max(oldJ,Math.abs(wrap(old-prevOld)));}
  prevNew=yaw;prevOld=old;
 }
 assert(oldJ>.4&&newJ<.12,'largest frame-to-frame change: old '+(oldJ*DEG).toFixed(0)+'°, new '+(newJ*DEG).toFixed(1)+'°');
 /* Drifting across the backwards line, ±0.15 rad round 2.3. */
 m={};let flips=0,oldFlips=0,ob=null;
 for(let i=0;i<240;i++){
  const off=2.3+.15*Math.sin(i*.5),r=TW.legsStep(m,1.2*Math.cos(off),1.2*Math.sin(off),trunk,true,dt);
  if(r.flipped)flips++;const b=Math.abs(off)>=2.2;if(ob!=null&&b!==ob)oldFlips++;ob=b;
 }
 assert(flips<=1&&oldFlips>20,'backwards and forwards: '+flips+' changes, where the old rule made '+oldFlips);
 /* Standing, the legs come round under the trunk. */
 m={};TW.legsStep(m,1,0,0,true,dt);for(let i=0;i<60;i++)TW.legsStep(m,0,0,1,false,dt);
 assert(Math.abs(wrap(m.legs-1))<.01,'legs under the trunk when he stops');
 console.log('  across the side-step line: '+(oldJ*DEG).toFixed(0)+'° jumps -> at most '+(newJ*DEG).toFixed(1)+'° a frame; across the backwards line: '+oldFlips+' flips -> '+flips);
});

test('In a battle drawn at sixty frames a second, the legs no longer jump: frames where the drawn legs swing more than 30 degrees, old rule against new',()=>{
 const sim=battle('skirmish',21),h=1/30,F=1/60;
 for(let i=0;i<180;i++)sim.step(h);
 let acc=0;const st=new Map();let oldBig=0,newBig=0,frames=0;
 for(let f=0;f<1200;f++){
  acc+=F;const r=TW.runSteps(acc,h,1e9,10,()=>0,()=>{TW.before(sim);sim.step(h);TW.after(sim);});acc=r.acc;
  TW.frame(sim,acc/h,h);
  for(const u of sim.units){
   if(!u.alive||u.vehicle||u.mounted||u.carried||u._speed===undefined)continue;
   const x=TW.x(u),y=TW.y(u),trunk=TW.angle(u)||0,moving=u._speed>.2&&!!(u.path&&u.path.length);
   let s=st.get(u);
   if(!s){s={m:{},px:x,py:y,old:null,neu:null};st.set(u,s);}
   const jump=Math.hypot(x-s.px,y-s.py)>=1.5;
   const vx=jump?0:(x-s.px)/F,vy=jump?0:(y-s.py)/F;s.px=x;s.py=y;if(jump)s.m={};
   const neu=TW.legsStep(s.m,vx,vy,trunk,moving,F).yaw;
   let old=trunk;if(moving){const off=wrap(u._travel-u.angle);old=Math.abs(off)<=1.1?u._travel:Math.abs(off)>=2.2?u.angle:u.angle+Math.sign(off)*.6;}
   if(s.old!=null&&!jump){if(Math.abs(wrap(old-s.old))>30/DEG)oldBig++;if(Math.abs(wrap(neu-s.neu))>30/DEG)newBig++;frames++;}
   s.old=old;s.neu=neu;
  }
 }
 console.log('  '+frames+' man-frames: legs swung over 30° in a frame '+oldBig+' times by the old rule, '+newBig+' by the new');
 assert(frames>20000);
 assert(oldBig>20,'the old rule should be seen to snap ('+oldBig+')');
 assert(newBig*20<oldBig,'the new legs should hardly ever swing that far in a frame ('+newBig+')');
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Engine 6.0 drawing checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
