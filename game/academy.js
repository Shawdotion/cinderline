/* GENERATED from src/academy.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The depot. Where a replacement comes from, and what happened to him before he arrived.

   A replacement used to be four lines of arithmetic. `makeSoldier`, a service history of
   nought to fourteen months, a training number derived from it, and `shortestRole(c)` — the
   role the company was most short of, handed to him at the door. He had never done anything.
   Nobody had ever measured him at anything. The campaign's hardest rule is that the draft is
   finite, and the draft was a counter that went down.

   This is the other end of that counter: a training establishment that the men in the depot
   physically pass through, and which is entitled to tell some of them that they are not going
   to make it.

   Four things follow from that, and they are the whole design:

   1. THE COURSE MEASURES WHAT THE SIMULATION ALREADY COUNTS. There is no academy score and no
      training ladder. The skills are the seven in experience.js — marksmanship, weapon
      handling, target acquisition, observation, fire discipline, fieldcraft and composure —
      because those are the numbers that decide what a man does on the ground. A candidate who
      shot badly at the depot is a man who shoots badly in the street, and it is the same
      number in both places. Everything else here is presentation of that.

   2. WHAT HE IS MEASURED AT DECIDES WHAT HE IS FOR. He is not assigned the role the company is
      short of. He is streamed on what he actually did over twelve weeks: the man who shot
      three point-two centimetre groups at a hundred metres and sat still in the stalk goes to
      the marksmen, the man who could not shoot but wrote the best appreciation on the course
      goes to the orderly room, and there is a stream for each of those and nine others. No
      stream is better than another — a clerk with an eleven per cent range score genuinely
      cannot shoot, and that is the cost of him.

   3. THE COURSE COSTS MEN. Candidates come out of the draft, which does not refill. A man
      discharged in week two is a man the theatre gave you and you gave back, and he is gone.
      That makes the STANDARD a real decision with a real price: hold it exacting and you post
      fewer, better men; hold it urgent and the company is at strength by Tuesday with people
      in it who are not ready. Neither is correct. That is the point of it being a decision.

   4. FAILURE IS NOT ONE THING. A man can be discharged, returned to unit, backsquadded onto
      the next course with everything he has already been measured at intact, injured off,
      or withdraw of his own accord in week one because he has worked out that this is not
      what he thought it was. Five different endings, and four of them are not "he died".

   On top of the course sits SELECTION, which is a different animal: a short, deliberately
   attritional cadre that a handful of the best are invited to attempt and most of them fail.
   What comes off the other end is the special forces detachment, and extraction.js is what
   that detachment is for — so the men who go into a battlefield to get a starred casualty out
   are men you watched pass or fail a stalk in week fourteen, by name.

   Nothing in this file is a claim about any real selection course, any real syllabus or any
   real organisation. The phases, the events and the figures are a gameplay model chosen so
   that a replacement has a history, and so that the history is made of things the player can
   watch happen and disagree with. It is pure state and pure functions over it: no rendering,
   no DOM, no simulation. academy-ui.js draws it. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const round=(v     ,n     )=>Math.round(v*Math.pow(10,n))/Math.pow(10,n);

/* ---- the syllabus -----------------------------------------------------------------------

   Five phases and a board. Weeks are depot weeks and one campaign operation — a battle or a
   week spent holding the line — is one of them, which is what makes the depot run in the same
   time as everything else rather than in a menu. */
const PHASES=[
 {key:'selection',label:'Selection',weeks:2,
  note:'Fitness, medical and aptitude. The cut that removes the men who should not be here.',
  cut:.16},
 {key:'basic',label:'Basic training',weeks:4,
  note:'Drill, weapon handling, the range, first aid, and the tests that go with them.',
  cut:.09},
 {key:'field',label:'Field training',weeks:4,
  note:'Ground, navigation, section battle drill, engineering tasks and the competitions.',
  cut:.07},
 {key:'trade',label:'Trade training',weeks:3,
  note:'Streamed. What he is going to be, taught by somebody who is one.',
  cut:.03},
 {key:'board',label:'The board',weeks:1,
  note:'Results, postings, and the parade nobody admits they care about.',
  cut:0}
];

/* ---- what the course does to a man, week by week -----------------------------------------

   Every event names the skills it measures. That is not decoration: the measurement it
   produces is written into those skills and nowhere else, so an event that tests nothing
   changes nothing, and a course whose range days were cancelled produces men who have not
   been measured at shooting.

   `figures` is what the event prints. It is the reason this file exists rather than a
   `pass(rng)` function — "he passed" is not watchable and "nineteen of twenty-eight, an
   eleven centimetre group, thirty-first of forty" is. */
const EVENTS=[
 /* -- selection -- */
 {key:'medical',phase:'selection',week:1,kind:'admin',label:'Medical and documentation',
  tests:[],note:'Eyes, ears, teeth, and whether he told the truth on the form.'},
 {key:'beep',phase:'selection',week:1,kind:'physical',label:'Fitness assessment',
  tests:['composure'],weight:.3,note:'Shuttles to a tape until the tape wins.',
  physical:1.2},
 {key:'aptitude',phase:'selection',week:1,kind:'test',label:'Aptitude test',
  tests:['observation','discipline'],weight:.5,
  note:'Sat down, two hours, papers face down until told. The first thing anybody measures.'},
 {key:'march-8',phase:'selection',week:2,kind:'physical',label:'Eight kilometre march',
  tests:['composure'],weight:.6,note:'Twenty-five kilos and a time nobody is told in advance.',
  physical:1.4,distance:8,injury:.05},
 {key:'interview',phase:'selection',week:2,kind:'leadership',label:'Selection interview',
  tests:['composure'],weight:.4,note:'Three officers and a table. Why are you here.'},

 /* -- basic -- */
 {key:'drill',phase:'basic',week:3,kind:'test',label:'Drill and turnout',
  tests:['discipline'],weight:.5,note:'The part everybody outside thinks the whole thing is.'},
 {key:'handling',phase:'basic',week:3,kind:'test',label:'Weapon handling test',
  tests:['handling'],weight:1.1,
  note:'Load, unload, make safe, stoppage drills, blindfold. Failed is failed and repeated.'},
 {key:'range-grouping',phase:'basic',week:4,kind:'range',label:'Grouping practice',
  tests:['marksmanship','handling'],weight:1,rounds:20,range:100,
  note:'Five rounds, four groups, measured with a rule. Consistency before accuracy.'},
 {key:'firstaid',phase:'basic',week:4,kind:'test',label:'Battlefield first aid',
  tests:['discipline','composure'],weight:.7,
  note:'Catastrophic haemorrhage first, and a tourniquet on in under thirty seconds.'},
 {key:'range-app',phase:'basic',week:5,kind:'range',label:'Application of fire',
  tests:['marksmanship','acquisition'],weight:1.3,rounds:40,range:200,
  note:'Falling plates at a hundred to three hundred, on a whistle, against the clock.'},
 {key:'lap',phase:'basic',week:5,kind:'physical',label:'Depot laps',
  tests:['composure'],weight:.4,note:'Four kilometres round the perimeter, every morning, and '+
  'twice on the mornings after somebody is caught out of bounds.',physical:1,distance:4},
 {key:'written-tactics',phase:'basic',week:6,kind:'test',label:'Written: minor tactics',
  tests:['observation','discipline'],weight:.9,
  note:'A sketch map, a scenario and ninety minutes. Handwriting counts for nothing and is '+
  'commented on anyway.'},
 {key:'range-night',phase:'basic',week:6,kind:'range',label:'Night firing',
  tests:['marksmanship','acquisition','composure'],weight:1.1,rounds:30,range:100,night:true,
  note:'Same targets, no light. Half the course discovers what their groups actually are.'},

 /* -- field -- */
 {key:'navex',phase:'field',week:7,kind:'field',label:'Navigation exercise',
  tests:['fieldcraft','observation'],weight:1,note:'Six points, forty kilometres, alone, '+
  'and the ones who get it wrong get it very wrong.',physical:1.3,injury:.06},
 {key:'stalk',phase:'field',week:7,kind:'field',label:'The stalk',
  tests:['fieldcraft','observation','discipline'],weight:1.2,
  note:'Nine hundred metres onto a pair of binoculars. Seen is failed, and most are seen.'},
 {key:'section-attack',phase:'field',week:8,kind:'leadership',label:'Section battle drill',
  tests:['discipline','composure','acquisition'],weight:1,
  note:'Everybody gets the section for one attack. What he does with it is written down.'},
 {key:'bridging',phase:'field',week:8,kind:'engineering',label:'Bridging task',
  tests:['fieldcraft','discipline'],weight:.9,
  note:'A nine metre gap, a stack of timber, four men and a clock. It either takes weight or '+
  'it does not.'},
 {key:'revet',phase:'field',week:9,kind:'engineering',label:'Field defences',
  tests:['fieldcraft'],weight:.7,note:'Dig, revet, wire and overhead cover, to a standard, '+
  'in the rain, which is the only way it is ever done.'},
 {key:'live-pairs',phase:'field',week:9,kind:'range',label:'Live pairs fire and movement',
  tests:['marksmanship','handling','composure','discipline'],weight:1.4,rounds:60,range:150,
  note:'Two men, live rounds, moving. The first time most of them are frightened of '+
  'themselves rather than of the enemy.',injury:.03},
 {key:'competition',phase:'field',week:10,kind:'competition',label:'The depot competition',
  tests:['marksmanship','fieldcraft','composure','acquisition'],weight:1.2,
  note:'Syndicate against syndicate over two days, and an individual match inside it. The '+
  'only thing on this course anybody talks about afterwards.'},

 /* -- trade -- */
 {key:'trade-1',phase:'trade',week:11,kind:'trade',label:'Trade training, first week',
  tests:[],weight:1,note:'Streamed. Everybody is now being taught a different thing.'},
 {key:'trade-2',phase:'trade',week:12,kind:'trade',label:'Trade training, second week',
  tests:[],weight:1,note:'And assessed at it by somebody who does it for a living.'},
 {key:'final-ex',phase:'trade',week:13,kind:'field',label:'Final exercise',
  tests:['fieldcraft','composure','acquisition','discipline'],weight:1.5,
  note:'Five days. Everything at once, no sleep, and the staff stop helping.',
  physical:1.5,injury:.04},

 /* -- board -- */
 {key:'board',phase:'board',week:14,kind:'board',label:'The board and the parade',
  tests:[],note:'Results read out in the order they were earned.'}
];

/* ---- where a man goes ---------------------------------------------------------------------

   Eleven streams and two endings. `wants` is what the stream is looking for, weighted; `role`
   is what he is posted as, and it is one of the campaign's own establishment roles so that a
   graduate is an ordinary member of the roster and not a special case.

   `floor` is the thing that makes a stream honest. A marksman who cannot shoot is not a
   marksman however well he did at everything else, so a stream with a floor will not take a
   man who is below it at the thing the stream is actually for. That is what stops the board
   posting its best all-rounder to whichever stream happens to be empty. */
const STREAMS=[
 {key:'SF',role:'SCOUT',label:'Special forces selection',short:'SELECTION',
  wants:{fieldcraft:1.3,composure:1.2,marksmanship:1,discipline:1,observation:1,physical:1.4},
  floor:{fieldcraft:.52,composure:.48,physical:.52},cap:.12,minFit:.58,invite:.58,
  note:'Invited to attempt selection. Most of them will not pass it.'},
 {key:'MARKSMAN',role:'MARKSMAN',label:'Marksman',short:'MARKSMAN',
  wants:{marksmanship:2.2,observation:1.2,discipline:1,composure:.8},
  floor:{marksmanship:.6},cap:.1,minFit:.62,
  note:'Shoots better than the course and sits still longer than the course.'},
 {key:'MG',role:'MG',label:'Machine gunner',short:'GUN',
  wants:{handling:1.6,discipline:1.5,physical:1.2,composure:.8},
  floor:{handling:.5,physical:.5},cap:.18,minFit:.58,
  note:'The gun is heavy, the belts are heavier, and the discipline is the whole trade.'},
 {key:'OFFICER',role:'RIFLE',label:'Officer cadet',short:'OFFICER',
  wants:{leadership:2.4,written:1.4,composure:1.2,discipline:.8},
  floor:{leadership:.6,written:.5},cap:.08,minFit:.68,commission:true,
  note:'Recommended for commissioning. Goes away again for longer than this course was.'},
 {key:'NCO',role:'RIFLE',label:'Junior command cadre',short:'COMMAND',
  wants:{leadership:1.8,discipline:1.3,composure:1.1,fieldcraft:.8},
  floor:{leadership:.52},cap:.14,minFit:.62,command:true,
  note:'Will hold a section. Not because he is the best shot in it.'},
 {key:'ENGINEER',role:'ENGINEER',label:'Pioneer',short:'PIONEER',
  wants:{engineering:2,fieldcraft:1.2,written:.8,physical:1},
  floor:{engineering:.52},cap:.14,minFit:.6,
  note:'Turns stores into positions, which is most of what holding ground actually is.'},
 {key:'MEDIC',role:'MEDIC',label:'Medical assistant',short:'MEDIC',
  wants:{written:1.5,composure:1.8,discipline:1.1},
  floor:{composure:.55,written:.45},cap:.12,minFit:.6,
  note:'Works with his hands while being shot at, which is a different skill from being brave.'},
 {key:'SCOUT',role:'SCOUT',label:'Scout',short:'SCOUT',
  wants:{fieldcraft:1.9,observation:1.7,physical:1.1,discipline:.7},
  floor:{fieldcraft:.55,observation:.5},cap:.12,minFit:.61,
  note:'Goes forward alone and comes back with something worth having.'},
 {key:'AT',role:'AT',label:'Anti-armour',short:'ANTI-ARMOUR',
  wants:{handling:1.4,composure:1.6,acquisition:1.2,discipline:1},
  floor:{composure:.52},cap:.1,minFit:.6,
  note:'Waits for a tank to get close enough. The composure figure is not decoration.'},
 {key:'STAFF',role:'SUPPLY',label:'Orderly room and stores',short:'STAFF',
  wants:{written:2.4,discipline:1.4,observation:.8},
  floor:{written:.55},cap:.08,minFit:.65,rear:true,
  note:'The company runs on paper and somebody has to be good at it. Usually somebody who '+
  'was not going to be much use in a section, and everybody knows it.'},
 {key:'RESEARCH',role:'SUPPLY',label:'Technical and analytical',short:'TECHNICAL',
  wants:{written:2.6,observation:2,discipline:1},
  floor:{written:.7,observation:.58},cap:.05,minFit:.7,rear:true,
  note:'Ballistics, signals traffic and the ammunition returns. Rarely leaves the compound '+
  'and changes more battles than he attends.'},
 {key:'RIFLE',role:'RIFLE',label:'Rifleman',short:'RIFLE',
  wants:{},floor:{},cap:1,
  note:'What the company is made of, and what most of a course is for.'}
];

const ACADEMY     ={
 PHASES,EVENTS,STREAMS,
 /* The pipeline. Courses overlap, because a depot that runs one course at a time produces
    nobody for three months and then fourteen men at once.

    A course is sized to the draft rather than to a constant, and that is the single most
    important number in this file: the depot cannot train men the theatre has not sent, so as
    the campaign eats the manpower pool the courses get smaller and then stop forming, and the
    player watches it happen a month before it reaches the company. */
 intakeEvery:4,                 // depot weeks between one course forming and the next
 /* Build-up 4.8: the draft is a follow-on now, coming forward a few men a week for the war
    (buildup.js), and a course capped at fourteen could not train it as fast as it came: up to the
    size of a founding course, and most of who is waiting. */
 intakeShare:.6,                // of the draft waiting in the pool
 intakeSize:[4,24],             // and never outside this
 /* Below this, a course does not form at all. Four men is not a course, it is four men
    standing on a square, and a depot that runs one anyway is a depot producing a trickle of
    candidates who never compete against anybody. When the theatre has stopped sending people
    the right thing for the depot to do is to say so. */
 minimumCourse:4,
 /* How much of the draft the courses already running at the raise may account for. */
 preseedShare:.62,
 /* Standards. The one lever, and it costs what it gives.

    `boardAt` is the week the board sits. An urgent course sits it three weeks early, which
    does not make the men worse by fiat — it means the trade phase and the final exercise
    never happen to them, and everything downstream of that follows from the events they did
    not attend. */
 standards:{
  exacting:{key:'exacting',label:'Exacting',cut:1.55,gain:1.1,boardAt:14,
   note:'Fewer men, and the ones who arrive are ready. The draft pays for it.'},
  normal:{key:'normal',label:'The standard',cut:1,gain:1,boardAt:14,
   note:'The course as it is written.'},
  urgent:{key:'urgent',label:'Urgent',cut:.5,gain:1,boardAt:11,
   note:'Boards three weeks early, so nobody gets trade training and nobody does the final '+
   'exercise. The company is at strength on Tuesday with men in it who have never been '+
   'assessed at the job they are about to be given.'}
 },
 /* Failure, and its five endings. */
 backsquadAt:.42,               // how much of a cut is given another attempt rather than sent away
 voluntaryWithdrawal:.045,      // per phase, a man decides this is not for him
 maxAttempts:2,
 /* How fast a measurement converges on what the man can actually do. An early range day is
    mostly noise; by the fourth one you are looking at him rather than at the day. */
 confidenceGain:.34,
 /* Special forces selection, which is not the course and is not scored like it. */
 selection:{weeks:4,passRate:.22,label:'Cadre'},
 version:1
};
C.academyModel=ACADEMY;

function rngFrom(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const pick=(r     ,list     )=>list[Math.floor(r()*list.length)%list.length];
/* A normal-ish draw, because every figure in this file is a measurement of a person and
   people are not uniformly distributed. Three uniforms is close enough and costs nothing. */
const bell=(r     )=>(r()+r()+r())/3;

const NAMES=(typeof globalThis!=='undefined'&&globalThis.CinderNames)||
 (typeof require!=='undefined'?(()=>{try{return require('./names.js');}catch(e){return null;}})():null)||
 {FIRST:['Casey','Riley','Avery','Ellis'],LAST:['Foster','Ward','Singh','Hayes'],
  fullName(r     ){return this.FIRST[Math.floor(r()*this.FIRST.length)]+' '+
   this.LAST[Math.floor(r()*this.LAST.length)];}};

const SKILL_KEYS=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];
/* The four things the course measures that are not one of the seven skills. They are not
   skills because the simulation does not use them to fire a rifle — they decide where a man
   is POSTED and then they stop existing, which is exactly what an assessment is. */
const TRAIT_KEYS=['physical','written','leadership','engineering'];

/* ---- the staff ----------------------------------------------------------------------------

   An instructor is not a quality multiplier. He has a temperament, the temperament decides
   which way his marking errs, and erring either way costs something: a hard marker discharges
   men who would have been adequate, and a generous one posts men who are not. */
const INSTRUCTORS=[
 {key:'hard',label:'Hard marker',bias:-.06,cut:1.22,
  tell:'Marks low and stands by it. His courses are small and nobody argues with the men on them.'},
 {key:'fair',label:'Straight',bias:0,cut:1,
  tell:'Marks what he sees. The least interesting thing to say about an instructor and the '+
  'hardest to find.'},
 {key:'generous',label:'Gives the benefit',bias:.055,cut:.82,
  tell:'Sees what a man could be. Half of them prove him right and the company carries the '+
  'other half.'},
 {key:'technical',label:'Technical',bias:.02,cut:1.05,skew:{handling:.07,marksmanship:.05},
  tell:'Runs the best weapon handling on the depot and a very ordinary field phase.'},
 {key:'field',label:'Field soldier',bias:.02,cut:1.05,skew:{fieldcraft:.08,observation:.05},
  tell:'Twenty years of it. Teaches ground better than anybody and cannot teach paperwork.'}
];

/* ---- creating and loading ----------------------------------------------------------------- */

function ensure(c     ){
 if(c.academy&&c.academy.version===ACADEMY.version)return c.academy;
 const r=rngFrom((c.seed^0x7ac0)>>>0);
 const a=c.academy&&c.academy.intakes?c.academy:{
  version:ACADEMY.version,
  week:0,serial:0,
  standard:'normal',
  intakes:[],posting:[],history:[],log:[],
  /* What the depot has learned about itself: how many it has taken, how many it has posted
     and where they went. It is a record, not a score. */
  tally:{taken:0,posted:0,discharged:0,backsquadded:0,injured:0,withdrew:0,streams:{}},
  staff:[],
  cadre:null
 };
 a.version=ACADEMY.version;
 a.intakes??=[];a.posting??=[];a.history??=[];a.log??=[];
 a.tally??={taken:0,posted:0,discharged:0,backsquadded:0,injured:0,withdrew:0,streams:{}};
 if(!a.staff||!a.staff.length){
  a.staff=[];
  const taken=new Set();
  for(const phase of PHASES){
   if(phase.key==='board')continue;
   const t=INSTRUCTORS[Math.floor(r()*INSTRUCTORS.length)];
   a.staff.push({phase:phase.key,name:(NAMES.fullNameFor?NAMES.fullNameFor(NAMES.cultureOf(c),r,taken):NAMES.fullName(r,taken)),rank:r()<.3?'WO2':'SGT',
    ...t});
  }
 }
 c.academy=a;
 foundDetachments(c,a,rngFrom((c.seed^0x5f10)>>>0));
 /* Nothing is made up (Field Kit 3.1). The depot used to begin the campaign already running three courses,
    the oldest thirteen weeks in, their weeks "before we arrived" written as results nobody saw — and so
    the first replacements the company got were men whose range days and exercises had never happened.
    A depot starts when the formation does: the founding course, if the company is raised through it, and
    the first recruit course on the cycle. Every man who comes out of it has done every week of it, here,
    and every range day and exercise on his record was fired or fought. It takes the time it takes.
    What a depot does on the day it opens is form its first course: from week one, now. (A formation
    being raised through the depot is on its founding course instead, and the recruit courses form on the
    cycle behind it.) */
 if(!a.intakes.length&&!a.history.length&&!a.opened){
  a.opened=true;
  if(!(c.founding&&c.founding.state!=='RAISED'))formIntake(c,rngFrom((c.seed^0x51a7)>>>0),1);
 }
 return a;
}

/* ---- a candidate --------------------------------------------------------------------------

   `aptitude` is what he can do and nobody knows it, including him. `measured` is what the
   depot has observed, and it starts at a guess and converges. The gap between the two is the
   reason a course is fourteen weeks rather than an afternoon. */
function makeCandidate(c     ,a     ,r     ,taken     ,prior     ){
 if(prior){
  /* A backsquadded man keeps everything. That is the whole point of being given another go:
     he is not starting again, he is finishing. */
  return{...prior,attempt:(prior.attempt||1)+1,state:'TRAINING',stream:null,reaction:null,
   points:0,note:'Backsquadded from '+prior.course+'. Second attempt.',
   record:prior.record.slice(-6)};
 }
 const aptitude     ={},measured     ={},confidence     ={};
 for(const k of SKILL_KEYS){
  aptitude[k]=clamp(.18+bell(r)*.66,.06,.92);
  measured[k]=.3;confidence[k]=0;
 }
 for(const k of TRAIT_KEYS){
  aptitude[k]=clamp(.15+bell(r)*.7,.05,.95);
  measured[k]=.3;confidence[k]=0;
 }
 const months=Math.floor(r()*6);
 const cand={
  id:'a'+(++a.serial),
  name:(NAMES.fullNameFor?NAMES.fullNameFor(NAMES.cultureOf(c),r,taken):NAMES.fullName(r,taken)),
  age:17+Math.floor(r()*11),
  serviceMonths:months,
  /* The same four temperament numbers people.js gives a soldier, drawn here so that a man's
     reaction to being told he has failed is his own rather than a stock sentence. */
  traits:{caution:.2+r()*.65,composure:.2+r()*.65,discipline:.2+r()*.65,empathy:.2+r()*.65},
  aptitude,measured,confidence,
  attempt:1,
  state:'TRAINING',
  stream:null,
  syndicate:null,
  points:0,
  record:[],
  reaction:null,
  note:null,
  course:null
 };
 /* What the depot is measuring is the man's talent (talent.js): half of each hidden aptitude is what his
    attributes make of that skill, so what the staff find out about him agrees with who he is, on the
    course and after it. Drawn from who he is, not from the depot's dice. */
 const T=root.CinderTalent;
 if(T){
  const t=T.make('cand:'+cand.id+':'+cand.name);
  for(const k of SKILL_KEYS)if(t.fit[k]!=null)aptitude[k]=clamp(aptitude[k]*.5+(.1+.8*t.fit[k])*.5,.06,.95);
  if(aptitude.physical!=null)aptitude.physical=clamp(aptitude.physical*.5+((t.attr.endurance+t.attr.strength+t.attr.speed)/3)*.5,.05,.97);
  if(aptitude.leadership!=null)aptitude.leadership=clamp(aptitude.leadership*.5+(t.attr.presence*.6+t.attr.wits*.2+t.attr.nerve*.2)*.5,.05,.97);
  if(aptitude.written!=null)aptitude.written=clamp(aptitude.written*.5+t.attr.wits*.5,.05,.97);
  if(aptitude.engineering!=null)aptitude.engineering=clamp(aptitude.engineering*.5+(t.attr.wits*.5+t.attr.hands*.5)*.5,.05,.97);
 }
 return cand;
}

/* One measurement. The observed figure is the man plus the day plus the instructor, and the
   observation is folded into what the depot believes about him by how much it already
   believes. A fourth range day moves the number much less than a first one, which is what
   confidence means. */
function observe(cand     ,key     ,r     ,day     ,bias     ){
 const truth=cand.aptitude[key]??.4;
 const noise=(bell(r)-.5)*(.34-clamp(cand.confidence[key]||0,0,1)*.18);
 const shown=clamp(truth+noise+(day||0)+(bias||0),.02,.99);
 const conf=clamp((cand.confidence[key]||0)+ACADEMY.confidenceGain,0,.95);
 cand.measured[key]=clamp((cand.measured[key]*(cand.confidence[key]||0)+shown)/((cand.confidence[key]||0)+1),.02,.99);
 cand.confidence[key]=conf;
 return shown;
}

/* ---- forming a course --------------------------------------------------------------------- */

const SYNDICATES=['RED','BLUE','GREEN','YELLOW'];

function formIntake(c     ,r     ,startWeek     ,size      ,opts      ){
 const a=c.academy;
 const founding=!!(opts&&opts.founding);
 /* Candidates come out of the draft. This is the only place in the campaign that spends it
    other than posting a man straight to the roster, and it is the reason a discharge costs
    something.

    The size is a share of what is left rather than a constant, so the last course of a long
    campaign is four men and the one after it does not form at all. */
 const want=size||clamp(Math.round((c.draft||0)*ACADEMY.intakeShare),
  ACADEMY.intakeSize[0],ACADEMY.intakeSize[1]);
 /* A founding course is the formation itself, enlisted for it: it is not drawn out of the draft,
    which is the pool behind the company rather than the company. */
 const fresh=founding?want:Math.max(0,Math.min(want,c.draft||0));
 /* Backsquadded men are already ours and do not come out of the draft again. Men waiting for
    a second attempt are taken first, because a man sitting in the depot between courses is
    the most wasteful thing in the establishment. */
 const returning=founding?[]:(a.backsquad||[]).splice(0,Math.max(2,Math.floor(want/3)));
 if(fresh+returning.length<ACADEMY.minimumCourse){
  /* Not enough for a course. Whoever was pulled out goes back to waiting, and the draft is
     not touched — the depot has not started anything it cannot run. */
  if(returning.length)a.backsquad.unshift(...returning);
  return null;
 }
 if(!founding)c.draft=Math.max(0,(c.draft||0)-fresh);
 a.tally.taken+=fresh;

 /* Numbered from a counter rather than from what is on the books: the history keeps only the last
    ten courses, and counting it gave the fifteenth course the fourteenth's number, and its id. */
 a.courseSerial??=Math.max(a.history.length+a.intakes.length,
  ...[...a.history,...a.intakes].map(x=>parseInt(String(x.id).slice(1),10)||0));
 const number=++a.courseSerial;
 const id='C'+number;
 const ORD=['1st','2nd','3rd','4th','5th','6th'];
 const intake     ={
  id,
  name:founding?'Founding Course, '+(ORD[(opts.platoon||1)-1]||opts.platoon+'th')+' Platoon':
   'No. '+number+' Recruit Course',
  founding,
  formed:a.week,
  week:startWeek||1,
  candidates:[],
  events:[],
  standard:a.standard,
  /* What the depot was told to do when this course formed. A course whose standing orders
     changed halfway through is a different thing from one that ran its whole length under
     them, and the board says which it was. */
  formedUnder:a.standard,
  state:'RUNNING',
  board:null,
  drawn:fresh,
  syndicates:SYNDICATES.map(name=>({name,points:0,members:[]}))
 };
 const taken=new Set(c.roster.map((m     )=>m.name));
 for(const other of a.intakes)for(const x of other.candidates)taken.add(x.name);
 for(const prior of returning)intake.candidates.push(makeCandidate(c,a,r,taken,prior));
 for(let i=0;i<fresh;i++)intake.candidates.push(makeCandidate(c,a,r,taken,null));
 intake.candidates.forEach((cand     ,i     )=>{
  cand.course=intake.name;
  if(founding)cand.founding=true;
  const syn     =intake.syndicates[i%intake.syndicates.length];
  cand.syndicate=syn.name;syn.members.push(cand.id);
 });
 a.intakes.push(intake);
 log(a,intake.name+' has formed: '+intake.candidates.length+' candidates'+
  (returning.length?', '+returning.length+' of them on a second attempt.':'.'));
 return intake;
}

/* ---- running an event ---------------------------------------------------------------------

   Each kind prints its own figures, because "he scored 0.62" is not something anybody has ever
   said about a range day. */
function runEvent(c     ,intake     ,ev     ,r     ){
 /* An event that is its own thing — a force-on-force exercise, an unannounced test the staff set
    one man — carries its own runner (academy-exercises.js), and returns the same record. */
 if(ev.run)return ev.run(c,intake,ev,r);
 const a=c.academy;
 const staff=a.staff.find((s     )=>s.phase===ev.phase)||{bias:0,cut:1,name:'The staff'};
 const std=ACADEMY.standards[intake.standard]||ACADEMY.standards.normal;
 /* One day, one set of conditions, applied to everybody on it. A wet range day is a wet range
    day for the whole course and that is why comparing two courses on raw figures is a mistake
    the board is written to avoid. */
 const day=(bell(r)-.5)*.14;
 const conditions=day<-.05?'Poor conditions.':day>.05?'A good day for it.':'';
 const live=intake.candidates.filter((x     )=>x.state==='TRAINING');
 const results=[];
 for(const cand of live){
  const skew=staff.skew&&ev.tests?ev.tests.reduce((t     ,k     )=>t+(staff.skew[k]||0),0):0;
  let score=0,n=0,figures     ={};
  for(const k of ev.tests||[]){score+=observe(cand,k,r,day,staff.bias+skew);n++;}
  /* The four assessment traits are measured by the kinds of event that measure them, which is
     how a man who cannot run ends up in the orderly room without anybody deciding to put him
     there. */
  if(ev.physical)figures.physicalShown=observe(cand,'physical',r,day*ev.physical,staff.bias);
  if(ev.kind==='test')figures.writtenShown=observe(cand,'written',r,day,staff.bias);
  if(ev.kind==='leadership')figures.leadershipShown=observe(cand,'leadership',r,day,staff.bias);
  if(ev.kind==='engineering')figures.engineeringShown=observe(cand,'engineering',r,day,staff.bias);
  if(ev.kind==='competition'){
   figures.physicalShown=observe(cand,'physical',r,day,staff.bias);
   figures.leadershipShown=observe(cand,'leadership',r,day,staff.bias);
  }
  const extra=[figures.physicalShown,figures.writtenShown,figures.leadershipShown,figures.engineeringShown]
   .filter(v=>v!==undefined);
  score=(score+extra.reduce((t,v)=>t+v,0))/Math.max(1,n+extra.length);
  const line=describe(ev,cand,score,figures,r);
  results.push({id:cand.id,name:cand.name,score:round(score,3),line,figures});
  cand.record.push({week:intake.week,event:ev.label,score:round(score,3),line});
  if(cand.record.length>28)cand.record.shift();
  /* Points towards the competition table. A syndicate is its people. */
  cand.points+=score*(ev.weight||.5);
  const syn=intake.syndicates.find((s     )=>s.name===cand.syndicate);
  if(syn)syn.points+=score*(ev.weight||.5);
 }
 results.sort((x,y)=>y.score-x.score);
 results.forEach((res     ,i)=>{
  res.place=i+1;
  const cand=live.find((x     )=>x.id===res.id);
  if(cand){
   res.line=res.line.replace('{place}',ordinal(i+1)+' of '+results.length);
   /* ...and on his own record, which was written before anybody knew where he came: it kept "{place}" for
      ever (The Wing 4.8). */
   const own=cand.record[cand.record.length-1];
   if(own&&own.line&&own.line.includes('{place}'))own.line=res.line;
  }
 });

 /* Injuries. A course hurts people, and a man injured in week nine has not failed — he has
    been unlucky, and the depot treats the two differently. */
 if(ev.injury)for(const cand of live){
  if(r()>=ev.injury*(1.25-cand.measured.physical*.5))continue;
  cand.state='INJURED';
  cand.note=injuryNote(r)+' on the '+ev.label.toLowerCase()+'.';
  a.tally.injured++;
  /* An injured man has not failed anything. He mends and joins a later course, keeping every
     figure the depot has already taken off him, which is why being hurt in week nine is
     expensive in time and not in career. */
  a.backsquad??=[];
  a.backsquad.push({...cand,course:intake.name,
   note:cand.note+' Returns to a later course when he is fit.'});
 }

 const record={key:ev.key,label:ev.label,week:intake.week,kind:ev.kind,phase:ev.phase,
  note:ev.note,conditions,instructor:staff.name,
  results,
  top:results[0]?results[0].name:null,
  bottom:results[results.length-1]?results[results.length-1].name:null};
 intake.events.push(record);
 if(intake.events.length>40)intake.events.shift();
 return record;
}

function ordinal(n     ){
 const s=['th','st','nd','rd'],v=n%100;
 return n+(s[(v-20)%10]||s[v]||s[0]);
}
function mmss(seconds     ){
 const m=Math.floor(seconds/60),s=Math.round(seconds%60);
 return m+':'+String(s).padStart(2,'0');
}
function injuryNote(r     ){
 return pick(r,['Stress fracture','Turned ankle','Torn shoulder','Knee, and it went again',
  'Heat casualty','Broke a wrist','Back, carrying','Cracked ribs']);
}

/* What the event prints. This is the part the player reads, so it is the figures and not the
   adjective: rounds, hits, centimetres, minutes and seconds, and where he came. */
function describe(ev     ,cand     ,score     ,figures     ,r     ){
 switch(ev.kind){
  case'range':{
   const rounds=ev.rounds||20;
   /* Hits scale with the score but never reach either end: nobody clears a plate rack cold
      and nobody misses a hundred-metre target with every round he owns. */
   const hitRate=clamp(score*.86+(ev.night?-.16:0)+.07,.04,.97);
   const hits=Math.round(rounds*hitRate);
   /* The percentage is taken off the hits, not off the rate they came from. Printing the rate
      put "19 hits (68%)" on a twenty-eight round practice, which is a detail sheet that does
      not add up — and a figure the player cannot check is a figure he cannot trust. */
   const share=Math.round(hits/rounds*100);
   /* Group size at the practice's own distance. A tighter group is a smaller number, so this
      runs the other way from everything else on the page and is labelled. */
   const group=round(clamp((1-score)*13+1.4+(bell(r)-.5)*2.2,1.1,26)*(ev.range/100),1);
   return rounds+' rounds, '+hits+' hits ('+share+'%), '+
    group+' cm group at '+ev.range+' m'+(ev.night?', in the dark':'')+' — {place}';
  }
  case'physical':{
   const km=ev.distance||2.4;
   /* Pace band: a fast man on eight kilometres with weight is near seven minutes and a slow
      one is over eleven, which is the spread a course actually produces. */
   const pace=11.4-score*4.4+(bell(r)-.5)*.9;
   const total=pace*km*60;
   return km+' km in '+mmss(total)+' ('+mmss(pace*60)+'/km) — {place}';
  }
  case'test':{
   const mark=Math.round(clamp(score*82+12+(bell(r)-.5)*14,3,99));
   return mark+' / 100'+(mark<40?' — failed, to be done again':mark>88?' — distinction':'')+
    ' — {place}';
  }
  case'engineering':{
   const minutes=clamp(46-score*24+(bell(r)-.5)*9,12,70);
   const held=score>.42||r()<score+.2;
   return 'Built in '+mmss(minutes*60)+'; '+(held?'it took weight':'it failed under load')+
    ' — {place}';
  }
  case'field':{
   if(ev.key==='stalk'){
    const seen=score<.58+ (bell(r)-.5)*.2;
    const metres=Math.round(clamp(320-score*230+(bell(r)-.5)*90,42,420));
    return seen?'Seen at '+metres+' m — failed the stalk':
     'Closed to '+metres+' m unseen, shot taken and the marker found — passed';
   }
   const points=Math.round(clamp(score*6+.6,0,6));
   const hours=round(clamp(15-score*6+(bell(r)-.5)*3,5.5,22),1);
   return points+' of 6 points found in '+hours+' hours'+
    (points<4?' — insufficient':'')+' — {place}';
  }
  case'leadership':{
   const verdict=score>.74?'Command appointment carried; the section did what he told it.':
    score>.56?'Sound. Slow to give the orders and right when he gave them.':
    score>.38?'Adequate. Lost the plan when it was shot at.':
    'Did not command. Stood and watched his own section be told what to do by somebody else.';
   return verdict+' — {place}';
  }
  case'competition':{
   return 'Individual match: {place}';
  }
  case'admin':return 'Documented and passed fit.';
  case'trade':return 'Under trade instruction.';
  default:return '{place}';
 }
}

/* ---- the cut ------------------------------------------------------------------------------

   At the end of a phase the bottom of the course is removed. How much is removed is the
   phase's own figure, scaled by the standard being held and by who is marking it — which is
   why an exacting course under a hard marker in the selection phase can remove a quarter of
   the men who arrived. */
function cutPhase(c     ,intake     ,phase     ,r     ){
 const a=c.academy;
 const staff=a.staff.find((s     )=>s.phase===phase.key)||{cut:1,name:'The staff'};
 const std=ACADEMY.standards[intake.standard]||ACADEMY.standards.normal;
 let live=intake.candidates.filter((x     )=>x.state==='TRAINING');
 if(!live.length)return[];
 /* Voluntary withdrawal, once per phase. It is not a failure and it is not scored: a man has
    worked out something about himself that would have come out later and more expensively,
    and the depot would rather hear it now. */
 for(const cand of live){
  if(phase.key!=='selection'&&phase.key!=='basic')break;
  if(r()>=ACADEMY.voluntaryWithdrawal*(1.4-cand.traits.discipline))continue;
  cand.state='WITHDRAWN';
  cand.note='Withdrew of his own accord in week '+intake.week+'.';
  a.tally.withdrew++;
 }
 live=live.filter((x     )=>x.state==='TRAINING');
 if(!live.length)return[];
 const share=clamp(phase.cut*std.cut*staff.cut,0,.45);
 const n=Math.round(live.length*share);
 if(n<=0)return[];
 const ranked=live.slice().sort((x     ,y     )=>x.points-y.points);
 const gone=[];
 /* The pass mark is where the cut falls on this course, and a man is MARGINAL if he was
    within a tenth of it. That is what decides whether he is offered another attempt: near
    enough that another fourteen weeks would probably do it, rather than a roll. */
 const mark=ranked[Math.min(ranked.length-1,n)].points;
 for(const cand of ranked.slice(0,n)){
  const marginal=mark>0&&cand.points>=mark*.9;
  const again=cand.attempt<ACADEMY.maxAttempts&&(marginal||r()<ACADEMY.backsquadAt);
  if(again){
   cand.state='BACKSQUAD';
   cand.note='Removed in '+phase.label.toLowerCase()+' and offered another attempt.';
   a.backsquad??=[];a.backsquad.push({...cand,course:intake.name});
   a.tally.backsquadded++;
  }else{
   cand.state='DISCHARGED';
   cand.note=cand.attempt>1?'Failed '+phase.label.toLowerCase()+' on his second attempt.':
    'Discharged in '+phase.label.toLowerCase()+'.';
   a.tally.discharged++;
  }
  gone.push(cand);
 }
 if(gone.length)log(a,intake.name+': '+gone.length+' removed at the end of '+
  phase.label.toLowerCase()+' ('+gone.filter(g=>g.state==='BACKSQUAD').length+' backsquadded).');
 return gone;
}

/* ---- the board ----------------------------------------------------------------------------

   Where every man on the course is posted, decided by what he was measured at. The streams
   are taken in order and each has a cap, so the board cannot post nine marksmen; and each has
   a floor, so it cannot post a marksman who cannot shoot. What is left is the rifle company,
   which is not a consolation — it is what the company is made of. */
/* The same fit without the floor: how well he suits a trade even when he does not meet its standard. */
/* What the staff have seen of him that the figures do not say — how he did when it was a fight, what
   they have been watching him for — as a small weight on the streams it bears on. It decides between
   men who meet a stream's standard; it never lifts a man over it, because the standard is the figures. */
const recommended=(cand     ,stream     )=>(cand.recommend&&cand.recommend[stream.key])||0;
function rawFit(cand     ,stream     ){
 const m=cand.measured,wants     =Object.entries(stream.wants||{});
 if(!wants.length)return .3;
 let total=0,weight=0;
 for(const [k,w] of wants){total+=(m[k]||0)*w;weight+=w;}
 return total/weight;
}
/* The order the board settles claims in: the figures, and then what the staff know. */
function rankFor(cand     ,stream     ){const fit=fitFor(cand,stream);return fit<0?fit:fit+recommended(cand,stream);}
function fitFor(cand     ,stream     ){
 const m=cand.measured;
 for(const [k,v] of (Object.entries(stream.floor||{})       ))if((m[k]||0)<v)return -1;
 const wants     =Object.entries(stream.wants||{});
 if(!wants.length)return .3;
 let total=0,weight=0;
 for(const [k,w] of wants){total+=(m[k]||0)*w;weight+=w;}
 return total/weight;
}

function holdBoard(c     ,intake     ,r     ){
 const a=c.academy;
 const std=ACADEMY.standards[intake.standard]||ACADEMY.standards.normal;
 const passed=intake.candidates.filter((x     )=>x.state==='TRAINING');
 const size=passed.length;
 const assigned=new Map();
 const counts     ={};
 /* Best fit first, across the whole course, so the strongest claim on a stream is settled
    before the weaker ones — otherwise the order the candidates happen to be in decides who
    gets the marksman's slot. */
 const claims=[];
 /* Selection is not a posting (The Wing 4.8, selection.js). It was a stream here, competing with the
    marksmen and the section commanders for the same man and capped at an eighth of the course with a
    minimum of one, so a course of eleven invited one man whatever it had — about three and a half a
    campaign, out of twenty-one who met its standard. A man is posted to his trade on the figures; if he
    also meets the selection standard, which is unchanged, he is invited to attempt it, below. */
 const wing=!!C.wingInvite;
 for(const cand of passed)for(const stream of STREAMS){
  if(stream.key==='RIFLE')continue;
  if(wing&&stream.key==='SF')continue;
  const fit=fitFor(cand,stream);
  if(fit<0)continue;
  /* Every stream has a standard as well as a cap. A course that produced no marksman
     produces no marksman: the slot is not filled with whoever came closest, because a
     marksman who cannot shoot is a rifleman with a telescope on his rifle. */
  if(fit<(stream.minFit||0))continue;
  claims.push({cand,stream,fit,rank:fit+recommended(cand,stream)});
 }
 claims.sort((x,y)=>y.rank-x.rank);
 for(const claim of claims){
  if(assigned.has(claim.cand.id))continue;
  const cap=Math.max(1,Math.round(size*claim.stream.cap));
  if((counts[claim.stream.key]||0)>=cap)continue;
  assigned.set(claim.cand.id,claim.stream);
  counts[claim.stream.key]=(counts[claim.stream.key]||0)+1;
 }
 const rifle=STREAMS.find(s=>s.key==='RIFLE');
 /* A founding course is raising a formation, and a formation has an establishment: it needs its
    gunners, its medics and its section commanders whether or not the course produced men who meet
    the standard for them. The ordinary board leaves a stream empty rather than fill it below the
    standard, which is right for a replacement and ruinous for a raising — a hard-marking staff
    could pass a whole company out as riflemen. So a founding board fills the trades the formation
    is short of from the best of what is left, by the same fit, and says on each man's record that
    he was posted below the standard. */
 const below=new Set();
 if(intake.founding){
  const share={MG:.14,AT:.09,MEDIC:.08,ENGINEER:.08,MARKSMAN:.06,SCOUT:.06,NCO:1/7};
  for(const [key,part] of Object.entries(share)){
   const stream=STREAMS.find(x=>x.key===key);if(!stream)continue;
   const want=Math.round(size*part)-(counts[key]||0);
   if(want<=0)continue;
   const pool=passed.filter((cand     )=>!assigned.has(cand.id)).map((cand     )=>({cand,fit:rawFit(cand,stream)+recommended(cand,stream)}))
    .sort((x     ,y     )=>y.fit-x.fit).slice(0,want);
   for(const {cand} of pool){assigned.set(cand.id,stream);counts[key]=(counts[key]||0)+1;below.add(cand.id);}
  }
 }
 for(const cand of passed)if(!assigned.has(cand.id))assigned.set(cand.id,rifle);
 /* Invited: everybody who meets the selection standard — the stream's own floor and fit, on what the depot
    has measured of him — whatever he was posted as. */
 const SFS=STREAMS.find(s=>s.key==='SF');
 if(wing&&SFS)for(const cand of passed)cand.invited=fitFor(cand,SFS)>=(SFS.minFit||0);

 /* The prizes. Both are read off the points table rather than awarded, and the syndicate one
    is the thing the course actually cares about. */
 const order=passed.slice().sort((x     ,y     )=>y.points-x.points);
 const best=order[0]||null;
 const syndicate=intake.syndicates.slice().sort((x     ,y     )=>y.points-x.points)[0]||null;

 for(const cand of passed){
  const stream=assigned.get(cand.id);
  cand.state='PASSED';
  cand.stream=stream.key;
  cand.streamLabel=stream.label;
  cand.role=stream.role;
  cand.commission=!!stream.commission;
  cand.belowStandard=below.has(cand.id);
  cand.command=!!stream.command;
  cand.rear=!!stream.rear;
  cand.place=order.indexOf(cand)+1;
  cand.standard=intake.formedUnder===intake.standard?intake.standard:'mixed';
  cand.reaction=reaction(cand,stream,cand.place,size,r);
  a.tally.streams[stream.key]=(a.tally.streams[stream.key]||0)+1;
  /* The gain: what the course itself is worth on top of what he came in with, scaled by the
     standard it was run to. An urgent course posts men who have been measured less and taught
     less, and both of those are in this number. */
  for(const k of SKILL_KEYS)cand.measured[k]=clamp(cand.measured[k]*std.gain,.05,.95);
 }
 /* Everybody who did not pass gets a reaction too. A course is the men who failed it as much
    as the men who did not, and a results screen that only lists the winners is a scoreboard. */
 for(const cand of intake.candidates){
  if(cand.state==='PASSED')continue;
  cand.reaction=reaction(cand,null,null,size,r);
 }

 const board={
  course:intake.name,
  week:intake.week,
  standard:intake.standard,
  /* True when the whole course ran under the standard it boarded at. */
  consistent:intake.formedUnder===intake.standard,
  started:intake.drawn+intake.candidates.filter((x     )=>x.attempt>1).length,
  passed:size,
  discharged:intake.candidates.filter((x     )=>x.state==='DISCHARGED').length,
  backsquadded:intake.candidates.filter((x     )=>x.state==='BACKSQUAD').length,
  injured:intake.candidates.filter((x     )=>x.state==='INJURED').length,
  withdrew:intake.candidates.filter((x     )=>x.state==='WITHDRAWN').length,
  invited:passed.filter((x     )=>x.invited).length,
  best:best?{id:best.id,name:best.name,points:round(best.points,2),
   stream:best.streamLabel}:null,
  syndicate:syndicate?{name:syndicate.name,points:round(syndicate.points,2)}:null,
  streams:Object.entries(counts).map(([key,n])=>({key,n,
   label:(STREAMS.find(s=>s.key===key)||{}).label||key}))
   .concat([{key:'RIFLE',n:passed.filter((x     )=>x.stream==='RIFLE').length,label:'Rifleman'}])
   .filter((x     )=>x.n>0)
   .sort((x     ,y     )=>y.n-x.n),
  roll:intake.candidates.map((cand     )=>({
   id:cand.id,name:cand.name,state:cand.state,stream:cand.streamLabel||null,invited:!!cand.invited,
   place:cand.place||null,points:round(cand.points,2),standard:cand.standard||null,
   note:cand.note,reaction:cand.reaction,
   measured:{...cand.measured}
  }))
 };
 intake.board=board;
 intake.state='FINISHED';
 a.tally.posted+=size;
 log(a,intake.name+' passed out: '+size+' posted, '+board.discharged+' discharged, '+
  board.backsquadded+' backsquadded.'+(best?' Top candidate '+best.name+'.':''));

 /* What the board pins on a man before he leaves (academy-classes.js): top of the class, best
    shot. He takes it with him. */
 for(const hook of BOARD_HOOKS)hook(c,intake,passed,order,board);
 /* Into the posting pool, which is what the roster draws on. Men invited to selection do not
    go to the company — they go to the cadre, and most of them come back. */
 for(const cand of passed){
  if(cand.stream==='SF'){inviteToSelection(c,cand,r);continue;}
  /* A founding course is the company: its men go onto the roll being raised, together, rather
     than into the queue of replacements. A founding man who meets the selection standard is NOTED, and
     goes ashore with his section: nobody leaves the company for selection until it is on the beach
     (selection.js), and then he may volunteer. */
  /* A recruit course's invited men go straight to the Wing: the direct entry armies run for men the depot
     has measured to its standard. The ones who come back are posted to the company in the trade the board
     gave them (selection.js). It was closed while selection was a roll most of them passed — about twenty a
     campaign went and a dozen were badged, most of them recruits the company never saw; walked as the hills
     are walked now, about one in five comes through it. */
  const founding=intake.founding&&c.founding&&c.founding.state==='TRAINING';
  if(cand.invited&&!founding&&C.wingInvite){C.wingInvite(c,cand);continue;}
  const s     =toSoldier(c,cand);
  if(cand.invited)s.academy.invited={week:a.week,course:intake.name};
  if(founding){c.founding.graduates.push(s);continue;}
  a.posting.push(s);
 }
 a.tally.invited=(a.tally.invited||0)+board.invited;
 return board;
}

/* A candidate becomes a member of the roster. His measured skills ARE his skills: there is no
   conversion and no bonus, which is the property that makes the whole course mean something. */
function toSoldier(c     ,cand     ){
 const skills     ={};
 for(const k of SKILL_KEYS)skills[k]=round(clamp(cand.measured[k],.05,.95),3);
 const training=round(clamp(SKILL_KEYS.reduce((t,k)=>t+skills[k],0)/SKILL_KEYS.length,.2,.92),3);
 return{
  /* A placeholder. `supply()` gives him a roster id at the moment he is posted, because until
     then he is not on the roll and two graduates waiting in the depot must not collide. */
  id:'depot:'+cand.id,
  name:cand.name,
  role:cand.role||'RIFLE',
  serviceMonths:cand.serviceMonths+4,
  training,
  skills,quirks:null,
  operations:0,kills:0,wounds:[],
  state:'FIT',outFor:0,decorations:(cand.honours||[]).map((h     )=>({...h})),
  /* What the depot said about him, carried on the record for ever. This is what makes a man
     posted in week nine different from the man posted beside him. */
  academy:{
   /* Which candidate he was, so that anything the depot adds to his record after he has gone (the
      cup, academy-classes.js) still finds him. */
   candidate:cand.id,
   course:cand.course,
   place:cand.place,
   of:cand.of||null,
   stream:cand.stream,
   streamLabel:cand.streamLabel,
   commission:!!cand.commission,
   command:!!cand.command,
   rear:!!cand.rear,
   attempt:cand.attempt,
   /* Which standing orders his course was run to, or 'mixed' if they changed under him. */
   standard:cand.standard||null,
   belowStandard:!!cand.belowStandard,
   syndicate:cand.syndicate||null,
   founding:!!cand.founding,
   assessed:{physical:round(cand.measured.physical,3),written:round(cand.measured.written,3),
    leadership:round(cand.measured.leadership,3),engineering:round(cand.measured.engineering,3)},
   record:cand.record.slice(-10),
   reaction:cand.reaction,
   /* How he did when it was a fight: bouts, wins, men he put out, times he was put out, and what
      the staff wrote down about him (academy-exercises.js). */
   exercises:cand.exercise?{...cand.exercise,standouts:(cand.exercise.standouts||[]).slice(-6)}:null,
   noticed:cand.watched?{since:cand.watched.since,why:cand.watched.why}:null
  }
 };
}

/* ---- how a man takes it -------------------------------------------------------------------

   Drawn from his own temperament and his own result, because a results day where everybody
   says the same thing is a results day nobody reads twice. */
function reaction(cand     ,stream     ,place     ,size     ,r     ){
 const t=cand.traits;
 if(cand.state==='DISCHARGED')return pick(r,t.composure>.6?
  ['Shook hands with the staff and went to pack. Said he would try somewhere else.',
   'Took it without a word. Asked, at the door, who had won the competition.',
   'Said he had known since week four and was glad somebody had finally said it.']:
  ['Argued. Was still arguing in the corridor.',
   'Did not look up. Someone else carried his kit out.',
   'Asked three times whether there was an appeal. There is not.']);
 if(cand.state==='BACKSQUAD')return pick(r,t.discipline>.55?
  ['Asked which course he joins and whether he can keep training with this one until it forms.',
   'Wrote down every point the staff made. Will be back.',
   'Said the second attempt is the one that counts and appeared to mean it.']:
  ['Took the offer and has not been seen on the running track since.',
   'Said yes, and everybody in the room heard him not mean it.',
   'Wanted to know whether backsquadding goes on the record. It does.']);
 if(cand.state==='INJURED')return pick(r,
  ['Went out on the medical and asked to be put on the next course from his bed.',
   'Furious. Not at anybody in particular.',
   'Took the news better than the staff who had to give it.']);
 if(cand.state==='WITHDRAWN')return pick(r,
  ['Said it was not what he expected and that he would rather say so now.',
   'Left quietly on a Sunday. Nobody talked him out of it and nobody tried very hard.',
   'Told the truth, which was that he had joined for a reason that had gone away.']);
 if(stream&&stream.key==='SF')return 'Invited to attempt selection. Said nothing at all.';
 if(cand.invited)return pick(r,cand.founding?
  ['Told he is noted for selection once the company is ashore. Asked what selection was.',
   'Noted for selection. Said he would think about it after the beach, which is the right order.',
   'Noted for selection, and pretended not to have heard.']:
  ['Invited to attempt selection. Said nothing at all.',
   'Invited to attempt selection, and asked when the next course starts.',
   'Invited to attempt selection. His instructor shook his hand and told him most do not pass.']);
 const top=place<=Math.max(1,Math.round(size*.15));
 if(top)return pick(r,t.composure>.55?
  ['Stood still through the whole of it and went straight back to cleaning his rifle.',
   'Embarrassed by the applause. Genuinely, not for effect.',
   'Said the syndicate had done it and pointed at three other men.']:
  ['Could not stop grinning and did not try.',
   'Rang home from the gate telephone before the parade had fallen out.',
   'Said he had been told at school that he would not amount to anything.']);
 if(stream&&stream.rear)return pick(r,
  ['Disappointed, and said so once. He wanted a section.',
   'Relieved, and did not say so.',
   'Asked whether a posting to the orderly room can be changed later. It can, and rarely is.']);
 return pick(r,
  ['Passed out in the middle of the course and is perfectly happy about it.',
   'Shook hands with his instructor, who told him he had been average and meant it kindly.',
   'Asked when he gets to the company, which is the only question he has asked in fourteen weeks.',
   'Spent the parade looking for somebody in the crowd who had not come.',
   'Said the range was the worst of it and that he still cannot shoot. He is right.']);
}

/* ---- special forces selection --------------------------------------------------------------

   Not the course and not scored like it. A handful are invited, a short brutal cadre runs, and
   most of them fail — and failing it is not a disgrace, it is the ordinary outcome, so a man
   who fails goes to the company in the trade he was second best fitted for rather than being
   thrown away. What passes becomes a named operator on a detachment, which is what
   extraction.js sends onto a battlefield for a starred casualty. */
function inviteToSelection(c     ,cand     ,r     ){
 const a=c.academy;
 a.cadre??={running:null,detachments:[],history:[]};
 a.cadre.running??={week:0,candidates:[]};
 a.cadre.running.candidates.push({...cand,cadreState:'ATTEMPTING'});
 log(a,cand.name+' has been invited to attempt selection.');
}

const DETACHMENT_NAMES=['HALYARD','CROWBAR','SANDPIPER','LONGSHORE','TINDER','KESTREL',
 'BRIDLE','MARLIN','WHETSTONE','OVERCAST'];

/* A detachment: four men, a name, a record, and a habit.

   `lean` is the habit — which way they reach first when the ground allows more than one
   answer. It is drawn once and then it is who they are, and because the record is kept per
   method as well as per detachment, a detachment that leans on the helicopter and keeps
   losing casualties in the air is a thing the player can read off the table and a thing the
   detachment itself eventually reads off it too. */
function makeDetachment(a     ,r     ,name      ){
 return{
  name:name||DETACHMENT_NAMES[(a.cadre.detachments||[]).length%DETACHMENT_NAMES.length],
  formed:a.week,operators:[],
  tasks:0,recovered:0,lost:0,compromised:0,
  methods:{foot:{used:0,recovered:0},vehicle:{used:0,recovered:0},air:{used:0,recovered:0}},
  lean:pick(r,['foot','vehicle','air'])
 };
}

/* The formation has no special forces of its own until its depot has put men through selection: the two
   detachments it used to be given at the raise had "passed selection before the campaign", which is to say
   nowhere (Field Kit 3.1). A campaign that already has them — an old save — keeps them. The generator is
   kept for scenes that need a detachment standing up for their own sake. */
                                             function foundDetachments(c     ,a     ){
 a.cadre??={running:null,detachments:[],history:[]};
}
function inventDetachments(c     ,a     ,r     ){
 a.cadre??={running:null,detachments:[],history:[]};
 if(a.cadre.detachments.length)return;
 const taken=new Set(c.roster.map((m     )=>m.name));
 for(let d=0;d<2;d++){
  const det     =makeDetachment(a,r,DETACHMENT_NAMES[d]);
  det.formed=0;det.founding=true;
  for(let i=0;i<4;i++){
   /* Selection takes the top of a course and then fails most of it, so an operator is a long
      way above the company average — and the numbers are still the same seven skills, so he
      is better at the things the simulation actually uses and at nothing else. */
   det.operators.push({
    id:'sf'+d+'-'+i,
    name:(NAMES.fullNameFor?NAMES.fullNameFor(NAMES.cultureOf(c),r,taken):NAMES.fullName(r,taken)),
    skills:SKILL_KEYS.reduce((o     ,k)=>(o[k]=round(clamp(.6+bell(r)*.3,.45,.95),3),o),{}),
    course:'Passed selection before the campaign',
    tasks:0,recovered:0
   });
  }
  a.cadre.detachments.push(det);
 }
}

function runCadre(c     ,r     ){
 const a=c.academy;
 if(!a.cadre||!a.cadre.running)return null;
 const cadre=a.cadre.running;
 cadre.week++;
 if(cadre.week<ACADEMY.selection.weeks)return null;
 const results=[];
 for(const cand of cadre.candidates){
  /* Selection is passed on what he is, not on what he can be taught, so it reads the
     APTITUDE rather than the measured figure: that is what four weeks of it is for. */
  const strength=(cand.aptitude.fieldcraft*1.3+cand.aptitude.composure*1.4+
   cand.aptitude.physical*1.3+cand.aptitude.discipline+cand.aptitude.observation)/6;
  const passed=strength>.58&&r()<clamp(strength*1.05,.1,.82);
  cand.cadreState=passed?'PASSED':'RETURNED';
  cand.reaction=passed?pick(r,
   ['Told nobody. Was on the next lorry forward before the list came down.',
    'Asked whether he could keep his own rifle. He cannot.',
    'Said the hills were worse than the staff had made out and that he would do it again.']):
   pick(r,
   ['Returned to unit in his trade. Says he will attempt it again next year and might.',
    'Failed on the last day, which is when almost everybody fails it.',
    'Went back to the company without complaint. The company got a better rifleman out of it.']);
  results.push({id:cand.id,name:cand.name,state:cand.cadreState,
   strength:round(strength,3),reaction:cand.reaction});
 }
 const passed=cadre.candidates.filter((x     )=>x.cadreState==='PASSED');
 /* Operators go onto a detachment. Detachments are small, named, and they COMPETE — every
    extraction one of them runs goes on its record, and extraction.js picks between them on
    what those records say. */
 for(const cand of passed){
  /* He joins a detachment that is under strength, or forms a new one. A detachment that has
     lost men on a task is the one that gets the replacement, which is the only way losses
     among the operators are ever made good. */
  a.cadre.detachments??=[];
  let det=a.cadre.detachments.find((d     )=>d.operators.length<4);
  if(!det){det=makeDetachment(a,r);a.cadre.detachments.push(det);}
  det.operators.push({
   id:cand.id,name:cand.name,
   /* An operator carries his own measured skills, same as everybody else. He is better than
      the company average because selection took the top of a course and then failed most of
      them, not because a flag was set. */
   skills:SKILL_KEYS.reduce((o     ,k)=>(o[k]=round(clamp(cand.aptitude[k]*1.06,.1,.96),3),o),{}),
   course:cand.course,
   tasks:0,recovered:0
  });
 }
 /* The ones who failed go to the company anyway, in the trade they were next best at. */
 for(const cand of cadre.candidates.filter((x     )=>x.cadreState==='RETURNED')){
  const next=STREAMS.filter(s=>s.key!=='SF'&&fitFor(cand,s)>=0)
   .map(s=>({s,fit:fitFor(cand,s)})).sort((x,y)=>y.fit-x.fit)[0];
  cand.stream=next?next.s.key:'RIFLE';
  cand.streamLabel=next?next.s.label:'Rifleman';
  cand.role=next?next.s.role:'RIFLE';
  a.posting.push(toSoldier(c,cand));
 }
 const record={week:a.week,attempted:cadre.candidates.length,
  passed:passed.length,results};
 a.cadre.history.unshift(record);
 a.cadre.history=a.cadre.history.slice(0,8);
 a.cadre.running=null;
 log(a,'Selection: '+passed.length+' of '+cadre.candidates.length+' passed.');
 return record;
}

/* ---- the week ------------------------------------------------------------------------------ */

/* The phases are fixed week ranges and the events are keyed to the same weeks, so this is
   arithmetic over the syllabus rather than a second copy of it. */
                                    function phaseAt(week     ){
 let cursor=0;
 for(const phase of PHASES){
  if(week<=cursor+phase.weeks)return{phase,ends:week===cursor+phase.weeks};
  cursor+=phase.weeks;
 }
 return{phase:PHASES[PHASES.length-1],ends:true};
}

function advanceIntake(c     ,intake     ,r     ){
 if(intake.state!=='RUNNING')return null;
 /* Standing orders apply to the courses that are running, not only to the ones that have not
    formed yet: telling the depot to lower its standards and then waiting three months for it
    to matter is not a lever, it is a note to a successor. */
 intake.standard=c.academy.standard;
 const std=ACADEMY.standards[intake.standard]||ACADEMY.standards.normal;
 const {phase,ends}=phaseAt(intake.week);
 const ran=[];
 /* An urgent course sits its board early, so the events after that week do not happen to the
    men on it at all — which is the whole of what "urgent" means here. */
 if(intake.week>=std.boardAt){
  ran.push(holdBoard(c,intake,r));
  intake.week++;
  return ran;
 }
 for(const ev of EVENTS.filter(ev=>ev.week===intake.week)){
  if(ev.kind==='board'){ran.push(holdBoard(c,intake,r));break;}
  ran.push(runEvent(c,intake,ev,r));
 }
 if(intake.state==='RUNNING'&&ends&&phase.cut>0)cutPhase(c,intake,phase,r);
 /* A course that has run out of people is a course. It is closed and the board records it,
    because a depot that quietly deletes an empty intake has hidden the most important thing
    that happened that month. */
 if(intake.state==='RUNNING'&&!intake.candidates.some((x     )=>x.state==='TRAINING')){
  intake.state='FINISHED';
  intake.board={course:intake.name,week:intake.week,collapsed:true,
   started:intake.drawn,passed:0,
   discharged:intake.candidates.filter((x     )=>x.state==='DISCHARGED').length,
   backsquadded:intake.candidates.filter((x     )=>x.state==='BACKSQUAD').length,
   injured:intake.candidates.filter((x     )=>x.state==='INJURED').length,
   withdrew:intake.candidates.filter((x     )=>x.state==='WITHDRAWN').length,
   streams:[],roll:intake.candidates.map((cand     )=>({id:cand.id,name:cand.name,state:cand.state,
    note:cand.note,reaction:cand.reaction,points:round(cand.points,2)}))};
  log(c.academy,intake.name+' has been closed: nobody left on it.');
 }
 intake.week++;
 return ran;
}

/* One depot week. Called once per campaign operation, battle or hold, so the depot runs in the
   same time as the war. */
const WEEK_HOOKS       =[],BOARD_HOOKS       =[];
function runWeek(c     ,rng      ){
 const a=ensure(c);
 const r=rng||rngFrom((c.seed^(0x1d07+a.week*7919))>>>0);
 a.week++;
 const ran=[];
 for(const intake of a.intakes.slice())ran.push(advanceIntake(c,intake,r));
 /* Selection is the Wing's (selection.js), which runs among the week's hooks below on its own seeds; the
    old cadre runs only where the Wing is not loaded. */
 if(!C.wingModel)runCadre(c,r);
 /* The rest of the depot's week, before finished courses leave for the history: classes, the Depot
    Cup, the week's digest, the selection feed (academy-classes.js). Each hook draws on its own seeds,
    never on the courses' stream. */
 for(const hook of WEEK_HOOKS)hook(c,a,ran);
 /* Finished courses move to the history, which keeps the boards. */
 for(const intake of a.intakes.filter((x     )=>x.state==='FINISHED')){
  a.history.unshift({...intake,candidates:undefined});
 }
 a.intakes=a.intakes.filter((x     )=>x.state==='RUNNING');
 a.history=a.history.slice(0,10);
 /* And a new one forms on the cycle, if there is anybody in the depot to form it from. */
 if(a.week%ACADEMY.intakeEvery===0)formIntake(c,r,1);
 if(c.founding&&c.founding.state==='TRAINING'){
  c.founding.week++;
  if(!c.founding.courses.some((id     )=>a.intakes.some((i     )=>i.id===id)))raiseCompany(c);
 }
 return ran;
}

/* ---- the founding course ----------------------------------------------------------------------

   A company used to be raised by generating sixty-four strangers. Now, when it is raised through
   the depot, nobody is on its roll who has not passed out: the whole of it is enlisted at once
   and put through the course together — a platoon to a course, four syndicates to a platoon —
   and what comes off the square at the end is the company. Enlisted, not drafted: the draft is
   still the pool behind the company, and still where every replacement comes from, through the
   same depot. Nearly twice as many are enlisted as the establishment wants, because the course
   passes about half of them at the standard as written (measured over many campaigns), and the
   standard the player holds it to decides both how many that is and how good they are.

   What they did together stays with them. The sections are made out of the syndicates they
   trained in, as far as the trades allow, and men who spent fourteen weeks in the same syndicate
   begin the war with a bond that most men only build over several operations — which is the
   thing campaign-people.js reads when it decides who goes back for whom. A section commander is
   whoever the course picked for command. */
const FOUNDING={passRate:.53,courseSize:24,bondSyndicate:.34,bondCourse:.1,cohesion:.3};
C.foundingModel=FOUNDING;
function beginFounding(c     ){
 const a=ensure(c);
 if(c.founding&&c.founding.state!=='PENDING')return c.founding;
 const target=c.establishment||c.roster.length;
 const r=rngFrom((c.seed^0xf0dd)>>>0);
 const want=Math.ceil(target/FOUNDING.passRate);
 const n=Math.max(1,Math.ceil(want/FOUNDING.courseSize));
 /* Nobody is on the roll who has not passed out, so whatever the raise generated goes. So does
    everything that was built round those men — the order of battle, the officers — and is built
    again round the men who pass. */
 c.roster=[];c.orbat=null;c.officers=null;c.bonds=null;
 c.founding={state:'TRAINING',target,enlisted:want,courses:[],graduates:[],week:0};
 /* The two detachments the formation has from the start are the depot's own: the selection staff,
    who run the field phase of the course the company is on. The men they will one day go in to get
    are men they taught to crawl. */
 for(const det of (a.cadre&&a.cadre.detachments)||[])if(det.founding){det.staff=true;
  for(const op of det.operators)op.course='Depot selection staff: ran the founding course field phase';}
 for(let i=0;i<n;i++){
  const size=Math.floor(want/n)+(i<want%n?1:0);
  const intake=formIntake(c,r,1,size,{founding:true,platoon:i+1});
  if(intake)c.founding.courses.push(intake.id);
 }
 log(a,'The formation is being raised through the depot: '+want+' recruits enlisted onto '+n+
  ' founding course'+(n>1?'s':'')+'.');
 return c.founding;
}
function raiseCompany(c     ){
 const a=c.academy,f=c.founding;
 const grads=f.graduates.slice();
 /* The establishment is what the formation was raised to be. Anybody the course passed beyond it
    waits in the depot, and is the first replacement the company gets. */
 const onRoll=grads.slice(0,f.target),spare=grads.slice(f.target);
 onRoll.forEach((m     ,i     )=>{m.id='c'+i;});
 c.roster=onRoll;
 a.posting.unshift(...spare);
 f.state='RAISED';f.raised=onRoll.length;f.spare=spare.length;f.raisedWeek=a.week;
 f.graduates=[];
 c.orbat=null;c.officers=null;c.bonds=null;
 if(C.organiseFounding)C.organiseFounding(c,FOUNDING);
 if(C.officersOf)C.officersOf(c);
 log(a,'The company is raised: '+onRoll.length+' men passed out of the founding course'+
  (spare?' and '+spare.length+' more are held in the depot':'')+'.');
}
/* One week of the founding, or all of it. */
function foundingWeek(c     ){
 if(!c.founding||c.founding.state!=='TRAINING')return null;
 return runWeek(c);
}
function foundingToBoard(c     ){
 let guard=0;
 while(c.founding&&c.founding.state==='TRAINING'&&guard++<30)runWeek(c);
 return c.founding;
}
function foundingPending(c     ){return!!(c&&c.founding&&c.founding.state!=='RAISED');}
function foundingStatus(c     ){
 const f=c&&c.founding;if(!f)return null;
 const a=c.academy;
 const courses=a?a.intakes.filter((i     )=>i.founding).map((i     )=>{
  const {phase}=phaseAt(i.week);
  const on=i.candidates.filter((x     )=>x.state==='TRAINING');
  return{id:i.id,name:i.name,week:i.week,phase:phase.label,phaseNote:phase.note,started:i.candidates.length,
   strength:on.length,syndicates:i.syndicates.map((s     )=>({name:s.name,points:round(s.points,2),
    strength:s.members.filter((id     )=>on.some((x     )=>x.id===id)).length})).sort((x     ,y     )=>y.points-x.points),
   last:i.events[i.events.length-1]||null};
 }):[];
 const boards=a?a.history.filter((h     )=>h.founding&&h.board).map((h     )=>h.board):[];
 return{state:f.state,week:f.week,of:(ACADEMY.standards[a?.standard]||ACADEMY.standards.normal).boardAt,
  target:f.target,enlisted:f.enlisted,passedSoFar:f.graduates.length,raised:f.raised||0,spare:f.spare||0,
  courses,boards,standard:a?a.standard:'normal'};
}
C.foundingWeek=foundingWeek;
C.foundingToBoard=foundingToBoard;
C.foundingPending=foundingPending;
C.foundingStatus=foundingStatus;
C.beginFounding=beginFounding;

function log(a     ,line     ){
 a.log.unshift({week:a.week,line});
 a.log=a.log.slice(0,40);
}

/* ---- what the roster draws ------------------------------------------------------------------

   The campaign asks for a replacement; the depot hands it whichever graduate has been waiting
   longest. If the depot has nobody — because the last three courses were discharged down to
   nothing, which is a thing an exacting standard can genuinely do — it hands back nothing and
   the campaign falls through to its own draw, which is what a campaign loaded without this
   file does all the time. */
function supply(c     ){
 const a=c.academy;
 if(!a||!a.posting.length)return null;
 const man=a.posting.shift();
 /* Ids are handed out by the roster, not by the depot: two graduates posted in the same week
    must not collide with each other or with anybody already on the roll. */
 man.id='c'+c.roster.length;
 let n=0;
 while(c.roster.some((s     )=>s.id===man.id))man.id='c'+(c.roster.length+(++n));
 return man;
}

/* ---- the depot as a place --------------------------------------------------------------------

   The syllabus decides where everybody is. A range day puts the course on the range and the
   staff in the butts; a written paper puts them at desks; the eight kilometre march empties the
   depot and puts them on the perimeter track. This is the same idea as the headquarters model:
   the picture is a READOUT of what the course is actually doing this week, so an empty range
   means there is no shooting this week and not that the renderer has nothing to draw.

   Pure. It returns areas and placements; academy-ui.js animates and draws them. */
const AREAS=[
 {key:'square',   label:'Parade square',      x:6,  y:6,  w:30, h:16, kind:'outside'},
 {key:'classroom',label:'Training wing',      x:40, y:6,  w:26, h:16, kind:'inside'},
 {key:'office',   label:'Course office',      x:70, y:6,  w:18, h:16, kind:'inside'},
 {key:'range',    label:'The range',          x:6,  y:26, w:46, h:18, kind:'range'},
 {key:'medical',  label:'Medical centre',     x:56, y:26, w:16, h:18, kind:'inside'},
 {key:'engineer', label:'Engineer park',      x:76, y:26, w:22, h:18, kind:'outside'},
 {key:'assault',  label:'Assault course',     x:6,  y:48, w:30, h:16, kind:'outside'},
 {key:'lines',    label:'Accommodation',      x:40, y:48, w:26, h:16, kind:'inside'},
 {key:'gate',     label:'Main gate',          x:70, y:48, w:28, h:16, kind:'outside'}
];
/* The track is the perimeter rather than a building: a loop of road round the outside of the
   whole establishment, which is what a depot's running route actually is. Held as a rounded
   rectangle rather than an ellipse because the compound is a wide rectangle and an ellipse big
   enough to go round it does not fit on the page. */
const TRACK={key:'track',label:'Perimeter track',x:2,y:2,w:100,h:66,r:15};

/* What each kind of event does to the depot. `where` is the area, `doing` is the sentence
   under the figure, and `posture` is what the renderer draws him as. */
const ACTIVITY     ={
 admin   :{where:'medical',  posture:'stand',doing:['waiting to be seen','on the scales',
  'being documented','answering the same question for the third time']},
 test    :{where:'classroom',posture:'sit',  doing:['head down, writing','stuck on question four',
  'finished early and not checking it','reading the question again']},
 physical:{where:'track',    posture:'run',  doing:['on his fourth lap','holding the pace',
  'falling off the back','being shouted along']},
 range   :{where:'range',    posture:'prone',doing:['in the firing point','changing magazines',
  'patching targets in the butts','being told what he is doing wrong']},
 engineering:{where:'engineer',posture:'work',doing:['on the timber','lashing a spar',
  'in the hole','holding the other end']},
 leadership:{where:'square', posture:'stand',doing:['giving orders','being assessed',
  'in the command appointment','waiting his turn']},
 field   :{where:'gate',     posture:'march',doing:['drawing rations for the exercise',
  'checking his map','on the transport','coming back in']},
 competition:{where:'assault',posture:'run', doing:['on the assault course','on the ropes',
  'carrying the log','waiting on the start line']},
 trade   :{where:'classroom',posture:'sit',  doing:['under trade instruction','stripping a gun',
  'on the net','being taught by somebody who does it']},
 board   :{where:'square',   posture:'stand',doing:['on parade','stood at ease',
  'in the front rank','trying to find his family in the crowd']},
 idle    :{where:'lines',    posture:'stand',doing:['between periods','cleaning his kit',
  'waiting to be told something','writing home']}
};

function hashOf(s     ){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}

function depotScene(c     ){
 const a=ensure(c);
 const people=[];
 for(const intake of a.intakes){
  const live=intake.candidates.filter((x     )=>x.state==='TRAINING');
  const due=EVENTS.filter(ev=>ev.week===intake.week);
  const event=due.find(ev=>ev.kind!=='admin')||due[0]||null;
  const std=ACADEMY.standards[intake.standard]||ACADEMY.standards.normal;
  const kind=intake.week>=std.boardAt?'board':event?event.kind:'idle';
  const act=ACTIVITY[kind]||ACTIVITY.idle;
  live.forEach((cand     ,i     )=>{
   const h=hashOf(cand.id);
   /* The competition splits the course between the assault course and the range, because it
      is two days of both and one syndicate is always on the other one. */
   let where=act.where,posture=act.posture;
   if(kind==='competition')where=(i%2)?'range':'assault';
   /* Trade training is the one week where the course is not doing one thing: they have been
      split by what they are going to be, so they are in four places doing four jobs. */
   if(kind==='trade'){
    where=['classroom','range','engineer','medical'][i%4];
    posture=({classroom:'sit',range:'prone',engineer:'work',medical:'stand'}       )[where];
   }
   people.push({
    id:cand.id,name:cand.name,course:intake.id,courseName:intake.name,
    syndicate:cand.syndicate,
    where,posture,
    doing:act.doing[h%act.doing.length],
    /* A stable offset inside the area so a man does not jump about between refreshes. */
    seed:h,
    week:intake.week,
    event:event?event.label:'No scheduled period',
    points:round(cand.points,2)
   });
  });
 }
 /* The staff are with the course they are running, and in the office when they have none. */
 for(const s of a.staff){
  const running=a.intakes.find((i     )=>phaseAt(i.week).phase.key===s.phase);
  const with_     =running?people.find((p     )=>p.course===running.id):null;
  const phase=PHASES.find(x=>x.key===s.phase);
  people.push({id:'staff:'+s.phase,name:(s.rank||'SGT')+' '+s.name,staff:true,
   where:with_?with_.where:'office',posture:'stand',
   doing:running&&phase?'running '+phase.label.toLowerCase():'in the office',
   seed:hashOf(s.name),event:s.label});
 }
 return{areas:AREAS,track:TRACK,people,week:a.week,
  courses:a.intakes.map((i     )=>({id:i.id,name:i.name,week:i.week,
   phase:phaseAt(i.week).phase.label,
   strength:i.candidates.filter((x     )=>x.state==='TRAINING').length}))};
}
C.academyScene=depotScene;

/* ---- readouts ------------------------------------------------------------------------------- */

function summary(c     ){
 const a=ensure(c);
 const live=a.intakes.map((intake     )=>{
  const {phase}=phaseAt(intake.week,intake);
  const on=intake.candidates.filter((x     )=>x.state==='TRAINING');
  return{
   id:intake.id,name:intake.name,week:intake.week,
   phase:phase.label,phaseKey:phase.key,phaseNote:phase.note,
   standard:intake.standard,
   started:intake.drawn,
   strength:on.length,
   lost:intake.candidates.length-on.length,
   last:intake.events[intake.events.length-1]||null,
   syndicates:intake.syndicates.map((s     )=>({name:s.name,points:round(s.points,2),
    strength:s.members.filter((id     )=>on.some((x     )=>x.id===id)).length}))
    .sort((x     ,y     )=>y.points-x.points),
   top:on.slice().sort((x     ,y     )=>y.points-x.points).slice(0,3)
    .map((x     )=>({id:x.id,name:x.name,points:round(x.points,2)}))
  };
 });
 const det=(a.cadre&&a.cadre.detachments)||[];
 return{
  week:a.week,
  standard:a.standard,
  standardNote:(ACADEMY.standards[a.standard]||ACADEMY.standards.normal).note,
  intakes:live,
  waiting:a.posting.length,
  posting:a.posting.map((m     )=>({id:m.id,name:m.name,role:m.role,
   stream:m.academy&&m.academy.streamLabel,training:m.training})),
  draft:c.draft||0,
  tally:a.tally,
  staff:a.staff,
  log:a.log.slice(0,14),
  boards:a.history.filter((h     )=>h.board).map((h     )=>h.board).slice(0,6),
  cadre:{
   running:a.cadre&&a.cadre.running?{week:a.cadre.running.week,
    of:ACADEMY.selection.weeks,
    candidates:a.cadre.running.candidates.map((x     )=>({id:x.id,name:x.name}))}:null,
   history:(a.cadre&&a.cadre.history)||[],
   detachments:det.map((d     )=>({
    name:d.name,operators:d.operators.length,lean:d.lean,
    tasks:d.tasks,recovered:d.recovered,lost:d.lost,compromised:d.compromised,
    rate:d.tasks?round(d.recovered/d.tasks,2):null,
    methods:d.methods,
    men:d.operators.map((o     )=>({name:o.name,tasks:o.tasks,recovered:o.recovered}))
   })).sort((x     ,y     )=>(y.rate??-1)-(x.rate??-1))
  }
 };
}

/* The detachments, for extraction.js. It is handed the real objects rather than a copy,
   because what it writes onto them after an extraction is the record the depot then reports. */
function detachments(c     ){
 const a=ensure(c);
 a.cadre??={running:null,detachments:[],history:[]};
 return a.cadre.detachments||[];
}

function setStandard(c     ,key     ){
 const a=ensure(c);
 if(!ACADEMY.standards[key])return a.standard;
 a.standard=key;
 log(a,'Standing orders: the depot is to hold '+
  ACADEMY.standards[key].label.toLowerCase()+' standards.');
 return a.standard;
}

C.academySummary=summary;
C.academyDetachments=detachments;
C.academySupply=supply;
C.academySetStandard=setStandard;
C.academyWeek=runWeek;
C.academyEnsure=ensure;

C.extend({
 onCreate(c     ){ensure(c);if(c.founding&&c.founding.state==='PENDING')beginFounding(c);},
 onLoad(c     ){ensure(c);},
 /* One operation is one week at the depot, whether the company fought or held. */
 onOutcome(c     ,outcome     ,report     ,rng     ){
  const ran=runWeek(c,rng);
  const a=c.academy;
  report.academy={
   week:a.week,
   waiting:a.posting.length,
   courses:a.intakes.map((i     )=>({name:i.name,week:i.week,
    strength:i.candidates.filter((x     )=>x.state==='TRAINING').length})),
   boarded:a.history.filter((h     )=>h.board&&h.board.week===a.week).map((h     )=>h.board.course),
   log:a.log.filter((x     )=>x.week===a.week).map((x     )=>x.line)
  };
  return ran;
 },
 /* The replacement draw asks here first. A graduate arrives with a name, a course, a place on
    it and seven measured skills; the campaign's own draw makes a man with none of those, and
    still runs when this file is not loaded. */
 onDraftHeld(c     ){return c.academy?c.academy.posting.length:0;},
 /* And the rest of the pool is the depot's. It is still counted, it is still what decides
    whether the campaign is finished, and it can no longer be posted straight to a section:
    once there is a training establishment, everybody goes through it. */
 onDraftReserved(c     ){return c.draft||0;},
 onReplacement(c     ){return supply(c);}
});

const API       ={ACADEMY,PHASES,EVENTS,STREAMS,AREAS,TRACK,ACTIVITY,ensure,runWeek,summary,supply,WEEK_HOOKS,BOARD_HOOKS,
 detachments,setStandard,formIntake,advanceIntake,holdBoard,toSoldier,fitFor,depotScene,
 phaseAt,SKILL_KEYS,TRAIT_KEYS,
 /* For the files that add events of their own. */
 observe,ordinal,mmss,log,bell,round,rngFrom,injuryNote,runEvent,rankFor}       ;
root.CinderAcademy=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
