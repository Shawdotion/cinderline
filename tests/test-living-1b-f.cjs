/* Living 1b (F) — the two body faults: a man lying down lies along the ground, and what a man expects of his own round
   is what it does (UPDATE-LIVING-1B-F.md).

   Shape and direction, never golden numbers:
   - lying on a slope, a man's head box stands on the ground under it and his feet on the ground under them; switched
     off, lying uphill his head went into the hill and his feet hung in the air (battlefield.js);
   - a round for the head of one lying down is laid on its head, where it lies; switched off, over its middle, where no
     round finds the head (operations.js);
   - laid steeply, the round goes where it was laid: standing over one lying close, and lying at one standing 3 m off,
     the head; switched off, low, into its chest (operations.js, the muzzle on the line);
   - laid up a climb at range (lying, at the head of one standing 100 m off; from 15 m up at 200 m), the round crosses
     where it was laid; switched off, under the head, and a metre and more over the mark (operations.js, the climb);
   - the flown round's part is where it struck: through the forehead, the brain every time; through the chin, never;
     switched off, both from the shares (zbody.js);
   - what a man expects of a head shot is what his rounds do, at the range, for a middling and a good shot, upright and
     lying; switched off, a good shot believed his head shot at twenty and thirty metres less than half what it was
     (fire-modes.js, zombies.js expectedSpread);
   - a poor shot with one walker coming lets it come and opens from the last range his time allows, a good shot from
     further, and neither from thirty metres;
   - the switches: listed, on by default; off, the expectation and the part are the old ones;
   - tired and hurt at an emplacement, what he expects is still the spread his round is drawn from, and nothing of the
     shot's frame is left on him after (battlefield.js's brace, wounds.js's arm and shock).
   A few seconds. node tests/test-living-1b-f.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,P=S.prototype,LIE=S.lyingBodyModel,SX=S.shotExpectModel,FLOWN=S.flownHitModel;
/* Hands 6.4: these checks are of the shot itself (what is beyond the mark, where a round is laid). With the contact
   engine on (S.meleeModel) a man may rather take one by hand and fire nothing, which test-melee-m1a-m.cjs checks; so
   here it is off, and the shot is asked of as it was written. */
if(S.meleeModel)S.meleeModel.on=false;
const tests=[];let n=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const off=(m,f)=>{m.on=false;try{return f();}finally{m.on=true;}};

/* The struggle table's range (harness/struggle-table.cjs): clear, level ground fifty-odd metres long, nobody else. */
function range(){
 S.settings={mode:'survival',mapSize:180,environment:'winter'};
 const sim=new S(1);sim.setAutoplay(true);
 for(const u of sim.units){u.alive=false;u.editorRemoved=true;}
 let X=null,Y=null;
 for(let y=12;y<sim.map.h-12&&X==null;y+=3)for(let x=12;x<sim.map.w-70&&X==null;x+=3){
  let ok=true;const g0=sim.heightAt(x,y);
  for(let k=-2;k<=56&&ok;k++){if(sim.blocked(x+k,y,.8)||Math.abs(sim.heightAt(x+k,y)-g0)>.25)ok=false;else if(k>0&&sim.ray({x,y,z:g0+1.6},{x:x+k+.1,y,z:g0+1}))ok=false;}
  if(ok){X=x;Y=y;}
 }
 assert(X!=null,'a range');
 const man=sim.newInfantry(0,'RIFLE','RANGE',{x:X,y:Y});
 const pr=sim.ensurePerson(man);sim.ensureWeapon?.(man);
 const z=sim.newInfantry(1,'RIFLE','HORDE',{x:X+10,y:Y});
 z.zombie='walker';z.roe='hold';z.think=1e9;
 return{sim,X,Y,man,pr,z};
}
/* One aimed round from the man at the walker `d` metres off (standing, or lying), through the whole shot chain, the hold
   for the head shot lifted: what he expected of it, and whether it put the walker down by the head. */
function trial(R,k,sk,d,lying){
 const {sim,X,Y,man,pr,z}=R,T=S.zombieTypes.walker;
 sim.time=10+k*3.1;sim.projectiles.length=0;
 delete z.zb;delete z.bal;z.alive=true;z.dead=false;z.incapacitated=false;z.zhp=T.hp;z.zhpMax=T.hp;z.hp=100;z.zcrawl=false;z.zlegs=0;
 z.x=X+d;z.y=Y;z.angle=Math.PI;z.posture=lying?'prone':'stand';z.path=[];z._speed=0;z.groundSpeed=0;z.wounds=[];
 sim.zBody(z);z.zb.n=k*11;if(lying){z.bal.mode='down';z.bal.until=Infinity;}
 man.x=X;man.y=Y;man.alive=true;man.angle=0;man.path=[];man.posture='stand';man.braced=false;man.fatigue=0;man.hp=100;man.cooldown=0;man.rounds=30;
 man.suppression=0;man.seen=[z.id];man.memory={x:z.x,y:z.y,time:sim.time,id:z.id};man.aimTarget=z.id;man.aimReady=sim.time-5;man.shotAt=sim.time-1;man.shotAtAt=-99;
 man.burstShot=0;man.burstRemaining=0;man.fireMode='single';delete man._hold;delete man._zfp;
 pr.skills.marksmanship=sk;pr.stress=0;pr.id=30000+k;pr.zero=null;
 const plan=sim.zFirePlan(man,z);plan.hold=false;
 const was=sim.stats.zombieHeadKills||0,shots=sim.stats.shots;
 sim.shoot(man,z);
 if(sim.stats.shots===shots)return null;
 for(let j=0;j<6&&sim.projectiles.length;j++)sim.updateProjectiles(1/30);
 /* The 5.3 sum on the plan's own spread, where the plan has no head chance of its own (switched off). */
 const sb=(w,h,s,dd)=>{const e=2*s*dd;return Math.min(1,w/Math.max(e,1e-6))*Math.min(1,h/Math.max(e,1e-6));};
 return{aim:plan.aim,exp:plan.ph!=null?plan.ph:sb(.23,.29*(lying?.5:1),plan.s,d),stop:(sim.stats.zombieHeadKills||0)>was};
}
function cell(R,sk,d,lying,N,k0){
 let n=0,exp=0,stop=0;
 for(let i=0;i<N;i++){const r=trial(R,k0+i,sk,d,lying);if(!r||r.aim!=='head')continue;n++;exp+=r.exp;if(r.stop)stop++;}
 return{n,exp:exp/Math.max(1,n),stop:stop/Math.max(1,n)};
}

test('Lying on a slope, his head and his feet are on the ground under them; switched off, the head went into the hill',()=>{
 S.settings={mode:'survival',mapSize:180,environment:'winter'};
 const sim=new S(3);
 const u=sim.units.find(v=>!v.zombie&&v.alive);
 /* A slope of 0.6 rising to the east, under this battle alone. */
 sim.heightAt=(x,y)=>.6*(x-u.x);
 u.posture='prone';
 const head=()=>sim.bodyVolumes(u).find(b=>b.region==='brain'),legs=()=>sim.bodyVolumes(u).filter(b=>b.region==='legs');
 for(const [a,way] of [[0,'up'],[Math.PI,'down']]){
  u.angle=a;
  /* (.18 and .04 on the standard man; his own body's by its factors: physique.js) */
  const h=head(),gh=sim.heightAt(h.x,h.y),B=sim.bodyBox?sim.bodyBox(u):{head:1,d:1};
  assert(Math.abs(h.z-(gh+.18*B.head))<1e-9,'lying '+way+'hill his head box stands .18 over the ground under it ('+(h.z-gh).toFixed(3)+')');
  for(const l of legs())assert(Math.abs(l.z-(sim.heightAt(l.x,l.y)+.04*B.d))<1e-9,'and his legs on the ground under them');
 }
 off(LIE,()=>{
  u.angle=0;const h=head();
  assert(h.z<sim.heightAt(h.x,h.y)-.15,'off: lying uphill his head went into the hill ('+(h.z-sim.heightAt(h.x,h.y)).toFixed(2)+' m)');
  assert(legs().every(l=>l.z>sim.heightAt(l.x,l.y)+.3),'off: and his feet, down the slope, hung in the air');
 });
 /* Lying and leaning out past a corner (corners.js), what he slides out lies on the ground out there. */
 u.angle=Math.PI/2;u.lean=true;u.leanX=-.4;u.leanY=0;
 {const h=head();assert(Math.abs(h.z-(sim.heightAt(h.x,h.y)+.18*(sim.bodyBox?sim.bodyBox(u).head:1)))<1e-9,'leaning out, his head box on the ground under it ('+(h.z-sim.heightAt(h.x,h.y)).toFixed(3)+')');
  const w=off(LIE,()=>head());assert(w.z>sim.heightAt(w.x,w.y)+.18+.2,'off: leaning out down the slope, it floated');}
 u.lean=false;u.leanX=0;
 /* Standing, nothing changes: every box over his feet. */
 u.posture='stand';u.angle=0;
 const a=JSON.stringify(sim.bodyVolumes(u)),b=off(LIE,()=>JSON.stringify(sim.bodyVolumes(u)));
 assert.equal(a,b,'a man standing is boxed as before');
});

test('A round for the head of one lying down is laid on its head; switched off, over its middle, where none finds it',()=>{
 const R=range(),{sim,X,Y,man,z}=R;
 z.x=X+12;z.y=Y;z.angle=Math.PI;z.posture='prone';sim.zBody(z);z.bal.mode='down';z.bal.until=Infinity;
 man.x=X;man.y=Y;man.seen=[z.id];man.aimFor='head';
 const hb=sim.bodyVolumes(z).find(b=>b.region==='brain');
 const on=sim.aimPointFor(man,z);
 assert.equal(on.part,'head');
 assert(Math.abs(on.x-hb.x)<1e-9&&Math.abs(on.y-hb.y)<1e-9,'laid where the head is, 0.62 m along it from its middle');
 assert(on.z>hb.z&&on.z<hb.z+hb.h,'and inside it, up and down');
 const was=off(LIE,()=>sim.aimPointFor(man,z));
 assert(was.x==null&&was.z>hb.z+hb.h,'off: over its middle, above anything lying there ('+JSON.stringify(was)+')');
 man.aimFor=null;
});

test('Laid steeply, the round goes where it was laid: over one lying close, and from lying at one standing; off, its chest',()=>{
 const R=range(),{sim,X,Y,man,pr,z}=R;
 const regions=(mpost,tpost,d,face,k0)=>{
  const c={};let first=null;const was=P.applyProjectileHit;
  sim.applyProjectileHit=function(u,p){if(u===z&&!first)first=p.hitRegion||'?';return was.call(this,u,p);};
  try{for(let i=0;i<20;i++){
   const k=k0+i;sim.time=10+k*3.1;sim.projectiles.length=0;
   delete z.zb;delete z.bal;z.alive=true;z.dead=false;z.incapacitated=false;z.x=X+d;z.y=Y;z.angle=face;z.posture=tpost;z.path=[];
   sim.zBody(z);z.zb.n=k*11;if(tpost==='prone'){z.bal.mode='down';z.bal.until=Infinity;}
   man.x=X;man.y=Y;man.alive=true;man.angle=0;man.path=[];man.posture=mpost;man.cooldown=0;man.rounds=30;man.suppression=0;man.seen=[z.id];
   man.memory={x:z.x,y:z.y,time:sim.time,id:z.id};man.aimTarget=z.id;man.aimReady=sim.time-5;man.shotAt=sim.time-1;man.burstShot=0;man.fireMode='single';
   delete man._hold;delete man._zfp;man.aimFor='head';pr.skills.marksmanship=.8;pr.stress=0;pr.id=50000+k;pr.zero=null;
   sim.zFirePlan(man,z).hold=false;first=null;sim.shoot(man,z);
   for(let j=0;j<4&&sim.projectiles.length;j++)sim.updateProjectiles(1/30);
   c[first||'none']=(c[first||'none']||0)+1;
  }}finally{delete sim.applyProjectileHit;man.aimFor=null;}
  return c;
 };
 const over=regions('stand','prone',1.2,Math.PI,0),up=regions('prone','stand',3,Math.PI,100);
 console.log('  over one lying 1.2 m off: '+JSON.stringify(over)+'; lying, at one standing 3 m off: '+JSON.stringify(up));
 assert((over.brain||0)>=18,'over one lying, its head toward him: the head ('+JSON.stringify(over)+')');
 assert((up.brain||0)>=18,'from lying, at one standing 3 m off: the head ('+JSON.stringify(up)+')');
 const o2=off(S.muzzleLineModel,()=>regions('stand','prone',1.2,Math.PI,200)),u2=off(S.muzzleLineModel,()=>regions('prone','stand',3,Math.PI,300));
 console.log('  off: '+JSON.stringify(o2)+'; '+JSON.stringify(u2));
 assert(!(o2.brain>2)&&!(u2.brain>2),'off: low, into the chest');
});

test('Laid up a climb at range, the round crosses where it was laid; off, low by the share of the climb the drag took',()=>{
 S.settings={mode:'survival',mapSize:480,environment:'winter'};
 const sim=new S(1);sim.setAutoplay(true);
 for(const v of sim.units){v.alive=false;v.editorRemoved=true;}
 const man=sim.newInfantry(0,'RIFLE','RANGE',{x:20,y:20});sim.ensurePerson(man);sim.ensureWeapon?.(man);
 const mark=sim.newInfantry(1,'RIFLE','MARK',{x:120,y:20});mark.alive=false;mark.editorRemoved=true;
 /* Every draw at its middle, nothing in the way, the ground level and the man `up` metres over it. */
 sim.random=()=>.5;sim.collisionCandidates=()=>[];sim.groundHit=null;
 const cross=(d,post,up)=>{
  sim.heightAt=x=>x<21?up:0;
  man.x=20;man.y=20;man.posture=post;man.path=[];man.seen=[];man.angle=0;man.cooldown=0;man.rounds=30;
  mark.x=20+d;mark.y=20;sim.projectiles.length=0;
  man._aimZ=1.72;try{CinderSim.fire.call(sim,man,mark);}finally{man._aimZ=null;}
  const p=sim.projectiles.at(-1);
  if(S.muzzleLineModel.on){const t=.45/Math.hypot(p.vx,p.vy);p.z+=p.vz*t-4.905*t*t;}
  for(let i=0;i<60&&sim.projectiles.length;i++){const x0=p.x,z0=p.z;sim.updateProjectiles(1/30);if(p.x>=20+d)return z0+(p.z-z0)*(20+d-x0)/(p.x-x0)-1.72;}
  return null;
 };
 const lying=cross(100,'prone',0),high=cross(200,'stand',15);
 const offL=off(S.climbLineModel,()=>cross(100,'prone',0)),offH=off(S.climbLineModel,()=>cross(200,'stand',15));
 console.log('  crossed (m from the laid height): lying at 100 m '+lying.toFixed(3)+', from 15 m up at 200 m '+high.toFixed(3)+'; off '+offL.toFixed(3)+', '+offH.toFixed(3));
 assert(Math.abs(lying)<.01&&Math.abs(high)<.02,'where it was laid');
 assert(offL<-.05,'off: lying, under the head');
 assert(offH>1,'off: firing down from a height, a metre and more over it');
});

test('The flown round\'s part is where it struck: through the forehead the brain, through the chin never; off, the shares',()=>{
 const R=range(),{sim,X,Y,z}=R;
 z.x=X+10;z.y=Y;z.angle=Math.PI;z.posture='stand';
 const g=sim.heightAt(z.x,z.y);
 /* As ballistics.js hands it over: at the face of the box, the region named by the box it met. */
 const round=(h,lat)=>({x:z.x-.115,y:z.y+lat,z:g+h,energy:1600,hitRegion:'brain',kind:'bullet'});
 const parts=(h,on)=>{const c={};for(let i=0;i<60;i++){const p=(on?(f=>f()):(f=>off(FLOWN,f)))(()=>sim.hitPart(z,round(h,(i%11-5)*.018)).part);c[p]=(c[p]||0)+1;}return c;};
 /* (the forehead and the chin of HIS head: physique.js, 1.74 and 1.53 m on the standard man) */
 const k=sim.bodyK?sim.bodyK(z):1,brow=parts(1.74*k,true),chin=parts(1.53*k,true);
 assert.equal(brow.brain,60,'through the forehead, the brain every time: '+JSON.stringify(brow));
 assert(!chin.brain,'through the chin, never the brain: '+JSON.stringify(chin));
 const browOff=parts(1.74,false),chinOff=parts(1.53,false);
 assert(browOff.brain<60&&chinOff.brain>0,'off: both from the shares, '+JSON.stringify(browOff)+' '+JSON.stringify(chinOff));
 /* A counted fragment has no point of impact to read: the shares, as before. */
 const frag=(()=>{const c={};for(let i=0;i<60;i++){const p=sim.hitPart(z,{...round(1.74,0),counted:true}).part;c[p]=(c[p]||0)+1;}return c;})();
 assert(frag.brain<60,'a counted fragment from the shares: '+JSON.stringify(frag));
});

test('What a man expects of his head shot is what his rounds do, upright and lying; off, a good shot believed it under half',()=>{
 const R=range();let k=0;const rows=[];
 for(const [sk,d,lying] of [[.5,20,false],[.8,20,false],[.8,30,false],[.8,20,true]]){
  const c=cell(R,sk,d,lying,90,k);k+=100;rows.push([sk,d,lying,c]);
  assert(c.n>=60,'aimed at the head ('+c.n+')');
  assert(Math.abs(c.exp-c.stop)<.16,'marksmanship '+sk+' at '+d+' m'+(lying?', lying':'')+': expected '+c.exp.toFixed(2)+', put down '+c.stop.toFixed(2));
 }
 console.log('  expected / put down by the head: '+rows.map(([sk,d,l,c])=>sk+'@'+d+(l?'L':'')+' '+c.exp.toFixed(2)+'/'+c.stop.toFixed(2)).join(', '));
 const was=off(SX,()=>off(FLOWN,()=>off(LIE,()=>off(S.muzzleLineModel,()=>[cell(R,.8,20,false,90,k),cell(R,.8,30,false,90,k+100)]))));
 console.log('  switched off, a good shot at 20 and 30 m: '+was.map(c=>c.exp.toFixed(2)+'/'+c.stop.toFixed(2)).join(', '));
 for(const c of was)assert(c.exp<c.stop/2,'off: a good shot believed his head shot under half what it was ('+c.exp.toFixed(2)+' against '+c.stop.toFixed(2)+')');
});

test('One walker coming: a poor shot lets it come and opens from the last range his time allows; a good shot from further',()=>{
 const M=S.outbreakModel.missions.hold;
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'hold',men:M.men[2]},squads:Math.max(3,Math.ceil(M.men[2]/6)),mapSize:M.map,timeOfDay:'day',
  weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',landingPrep:{},factions:['coalition','federation']};
 const s=new S(2);s.setAutoplay(true);
 s.forInfected(v=>{v.alive=false;v.editorRemoved=true;});for(const v of s.units)if(v.civilian){v.alive=false;v.editorRemoved=true;}
 const men=s.units.filter(v=>v.team===0&&v.alive&&!v.vehicle&&!v.zombie&&v.weaponId==='m4a1');
 const u=men[0];for(const v of men.slice(1)){v.alive=false;v.editorRemoved=true;}
 const p=s.roadPointNear?s.roadPointNear({x:s.map.w/2,y:s.map.h/2}):{x:s.map.w/2,y:s.map.h/2};
 u.x=p.x;u.y=p.y;u.path=[];u.posture='stand';u.suppression=0;u.fatigue=0;u.seen=[];
 const pr=s.ensurePerson(u);pr.traits.composure=.8;pr.skills.discipline=.8;pr.stress=0;
 const z=s.spawnInfected({x:u.x+30,y:u.y},'walker','ALERT');
 z.posture='stand';z._speed=1.2;z._travel=Math.atan2(u.y-z.y,u.x-z.x);z.angle=z._travel;z.path=[{x:u.x,y:u.y}];u.seen.push(z.id);
 /* The range he first fires from as it comes in a metre at a time. */
 const opens=sk=>{pr.skills.marksmanship=sk;for(let d=30;d>=2;d--){z.x=u.x+d;z.y=u.y;s.hordeCrowd();s.time+=.01;if(!s.zFirePlan(u,z).hold)return d;}return 0;};
 const poor=opens(.15),good=opens(.85);
 console.log('  one walker coming, he opens at: a poor shot '+poor+' m, a good one '+good+' m');
 assert(poor>2&&poor<30,'a poor shot lets it come, and does fire before it is on him ('+poor+')');
 assert(good>poor,'a good shot opens from further ('+good+' against '+poor+')');
 pr.skills.marksmanship=.15;z.x=u.x+30;s.hordeCrowd();s.time+=.01;
 const far=s.zFirePlan(u,z);
 assert(far.hold&&far.ph<.1,'at thirty metres a long chance, and he waits ('+JSON.stringify(far)+')');
});

test('Switches: listed, on by default; off, the expectation and the part are the old ones',()=>{
 for(const k of ['lyingBodyModel','shotExpectModel','flownHitModel','muzzleLineModel','climbLineModel']){assert(S[k]&&S[k].on===true,k);assert.equal(S.livingSwitches.filter(x=>x===k).length,1,k);}
 const R=range(),{sim,X,Y,man,pr,z}=R;
 z.x=X+20;z.y=Y;z.posture='stand';z.path=[];z.angle=Math.PI;sim.zBody(z);
 man.x=X;man.y=Y;man.seen=[z.id];man.memory={x:z.x,y:z.y,time:sim.time,id:z.id};man.aimTarget=z.id;man.aimReady=sim.time-5;man.shotAt=sim.time-1;
 man.suppression=0;man.path=[];man.cooldown=0;man.rounds=30;man.fireMode='single';man.burstShot=0;pr.skills.marksmanship=.8;pr.stress=0;
 /* zombies.js's own: the weapon chain asked from outside the shot. */
 const spec=sim.weaponSpec(man);
 const old=sim.baseSpread(man,z,0)*(spec.spread||1)*(man.posture==='prone'?.55:man.posture==='crouch'?.75:1)*(man.braced?.7:1);
 const was=off(SX,()=>sim.expectedSpread(man,z));
 assert(Math.abs(was-old)<1e-12,'off: the old expectation');
 assert.equal(man._shotTarget,undefined,'and nothing of the frame is left on him');
 /* On: the plan's spread is the one his round is then drawn from (sim.js laySolution's first line, read as it is laid). */
 const plan=sim.zFirePlan(man,z);plan.hold=false;
 let drawn=null;const lay=P.laySolution;
 sim.laySolution=function(u,t,c){if(u===man)drawn=this.baseSpread(u,t,c.crossing)*(c.spec&&c.spec.spread||1)*(u.posture==='prone'?.55:u.posture==='crouch'?.75:1)*(u.braced?.7:1);return lay.call(this,u,t,c);};
 try{sim.shoot(man,z);}finally{delete sim.laySolution;}
 assert(drawn>0,'a round was laid');
 assert(Math.abs(plan.s-drawn)/drawn<.03,'on: what he expects is what his round is drawn from ('+plan.s+' against '+drawn.toFixed(5)+')');
 assert(was>drawn*1.5,'off: a good shot at one standing in plain sight expected far wider than his round ('+was.toFixed(4)+' against '+drawn.toFixed(4)+')');
 const g=sim.heightAt(z.x,z.y),r={x:z.x-.115,y:z.y,z:g+1.74,energy:1600,hitRegion:'brain',kind:'bullet'};
 assert.equal(sim.hitPart(z,r).geo,true);assert.equal(off(FLOWN,()=>sim.hitPart(z,r).geo),false,'off: the part from the shares');
});

test('Tired and hurt at an emplacement, he expects the spread his round is drawn from; nothing of the frame is left on him',()=>{
 const R=range(),{sim,X,Y,man,pr,z}=R;
 z.x=X+20;z.y=Y;z.posture='stand';z.path=[];z.angle=Math.PI;sim.zBody(z);
 /* An emplacement behind him, out of his line (battlefield.js: within 3.5 m, standing still, he is braced on it). */
 const o=sim.object(X-1.5,Y+1.2,4,.8,1.1,'sand',320);o.fixture='emplacement';
 man.x=X;man.y=Y;man.seen=[z.id];man.memory={x:z.x,y:z.y,time:sim.time,id:z.id};man.aimTarget=z.id;man.aimReady=sim.time-5;man.shotAt=sim.time-1;
 man.suppression=0;man.path=[];man.cooldown=0;man.rounds=30;man.fireMode='single';man.burstShot=0;pr.skills.marksmanship=.6;pr.stress=0;
 man.fatigue=.7;man.braced=false;man.vitals.arms=.3;man.vitals.shock=.2;
 const plan=sim.zFirePlan(man,z);plan.hold=false;
 assert(man.fatigue===.7&&man.braced===false&&man._shotTarget===undefined,'the frame is taken off him again');
 let drawn=null;const lay=P.laySolution;
 sim.laySolution=function(u,t,c){if(u===man)drawn=this.baseSpread(u,t,c.crossing)*(c.spec&&c.spec.spread||1)*(u.posture==='prone'?.55:u.posture==='crouch'?.75:1)*(u.braced?.7:1);return lay.call(this,u,t,c);};
 try{sim.shoot(man,z);}finally{delete sim.laySolution;}
 assert(drawn>0&&man.braced===true,'a round was laid, braced on the emplacement');
 assert(Math.abs(plan.s-drawn)/drawn<.03,'what he expects is what his round is drawn from ('+plan.s+' against '+drawn.toFixed(5)+')');
 /* Asked as the integration asked it: from outside the shot, his tiredness whole and no brace. */
 man.braced=false;man.cooldown=0;delete man._zfp;
 const was=off(SX,()=>sim.expectedSpread(man,z));
 assert(was>drawn*1.3,'off: far wider than his round ('+was.toFixed(4)+' against '+drawn.toFixed(4)+')');
});

(async()=>{
 const t0=Date.now();let failed=0;
 for(const [name,f] of tests){
  const t=Date.now();
  try{await f();n++;console.log('PASS '+name+' ('+((Date.now()-t)/1000).toFixed(1)+' s)');}
  catch(e){failed++;console.log('FAIL '+name);console.log('  '+(e&&e.stack||e).split('\n').slice(0,4).join('\n  '));}
 }
 console.log(n+'/'+tests.length+' passed in '+Math.round((Date.now()-t0)/1000)+'s');
 if(failed)process.exit(1);
})();
