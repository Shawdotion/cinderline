/* GENERATED from src/selection.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Wing 4.8 — selection, and the school after it.

   The special forces were starved, and not by their standard. Measured over forty campaigns, the depot
   passed out about twenty-one men a campaign who met the standard to be invited to attempt selection — the
   selection stream's own floor and fit, unchanged — and invited three and a half of them: selection was a
   STREAM on the board, competing with the marksmen and the section commanders for the same man, and capped
   at an eighth of a course with a minimum of one. A course of eleven invited one man whatever it had. Of
   the three and a half, a little under half passed, and a full detachment of four existed by the end of a
   campaign in three campaigns in thirty.

   THE BAR IS WHERE IT WAS. What a man has to be to be selected is exactly what it was: the stream's floor
   and fit to be invited, and at the end, what he IS — fieldcraft, composure, the body, discipline and
   observation, weighted as before — over the same mark. What changed is who gets to try, and how the trying
   is done:

     EVERY MAN WHO MEETS THE STANDARD IS INVITED. An invitation is not a posting. A man is posted to his
                    trade on the board's figures like anybody else, and if he also meets the selection
                    standard he is invited to attempt it. Most come back, to the trade they were posted to.
     NOT BEFORE THE BEACH. The founding course is the company, and the company is wanted for the landing:
                    a founding man who meets the standard is NOTED, goes ashore with his section, and may
                    volunteer once the company is on the beach. The beach is the first selection.
     VOLUNTEERS FROM THE LINE. Once the company is ashore, any man of it who has been in action and meets
                    the standard on what he is now — his skills as the battles have made them, his body as
                    the depot measured it less what his wounds have taken — may put his name forward. Whether
                    he does is his: his drive and his nerve, how tired he is, and whether he has been
                    decorated (the staff ask those men). Whether he GOES is the company's: one standing order,
                    every volunteer / not his section commanders / nobody, and any man can be held back.
     A SECOND ATTEMPT. A man returned to his unit may try once more after eight weeks, if he still meets
                    the standard. A man injured off it has not used an attempt.

   SELECTION is four weeks, and each man does them as himself (wing-course.js): four timed legs over the
   hills alone with a bergen; test week, ending in the long drag (sixty-four kilometres with twenty-five kilos
   inside twenty hours); the woods (eight checkpoints by night inside a window, and the patrol); and three
   nights on the run with the questioning after it — then the board, which applies the bar. Nothing on the
   hills is a draw against a mark: his time is his heart and lungs, his build and his legs over that ground,
   carrying that load, in that day's weather, by the way he chose and with the mistakes he made, and the
   ways men leave — outside the time, injured, handing in their number, too cold or too hot to go on, saying
   too much in the thirtieth hour — come out of what the course has done to him by then. It replaces a
   single roll, passed if what he was cleared the bar and a draw allowed it (UPDATE-WING-48.md has the table
   of who passes now, band by band of what they are).

   CONTINUATION is the school: four weeks after selection, before a man is posted to a detachment — the
   killing house, the stalk, four against a platoon by night, and a hunter force on his heels — each fought
   in the simulation where wing-exercises.js is loaded, kept, and watchable. What he does there goes on his
   record and teaches him: each module takes the skills it works towards his own ceiling, at his own rate
   (talent.js), which is what continuation is for.

   Pure state and pure functions over it, like the depot: no rendering, no DOM. wing-ui.js draws it. Nothing
   here is a claim about any real selection course, syllabus or unit. */
(function(root){
'use strict';
const C=root.CinderCampaign,A=root.CinderAcademy;
if(!C||!A)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const round=(v     ,n     )=>Math.round(v*Math.pow(10,n))/Math.pow(10,n);
function hash(s     ){let n=2166136261;for(const ch of String(s)){n^=ch.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function rngFrom(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const bell=(r     )=>(r()+r()+r())/3;
const pick=(r     ,list     )=>list[Math.floor(r()*list.length)%list.length];
const SKILLS=A.SKILL_KEYS;
const mmss=A.mmss;
const hm=(minutes     )=>{const m=Math.round(minutes);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0');};

const WING     ={
 /* What he has to be. The weights and the mark are academy.js's runCadre, as it was. */
 bar:.58,
 weights:{fieldcraft:1.3,composure:1.4,physical:1.3,discipline:1,observation:1},
 weeks:4,
 cap:12,                       // men on one selection course
 /* A course forms when one is due and somebody is waiting: every so many depot weeks, as a school runs its
    courses, not one straight after the last — which ran a course every fourth week and had every campaign
    with two detachments by week twenty-five, built out of the company's best men. */
 every:6,
 attempts:2,
 again:8,                      // depot weeks before a man returned to his unit may try again
 /* The four weeks. What is walked, run and sat through in each is wing-course.js: `course` names its legs.
    A man off the line comes to the hills with the line still in his legs. */
 legs:[
  {key:'hills',week:1,label:'The hills',on:'on the hills',course:['H1','H2','H3','H4'],
   note:'Four timed legs over the hills, alone, with a bergen and a rifle, to checkpoints nobody is told about in advance.'},
  {key:'drag',week:2,label:'Test week and the long drag',on:'in test week',course:['T1','T2','T3','DRAG'],
   note:'Three days, each leg longer and heavier, and then sixty-four kilometres with twenty-five kilos inside twenty hours, starting at night.'},
  {key:'woods',week:3,label:'The woods',on:'in the woods',
   note:'Navigation by night in close country — eight checkpoints inside a window — and a week of patrolling under staff who say nothing at all.'},
  {key:'questioning',week:4,label:'Escape and evasion, and the questioning',on:'on the run',
   note:'Three nights on the run from a hunter force, and then thirty-six hours of tactical questioning. Being caught is not failing; talking is.'}
 ],
 /* Traces kept for drawing: the course running and the last few in the history; older ones keep their
    figures and lose the trace. */
 traces:2,
 /* The build-up: a fortnight at the Wing before the course, as units run for the men they send. Off the line,
    rested, and trained for it — his physical a share of the way towards what his body could be (his
    talent's, a little over). Without it a man came to the hills with the line still in his legs, and a man
    who would have passed after a fortnight's work failed the first leg by four minutes. */
 buildup:{weeks:2,gain:.3,over:.1},
 /* Whether a man who meets the standard is a man who would put his name forward: his drive and his nerve,
    more if he has been decorated (the staff ask those men) or was noted at the depot. It is HIS — one answer
    for the man, not a draw for every course: asked every six weeks with fresh dice, nearly every man who
    met the standard had volunteered by the fortieth week, which is not how people are. How tired he is
    decides only when: a man worn out from the line waits for a course when he is not. */
 volunteer:{base:-.4,drive:.45,nerve:.25,decorated:.2,noted:.08,min:.06,max:.85,tired:.5,
  /* He has been in action at least this many times before he is any use to them, or they to him. */
  operations:1},
 release:{all:'Every volunteer',nco:'Not his section commanders',none:'Nobody from the company'},
 /* Continuation: four modules, each a week. `teaches` are the skills it takes towards his ceiling, at
    `rate` of the way per module times his own learning rate. */
 continuation:{rate:.22,injured:.03,modules:[
  {key:'house',week:1,label:'Close quarter battle: the killing house',teaches:['acquisition','handling','discipline'],
   also:'Demolitions: cutting charges calculated and placed against the clock.',
   note:'Pairs through the house with live rounds, armed figures and unarmed ones in the rooms, against the clock.'},
  {key:'stalk',week:2,label:'The stalk',teaches:['fieldcraft','observation'],
   also:'Patrol medicine: the trauma lane, a casualty kept alive for an hour under fire.',
   note:'Across the training area by day onto a pair of observers with binoculars, to a shot at eighty metres and away again unseen.'},
  {key:'odds',week:3,label:'Against the odds',teaches:['composure','acquisition','marksmanship'],
   also:'Signals: the patrol radio, codes, and a message passed in the dark in under a minute.',
   note:'The course, four or so, by night with their goggles, against a platoon of the depot’s recruits holding the copse in the enemy’s kit.'},
  {key:'hunted',week:4,label:'Combat survival and the hunter force',teaches:['fieldcraft','discipline','composure'],
   also:'Resistance to interrogation, again, longer.',
   note:'Unarmed, by night, across the training area to a rendezvous, with the recruits out in lines looking for them.'}
 ]},
 /* Paper, where the simulation is not loaded or a quick answer is wanted: a module decided from what the
    men are rather than fought. Off, nobody can watch it. */
 simulate:true,
 detachment:4,
 keep:8,
 version:1
};
C.wingModel=WING;

/* ---- the man ---------------------------------------------------------------------------------------- */

const SF=()=>A.STREAMS.find((s     )=>s.key==='SF');
/* What he IS, which is what selection reads. A candidate: the depot's hidden aptitude, as it always did. A
   soldier: his skills as the battles have made them, which are the truth about a soldier — the battle uses
   them — and his body as the depot measured it, or as his talent has it, less what his wounds have taken. */
function talentOf(rec     ){
 const T=root.CinderTalent;if(!T)return null;
 const key=C.portraitKey?C.portraitKey(rec):'man:'+rec.id+':'+rec.name;
 return T.make(key);
}
function physicalOf(s     ){
 const t=talentOf(s);
 const base=s.academy&&s.academy.assessed&&s.academy.assessed.physical!=null?s.academy.assessed.physical:
  t?(t.attr.endurance+t.attr.strength+t.attr.speed)/3:.45;
 const wounded=(s.wounds||[]).reduce((n     ,w     )=>n+(['legs','abdomen','chest'].includes(w.region)?(w.severity||0):0),0);
 return clamp(base-wounded*.25,.05,.97);
}
function whatOfSoldier(s     ){
 const out     ={};
 /* A man who has never been fielded has no skills on his record yet: the battle makes them the first time
    he is, from his talent and his service (campaign-battle.js), and so does this. */
 const T=root.CinderTalent;
 const start=!s.skills&&T&&C.portraitKey?T.startSkills(T.make(C.portraitKey(s)),s.training):null;
 for(const k of SKILLS)out[k]=s.skills&&s.skills[k]!=null?s.skills[k]:start&&start[k]!=null?start[k]:clamp(s.training??.45,.1,.9);
 out.physical=physicalOf(s);
 return out;
}
function strengthOf(what     ){
 const w=WING.weights;let t=0,n=0;
 for(const [k,x] of Object.entries     (w)){t+=(what[k]??.4)*x;n+=x;}
 return t/n;
}
/* Whether a man meets the standard to be invited: the selection stream's floor and fit, as the depot's
   board reads it — on what the depot measured of a candidate, on what a soldier is. */
function meetsStandard(measured     ){
 const s=SF();if(!s)return false;
 return A.fitFor({measured},s)>=(s.minFit||0);
}
/* What a man of the company needs to put his name down: to have been in action (lineCandidates), and the
   body to get round the hills at all — the standard's floor for the physical, which is the fitness test
   every selection course sets before it lets a man start. Nothing more. Selection is open to volunteers
   who meet its prerequisites, and is what sorts them: asking a soldier to meet the whole of the invitation
   standard first sent only men already well over the bar, and they passed it three times in five; who
   volunteers is a matter of drive and nerve, not of who would pass, and most of them fail, as they do. The
   bar they are judged against has not moved. */
function meetsPrerequisites(measured     ){
 const s=SF();if(!s)return false;
 return(measured.physical||0)>=((s.floor&&s.floor.physical)||0);
}
C.wingStrength=strengthOf;
C.wingMeetsStandard=meetsStandard;
C.wingMeetsPrerequisites=meetsPrerequisites;
C.wingWhatOf=whatOfSoldier;

/* ---- state -------------------------------------------------------------------------------------------- */

function ensure(c     ){
 const a=A.ensure(c);
 if(a.wing&&a.wing.version===WING.version)return a.wing;
 const w=a.wing||{};
 w.version=WING.version;
 w.serial??=0;w.contSerial??=0;
 w.release??='nco';
 w.queue??=[];w.course??=null;w.buildup??=null;w.continuation??=null;w.contQueue??=[];
 w.history??=[];w.contHistory??=[];w.log??=[];w.news??=[];
 a.wing=w;
 /* A depot saved with the old cadre running has its candidates moved onto a course of the Wing, in the week
    they had reached, rather than lost. */
 const old=a.cadre&&a.cadre.running;
 if(old&&old.candidates&&old.candidates.length&&!w.course){
  w.course=newCourse(c,w,a,old.candidates.map((x     )=>fromCandidate(x,1)));
  w.course.week=Math.max(0,(old.week||0)-1);
  a.cadre.running=null;
 }
 a.cadre??={running:null,detachments:[],history:[]};
 return w;
}
C.wingOf=ensure;

function say(w     ,a     ,line     ,kind      ){
 w.log.unshift({week:a.week,line});
 w.log=w.log.slice(0,60);
 if(kind){
  w.news.unshift({key:kind+':'+a.week+':'+w.news.length+':'+hash(line),week:a.week,kind,text:line});
  w.news=w.news.slice(0,80);
 }
}

/* A man on a selection course, from wherever he came. */
function fromCandidate(cand     ,attempt      ){
 return{key:'a:'+cand.id,id:cand.id,name:cand.name,source:'depot',cand,
  what:{...cand.aptitude},traits:cand.traits?{...cand.traits}:null,
  portraitKey:C.portraitKey?C.portraitKey(cand):null,from:cand.course||null,trade:cand.streamLabel||null,
  attempt:attempt||((cand.selection&&cand.selection.attempts)||0)+1,fatigue:0,state:'ON',record:[],reaction:null};
}
function fromSoldier(c     ,s     ){
 const sec=C.sectionOf?C.sectionOf(c,s.id):null;
 return{key:'r:'+s.id,id:'L'+s.id,rosterId:s.id,name:s.name,source:'line',
  what:whatOfSoldier(s),traits:null,portraitKey:C.portraitKey?C.portraitKey(s):null,
  from:sec?sec.name:'the company',trade:s.role,decorated:(s.decorations||[]).some((d     )=>d.kind!=='depot'),
  attempt:((s.selection&&s.selection.attempts)||0)+1,fatigue:s.fatigue||0,state:'ON',record:[],reaction:null};
}

/* A course has its own ground and its own weather, from its seed and the time of year it runs in. */
function newCourse(c     ,w     ,a     ,men     ){
 const n=++w.serial;
 const season=C.theatreSeason?C.theatreSeason(c).key:'summer';
 return{id:'S'+n,number:n,name:'Selection '+roman(n),formed:a.week,week:0,men,events:[],board:null,
  seed:hash(c.seed+':course:'+n),season};
}
function roman(n     ){const R     =[['M',1000],['CM',900],['D',500],['CD',400],['C',100],['XC',90],['L',50],['XL',40],['X',10],['IX',9],['V',5],['IV',4],['I',1]];let s='';for(const [k,v] of R)while(n>=v){s+=k;n-=v;}return s;}

/* ---- who goes -------------------------------------------------------------------------------------- */

/* The company is ashore, or was never going to be put on a beach. Before that nobody leaves it for
   selection: the founding course is the company, and the company is wanted for the landing. */
function lineOpen(c     ){
 if(!c||c.over)return false;
 if(c.founding&&c.founding.state!=='RAISED')return false;
 const f=C.footholdOf?C.footholdOf(c):c.foothold;
 return!(f&&f.state==='PENDING');
}
/* Men the order keeps: the men commanding its sections, and the company commander. */
function commanders(c     ){
 const out=new Set();
 if(c.orbat&&c.orbat.sections)for(const s of c.orbat.sections)if(s.commander)out.add(s.commander);
 if(c.commandingOfficer)out.add(c.commandingOfficer);
 return out;
}
function attemptsOf(rec     ){return(rec.selection&&rec.selection.attempts)||(rec.academy&&rec.academy.selection&&rec.academy.selection.attempts)||0;}
function lastOf(rec     ){const s=rec.selection||(rec.academy&&rec.academy.selection);return s&&s.last!=null?s.last:-99;}
/* Every man of the company who could go: in action at least once, on his feet, not already away, with an
   attempt left and long enough since his last, and meeting the standard on what he is now. */
function lineCandidates(c     ){
 if(!lineOpen(c))return[];
 const a=A.ensure(c),held=commanders(c);
 const out=[];
 for(const s of c.roster||[]){
  if(s.state!=='FIT'||s.invalided||s.retraining||s.research)continue;
  if((s.operations||0)<WING.volunteer.operations)continue;
  if(attemptsOf(s)>=WING.attempts)continue;
  if(a.week-lastOf(s)<WING.again)continue;
  const what=whatOfSoldier(s);
  if(!meetsPrerequisites(what))continue;
  out.push({s,what,strength:round(strengthOf(what),3),commands:held.has(s.id),noted:!!(s.academy&&s.academy.invited),
   decorated:(s.decorations||[]).some((d     )=>d.kind!=='depot')});
 }
 return out;
}
/* Whether he is a man who would put his name forward: his, drawn from who he is, not the depot's dice — the
   same man asked again says the same thing, unless something has changed about him (a decoration). */
function volunteerChance(c     ,x     ){
 const V=WING.volunteer,t=talentOf(x.s);
 const drive=t?t.attr.drive:.5,nerve=t?t.attr.nerve:.5;
 return clamp(V.base+V.drive*drive+V.nerve*nerve+(x.decorated?V.decorated:0)+(x.noted?V.noted:0),V.min,V.max);
}
function volunteers(c     ){
 return lineCandidates(c).map(x=>{
  const p=volunteerChance(c,x);
  const willing=(hash(c.seed+':vol:'+x.s.id)%10000)/10000<p;
  /* ...and whether now: not while he is worn out from the line. Asked by name, he goes. */
  const tired=(x.s.fatigue||0)>WING.volunteer.tired;
  const forward=x.s.wingAsk==='go'||willing&&!tired;
  return{...x,chance:round(p,2),willing,tired,forward};
 });
}
/* Whether the order lets him go. A man can be held back by name, or let go by name against the order. */
function released(c     ,x     ){
 if(x.s.wingAsk==='hold')return false;
 if(x.s.wingAsk==='go')return true;
 const order=ensure(c).release;
 if(order==='none')return false;
 if(order==='nco'&&x.commands)return false;
 return true;
}
C.wingVolunteers=function(c     ){
 return volunteers(c).map(x=>({id:x.s.id,name:x.s.name,role:x.s.role,strength:x.strength,chance:x.chance,forward:x.forward,
  willing:x.willing,tired:x.tired,
  commands:x.commands,noted:x.noted,decorated:x.decorated,fatigue:round(x.s.fatigue||0,2),attempts:attemptsOf(x.s),
  released:x.forward&&released(c,x),ask:x.s.wingAsk||null,what:x.what}));
};
C.wingSetRelease=function(c     ,key     ){
 const w=ensure(c);
 if(!WING.release[key])return w.release;
 w.release=key;
 say(w,A.ensure(c),'Standing orders: volunteers for selection — '+WING.release[key].toLowerCase()+'.');
 return w.release;
};
/* One man, by name: 'go' (released whatever the order, and asked), 'hold' (kept), or null (the order). */
C.wingAsk=function(c     ,id     ,what     ){
 const s=(c.roster||[]).find((m     )=>m.id===id);
 if(!s)return'No such soldier.';
 if(what!=='go'&&what!=='hold'&&what!=null)return'Not an order.';
 s.wingAsk=what||null;
 return null;
};

/* The depot's board sends a candidate here (academy.js). */
C.wingInvite=function(c     ,cand     ){
 const w=ensure(c),a=A.ensure(c);
 w.queue.push(fromCandidate(cand));
 say(w,a,cand.name+(cand.course?' ('+cand.course+')':'')+' is invited to attempt selection.','invite');
};

/* ---- the course, week by week ------------------------------------------------------------------- */

/* How a man leaves a leg, as the course records it. Stopped by the staff for the time is outside the time. */
const LEFT     ={INJURED:'INJURED',WITHDREW:'WITHDREW',FAILED:'FAILED','OUT OF TIME':'FAILED'};
function hmm(min     ){const m=Math.max(0,Math.round(min));return Math.floor(m/60)+':'+String(m%60).padStart(2,'0');}
/* A week's line for a man who came through it: his times against theirs. */
function weekLine(wk     ,legs     ){
 const timed=legs.filter((x     )=>x.trace&&x.trace.time!=null);
 if(wk.key==='hills')return'All four legs inside the time: '+timed.map((x     )=>hmm(x.trace.time)+' against '+hmm(x.trace.std)).join(', ')+'.';
 const drag=timed.find((x     )=>x.key==='DRAG');
 const days=timed.filter((x     )=>x.key!=='DRAG');
 return'Test week inside the time every day ('+days.map((x     )=>hmm(x.trace.time)).join(', ')+')'+(drag?', and the long drag in '+hmm(drag.trace.time)+' against '+hmm(drag.trace.std):'')+'.';
}

/* What he did when it was over: from what happened to him and the kind of man he is, not from a list. */
function reactionFor(man     ,result     ){
 const steady=(man.what.composure??.5)>.6,driven=((man.body&&man.body.drive)??.5)>.6;
 const close=man.closest;
 if(result==='SELECTED'){
  if(close&&close.minutes<=12)return'Made '+close.label.toLowerCase()+' with '+close.minutes+' minute'+(close.minutes===1?'':'s')+' in hand, and has not mentioned it since.';
  return driven?'Asked when continuation starts.':'Slept for most of a day, and then asked when continuation starts.';
 }
 if(result==='NOT SELECTED')return steady?'Came through every leg and was told at the end. Asked what they had seen, and they told him.':'Came through every leg and was told at the end. Said nothing for a long time.';
 if(result==='INJURED')return driven?'Asked for the next course before the ambulance had gone.':'Went quiet, mostly about the leg.';
 if(result==='WITHDREW')return steady?'Said he would rather know now. Shook hands with the staff.':'Would not talk about it.';
 const by=man.lastMiss;
 if(by!=null&&by<=10)return by+' minute'+(by===1?'':'s')+'. '+(steady?'He asked to see the times, looked at them, and said nothing.':'He argued with the stopwatch.');
 return steady?'Knew it on the hill, and said so.':'Went back to his section and told them it had been close. It had not.';
}

/* One week of the course, for every man still on it, done by each as himself (wing-course.js). Every man
   walks the same ground on the same day in the same weather; what differs is the man. */
function runCourseWeek(c     ,w     ,course     ,r     ){
 const a=A.ensure(c),CW=C.wingCourse;
 course.week++;
 const wk=WING.legs.find((x     )=>x.week===course.week);
 const on=course.men.filter((m     )=>m.state==='ON');
 if(wk&&CW){
  course.seed??=hash(c.seed+':course:'+course.number);
  course.season??=(C.theatreSeason?C.theatreSeason(c).key:'summer');
  const ev     ={week:course.week,key:wk.key,label:wk.label,note:wk.note,legs:[],results:[]};
  const per=new Map(on.map((m     )=>[m.key,{id:m.key,name:m.name,ok:true,left:null,line:'',legs:[]}]));
  const leave=(man     ,res     ,label     )=>{
   man.state=LEFT[res.left]||'FAILED';
   man.record.push({week:course.week,event:label,line:res.line,ok:false});
   const p     =per.get(man.key);p.ok=false;p.left=man.state;p.line=res.line;
  };
  const passed=(man     ,label     ,line     )=>{(per.get(man.key)       ).line=line;man.record.push({week:course.week,event:label,line,ok:true});};
  if(wk.course){
   for(const key of wk.course){
    const leg=CW.legOf(key,course.seed,course.season);
    const wx=CW.weatherOf(course.seed,key,course.season);
    const std=CW.standardFor(leg);
    let started=0,finished=0;
    for(const man of on){
     if(man.state!=='ON')continue;
     started++;
     const res=CW.runLeg(man,leg,wx,rngFrom(hash(course.seed+':'+key+':'+man.key)),{decorated:man.decorated});
     (per.get(man.key)       ).legs.push({key,ok:res.ok,left:res.left||null,line:res.line,trace:res.trace});
     if(res.ok){
      finished++;
      const minutes=Math.round(res.margin*std);
      if(!man.closest||minutes<man.closest.minutes)man.closest={label:leg.label,minutes};
     }else{
      man.lastMiss=res.left==='FAILED'&&res.trace.time!=null?Math.max(1,res.trace.time-std):null;
      leave(man,res,leg.label);
     }
    }
    ev.legs.push({key,label:leg.label,note:leg.note,km:leg.km,bergen:leg.bergen,std,weather:CW.describeWeather(wx),started,finished});
   }
   for(const man of on)if(man.state==='ON')passed(man,wk.label,weekLine(wk,(per.get(man.key)       ).legs));
  }else{
   const woods=wk.key==='woods';
   const wx=CW.weatherOf(course.seed,woods?'WOODS':'RUN',course.season);
   const ground=woods?CW.woodsFor(course.seed,course.season):null;
   ev.legs.push({key:woods?'WOODS':'RUN',label:woods?'The woods by night':'The run and the questioning',weather:CW.describeWeather(wx),started:on.length});
   for(const man of on){
    const r1=rngFrom(hash(course.seed+':'+wk.key+':'+man.key));
    const res=woods?CW.runWoods(man,ground,wx,r1):CW.runFinal(man,wx,r1);
    (per.get(man.key)       ).legs.push({key:woods?'WOODS':'RUN',ok:res.ok,line:res.line,trace:res.trace});
    if(res.ok)passed(man,wk.label,res.line);else leave(man,res,wk.label);
   }
   ev.legs[0].finished=on.filter((m     )=>m.state==='ON').length;
  }
  ev.results=[...per.values()];
  course.events.push(ev);
  /* A man off the course is off it that week, and back with his unit: he does not wait for the board. */
  for(const man of on)if(man.state!=='ON'&&!man.gone){man.reaction=reactionFor(man,man.state);sendBack(c,w,course,man,r);}
 }
 if(course.week<WING.weeks)return null;
 /* The board. What he is, against the bar. */
 const board=[];
 for(const man of course.men){
  if(man.state==='ON'){
   const s=strengthOf(man.what);
   man.state=s>WING.bar?'SELECTED':'NOT SELECTED';
   man.record.push({week:WING.weeks,event:'The board',line:man.state==='SELECTED'?'Selected.':'Not selected: the staff did not see what they were looking for.',ok:man.state==='SELECTED'});
  }
  if(!man.reaction)man.reaction=reactionFor(man,man.state);
  board.push({key:man.key,id:man.id,name:man.name,source:man.source,from:man.from,trade:man.trade,attempt:man.attempt,state:man.state,
   reaction:man.reaction,record:man.record.slice()});
 }
 course.board={week:a.week,started:course.men.length,selected:board.filter(x=>x.state==='SELECTED').length,men:board};
 return course.board;
}

/* Where a man goes when his attempt is over: on to continuation if he was selected; otherwise back to his
   unit, with the attempt on his record — an injury does not count as one. */
function sendBack(c     ,w     ,course     ,man     ,r     ){
 const a=A.ensure(c);
 if(man.gone)return;
 man.gone=true;
 const counts=man.state!=='INJURED';
 say(w,a,man.name+(man.state==='SELECTED'?' was selected, and goes on to continuation.':
  man.state==='INJURED'?' was injured off '+course.name+' and is back with his unit to mend; it does not count against him.':
  man.state==='WITHDREW'?' withdrew from '+course.name+' and is back with his unit.':man.state==='NOT SELECTED'?' was not selected, and is back with his unit.':
  ' failed '+course.name+' and is returned to his unit.'),man.state==='SELECTED'?'pass':'returned');
 if(man.source==='depot'){
  const cand=man.cand;
  cand.selection={attempts:(attemptsOf(cand))+(counts?1:0),last:a.week,result:man.state,course:course.name};
  if(man.state==='SELECTED'){w.contQueue.push(man);return;}
  /* Back to the trade he was posted to, as a soldier of the company, with his selection on his record. */
  const soldier=A.toSoldier(c,cand);
  soldier.academy.selection={...cand.selection};
  a.posting.push(soldier);
  return;
 }
 const s=(c.roster||[]).find((m     )=>m.id===man.rosterId);
 if(!s)return;
 s.selection={attempts:attemptsOf(s)+(counts?1:0),last:a.week,result:man.state,course:course.name,
  history:[...((s.selection&&s.selection.history)||[]),{course:course.name,week:a.week,result:man.state}].slice(-4)};
 if(man.state==='SELECTED'){w.contQueue.push(man);s.detached={...(s.detached||{}),to:'continuation',since:a.week};return;}
 /* Back to his section. Selection is not a rest: he comes back worn out. An injury is a real one. */
 s.detached=null;
 if(man.state==='INJURED'){s.state='WOUNDED';s.outFor=Math.max(s.outFor||0,2+Math.floor(r()*3));}
 else s.state='FIT';
 s.fatigue=clamp(Math.max(s.fatigue||0,.45),0,1);
}

/* After the board: everybody still there to where they go next, and the course into the history. */
function afterBoard(c     ,w     ,course     ,r     ){
 const a=A.ensure(c);
 for(const man of course.men)sendBack(c,w,course,man,r);
 w.history.unshift({id:course.id,name:course.name,formed:course.formed,board:course.board,
  events:course.events.map((e     )=>({week:e.week,key:e.key,label:e.label,note:e.note,results:e.results}))});
 w.history=w.history.slice(0,WING.keep);
 /* The traces are for drawing the course; the older courses keep their figures and lose them. */
 for(const h of w.history.slice(WING.traces))for(const e of h.events||[])for(const x of e.results||[])for(const l of x.legs||[])delete l.trace;
 const b=course.board;
 say(w,a,course.name+': '+b.selected+' of '+b.started+' selected.','result');
 w.course=null;
}

/* ---- continuation ------------------------------------------------------------------------------------- */

/* Each module: fought where the simulation is here (wing-exercises.js), on paper otherwise. A fight returns
   per man what he did — a line of figures, whether it went well, a reading of his skills — and something to
   watch. */
function paperModule(mod     ,men     ,r     ){
 const out     ={men:[],note:'Decided on paper: not fought, and not to be watched.'};
 for(const m of men){
  const k=m.what;
  let score,line;
  if(mod.key==='house'){
   score=clamp((k.acquisition*.4+k.handling*.3+k.discipline*.3)+(bell(r)-.5)*.2,0,1);
   const t=Math.round(150-score*80),ns=score<.45&&r()<.5?1:0;
   line='Cleared in '+mmss(t)+'; '+(score>.5?'every armed figure down':'one armed figure missed')+(ns?'; one round in an unarmed figure':'; no unarmed figure hit');
  }else if(mod.key==='stalk'){
   score=clamp(k.fieldcraft*.5+k.observation*.25+k.discipline*.25+(bell(r)-.5)*.22,0,1);
   line=score>.55?'Closed to '+Math.round(clamp(110-score*60,45,90))+' m unseen, shot taken, not found after it — passed':'Seen at '+Math.round(clamp(260-score*220,90,240))+' m — failed the stalk';
  }else if(mod.key==='odds'){
   score=clamp(k.composure*.4+k.acquisition*.35+k.marksmanship*.25+(bell(r)-.5)*.22,0,1);
   line=Math.max(0,Math.round(score*4))+' of the platoon put out; '+(score>.5?'never touched':'put out himself');
  }else{
   score=clamp(k.fieldcraft*.5+k.discipline*.25+k.composure*.25+(bell(r)-.5)*.22,0,1);
   line=score>.52?'Reached the rendezvous unseen':'Caught by the hunter force';
  }
  out.men.push({key:m.key,line,score:round(score,3),ok:score>.5});
 }
 return out;
}
function runContinuationWeek(c     ,w     ,cont     ,r     ){
 const a=A.ensure(c);
 cont.week++;
 const mod=WING.continuation.modules.find((x     )=>x.week===cont.week);
 const men=cont.men.filter((m     )=>m.state==='ON');
 if(mod&&men.length){
  let fought=null;
  if(WING.simulate&&C.wingFight)try{fought=C.wingFight(c,mod.key,men,{course:cont,week:a.week,seed:hash(c.seed+':'+cont.id+':'+mod.key)});}catch(e     ){fought=null;if(typeof console!=='undefined')console.warn('Wing exercise could not be fought:',e&&e.message||e);}
  const res=fought||paperModule(mod,men,r);
  const results=[];
  for(const m of men){
   const x=res.men.find((y     )=>y.key===m.key)||{line:'Not on it.',score:.4,ok:false};
   /* It teaches him: the module's skills towards his own ceiling, at his own rate. A man who did it badly
      learned from doing it too, though less. */
   const t=talentOf({id:m.id,name:m.name,portraitKey:m.portraitKey});
   const learn=(t?t.learning:1)*WING.continuation.rate*(.6+.8*(x.score||.4));
   const gained     ={};
   for(const k of mod.teaches){
    const cap=t&&t.ceiling[k]?t.ceiling[k]:.9;
    const before=m.what[k]??.5;
    if(cap>before){m.what[k]=round(before+(cap-before)*learn,3);gained[k]=round(m.what[k]-before,3);}
   }
   m.record.push({week:cont.week,event:mod.label,line:x.line,ok:x.ok,gained});
   results.push({id:m.key,name:m.name,line:x.line,ok:x.ok,score:x.score,gained});
   if(r()<WING.continuation.injured){m.state='INJURED';m.record.push({week:cont.week,event:mod.label,line:'Injured: off continuation, and back on the next one when he is fit.',ok:false});}
  }
  cont.modules.push({week:cont.week,key:mod.key,label:mod.label,note:mod.note,also:mod.also,fought:!!fought,
   watch:fought&&fought.watch||null,summary:fought&&fought.summary||res.note||null,results});
 }
 if(cont.week<WING.continuation.modules.length)return false;
 /* Badged. Onto a detachment: one that is short, or a new one. */
 const formed=[];
 for(const m of cont.men){
  if(m.state==='INJURED'){
   /* Back to continuation when he is fit: he has passed selection and does not do it again. */
   m.state='ON';m.wait=a.week+3;w.contQueue.push(m);continue;
  }
  if(m.state!=='ON')continue;
  m.state='BADGED';
  const det=postToDetachment(c,a,m,r);
  formed.push({name:m.name,detachment:det.name});
 }
 w.contHistory.unshift({id:cont.id,name:cont.name,formed:cont.formed,finished:a.week,
  men:cont.men.map((m     )=>({key:m.key,id:m.id,name:m.name,source:m.source,state:m.state,record:m.record.slice()})),
  modules:cont.modules});
 w.contHistory=w.contHistory.slice(0,WING.keep);
 for(const f of formed)say(w,a,f.name+' is badged and joins '+f.detachment+'.','badged');
 w.continuation=null;
 return true;
}

const DETACHMENT_NAMES=['HALYARD','CROWBAR','SANDPIPER','LONGSHORE','TINDER','KESTREL','BRIDLE','MARLIN','WHETSTONE','OVERCAST'];
function postToDetachment(c     ,a     ,m     ,r     ){
 a.cadre??={running:null,detachments:[],history:[]};
 const dets=a.cadre.detachments;
 let det=dets.filter((d     )=>(d.operators||[]).length<WING.detachment).sort((x     ,y     )=>(y.operators.length)-(x.operators.length))[0];
 if(!det){
  det={name:DETACHMENT_NAMES[dets.length%DETACHMENT_NAMES.length]+(dets.length>=DETACHMENT_NAMES.length?' '+roman(Math.floor(dets.length/DETACHMENT_NAMES.length)+1):''),
   formed:a.week,operators:[],tasks:0,recovered:0,lost:0,compromised:0,
   methods:{foot:{used:0,recovered:0},vehicle:{used:0,recovered:0},air:{used:0,recovered:0}},
   lean:pick(r,['foot','vehicle','air'])};
  dets.push(det);
  say(ensure(c),a,det.name+' is formed.','detachment');
 }
 const skills     ={};
 for(const k of SKILLS)skills[k]=round(clamp(m.what[k]??.5,.1,.96),3);
 const op={id:m.id,name:m.name,skills,course:m.source==='depot'?(m.from||'The depot'):'From '+(m.from||'the company')+', by volunteering',
  portraitKey:m.portraitKey,from:m.source,rosterId:m.rosterId||null,tasks:0,recovered:0,
  selection:{record:m.record.slice(-12),attempt:m.attempt,badged:a.week},
  /* (Suite trust 7.133) what the depot or the company pinned on him goes with him, as it goes with a man posted to the
     company (academy.js): a depot cup's winner badged into a detachment had come out of selection with nothing */
  decorations:(m.source==='line'?((c.roster||[]).find((x     )=>x.id===m.rosterId)||{}).decorations||[]:(m.cand&&m.cand.honours)||[]).map((h     )=>({...h}))};
 det.operators.push(op);
 if(m.source==='line'){
  const s=(c.roster||[]).find((x     )=>x.id===m.rosterId);
  if(s){s.state='POSTED';s.detached=null;s.posted={to:'special forces',detachment:det.name,week:a.week,operation:c.operation||0};}
 }
 return det;
}

/* ---- the week ------------------------------------------------------------------------------------------ */

function wingWeek(c     ){
 const a=A.ensure(c),w=ensure(c);
 const r=rngFrom(hash(c.seed+':wing:'+a.week));
 /* The selection course running. */
 if(w.course){
  const board=runCourseWeek(c,w,w.course,r);
  if(board)afterBoard(c,w,w.course,r);
 }
 /* Continuation. */
 if(w.continuation)runContinuationWeek(c,w,w.continuation,r);
 if(!w.continuation){
  const ready=w.contQueue.filter((m     )=>!(m.wait>a.week));
  if(ready.length){
   w.contQueue=w.contQueue.filter((m     )=>!ready.includes(m));
   const n=++w.contSerial;
   for(const m of ready)m.state='ON';
   w.continuation={id:'K'+n,number:n,name:'Continuation '+roman(n),formed:a.week,week:0,men:ready,modules:[]};
   say(w,a,w.continuation.name+' has begun: '+ready.map((m     )=>m.name).join(', ')+'.','continuation');
  }
 }
 /* The build-up over: they start the course. */
 if(w.buildup&&!w.course&&a.week>=w.buildup.until){
  const men=w.buildup.men.filter((m     )=>m.state==='ON');
  w.buildup=null;
  if(men.length){
   for(const m of men)builtUp(m);
   w.course=newCourse(c,w,a,men);
   const line=men.filter((m     )=>m.source==='line').length;
   say(w,a,w.course.name+' has begun: '+men.length+' attempting'+(line?', '+line+' of them volunteers from the company':'')+'.','cadre');
   const board=runCourseWeek(c,w,w.course,r);
   if(board)afterBoard(c,w,w.course,r);
  }
 }
 /* A new course called, when nobody is on one or getting ready for one and somebody is waiting: the depot's
    invited men first, then the company's volunteers the order lets go — to the build-up first. */
 const due=w.lastFormed==null||a.week-w.lastFormed>=WING.every;
 if(!w.course&&!w.buildup&&due){
  const men=w.queue.splice(0,WING.cap);
  if(men.length<WING.cap){
   const vols=volunteers(c).filter(x=>x.forward&&released(c,x)).sort((x,y)=>y.strength-x.strength);
   for(const x of vols){
    if(men.length>=WING.cap)break;
    const m=fromSoldier(c,x.s);
    men.push(m);
    x.s.state='DETACHED';x.s.detached={to:'selection',since:a.week,operation:c.operation||0};
    x.s.wingAsk=null;
   }
  }
  if(men.length){
   w.lastFormed=a.week;
   const name='Selection '+roman(w.serial+1);
   w.buildup={formed:a.week,until:a.week+WING.buildup.weeks,name,men};
   say(w,a,'The build-up for '+name+' has begun: '+men.length+(men.length===1?' man, ':' men, ')+WING.buildup.weeks+' weeks before the hills.','cadre');
   for(const m of men.filter((x     )=>x.source==='line'))say(w,a,m.name+' ('+m.from+') has gone to the Wing for '+name+'.','invite');
  }
 }
}
/* What the fortnight did for him: rested, and fitter towards what his body could be. */
function builtUp(m     ){
 const B=WING.buildup;
 const t=talentOf({id:m.id,name:m.name,portraitKey:m.portraitKey});
 const could=t?clamp((t.attr.endurance+t.attr.strength+t.attr.speed)/3+B.over,.05,.95):.6;
 const was=m.what.physical??.5;
 const now=round(was+Math.max(0,could-was)*B.gain,3);
 m.what.physical=now;m.fatigue=0;
 m.body=null;m.sim=null;
 m.record.push({week:0,event:'The build-up',line:'Two weeks at the Wing before the hills: rested'+(now>was+.005?', and fitter — '+Math.round(was*100)+' to '+Math.round(now*100)+' on the physical':'')+'.',ok:true});
}

/* Run once a depot week, before the classes' digest is written (academy-classes.js), so this week's news is
   in it. */
A.WEEK_HOOKS.unshift(function(c     ){wingWeek(c);});
C.wingWeek=wingWeek;

/* ---- readouts ------------------------------------------------------------------------------------------- */

C.wingSummary=function(c     ){
 if(!c)return null;
 const a=A.ensure(c),w=ensure(c);
 const dets=(a.cadre&&a.cadre.detachments)||[];
 const ready=(op     )=>C.operatorReady?C.operatorReady(op):!(op.outFor>0);
 return{
  week:a.week,release:w.release,releaseLabel:WING.release[w.release],
  queue:w.queue.map((m     )=>({key:m.key,name:m.name,source:m.source,from:m.from,attempt:m.attempt})),
  buildup:w.buildup?{name:w.buildup.name,formed:w.buildup.formed,until:w.buildup.until,
   men:w.buildup.men.map((m     )=>({key:m.key,id:m.id,name:m.name,source:m.source,from:m.from,trade:m.trade,attempt:m.attempt,portraitKey:m.portraitKey}))}:null,
  course:w.course?{id:w.course.id,name:w.course.name,week:w.course.week,of:WING.weeks,formed:w.course.formed,
   on:w.course.men.filter((m     )=>m.state==='ON').length,started:w.course.men.length,
   men:w.course.men.map((m     )=>({key:m.key,id:m.id,name:m.name,source:m.source,from:m.from,trade:m.trade,attempt:m.attempt,state:m.state,
    last:m.record[m.record.length-1]||null,portraitKey:m.portraitKey})),
   events:w.course.events}:null,
  continuation:w.continuation?{id:w.continuation.id,name:w.continuation.name,week:w.continuation.week,of:WING.continuation.modules.length,
   men:w.continuation.men.map((m     )=>({key:m.key,id:m.id,name:m.name,source:m.source,state:m.state,last:m.record[m.record.length-1]||null,portraitKey:m.portraitKey})),
   modules:w.continuation.modules}:null,
  waitingContinuation:w.contQueue.map((m     )=>({key:m.key,name:m.name})),
  history:w.history,contHistory:w.contHistory,
  detachments:dets.map((d     )=>({name:d.name,operators:(d.operators||[]).length,ready:(d.operators||[]).filter(ready).length})),
  operators:dets.reduce((n     ,d     )=>n+(d.operators||[]).length,0),
  log:w.log.slice(0,30),news:w.news.slice(0,40),
  lineOpen:lineOpen(c)
 };
};
C.wingNews=function(c     ){return ensure(c).news;};
/* What the Wing has on, for the depot's "next week" (academy-classes.js). */
C.wingNext=function(c     ){
 const w=ensure(c);
 if(w.course){const leg=WING.legs.find((x     )=>x.week===w.course.week+1);
  return{text:w.course.name+', week '+(w.course.week+1)+' of '+WING.weeks+(leg?': '+leg.label.toLowerCase():'')+(w.course.week+1>=WING.weeks?' — and the board':'')+', '+w.course.men.filter((m     )=>m.state==='ON').length+' still on it'};}
 if(w.buildup)return{text:'The build-up for '+w.buildup.name+': '+w.buildup.men.length+(w.buildup.men.length===1?' man, the hills in ':' men, the hills in ')+Math.max(0,w.buildup.until-A.ensure(c).week)+' week'+(w.buildup.until-A.ensure(c).week===1?'':'s')};
 if(w.queue.length)return{text:'A selection course forms: '+w.queue.length+' waiting'};
 return null;
};
/* Every man the Wing has, for personnel.js: on a course, waiting for one, on continuation. */
C.wingPeople=function(c     ){
 const w=ensure(c),out       =[];
 const add=(m     ,where     ,state     )=>out.push({m,where,state});
 for(const m of w.queue)add(m,'Waiting for the next selection course','WAITING');
 if(w.buildup)for(const m of w.buildup.men)if(m.source==='depot')add(m,'The build-up for '+w.buildup.name,'BUILD-UP');
 if(w.course)for(const m of w.course.men)if(m.state==='ON'&&m.source==='depot')add(m,w.course.name+', week '+w.course.week,'ATTEMPTING');
 for(const m of w.contQueue)if(m.source==='depot')add(m,'Waiting for continuation','SELECTED');
 if(w.continuation)for(const m of w.continuation.men)if(m.source==='depot'&&m.state==='ON')add(m,w.continuation.name+', week '+w.continuation.week,'CONTINUATION');
 return out;
};
/* A man the Wing has, by his candidate id, wherever he is in it. */
C.wingFind=function(c     ,id     ){
 const w=ensure(c);
 const lists=[w.queue,w.buildup?w.buildup.men:[],w.course?w.course.men:[],w.contQueue,w.continuation?w.continuation.men:[]];
 for(const l of lists){const m=l.find((x     )=>x.id===id||x.key===id);if(m)return m;}
 return null;
};

/* ---- the Wing as a place ------------------------------------------------------------------------------------

   Like the depot's plan (academy.js depotScene): a readout of what the Wing is doing this week, not an
   animation. The hills empty when nobody is on them; the killing house has men in it in the week it is the
   module. Pure: academy-ui's way of drawing is wing-ui.js's. */
const WING_AREAS=[
 {key:'hills',label:'The hills',x:4,y:4,w:40,h:30,kind:'hills'},
 {key:'woods',label:'The woods',x:48,y:4,w:26,h:30,kind:'woods'},
 {key:'shed',label:'The questioning shed',x:78,y:4,w:20,h:12,kind:'inside'},
 {key:'lines',label:'The lines',x:78,y:20,w:20,h:14,kind:'inside'},
 {key:'house',label:'The killing house',x:4,y:38,w:22,h:16,kind:'inside'},
 {key:'demolitions',label:'Demolitions range',x:30,y:38,w:18,h:16,kind:'outside'},
 {key:'area',label:'The training area',x:52,y:38,w:28,h:30,kind:'outside'},
 {key:'detachments',label:'The detachments',x:84,y:38,w:14,h:30,kind:'inside'},
 {key:'office',label:'The staff',x:4,y:58,w:22,h:10,kind:'inside'},
 {key:'gate',label:'Waiting for a course',x:30,y:58,w:18,h:10,kind:'outside'}
];
const LEG_PLACE     ={hills:['hills','march'],drag:['hills','march'],woods:['woods','patrol'],questioning:['shed','sit']};
const MODULE_PLACE     ={house:['house','stand'],stalk:['area','prone'],odds:['area','crouch'],hunted:['woods','run']};
C.wingScene=function(c     ){
 const a=A.ensure(c),w=ensure(c);
 const people       =[];
 const add=(m     ,where     ,posture     ,doing     ,kind     ,extra      )=>people.push({id:m.key||m.id,name:m.name,where,posture,doing,kind,seed:hash(m.key||m.id||m.name),...(extra||{})});
 if(w.course){
  const leg=WING.legs.find((x     )=>x.week===Math.max(1,w.course.week))||WING.legs[0];
  for(const m of w.course.men){
   if(m.state!=='ON')continue;
   const [where,posture]=LEG_PLACE[leg.key]||['hills','march'];
   const last=m.record[m.record.length-1];
   add(m,where,posture,leg.label.toLowerCase()+(last?' — '+String(last.line).split(/[.;—]/)[0].toLowerCase():''),'selection',{course:w.course.name,week:w.course.week});
  }
 }
 if(w.continuation){
  const mod=WING.continuation.modules.find((x     )=>x.week===Math.max(1,w.continuation.week))||WING.continuation.modules[0];
  for(const m of w.continuation.men){
   if(m.state!=='ON')continue;
   const [where,posture]=MODULE_PLACE[mod.key]||['area','crouch'];
   add(m,where,posture,mod.label.toLowerCase(),'continuation',{course:w.continuation.name,week:w.continuation.week});
  }
 }
 for(const m of w.queue)add(m,'gate','stand','waiting for the next selection course','waiting');
 if(w.buildup)for(const m of w.buildup.men)add(m,'hills','march','the build-up for '+w.buildup.name.toLowerCase(),'selection',{course:w.buildup.name,week:0});
 for(const m of w.contQueue)add(m,'lines','stand','selected; waiting for continuation','waiting');
 /* The detachments, between tasks: in their lines, or keeping their hands in on the house and the range. */
 for(const d of (a.cadre&&a.cadre.detachments)||[])(d.operators||[]).forEach((op     ,i     )=>{
  const h=hash(op.id+':'+a.week);
  const away=op.outFor>0;
  add(op,away?'lines':h%3===0?'house':h%3===1?'demolitions':'detachments',away?'sit':'stand',
   away?'mending, '+op.outFor+' week'+(op.outFor===1?'':'s')+' to go':h%3===0?'keeping his hand in on the house':h%3===1?'on the demolitions range':'with '+d.name,
   'operator',{detachment:d.name});
 });
 /* The staff: men who have done it, where there are any — the detachments' men who served and left. */
 const alumni=((a.cadre&&a.cadre.alumni)||[]).slice(0,4);
 alumni.forEach((m     )=>add(m,w.course?'hills':w.continuation?'area':'office','stand','directing staff','staff'));
 if(!alumni.length)add({key:'ds-chief',name:'The chief instructor'},w.course?'hills':'office','stand','directing staff','staff');
 return{areas:WING_AREAS,people,week:a.week,
  course:w.course?{name:w.course.name,week:w.course.week,of:WING.weeks,leg:(WING.legs.find((x     )=>x.week===w.course.week)||{}).label||null}:null,
  continuation:w.continuation?{name:w.continuation.name,week:w.continuation.week,of:WING.continuation.modules.length,
   module:(WING.continuation.modules.find((x     )=>x.week===w.continuation.week)||{}).label||null}:null};
};

if(typeof module!=='undefined'&&module.exports)module.exports=WING;
})(typeof globalThis!=='undefined'?globalThis:this);
