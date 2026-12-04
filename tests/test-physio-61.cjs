/* Weight 6.1 — Physio (61-physio.md, PLAN-61 W3): the body's slow processes.

   Stage P0, exact: nothing here changes a battle, it only stops doing work whose answer is already known.
   - The calm-man skip (wounds.js, injuries.js): a man with nothing wrong with him (`bodyCalm`) is not drained, not
     re-judged by evaluateVitals and not walked through the casualty step, because each of those would write back
     exactly what is there. Checked three ways: the test holds a whole man and passes him over, and anything wrong
     with him, written by a wound or straight into his record, brings him back; a stale judgement on a whole man is
     renewed as before; and two whole battles (the company landing, which has its wounded, the dead and men out, and
     Zombie Siege, whose zombies are judged by wounds.js alone) fight the same to the last bit of every man's body —
     vitals, injury record, hp, fatigue, heart, place — with the skip and with every man judged every step.
   - The wind lists (talent.js): the fatigue each man brings into a step is kept in two reused lists where it was a
     Map made every step. The same two battles fight the same with the lists and with the Map, put back in
     talent.js's place in the chain (the effort switch off for both, since effort, P5, takes over the rescale).
   The digest proofs against the 6.0 tree are the harness's (UPDATE-PHYSIO-61.md). The talent key kept by person is
   6.0's (test-engine-60-alloc.cjs).
   Wall time about 12 s on a busy machine: the battles are fought in child processes, four at a time. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const base=GAME;
const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation']};
const CASES={
 landing:{...tac,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',fireSupport:'mortars',squads:6,landingScale:'company',landingPrep:{}},
 survival:{mode:'survival',mapSize:180,environment:'winter'}
};
const files=[];for(const [,f] of fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;files.push(f);}

/* ---- a child: one battle, one way of fighting it -----------------------------------------------------------------

   roles: now (the tree as it is), judgeAll (bodyCalm says no to every man: every man drained and judged every step,
   as before P0), mapWind (talent.js's link of the step replaced by the Map it had before P0, wrapping the same link). */
if(process.argv[2]==='--child'){
 const [,,,role,c,seedArg,secArg,off]=process.argv;
 let P=null,inner=null;
 /* The wind as it was before P0 (talent.js, Engine 6.0): a Map of every living man's fatigue, made every step. */
 const mapWind=(baseStep,clamp)=>function(dt){
  const before=new Map();
  for(const u of this.units)if(u.alive&&!u.vehicle&&!u.zombie)before.set(u,u.fatigue||0);
  baseStep.call(this,dt);
  if(!(dt>0))return;
  for(const [u,was] of before){
   const now=u.fatigue||0,d=now-was;
   if(!d||!u.alive)continue;
   const t=this.talentOf(u);if(!t)continue;
   const e=t.attr.endurance;
   u.fatigue=clamp(was+(d>0?d*(1.3-e*.6):d*(.75+e*.5)),0,1);
  }
 };
 for(const f of files){
  if(f==='talent.js'&&P)inner=P.step;
  require(path.join(base,f));
  if(!P&&globalThis.CinderSim&&CinderSim.Simulation)P=CinderSim.Simulation.prototype;
  if(f==='talent.js'&&role==='mapWind'){assert.notEqual(P.step,inner,'talent.js wraps the step');P.step=mapWind(inner,CinderSim.clamp);}
 }
 const S=CinderSim.Simulation;
 const switchedOff=[];for(const n of (off||'').split(',').filter(Boolean))if(S[n]&&typeof S[n]==='object'){S[n].on=false;switchedOff.push(n);}
 let calm=0,judged=0;
 if(role==='judgeAll')P.bodyCalm=function(){return false;};
 else{const bc=P.bodyCalm;P.bodyCalm=function(u){const r=bc.call(this,u);if(r)calm++;else judged++;return r;};}
 S.settings=JSON.parse(JSON.stringify(CASES[c]));
 const s=new S(+seedArg);s.setAutoplay(true);
 const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
 let h=0x811c9dc5;const U=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const N=v=>{if(typeof v!=='number'){X(String(v));return;}f64[0]=v;U(u32[0]);U(u32[1]);};const X=v=>{const t=String(v);for(let i=0;i<t.length;i++)U(t.charCodeAt(i));U(0x7f);};
 const out=[];let hurt=0,down=0;
 for(let i=0;i<Math.round(+secArg*30)&&!s.result;i++){
  s.step(1/30);
  if(i%15!==14)continue;
  for(const u of s.units){
   N(u.x);N(u.y);N(u.hp);N(u.fatigue);N(u.suppression);N(u.morale);N(u.bpm);X(u.alive);X(u.dead);X(u.incapacitated);X(u.posture);X(u.intent);
   const v=u.vitals;if(v){N(v.blood);N(v.bleed);N(v.shock);N(v.brain);N(v.chest);N(v.abdomen);N(v.arms);N(v.legs);}
   N(u.wounds?u.wounds.length:-1);
   const I=u.injury;if(I){X(I.mobility);X(I.canFight);X(I.wasBloodOut);N(I.pain);N(I.out?I.out.until:-1);X(I.airway);N(I.unattendedSince==null?-1:I.unattendedSince);}
   if(u.wounds&&u.wounds.length)hurt++;if(u.incapacitated||u.dead)down++;
  }
  X(JSON.stringify(s.casualtyStats));X(JSON.stringify(s.injuryStats||null));N(s.projectiles.length);N(s.units.length);
  out.push(Math.round(s.time)+':'+h.toString(16));
 }
 console.log(JSON.stringify({role,case:c,switchedOff,digest:out.join(' '),calm,judged,hurt,down,result:s.result||null}));
 process.exit(0);
}

/* ---- the parent ------------------------------------------------------------------------------------------------- */

let n=0;const t0=Date.now();
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return Promise.resolve();const a=Date.now();
 return Promise.resolve().then(f).then(()=>{n++;console.log('PASS '+name+'  ('+((Date.now()-a)/1000).toFixed(1)+' s)');});}
/* Child battles, at most four at a time. */
const queue=[];let running=0;
function child(role,c,seed,secs,off){return new Promise((res,rej)=>{queue.push(()=>{running++;
 const ch=spawn(process.execPath,[__filename,'--child',role,c,String(seed),String(secs),off||''],{cwd:base});
 let out='',err='';ch.stdout.on('data',d=>out+=d);ch.stderr.on('data',d=>err+=d);
 ch.on('close',code=>{running--;pump();try{if(code)throw new Error('exit '+code);res(JSON.parse(out.trim().split('\n').pop()));}catch(e){rej(new Error(role+' '+c+': '+(err||out).split('\n').slice(-8).join('\n')));}});
});pump();});}
function pump(){while(running<4&&queue.length)queue.shift()();}
const BATTLES=[['landing',1,40],['survival',4,40]];
/* Start every battle at once; the tests below read them as they come. */
const fought={};
for(const [c,seed,secs] of BATTLES){
 fought[c]={now:child('now',c,seed,secs),judgeAll:child('judgeAll',c,seed,secs),
  nowEffortOff:child('now',c,seed,secs,'effortModel'),mapWind:child('mapWind',c,seed,secs,'effortModel')};
}

require(path.join(base,'../tests/chain-walk.cjs')).walk(base);
const S=CinderSim.Simulation,P=S.prototype;
function battle(c,seed){S.settings=JSON.parse(JSON.stringify(CASES[c]));const s=new S(seed);s.setAutoplay(true);return s;}

(async()=>{
await test('bodyCalm: a whole man is passed over, and anything wrong with him, however it was written, brings him back',()=>{
 const s=battle('landing',2);for(let i=0;i<30;i++)s.step(1/30);
 const u=s.units.find(u=>!u.dead&&!u.zombie&&u.injury&&s.bodyCalm(u));
 assert.ok(u,'a whole man');
 const I=u.injury,v=u.vitals;
 const tries=[
  ['bleeding',()=>{v.bleed=.001;},()=>{v.bleed=0;}],['blood',()=>{v.blood=.999;},()=>{v.blood=1;}],['shock',()=>{v.shock=.01;},()=>{v.shock=0;}],
  ['brain',()=>{v.brain=.1;},()=>{v.brain=0;}],['chest',()=>{v.chest=.1;},()=>{v.chest=0;}],['legs',()=>{v.legs=.1;},()=>{v.legs=0;}],
  ['hp',()=>{u.hp=99;},()=>{u.hp=100;}],['down',()=>{u.incapacitated=true;},()=>{u.incapacitated=false;}],
  ['a wound',()=>{u.wounds.push({region:'arms'});},()=>{u.wounds.pop();}],
  ['knocked out',()=>{I.out={until:s.time+5,why:'x',hard:.2};},()=>{I.out=null;}],['a chest wound',()=>{I.chest={open:true};},()=>{I.chest=null;}],
  ['a pelvis',()=>{I.pelvis=true;},()=>{I.pelvis=false;}],['a spine',()=>{I.spine={};},()=>{I.spine=null;}],
  ['an amputation',()=>{I.amputation='lLeg';},()=>{I.amputation=null;}],['a bone',()=>{I.bones.push({bone:'femur'});},()=>{I.bones.pop();}],
  ['a broken leg',()=>{I.limbs.rLeg=1;},()=>{I.limbs.rLeg=0;}],['a broken arm',()=>{I.limbs.lArm=.95;},()=>{I.limbs.lArm=0;}],
  ['pain',()=>{I.pain=1;},()=>{I.pain=0;}],['judged unable to walk',()=>{I.mobility='crawl';},()=>{I.mobility='walk';}],
  ['judged unable to fight',()=>{I.canFight=false;},()=>{I.canFight=true;}],['out from blood',()=>{I.wasBloodOut=true;},()=>{I.wasBloodOut=false;}],
  ['never yet judged',()=>{delete I.wasBloodOut;},()=>{I.wasBloodOut=false;}]
 ];
 for(const [what,spoil,mend] of tries){spoil();assert.equal(s.bodyCalm(u),false,what+' is something wrong with him');mend();assert.equal(s.bodyCalm(u),true,'mended: '+what);}
 const before=s.casualtyStats.wounded;s.addWound(u,'arms',.2,'projectile',300,null);
 assert.equal(s.bodyCalm(u),false,'a wound from addWound');assert.equal(s.casualtyStats.wounded,before+1);
 console.log('  '+tries.length+' ways of something being wrong with a man, each brings him back');
});

await test('bodyCalm: a stale judgement on a whole man, or blood written straight into his record, is acted on as before',()=>{
 const s=battle('landing',2);for(let i=0;i<30;i++)s.step(1/30);
 const men=s.units.filter(u=>!u.dead&&!u.zombie&&u.injury&&s.bodyCalm(u));
 const [a,b]=men;
 /* An hp left from before, and a judgement that he could not fight: evaluateVitals writes back what a whole man is. */
 a.hp=97;a.injury.canFight=false;
 s.step(1/30);
 assert.equal(a.hp,100,'hp renewed');assert.equal(a.injury.canFight,true,'judged able to fight again');
 /* Bleeding written straight into the record (test-medical.cjs does): the drain runs. */
 b.vitals.bleed=.01;
 s.step(1/30);
 assert.ok(b.vitals.blood<1,'blood drains from a bleed written into the record ('+b.vitals.blood+')');
});

for(const [c,seed,secs] of BATTLES){
 await test('the calm-man skip fights the same '+c+' (seed '+seed+', '+secs+' s) as every man judged every step',async()=>{
  const [now,all]=await Promise.all([fought[c].now,fought[c].judgeAll]);
  assert.equal(now.digest,all.digest,'the same battle, to the last bit of every man\'s body');
  assert.ok(now.calm>now.judged,'most men are whole most of the time ('+now.calm+' passed over, '+now.judged+' judged)');
  if(c==='landing')assert.ok(now.hurt>0&&now.down>0&&now.judged>0,'the landing has its wounded and its dead');
  console.log('  '+now.digest.split(' ').length+' checkpoints the same; passed over '+now.calm+', judged '+now.judged+' (wounded man-checks '+now.hurt+', down '+now.down+')');
 });
}
for(const [c,seed,secs] of BATTLES){
 await test('the wind lists fight the same '+c+' (seed '+seed+', '+secs+' s) as the Map',async()=>{
  const [now,map]=await Promise.all([fought[c].nowEffortOff,fought[c].mapWind]);
  assert.equal(now.digest,map.digest,'the same battle, to the last bit');
  console.log('  '+now.digest.split(' ').length+' checkpoints the same'+(now.switchedOff.length?' (switched off: '+now.switchedOff.join(', ')+')':''));
 });
}
console.log('\n'+n+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
})().catch(e=>{console.error(e);process.exit(1);});
