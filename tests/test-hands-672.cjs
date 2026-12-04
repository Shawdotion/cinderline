/* Hands 6.7.2 — hands (hands.js): the checks. Shapes and directions, not golden numbers.

   A change of weapon is an act of named steps, the new gun his only at the commit; its length comes from the man (the
   elite quicker than the trained, the trained than the untrained); fear brings corrections at the magazine well and
   his eyes onto his hands; the rounds are in at the seat; the launcher barred against the infected stays slung; a
   slung rifle comes off his back once his hands are free; asked again, a switch does nothing; off, it is 6.7.1's.
   node tests/test-hands-672.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require('../game/'+f);}
const S=CinderSim.Simulation,HM=S.handlingModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:2,scenario:'none',compactLayout:'',
 mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
/* one rifleman alone, his skill and his fear set */
function man(skill,supp,weapon){
 const s=new S(7);s.setAutoplay&&s.setAutoplay(false);s.step(1/30);
 const u=s.units.find(v=>v.team===0&&v.alive&&v.weapon===(weapon||'RIFLE')&&v.sidearm);
 for(const v of s.units)if(v.team!==u.team)v.alive=false;
 const p=s.ensurePerson(u);for(const k in p.skills)p.skills[k]=skill;p.training=skill;p.stress=supp?.6:0;if(p.quirks)p.quirks.length=0;
 u.hold=()=>{u.suppression=supp||0;u.seen=[];u.path=[];u.weaponOverrideUntil=1e9;};u.hold();
 return{s,u};
}
const run=(s,u,sec)=>{for(let i=0;i<sec*30;i++){u.hold();s.step(1/30);}};

test('A switch is an act of named steps; the pistol is his only at the commit, and the lockout is the act',()=>{
 const {s,u}=man(.5,0);
 assert(s.switchWeapon(u,'secondary'));
 const h=u.hands;assert(h&&h.act==='switch');
 assert.deepEqual(h.steps.map(x=>x.ph),['let','reach','clear','draw','present']);
 assert.equal(u.activeSlot,'primary','not yet in his hand');assert.equal(u.switchUntil,h.T1);
 assert(s.switchWeapon(u,'secondary')&&u.hands===h,'asked again, nothing new');
 const tc=h.steps[h.commit].t1;let slotAtCommit=null;
 while(u.hands){u.hold();s.step(1/30);if(slotAtCommit===null&&u.activeSlot==='secondary')slotAtCommit=s.time;}
 assert(slotAtCommit>=tc-1e-9&&slotAtCommit<tc+.05,'the slot changes at the commit');
 assert.equal(u.activeSlot,'secondary');assert.equal(u.aimTarget,null);
 assert.equal(S.handsHeld(u).long,'hang','his rifle hangs on its sling in front');
});

test('Rifle to pistol takes the elite least and the untrained most (no dice: the same man twice is the same time)',()=>{
 const T=k=>{const {s,u}=man(k,0);s.switchWeapon(u,'secondary');return u.hands.T1-s.time;};
 const e=T(.95),t=T(.5),r=T(.1);
 assert(e<t&&t<r,'elite '+e.toFixed(2)+' < trained '+t.toFixed(2)+' < untrained '+r.toFixed(2));
 assert(e>=.8,'nobody is quicker than the body allows');
 assert.equal(T(.5),t);
});

test('Fear brings corrections at the well and his eyes onto his hands; a calm expert has none; rounds go in at the seat',()=>{
 const R=(k,f)=>{const {s,u}=man(k,f);u.rounds=0;u.cooldown=0;const c0=HM.stats.corrections;s.reloadWeapon(u);
  const h=u.hands,idx=h.steps.find(x=>x.ph==='index'),seat=h.steps.find(x=>x.ph==='seat');
  let early=null,eyes=false;
  /* (Using it 7.233: the change only; in a quiet moment a top-up from his pack may follow it, his eyes on that) */
  while(u.hands===h){u.hold();s.step(1/30);if(u.hands!==h)break;if(s.time<seat.t1-.04&&u.rounds>0)early=s.time;if(u._eyesDown>s.time)eyes=true;}
  return{n:idx.n,eyes,early,after:u.rounds,c:HM.stats.corrections-c0};};
 const nov=R(.1,.8),exp=R(.95,0);
 assert(nov.n>=1&&nov.eyes,'the frightened novice fumbles, looking');
 assert.equal(exp.n,0);assert.equal(exp.eyes,false);
 assert.equal(nov.early,null,'no rounds before the seat');assert(nov.after>0&&exp.after>0);
});

test('A change cut short after the pouch loses that magazine',()=>{
 const {s,u}=man(.5,0);u.rounds=0;u.cooldown=0;const before=u.magazines.reduce((a,m)=>a+m.rounds,0);
 s.reloadWeapon(u);const h=u.hands,carried=h.rounds,pouch=h.steps.find(x=>x.ph==='pouch');
 while(s.time<pouch.t1+.05){u.hold();s.step(1/30);}
 u.downUntil=s.time+2;u.hold();s.step(1/30);
 assert.equal(u.hands,null);assert.equal(u.rounds,0);
 assert.equal(u.magazines.reduce((a,m)=>a+m.rounds,0),before-carried,'the magazine in his hand is gone');
});

test('The launcher barred against the infected is worth nothing against them, and comes back for a vehicle',()=>{
 const {s,u}=man(.5,0,'AT');
 s.switchWeapon(u,'secondary','notWorth');assert.deepEqual(u._handsBar,{slot:'primary',kind:'zombie'});
 run(s,u,4);assert.equal(u.activeSlot,'secondary');
 const z={x:u.x+15,y:u.y,alive:true,zombie:'walker'},car={x:u.x+60,y:u.y,alive:true,vehicle:true};
 assert.equal(s.handsWorth(u,'primary',z),Infinity);
 assert(s.handsWorth(u,'primary',car)<Infinity&&s.handsWorth(u,'secondary',car)===Infinity);
 assert(s.handsWorth(u,'secondary',z)<Infinity);
});

test('A rifle slung on his back comes off it once his hands are free, and he does not fire meanwhile',()=>{
 const {s,u}=man(.5,0);
 /* (By hand 7.37.9: the rifle goes round his head, on and off; he may be down on his front by the time he takes it off, which takes longer) */
 assert(s.handsStart(u,'sling')>0);run(s,u,4);
 assert.equal(u._handsHeld.long,'hand','unslung again: nothing holds his hands');
 assert(HM.stats.acts.unsling>=1);
 s.handsStart(u,'sling');run(s,u,.2);
 const shots=s.stats.shots;s.shoot(u,{x:u.x+10,y:u.y,id:-5,alive:true});assert.equal(s.stats.shots,shots,'no shot mid-act');
});

test('The switches are listed; off, a switch is 6.7.1 (instant, 0.65 s); drawing writes nothing',()=>{
 for(const k of ['handlingModel','handlingPoseModel','handlingDaggerModel']){assert(S.handlingSwitches.includes(k)&&S.livingSwitches.includes(k));assert.equal(S[k].on,true);}
 const {s,u}=man(.5,0);
 s.switchWeapon(u,'secondary');run(s,u,.5);
 const before=JSON.stringify(u,(k,v)=>k==='hands'?undefined:v);
 assert(S.handsPoseAt(s,u,s.time));S.carryOf(s,u,s.time);S.handsHeld(u);
 assert.equal(JSON.stringify(u,(k,v)=>k==='hands'?undefined:v),before);
 HM.on=false;
 try{const m=man(.5,0);m.s.switchWeapon(m.u,'secondary');assert.equal(m.u.activeSlot,'secondary');assert(Math.abs(m.u.switchUntil-m.s.time-.65)<.2);assert.equal(m.u.hands,undefined);}
 finally{HM.on=true;}
});

test('The Hold\'s dagger is a take: reach, clear (the commit), draw',()=>{
 const {s,u}=man(.5,.5);
 const st=s.handsPlan(u,'take',null);
 assert.deepEqual(st.map(x=>x.ph),['reach','clear','draw']);assert(st[1].commit);
 assert(typeof s.msDaggerCommit==='function'&&S.handlingDaggerModel.on===true);
});
console.log(n+' passed');
