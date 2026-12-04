/* The depot, selection, and going in to get one man.

   What these check is shape and direction rather than golden numbers: that a course comes out
   of the draft and costs it, that what a man is measured at is what he is posted as and what
   he takes to the company, that a stream with a standard will leave its slot empty rather than
   fill it with somebody who does not meet it, that failing is five different things, that the
   standard is a lever with a price at both ends, that a covert man is harder to see than an
   ordinary one and stops being so the moment he fires, that an aircraft in the hover can be
   brought down, and that a man who is starred and recovered arrives at the hospital instead of
   on the roll of honour. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,{dist,clamp}=CinderSim;
const C=globalThis.CinderCampaign,A=globalThis.CinderAcademy;
/* The depot's force-on-force bouts are decided on paper in this file: what is checked here is
   courses, postings and the founding over hundreds of campaigns, and fighting every bout of every
   one of them in full took minutes. The fights themselves are test-exercise-26.cjs. */
if(globalThis.CinderCampaign&&CinderCampaign.exerciseModel)CinderCampaign.exerciseModel.simulate=false;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

const raise=(seed,opt)=>C.newCampaign({seed,strength:64,...opt});
/* Nothing is running at the raise (Field Kit 3.1): the first course forms on the cycle and boards fourteen
   weeks later, so a test that wants a board holds the line past it. */
const FIRST_BOARD=A.ACADEMY.standards.normal.boardAt+2;
const hold=(c,weeks)=>{for(let i=0;i<weeks;i++)C.holdLine(c);};
/* An operation that kills a few men, so the company has room for replacements and the
   replacement draw actually runs. */
function bleed(c,weeks,perWeek=3){
 for(let i=0;i<weeks;i++){
  const victims=c.roster.filter(s=>s.state==='FIT').slice(0,perWeek);
  C.applyOutcome(c,{result:'HOLD',soldiers:victims.map(v=>({id:v.id,state:'DEAD'}))});
 }
}
function boards(c){
 return C.academyEnsure(c).history.filter(h=>h.board&&!h.board.collapsed).map(h=>h.board);
}

/* ---- the depot ------------------------------------------------------------------------------ */

/* Field Kit 3.1: nothing at the depot is made up. It used to begin the campaign with three courses already
   running, their past weeks written as results nobody saw, and two special forces detachments who had
   "passed selection before the campaign". Now it starts when the formation does. */
test('A formation is raised with nothing made up at the depot',()=>{
 for(let seed=1;seed<12;seed++){
  const c=raise(seed*53);
  const a=C.academyEnsure(c);
  /* One course, formed on the day: at week one, with nothing on anybody's record yet. */
  assert(a.intakes.length<=1,'more than the one course the depot can form on the day it opens');
  for(const i of a.intakes){
   assert.equal(i.week,1,'a course began part of the way through: week '+i.week);
   assert.equal(i.events.length,0,'a course has a record of weeks it has not run');
   assert.equal(a.tally.taken,i.drawn,'the raise spent the draft on more than the one course');
  }
  assert.equal(a.history.length,0,'the depot has a past it never had');
  assert.equal((a.cadre&&a.cadre.detachments||[]).length,0,'special forces exist that nobody selected');
 }
 /* The next forms on the cycle, and every man on it starts at week one too. */
 const c=raise(991);
 hold(c,A.ACADEMY.intakeEvery);
 const a=C.academyEnsure(c);
 assert(a.intakes.length>=2,'no second course formed on the cycle');
 assert(a.intakes.some(i=>i.week<=2),'the course formed on the cycle began part of the way through');
 /* Raised through the depot, the founding courses are the only ones, and they begin at week one too. */
 const f=raise(4242,{founding:true});
 const fa=C.academyEnsure(f);
 assert(fa.intakes.length>=1&&fa.intakes.every(i=>i.founding&&i.week===1),'the founding did not start from week one');
});

test('Candidates come out of the draft, and the draft does not refill',()=>{
 const c=raise(991);
 const a=C.academyEnsure(c);
 assert(a.tally.taken>0,'the first course cost the draft nothing');
 /* The invariant, checked on an intake this test forms itself: whatever a course takes comes
    out of the pool, one for one, and nothing else touches it. */
 /* Topped up first: what is being checked is the accounting, not how much the theatre
    happened to send this time. */
 c.draft+=12;
 const before=c.draft;
 const takenBefore=a.tally.taken;
 const intake=A.formIntake(c,C.makeRng(7),1);
 assert(intake,'no course could be formed with '+before+' men in the draft');
 assert.equal(c.draft,before-intake.drawn,
  'the draft went down by a different number than the course took');
 assert.equal(a.tally.taken-takenBefore,intake.drawn,'the depot miscounted what it took');
 /* And a course that cannot be filled does not form, and does not spend anything trying. */
 c.draft=1;
 const courses=a.intakes.length;
 assert.equal(A.formIntake(c,C.makeRng(9),1),null,'a course formed out of one man');
 assert.equal(a.intakes.length,courses,'a course that returned nothing still appeared');
 assert.equal(c.draft,1,'a course that did not form still spent the draft');
 /* Nothing puts men back into it — but the follow-on (Build-up 4.8, buildup.js), which is the theatre
    sending more of them, a few a week, for the war, and is counted: whatever the draft holds after six
    weeks is what was there plus what the follow-on landed, less what the depot took, and never more. */
 const landed=c.buildup?c.buildup.landed:0,taken=a.tally.taken;
 hold(c,6);
 const came=c.buildup?c.buildup.landed-landed:0;
 assert(c.draft<=1+came-(a.tally.taken-taken),'the draft refilled itself: '+c.draft+' (the follow-on landed '+came+')');
 assert(!c.buildup||c.buildup.landed<=c.buildup.total,'the follow-on landed more than it was');
});

test('The course measures the seven skills the battle uses, and nothing else',()=>{
 const c=raise(991);
 hold(c,FIRST_BOARD);
 const board=boards(c)[0];
 assert(board,'no course boarded in '+FIRST_BOARD+' weeks');
 const man=board.roll.find(m=>m.state==='PASSED');
 assert(man,'nobody passed');
 for(const key of A.SKILL_KEYS){
  assert(typeof man.measured[key]==='number','no measurement for '+key);
  assert(man.measured[key]>0&&man.measured[key]<1,key+' is out of range: '+man.measured[key]);
 }
 /* And the skills the battle defines are exactly the ones the depot measures, so nothing here
    is a second ladder of its own. */
 assert.deepEqual(A.SKILL_KEYS.slice().sort(),Object.keys(S.skillCatalog).sort(),
  'the depot measures a different set of skills from the one experience.js defines');
});

test('A graduate carries what he was measured at onto the roster',()=>{
 /* A man a week: at three a week this company is gone before its first course passes out, which is the
    price of a depot that has to train everybody it sends. */
 const c=raise(991);
 bleed(c,FIRST_BOARD+2,1);
 const graduates=c.roster.filter(m=>m.academy);
 assert(graduates.length>2,'the depot posted nobody from its first course: '+graduates.length);
 for(const man of graduates){
  assert(man.skills,'a graduate arrived without a skill vector');
  for(const key of A.SKILL_KEYS)
   assert(typeof man.skills[key]==='number',man.name+' has no '+key);
  assert(man.academy.course,'a graduate does not know which course he was on');
  assert(man.academy.record.length,'a graduate arrived with no record of what he did');
 }
 /* His training figure follows his measurements rather than his service, which is the whole
    difference between a graduate and the four lines of arithmetic he replaced. */
 const man=graduates[0];
 const mean=A.SKILL_KEYS.reduce((t,k)=>t+man.skills[k],0)/A.SKILL_KEYS.length;
 assert(Math.abs(man.training-mean)<.02,
  'training does not follow the measurements: '+man.training+' vs '+mean.toFixed(3));
});

test('He is posted for what he was measured at, not for what the company is short of',()=>{
 /* Two men off the same board with opposite profiles must not end up in the same place. */
 let marksman=null,clerk=null;
 for(let seed=1;seed<40&&!(marksman&&clerk);seed++){
  const c=raise(seed*77);
  hold(c,FIRST_BOARD);
  for(const board of boards(c))for(const m of board.roll){
   if(m.state!=='PASSED')continue;
   if(!marksman&&m.stream==='Marksman')marksman=m;
   if(!clerk&&/Orderly room|Technical/.test(m.stream||''))clerk=m;
  }
 }
 assert(marksman,'no course in forty campaigns produced a marksman');
 assert(clerk,'no course in forty campaigns produced anybody for the orderly room');
 assert(marksman.measured.marksmanship>clerk.measured.marksmanship,
  'the man posted to the marksmen shoots no better than the man posted to the orderly room');
 assert(clerk.measured.written>marksman.measured.written,
  'the man posted to the orderly room is no better on paper than the marksman');
});

test('A stream leaves its slot empty rather than fill it with somebody below the standard',()=>{
 /* Every man actually posted to a stream clears that stream's floor and its standard. This is
    the property that stops the board posting its best all-rounder to whatever is empty. */
 let checked=0;
 for(let seed=1;seed<26;seed++){
  const c=raise(seed*131);
  hold(c,FIRST_BOARD);
  for(const board of boards(c))for(const m of board.roll){
   if(m.state!=='PASSED'||!m.stream)continue;
   const stream=A.STREAMS.find(s=>s.label===m.stream);
   if(!stream||stream.key==='RIFLE')continue;
   const fit=A.fitFor({measured:m.measured},stream);
   assert(fit>=0,m.name+' was posted to '+m.stream+' below its floor');
   assert(fit>=(stream.minFit||0)-1e-9,
    m.name+' was posted to '+m.stream+' at '+fit.toFixed(3)+
    ', below its standard of '+stream.minFit);
   checked++;
  }
 }
 assert(checked>20,'not enough postings were checked to mean anything: '+checked);
});

test('Failing is five different things, and one of them comes back',()=>{
 const seen=new Set();
 let returned=false;
 for(let seed=1;seed<30&&seen.size<5;seed++){
  const c=raise(seed*313);
  hold(c,FIRST_BOARD+8);
  const a=C.academyEnsure(c);
  for(const h of a.history)for(const m of (h.board&&h.board.roll)||[])seen.add(m.state);
  /* A backsquadded man rejoins a later course with everything he has already been measured
     at, which is what makes another attempt a second half rather than a second start. */
  for(const intake of a.intakes)
   for(const cand of intake.candidates)
    if(cand.attempt>1&&cand.record.length)returned=true;
 }
 for(const state of ['PASSED','DISCHARGED','BACKSQUAD','INJURED','WITHDRAWN'])
  assert(seen.has(state),'no course in thirty campaigns produced '+state);
 assert(returned,'nobody was ever given another attempt with his record intact');
});

test('The standard is a lever and it costs at both ends',()=>{
 const tally=key=>{
  let posted=0,discharged=0,skill=0,men=0,traded=0;
  for(let seed=1;seed<22;seed++){
   const c=raise(seed*17);
   C.academySetStandard(c,key);
   hold(c,34);
   const a=C.academyEnsure(c);
   /* Discharges are counted the same way: only off courses that ran under these orders. */
   for(const h of a.history)
    if(h.board&&h.board.consistent&&h.board.standard===key){
     posted+=h.board.passed;discharged+=h.board.discharged;
    }
   /* Only men whose whole course ran under these standing orders. The courses already in the
      pipeline when the formation was raised were formed under the ordinary standard, and
      counting them would measure the raise rather than the lever. */
   for(const man of c.roster.filter(m=>m.academy&&m.academy.standard===key)){
    skill+=man.training;men++;
    if(man.academy.record.some(r=>/trade/i.test(r.event)))traded++;
   }
  }
  return{posted,discharged,skill:men?skill/men:0,men,traded};
 };
 const exacting=tally('exacting'),normal=tally('normal'),urgent=tally('urgent');
 /* As a share of the men who reached the board. Counted raw, an exacting depot runs smaller courses
    (it posts half as many), so the count of discharges reflected the size of its courses as much as
    the standard (Honours 2.8: changing who plays the enemy on an exercise moved the raw counts to 73
    against 74, while the rates stayed 23% against 13%). */
 const rate=t=>t.discharged/Math.max(1,t.discharged+t.posted);
 assert(rate(exacting)>rate(normal),
  'an exacting standard discharged no larger a share than the ordinary one: '+
  Math.round(rate(exacting)*100)+'% vs '+Math.round(rate(normal)*100)+'%');
 assert(rate(urgent)<rate(normal),
  'an urgent standard discharged no smaller a share than the ordinary one');
 assert(exacting.skill>urgent.skill,
  'an exacting course posts men no better than an urgent one: '+
  exacting.skill.toFixed(3)+' vs '+urgent.skill.toFixed(3));
 /* And the reason an urgent course posts worse men is that the trade phase and the final
    exercise never happen to them, rather than a penalty applied to a number. */
 assert.equal(urgent.traded,0,'an urgent course still ran trade training');
 assert(normal.traded>0,'an ordinary course never ran trade training');
});

test('The range prints figures, and the better candidate shoots better',()=>{
 let pairs=0,right=0;
 for(let seed=1;seed<18;seed++){
  const c=raise(seed*57);
  hold(c,A.ACADEMY.intakeEvery+7);
  const a=C.academyEnsure(c);
  for(const intake of a.intakes)for(const ev of intake.events){
   if(ev.kind!=='range')continue;
   for(const r of ev.results){
    const m=r.line.match(/^(\d+) rounds, (\d+) hits \((\d+)%\), ([\d.]+) cm group at (\d+) m/);
    assert(m,'a range result is not a set of figures: '+r.line);
    const [,rounds,hits,share,group]=m.map(Number);
    assert(hits<=rounds,'more hits than rounds fired: '+r.line);
    assert(Number(group)>0,'a group with no size: '+r.line);
    assert.equal(Math.round(hits/rounds*100),share,'the percentage does not match the hits');
   }
   /* The top of the practice shot better than the bottom of it. The event is sorted, so this
      is checking that the sort means something rather than that the sort happened. */
   const top=ev.results[0],bottom=ev.results[ev.results.length-1];
   if(top!==bottom){
    pairs++;
    if(Number(top.line.match(/\((\d+)%\)/)[1])>=Number(bottom.line.match(/\((\d+)%\)/)[1]))right++;
   }
  }
 }
 assert(pairs>8,'not enough range days to check: '+pairs);
 assert(right===pairs,'a range day was ordered by something other than what they shot');
});

test('The depot is a readout of the syllabus, not an animation',()=>{
 const c=raise(8181);
 let sawRange=false,sawDesks=false,sawTrack=false;
 for(let week=0;week<16;week++){
  const scene=A.depotScene(c);
  for(const p of scene.people){
   if(p.staff)continue;
   if(p.where==='range'&&p.posture==='prone')sawRange=true;
   if(p.where==='classroom'&&p.posture==='sit')sawDesks=true;
   if(p.where==='track'&&p.posture==='run')sawTrack=true;
   /* Whoever is on the plan is on a course that is actually running. */
   assert(scene.courses.some(x=>x.id===p.course),p.name+' is in the depot on no course');
  }
  C.holdLine(c);
 }
 assert(sawRange,'sixteen weeks of the depot and nobody ever went on the range');
 assert(sawDesks,'sixteen weeks of the depot and nobody ever sat a written paper');
 assert(sawTrack,'sixteen weeks of the depot and nobody ever went round the track');
});

test('Selection is rare, and nobody is special forces until it has passed him',()=>{
 /* No detachment at the raise: they are made of men the depot put through selection (Field Kit 3.1). */
 assert.equal(C.academyDetachments(raise(2323)).length,0,'the formation was raised with special forces nobody selected');
 /* And most of the men who attempt selection fail it; those who pass are the detachments, with no
    record until they have run something. */
 let attempted=0,passed=0,formed=0;
 for(let seed=1;seed<30;seed++){
  const run=raise(seed*911);
  /* Selection is the Wing's, and open to men of the company who have been in action (The Wing 4.8):
     this company has been in action once, and holds the line. */
  for(const m of run.roster)m.operations=1;
  hold(run,FIRST_BOARD+A.ACADEMY.selection.weeks+4);
  const wing=C.academyEnsure(run).wing;
  for(const h of wing?wing.history:(C.academyEnsure(run).cadre||{history:[]}).history){
   attempted+=h.board?h.board.started:h.attempted;passed+=h.board?h.board.selected:h.passed;
  }
  for(const d of C.academyDetachments(run)){
   formed++;
   assert(d.operators.length>0,d.name+' has no operators');
   assert.equal(d.tasks,0,d.name+' has a record before it has run anything');
   for(const key of ['foot','vehicle','air'])assert(d.methods[key],d.name+' has no record for '+key);
  }
 }
 assert(attempted>6,'nobody was ever invited to attempt selection in thirty campaigns');
 assert(passed<attempted*.6,
  'selection passed most of the men who attempted it: '+passed+' of '+attempted);
 assert(passed===0||formed>0,'men passed selection and no detachment was formed from them');
});

test('The campaign still runs without a depot, and the same seed is the same course',()=>{
 /* The replacement draw is a hook with a fallback. The fallback is what a campaign saved
    before any of this existed takes, every time, and it must still work. */
 /* A campaign whose depot is gone starts one, and gets replacements when its first course passes out —
    not before, since nothing is made up (Field Kit 3.1). */
 const bare=C.rawCampaign({seed:5150,strength:40});
 bare.academy=undefined;
 const before=bare.roster.length;
 for(let i=0;i<FIRST_BOARD+2;i++){
  const victims=bare.roster.filter(s=>s.state==='FIT').slice(0,i<3?4:0);
  C.applyOutcome(bare,{result:'HOLD',soldiers:victims.map(v=>({id:v.id,state:'DEAD'}))});
 }
 assert(bare.roster.length>before,'a campaign that lost its depot received no replacements at all');
 assert(bare.roster.every(m=>m.id),'a replacement arrived without an identity');
 const ids=new Set(bare.roster.map(m=>m.id));
 assert.equal(ids.size,bare.roster.length,'two men on the roll share an id');

 /* And determinism. */
 const one=raise(4242),two=raise(4242);
 hold(one,FIRST_BOARD);hold(two,FIRST_BOARD);
 assert(boards(one).length,'no board to compare');
 assert.deepEqual(boards(one).map(b=>b.roll.map(m=>m.name+':'+m.state)),
  boards(two).map(b=>b.roll.map(m=>m.name+':'+m.state)),
  'the same seed produced a different course');
 /* Two graduates posted in the same week do not collide on the roll. */
 const busy=raise(777);
 bleed(busy,FIRST_BOARD+6,2);
 const roll=new Set(busy.roster.map(m=>m.id));
 assert.equal(roll.size,busy.roster.length,'two graduates were posted with the same id');
});

/* ---- going in to get him ---------------------------------------------------------------------- */

/* These recovery tests were written against the older district — which ground is looked at from
   where is part of their setup (one of them needs a spot nobody of ours can see) — and it is the
   recovery reasoning they test, not the map. They keep that ground. */
function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',
  environment:'barren',fires:'off',squads:3,scenario:'none',compactLayout:'',mapSize:140,
  armour:'none',fireSupport:'none',district:'classic',...extra};
 return new S(seed);
}
const run=(s,seconds)=>{for(let i=0;i<seconds*30;i++)s.step(1/30);};

/* A casualty a stated fraction of the way across, and nobody near enough to help him. */
function casualty(s,fraction,opt){
 opt=opt||{};
 const edge=s.extractionEdge();
 const man=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie)[0];
 man.x=clamp(edge.x+(s.map.w/2-edge.x)*fraction*2,6,s.map.w-6);
 man.y=s.map.h*.5;
 s.addWound(man,'legs',opt.severity??.5,'fragment',null);
 man.incapacitated=true;man.alive=false;
 man.vitals.blood=opt.blood??.8;
 man.vitals.bleed=opt.bleed??.0009;
 return man;
}

test('Starring a man who is on his feet is refused, in a sentence',()=>{
 const s=field(3131);
 run(s,2);
 const fit=s.units.find(u=>u.team===0&&u.alive&&!u.zombie);
 const refusal=s.starCasualty(fit);
 assert.equal(refusal.ok,false);
 assert(/on his feet/.test(refusal.why),'the refusal does not say why: '+refusal.why);
 const theirs=s.units.find(u=>u.team===1&&u.alive);
 assert.equal(s.starCasualty(theirs).ok,false,'one of theirs could be starred');
 assert.equal(s.starCasualty(null).ok,false,'nothing at all could be starred');
});

test('Starring a casualty raises a task, and starring again stands it down',()=>{
 const s=field(3131);
 run(s,2);
 const man=casualty(s,.55);
 const first=s.starCasualty(man);
 assert(first.ok&&first.task,'a casualty could not be starred: '+first.why);
 assert.equal(man.starred,true);
 assert.equal(s.extraction.tasks.filter(t=>t.open).length,1);
 assert(first.task.team.length>=2,'a task was raised with nobody on it');
 /* The men are real soldiers on the field with the detachment's own skills. */
 for(const id of first.task.team){
  const op=s.entity(id);
  assert(op&&op.isOperator,'an operator is not a unit on the field');
  assert(s.ensurePerson(op).skills,'an operator has no skills');
 }
 const second=s.starCasualty(man);
 assert(second.ok&&second.cancelled,'starring a second time did not stand them down');
 assert.equal(man.starred,false);
 assert.equal(s.extraction.tasks.filter(t=>t.open).length,0);
});

test('The method is a decision made on the picture, and it is stated',()=>{
 /* Ground nobody has looked at is walked onto, not flown onto, whatever the clock says —
    unless the clock is short enough that walking is not an answer at all. */
 const s=field(3131);
 run(s,2);
 const man=casualty(s,.6,{bleed:.0002});
 for(const u of s.units)if(u.team===0&&u.alive)u.seen=[];
 const picture=s.extractionPicture(man);
 assert.equal(picture.eyes,0,'the test did not manage to make the ground blind');
 assert.equal(s.chooseExtractionMethod(man),'foot',
  'a blind approach with time in hand was not made on foot');
 /* Give him ninety seconds of blood and the same ground is worth the gamble. */
 man.vitals.bleed=man.vitals.blood/80;
 const hurried=s.chooseExtractionMethod(man);
 assert(hurried!=='foot'||!s.findLandingSite(man),
  'a man with eighty seconds left was still walked to');
 /* And whichever it picks, it says why, with the figures it used. */
 const task=s.starCasualty(man).task;
 assert(task.narrative.length,'a task was raised with nothing said about it');
 assert(/seconds of blood|not bleeding to a clock/.test(task.narrative[0].line),
  'the reasoning does not mention the clock: '+task.narrative[0].line);
});

test('A covert man is harder to see, and firing ends it',()=>{
 const s=field(4545);
 run(s,2);
 const watcher=s.units.find(u=>u.team===1&&u.alive);
 const ours=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie);
 const [hidden,plain]=ours;
 /* The same ground, the same posture, the same distance: one of them covert. And flat, empty
    ground between them: what is measured is the concealment model, not whether a fold of the
    terrain happens to lie across the line. */
 s.relief=[];s.objects=[];s.rebuildSpatial();
 /* The same ground, the same posture, the same distance: one of them covert. */
 for(const u of [hidden,plain]){u.x=watcher.x-40;u.posture='crouch';u.path=[];}
 hidden.y=watcher.y+1;plain.y=watcher.y-1;
 hidden.covert=true;
 /* Concealment comes off his own fieldcraft, so the man being tested is given an operator's.
    An ordinary rifleman made covert is barely concealed at all, which is the model working
    and a poor thing to measure it with. */
 s.ensurePerson(hidden).skills={...(s.ensurePerson(hidden).skills||{}),fieldcraft:.82};
 s.extraction.tasks.push({open:true,team:[],narrative:[]});   // so covertUnits() is live
 watcher.spotted={};
 for(let i=0;i<40;i++){s.perceive(watcher);s.time+=.1;}
 const onHidden=watcher.spotted[hidden.id]||0,onPlain=watcher.spotted[plain.id]||0;
 assert(onHidden<onPlain,
  'a covert man was held as firmly as a man in the open: '+
  onHidden.toFixed(2)+' vs '+onPlain.toFixed(2));
 assert(s.concealmentOf(hidden)>0,'a covert man has no concealment at all');
 assert(s.concealmentOf(plain)===0,'an ordinary man is concealed');
 /* And the moment he is exposed he is an ordinary man. */
 hidden.exposed=true;
 assert.equal(s.concealmentOf(hidden),0,'a compromised man is still concealed');
 watcher.spotted={};
 for(let i=0;i<40;i++){s.perceive(watcher);s.time+=.1;}
 assert((watcher.spotted[hidden.id]||0)>onHidden,
  'being seen firing made no difference to how well he is held');
 /* Lying down is worth more than standing up, which is the other half of the model. */
 hidden.exposed=false;
 hidden.posture='prone';const low=s.concealmentOf(hidden);
 hidden.posture='stand';const high=s.concealmentOf(hidden);
 assert(low>high,'lying down concealed him no better than standing up');
});

test('An aircraft is not put down on top of people, and it can be shot down',()=>{
 const s=field(4545);
 run(s,2);
 const man=casualty(s,.5);
 const site=s.findLandingSite(man);
 if(site&&!site.marginal){
  const hostiles=s.units.filter(u=>u.alive&&u.team===1&&!u.zombie);
  const nearest=hostiles.reduce((d,v)=>Math.min(d,dist(v,site)),Infinity);
  assert(nearest>=S.extractionModel.air.lzKeepFrom,
   'the landing site is '+Math.round(nearest)+' m from a position it can see from the air');
 }
 /* (One fleet 7.194) The aircraft is the battle's: one of sim.rotors, with its own parts for the battle's rounds to find
    (rotors.ts rotorGroundFire, rotorStrike; shooting one down is the rotor tests'). Until 7.194 a die thrown for each
    man in range took hit points off a point of the mission's own, and this check threw it. */
 const task={id:'t',casualtyId:man.id,casualtyName:'Test',method:'air',open:true,
  lz:{x:man.x,y:man.y},narrative:[],team:[],raisedAt:s.time};
 const air=s.launchExtractionAircraft(task);
 assert(air&&air.rotor!=null,'the recovery aircraft is not an aircraft of parts');
 const R=s.rotorById(air.rotor);
 assert(R&&s.rotors.includes(R)&&R.type.parts.length>5,"the recovery aircraft is not one of the battle's, with parts to be hit");
 assert.equal(typeof s.engageAircraft,'undefined','the die that brought it down is still there');
 assert.equal(air.hp,100,'what its parts have left, whole: '+air.hp);
});

test('A recovered man is stabilised, is off the field, and is not dead',()=>{
 /* Run the whole thing until somebody is recovered. The method is the simulation's choice; all
    that is asserted is what recovery means when it happens. */
 let recovered=null,attempts=0;
 for(const seed of [5,17,29,41,53,67,79,91]){
  const s=field(seed);
  run(s,2);
  const man=casualty(s,.35,{bleed:.0006});
  const started=s.starCasualty(man);
  if(!started.ok)continue;
  attempts++;
  const task=started.task;
  for(let i=0;i<420*30&&task.open;i++)s.step(1/30);
  if(task.result==='RECOVERED'){recovered={s,man,task};break;}
 }
 assert(attempts>0,'no task could be raised at all');
 assert(recovered,'eight attempts and nobody was ever recovered');
 const {man,task}=recovered;
 assert.equal(man.dead,false,'a recovered man is dead');
 assert.equal(man.extracted,true,'a recovered man is not marked as extracted');
 assert.equal(man.editorRemoved,true,'a recovered man is still on the field');
 assert.equal(task.stabilised,true,'he was carried off without being stabilised first');
 /* Stabilisation is the medical model's own, so it shows up as control on the wounds rather
    than as a flag of this file's own. */
 assert(man.wounds.some(w=>(w.control||0)>0),
  'nothing was actually done to any of his wounds');
});

test('The record is written whether the task worked or not',()=>{
 const s=field(6161);
 run(s,2);
 const man=casualty(s,.5);
 const started=s.starCasualty(man);
 assert(started.ok);
 const task=started.task;
 const detachment=s.extractionDetachments().find(d=>d.name===task.detachment);
 assert.equal(detachment.tasks,1,'taking a task did not go on the record');
 s.closeTask(task,'ABORTED','testing');
 assert.equal(detachment.methods[task.method].used,1,
  'a failed task was not counted against the method it used');
 assert.equal(detachment.recovered,0,'a failed task was counted as a recovery');
 assert.equal(man.starred,false,'the star stayed on a man nobody is coming for');
 const report=s.extractionReport();
 assert.equal(report.open.length,0);
 assert.equal(report.history[0].result,'ABORTED');
 assert(report.detachments.every(d=>d.rate===null||d.rate>=0),'a rate came out nonsensical');
 /* A second detachment takes the next one: four men are not a service. */
 const again=s.starCasualty(man);
 assert(again.ok,'no detachment was free for a second task: '+again.why);
 assert.notEqual(again.task.detachment,task.detachment,
  'the same four men were sent out twice at once');
});

test('An extracted man reaches the campaign as a casualty rather than as a loss',()=>{
 const s=field(7171);
 run(s,2);
 const man=casualty(s,.4,{severity:.7});
 /* The battle reports him through the campaign's own reader, so this is what the roster would
    actually receive. */
 /* The smallest campaign link the reader needs. Everything here is a field campaign-battle.js
    fills in for itself when a real operation is generated. */
 s.campaign={fielded:[{id:'c1',unit:s.units.indexOf(man)}],expenditure:{},state:null,
  helped:new Set(),bonds:{},sections:[],startedWith:1,brokeOff:false,culminatingSince:0};
 const before=s.campaignOutcome().soldiers[0];
 assert.equal(before.state,'WOUNDED','a wounded man was not reported as wounded');
 const started=s.starCasualty(man);
 assert(started.ok);
 const task=started.task;
 /* Stabilise and recover him the way the task would. */
 task.state='STABILISING';task.stabiliseAt=-1e6;
 s.extractionStabilise(task,task.team.map(id=>s.entity(id)).filter(u=>u&&u.alive),man,1/30);
 s.recoverCasualty(task,man,s.extractionDetachments()[0]);
 const after=s.campaignOutcome().soldiers[0];
 assert.equal(after.state,'WOUNDED','an extracted man is not on the roster as wounded');
 assert.equal(after.extracted,true,'the roster is not told he was extracted');
 assert.notEqual(after.state,'DEAD','an extracted man was reported dead');
 /* And what the detachment did to him shows in the severity, because the campaign reads the
    wound records rather than a flag. */
 assert(after.wounds.length,'he arrived with no wounds at all');
});

test('Operators are the planner’s business and nobody else’s',()=>{
 const s=field(8282);
 run(s,2);
 const man=casualty(s,.5);
 const task=s.starCasualty(man).task;
 run(s,6);
 for(const id of task.team){
  const op=s.entity(id);
  if(!op||!op.alive)continue;
  assert(op.manual,'an operator can be taken over by the tactical planner');
  assert(op.covert,'an operator is not covert');
  assert.equal(op.squad,task.detachment,'an operator was posted into an ordinary section');
 }
 /* And when the task closes they leave with it rather than standing about — by walking back the way
    they came, or getting back into the vehicle that brought them, not by vanishing where they stand
    (Boarding 2.9). */
 s.closeTask(task,'ABORTED','testing');
 const going=task.team.map(id=>s.entity(id)).filter(op=>op&&op.alive&&!op.incapacitated);
 for(const op of going)assert(op.exfil||op.mounted,'an operator was left standing about when his detachment went home');
 const from=going.map(op=>({x:op.x,y:op.y}));
 run(s,90);
 going.forEach((op,i)=>{
  if(!op.alive||op.incapacitated||op.dead)return;
  assert(op.mounted||op.extractedOff||op.editorRemoved||Math.abs(op.x-op.exfil.edge.x)<Math.abs(from[i].x-op.exfil.edge.x)-10,
   'an operator is not making his way off the field after his detachment went home');
 });
});

/* ---- and the transport that gets a detachment, or anybody else, anywhere ---------------------- */

test('A district operation has its own transport rather than a coin flip',()=>{
 const count=(mode,transport,runs)=>{
  let ops=0,withMule=0,mules=0,jackals=0,recce=0;
  for(let seed=1;seed<=runs;seed++){
   field(seed*37,{mode,transport,armour:'carriers'});
   const s=new S(seed*37);
   const mine=s.vehicles.filter(v=>v.team===0&&!v.editorRemoved);
   const m=mine.filter(v=>v.vehicleClass==='utility').length;
   ops++;if(m)withMule++;
   mules+=m;
   jackals+=mine.filter(v=>v.vehicleClass==='guntruck').length;
   recce+=mine.filter(v=>v.vehicleClass==='recce').length;
  }
  return{ops,withMule,mules,jackals,recce};
 };
 /* District Control is the tactical operation, and a company fighting for a district arrives
    in its own transport. Every one of them has a Mule. */
 const district=count('skirmish','seeded',40);
 assert.equal(district.withMule,district.ops,
  'only '+district.withMule+' of '+district.ops+' district operations had a utility vehicle');
 /* What varies is how much more than one there is, which is the part worth varying. */
 assert(district.mules>district.ops,'every district operation fielded exactly one Mule');
 assert(district.jackals>0&&district.jackals<district.ops,
  'the gun truck is either never there or always there: '+district.jackals);
 assert(district.recce<district.ops,'a reconnaissance vehicle turned up every time');
 /* And the player can still say no, and the modes that budget their own force are untouched. */
 assert.equal(count('skirmish','none',10).mules,0,'a setting of none still fielded transport');
 assert.equal(count('economy','seeded',8).mules,0,
  'the economy mode was handed free vehicles it has to pay for');
 const full=count('skirmish','full',8);
 assert.equal(full.mules,full.ops*2,'the full setting did not field two Mules a side');
 assert.equal(full.jackals,full.ops,'the full setting did not field a Jackal');
 /* Empty, so the player can actually put his own men in them. */
 field(999,{mode:'skirmish',transport:'seeded',armour:'carriers'});
 const s=new S(999);
 const mule=s.vehicles.find(v=>v.team===0&&v.vehicleClass==='utility');
 assert(mule,'no Mule in a district operation');
 const aboard=(s.occupantsOf?s.occupantsOf(mule):[]).filter(Boolean).length;
 assert.equal(aboard,0,'a Mule arrived with '+aboard+' men in it nobody asked for');
});

console.log(n+' depot, recovery and transport checks passed');
