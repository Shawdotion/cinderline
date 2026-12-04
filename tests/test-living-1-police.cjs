/* Living 1 (First Night), area C — police and calls (LIVING-PLAN §8.6, test-living-1-police).

   Shape and direction, several seeds, majorities; never golden numbers:
   - kit: a patrol officer carries the department's duty pistol (pistols.js; a Glock 17: 52 rounds), a soft vest and no helmet, a radio and a TASER; the long gun
     is in his car's trunk until he fetches it, and then his pistol is his sidearm with its own magazines;
   - lessons: one engine; seeing teaches more than being told; one message adds at most 3; the dispatcher says it to all
     units after two independent reports, and the crews still driving in hear it;
   - the use of force: commands before the gun; no deadly force at a figure that is only standing there; deadly force
     when it attacks somebody;
   - where they aim: the body first, the head after two body hits that did not stop it, or once he believes it;
   - the TASER: both probes in, it goes down for a cycle and gets up, and those who watch it learn from it;
   - a short FIRST NIGHT (four small towns): mean belief in the head rises through the battle; the share of head aims
     rises with it; the TASER is used more while they believe little than once they believe; the median range of first
     shots is under 7 m; officers arriving after the first radio report start higher than the first two;
   - shooting held: hit rates are lower when the officer is being held than against a lone figure;
   - phones: a sector's blocking rises with attempts; the board holds only answered calls; every call on it has a caller
     who is a person of the town; unique callers and attempts are both counted.
   About a minute and a half on one core. node tests/test-living-1-police.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
function night(size,seed,shift){S.settings=S.firstNightSettings(size,shift);const s=new S(seed);s.setAutoplay(true);return s;}
function run(s,secs,each){const end=s.time+secs;while(s.time<end&&!s.result){s.step(1/30);if(each)each(s);}}
/* An officer and an infected for the constructed tests, on open road. */
function officerAt(s,p,role){return s.makeOfficer({role:role||'PATROL',squad:'TEST '+(s._t=(s._t||0)+1),callsign:'TEST'},p);}
function walker(s,p,mode){const z=s.spawnInfected(p,'walker',mode||'IDLE');z.posture='stand';return z;}
function clearField(s){s.forInfected(u=>{u.alive=false;u.editorRemoved=true;});for(const u of s.units)if(u.civilian){u.alive=false;u.editorRemoved=true;}}

test('Kit: the duty pistol of the department, one chambered and two spare magazines (a Glock 17: 52 rounds), a soft vest and no helmet, a radio and a TASER; the long gun is in the car',()=>{
 const s=night('small',11);
 const at=s.roadPointNear({x:s.map.w/2,y:s.map.h/2});
 const u=officerAt(s,at);
 /* The department's duty pistol (pistols.js: a Glock 17, a Glock 22 or a SIG P320 for the town; the Glock 17 duty
    pistol with that switch off): a magazine, one chambered and two spares. */
 const duty=s.policeDutyPistol(),dw=S.weaponProfiles[duty];
 assert.equal(u.weaponId,duty,'the duty pistol in his hand');
 const rounds=u.rounds+(u.magazines||[]).reduce((a,m)=>a+m.rounds,0);
 assert.equal(rounds,dw.magazine*3+1,dw.magazine+' + 1 chambered and two spare magazines, not '+rounds);
 assert.equal(dw.report,'pistol');
 assert(u.armour&&u.armour.soft,'a soft vest');
 assert(u.armour.soft.limit>=1300&&u.armour.soft.limit<=1600,'rated about NIJ IIIA (about 1,416 J), not '+u.armour.soft.limit);
 assert(!u.armour.helmet&&!u.armour.plate,'no helmet and no plates on patrol');
 assert(u.radio===true,'a radio');
 assert(u.police.taser&&u.police.taser.cartridges>0,'a TASER');
 assert(!u.police.longGun&&u.sidearm===false,'no long gun until he fetches it, and no second pistol');
 assert.equal(S.weaponProfiles.glock17.report,'pistol');
 /* His car's trunk. */
 const v=s.makePatrolCar({id:900,callsign:'TEST'},{x:at.x+14,y:at.y},0);
 u.police.car=v.id;
 const gun=v.police.trunk.gun;
 assert(gun==='ar15p'||gun==='r870','the car carries the patrol rifle or the pump gun');
 assert.equal(s.takeLongGun(u,v),null,'not from across the road: he has to be at the trunk');
 const tp=s.trunkPoint(v);u.x=tp.x;u.y=tp.y;
 assert.equal(s.takeLongGun(u,v),gun,'at the trunk he takes it');
 assert.equal(u.weaponId,gun,'and has it in his hands');
 assert(u.sidearm&&u.sidearm.weaponId===duty,'his pistol is his sidearm');
 assert.equal(v.police.trunk.gun,null,'and the trunk is empty');
 /* Each gun keeps its own magazines. */
 const longRounds=u.rounds+u.magazines.reduce((a,m)=>a+m.rounds,0);
 assert(s.switchWeapon(u,'secondary'),'he can go to the pistol');
 assert.equal(u.weaponId,duty);
 assert.equal(u.rounds+u.magazines.reduce((a,m)=>a+m.rounds,0),dw.magazine*3+1,'the pistol with its own rounds');
 u.switchUntil=0;
 assert(s.switchWeapon(u,'primary'));
 assert.equal(u.rounds+u.magazines.reduce((a,m)=>a+m.rounds,0),longRounds,'and the long gun with its own');
 /* The department's training moves each skill on its own. */
 const P=S.factions.police.people.skillShift;
 assert(P.marksmanship<0&&P.observation>0&&P.discipline>0&&P.fieldcraft<0,'skills shifted each on its own');
});

test('Lessons: one engine; seeing teaches more than being told; a message adds at most 3; the dispatcher says it after two reports',()=>{
 const s=night('small',12);
 const A={id:'a',lessonKind:'police'},B={id:'b',lessonKind:'police'},C={id:'c',lessonKind:'civilian'};
 assert(Math.abs(s.lesson(A,'head')-.2)<1e-9,'an officer starts at Beta(1,4): people stop when they are shot');
 assert(s.lesson(C,'head')<s.lesson(A,'head'),'a civilian believes it less still');
 for(let i=0;i<10;i++)s.evidence(A,'head',.5,{why:'test'});
 const add=s.tellLesson(A,B,'head','officer');
 assert(add>0&&add<=3,'one message adds at most 3 ('+add+')');
 assert(s.lesson(B,'head')<s.lesson(A,'head'),'told is weaker than seen');
 assert(s.lessonWorthTelling(A,'head')&&!s.lessonWorthTelling(B,'head'),'only the one with his own evidence says it');
 /* Two officers on the map with their own evidence report it on the net; the dispatcher then says it to all units,
    and the crews still in their cars hear it. */
 run(s,1);
 /* (By hand 7.37.15) a call that cannot start within the net's patience is dropped, as the net drops it: the reports
    are made once the dispatcher's opening call has left the net free */
 for(let k=0;k<60&&s.netBusy&&s.netBusy.POLICE&&s.netBusy.POLICE.until>s.time;k++)run(s,.25);
 const at=s.roadPointNear({x:s.map.w/2,y:s.map.h/2});
 const o1=officerAt(s,at),o2=officerAt(s,{x:at.x+3,y:at.y});
 for(const o of [o1,o2])for(let i=0;i<10;i++)s.evidence(o,'head',.5,{why:'test'});
 const crew=s.town.police.units.find(u=>!u.onMap).crew[0];
 const before=s.lessonPeek(crew,'head');
 s.policeRadio(o1,{type:'LESSON',lesson:'head',priority:'priority',text:'Body shots are not stopping them.'});
 run(s,12);
 s.policeRadio(o2,{type:'LESSON',lesson:'head',priority:'priority',text:'Aim for the head.'});
 run(s,20);
 assert(s.dispatch.log.some(l=>l.type==='BROADCAST')||s.radioLog.some(r=>r.type==='BROADCAST'),'the dispatcher rebroadcast after two reports');
 assert(s.lessonPeek(crew,'head')>before+.15,'a crew still driving in heard it: '+before.toFixed(2)+' to '+s.lessonPeek(crew,'head').toFixed(2));
});

test('The use of force: commands first; no deadly force at a figure standing there; deadly force when it attacks somebody',()=>{
 /* The field is cleared, so FIRST NIGHT's opening (town-lod.js S.fnStartModel) would change nothing here but the units'
    numbering, which makes the officer another man: on this seed one slow to see a figure (his quirks), who has not read
    it within the six seconds. The officer this check was written with is the one of the night without it. */
 const FNS=S.fnStartModel,was=FNS&&FNS.on;if(FNS)FNS.on=false;
 let s;try{s=night('small',13);}finally{if(FNS)FNS.on=was;}
 clearField(s);
 const at=s.roadPointNear({x:s.map.w/2,y:s.map.h/2});
 /* He holds where he is (a perimeter point); it stands nine metres off, doing nothing. */
 const u=officerAt(s,at);u.police.task={kind:'CONTAIN',at:{x:u.x,y:u.y}};
 const z=walker(s,{x:at.x+9,y:at.y},'IDLE');
 let shots=0;const base=s.stats.shots;
 run(s,6,()=>{z.path=[];z.x=at.x+9;z.y=at.y;z.zs.mode='IDLE';z.zs.target=null;});
 shots=s.stats.shots-base;
 const r=u.police.read[z.id];
 assert(r&&r.cmds>0,'he gave commands');
 assert.equal(shots,0,'no deadly force at one standing nine metres off, doing nothing');
 assert.equal(s.policeDeadly(u,z),null);
 /* It attacks a man. */
 const c=s.addCivilian({x:z.x+.8,y:z.y},null);c.civ.state='OUT';
 z.zs.mode='HUNT';z.zs.target={x:c.x,y:c.y};
 assert(s.policeDeadly(u,z)==='defence of another','an attack on somebody is the line ('+s.policeDeadly(u,z)+')');
});

test('Where he aims: the body first; the head after two body hits that did not stop it, or once he believes it',()=>{
 const s=night('small',14);clearField(s);
 const at=s.roadPointNear({x:s.map.w/2,y:s.map.h/2});
 const u=officerAt(s,at);u.suppression=0;u.fatigue=0;u.path=[];u.posture='stand';
 const z=walker(s,{x:at.x+5,y:at.y});
 assert(!s.headShotBetter(u,z),'with little belief in it he aims for the body (the doctrine), five metres or not');
 z._pev={[u.id]:{own:2,watched:0,paidOwn:0,paidW:0}};
 const th0=s.lesson(u,'head');
 assert(s.headShotBetter(u,z),'two body hits and it still comes: the failure drill');
 assert(s.lesson(u,'head')>th0,'and that taught him something');
 const z2=walker(s,{x:at.x,y:at.y+5});
 const v=officerAt(s,{x:at.x-2,y:at.y});v.suppression=0;v.fatigue=0;v.path=[];v.posture='stand';
 for(let i=0;i<20;i++)s.evidence(v,'head',.5,{why:'test'});
 assert(s.lesson(v,'head')>=.7);
 assert(s.headShotBetter(v,z2),'believing it, he goes for the head close in');
});

test('The TASER: both probes in, it goes down for a cycle and gets up; those who watch it learn',()=>{
 const s=night('small',15);clearField(s);
 const at=s.roadPointNear({x:s.map.w/2,y:s.map.h/2});
 const u=officerAt(s,at),w=officerAt(s,{x:at.x-3,y:at.y+2});
 for(const o of [u,w]){o.suppression=0;o.path=[];o.posture='stand';o.police.taser.cartridges=6;}
 let z=null,res=null;
 for(let i=0;i<6&&!(res&&res.lockout);i++){z=walker(s,{x:at.x+4,y:at.y});s.perceive(w);res=s.taserFire(u,z);if(!res.lockout){z.alive=false;z.editorRemoved=true;}}
 assert(res&&res.lockout,'both probes in at four metres, at least once in six');
 assert.equal(z.posture,'prone','it goes down');
 const th=s.lesson(w,'head');
 run(s,4.5,()=>{z.path=z.path||[];});
 assert(z.posture==='prone','still down while the cycle runs');
 /* Up again once the cycle is over: getting up takes it a few seconds of its own (zbody.js's balance, area A's). */
 run(s,5.5,()=>{z.path=z.path||[];});
 assert(z.alive&&z.posture!=='prone','ten seconds on, it is up again');
 assert(s.stats.taser.rose>=1);
 assert(s.lesson(w,'head')>th,'the officer who watched it get up learnt from it');
});

/* ---- a short FIRST NIGHT, four small towns (the runs are shared by the checks below) -------------------------------- */
/* Living 1b: four, not three. The infected's eyes face forward now (withdraw.js S.quietModel), so an officer coming up
   beside or behind one is not seen as soon, and in the first three towns two officers came to fire instead of six: too
   few for "most of those who fought" to mean anything. The fourth town gives the checks their officers again. */
const RUNS=[];
function nights(){
 if(RUNS.length)return RUNS;
 const was=S.firstNightModel.others,wasPre=S.firstNightModel.preroll;
 S.firstNightModel.others=[4,6];          // the starting condition's index cases: enough to meet in ten minutes
 S.firstNightModel.preroll=false;         // ...which is the stand-in's (the register's night is measured, not tested here)
 try{
  for(const seed of [1,3,5,7]){
   const s=night('small',seed,4);
   let lessonAt=null,late=null,primed=false;
   run(s,440,x=>{
    /* If nobody has had the evidence by four minutes in, the first officer on the map has it now (as if he had watched
       it happen): what follows from his saying it on the air is what is being measured. */
    if(!primed&&lessonAt==null&&x.time>=240){
     const first=x.units.filter(u=>u.police&&u.alive).sort((a,b)=>a.police.arrivedAt-b.police.arrivedAt)[0];
     if(first){primed=true;first.police.primed=true;for(let i=0;i<10;i++)x.evidence(first,'head',.5,{why:'test: he watched it happen'});}
    }
    if(lessonAt==null&&x.dispatch&&x.dispatch.log.some(l=>l.type==='LESSON')){
     lessonAt=x.time;
     /* Another violent call in the district once it has been said on the air: the next unit sent comes in on it. */
     /* A unit still free, or failing that one still on its way in. */
     const free=x.town.police.units.find(r=>!r.onMap&&r.state==='PATROL')||x.town.police.units.find(r=>!r.onMap&&r.state==='ASSIGNED');
     if(free){const place=x.mapToTown({x:x.map.w*.3,y:x.map.h*.6});
      if(free.state==='PATROL')x.boardCall({id:'late-'+seed,pid:1,answeredAt:x.town.clock.t,content:{words:'A man is attacking people in the street.',violent:true,priority:1,place}});
      late=free.id;}
    }
   });
   RUNS.push({seed,s,lessonAt,late});
  }
 }finally{S.firstNightModel.others=was;S.firstNightModel.preroll=wasPre;}
 return RUNS;
}
test('A short FIRST NIGHT: belief in the head rises through the battle, and the share of opening shots at the head follows it',()=>{
 let rose=0,fought=0;const low=[0,0],high=[0,0];
 for(const R of nights()){
  const offs=R.s.units.filter(u=>u.police&&u.police.firstShotAt!=null&&!u.police.primed);
  for(const u of offs){fought++;if(R.s.lesson(u,'head')>u.police.headAtArrival+.05)rose++;}
  const k=R.s._policeKnow;if(!k||!k.aimsByBelief)continue;
  low[0]+=k.aimsByBelief.low.head;low[1]+=k.aimsByBelief.low.head+k.aimsByBelief.low.body;
  high[0]+=k.aimsByBelief.high.head;high[1]+=k.aimsByBelief.high.head+k.aimsByBelief.high.body;
 }
 console.log('  officers who fought '+fought+', believing more than when they came '+rose+'; opening shots at the head '+low[0]+'/'+low[1]+' below 0.5, '+high[0]+'/'+high[1]+' above');
 assert(fought>=2,'officers fought in these nights ('+fought+')');
 assert(rose>fought/2,'most officers who fought believe it more than when they came ('+rose+' of '+fought+')');
 assert(low[1]>0&&high[1]>0,'opening shots while believing little and while believing ('+low[1]+', '+high[1]+')');
 assert(high[0]/high[1]>low[0]/low[1],'opening shots at the head follow the belief: '+(low[0]/low[1]).toFixed(2)+' below 0.5, '+(high[0]/high[1]).toFixed(2)+' above');
});
test('A short FIRST NIGHT: first shots at contact range; the TASER while they believe little',()=>{
 const first=[],uses=[];
 for(const R of nights()){
  for(const u of R.s.units)if(u.police&&u.police.firstDeadly)first.push(u.police.firstDeadly);
  if(R.s.stats.taser)uses.push(...R.s.stats.taser.uses);
 }
 assert(first.length>=2,'first shots fired ('+first.length+')');
 const d=first.map(f=>f.d).sort((a,b)=>a-b),med=d[d.length>>1];
 console.log('  first shots at '+d.join(', ')+' m; the TASER at belief '+uses.map(x=>x.th).join(', '));
 assert(med<7,'the median range of first shots is under 7 m ('+med+')');
 for(const f of first)assert(f.why!=='closing after commands'||f.commanded,'deadly force for closing came after commands');
 const low=uses.filter(x=>x.th<.5).length,high=uses.filter(x=>x.th>=.7).length;
 assert(low>=high,'the TASER more while they believe little ('+low+') than once they believe ('+high+')');
});
test('A short FIRST NIGHT: officers arriving after the first radio report start higher than the first two',()=>{
 let n=0,higher=0;
 for(const R of nights()){
  if(R.lessonAt==null)continue;
  /* Everybody who got out of his car after it was first said on the air (the unit sent on it included). */
  const late=R.s.units.filter(u=>u.police&&u.police.arrivedAt>R.lessonAt+10);
  const first=R.s.units.filter(u=>u.police&&u.police.arrivedAt<R.lessonAt).sort((a,b)=>a.police.arrivedAt-b.police.arrivedAt).slice(0,2);
  if(!late.length||!first.length)continue;
  const f=Math.max(...first.map(u=>u.police.headAtArrival));
  for(const u of late){n++;if(u.police.headAtArrival>f)higher++;}
 }
 console.log('  officers in after the radio report '+n+', believing more than the first two did '+higher);
 assert(n>=1,'a unit came in after the radio report ('+n+')');
 assert(higher>n/2,'and came in believing more than the first two did when they came ('+higher+' of '+n+')');
});

test('Shooting held: hit rates are lower when the officer is being held than against a lone figure',()=>{
 const rate={lone:[0,0],held:[0,0]};
 for(const seed of [21,22,23]){
  const s=night('small',seed);clearField(s);
  const at=s.roadPointNear({x:s.map.w/2,y:s.map.h/2});
  for(const kind of ['lone','held']){
   const u=officerAt(s,{x:at.x,y:at.y+(kind==='held'?6:0)});u.police.task={kind:'RESPOND'};
   for(let i=0;i<12;i++){
    const z=walker(s,{x:u.x+(kind==='held'?.7:4),y:u.y},'HUNT');z.zs.target={x:u.x,y:u.y};
    if(kind==='held'){s.initMelee(u);s.initMelee(z);u.melee.grappledBy=z.id;z.melee.grappling=u.id;}
    s.perceive(u);u.rounds=17;u.reloadUntil=0;u.cooldown=0;u.aimReady=0;u.switchUntil=0;
    const sh=s.policeShots(),n0=sh.lone.n+sh.attacked.n,h0=sh.lone.hit+sh.attacked.hit;
    s.shoot(u,z);
    run(s,.3);
    const n1=sh.lone.n+sh.attacked.n,h1=sh.lone.hit+sh.attacked.hit;
    rate[kind][0]+=h1-h0;rate[kind][1]+=n1-n0;
    z.alive=false;z.editorRemoved=true;if(u.melee){u.melee.grappledBy=null;}
   }
   u.alive=false;u.editorRemoved=true;
  }
 }
 assert(rate.lone[1]>=10&&rate.held[1]>=10,'shots both ways ('+rate.lone[1]+', '+rate.held[1]+')');
 const L=rate.lone[0]/rate.lone[1],H=rate.held[0]/rate.held[1];
 console.log('  hits: lone '+rate.lone[0]+'/'+rate.lone[1]+', held '+rate.held[0]+'/'+rate.held[1]);
 assert(H<L,'held, he hits less ('+H.toFixed(2)+') than against a lone figure ('+L.toFixed(2)+')');
});

test('Phones: a sector blocks more as attempts rise; the board holds only answered calls, each from a person of the town',()=>{
 /* The network on its own: one sector, a burst of attempts. */
 const share=k=>{
  const town=S.newTown({seed:7,size:'small'});S.phonesBuild(town);
  const N=town.works.phones,sec=N.sectors[0],t=town.clock.t+1;
  for(let i=0;i<k;i++)S.phonesPlace(town,t+i/k*5,1000+i,'911',{words:'test',violent:true,from:{x:sec.x+50*Math.cos(.3),y:sec.y+50*Math.sin(.3)}});
  S.townStep(town,t+6,[],[]);
  return sec.blocked/Math.max(1,sec.offered);
 };
 const lo=share(20),hi=share(400);
 console.log('  one sector: blocked '+(lo*100).toFixed(0)+'% at 4 attempts a second, '+(hi*100).toFixed(0)+'% at 80');
 assert(hi>lo,'more attempts, more blocked ('+lo.toFixed(2)+' at 4 a second, '+hi.toFixed(2)+' at 80)');
 /* The board, in the nights above. */
 let calls=0;
 for(const R of nights()){
  const s=R.s,N=s.town.works.phones,pop=s.town.population;
  for(const b of s.dispatch.board){
   for(const id of b.calls){
    const c=N.calls[id];
    if(c){assert(c.answeredAt!=null,'a call on the board was answered ('+id+')');calls++;}
    else assert(id==='first'||String(id).startsWith('p0-')||String(id).startsWith('late-'),'a board entry that was not a call is the starting condition or an officer\'s ('+id+')');
   }
   if(b.pid!=null)assert(Number.isInteger(b.pid)&&b.pid>=0&&b.pid<pop,'its caller is a person of the town ('+b.pid+')');
  }
  const rep=S.phonesReport(s.town);
  assert(rep.unique<=rep.attempts,'unique callers and attempts both counted');
  if(rep.unique)assert(rep.attempts/rep.unique>=1&&rep.attempts/rep.unique<=15,'attempts per caller within 1-15');
 }
 assert(calls>=1,'calls reached the board through the network ('+calls+')');
});

(async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){
  try{await f();n++;console.log('PASS '+name);}
  catch(e){console.log('FAIL '+name+'\n  '+(e&&e.stack||e));process.exitCode=1;}
 }
 console.log(n+'/'+tests.length+' passed in '+Math.round((Date.now()-t0)/1000)+'s');
})();
