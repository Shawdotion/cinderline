/* Asked once 7.9.1: shapes and directions. The second man of a two-man carry is the nearest who can walk to the
   casualty, not the nearest over a wall; a second man with no way to his place says so and lets go once, and the front
   man carries on alone; a man rejoining his section keeps the route he was given and walks it.
   node tests/test-asked-791.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,P=S.prototype;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const run=(s,secs)=>{for(let i=0;i<Math.round(secs*30);i++)s.step(1/30);};
/* Every route asked for a man (by medical.js when `medical`), wrapped outermost, put back by the test that asks. */
function counting(medical){const base=P.pathTo,asks=new Map();P.pathTo=function(u){const r=base.apply(this,arguments);
 if(u&&u.id!=null&&(!medical||/medical\.js/.test((new Error().stack||'').split('\n')[2]||'')))asks.set(u.id,(asks.get(u.id)||0)+1);return r;};return{asks,done(){P.pathTo=base;}};}
/* A quiet barren field with a walled compound on it (100 by 30 m, 1.6 m walls, as Lift's are, and no way in): the
   front man and the casualty inside by the north wall, one man outside it 5.3 m from the casualty, another inside 6.6 m
   from him. The enemy, the vehicles and the rest of the men taken off. */
function compound(){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',fires:'off',squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none'};
 const s=new S(911);
 for(const u of s.units)if(u.team===1){u.alive=false;u.editorRemoved=true;}
 for(const v of s.vehicles)v.editorRemoved=true;
 const blue=s.units.filter(u=>u.team===0&&u.alive),[lead,across,inside,patient]=blue;
 for(const u of blue.slice(4)){u.alive=false;u.editorRemoved=true;}
 s.objects=s.objects.filter(q=>q.y<45||q.y>105||q.x<25||q.x>155);
 s.object(90,60,100,2.2,1.6,'brick',400);s.object(90,90,100,2.2,1.6,'brick',400);
 s.object(40.6,75,1.2,30,1.6,'brick',400);s.object(139.4,75,1.2,30,1.6,'brick',400);
 s.rebuildSpatial();
 const at=(u,x,y)=>Object.assign(u,{x,y,path:[],slot:null,manual:true});
 at(lead,70,63.4);at(across,72,58);at(inside,77,66);
 Object.assign(patient,{x:71,y:63.2,alive:false,incapacitated:true,posture:'prone'});
 Object.assign(patient.vitals,{chest:.1,abdomen:0,bleed:0,legs:2});
 s.dragDestination=()=>({x:70,y:84,rear:true});
 return{s,lead,across,inside,patient};
}

test('the second man of a carry is the nearest who can walk to the casualty, not the nearest over a wall',()=>{
 const {s,lead,across,inside,patient}=compound();
 assert.ok(s.clearLine(inside,patient)&&!s.clearLine(across,patient),'one man in the clear, one over the wall');
 assert.ok(Math.hypot(across.x-patient.x,across.y-patient.y)<Math.hypot(inside.x-patient.x,inside.y-patient.y),'the man over the wall is the nearer');
 assert.equal(s.findCarryPartner(lead,patient),inside,'the man who can walk to him takes the legs');
 assert.ok(s.beginDrag(lead,patient));
 assert.equal(lead.carryMethod,'pair');assert.equal(inside.carryingFor,lead.id);assert.equal(across.carryingFor,null);
 const y0=lead.y;run(s,20);
 assert.ok(lead.y-y0>8,'the pair carries him off: '+(lead.y-y0).toFixed(1)+' m in 20 s');
 const alone=compound();alone.inside.alive=false;alone.inside.editorRemoved=true;
 assert.equal(alone.s.findCarryPartner(alone.lead,alone.patient),null,'nobody over the wall is taken');
 assert.ok(alone.s.beginDrag(alone.lead,alone.patient));
 assert.notEqual(alone.lead.carryMethod,'pair','with nobody who can come, he carries him alone');
});

test('a second man with no way to his place says so and lets go once, and the front man carries on alone',()=>{
 const {s,lead,across,patient}=compound();
 s.findCarryPartner=()=>across;            // given the legs from over the wall, as 7.8 gave them
 assert.ok(s.beginDrag(lead,patient));
 assert.equal(lead.carryMethod,'pair');assert.equal(across.carryingFor,lead.id);
 const C=counting(),y0=lead.y;
 try{run(s,20);}finally{C.done();}
 assert.equal(across.carryingFor,null,'he lets go');
 assert.ok((C.asks.get(across.id)||0)<=3,'he asked his way '+(C.asks.get(across.id)||0)+' times in twenty seconds (7.8: 600)');
 assert.notEqual(lead.carryMethod,'pair','the front man carries alone');
 assert.equal(lead.dragging,patient.id,'and still has him');
 assert.ok(lead.y-y0>4,'and gets on: '+(lead.y-y0).toFixed(1)+' m in 20 s (7.8: 2.5)');
});

test('a man who has broken is not taken for the legs, and a second man who breaks lets go',()=>{
 const A=compound();
 A.s.breakMan(A.inside,'test');A.inside.broken.kind='freeze';
 assert.equal(A.s.findCarryPartner(A.lead,A.patient),null,'the man who could come has broken, the other cannot come: nobody');
 const B=compound();
 assert.ok(B.s.beginDrag(B.lead,B.patient));assert.equal(B.inside.carryingFor,B.lead.id);
 run(B.s,6);
 B.s.breakMan(B.inside,'test');B.inside.broken.kind='freeze';
 const C=counting(true),y0=B.lead.y;
 try{run(B.s,15);}finally{C.done();}
 assert.equal(B.inside.carryingFor,null,'he lets go');
 assert.equal(C.asks.get(B.inside.id)||0,0,'and is not asked his way to the legs: '+(C.asks.get(B.inside.id)||0)+' times in 15 s');
 assert.notEqual(B.lead.carryMethod,'pair','the front man carries alone');
 assert.ok(B.lead.y-y0>3,'and gets on: '+(B.lead.y-y0).toFixed(1)+' m in 15 s');
});

/* A man of the first section moved to the second (as a merge moves him) from 40 m off its centre, on a quiet field;
   the routes reorganisation.js asks for him, counted by the caller. */
function moved(state){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',fires:'off',squads:3,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none'};
 const s=new S(911);
 for(const u of s.units)if(u.team===1){u.alive=false;u.editorRemoved=true;}
 for(const v of s.vehicles)v.editorRemoved=true;
 run(s,1);
 const keys=[...new Set(s.units.filter(u=>u.team===0&&u.alive&&u.squad).map(u=>u.squad))];
 const men=k=>s.units.filter(u=>u.alive&&u.squad===k),u=men(keys[0])[0],c=s.squadCentre(men(keys[1]));
 const at=s.standable({x:c.x,y:c.y+40});Object.assign(u,{x:at.x,y:at.y,path:[]});
 s.reassign(u,keys[1]);
 state(s,u);
 const base=P.pathTo,asked=[];
 P.pathTo=function(v){const r=base.apply(this,arguments);if(v===u&&/reorganisation\.js/.test((new Error().stack||'').split('\n')[2]||''))asked.push(this.time);return r;};
 return{s,u,asked,d:()=>{const m=s.squadCentre(men(keys[1]).filter(v=>v!==u));return Math.hypot(u.x-m.x,u.y-m.y);},done(){P.pathTo=base;}};
}

test('a man moved to another section is not asked his way there while he cannot go: broken, dazed, or able only to crawl',()=>{
 const frozen=moved((s,u)=>{s.breakMan(u,'test');u.broken.kind='freeze';});
 try{run(frozen.s,20);}finally{frozen.done();}
 assert.equal(frozen.asked.length,0,'a man frozen where he broke was asked his way '+frozen.asked.length+' times in 20 s (7.8: 600)');
 assert.ok(!/^Joining/.test(frozen.u.intent),'and is not said to be joining anybody: '+frozen.u.intent);
 const crawl=moved((s,u)=>{const I=s.injuryOf(u);I.limbs.lLeg=1;I.mobility='crawl';});
 try{run(crawl.s,20);}finally{crawl.done();}
 assert.equal(crawl.asked.length,0,'a man who can only crawl was asked '+crawl.asked.length+' times (7.8: 47)');
 const dazed=moved((s,u)=>{s.injuryOf(u).confusedUntil=s.time+6;});
 const t0=dazed.s.time,d0=dazed.d();
 try{run(dazed.s,20);}finally{dazed.done();}
 assert.ok(dazed.asked.length>=1&&dazed.asked[0]>=t0+6,'a dazed man is first asked when he has come round, at '+(dazed.asked[0]-t0).toFixed(1)+' s');
 assert.ok(dazed.d()<d0-15,'and then goes: '+d0.toFixed(0)+' m to '+dazed.d().toFixed(0)+' m from them');
});

test('whatever else takes his route off him, he is asked again once a second at most',()=>{
 const T=moved((s,u)=>{u.trippedUntil=s.time+5;u.tripHeld=[];});   // malfunctions.js: down from a trip, his path cleared each think
 const t0=T.s.time;
 try{run(T.s,5);}finally{T.done();}
 assert.ok(T.asked.length>=3&&T.asked.length<=6,T.asked.length+' routes in five seconds down from a trip (7.8: 12)');
 for(let i=1;i<T.asked.length;i++)assert.ok(T.asked[i]-T.asked[i-1]>=1-1e-9,'two routes '+(T.asked[i]-T.asked[i-1]).toFixed(2)+' s apart');
 assert.ok(T.asked[0]-t0<.1,'the first at once');
});

let passed=0,failed=0;
for(const [n,f] of tests){try{f();passed++;console.log('PASS '+n);}catch(e){failed++;console.log('FAIL '+n+'\n  '+(e&&e.message||e));}}
console.log(passed+' passed, '+failed+' failed');
if(failed)process.exit(1);
