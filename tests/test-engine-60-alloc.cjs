/* Engine 6.0 — repeated work taken out of the hot chains, and the same battle fought.

   Exactness, not golden numbers. Every change here is a speed-up that must leave the battle as it was, so each
   is checked against the work it replaced, call for call, in battles that use it:
   - a caller that reads one field of a man's weapon names it (weaponSpec's `need`): his pace and the pace of the
     people a section brings out of a village read .move (operations.js, outbreak.js), the fire decision and his
     choice of target .range (sim.js, marksmanship.js). The short call gives the field the full call gives, and
     the full call leaves nothing behind that the short one did not (his fields, his person, his crew, the combat
     dice); and a battle with every name taken away is the same battle to the last bit; and every link names every
     field it changes (S.specNeeds), each link's own state put on men and every field asked for alone;
   - weaponSpec's links write into the one spec weapons.js builds for the call: what a caller gets is a new
     object every time, never the gun's own table;
   - the weapon lists (arsenal.js, factions.js, seaborne.js) are kept rather than built on every ask: every list
     handed out is the one a man asking for the first time would be given, and the role list is the role's
     guns with the side's own moved to the front;
   - talentOf keeps the key it joined: it is always the key it would have joined, and a man renamed gets the
     talent of his new name;
   - a man's body boxes are raised onto the ground in place (battlefield.js): the same boxes as copying each;
   - the zone screens in movementFactor (operations.js, battlefield.js) only ever skip a zone the full test
     would have skipped. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const base=GAME+'/';
/* Loaded in index.html order, noting each link of the chains touched here as its file defines it. */
const TRACK=['weaponSpec','weaponOptions','bodyVolumes'];
const links={};for(const m of TRACK)links[m]=[];
let P=null;
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
 if(!P&&globalThis.CinderSim&&CinderSim.Simulation)P=CinderSim.Simulation.prototype;
 if(P)for(const m of TRACK){const fn=P[m],L=links[m];if(typeof fn==='function'&&(!L.length||L[L.length-1].fn!==fn))L.push({file:f,fn});}
}
const S=CinderSim.Simulation;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const tac={aiProfile:'tactical',weather:'CLEAR',lighting:'natural',fires:'off',drones:1};
function battle(settings,seed){S.settings=JSON.parse(JSON.stringify(settings));const s=new S(seed);s.setAutoplay(true);return s;}
function run(s,secs,each){const end=s.time+secs;while(s.time<end&&!s.result){s.step(1/30);if(each&&each(s)===true)break;}return s;}
const NIGHT={...tac,timeOfDay:'night',environment:'urban',mode:'skirmish',mapSize:240,squads:6,armour:'auto',transport:'seeded',fireSupport:'mortars',factions:['coalition','militia']};
const DAY={mode:'battle',mapSize:240,environment:'winter'};
const LANDING={...tac,timeOfDay:'day',environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',
 fireSupport:'mortars',factions:['coalition','federation'],squads:6,landingScale:'company',landingPrep:{recon:true},landingDoctrine:'neptune',landingDefence:'period',landingWeight:'followon'};
const SURVIVAL={mode:'survival',mapSize:180,environment:'winter'};
/* The people being brought out of a village (outbreak.js): their pace asks for the weapon's .move as well. In the
   week-old town this check was written for (Living 1b made the rescue's own story early, a different battle in which
   the people are not yet asked in this stretch; the stage is ignored with its switch off). */
const RESCUE=()=>{const M=S.outbreakModel.missions.rescue;return{mode:'skirmish',scenario:'outbreak',outbreak:{mission:'rescue',men:8,stage:'established'},squads:3,mapSize:M.map,timeOfDay:'day',weather:'CLEAR',
 armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,factions:['coalition','federation']};};
/* The whole battle, to the last bit of every float that moves (as the proof harness takes it). */
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
function digest(s){
 const h=crypto.createHash('sha1');const num=v=>{if(typeof v!=='number')return String(v);f64[0]=v;return u32[0]+'.'+u32[1];};
 h.update(num(s.time)+'|'+s.seed+'|'+JSON.stringify(s.stats));
 for(const u of s.units)h.update([u.id,num(u.x),num(u.y),num(u.hp),num(u.angle),num(u.fatigue),num(u.suppression),u.alive,u.posture,u.intent,(u.seen||[]).join(','),(u.path||[]).length,u.weaponId,num(u.rounds)].join(';'));
 for(const v of s.vehicles||[])h.update([v.id,num(v.x),num(v.y),num(v.angle),num(v.hp)].join(';'));
 for(const o of s.objects)h.update(num(o.hp));
 h.update(String((s.projectiles||[]).length));
 return h.digest('hex');
}
function digests(s,secs){const out=[];let next=s.time+5;run(s,secs,x=>{if(x.time>=next-1e-9){out.push(Math.round(x.time)+':'+digest(x).slice(0,12));next+=5;}});return out;}

/* What a call can leave behind: a man's own fields, his person's, his crew, his heart, his vehicle's systems, and the dice. */
function shallow(o,but){if(!o||typeof o!=='object')return o;const r=new Map();for(const k of Object.keys(o))if(!but||typeof but.has!=='function'||!but.has(k))r.set(k,o[k]);return r;}
function same(a,b){if(!(a instanceof Map)||!(b instanceof Map))return Object.is(a,b);if(a.size!==b.size)return false;for(const [k,v] of a)if(!b.has(k)||!Object.is(v,b.get(k)))return false;return true;}
/* (the light on a man is kept with the tick and where he stood when it was asked, flares.ts luxOn, and the room he is in likewise,
   strongpoints.ts roomAt: the same whoever asks first, so nothing a call can leave undone) */
const KEPT=new Set(['_lxT','_lxE','_lxF','_lxX','_lxY','_lxP','_rmT','_rmX','_rmY','_rm']);
function trace(s,u){return{seed:s.seed,dice:s._dice?s._dice.s:null,u:shallow(u,KEPT),person:shallow(u.person),crew:u.crew,crewP:Array.isArray(u.crew)?u.crew.map(shallow):null,heart:u._heart,systems:shallow(u.systems)};}
function differs(a,b){
 if(!Object.is(a.seed,b.seed)||!Object.is(a.dice,b.dice))return'the dice';
 if(!same(a.u,b.u)){for(const [k,v] of a.u)if(!b.u.has(k)||!Object.is(v,b.u.get(k)))return'u.'+k;for(const k of b.u.keys())if(!a.u.has(k))return'u.'+k+' (new)';}
 if(!same(a.person,b.person))return'his person';if(a.crew!==b.crew)return'his crew';
 if(a.crewP&&b.crewP&&(a.crewP.length!==b.crewP.length||a.crewP.some((x,i)=>!same(x,b.crewP[i]))))return'his crew\'s people';
 if(a.heart!==b.heart)return'his heart';if(!same(a.systems,b.systems))return'his vehicle';
 return null;
}

test('A caller naming the one field it reads gets the field the full spec has, and the short call leaves nothing undone',()=>{
 const top=P.weaponSpec;let ranges=0;
 try{
  for(const [name,settings,seed,secs] of [['night skirmish, Compact against Whistle',NIGHT,11,25],['survival, the infected',SURVIVAL,4,40],['the landing, 1944',LANDING,2,25],['a village, its people brought out',RESCUE(),5,150]]){
   const st={calls:0,value:0,left:{},people:0,by:{}};
   P.weaponSpec=function(u,need){
    if(need===undefined)return top.call(this,u);
    const fast=top.call(this,u,need);
    const a=trace(this,u);
    const full=top.call(this,u);
    const b=trace(this,u);
    st.calls++;st.by[need]=(st.by[need]||0)+1;if(u.civilian)st.people++;
    if(!Object.is(fast[need],full[need]))st.value++;
    const why=differs(a,b);if(why)st.left[why]=(st.left[why]||0)+1;
    return fast;
   };
   /* The people move once the section has found them, a minute and a half in: run until they have walked a while. */
   run(battle(settings,seed),secs,()=>settings.scenario==='outbreak'&&st.people>=600);
   assert(st.calls>2000,name+': only '+st.calls+' short calls');
   assert.equal(st.value,0,name+': '+st.value+' of '+st.calls+' gave another value for the field named');
   assert(st.by.move>1000,name+': '+JSON.stringify(st.by));ranges+=st.by.range||0;
   assert.deepEqual(st.left,{},name+': the full call left something behind the short one did not');
   if(settings.scenario==='outbreak')assert(st.people>100,name+': the people hardly asked ('+st.people+')');
   console.log('  '+name+': '+st.calls+' short calls '+JSON.stringify(st.by)+(st.people?' ('+st.people+' by the people)':'')+', every field the same, nothing left undone');
  }
  assert(ranges>500,'the reach was hardly asked for: '+ranges);
 }finally{P.weaponSpec=top;}
});

test('Every link names every field it changes: in each link\'s own state (darted, blinded, hurt, conserving, silenced, firing pairs or bursts, swinging his gun, in the dark), every field asked for alone is the field the full spec has',()=>{
 /* The battles above reach the move and the reach. A link that changed a field without naming it (S.specNeeds) would
    hand a caller asking for that field the unchanged number, and only a battle that happened to put a man in that
    link's state would show it. So each state is put on men here, and every field of the full spec asked for alone. */
 const top=P.weaponSpec;
 const STATES={
  darted:u=>({darted:{level:.6},sedated:false}),
  blinded:s=>({blind:{at:{x:0,y:0},until:s.time+60}}),
  hurt:()=>({injury:{limbs:{lArm:1,rArm:0,lLeg:0,rLeg:0},groggy:.5,pain:.9,confusedUntil:0}}),
  conserving:()=>({conserving:true}),
  silenced:()=>({suppressor:true}),
  pairs:()=>({fireMode:'pair'}),
  bursts:()=>({fireMode:'burst',fireBurst:4}),
  swinging:()=>({_swing:.8}),
  dark:()=>({nightSight:false})
 };
 const st={};let fields=0;
 for(const [settings,seed] of [[DAY,5],[NIGHT,3]]){
  const s=battle(settings,seed);run(s,12);
  const men=s.units.filter(u=>u.alive&&!u.vehicle&&!u.zombie);
  assert(men.length>20,'too few men');
  for(const [name,make] of Object.entries(STATES)){
   if(name==='dark'&&!(s.isDark&&s.isDark()))continue;
   const S0=st[name]||(st[name]={men:0,changed:0});
   for(const u of men.slice(0,40)){
    /* The dark is the battle's own state: what it changes is seen against the same man in daylight. */
    const before=name==='dark'?(()=>{s.isDark=()=>false;try{return top.call(s,u);}finally{delete s.isDark;}})():top.call(s,u),set=make(s),was={};
    for(const k in set){was[k]=Object.prototype.hasOwnProperty.call(u,k)?u[k]:undefined;u[k]=set[k];}
    try{
     const full=top.call(s,u);
     if(Object.keys(full).some(k=>!Object.is(full[k],before[k])))S0.changed++;
     for(const F of Object.keys(full)){
      const alone=top.call(s,u,F)[F],again=top.call(s,u)[F];
      assert(Object.is(alone,again),name+': '+F+' asked for alone is '+alone+', the full spec has '+again+' (a link changes '+F+' without naming it)');
      fields++;
     }
     S0.men++;
    }finally{for(const k in set){if(was[k]===undefined)delete u[k];else u[k]=was[k];}}
   }
  }
 }
 for(const [name,x] of Object.entries(st))assert(x.changed>0,'the state '+name+' changed nothing, so it tested no link: '+JSON.stringify(st));
 assert(st.dark,'no battle was dark');
 console.log('  '+fields+' fields asked for alone, in '+Object.keys(st).length+' states: every one the full spec\'s ('+Object.entries(st).map(([k,x])=>k+' '+x.changed+'/'+x.men).join(', ')+' men changed)');
});

test('A battle whose men ask for the full spec every time is the same battle, to the last bit',()=>{
 const top=P.weaponSpec;
 const a=digests(battle(DAY,7),30);
 let stripped=0;
 P.weaponSpec=function(u,need){if(need!==undefined)stripped++;return top.call(this,u);};
 let b;try{b=digests(battle(DAY,7),30);}finally{P.weaponSpec=top;}
 assert(stripped>1000,'the hint was hardly used: '+stripped);
 assert.equal(a.length,b.length);
 assert.deepEqual(b,a);
 console.log('  '+a.length+' checkpoints the same over 30 s ('+stripped+' calls made full)');
});

test('Every spec handed out is a new object, never the gun\'s own table, and the table is untouched',()=>{
 const s=battle(DAY,3);run(s,5);
 const W=S.weaponProfiles,before=JSON.stringify(W);
 const seen=new Set();let n=0;
 for(const u of s.units.concat(s.vehicles||[])){
  const a=s.weaponSpec(u),b=s.weaponSpec(u),c=s.weaponSpec(u,'move');
  for(const x of [a,b,c]){assert(!seen.has(x),'a spec was handed out twice');seen.add(x);for(const k in W)assert.notEqual(x,W[k],'a spec is the gun\'s own table');}
  a.spread=-1;a.move=-1;a.burst=-1;
  assert.notEqual(s.weaponSpec(u).spread,-1);n++;
 }
 assert.equal(JSON.stringify(W),before,'a weapon\'s table was changed');
 console.log('  '+n+' men and vehicles asked, '+seen.size+' specs, all their own');
});

test('Every weapon list is the one a man asking for the first time would be given, and nothing that asks changes it',()=>{
 const top=P.weaponOptions;
 const ars=links.weaponOptions.find(l=>l.file==='arsenal.js');
 assert(ars,'the arsenal link was not found');
 const roles=S.roleArsenal;
 try{
  for(const [name,settings,seed,secs,noOpSeed] of [['night skirmish, Compact against Whistle',NIGHT,11,20],['the landing, 1944',LANDING,2,20],['the Whistle again, its seed the moving dice',NIGHT,5,10,true]]){
   const st={calls:0,checked:0,mixed:0,era:0};
   P.weaponOptions=function(u){
    const out=top.call(this,u);st.calls++;
    if(u&&!u.vehicle&&!u.mountShooter&&st.calls%3===0){
     /* A copy of him is a man the kept lists have never seen. */
     const fresh=top.call(this,{...u});
     assert.equal(out.length,fresh.length,'the list for '+u.weapon);
     for(let i=0;i<out.length;i++)assert(Object.is(out[i],fresh[i]),'the list for '+u.weapon+' differs at '+i);
     const K=this.factionOf(u.team).kit;if(K.mix&&K.mix[u.weapon])st.mixed++;
     if(this.landingEra&&this.landingEra())st.era++;
     const role=roles[u.weapon];
     if(role){const list=ars.fn.call(this,u),g=role.guns;
      assert.equal(list.length,g.length);
      const rest=g.filter(x=>x!==list[0]);
      assert(g.includes(list[0])&&rest.every((x,i)=>list[i+1]===x),'the role list is not its guns with one moved to the front');}
     st.checked++;
    }
    return out;
   };
   const s=battle(settings,seed);
   if(noOpSeed)s.operationSeed=0;
   const W=JSON.stringify(Object.fromEntries(Object.entries(roles).map(([k,r])=>[k,r.guns])));
   run(s,secs);
   assert.equal(JSON.stringify(Object.fromEntries(Object.entries(roles).map(([k,r])=>[k,r.guns]))),W,'a role\'s guns were changed');
   assert(st.checked>200,name+': only '+st.checked+' checked');
   console.log('  '+name+': '+st.checked+' of '+st.calls+' lists checked against a man new to them ('+st.mixed+' from a mixture, '+st.era+' of the era)');
  }
 }finally{P.weaponOptions=top;}
});

test('His talent is always the one his name and number give, and a man renamed has his new name\'s',()=>{
 const top=P.talentOf;let calls=0,wrong=0;
 P.talentOf=function(u){const t=top.call(this,u);const p=u&&!u.vehicle&&this.ensurePerson(u);
  if(t&&p){calls++;const key=p.portraitKey||((p.name||'')+':'+p.id);if(t.key!==key)wrong++;}return t;};
 try{
  const s=battle(DAY,9);run(s,10);
  const u=s.units.find(v=>v.alive&&v.person&&!v.person.portraitKey),p=u.person;
  const was=s.talentOf(u);
  p.name=p.name+' Junior';
  const now=s.talentOf(u);
  assert.equal(now.key,p.name+':'+p.id);assert.notEqual(now,was);
  run(s,10);
 }finally{P.talentOf=top;}
 assert(calls>1000,'only '+calls+' calls');assert.equal(wrong,0,wrong+' calls gave another man\'s talent');
 console.log('  '+calls+' calls, every talent his own');
});

test('A man\'s body boxes, raised onto the ground in place, are the boxes a copy of each would have been',()=>{
 const L=links.bodyVolumes,i=L.findIndex(l=>l.file==='battlefield.js');
 assert(i>0,'the battlefield link was not found');
 const raised=L[i].fn,body=L[i-1].fn;
 let calls=0;
 for(const [settings,seed] of [[{mode:'battle',mapSize:360,environment:'winter'},3],[LANDING,2]]){
  const s=battle(settings,seed);
  const check=x=>{for(const u of x.units){if(u.dead)continue;
   /* (Living 1b F, S.lyingBodyModel: a man lying has each box on the ground under its own middle; the copy does the same.) */
   const lie=S.lyingBodyModel&&S.lyingBodyModel.on&&u.posture==='prone';
   const old=body.call(x,u).map(b=>({...b,z:b.z+(lie?x.heightAt(b.x,b.y):x.heightAt(u.x,u.y))})),now=raised.call(x,u);
   assert.equal(now.length,old.length);
   for(let j=0;j<old.length;j++){const a=old[j],b=now[j];assert.deepEqual(Object.keys(b),Object.keys(a));for(const k of Object.keys(a))assert(Object.is(a[k],b[k]),'box '+j+' '+k);}
   calls++;}};
  let t=0;run(s,20,x=>{if(++t%15===0)check(x);});
 }
 assert(calls>1000,'only '+calls+' men checked');
 console.log('  '+calls+' men\'s boxes checked, every one the same');
});

test('A zone the screen passes over is one the full distance test would have passed over too',()=>{
 /* Math.hypot is never less than the larger of its two legs; the screen relies on nothing else. */
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let r0=12345;const rnd=()=>(r0=(Math.imul(r0,1664525)+1013904223)>>>0)/4294967296;
 const scales=[1e-300,1e-12,1e-3,.5,1,7,30,360,1e6,1e150];let n=0;
 for(let i=0;i<200000;i++){
  const k=scales[i%scales.length],u={x:(rnd()-.5)*k*4,y:(rnd()-.5)*k*4},z={x:(rnd()-.5)*k*4,y:(rnd()-.5)*k*4,r:rnd()*k*2};
  if(i%7===0)z.x=u.x+z.r;if(i%11===0)z.y=u.y-z.r;
  const screened=Math.abs(u.x-z.x)<z.r&&Math.abs(u.y-z.y)<z.r;
  if(!screened){assert(!(dist(u,z)<z.r),'a zone screened out was within its radius: '+JSON.stringify([u,z]));n++;}
 }
 console.log('  '+n+' zones screened out, none of them within reach');
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Engine 6.0 alloc checks passed');
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
