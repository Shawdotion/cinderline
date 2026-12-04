/* Fixes 6.7.6 — hands and kit follow-ups (hands.js, kit.js, kit-draw.js, malfunctions.js): the checks. Shapes and
   directions, not golden numbers.

   Taking an empty rifle back is taking it back loaded, one act, counted once in the sum; the fumble is the hands' own
   (the die is not rolled), only a frightened novice lets one go and it lies at his feet; a trained man fixes his bayonet
   on the call or when the infected will reach him before he can shoot them, an untrained one late or not at all, and it
   costs him steadiness and swing; the launcher stays on his back for a shot he would not fire; an act that kneels him
   stops his legs; the drawing bends him to the height of the man he reaches for. Off, each is 6.7.5's.
   node tests/test-handsfix-676.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require('../game/'+f);}
const S=CinderSim.Simulation,FX=S.handsFixStats;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const withOff=(names,f)=>{const was=names.map(k=>S[k].on);names.forEach(k=>S[k].on=false);try{return f();}finally{names.forEach((k,i)=>S[k].on=was[i]);}};
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:2,scenario:'none',compactLayout:'',
 mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
/* one rifleman alone, his skill, training and heart set */
function man(skill,bpm,weapon,seed){
 const s=new S(seed||7);s.setAutoplay&&s.setAutoplay(false);s.step(1/30);
 const u=s.units.find(v=>v.team===0&&v.alive&&v.weapon===(weapon||'RIFLE')&&v.sidearm);
 for(const v of s.units)if(v.team!==u.team)v.alive=false;
 const p=s.ensurePerson(u);for(const k in p.skills)p.skills[k]=skill;p.training=skill;p.stress=0;if(p.quirks)p.quirks.length=0;
 u.hold=()=>{u.suppression=0;u.bpm=bpm||80;u.bpmWork=0;u.path=[];u.weaponOverrideUntil=1e9;if(!u.keepSeen)u.seen=[];};u.hold();
 return{s,u};
}
const until=(s,u,cap)=>{let k=0;while(u.hands&&k++<(cap||900)){u.hold();s.step(1/30);}};
const walker=(s,u,d,a)=>{const z=s.newInfantry(1,'RIFLE','HORDE',{x:u.x+Math.cos(a||0)*d,y:u.y+Math.sin(a||0)*d});z.zombie='walker';z.zhp=95;z.zhpMax=95;z.roe='hold';return z;};

test('the six switches are listed once each, in @handsFix and @living, all on',()=>{
 assert.deepEqual(S.handsFixSwitches,['reloadBackModel','fumbleModel','bayonetModel','launcherKeepModel','actLegsModel','kitReachModel','actIntentModel']);
 for(const k of S.handsFixSwitches){assert.equal(S[k]&&S[k].on,true,k);assert.equal(S.livingSwitches.filter(x=>x===k).length,1,k);}
});

test('An empty rifle is taken back loaded: one act, the change its last phases, rounds in at the seat, counted once in the sum; off, back empty',()=>{
 const back=()=>{const {s,u}=man(.5);u.rounds=0;s.switchWeapon(u,'secondary');until(s,u);
  assert.equal(u.activeSlot,'secondary');assert.equal(u.primaryWeapon.rounds,0);
  const worth=s.handsWorth(u,'primary',null);
  assert(s.switchWeapon(u,'primary'));const h=u.hands;const T=h.T1-h.T0,ph=h.steps.map(x=>x.ph);
  let early=false;const seat=h.steps.find(x=>x.ph==='seat');
  while(u.hands){u.hold();s.step(1/30);if(u.activeSlot==='primary'&&u.rounds>0&&seat&&s.time<seat.t1-.04)early=true;}
  return{T,ph,worth,rounds:u.rounds,early,slot:u.activeSlot};};
 const on=back();
 assert.deepEqual(on.ph,['retract','holster','reach','drop','pouch','index','seat','base','ready']);
 assert(on.rounds>0&&on.slot==='primary','loaded at the end');assert(!on.early,'no rounds before the seat');
 const aim=S.weaponProfiles.m4a1.aim;
 assert(on.worth>on.T&&on.worth<on.T+aim*2,'the sum is the act and the aim, not the act and a reload again: '+on.worth.toFixed(2)+' vs '+on.T.toFixed(2));
 const off=withOff(['reloadBackModel'],back);
 assert.deepEqual(off.ph,['retract','holster','reach','mount']);assert.equal(off.rounds,0,'off: back to an empty rifle');
});

test('The fumble is the hands\' own: no die with the model on; a frightened novice on the move lets some go, the magazine on the ground; standing, or trained, or elite, none',()=>{
 /* v: his speed over the ground as each change starts (m/s); fat: how tired */
 const run=(k,bpm,N,v,fat,few)=>{let die=0,drops=0,ch=0;const d0=FX.drops,{s,u}=man(k,bpm);const g0=(s.groundItems||[]).length;
  for(let i=0;i<N;i++){u.rounds=0;u.cooldown=0;u.hold();u._vx=v||0;u._vy=0;u.fatigue=fat||0;if(few&&u.magazines.length>few)u.magazines.length=few;const f0=s.stats.fumbles||0;s.reloadWeapon(u);if(!u.hands&&!(u.reloadUntil>s.time))break;ch++;
   let q=0;while((u.hands||s.time<(u.reloadUntil||0))&&q++<600){u.hold();s.step(1/30);}die+=(s.stats.fumbles||0)-f0;
   if(u.magazines.length<3)for(let j=0;j<4;j++)u.magazines.push({rounds:30,size:30});}
  const lying=(s.groundItems||[]).slice(g0).filter(x=>x.kind==='mag'&&x.why==='fumble'&&x.n>0).length;
  return{die,drops:FX.drops-d0,ch,lying};};
 const nov=run(.1,190,10,.7),tr=run(.5,190,10,.7),el=run(.95,190,10,.7);
 assert.equal(nov.die+tr.die+el.die,0,'the die is not rolled');
 assert(nov.drops>=1&&nov.drops<nov.ch,'the frightened novice at half a walk drops some, not all: '+nov.drops+' of '+nov.ch);
 {const {s,u}=man(.1,190);u.rounds=0;u.cooldown=0;u.hold();u._vx=1.4;u._vy=0;s.reloadWeapon(u);let q=0,stood=0,steps=0;
  while((u.hands||s.time<(u.reloadUntil||0))&&q++<600){u.hold();if(u.hands&&u.hands.steps[u.hands.i]&&u.hands.steps[u.hands.i].again){steps++;if(u.hands.legV===0)stood++;}s.step(1/30);}
  assert(steps>0&&stood===steps,'the second reach, after the drop, is made standing: '+stood+' of '+steps);}
 assert.equal(nov.lying,nov.drops,'each on the ground with its rounds');
 assert.equal(tr.drops+el.drops,0,'trained and elite keep hold');
 const calm=run(.1,80,6,.7);assert.equal(calm.drops,0,'a calm novice keeps hold');
 /* the grip is outside a standing man's own error: still and fresh he keeps hold, faster or spent he does not */
 /* (By hand 7.37.9: the first magazines come from the pouches by his support hand, the nearest the well; spent, he
    lets one go reaching across his chest for his last ones) */
 const still=run(.1,190,10,0),walk=run(.1,190,10,1.4),spent=run(0,190,10,0,.8,1);
 assert.equal(still.drops,0,'standing still and fresh, he keeps hold');
 /* once he has dropped one he stops to change the next, standing, for a minute (FM.mind): one dropped, then none */
 assert.equal(walk.drops,1,'at a walk he lets the first go, then stops for the rest: '+walk.drops+' of '+walk.ch);
 assert(spent.drops>=1,'spent, the least trained lets one go standing: '+spent.drops);
 const off=withOff(['fumbleModel'],()=>run(.5,207,40));assert(off.die>=1,'off: the die drops one whoever he is');
});

test('Bayonets: fixed on the call by a man who knows the drill, after his reaction; not by one who never learned it; it costs steadiness and swing',()=>{
 const call=(k)=>{const {s,u}=man(k);s.kitBayonetHeard(u);const t0=s.time;let q=0;while(!u.bayonetFixed&&q++<240){u.hold();if(!u.hands)s.kitBayonetLook(u);s.step(1/30);}return{fixed:u.bayonetFixed,t:s.time-t0};};
 const el=call(.9),nov=call(.3),none=call(.05);
 assert(el.fixed&&nov.fixed,'both who know it fix it');assert(el.t<nov.t,'the drilled man first: '+el.t.toFixed(2)+' < '+nov.t.toFixed(2));
 assert(!none.fixed,'a man who never learned the drill does not answer it');
 const {s,u}=man(.6);s.kitBayonetHeard(u);let q=0;while(!u.bayonetFixed&&q++<240){u.hold();if(!u.hands)s.kitBayonetLook(u);s.step(1/30);}assert(u.bayonetFixed);
 until(s,u);
 const sp=post=>{u.posture=post;return s.weaponSpec(u,'spread').spread;};
 const st1=sp('stand'),pr1=sp('prone');u.bayonetFixed=false;const st0=sp('stand'),pr0=sp('prone');u.bayonetFixed=true;u.posture='stand';
 assert(st1>st0*1.08&&st1<st0*1.4,'standing, the forward weight costs steadiness: '+(st1/st0).toFixed(3));
 assert(pr1/pr0<st1/st0,'prone, the ground holds it');
 const B=S.bayonetBalance('m4a1');assert(B.I>1.1&&B.I<1.5,'a heavier swing onto each mark: x'+B.I.toFixed(2));
 assert.equal(s.meleeObjOf(u),'bayonet','in the close fight it is the bayonet he thrusts with');
 assert.equal(S.kitOf(u).filter(x=>x.kind==='bayonet').length,1);
});

test('Bayonets in the race with the infected: the trained man fixes while there is time, the untrained only once they are close',()=>{
 const race=(k,d)=>{const {s,u}=man(k);u.keepSeen=true;u.rounds=4;u.magazines=[];const Z=[];for(let i=0;i<6;i++)Z.push(walker(s,u,d+i*.6,i*.5));
  u.seen=Z.map(z=>z.id);u.hold();s.kitBayonetLook(u);return u.hands&&u.hands.act==='bayonet'?u.hands.arg.why:null;};
 assert.equal(race(.7,12),'infected','trained: six coming at 12 m with four rounds');
 assert.equal(race(.05,12),null,'untrained: not yet at 12 m (beyond what he reads)');
 assert.equal(race(.05,4),'infected','untrained: once they are on him');
 assert.equal(race(.7,1.5),null,'trained: not with no time left to fix it');
 const {s,u}=man(.7);u.keepSeen=true;u.seen=[walker(s,u,30).id];u.hold();s.kitBayonetLook(u);assert(!u.hands,'one at 30 m he can shoot');
 withOff(['bayonetModel'],()=>{assert.equal(race(.7,12),null,'off: nothing decides it');});
});

test('Bayonets (review): it goes with the rifle; a call not said is not heard; a call lapses with its moment; a carrier or a broken man does not fix; cut short, the blade is in his hand',()=>{
 const fixIt=(s,u)=>{s.kitBayonetHeard(u);let q=0;while(!u.bayonetFixed&&q++<240){u.hold();if(!u.hands)s.kitBayonetLook(u);s.step(1/30);}until(s,u);return u.bayonetFixed;};
 /* his rifle down for another: the bayonet stays on his, and whoever takes his up has it */
 {const {s,u}=man(.6);assert(fixIt(s,u));u.rounds=0;u.magazines=[];
  const ak={kind:'long',weaponId:'ak74',x:u.x+.6,y:u.y,angle:0,n:30,size:30,from:999,state:'lying',why:'test',id:9001,t:s.time,z:0};(s.groundItems||(s.groundItems=[])).push(ak);
  assert(s.handsStart(u,'pickup',{item:ak,discard:true,know:.5,kneel:false,why:'dry'})>0);until(s,u);
  const m4=s.groundItems.find(x=>x.kind==='long'&&x.from===u.id);
  assert.equal(u.weaponId,'ak74');assert.equal(u.bayonetFixed,false,'none on the rifle he took up');assert.equal(m4&&m4.bayonet,true,'it is on the rifle he put down');
  assert.equal(s.meleeObjOf(u),'riflebutt');
  const mate=s.units.find(v=>v!==u&&v.team===u.team&&v.alive&&v.weapon==='RIFLE');mate.x=m4.x+.5;mate.y=m4.y;
  mate.hold=()=>{mate.suppression=0;mate.path=[];mate.weaponOverrideUntil=1e9;mate.seen=[];};mate.hold();
  assert(s.handsStart(mate,'pickup',{item:m4,discard:true,know:1,kneel:false,why:'dry'})>0);until(s,mate);
  assert.equal(mate.weaponId,'m4a1');assert.equal(mate.bayonetFixed,true,'a mate who takes it up has it fixed');}
 /* the section's shout refused (a mate's call has the moment): nobody marked, and the leader says it at his next look */
 {const s=new S(11);s.setAutoplay&&s.setAutoplay(false);for(let i=0;i<30;i++)s.step(1/30);
  let sec=null,L=null;for(const k in s.sectionAI||{}){const l=s.sectionLeader&&s.sectionLeader(k);if(l&&l.team===0&&!l.hands){sec=s.sectionAI[k];L=l;break;}}
  s.ensurePerson(L).training=.8;sec.phase='assemble';sec.shoutAt=s.time+2;
  s.kitBayonetLook(L);const marked=()=>[...(s._bay||new Map()).values()].filter(r=>r.call!=null).length;
  assert.equal(marked(),0,'a call not said is heard by nobody');
  for(let i=0;i<35;i++)s.step(1/30);sec.phase='assemble';sec.shoutAt=0;s._bay.get(L.id).look=0;s.kitBayonetLook(L);assert(marked()>=2,'said at his next look, and heard: '+marked());}
 /* heard on his pistol, back on the rifle long after: spent */
 {const {s,u}=man(.7);s.kitBayonetHeard(u,s.time-(S.bayonetModel.recall+5));u.hold();s.kitBayonetLook(u);assert(!u.hands,'a call minutes old is spent');}
 /* a casualty by the collar, or broken: no */
 {const {s,u}=man(.7);u.dragging=9;s.kitBayonetHeard(u,s.time-5);u.hold();s.kitBayonetLook(u);assert(!u.hands,'not while he drags a casualty');}
 {const {s,u}=man(.7);u.broken=true;s.kitBayonetHeard(u,s.time-5);u.hold();s.kitBayonetLook(u);assert(!u.hands,'not a broken man');}
 /* cut short with the blade out of its sheath: in his hand */
 {const {s,u}=man(.6);assert(s.handsStart(u,'bayonet')>0);const h=u.hands,to=h.steps.findIndex(x=>x.ph==='to');
  while(u.hands===h&&h.i<to){u.hold();s.step(1/30);}assert(h.kitOut,'the blade is out of its sheath');u.downUntil=s.time+2;u.hold();s.step(1/30);
  assert(u.hands!==h&&!u.bayonetFixed,'cut short');assert.equal(u.kit&&u.kit.hand,'knife','the blade is in his hand');}
});

test('An act that kneels him stops his legs (both men stand for a pass); a bayonet going on slows him; a magazine does not',()=>{
 const {s,u}=man(.5),mate=s.units.find(v=>v!==u&&v.team===u.team&&v.alive&&v.weapon==='RIFLE');
 mate.x=u.x+1;mate.y=u.y;
 assert(s.kitPassStart(mate,u,2)>0);assert.equal(u.hands.legV,0);assert.equal(mate.hands.legV,0);
 s.handsFinish(u);s.handsFinish(mate);
 assert(s.handsStart(u,'bayonet')>0);assert.equal(u.hands.legV,S.actLegsModel.slow);s.handsFinish(u);
 assert(s.handsStart(u,'stow',{what:'bayonet'})>0);assert.equal(u.hands.legV,S.actLegsModel.slow,'and coming off, from its first step');s.handsFinish(u);
 u.rounds=0;u.cooldown=0;s.reloadWeapon(u);assert.equal(u.hands.legV,null,'he walks on with a magazine');s.handsFinish(u);
 /* walking: a pass on the way stops him where he is */
 const go=(on)=>{const r=man(.5),v=r.u,m=r.s.units.find(x=>x!==v&&x.team===v.team&&x.alive&&x.weapon==='RIFLE');
  m.x=v.x+1;m.y=v.y;v.hold=()=>{};m.hold=()=>{};v.think=1e9;m.think=1e9;   // (no minds: nothing else moves them)
  v.path=[{x:v.x+20,y:v.y}];for(let i=0;i<45;i++)r.s.step(1/30);
  m.x=v.x+1;m.y=v.y;const x0=v.x;
  if(!(r.s.kitPassStart(m,v,2)>0))return null;v.path=[{x:v.x+20,y:v.y}];
  const h=v.hands;while(v.hands===h){if(!v.path.length)v.path=[{x:v.x+20,y:v.y}];r.s.step(1/30);}
  return v.x-x0;};
 const dOn=go(),dOff=withOff(['actLegsModel'],go);
 assert(dOn!=null&&dOff!=null);assert(dOn<.8,'he stopped for it: '+dOn.toFixed(2)+' m');assert(dOff>dOn+1,'off he walked on: '+dOff.toFixed(2)+' m');
});

test('The launcher stays on his back for a shot he would not fire; off his back for armour',()=>{
 const {s,u}=man(.5,80,'AT');
 s.kitInit(u);u.hold();assert(s.handsStart(u,'stow',{what:'tube'})>0);until(s,u);assert.equal(S.handsHeld(u).long,'back');
 const far={x:u.x+80,y:u.y,id:'area'};u.path=[{x:u.x+30,y:u.y}];u.hold=()=>{u.suppression=0;u.seen=[];u.weaponOverrideUntil=1e9;};
 u.cooldown=0;u.switchUntil=0;s.shoot(u,far);assert(!u.hands,'not for an area 80 m off on the move');
 const lk=withOff(['launcherKeepModel'],()=>{const r=man(.5,80,'AT');r.s.kitInit(r.u);r.u.hold();r.s.handsStart(r.u,'stow',{what:'tube'});until(r.s,r.u);
  r.u.path=[{x:r.u.x+30,y:r.u.y}];r.u.cooldown=0;r.u.switchUntil=0;r.s.shoot(r.u,{x:r.u.x+80,y:r.u.y,id:'area'});return r.u.hands&&r.u.hands.act;});
 assert.equal(lk,'tube','off: up for every shot offered');
 const tank={x:u.x+80,y:u.y,vehicle:true,id:'tank'};u.cooldown=0;s.shoot(u,tank);assert.equal(u.hands&&u.hands.act,'tube','up for armour');
});

test('Off, the switch back, the reload and the act are 6.7.5\'s; the drawing bends him to a standing mate\'s height, not to his knee',()=>{
 withOff(S.handsFixSwitches,()=>{const {s,u}=man(.5);u.rounds=0;u.cooldown=0;s.reloadWeapon(u);assert.equal(u.hands.legV,undefined,'no legs written');
  assert.deepEqual(u.hands.steps.map(x=>x.ph),['drop','pouch','index','seat','base','ready']);});
 require('../game/ragdoll.js');require('../game/kit-draw.js');
 const KD=CinderKitDraw,{s,u}=man(.5),mate=s.units.find(v=>v!==u&&v.team===u.team&&v.alive&&v.weapon==='RIFLE');
 mate.posture='stand';s.handsStart(u,'aid',{self:false,tq:false,patient:mate.id,patientU:mate});
 const kneel=u.hands.steps.find(x=>x.ph==='kneel');s.time=kneel.t1-.01;
 const H=S.handsPoseAt(s,u,s.time);
 assert.equal(KD.stoopOf(u,H),0,'a standing mate is reached standing');
 mate.posture='prone';mate.incapacitated=true;assert(KD.stoopOf(u,H)>.9,'a man down is knelt to');
 withOff(['kitReachModel'],()=>{mate.posture='stand';mate.incapacitated=false;assert(KD.stoopOf(u,H)>.9,'off: knelt as the battle says');});
 /* a hand into a man drawn before him in the frame finds him where he is now, not where his last picture was */
 const RD=CinderRagdoll,MJ=KD.jointsRD(RD.J),pB=new Float32Array(RD.JOINTS*3);
 mate.posture='stand';mate.incapacitated=false;
 RD.livingPose(pB,{x:mate.x,y:mate.y,g:0,facing:0,posture:'stand',weapon:'RIFLE',weaponId:'m4a1'});
 const rec={seg(){},gun(){}};KD.drawMan(mate,pB,MJ,rec,{});
 const kept={p:pB.slice(),M:MJ},hx=pB[RD.J.lHa*3];mate.x+=.5;
 const ctx={x:u.x,y:u.y,f:0,hAt:()=>0,pose:id=>id===mate.id?kept:null,unit:id=>s.unitById(id)};
 const pA=new Float32Array(RD.JOINTS*3),RA=KD.frameOf(pA,MJ,{});
 const w=KD.worldSite('body:'+mate.id+':handL','L',pA,MJ,RA,ctx,[0,0,0]);
 assert(Math.abs(w[0]-(hx+.5))<1e-4,'moved on with him: '+(w[0]-hx).toFixed(3)+' m');
 withOff(['kitReachModel'],()=>{const w0=KD.worldSite('body:'+mate.id+':handL','L',pA,MJ,RA,ctx,[0,0,0]);assert(Math.abs(w0[0]-hx)<1e-4,'off: the last picture');});
});

console.log(n+' passed');
