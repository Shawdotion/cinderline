/* Tempo 5.1 — the same battle, faster.

   Shape and direction, not golden numbers. Every change in this edition claims to give exactly the answer the old
   code gave, so the checks are of two kinds: that the thing made faster really is in its fast form (a man is a fast
   object to the engine all battle, in every kind of battle), and that the fast form answers exactly what the old
   form answered — a battle run with men forced back into the slow form ends in the same state to the last digit,
   the one-pass casualty search picks the same man as the old search over hundreds of real searches, and a sight
   line from inside a hull gets the original's answer without going to the original for it. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto'),v8=require('node:v8');
v8.setFlagsFromString('--allow-natives-syntax');
const isFast=new Function('o','return %HasFastProperties(o)');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function battle(mode,seed,squads=4,mapSize=180){
 S.settings={mode,squads,mapSize,environment:'winter',armour:'full',transport:'full'};
 const sim=new S(seed);if(sim.setAutoplay)sim.setAutoplay(true);return sim;
}
function run(sim,secs){const end=sim.time+secs;while(sim.time<end&&!sim.result)sim.step(1/30);}
const num=v=>typeof v==='number'?v.toPrecision(17):String(v);
function digest(sim){
 const h=crypto.createHash('sha1');h.update(sim.seed+'|'+num(sim.time)+'|'+JSON.stringify(sim.stats));
 for(const u of sim.units)h.update([u.id,num(u.x),num(u.y),num(u.hp),u.alive,u.posture,num(u.angle),num(u.suppression),u.rounds,(u.seen||[]).join(','),(u.path||[]).length,u.vitals?num(u.vitals.blood):''].join(';'));
 for(const p of sim.projectiles)h.update(num(p.x)+num(p.y)+num(p.z));
 return h.digest('hex');
}
const men=sim=>sim.units.filter(u=>!u.vehicle);

test('A man is a fast object to the engine from the moment he is made to the end of the battle, in every kind of battle',()=>{
 const undeclared=new Map();
 const declared=new Set(S.soldierShape.fields);
 for(const [mode,squads,map] of [['battle',6,240],['skirmish',4,180],['survival',4,180],['trench',4,240],['fortress',4,200],['hq',4,180]]){
  const sim=battle(mode,23,squads,map);
  assert(men(sim).every(isFast),mode+': a man was slow before the battle began');
  run(sim,75);
  const slow=men(sim).filter(u=>!isFast(u));
  assert.equal(slow.length,0,mode+': '+slow.length+' of '+men(sim).length+' men had become slow objects');
  for(const u of men(sim))for(const k of Object.keys(u))if(!declared.has(k))undeclared.set(k,(undeclared.get(k)||0)+1);
 }
 /* Not a failure — an undeclared field is only stored a little further off — but worth adding to soldier-shape.js
    if it is common. */
 if(undeclared.size)console.log('  fields men carried that soldier-shape.js does not declare: '+[...undeclared].sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,c])=>k+' ('+c+')').join(', '));
});

test('His angle is the plain value he was placed with until his first step, and his trunk after it, as it always was',()=>{
 const sim=battle('battle',5);
 const u=men(sim)[0];
 const placed=u.angle;
 assert.equal(typeof placed,'number');
 u.angle=1.25;
 assert.equal(u.angle,1.25,'before his first step a write is the value he faces');
 run(sim,1);
 assert(sim.hasBody(u),'his first step gave him a trunk');
 const facing=u.facing;
 assert.equal(u.angle,facing,'a read after it is where his trunk faces');
 u.angle=facing+2;
 assert.equal(u.angle,facing,'a write is a wish: the trunk has not turned yet');
 assert.equal(u._wish,facing+2,'and the wish is recorded');
 const copy={...u},json=JSON.parse(JSON.stringify({angle:u.angle}));
 assert.equal(copy.angle,u.angle,'a copy of him carries his angle');
 assert.equal(json.angle,u.angle);
 assert(isFast(u),'and he is still a fast object');
});

test('A battle with men forced back into the slow form ends in the same state, to the last digit',()=>{
 const a=battle('skirmish',404),b=battle('skirmish',404);
 run(a,1/30);run(b,1/30);
 /* Adding and deleting a field that is not the last one sends an object to the slow form for good. */
 for(const u of men(b)){u.__slow=1;u.__slow2=1;delete u.__slow;}
 assert(men(b).every(u=>!isFast(u)),'the men of the second battle were not made slow');
 run(a,60);run(b,60);
 assert.equal(digest(a),digest(b));
});

test('The one-pass casualty search picks the man the old search picked, over hundreds of searches in real fights',()=>{
 /* The old search, word for word: who already has a casualty was asked of every man for every casualty weighed. */
 const EVAC=S.medicalModel?.evac||{search:26,reach:4};
 function oldFind(u){
  if(u.vip)return null;
  let best=null,score=-Infinity;const skip=u.careSkip;
  for(const v of this.units){
   if(skip&&skip[v.id]>this.time)continue;
   if(v===u||v.dead||v.zombie||!v.vitals||v.editorRemoved)continue;
   if(v.team!==u.team&&v.custody!==u.team)continue;
   if(v.draggedBy!==undefined&&v.draggedBy!==null)continue;
   if(!v.incapacitated&&!(v.vitals.bleed>.0009))continue;
   if(!(v.vitals.bleed>.0009)&&this.atAidPost(v))continue;
   /* Shores 5.9's rule, in the search since: a man lying where he would be dragged to, stopped bleeding (M5: a fight
      that reaches it, with Stage 2's pictures as views, found the old search here without it). */
   if(!(v.vitals.bleed>.0009)&&v.careNeedless>this.time&&Math.hypot(v.x-v.careNeedlessAt.x,v.y-v.careNeedlessAt.y)<1)continue;
   let treated=false,goingMan=false,goingMedic=false;
   for(const w of this.units){
    if(w===u||w===v||!w.alive)continue;
    if(w.treating===v.id)treated=true;
    else if(w.errand&&w.errand.care===v.id||w.fetching===v.id){if(w.weapon==='MEDIC')goingMedic=true;else goingMan=true;}
   }
   if(treated||(goingMan||goingMedic)&&!(u.weapon==='MEDIC'&&!goingMedic))continue;
   const d=dist(u,v);if(d>EVAC.search)continue;
   const person=this.ensurePerson?.(u);
   const buddy=person&&person.buddyId===v.id?6:0,empathy=person?.traits?.empathy??.5;
   let s=v.vitals.bleed*4000+(v.incapacitated?8:0)+buddy+empathy*4-d*.35;
   if(u.weapon==='MEDIC')s+=12;
   if(s>score){score=s;best=v;}
  }
  if(best&&u.seen.length&&dist(u,best)>EVAC.reach&&!(best.vitals.bleed>.0025))return null;
  return best;
 }
 /* The base search is the innermost of the chain: medical.js's, found by walking down from the top. */
 const medical=fs.readFileSync(base+'medical.js','utf8');
 assert(medical.includes('const gather=()=>'),'medical.js no longer has the one-pass search');
 let searches=0,found=0;
 /* (Living ground 7.13: these fights are fought as before, the grass and the gusts off. In a seeded July meadow men lying
    in it are hit less and the fights carry too few casualties for the comparison; the search itself reads no sight, and
    the grass is not what is tested here.) */
 const ground=(S.groundSwitches||[]).map(n=>[n,S[n].on]);for(const [n] of ground)S[n].on=false;
 try{
 for(const seed of [404,91]){
  const sim=battle('battle',seed,8,240);
  run(sim,70);
  for(let k=0;k<4;k++){
   run(sim,15);
   for(const u of sim.units){
    if(!u.alive||u.vehicle)continue;
    /* (Mates 6.9 reads the gate's "in view of an enemy" as an enemy who could hurt him on the way, S.mateCareModel; the
       search is compared with it off, the rule this one-pass search was proved against.) */
    const care=S.mateCareModel,was=care&&care.on;if(care)care.on=false;
    let now,then;try{now=MEDICAL_BASE.call(sim,u);then=oldFind.call(sim,u);}finally{if(care)care.on=was;}
    assert.equal(now&&now.id,then&&then.id,'seed '+seed+' man '+u.id+' at '+sim.time.toFixed(1)+' s');
    searches++;if(then)found++;
   }
  }
 }
 }finally{for(const [n,v] of ground)S[n].on=v;}
 assert(found>20,'only '+found+' of '+searches+' searches found anybody: the fights were too quiet to test it');
 console.log('  '+searches+' searches compared, '+found+' of them found a casualty');
});

test('A sight line from inside a hull is answered on the fast path, and its answer is the original\'s',()=>{
 /* The original: the full ray, with mounts.js casting it again without the hull it starts in. */
 const slow=function(source,target,ignore,b){const r=this.ray(source,target,ignore);return !!(r&&r.o!==b);};
 let n=0,blocked=0,cleared=0;
 for(const seed of [404,11]){
  S.settings={mode:'skirmish',squads:5,mapSize:220,environment:'winter',armour:'full',transport:'full'};
  const sim=new S(seed);sim.setAutoplay(true);
  for(let k=0;k<4;k++){
   run(sim,8);
   const men=sim.units.filter(u=>u.alive&&!u.vehicle),hulls=[...(sim.vehicles||[]),...(sim.transports||[])].filter(v=>v.hp>0&&!v.departed&&v.vehicle);
   for(const v of hulls)for(const [dx,dy,z] of [[0,0,1.2],[v.w*.3,0,1.65],[-v.w*.3,v.d*.2,2.1]]){
    const e={x:v.x+dx,y:v.y+dy,z:(sim.heightAt(v.x,v.y)||0)+z};
    for(const b of men){
     const t={x:b.x,y:b.y,z:(sim.heightAt(b.x,b.y)||0)+1.4};
     for(const ignore of [null,v]){
      const ref=slow.call(sim,e,t,ignore,b);
      assert.equal(sim.losBlocked(e,t,ignore,b),ref,'seed '+seed+' hull '+v.id+' man '+b.id);
      n++;if(ref)blocked++;else cleared++;
     }
    }
   }
  }
 }
 assert(cleared>100&&blocked>100,'the rays were all one way: '+cleared+' clear, '+blocked+' blocked');
 console.log('  '+n+' sight lines from inside hulls, '+cleared+' clear and '+blocked+' blocked, all as the original');
});

/* medical.js's own findCasualty, under the wrappers that later files put round it: captured by loading medical.js
   again into a scratch prototype would re-run its other wiring, so it is read off the chain at load time instead. */
let MEDICAL_BASE=null;
{
 const src=fs.readFileSync(base+'medical.js','utf8');
 const start=src.indexOf('P.findCasualty=function(u){');
 let depth=0,i=src.indexOf('{',start),end=-1;
 for(;i<src.length;i++){const c=src[i];if(c==='{')depth++;else if(c==='}'){depth--;if(!depth){end=i;break;}}}
 const body=src.slice(src.indexOf('{',start)+1,end);
 const EVAC=S.medicalModel?.evac||{search:26,reach:4};
 /* (Speed 7.3: the copy is given the minds' switch off, so it is the one-pass search as 5.1 proved it; the switch's own
    path, findFast, is proved by the battles, the same to the bit with it on and off.) */
 MEDICAL_BASE=new Function('dist','EVAC','SM','findFast','return function(u){'+body+'}')(dist,EVAC,{on:false},null);
}

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Tempo 5.1 checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
