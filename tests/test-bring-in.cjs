/* Bring him in (bring-in.js): shape and direction, never golden numbers.
   - the options for each kind of person: the kinds that fit offered, the rest greyed, each with its reason (one of the
     infected cannot be captured yet: the melee update's grappling);
   - a RECOVER by a section: men sent from the nearest section not in contact, a dressing, the carry, and he is back;
   - a CAPTURE of a broken enemy (alone, dry, frightened): fire on him, men round him, and prisoners.js's own decision
     makes him a prisoner;
   - an ARREST by the police ladder on FIRST NIGHT: commands, his own decision, the cuffs, the car;
   - no order, no change: a battle read for its options every few seconds is the same battle, to the bit, and no state
     is made — a woodland skirmish, and (6.3.4 fix) a rescue on the outbreak read at about the HUNT row's rate.
   About a minute and a half. node tests/test-bring-in.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,{dist}=CinderSim;
const tests=[];const report={};
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const run=(s,secs,until)=>{for(let i=0;i<secs*30&&!s.result;i++){s.step(1/30);if(until&&i%15===14&&until())return true;}return false;};
const opt=(s,u,o)=>Object.fromEntries(S.bringInOptions(s,u,o).map(x=>[x.kind,x]));

/* Open ground: our section of five on the left, whoever the test wants on the right, and one of theirs far off so the
   battle does not end. Nobody's planner decides the battle (as test-prisoners.cjs). */
function field(seed){
 S.settings={mode:'sandbox',environment:'barren',mapSize:160,squads:4,fires:'off'};
 const s=new S(seed||31);
 s.heightAt=()=>0;s.groundHit=()=>null;
 s.sandboxApply({kind:'RIFLE',x:150,y:12,team:1});
 s.sandboxApply({kind:'RIFLE',x:30,y:80,team:0,count:5,behavior:'hold'});
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 /* The far one has nothing to fire: he is there to keep the battle going, not to fight it. */
 for(const u of s.units)if(u.team===1){u.roe='hold';u.roeOrder='hold';u.rounds=0;u.reserveRounds=0;u.magazines=[];u.spareMagazines=[];}
 return s;
}
const ours=s=>s.units.filter(u=>u.team===0&&!u.civilian);
function casualty(s,at){
 s.sandboxApply({kind:'RIFLE',x:at.x,y:at.y,team:0});
 const u=s.units[s.units.length-1];
 s.addWound(u,'legs',1.5,'test');
 /* A venous wound he can live with for some minutes, as most are (medical.js's rates). */
 for(const w of u.wounds){w.vessel='venous';w.bleed=S.medicalModel.bleed.rate.venous*.5;w.control=0;}
 s.refreshBleeding(u);
 if(!u.incapacitated)s.incapacitate(u,false,'test');
 return u;
}

test('The options: what fits him offered, the rest greyed with the reason',()=>{
 const s=field(31);
 const down=casualty(s,{x:70,y:80});
 assert(down.incapacitated,'the casualty is down');
 let o=opt(s,down);
 assert.deepEqual(Object.keys(o),['RECOVER','SECURE','CAPTURE','RESCUE','ARREST','BODY'],'all six, in order');
 assert(o.RECOVER.ok,'RECOVER for our man down: '+o.RECOVER.why);
 assert(o.RECOVER.team&&o.RECOVER.teams.length>=2,'a default team and the alternatives');
 assert.equal(o.RECOVER.team.by,'detachment','the detachment is the existing logic, first');
 assert.equal(o.RECOVER.teams[1].by,'section','and a section can go instead');
 report.options={recover:o.RECOVER.team.name+' or '+o.RECOVER.teams[1].name,eta:o.RECOVER.eta,risk:o.RECOVER.risk.level};
 assert(o.RECOVER.distance>20&&o.RECOVER.eta>0&&o.RECOVER.risk&&o.RECOVER.risk.level,'distance, eta and risk');
 for(const k of ['SECURE','CAPTURE','RESCUE','ARREST','BODY'])assert(!o[k].ok&&o[k].why&&o[k].why.length>8,k+' greyed with a reason');
 assert(/RECOVER/.test(o.SECURE.why),'a man down is recovered, not secured');
 assert(/one of ours/i.test(o.CAPTURE.why),'ours are not captured');
 assert(/alive/.test(o.BODY.why),'a living man is not a body');
 /* Dead: the body only. */
 const dead=casualty(s,{x:60,y:70});s.incapacitate(dead,true,'test');
 o=opt(s,dead);
 assert(o.BODY.ok,'BODY for our dead: '+o.BODY.why);
 assert(!o.RECOVER.ok&&/body/.test(o.RECOVER.why),'RECOVER greyed: bring in the body');
 /* Broken: SECURE. */
 const man=ours(s).find(u=>u.alive&&!u.incapacitated&&u.squad===down.squad)||ours(s).find(u=>u.alive);
 const b=ours(s).find(u=>u.alive&&!u.incapacitated&&u!==man&&u.x<40);
 s.breakMan(b,'for the test');b.broken.kind='freeze';b.broken.to=null;
 o=opt(s,b);
 assert(o.SECURE.ok,'SECURE for a broken man: '+o.SECURE.why);
 assert(!o.RECOVER.ok&&/SECURE/.test(o.RECOVER.why),'a broken man is secured');
 /* A person of the town: rescue, not arrest (nothing done, no police). */
 s.sandboxApply({kind:'RIFLE',x:90,y:60,team:0});
 const c=s.units[s.units.length-1];c.civilian=true;c.vip=true;c.roe='hold';c.civ={fear:.3,nerve:.5,fit:.8};
 o=opt(s,c);
 assert(o.RESCUE.ok,'RESCUE for a townsperson: '+o.RESCUE.why);
 assert(!o.ARREST.ok&&/police|crime/.test(o.ARREST.why),'ARREST greyed: '+o.ARREST.why);
 assert(!o.CAPTURE.ok&&/police arrest/.test(o.CAPTURE.why));
 /* Already going: every kind greyed, and the task named. */
 const r=s.orderBringIn(down,'RECOVER','section');
 assert(r.ok,r.why);
 o=opt(s,down);
 assert(Object.values(o).every(x=>!x.ok&&/Already being brought in/.test(x.why)&&x.open),'already being brought in');
 assert.equal(s.orderBringIn(down,'RECOVER').ok,false,'a second order is refused');
 assert(s.cancelBringIn(down).ok,'called off');
 assert(opt(s,down).RECOVER.ok,'and offered again');
 /* One of theirs, seen: our section, seeing him, is in contact, so the default is the detachment. */
 s.sandboxApply({kind:'RIFLE',x:100,y:80,team:1});
 const foe=s.units[s.units.length-1];foe.roe='hold';
 run(s,2);
 o=opt(s,foe);
 assert(o.CAPTURE.ok,'CAPTURE for a man of theirs we can see: '+o.CAPTURE.why);
 assert(!o.RECOVER.ok&&/not one of ours/.test(o.RECOVER.why),'not recovered');
 assert(!o.ARREST.ok&&/captured, not arrested/.test(o.ARREST.why));
});

test('An infected cannot be captured yet; with every man under fire no section is free: greyed, with the reason',()=>{
 const s=field(32);
 /* What is asked of one of them is only what it is (a real one is asked on FIRST NIGHT, below). */
 const foe=s.units.find(u=>u.team===1),z=Object.assign(Object.create(Object.getPrototypeOf(foe)),foe,{zombie:'walker'});
 const why=s.bringInWhyNot('CAPTURE',z);
 assert(/melee update/.test(why),'the reason names the melee update: '+why);
 report.infected=why;
 const down=casualty(s,{x:70,y:80});
 for(const u of ours(s))if(u.alive)u.suppression=.8;
 const r=opt(s,down,{team:'section'}).RECOVER;
 assert(!r.ok&&/in contact|free/.test(r.why),'no section free: '+r.why);
 assert.equal(s.orderBringIn(down,'RECOVER','section').ok,false,'refused');
});

test('A section the player names goes even in contact: a rescue in a fight that has every man in it (6.3.4)',()=>{
 const s=field(35);
 s.sandboxApply({kind:'RIFLE',x:90,y:60,team:0});
 const c=s.units[s.units.length-1];c.civilian=true;c.vip=true;c.roe='hold';c.civ={fear:.3,nerve:.5,fit:.8};
 /* Every man of ours in contact, none pinned: the leaders' own judgement sends nobody; the player's call sends his. */
 for(const u of ours(s))if(u.alive&&u!==c)u.suppression=.45;
 const def=opt(s,c).RESCUE;
 assert(!def.ok&&/free|contact/.test(def.why),'by their judgement nobody goes: '+def.why);
 const key=ours(s).find(u=>u.alive&&u!==c&&u.squad).squad;
 const named=opt(s,c,{team:key}).RESCUE;
 assert(named.ok&&named.team.name===key,'the section named goes: '+(named.why||named.team.name));
 const r=s.orderBringIn(c,'RESCUE',key);
 assert(r.ok&&r.task&&r.task.teamName===key,'and the order is given to it: '+r.why);
});

test('RECOVER by a section: they go to him, a dressing, the carry, and he is back at the collection point',()=>{
 const s=field(33);
 const down=casualty(s,{x:75,y:84});
 const r=s.orderBringIn(down,'RECOVER','section');
 assert(r.ok,r.why);
 const task=r.task;
 assert(task.team.length>=2&&task.team.length<=3,'two or three men: '+task.team.length);
 const men=task.team.map(id=>s.unitById(id));
 assert(men.every(u=>u.squad===men[0].squad),'from one section');
 const logs=()=>s.logs?s.logs.map(l=>l.text||l[1]||String(l)).join('\n'):'';
 let dressed=false,carried=false;
 const done=run(s,420,()=>{if(task.dressedAt)dressed=true;if(down.draggedBy!=null)carried=true;return!task.open;});
 assert(done,'finished in seven minutes (state '+task.state+')');
 assert.equal(task.result,'RECOVERED',task.result+': '+(task.narrative[0]&&task.narrative[0].line));
 assert(carried,'he was carried');
 assert(dist(down,task.home)<8,'he is at the collection point');
 assert(men.every(u=>u.biTask==null),'the men are back with their section');
 report.recover={secs:Math.round(task.closedAt-task.raisedAt),dressed,men:task.team.length,line:task.narrative.slice(-1)[0].line};
 void logs;
});

test('CAPTURE of a broken enemy: fire on him, men round him, and he gives himself up by prisoners.js\'s own decision',()=>{
 const s=field(34);
 s.sandboxApply({kind:'RIFLE',x:85,y:80,team:1});
 const foe=s.units[s.units.length-1];
 /* Alone, out of ammunition and at the end of his nerve. */
 foe.magazines=[];foe.spareMagazines=[];foe.rounds=0;foe.reserveRounds=0;foe.ammoState='BLACK';foe.morale=.2;
 run(s,2);
 const r=s.orderBringIn(foe,'CAPTURE','section');
 assert(r.ok,r.why);
 const task=r.task;
 assert(task.team.length>=3,'a fire team: '+task.team.length);
 const done=run(s,300,()=>!task.open);
 assert(done,'finished in five minutes (state '+task.state+')');
 assert.equal(task.result,'CAPTURED',task.result+': '+(task.narrative[0]&&task.narrative[0].line));
 assert(foe.pw&&foe.custody===0,'he is a prisoner of ours');
 report.capture={secs:Math.round(task.closedAt-task.raisedAt),how:foe.pw.how,state:foe.pw.state};
});

test('ARREST by the ladder (FIRST NIGHT): commands, his decision, the cuffs, the car',()=>{
 const rows=[];
 for(const [seed,k] of [[1,0],[2,1],[3,2]]){
  S.settings=S.firstNightSettings('small');
  const s=new S(seed);s.setAutoplay(true);
  const T=s.town,PP=T.reg.persons;
  const outs=s.outbreak.civilians.map(id=>s.unitById(id)).filter(u=>u&&u.alive&&!u.editorRemoved&&u.pid!=null&&PP.age[u.pid]>=21&&!s.indoors(u));
  const u=outs[k%Math.max(1,outs.length)];if(!u)continue;
  let o=null;
  for(let a=0;a<12&&!o;a++){
   const ang=a*Math.PI/6,q={x:u.x+Math.cos(ang)*14,y:u.y+Math.sin(ang)*14},p=s.standable?s.standable(q,.3):q;
   if(!p||s.indoors(p)||Math.hypot(p.x-u.x,p.y-u.y)<9)continue;
   o=s.makeOfficer({role:'PATROL',squad:'9-BRING-'+k,callsign:'9-BRING-'+k},p);
  }
  if(!o)continue;
  /* His car, a few metres behind him. */
  {const q=s.standable?s.standable({x:o.x+(o.x-u.x)*.4,y:o.y+(o.y-u.y)*.4},1.5):o;const v=s.makePatrolCar({id:900+k,callsign:'9-BRING-'+k},q,0);if(v)o.police.car=v.id;}
  if(u.civ.life)u.civ.life=null;u.civ.goalKey=null;u.path=[];
  let before=opt(s,u).ARREST;
  /* Nothing done: greyed. A gun in his hand: arrestable. */
  s.civArmsArm(u,{kind:'handgun',src:'home',visible:true});
  const now=opt(s,u).ARREST;
  /* One of the infected, on the same night: not to be captured yet. */
  let zWhy=null;if(s.forInfected)s.forInfected(z=>{if(!zWhy&&z.alive)zWhy=s.bringInWhyNot('CAPTURE',z);});
  const r=s.orderBringIn(u,'ARREST');
  if(!r.ok){rows.push({seed,refused:r.why,before:before.why});continue;}
  const task=r.task;
  run(s,240,()=>!task.open);
  rows.push({seed,before:before.ok?'ok':before.why,now:now.ok,result:task.result,secs:Math.round((task.closedAt||s.time)-task.raisedAt),cuffed:!!u.biCuffed,line:task.narrative[0]&&task.narrative[0].line,zWhy});
 }
 report.arrest=rows;
 assert(rows.length>=2,'scenes found ('+rows.length+')');
 for(const r of rows){assert(!r.refused,'ordered: '+r.refused);assert(r.before!=='ok','unarmed and nothing done: greyed');assert(r.now,'with a gun in his hand: offered');}
 const arrested=rows.filter(r=>r.result==='ARRESTED'&&r.cuffed).length;
 assert(arrested>=Math.ceil(rows.length/2),'most are arrested, cuffed and at the car ('+arrested+' of '+rows.length+'): '+JSON.stringify(rows));
 const z=rows.find(r=>r.zWhy);if(z)assert(/melee update/.test(z.zWhy),'one of them cannot be captured yet');
});

test('No order, no change: a battle read for its options is the same battle, to the bit, and nothing is made',()=>{
 /* `read(s)` is asked every `every` steps of `secs` seconds. The battle's digest, and whether bring-in made state. */
 const dig=(make,secs,every,read)=>{
  const s=make();
  let h=0x811c9dc5;const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
  const U=v=>{h^=v;h=Math.imul(h,16777619)>>>0;},N=v=>{f64[0]=+v||0;U(u32[0]);U(u32[1]);},T=v=>{const t=String(v);for(let i=0;i<t.length;i++)U(t.charCodeAt(i));};
  let asked=0;
  for(let i=0;i<secs*30&&!s.result;i++){
   s.step(1/30);
   if(read&&i%every===every-1&&read(s))asked++;
   if(i%150===149){
    for(const u of s.units){N(u.x);N(u.y);N(u.hp);N(u.facing);N(u.fatigue);N(u.suppression);T(u.alive);T(u.posture);T(u.intent);T(u.aimTarget);}
    if(s.Z&&s.Z.c){const c=s.Z.c,n=s.Z.n|0;for(let k=0;k<n;k++){N(c.x[k]);N(c.y[k]);N(c.flag[k]);}}
   }
  }
  return{h:h.toString(16),asked,made:s.bringIn!==undefined||s._biOut!==undefined};
 };
 /* A woodland skirmish, forty men read every three seconds. */
 const wood=()=>{
  S.settings={mode:'skirmish',environment:'woodland',mapSize:240,squads:6,aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',armour:'none',transport:'none',fireSupport:'none'};
  const s=new S(7);s.setAutoplay(true);return s;
 };
 const a=dig(wood,40,90,null),b=dig(wood,40,90,s=>{for(const u of s.units.slice(0,40))S.bringInOptions(s,u);return true;});
 assert.equal(b.h,a.h,'reading the options changed the battle');
 assert(!a.made&&!b.made,'state made without an order');
 /* (6.3.4 fix) Bring them out, twelve men, seed 4, five minutes: the first townsperson not yet safe read every 37 steps,
    about the HUNT row's rate. The options route from his nearest rescuer through the live route-finder (bringInSized);
    before the fix that route kept the rescuer's figures (traverse.js capsOf) from the reader's moment, and the battle
    parted from the unread one at 190 s. */
 const rescue=()=>{
  const M=S.outbreakModel.missions.rescue;
  S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'rescue',men:12},squads:3,mapSize:M.map,timeOfDay:M.tod,
   weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,
   compactLayout:'',landingPrep:{},factions:['coalition','federation']};
  const s=new S(4);s.setAutoplay(true);return s;
 };
 const c=dig(rescue,300,null,null);
 const d=dig(rescue,300,37,s=>{const t=s.units.find(u=>u.civilian&&u.alive&&!u.biSafe&&!u.editorRemoved);if(!t)return false;S.bringInOptions(s,t);return true;});
 assert(d.asked>100,'the townspeople were read ('+d.asked+' times)');
 assert.equal(d.h,c.h,'reading a rescue\'s options changed the battle');
 assert(!c.made&&!d.made,'state made without an order');
 report.unchanged=a.h;report.unchangedRescue=c.h;report.rescueReads=d.asked;
});

(async()=>{
 let n=0;
 for(const [name,f] of tests){const t0=Date.now();try{await f();n++;console.log('ok   '+name+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}
  catch(e){console.log('FAIL '+name+'\n     '+(e&&e.stack||e));process.exitCode=1;}}
 console.log(JSON.stringify(report));
 console.log(n+'/'+tests.length+' passed');
})();
