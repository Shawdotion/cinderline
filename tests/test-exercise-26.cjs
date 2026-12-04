/* Depth 2.6 — the depot fights.

   Force-on-force exercises on the depot's own ground, fought as ordinary battles with marking rounds;
   the course table and standouts that come out of them; the accidents training really has; the staff
   notebook; and a kept bout that fights out the same way when it is watched. Shape and direction, not
   golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,C=CinderCampaign,A=CinderAcademy,{dist}=CinderSim,XS=C.exerciseModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const KEYS=A.SKILL_KEYS;
function man(t,i,extra){
 return{id:'t'+t+'m'+i,name:(t?'Red':'Blue')+' '+i,role:'RIFLE',serviceMonths:1,lead:i===0,
  skills:Object.fromEntries(KEYS.map(k=>[k,.55])),traits:{caution:.5,composure:.5,discipline:.5,empathy:.5},...extra};
}
function bout(ground,per,seed,attacker,extra){
 const sides=[0,1].map(t=>Array.from({length:per},(_,i)=>man(t,i,extra&&extra(t,i))));
 S.settings=C.exerciseSettings({id:'x',kind:'test',label:'Test',ground,attacker:attacker||0,sides});
 const s=new S(seed);s.setAutoplay(true);
 return s;
}
const run=(s,seconds)=>{for(let i=0;i<seconds*30&&!s.result;i++)s.step(1/30);};

test('The depot has its own ground: a shoot house, a village and a training area, each with its objective first',()=>{
 const G=S.exerciseGrounds;
 for(const key of ['shoothouse','fibua','trainingarea']){
  assert(G[key]&&S.compactLayouts[key]===G[key],key+' is not offered as a ground');
  const s=bout(key,2,7);
  assert.equal(s.compactLayout,key);
  assert(s.buildings.length&&s.objects.length>6,key+' has nothing on it');
  const obj=s.sectors[0];
  const att=s.units.filter(u=>u.team===0),def=s.units.filter(u=>u.team===1);
  assert(Math.min(...def.map(u=>dist(u,obj)))<14,'the defence does not start on the '+obj.name);
  assert(Math.min(...att.map(u=>dist(u,obj)))>Math.min(...def.map(u=>dist(u,obj)))+10,'the attack starts on top of the objective');
 }
});

test('A bout is the course as themselves: names, skills, nothing that bursts, one leader a side',()=>{
 const s=bout('fibua',4,11,0,(t,i)=>({skills:Object.fromEntries(KEYS.map(k=>[k,.3+i*.1]))}));
 assert.equal(s.units.length,8);
 for(const u of s.units){
  const p=s.ensurePerson(u);
  assert.match(p.name,/^(Blue|Red) \d$/);
  assert(Math.abs(p.skills.marksmanship-(.3+Number(p.name.slice(-1))*.1))<1e-9,'his skills are not his own');
  s.initGrenades(u);
  /* Training smoke, and a training stun grenade on the grounds with rooms (Honours 2.8) — nothing
     that bursts or burns. */
  for(const [k,v] of Object.entries(u.grenadeLoad||{}))
   assert(!v||k==='SMOKE'||k==='FLASH','a man carries '+k+' on the exercise');
  assert((u.grenadeLoad||{}).SMOKE>=1,'no training smoke on the exercise');
 }
 for(const t of [0,1])assert.equal(s.units.filter(u=>u.team===t&&u.isCommander).length,1);
});

test('Marking rounds put a man out without a wound, stop in him, and the umpire decides it',()=>{
 const s=bout('trainingarea',6,13);
 /* To the umpire's own time limit: how long a bout lasts is the fight's business (Battle Lane 5.8 made this one
    longer, through the men's fitness). */
 run(s,(s.operationLimit||540)+5);
 assert(s.result,'the bout never ended');
 const o=s.exerciseOutcome();
 assert(o.reason,'no reason given for the result');
 const out=s.units.filter(u=>u.exOut);
 assert(out.length,'nobody was put out in a whole bout');
 for(const u of out){
  assert.equal(u.alive,false);
  assert.equal((u.wounds||[]).length,0,'a man put out by a marking round is wounded');
  assert.equal(u.posture,'sit');
 }
 /* No round wounds anybody. What the course's own ground does to a man running across it is another matter: a man
    who trips running may go over on an ankle (malfunctions.js, one trip in twenty-five), and what the fall does inside
    him (injuries.js). Whether one does in a given bout is the dice of how long it runs and who runs where (with
    bodies under the men, Move 6.1, this bout ran on to 484 s and a man went over at 414 s). */
 const wounds=s.units.flatMap(u=>(u.wounds||[]).map(w=>u.id+': '+w.cause));
 assert(s.units.every(u=>(u.wounds||[]).every(w=>w.cause==='fall'||w.cause==='fracture')),'somebody was wounded on the exercise by something other than a fall: '+wounds.join(', '));
 assert.equal(o.men.reduce((a,m)=>a+m.hits,0),out.length,'men put out and hits scored do not agree');
});

test('A live round is a round: it wounds, and the exercise is stopped',()=>{
 const s=bout('shoothouse',2,17);
 run(s,1);
 const [a,b]=s.units;
 s.applyProjectileHit(b,{live:true,owner:a.id,energy:1800,kind:'bullet',hitRegion:'chest',x:b.x,y:b.y,z:1.2,vx:900,vy:0,vz:0,ignored:new Set(),bodyIgnored:new Set()});
 assert((b.wounds||[]).length,'a live round did not wound');
 s.resolveObjectives(1/30);
 assert.equal(s.result,'ENDEX');
 assert.match(s.endReason,/STOP/);
 assert.equal(s.exerciseOutcome().accidents[0].kind,'live');
});

test('A marking round in the face from close range is sometimes an eye, and stops the exercise',()=>{
 const s=bout('shoothouse',2,19);
 run(s,1);
 const [a,b]=s.units;
 Object.assign(a,{x:b.x+1.5,y:b.y});
 s.random=()=>0;
 s.applyProjectileHit(b,{training:true,owner:a.id,energy:6,kind:'bullet',hitRegion:'brain',ignored:new Set(),bodyIgnored:new Set()});
 assert(b.exOut,'he was not put out');
 assert.equal((b.wounds||[]).length,0);
 s.resolveObjectives(1/30);
 assert.equal(s.result,'ENDEX');
 assert.equal(s.exerciseOutcome().accidents[0].kind,'eye');
});

/* ---- the depot ---------------------------------------------------------------------------------- */

const c=C.newCampaign({seed:21,strength:48});
for(let w=0;w<14;w++)C.holdLine(c);
const courses=[...c.academy.intakes,...c.academy.history];

test('The course fights four times, from pairs to the whole course, and every bout is on its record',()=>{
 const seen=new Set();
 for(const course of courses)for(const ev of course.events||[])if(ev.kind==='exercise'){
  seen.add(ev.key);
  assert(ev.bouts.length,'an exercise with no bouts');
  for(const b of ev.bouts){assert(b.sides.length===2&&b.sides[0].length&&b.sides[1].length);assert(b.reason);}
  assert(ev.results.every(r=>r.exercise&&r.exercise.bouts>0),'a man on the exercise has no bouts to his name');
 }
 for(const k of ['ex-pairs','ex-teams','ex-section','ex-allclass'])assert(seen.has(k),'no '+k+' in fourteen weeks');
 const pairs=courses.flatMap(x=>x.events||[]).find(e=>e.key==='ex-pairs');
 assert(pairs.bouts.every(b=>b.sides.every(s=>s.length<=3)),'the pairs exercise is not in pairs');
});

test('The table ranks men by what they did, and the things the course talks about are read off the bouts',()=>{
 let standouts=0;
 for(const course of courses){
  const table=C.exerciseTable(c,course.id);
  if(!table.length)continue;
  for(let i=1;i<table.length;i++)assert(table[i-1].score>=table[i].score,'the table is out of order');
  standouts+=table.reduce((a,r)=>a+r.standouts.length,0);
 }
 assert(standouts>0,'fourteen weeks of exercises and nobody did anything worth talking about');
});

test('A kept bout, fought again from its record, is the same fight',()=>{
 let checked=0;
 for(const course of courses)for(const b of C.exerciseBouts(c,course.id)){
  if(!b.spec||checked>=3)continue;
  S.settings=C.exerciseSettings(b.spec);
  const s=new S(b.spec.seed);s.setAutoplay(true);
  run(s,(s.operationLimit||240)+5);
  const o=s.exerciseOutcome();
  assert.equal(o.winner,b.winner);assert.equal(o.duration,b.duration);
  assert.deepEqual(o.men.map(m=>[m.academyId,m.hits,m.shots,!!m.out]),b.men.map(m=>[m.id,m.hits,m.shots,m.out]));
  checked++;
 }
 assert(checked,'no bout kept to watch');
});

test('The staff keep a notebook, set the men on it tests nobody announces, and it weighs at the board',()=>{
 const books=courses.map(x=>C.exerciseNotebook(c,x.id)).filter(b=>b.length);
 assert(books.length,'nobody on any course was noticed');
 const entry=books.flat()[0];
 assert(entry.why&&entry.since>=XS.watch.from,'an entry with no reason');
 const quiet=courses.flatMap(x=>x.events||[]).filter(e=>e.kind==='unscheduled'&&e.results.length);
 assert(quiet.length,'the men on the list were never quietly tested');
 /* The candidate's own record says what happened, not that it was a test. */
 const course=courses.find(x=>(x.candidates||[]).some(y=>y.watched));
 if(course){
  const cand=course.candidates.find(y=>y.watched);
  /* The staff's own words (a test, the list, the man who watched him), not every line with "watched" in it: the
     selection interview can say he stood and watched his own section be told what to do (Battle Lane 5.8). */
  assert(!cand.record.some(r=>/\btest(s|ed)?\b|\blist\b|watched him/i.test(r.line)),'the candidate\'s record gives the game away');
  const sf=A.STREAMS.find(s=>s.key==='SF');
  /* It orders the men who meet the standard; it does not lift anybody over it. */
  const fit=A.fitFor(cand,sf),rank=A.rankFor(cand,sf);
  if(fit>=0)assert(rank>fit,'being on the list did not weigh at the board');
  const rec=cand.recommend;cand.recommend=null;assert.equal(A.fitFor(cand,sf),fit,'the recommendation moved the standard');cand.recommend=rec;
 }
});

test('Training hurts people: a live round in a magazine is fought out, and the course is under inquiry',()=>{
 const was=XS.live;XS.live=1;
 try{
  const d=C.newCampaign({seed:33,strength:32});
  let inquiry=null;
  for(let w=0;w<8&&!inquiry;w++){C.holdLine(d);inquiry=[...d.academy.intakes,...d.academy.history].map(x=>x.inquiry).find(Boolean);}
  assert(inquiry,'every man had a live round and nothing happened');
  const hurt=[...d.academy.intakes,...d.academy.history].flatMap(x=>x.candidates||[]).filter(x=>x.state==='KILLED'||x.state==='INJURED');
  assert(hurt.length,'nobody was hurt');
 }finally{XS.live=was;}
});

test('A man posted from the depot carries what he did on the exercises on his record',()=>{
 const posted=[...(c.academy.posting||[]),...c.roster].find(s=>s.academy&&s.academy.exercises);
 assert(posted,'no graduate carries an exercise record');
 const e=posted.academy.exercises;
 assert(e.bouts>0&&e.wins<=e.bouts);
});

console.log(n+' exercise checks passed');
