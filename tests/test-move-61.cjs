/* Weight 6.1 — Move (W1), stage M1: the body under him (locomotion.js). Shape and direction, never golden numbers.

   On a bare, flat field with nobody thinking (the body alone), and in battles:
   - no snap: nobody goes from standing to a run, or a run to standing, in one step; speed changes over 12 m/s² are
     a trace outside placements, teleports and the shoulder-push steps;
   - the sprint start: a fit, lightly loaded man gets going sooner and in less ground than an unfit gunner, both in
     0.6-2.5 s; a sprint takes 0.8-2.5 m to stop; a man whose route is cleared is still moving the step after;
   - corners: a sprinting man is under 2.5 m/s at a right-angled corner; a walking man does not slow for it;
   - posture: stand to prone in 0.5-1.2 s and quicker under fire; prone to stand in 0.8-2.2 s and slower for a heavier
     or less fit man; the class goes stand, crouch, prone on the way down and the hit boxes follow; a 6 m rush from
     prone takes 3-6 s, and twice the load makes it longer;
   - placement: a posture written between steps holds at once, written in a step it takes time; `angle` written between
     steps still turns at the trunk's rate; faceNow is at once; placements are stamped;
   - the stride: footfalls quicken with speed; the phase is continuous; the gait regime does not flip back while the
     heading hovers at its threshold;
   - caps: a leg wound takes his push-off on the step it happens;
   - the cruise speed: slower in mud than on dry ground, and asked again on reaching the mud; the error of the cached
     answer against one asked every step, over a battle, is reported;
   - blind fire opens when his body is up where the hold needs it (corners.js);
   - zombies keep the 6.0 mover; with the switch off a write in a step is the posture at once;
   - the audit of posture writers (audit-posture.cjs), and no page file writes a man's posture.
   Wall time about half a minute (the battle is most of it). */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;require('../game/'+f);
}
const S=CinderSim.Simulation,LOCO=S.locomotionModel,DT=1/30;
let n=0;const t0=Date.now();
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;const a=Date.now();f();n++;console.log('PASS '+name+'  ('+((Date.now()-a)/1000).toFixed(1)+' s)');}

/* A bare, flat field, nobody thinking: the body alone. */
/* (Breaking trail 7.82: the biome is rolled from the seed, and seed 11's is winter, whose snow now slows a man in it;
   a bare field is a summer one) */
function field(seed,opts={}){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',biome:'summer',squads:3,scenario:'none',
  compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off'};
 const s=new S(seed);s.setAutoplay&&s.setAutoplay(false);s.sectionInitiative=false;
 s.objects=[];s.buildings=[];s.zones=opts.zones||[];s.relief=[];s.rebuildSpatial&&s.rebuildSpatial();
 const men=s.units.filter(u=>u.team===0&&!u.vehicle).slice(0,opts.men||2);
 for(const u of s.units)if(!men.includes(u)){u.alive=false;u.editorRemoved=true;}
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 if(!opts.minds)s.thinkUnit=function(){};
 /* His legs as an average man's, whatever his talent: the tests set fitness and load themselves. */
 const tb=s.talentOf;s.talentOf=function(u){const t=tb.call(this,u);return t?Object.assign(Object.create(t),{attr:Object.assign({},t.attr,{speed:.5,strength:.5})}):t;};
 s.step(DT);
 men.forEach((u,i)=>Object.assign(u,{x:30,y:20+i*25,path:[],slot:null,memory:null,seen:[],suppression:0,cooldown:99,fatigue:0,roe:'hold',paceOrder:'walk',stanceOrder:'auto',posture:'stand'}));
 s.step(DT);
 return{s,men};
}
function fit(u,f){u._heart={age:25,fitness:f,rest:60,max:195};if(u._lcap)u._lcapAt=-1;}
const speed=u=>Math.hypot(u._vx||0,u._vy||0);
const line=(u,dx,dy,n=40,step=1)=>{const p=[];for(let i=1;i<=n;i++)p.push({x:u.x+dx*i*step,y:u.y+dy*i*step});return p;};
const run=(s,sec,each)=>{for(let i=0;i<Math.round(sec/DT);i++){if(each&&each(i)===false)break;s.step(DT);}};
/* A posture written inside a step (a wish): once, by a hook at the start of the next step. */
function wishInStep(s,u,v){let done=false;S.onStepStart('test-move-61',function(){if(!done&&this===s){u.posture=v;done=true;}});s.step(DT);S.onStepStart('test-move-61',function(){});}

test('sprint start: a fit, light man gets going sooner and in less ground than an unfit gunner (to a speed both reach); each is at his own sprint in 0.6-2.5 s',()=>{
 const go=(f,weapon)=>{
  const {s,men:[u]}=field(11);u.weapon=weapon;fit(u,f);u.paceOrder='sprint';u.path=line(u,1,0,60);
  let t=null,d=null,t3=null,d3=null;const x0=u.x;let i=0,cruise=0;
  run(s,6,()=>{i++;const v=speed(u);if(u._V)cruise=u._V;if(t3==null&&v>=2.5){t3=i*DT;d3=u.x-x0;}if(t==null&&cruise&&v>=.95*cruise){t=i*DT;d=u.x-x0;}});
  return{t,d,t3,d3,cruise};
 };
 const a=go(.9,'SCOUT'),b=go(.3,'MG');
 console.log('  to 95% of his sprint: fit light '+a.t.toFixed(2)+' s / '+a.d.toFixed(1)+' m (cruise '+a.cruise.toFixed(2)+'); unfit gunner '+b.t.toFixed(2)+' s / '+b.d.toFixed(1)+' m (cruise '+b.cruise.toFixed(2)+'); to 2.5 m/s '+a.t3.toFixed(2)+' s / '+a.d3.toFixed(1)+' m against '+b.t3.toFixed(2)+' s / '+b.d3.toFixed(1)+' m');
 for(const r of [a,b])assert.ok(r.t>=.6&&r.t<=2.5,'to 95% of his sprint in '+r.t+' s');
 assert.ok(a.t3<b.t3,'the fit light man is not quicker to 2.5 m/s');
 assert.ok(a.d3<b.d3,'the fit light man takes more ground to get going');
 /* and nobody goes from standing to a run in one step */
 const {s,men:[u]}=field(12);u.paceOrder='sprint';u.path=line(u,1,0,30);
 let prev=0,worst=0;run(s,2,()=>{const v=speed(u);worst=Math.max(worst,(v-prev)/DT);prev=v;});
 assert.ok(worst<=12,'a sprint start of '+worst.toFixed(1)+' m/s² in one step');
});

test('stopping: a sprint takes 0.8-2.5 m to stop, and a man whose route is cleared is still moving the step after',()=>{
 const {s,men:[u]}=field(13);fit(u,.6);u.paceOrder='sprint';u.path=line(u,1,0,60);
 run(s,4);
 const v0=speed(u);assert.ok(v0>3.5,'not up to a sprint: '+v0.toFixed(2));
 const x0=u.x;u.path=[];s.step(DT);
 assert.ok(speed(u)>.5&&u.x>x0,'stopped dead the step his route was cleared');
 run(s,4,()=>speed(u)>0);
 const d=u.x-x0;console.log('  from '+v0.toFixed(2)+' m/s he stops in '+d.toFixed(2)+' m');
 assert.ok(d>=.8&&d<=2.5,'stopped from a sprint in '+d.toFixed(2)+' m');
});

test('corners: a sprinting man is under 2.5 m/s at a right-angled corner; a walking man does not slow for it',()=>{
 const at=(pace)=>{
  const {s,men:[u]}=field(14);fit(u,.6);u.paceOrder=pace;
  const c={x:u.x+25,y:u.y};u.path=[...line(u,1,0,25),...line(c,0,1,20)];
  let best=1e9,vAt=0,cruise=0;
  run(s,20,()=>{const d=Math.hypot(u.x-c.x,u.y-c.y);if(d<best){best=d;vAt=speed(u);}if(u.x<c.x-5)cruise=speed(u);return u.path.length>0;});
  return{vAt,cruise};
 };
 const sp=at('sprint'),wk=at('walk');
 console.log('  at the corner: sprinting '+sp.vAt.toFixed(2)+' m/s (from '+sp.cruise.toFixed(2)+'), walking '+wk.vAt.toFixed(2)+' (from '+wk.cruise.toFixed(2)+')');
 assert.ok(sp.cruise>3.5&&sp.vAt<2.5,'sprinting into the corner at '+sp.vAt.toFixed(2));
 assert.ok(wk.vAt>=.9*wk.cruise,'a walking man slowed for the corner: '+wk.vAt.toFixed(2)+' from '+wk.cruise.toFixed(2));
});

test('posture: down in 0.5-1.2 s, quicker under fire; up in 0.8-2.2 s, slower for a heavier or less fit man; the class and the hit boxes follow',()=>{
 const down=(supp)=>{
  const {s,men:[u]}=field(15);fit(u,.6);u.suppression=supp;
  const top=()=>Math.max(...s.bodyVolumes(u).map(b=>(b.z||0)+b.h));
  const seen=[u.posture],tops=[top()];wishInStep(s,u,'prone');let t=DT;
  run(s,3,()=>{u.suppression=supp;if(seen.at(-1)!==u.posture){seen.push(u.posture);tops.push(top());}if(u._ph<=LOCO.post.h.prone+1e-9)return false;t+=DT;});
  return{t,seen,tops};
 };
 const calm=down(0),fire=down(.9);
 console.log('  stand to prone '+calm.t.toFixed(2)+' s, under fire '+fire.t.toFixed(2)+' s; classes '+calm.seen.join(' > ')+'; tallest box '+calm.tops.map(h=>h.toFixed(2)).join(' > ')+' m');
 assert.ok(calm.t>=.5&&calm.t<=1.2,'stand to prone in '+calm.t.toFixed(2)+' s');
 assert.ok(fire.t<calm.t,'no quicker diving out of fire');
 assert.deepEqual(calm.seen,['stand','crouch','prone']);
 assert.ok(calm.tops[0]>calm.tops[1]&&calm.tops[1]>calm.tops[2],'the hit boxes did not follow him down');
 const up=(f,weapon)=>{
  const {s,men:[u]}=field(16);u.weapon=weapon;fit(u,f);u.posture='prone';s.step(DT);
  wishInStep(s,u,'stand');let t=DT;run(s,4,()=>{if(u._ph>=1-1e-9)return false;t+=DT;});return t;
 };
 const base=up(.6,'RIFLE'),heavy=up(.6,'MG'),unfit=up(.3,'RIFLE');
 console.log('  prone to stand: average rifleman '+base.toFixed(2)+' s, the same with a gun '+heavy.toFixed(2)+' s, unfit '+unfit.toFixed(2)+' s');
 for(const t of [base,heavy,unfit])assert.ok(t>=.8&&t<=2.2,'prone to stand in '+t.toFixed(2)+' s');
 assert.ok(heavy>base&&unfit>base,'load and fitness do not show getting up');
});

test('a 6 m rush from prone takes 3-6 s from first movement to flat, and twice the load makes it longer',()=>{
 /* (The load 7.209) the role table is the lever here: a soldier's load is his outfit's, so it is set aside for the rush */
 const rush=(load)=>{
  const was=LOCO.load.RIFLE,OM=S.outfitModel,wasO=OM&&OM.load;LOCO.load.RIFLE=load;if(OM)OM.load=false;
  try{
   const {s,men:[u]}=field(17);u.weapon='RIFLE';fit(u,.6);u.posture='prone';u.paceOrder='sprint';s.step(DT);
   u.path=[{x:u.x+6,y:u.y}];wishInStep(s,u,'stand');let t=DT,down=false;
   run(s,10,()=>{if(!down&&!u.path.length){wishInStep(s,u,'prone');t+=DT;down=true;}if(down&&u._ph<=LOCO.post.h.prone+1e-9&&speed(u)===0)return false;t+=DT;});
   return t;
  }finally{LOCO.load.RIFLE=was;if(OM)OM.load=wasO;}
 };
 const a=rush(24),b=rush(48);
 console.log('  6 m rush from prone: '+a.toFixed(2)+' s at 24 kg, '+b.toFixed(2)+' s at 48 kg');
 assert.ok(a>=3&&a<=6,'a 6 m rush in '+a.toFixed(2)+' s');
 assert.ok(b>a,'twice the load is no slower');
});

test('placement: a posture written between steps holds at once, in a step it takes time; angle between steps still turns; faceNow is at once; placements are stamped',()=>{
 const {s,men:[u]}=field(18);
 u.posture='prone';
 assert.equal(u.posture,'prone');assert.equal(u._ph,LOCO.post.h.prone);assert.equal(u._placedAt,-1,'a posture placement between steps is not marked');
 const t0p=s.tick;u.posture='stand';s.step(DT);assert.equal(u._placedAt,t0p,'a placement is not stamped with the tick it was made at');
 wishInStep(s,u,'prone');
 assert.equal(u.posture,'stand','a wish in a step held at once');
 run(s,1.5);assert.equal(u.posture,'prone','the wish never came true');
 s.postureNow(u,'stand');assert.equal(u.posture,'stand');assert.equal(u._ph,1);
 const f0=u.facing;u.angle=f0+Math.PI/2;s.step(DT);
 const turned=Math.abs(u.facing-f0);
 assert.ok(turned>0&&turned<s.turnRate(u)*DT*1.01,'angle written between steps turned '+turned.toFixed(3)+' rad in one step');
 s.faceNow(u,f0+1);assert.ok(Math.abs(u.facing-(f0+1))<1e-12,'faceNow is not at once');assert.equal(u._placedAt,s.tick);
 /* a special pose of a scene is as written, at once, even in a step */
 const {s:s2,men:[v]}=field(19);wishInStep(s2,v,'sit');assert.equal(v.posture,'sit');
 wishInStep(s2,v,'stand');assert.ok(['crouch','stand'].includes(v.posture),'out of a scene pose: '+v.posture);
});

test('the stride: footfalls quicken with speed, the phase is continuous, and the gait regime holds while the heading hovers at its threshold',()=>{
 const {s,men:[u]}=field(20);fit(u,.6);
 const hzAt={};
 for(const pace of ['slow','walk','run','sprint']){u.paceOrder=pace;u.path=line(u,1,0,40);let ph=u._stride,jump=0;
  run(s,3,()=>{const d=((u._stride-ph)%1+1)%1;if(d>u._strideHz*DT+1e-9&&d<1-1e-9)jump++;ph=u._stride;});
  hzAt[pace]={v:speed(u),hz:u._strideHz};assert.equal(jump,0,'the stride phase jumped at '+pace);}
 console.log('  steps a second: '+Object.entries(hzAt).map(([k,r])=>k+' '+r.v.toFixed(2)+' m/s '+r.hz.toFixed(2)+' Hz').join(', '));
 const order=['slow','walk','run','sprint'];
 for(let i=1;i<order.length;i++)assert.ok(hzAt[order[i]].hz>hzAt[order[i-1]].hz,'footfalls no quicker at '+order[i]);
 /* hovering about the side-step threshold: 0.8 ± 0.05 rad off the trunk */
 const {s:s2,men:[w]}=field(21);fit(w,.6);w.paceOrder='walk';w.path=line(w,1,0,60);run(s2,1);
 const seq=[];let i=0;
 run(s2,6,()=>{w.facing=.8+.05*Math.sin(2*Math.PI*(i++)*DT/.25);seq.push(w._gait);});
 let flips=0;for(let k=1;k<seq.length;k++)if(seq[k]!==seq[k-1])flips++;
 console.log('  regime changes in 6 s hovering at the threshold: '+flips);
 assert.ok(flips<=1,'the gait regime flipped '+flips+' times');
 assert.equal(s2.gaitFactor(w,.85),w._gait===1?1+(S.senseModel.gait.side-1)*(.05/1.2):1);
});

test('caps: a leg wound takes his push-off on the step it happens',()=>{
 const {s,men:[u]}=field(22);fit(u,.6);u.paceOrder='run';u.path=line(u,1,0,30);run(s,.5);
 const a=u._lcap.a0;
 s.addWound(u,'legs',.6,'projectile',0,null);u.path=line(u,1,0,30);s.step(DT);
 assert.equal(u._lcapAt,s.tick,'his caps were not worked out again on the step of the wound');
 assert.ok(u._lcap.a0<a*.8,'push-off '+a.toFixed(2)+' -> '+u._lcap.a0.toFixed(2));
});

test('the cruise speed: slower in mud than on dry ground, and asked again on reaching it',()=>{
 const mud={type:'mud',x:60,y:20,r:6};
 const {s,men:[u]}=field(23,{zones:[mud]});fit(u,.6);u.paceOrder='walk';u.path=line(u,1,0,50);
 let dry=0,inMud=null,firstIn=null,lag=null,step=0;
 run(s,30,()=>{step++;const d=Math.hypot(u.x-mud.x,u.y-mud.y);
  if(u.x<mud.x-mud.r-3)dry=u._V;
  if(d<mud.r){if(firstIn==null)firstIn=step;if(lag==null&&u._V<dry*.95)lag=step-firstIn;if(d<mud.r-2)inMud=u._V;}
  return u.x<mud.x+mud.r+2;});
 console.log('  cruise on dry ground '+dry.toFixed(2)+' m/s, in mud '+inMud.toFixed(2)+' m/s, asked again '+lag+' step(s) after reaching it; grip '+u._lcap.mu);
 assert.ok(inMud<dry*.9,'no slower in mud');
 assert.ok(lag!=null&&lag<=Math.round(1/(LOCO.tick*DT))+1,'the cruise speed held '+lag+' steps into the mud');
});

test('a battle: no snap (starts, stops, hard accelerations), and the cached cruise speed against one asked every step (reported)',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation'],
  environment:'woodland',mode:'skirmish',mapSize:360,squads:12,armour:'auto',transport:'seeded',fireSupport:'combined'};
 LOCO.checkV=true;const st=LOCO.stat;for(const k in st)st[k]=0;
 let s;try{s=new S(2);s.setAutoplay(true);
  /* A change of speed at step k is read from where he was at k-2, k-1 and k, and judged once step k+1 is done: a man
     moved by something else in step j (a hull putting him out of its way, men eased apart, a seat, a teleport) is
     noticed by his body at step j+1 (_lcap.movedAt), and such steps are his legs' doing in no part. Placements are
     left out the same way (_placedAt). Every step is also counted as it comes, for the report. */
  const prev=new Map(),pend=new Map();let steps=0,start=0,stop=0,hard=0,all=0,allHard=0;
  const judge=(u,r,k)=>{const m=u._lcap?u._lcap.movedAt:-9;if(m===k||m===k+1||u._placedAt>=k-2)return;
   steps++;if(r.qv<.1&&r.v>2.5)start++;if(r.qv>2.5&&r.v<.1)stop++;if(r.a>12)hard++;};
  for(let i=0;i<30*30&&!s.result;i++){
   s.step(DT);
   for(const u of s.units){
    if(!u.alive||u.vehicle||u.zombie||u.mounted!=null&&u.mounted!==false||u.editorRemoved){pend.delete(u);continue;}
    const p0=pend.get(u);if(p0){judge(u,p0,s.tick-1);pend.delete(u);}
    const q=prev.get(u);const vx=q?(u.x-q.x)/DT:0,vy=q?(u.y-q.y)/DT:0,v=Math.hypot(vx,vy);
    if(q&&q.tick===s.tick-1&&Math.hypot(u.x-q.x,u.y-q.y)<1.5){const a=Math.hypot(vx-q.vx,vy-q.vy)/DT;
     all++;if(a>12)allHard++;pend.set(u,{qv:q.v,v,a});}
    prev.set(u,{x:u.x,y:u.y,vx,vy,v,tick:s.tick});
   }
  }
  const share=hard/Math.max(1,steps);
  console.log('  sk360 s2 30 s: '+steps+' man-steps moved by his own legs; starts to a run in one step '+start+', stops from a run '+stop+'; over 12 m/s² '+(share*100).toFixed(3)+'% (over every man-step, others\' moves included: '+(100*allHard/Math.max(1,all)).toFixed(3)+'% of '+all+')');
  console.log('  cruise speed asked on '+(100*st.vCalls/Math.max(1,st.vSteps)).toFixed(1)+'% of moving man-steps; cached against fresh: mean error '+(100*st.vErrSum/Math.max(1,st.vChecks)).toFixed(2)+'%, worst '+(100*st.vErrMax).toFixed(1)+'%');
  assert.equal(start,0);assert.equal(stop,0);
  assert.ok(share<.0005,'speed changes over 12 m/s² on '+(share*100).toFixed(3)+'% of man-steps');
  assert.ok(Number.isFinite(st.vErrSum));
 }finally{LOCO.checkV=false;}
});

test('blind fire: the burst opens when his body is up on a knee behind the wall, not when he decides',()=>{
 /* prone behind a wall that hides a kneeling man: to fire over it he has to come up onto a knee */
 const {s,men:[me]}=field(24,{minds:true,men:1});
 const them=s.units.find(u=>u.team===1&&u.weapon==='RIFLE');
 Object.assign(them,{alive:true,editorRemoved:false,x:me.x+28,y:me.y,posture:'stand',roe:'hold',path:[],slot:null});
 s.objects.push({id:9100,x:me.x+.7,y:me.y,w:.4,d:6,h:1.3,z:0,material:'brick',hp:900,maxHp:900});s.rebuildSpatial&&s.rebuildSpatial();
 s.shoot=(sh=>function(u,t){if(u!==them)return sh.call(this,u,t);})(s.shoot);s.throwGrenade=(tg=>function(u,...r){return u===them?false:tg.call(this,u,...r);})(s.throwGrenade);
 const sk=s.skill;s.skill=function(u,k){return u===me?.2:sk.call(this,u,k);};
 Object.assign(me,{posture:'prone',roe:'free',stanceOrder:'auto',cooldown:0});s.faceNow(me,0);
 let opened=0,wrong=0,rises=0,was=0;
 run(s,25,()=>{me.suppression=.8;me.memory={x:them.x,y:them.y,time:s.time,id:them.id,source:'sight'};
  const B=me.blind;if(B&&B.rise)rises++;
  const b=s.stats.blindBursts||0;if(b>was){opened++;if(me.posture!==me.blind.how.posture)wrong++;was=b;}});
 console.log('  bursts opened '+opened+', every one with him up where the hold needs him; '+(rises*DT).toFixed(1)+' s spent getting up for them');
 assert.ok(opened>=2,'he fired blind '+opened+' times');
 assert.equal(wrong,0,'a burst opened before he was up');
 assert.ok(rises>0,'he never had to get up for one');
});

test('zombies keep the 6.0 mover; with the switch off a posture written in a step is the posture at once',()=>{
 S.settings={mode:'survival',mapSize:180,environment:'winter'};
 const s=new S(4);s.setAutoplay(true);for(let i=0;i<30*30;i++)s.step(DT);
 const z=s.infectedAll().filter(u=>u.zombie&&u.alive);
 assert.ok(z.length>0,'no zombies');
 assert.ok(z.every(u=>u._lcap===undefined),'a zombie has a body of the 6.1 kind');
 LOCO.on=false;
 try{const {s:s2,men:[u]}=field(25);wishInStep(s2,u,'prone');assert.equal(u.posture,'prone','with the switch off a posture written in a step is not at once');}
 finally{LOCO.on=true;}
});

test('the audit of posture writers, and no page file writes a man\'s posture',()=>{
 const A=require('./audit-posture.cjs');
 console.log('  '+A.writes+' writes in '+A.writerFiles+' files; '+A.literals+' "posture:" literals; '+A.mentions+' mentions; marked: '+A.marked.readBack+' read back, '+A.marked.guarded+' guarded, '+A.marked.self+' self');
 assert.ok(A.writes>200&&A.writerFiles>50,'the audit found too few writers to be looking at the code');
 /* gl-world.js names the pose it draws (its own record, not a man); inspect.js walks the field after the fight (M4) */
 const known=new Set(['gl-world.js','inspect.js']);
 for(const w of A.pageWriters)assert.ok(known.has(w.split(':')[0]),w+' writes a posture from the page');
 /* every write that reads back "the posture he is in" goes through his wish, so it cannot cancel a drop on its way */
 const wish=/postureWant|going\(this/;
 const self=A.rows.filter(r=>r.self&&r.where==='battle'&&!wish.test(r.text));
 assert.deepEqual(self.map(r=>r.file+':'+r.line),[],'writes that write back the posture he is passing through');
 /* every rule that asks "is he down (or up)?" in order to change it asks of the posture he is going to, except these:
    the blind hold in corners.js reads his body on purpose (the burst waits for it); an order kept in step with his
    posture (war-visit.js, places.js) or a guard on something else's posture (a slot's, a hold's, an option's, the
    town plan's: outbreak.js's "if(plan.posture)", Living 1, which failed this on v6.3.1 too; passed here in 6.3.2) is not a
    question about his body; grenades.js belongs to the Ears stream (a request, UPDATE-MOVE-61.md); nor is a fire
    order's own posture copied into the copy of it (mates-fire.js, f.posture). */
 const ok=r=>wish.test(r.text)||r.file==='corners.js'||r.file==='grenades.js'||/!==u\.stanceOrder/.test(r.text)||
  /\b(s|opts|how|B\.how|plan|f)\.posture\)?(===|\))/.test(r.text);
 const guarded=A.rows.filter(r=>r.guarded&&r.where==='battle'&&!ok(r));
 assert.deepEqual(guarded.map(r=>r.file+':'+r.line),[],'rules that ask the posture his body is passing through before changing it');
});

console.log(n+' passed in '+((Date.now()-t0)/1000).toFixed(0)+' s');
