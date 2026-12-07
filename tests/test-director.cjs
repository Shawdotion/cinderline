/* The Battle Director (director-stream.js): shape and direction, not golden numbers. The event stream records the rounds
   a battle fires (every one the battle counts) and the hits they make; the interest model puts a firefight above a quiet
   street; and nothing in a battle changes with the director loaded: the same battle fought before it is loaded and after,
   with its update and every man's card read at every step, hashes the same to the bit. A minute or so.
   node tests/test-director.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
let n=0;const tests=[];const test=(name,f)=>tests.push([name,f]);
const TRENCH={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation'],
 environment:'barren',mode:'trench',mapSize:240,squads:6,armour:'none',transport:'none',fireSupport:'mortars'};
/* The proof's own hash (harness proof.cjs): every man's x, y, hp, facing, head, fatigue, suppression, alive, posture, intent and
   aim, every vehicle, every object's hp, the rounds in flight, every five seconds. */
function fight(settings,seed,secs,each){
 S.settings=JSON.parse(JSON.stringify(settings));
 const s=new S(seed);s.setAutoplay(true);
 const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);let h=0x811c9dc5;
 const mixU=v=>{h^=v;h=Math.imul(h,16777619)>>>0;},mixS=v=>{const t=String(v);for(let i=0;i<t.length;i++)mixU(t.charCodeAt(i));mixU(0x7f);};
 const mixN=v=>{if(typeof v!=='number'){mixS(String(v));return;}f64[0]=v;mixU(u32[0]);mixU(u32[1]);};
 const out=[];
 for(let i=0;i<secs*30&&!s.result;i++){
  s.step(1/30);if(each)each(s,i);
  if(i%150===149){
   for(const u of s.units){mixN(u.x);mixN(u.y);mixN(u.hp);mixN(u.facing);mixN(u.head);mixN(u.fatigue);mixN(u.suppression);mixS(u.alive);mixS(u.posture);mixS(u.intent);mixS(u.aimTarget);}
   for(const v of s.vehicles||[]){mixN(v.x);mixN(v.y);mixN(v.angle);mixN(v.hp);}
   for(const o of s.objects)mixN(o.hp);
   mixN((s.projectiles||[]).length);mixN(s.units.length);
   out.push(Math.round(s.time)+':'+h.toString(16));
  }
 }
 return{s,digest:out.join(' ')};
}
/* Fought before the director is loaded: the battle as it is without it. */
const before=fight(TRENCH,1,45);
/* (6.3.4) Bring him in, as HUNT gives it: a section sent to recover a man down (test-bring-in.cjs's own scene: our five on
   open ground, one of theirs far off with nothing to fire), every man's place hashed every five seconds until the task
   ends and ten seconds after. */
function recoverScene(each){
 S.settings={mode:'sandbox',environment:'barren',mapSize:160,squads:4,fires:'off'};
 const s=new S(33);
 s.heightAt=()=>0;s.groundHit=()=>null;
 s.sandboxApply({kind:'RIFLE',x:150,y:12,team:1});
 s.sandboxApply({kind:'RIFLE',x:30,y:80,team:0,count:5,behavior:'hold'});
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 for(const u of s.units)if(u.team===1){u.roe='hold';u.roeOrder='hold';u.rounds=0;u.reserveRounds=0;u.magazines=[];u.spareMagazines=[];}
 s.sandboxApply({kind:'RIFLE',x:75,y:84,team:0});
 const down=s.units[s.units.length-1];
 s.addWound(down,'legs',1.5,'test');
 for(const w of down.wounds){w.vessel='venous';w.bleed=S.medicalModel.bleed.rate.venous*.5;w.control=0;}
 s.refreshBleeding(down);
 if(!down.incapacitated)s.incapacitate(down,false,'test');
 const r=s.orderBringIn(down,'RECOVER','section');
 assert(r.ok,r.why);
 let h=0x811c9dc5,end=null;const mix=t=>{for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}};const out=[];
 for(let i=0;i<420*30&&!s.result;i++){
  s.step(1/30);if(each)each(s,i);
  if(i%150===149){for(const u of s.units)mix(u.x.toFixed(4)+','+u.y.toFixed(4)+','+u.alive+','+u.intent+';');out.push(Math.round(s.time)+':'+h.toString(16));}
  if(!r.task.open&&end==null)end=s.time;
  if(end!=null&&s.time>end+10)break;
 }
 return{s,down,task:r.task,digest:out.join(' ')};
}
const beforeRecover=recoverScene();
require(base+'director-stream.js');
const D=CinderDirector;

test('Nothing in a battle changes with the director loaded, its update run and every card read at every step',()=>{
 const after=fight(TRENCH,1,45,s=>{D.update(s,{honest:false});for(const u of s.units)if(!u.zombie)D.card(s,u);D.find(s,'red mg',true);});
 assert.equal(after.digest,before.digest);
 assert(after.s.stats.shots>100,'a firefight: '+after.s.stats.shots+' rounds');
});

test('Bring him in, heard: the order, its lines and its end are in the stream, and the battle is the one fought without it',()=>{
 const after=recoverScene(s=>D.update(s,{honest:false}));
 assert.equal(after.digest,beforeRecover.digest,'the same battle with the director hearing the order');
 assert.equal(after.task.result,'RECOVERED','the section brought him back: '+after.task.result);
 D.update(after.s,{force:true});
 const St=D.stateOf(after.s),rec=St.tasks.get(after.task.id);
 assert(rec,'the task is heard');
 assert.equal(rec.kind,'RECOVER');assert.equal(rec.targetId,after.down.id);assert(!rec.open&&rec.result==='RECOVERED','ended: '+rec.result);
 assert(rec.lines.length>=2&&/going in for/.test(rec.lines[rec.lines.length-1].line),'its first line is the order taken: '+rec.lines.map(l=>l.line).join(' / '));
 const ev=[];D.each(after.s,0,(k,i,R)=>{if(k===D.K.task&&R.b[i]===rec.n)ev.push(R.v[i]);});
 assert.equal(ev[0],1,'an event for the order taken');assert.equal(ev.filter(v=>v===2).length,1,'and one for its end');
 console.log('   ('+rec.team+', '+Math.round(rec.closedAt-rec.at)+' s, '+ev.length+' lines: "'+rec.lines[0].line+'")');
});

test('The stream records every round the battle counts, and the hits they make',()=>{
 /* (Raise 7.124) every time a man goes down, counted as the battle has it step by step: a man who fainted with the pain and
    came round went down as surely as one who stays down, and is noted as one (the count of men down at the end had missed him) */
 let wentDown=0;const up=new Map();
 const {s}=fight(TRENCH,1,45,s=>{D.update(s);for(const u of s.units){if(u.zombie)continue;const a=!!u.alive;if(up.get(u)===true&&!a)wentDown++;up.set(u,a);}});
 D.update(s,{force:true});   // the last quarter-second's events, read
 const St=D.stateOf(s),T=St.tot;
 const fired=T.shots.reduce((a,b)=>a+b,0);
 assert.equal(fired,s.stats.shots,'every round: '+fired+' of '+s.stats.shots);
 const hits=T.hits.reduce((a,b)=>a+b,0),wounded=s.units.filter(u=>(u.wounds||[]).length).length;
 assert(hits>0&&wounded>0,'hits '+hits+', men wounded '+wounded);
 /* A hit is one round or burst however many wounds it made: never more hits than wounds. */
 const wounds=s.units.reduce((a,u)=>a+(u.wounds||[]).length,0);assert(hits<=wounds,hits+' hits, '+wounds+' wounds');
 const shooters=s.units.filter(u=>St.m.shots[u.id]>0);
 assert(shooters.length>=6,'the rounds are each man\'s own: '+shooters.length+' men fired');
 assert.equal(T.down[0]+T.down[1],wentDown,'every man down is noted down');
 const c=D.card(s,shooters.find(u=>u.alive));
 assert(c.name&&c.shots>0&&c.bpm>40&&c.body&&c.body.stature>1.4&&c.body.mass>40,'a card: '+JSON.stringify(c).slice(0,160));
 assert(St.top.length>0&&St.top.every(m=>m.text&&m.score>0),'the moments, each in a line');
});

test('The interest model puts a firefight above a quiet street',()=>{
 /* Four men a side forty metres apart in the open, and one man alone in a far corner, some 430 m off. (Decided
    2026-12-06: he had stood 70 m from them on open ground; with the fast line of sight answering again (7.293) he saw
    them, fired and was rightly a moment. Out of their sight he stays quiet.) */
 S.settings={mode:'sandbox',mapSize:480,environment:'barren',timeOfDay:'day'};
 const s=new S(5);
 for(let i=0;i<4;i++){
  let e=s.sandboxApply({kind:'RIFLE',x:60,y:56+i*3,team:0,behavior:'hold'});assert(!e,e);
  e=s.sandboxApply({kind:'RIFLE',x:100,y:56+i*3,team:1,behavior:'hold'});assert(!e,e);
 }
 const e=s.sandboxApply({kind:'RIFLE',x:440,y:330,team:0,behavior:'hold'});assert(!e,e);
 const lone=s.units[s.units.length-1];
 let peak={fire:0,top:null},street=0;
 for(let i=0;i<30*30&&!s.result;i++){
  s.step(1/30);const St=D.update(s);
  if(i%8)continue;
  const fire=D.interestNear(s,80,60,35);street=Math.max(street,D.interestNear(s,lone.x,lone.y,20));
  if(fire>peak.fire)peak={fire,top:St.top[0]||null};
  assert(!St.top.some(m=>m.id===lone.id),'the quiet street is never a moment');
 }
 assert(s.stats.shots>10,'they fought: '+s.stats.shots);
 assert(peak.fire>10&&peak.fire>20*Math.max(.05,street),'the firefight '+peak.fire.toFixed(1)+' against the street '+street.toFixed(2));
 assert(peak.top&&Math.abs(peak.top.x-80)<30,'the top moment is in the fight: '+(peak.top&&peak.top.text));
});

test('Cheap: an update with three hundred men costs well under a millisecond',()=>{
 const {s}=fight({aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation'],
  environment:'woodland',mode:'skirmish',mapSize:480,squads:24,armour:'auto',transport:'seeded',fireSupport:'combined'},3,15,s=>D.update(s));
 assert(s.units.length>=300);
 const t=performance.now();for(let i=0;i<200;i++)D.update(s,{force:true});const ms=(performance.now()-t)/200;
 assert(ms<.6,'an update '+ms.toFixed(3)+' ms');
 console.log('   (an update with '+s.units.length+' men: '+ms.toFixed(3)+' ms, four a second of battle)');
});

for(const [name,f] of tests){f();n++;console.log('ok '+n+' — '+name);}
console.log(n+' passed');
