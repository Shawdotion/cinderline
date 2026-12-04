/* GENERATED from src/academy-classes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Honours 2.8 — the depot's classes, its cup, and what it pins on a man.

   The depot ran courses: numbered, overlapping, each divided into four syndicates, each posting its
   men and vanishing into the history. Nothing made a course a body of men with a name that other
   bodies of men could be measured against, and nothing a man did at the depot stayed on him except
   his figures. And the week itself — what the depot did with it — was spread over five screens.

   CLASSES. Every course is a CLASS for the life of the depot: a number, a name and colours of its
   own ("Class 7 · WREN"), an order of merit — the course table read as the ranks the men are known
   by, "third of twenty-two in WREN" — and a record: bouts, cups, and what its board sent where.

   THE DEPOT CUP. Every eight weeks the classes far enough into their course to have fought (week five
   on, and not about to board) each put up a team of four — their best on the exercise table, their
   order of merit breaking ties — and play a knockout: a round a week, drawn by standing, byes to the
   top seeds, so the two best classes can only meet in the final. A tie is two legs in the depot's
   village, each team attacking once — four men against three, the fourth man of the side holding
   being the safety number. Level on legs, it goes to men put out; then to the quicker winning attack;
   then a third leg decides it. Every leg is an ordinary bout of the simulation with
   the men in it as themselves (mode-exercise.js) and is kept, like any exercise, to be watched.

   WHAT THE DEPOT PINS ON A MAN — nods, not decorations, and he takes them to the company:
     Depot Cup                 every man who played for the winning class;
     Depot Cup — best player   most put out across the cup, for the fewest times out;
     Top of the Class          first in the order of merit at the board, of a class of six or more;
     Best Shot                 the class's best measured shot — if he is genuinely good, which most
                               classes' best is not.
   A soldier's honours are won in the field (campaign-honours.js). These sit beside them, small, and
   about one man in eight of a company raised through the depot carries one.

   THE WEEK. What the depot did in a week is kept as a digest, class by class — the periods and who
   led them, the bouts, who left and why, the board, the cup, selection — so that moving time on and
   seeing what it did are one screen, not two (academy-ui.js).

   SELECTION'S FEED. The special-operations program as news: who was invited, how the cadre is going,
   who passed and which detachment he joined — and (campaign-honours.js) every recovery a detachment
   ran on the battlefield.

   Everything here draws on its own seeds, never on the courses' random stream, so a depot with the
   cup in it runs its courses exactly as one without. */
(function(root){
'use strict';
const C=root.CinderCampaign,A=root.CinderAcademy;
if(!C||!A)return;
function hash(s     ){let n=2166136261;for(const ch of String(s)){n^=ch.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
const r2=(v     )=>Math.round(v*100)/100;

const DEPOT={
 names:['ASH','FLINT','EMBER','SLATE','IRON','HOLLY','WREN','ALDER','CINDER','KESTREL','THORN','BRAND',
  'RAVEN','OAK','HEATH','LANTERN','MARSH','STONE','HALBERD','BRACKEN'],
 colours:['#b0523f','#3f6f9a','#4f8a58','#b08a2e','#7a5aa0','#2f8a8a','#a0603a','#5f6f7f','#8a4a6a','#6a7a2a'],
 cupEvery:8,        // depot weeks from one draw to the next
 cupFrom:5,         // the week of its course from which a class can enter
 cupMax:8,          // classes in one cup, at most
 team:4,            // a class's team
 defend:.75,        // of it that holds, in a leg it is defending: three against four, the fourth the safety number
 ground:'fibua',    // where ties are fought, every leg of them
 keepCups:2,        // cups whose legs are kept whole, to be watched
 digestWeeks:12,    // weeks of digest kept
 feed:48,           // items of selection news kept
 bestShot:.72,      // measured marksmanship a best shot must reach
 boardPrizes:6      // passing out of a class smaller than this, nobody is top of anything
};
C.depotModel=DEPOT;

const ROMAN=['','II','III','IV','V','VI','VII','VIII','IX','X'];
const live=(intake     )=>(intake.candidates||[]).filter((x     )=>x.state==='TRAINING');
/* The depot's own records, and every course made a class: numbered in the order they formed. */
function depot(c     ){
 const a=A.ensure(c);
 a.classSerial??=0;a.cupSerial??=0;a.cups??=[];a.digest??=[];a.feed??=[];
 const unnamed=[...a.intakes,...a.history].filter(x=>x&&!x.cls)
  .sort((x,y)=>(x.formed??0)-(y.formed??0)||String(x.id).localeCompare(String(y.id),undefined,{numeric:true}));
 for(const intake of unnamed){
  const n=++a.classSerial,lap=Math.floor((n-1)/DEPOT.names.length);
  intake.cls={number:n,name:DEPOT.names[(n-1)%DEPOT.names.length]+(lap?' '+(ROMAN[lap]||String(lap+1)):''),
   colour:DEPOT.colours[(n-1)%DEPOT.colours.length]};
 }
 return a;
}
C.depotEnsure=depot;
const clsName=(x     )=>x&&x.cls?'Class '+x.cls.number+' · '+x.cls.name:(x&&(x.name||x.course))||'a class';
C.depotClassName=clsName;

/* ---- the order of merit -------------------------------------------------------------------------- */

function orderOfMerit(intake     ){
 const on=(intake.candidates||[]).filter((x     )=>x.state==='TRAINING'||x.state==='PASSED');
 return on.slice().sort((x     ,y     )=>(y.points||0)-(x.points||0)).map((cand     ,i     )=>({id:cand.id,name:cand.name,place:i+1,of:on.length,
  points:r2(cand.points||0),syndicate:cand.syndicate,watched:!!cand.watched,field:fieldRecord(cand),
  honours:(cand.honours||[]).map((h     )=>h.label)}));
}
/* What he did when it was a fight, per bout: won, put out, and put out himself. */
function fieldScore(cand     ){
 const e=cand.exercise;
 if(!e||!e.bouts)return 0;
 return(e.wins+(e.kills||0)-(e.outs||0)*.6)/e.bouts;
}
function fieldRecord(cand     ){
 const e=cand.exercise;
 return e&&e.bouts?{bouts:e.bouts,wins:e.wins,kills:e.kills,outs:e.outs}:null;
}

/* ---- the cup ------------------------------------------------------------------------------------------ */

function boardWeek(intake     ){return(A.ACADEMY.standards[intake.standard]||A.ACADEMY.standards.normal).boardAt;}
function roundsFor(n     ){let r=0;while((1<<r)<n)r++;return r;}
/* A class goes in only if it will still be at the depot for the final. A round is played each week and a
   class boards in the week it reaches its board week, so a class in week x of its course lasts a cup of R
   rounds only if x < board − R + 2 — otherwise it was drawn, won two ties and gave the final away as a
   walkover the week it passed out. How many rounds depends on how many are in it, so it is settled. */
function eligible(a     ){
 const base=a.intakes.filter((x     )=>x.state==='RUNNING'&&x.week>=DEPOT.cupFrom&&live(x).length>=DEPOT.team);
 const lasting=(R     )=>base.filter((x     )=>x.week<boardWeek(x)-R+2);
 let rounds=roundsFor(Math.min(base.length,DEPOT.cupMax)),ok=lasting(rounds);
 for(let i=0;i<4;i++){const r=roundsFor(Math.min(ok.length,DEPOT.cupMax));if(r>=rounds)break;rounds=r;ok=lasting(rounds);}
 const R=roundsFor(Math.min(ok.length,DEPOT.cupMax));
 return ok.filter((x     )=>x.week<boardWeek(x)-R+2);
}
function pickTeam(intake     ){
 return live(intake).sort((x     ,y     )=>fieldScore(y)-fieldScore(x)||(y.points||0)-(x.points||0)||(x.id<y.id?-1:1)).slice(0,DEPOT.team);
}
function leaderOf(team     ){
 return team.slice().sort((x     ,y     )=>(y.measured?.leadership||0)-(x.measured?.leadership||0)||(y.points||0)-(x.points||0))[0];
}
function cupsWon(a     ,intake     ){return a.cups.filter((k     )=>k.state==='DONE'&&k.champion!=null&&k.entries[k.champion].intake===intake.id).length;}
function tiesWon(a     ,intake     ){
 let n=0;
 for(const k of a.cups)for(const r of k.rounds)for(const m of r.matches)
  if(!m.bye&&!m.walkover&&m.winner!=null&&k.entries[m.winner].intake===intake.id)n++;
 return n;
}
/* Standing among the classes: cups, then ties won, then how far into the course they are. */
function standing(a     ,intake     ){
 const on=live(intake);
 return cupsWon(a,intake)*1000+tiesWon(a,intake)*100+intake.week*4+on.reduce((s     ,x     )=>s+(x.points||0),0)/Math.max(1,on.length);
}
function roundLabel(n     ){return n<=2?'The final':n<=4?'Semi-finals':n<=8?'Quarter-finals':'First round';}
/* Standard seeding: 1 plays the lowest, and the top two can only meet in the final. */
function seedOrder(size     ){
 let order=[0];
 while(order.length<size){const m=order.length*2,next=[];for(const s of order)next.push(s,m-1-s);order=next;}
 return order;
}
function drawCup(c     ,a     ){
 const classes=eligible(a).sort((x     ,y     )=>standing(a,y)-standing(a,x)).slice(0,DEPOT.cupMax);
 if(classes.length<2)return null;
 const number=++a.cupSerial;
 const cup     ={id:'cup'+number,number,name:'Depot Cup No. '+number,formed:a.week,state:'RUNNING',champion:null,best:null,
  entries:classes.map((intake     ,i     )=>{const team=pickTeam(intake);
   return{intake:intake.id,cls:{...intake.cls},name:clsName(intake),course:intake.name,seed:i+1,
    team:team.map((x     )=>x.id),names:Object.fromEntries(team.map((x     )=>[x.id,x.name]))};}),
  rounds:[],tally:{}};
 let size=2;while(size<cup.entries.length)size*=2;
 const slots=seedOrder(size).map(s=>s<cup.entries.length?s:null);
 const matches=[];
 for(let i=0;i<size;i+=2)matches.push({id:cup.id+':r1:'+(i/2+1),a:slots[i],b:slots[i+1],legs:[],winner:null});
 cup.rounds.push({number:1,label:roundLabel(size),matches,done:false});
 a.cups.unshift(cup);
 A.log(a,cup.name+' is drawn: '+cup.entries.map((e     )=>e.name).join(', ')+'.');
 return cup;
}
/* A class's team as it is now: the men named at the draw, made up from the class if one of them has
   gone — hurt, discharged, withdrawn — and nobody at all if the class has passed out. */
function teamOf(a     ,entry     ){
 const intake=a.intakes.find((x     )=>x.id===entry.intake);
 if(!intake||intake.state!=='RUNNING')return[];
 const on=new Map(live(intake).map((x     )=>[x.id,x]));
 const team=entry.team.map((id     )=>on.get(id)).filter(Boolean);
 for(const x of pickTeam(intake))if(team.length<DEPOT.team&&!team.includes(x))team.push(x);
 for(const x of team)entry.names[x.id]=x.name;
 return team;
}
function candidateById(a     ,id     ){
 for(const intake of a.intakes){const x=intake.candidates.find((y     )=>y.id===id);if(x)return{cand:x,intake};}
 return null;
}
function playMatch(c     ,a     ,cup     ,round     ,match     ){
 const E=cup.entries;
 if(match.a==null||match.b==null){match.winner=match.a??match.b;match.bye=true;match.score='a bye';return;}
 const teams=[teamOf(a,E[match.a]),teamOf(a,E[match.b])];
 if(!teams[0].length||!teams[1].length){
  match.walkover=true;match.winner=teams[0].length||!teams[1].length?match.a:match.b;
  match.score='a walkover: '+E[teams[0].length?match.b:match.a].name+' has passed out';
  return;
 }
 /* Class A is always the first side and class B the second; which of them attacks alternates. The side
    holding fields three of its four, in turn, as the depot's own exercises do: at even numbers the
    defence held the village three legs in four and ties were settled on men put out. */
 const wins=[0,0],out=[0,0],quick=[Infinity,Infinity];
 const fielded=(team     ,k     )=>{const n=Math.max(1,Math.round(team.length*DEPOT.defend)),f=[];for(let i=0;i<n;i++)f.push(team[(k+i)%team.length]);return f;};
 const leg=(k     ,attacker     )=>{
  const spec={id:match.id+':'+(k+1),kind:'cup',label:cup.name+' · '+round.label+(k<2?' · leg '+(k+1):' · deciding leg'),
   ground:DEPOT.ground,attacker,seed:hash(c.seed+':'+match.id+':'+k),limit:null,
   men:teams.map((t,side)=>{const on=side===attacker?t:fielded(t,k),lead=leaderOf(on);return on.map((x     )=>C.exerciseSnapshot(x,x===lead,false));})};
  const bout=C.exerciseFight(spec);
  const w=bout.winner;
  if(w===0||w===1){wins[w]++;if(w===attacker)quick[w]=Math.min(quick[w],bout.duration||0);}
  const put=[0,0];
  for(const m of bout.men){
   if(m.out&&!m.out.own)put[1-m.team]++;
   const t=cup.tally[m.academyId]??={name:m.name||null,entry:m.team===0?match.a:match.b,bouts:0,wins:0,hits:0,outs:0};
   t.name=t.name||((spec.men[m.team].find((r     )=>r[0]===m.academyId)||[])[1]??null);
   t.bouts++;if(w===m.team)t.wins++;t.hits+=Math.max(0,m.hits-(m.fratricide||0));if(m.out)t.outs++;
   const x=candidateById(a,m.academyId);
   if(x){const k2=x.cand.cup??={bouts:0,wins:0,kills:0,outs:0};k2.bouts++;if(w===m.team)k2.wins++;k2.kills+=Math.max(0,m.hits-(m.fratricide||0));if(m.out)k2.outs++;}
  }
  out[0]+=put[0];out[1]+=put[1];
  /* A marking round in the eye in a cup tie is a marking round in the eye. */
  for(const acc of bout.accidents||[]){
   if(acc.kind!=='eye'||acc.unit==null)continue;
   const x=candidateById(a,acc.unit);if(!x||x.cand.state!=='TRAINING')continue;
   x.cand.state='INJURED';x.cand.note='A marking round in the eye at close quarters in '+cup.name+'. The mask was off.';
   a.tally.injured++;a.backsquad??=[];a.backsquad.push({...x.cand,course:x.intake.name,note:x.cand.note+' Returns to a later course when he is fit.'});
  }
  const name=(id     )=>((spec.men.flat().find(r=>r[0]===id)||[])[1])||id;
  match.legs.push({id:spec.id,seed:spec.seed,ground:spec.ground,attacker,attacking:attacker===0?match.a:match.b,
   winner:w===0?match.a:w===1?match.b:null,reason:bout.reason,duration:bout.duration||0,put,
   leaders:spec.men.map(side=>(side.find((r     )=>r[2])||[])[1]||null),
   men:bout.men.map((m     )=>({id:m.academyId,name:name(m.academyId),team:m.team,lead:!!m.lead,hits:m.hits,out:!!m.out,survived:!!m.survived})),
   standouts:(C.exerciseStandouts?C.exerciseStandouts(bout,spec):[]).map((s     )=>({...s,name:name(s.id)})),
   fought:!!(C.exerciseModel&&C.exerciseModel.simulate),spec:C.exerciseModel&&C.exerciseModel.simulate?spec:null});
 };
 leg(0,0);leg(1,1);
 const decide=()=>wins[0]!==wins[1]?(wins[0]>wins[1]?0:1):out[0]!==out[1]?(out[0]>out[1]?0:1):
  quick[0]!==quick[1]?(quick[0]<quick[1]?0:1):null;
 let w=decide();
 if(w==null){
  match.decider=true;
  leg(2,hash(match.id)%2);
  w=decide();
  /* Still level after three: the higher seed goes through, which is what the draw is for. */
  if(w==null)w=E[match.a].seed<E[match.b].seed?0:1;
 }
 match.winner=w===0?match.a:match.b;
 match.wins=wins;match.out=out;
 match.score=wins[0]+'–'+wins[1]+' on legs, '+out[0]+'–'+out[1]+' put out'+(match.decider?', after a deciding leg':'');
}
/* One round a week: the one drawn, or the next one made from its winners. */
function advanceCup(c     ,a     ,cup     ){
 let round=cup.rounds[cup.rounds.length-1];
 if(round.done){
  const winners=round.matches.map((m     )=>m.winner).filter((x     )=>x!=null);
  if(winners.length<=1){finishCup(a,cup,winners[0]??null);return null;}
  const matches=[];
  for(let i=0;i<winners.length;i+=2)matches.push({id:cup.id+':r'+(round.number+1)+':'+(i/2+1),a:winners[i],b:winners[i+1]??null,legs:[],winner:null});
  round={number:round.number+1,label:roundLabel(winners.length),matches,done:false};
  cup.rounds.push(round);
 }
 for(const m of round.matches)playMatch(c,a,cup,round,m);
 round.done=true;round.week=a.week;
 if(round.matches.length===1)finishCup(a,cup,round.matches[0].winner);
 return round;
}
function finishCup(a     ,cup     ,winner     ){
 cup.state='DONE';cup.champion=winner;cup.finished=a.week;
 const E=cup.entries;
 const rows=Object.entries     (cup.tally).map(([id,t])=>({id,...t}));
 const best=rows.filter(r=>r.bouts>=2).sort((x,y)=>(y.hits-y.outs*.5)-(x.hits-x.outs*.5)||y.wins-x.wins||(x.id<y.id?-1:1))[0];
 if(best)cup.best={id:best.id,name:best.name,cls:E[best.entry]?E[best.entry].name:null,hits:best.hits,outs:best.outs,bouts:best.bouts};
 if(winner!=null)for(const r of rows)if(r.entry===winner&&r.bouts)
  award(a,r.id,{key:'cup:'+cup.number,label:'Depot Cup',kind:'depot',week:a.week,text:'Won '+cup.name+' with '+E[winner].name+'.'});
 if(cup.best)award(a,cup.best.id,{key:'cupbest:'+cup.number,label:'Depot Cup — best player',kind:'depot',week:a.week,
  text:'Best player of '+cup.name+': '+cup.best.hits+' put out in '+cup.best.bouts+' legs, out '+cup.best.outs+(cup.best.outs===1?' time.':' times.')});
 A.log(a,cup.name+(winner!=null?' is won by '+E[winner].name:' is not decided')+(cup.best?'; best player '+cup.best.name+'.':'.'));
 /* Only the last few cups are kept whole; older ones keep their results. */
 for(const k of a.cups.filter((x     )=>x.state==='DONE').slice(DEPOT.keepCups))
  for(const r of k.rounds)for(const m of r.matches)for(const l of m.legs)l.spec=null;
}
/* A depot honour goes on the man wherever he is: still on the course, waiting for a later one, at the
   cadre, or already gone to the company — in which case it goes straight onto his record there. */
function award(a     ,id     ,honour     ,c      ){
 const pin=(x     )=>{if(!x)return;x.honours??=[];if(!x.honours.some((h     )=>h.key===honour.key))x.honours.push({...honour});};
 for(const intake of a.intakes)pin(intake.candidates.find((x     )=>x.id===id));
 for(const x of a.backsquad||[])if(x.id===id)pin(x);
 for(const x of (a.cadre&&a.cadre.running&&a.cadre.running.candidates)||[])if(x.id===id)pin(x);
 const soldier=(m     )=>{if(!m||!m.academy||m.academy.candidate!==id)return;m.decorations??=[];
  if(!m.decorations.some((d     )=>d.key===honour.key))m.decorations.push({...honour});};
 for(const m of a.posting||[])soldier(m);
 const camp=c||(award       ).campaign;
 if(camp){for(const m of camp.roster||[])soldier(m);for(const m of (camp.founding&&camp.founding.graduates)||[])soldier(m);}
}

/* ---- the board's nods ------------------------------------------------------------------------------ */

A.BOARD_HOOKS.push(function(c     ,intake     ,passed     ,order     ,board     ){
 const a=depot(c),week=a.week,cls=clsName(intake);
 if(passed.length>=DEPOT.boardPrizes){
  const top=order[0];
  if(top)award(a,top.id,{key:'top:'+intake.id,label:'Top of the Class',kind:'depot',week,
   text:'First of '+passed.length+' in the order of merit of '+cls+'.'},c);
  const shot=passed.slice().sort((x     ,y     )=>(y.measured?.marksmanship||0)-(x.measured?.marksmanship||0))[0];
  if(shot&&(shot.measured?.marksmanship||0)>=DEPOT.bestShot)award(a,shot.id,{key:'shot:'+intake.id,label:'Best Shot',kind:'depot',week,
   text:'Best shot of '+cls+', measured at '+Math.round(shot.measured.marksmanship*100)+'.'},c);
 }
 board.cls={...intake.cls};
 board.className=cls;
 board.honours=passed.filter((x     )=>x.honours&&x.honours.length).map((x     )=>({id:x.id,name:x.name,honours:x.honours.map((h     )=>h.label)}));
});

/* ---- the week ---------------------------------------------------------------------------------------- */

const LEFT     ={DISCHARGED:'Discharged',BACKSQUAD:'Backsquadded',INJURED:'Injured off',WITHDRAWN:'Withdrew',KILLED:'Killed'};
A.WEEK_HOOKS.push(function(c     ,a     ,ran     ){
 depot(c);
 (award       ).campaign=c;
 const week=a.week,groups=new Map();
 const group=(intake     )=>{
  const k=intake?intake.id:'depot';
  if(!groups.has(k))groups.set(k,{id:k,name:intake?clsName(intake):'The depot',course:intake?intake.name:null,
   colour:intake&&intake.cls?intake.cls.colour:null,week:intake?intake.week-1:null,items:[]});
  return groups.get(k);
 };
 const say=(intake     ,kind     ,text     ,ref      )=>group(intake).items.push(ref?{kind,text,ref}:{kind,text});
 a.intakes.forEach((intake     ,i     )=>{
  if(!intake.cls)return;
  for(const rec of ran[i]||[]){
   if(!rec)continue;
   if(rec.roll){
    say(intake,'board','The board: '+rec.passed+' passed out'+(rec.discharged?', '+rec.discharged+' discharged':'')+
     (rec.best?'. Top of the class, '+rec.best.name+(rec.best.stream?', to the '+rec.best.stream.toLowerCase():''):'')+'.',{board:intake.id});
    for(const h of rec.honours||[])say(intake,'honour',h.name+': '+h.honours.join(', ')+'.');
   }else if(rec.kind==='exercise'){
    const bouts=rec.bouts||[],won=bouts.filter((b     )=>b.winner!=null&&b.winner===b.attacker).length;
    if(!bouts.length){say(intake,'exercise',rec.label+': '+(rec.conditions||'not run')+'.');continue;}
    say(intake,'exercise',rec.label+': '+bouts.length+' bout'+(bouts.length===1?'':'s')+', the attack won '+won+'. Best on the day, '+(rec.top||'nobody')+'.',
     {course:intake.id,bouts:bouts.filter((b     )=>b.spec).map((b     )=>b.id)});
    const names=new Map(intake.candidates.map((x     )=>[x.id,x.name]));
    for(const s of bouts.flatMap((b     )=>(b.standouts||[]).map((x     )=>({...x}))).slice(0,4))
     say(intake,s.good?'standout':'incident',(names.get(s.id)||'A candidate')+': '+s.what+'.');
    if(rec.conditions)say(intake,'incident',rec.conditions);
   }else if(rec.fired&&rec.results&&rec.results.length){
    /* A range period fired in the simulation (academy-range.js): every detail is in the drill book. */
    const top=rec.results[0];
    say(intake,'period',rec.label+': '+(rec.drills||[]).length+' detail'+((rec.drills||[]).length===1?'':'s')+' fired'+
     (top?' — best, '+top.name+': '+String(top.line||'').split(' — ')[0]:'')+'.',{drills:(rec.drills||[]).slice()});
   }else if(rec.kind==='unscheduled'){
    if(rec.results&&rec.results.length)say(intake,'notebook','The staff set '+rec.results.length+' of the men on their list a test nobody announced.');
   }else if(rec.results&&rec.results.length){
    const top=rec.results[0];
    say(intake,'period',rec.label+(top?' — best, '+top.name+': '+String(top.line||'').split(/[.;]/)[0]:'')+'.');
   }
  }
  /* Who left the course this week, and how. */
  const now=new Set(live(intake).map((x     )=>x.id));
  const before=intake.onCourse||[...now];
  const gone     ={};
  for(const id of before){
   if(now.has(id))continue;
   const x=intake.candidates.find((y     )=>y.id===id);
   if(!x||x.state==='PASSED')continue;
   (gone[x.state]??=[]).push(x);
  }
  for(const [state,men] of (Object.entries(gone)       )){
   const hurt=state==='INJURED'||state==='KILLED';
   say(intake,state==='KILLED'?'incident':'left',(LEFT[state]||state)+': '+men.map((x     )=>x.name+(hurt&&x.note?' ('+x.note.replace(/\.$/,'').toLowerCase()+')':'')).join(', ')+'.');
  }
  intake.onCourse=intake.state==='RUNNING'?[...now]:null;
 });
 /* The cup: drawn when it is due, and a round of it every week until it is won. */
 let cup=a.cups.find((k     )=>k.state==='RUNNING');
 if(!cup&&(!a.cups.length||week-a.cups[0].formed>=DEPOT.cupEvery)){
  cup=drawCup(c,a);
  if(cup)say(null,'cup',cup.name+' is drawn: '+cup.entries.map((e     )=>e.name).join(', ')+'.',{cup:cup.id});
 }
 if(cup){
  const round=advanceCup(c,a,cup);
  const E=cup.entries;
  if(round)for(const m of round.matches){
   if(m.bye)continue;
   say(null,'cup',round.label+': '+E[m.a].name+' against '+E[m.b].name+' — '+(m.winner!=null?E[m.winner].name+' through, ':'')+m.score+'.',
    {cup:cup.id,legs:m.legs.filter((l     )=>l.spec).map((l     )=>l.id)});
  }
  if(cup.state==='DONE')say(null,'cup',cup.name+(cup.champion!=null?' is won by '+E[cup.champion].name:' is not decided')+
   (cup.best?'. Best player: '+cup.best.name+(cup.best.cls?' of '+cup.best.cls:'')+'.':'.'),{cup:cup.id});
 }
 /* Selection, as news. */
 const seen=new Set(a.feed.map((f     )=>f.key));
 /* The detachments the formation had before the depot was running are not news. */
 const news=(key     ,kind     ,text     ,quiet      )=>{
  if(quiet||seen.has(key))return;seen.add(key);
  a.feed.unshift({key,week,operation:c.operation||0,kind,text});
  say(null,'selection',text);
 };
 const cad=a.cadre||{};
 for(const d of cad.detachments||[]){
  const old=!!(d.founding||d.staff);
  news('det:'+d.name,'detachment',d.name+' is formed.',old);
  for(const o of d.operators||[])news('op:'+o.id,'operator',o.name+' joins '+d.name+'.',old);
 }
 /* Selection is the Wing's (selection.js): its week's news, as it wrote it. The detachments and who joined
    them are above. */
 if(C.wingNews){
  for(const f of C.wingNews(c).filter((f     )=>f.week===week).slice().reverse())
   if(f.kind!=='detachment'&&f.kind!=='badged')news('wing:'+f.key,f.kind,f.text);
 }else if(cad.running){
  for(const x of cad.running.candidates||[])news('invite:'+x.id,'invite',x.name+(x.course?' ('+x.course+')':'')+' is invited to attempt selection.');
  /* The cadre is news when it begins and when it ends; its progress in between is on the program's
     screen, not in the news every week. */
  if(cad.running.week<=1)news('cadre-start:'+week,'cadre','Selection has begun: '+(cad.running.candidates||[]).length+
   ' attempting, '+A.ACADEMY.selection.weeks+' weeks.');
 }
 const h=(cad.history||[])[0];
 if(h&&h.week===week){
  news('cadre-done:'+week,'result','Selection: '+h.passed+' of '+h.attempted+' passed.');
  for(const r of h.results||[])news((r.state==='PASSED'?'pass:':'rtu:')+r.id,r.state==='PASSED'?'pass':'returned',
   r.name+(r.state==='PASSED'?' passed selection.':' was returned to unit in his trade.'));
 }
 a.feed=a.feed.slice(0,DEPOT.feed);
 /* And what the log says happened that nothing above covers. */
 for(const line of a.log.filter((x     )=>x.week===week).map((x     )=>x.line))
  if(/live round|inquiry|has been closed|has formed/i.test(line))say(null,/live round|inquiry/i.test(line)?'incident':'depot',line);
 const digest={week,operation:c.operation||0,founding:!!(c.founding&&c.founding.state==='TRAINING'),classes:[...groups.values()]};
 a.digest=[digest,...a.digest.filter((d     )=>d.week!==week)].slice(0,DEPOT.digestWeeks);
 (award       ).campaign=null;
});

/* ---- readouts --------------------------------------------------------------------------------------- */

C.depotOrderOfMerit=orderOfMerit;
C.depotClasses=function(c     ){
 const a=depot(c);
 const running=a.intakes.filter((x     )=>x.state==='RUNNING').map((intake     )=>{
  const {phase}=A.phaseAt(intake.week);
  const on=live(intake);
  return{id:intake.id,course:intake.name,cls:intake.cls,name:clsName(intake),week:intake.week,boardAt:boardWeek(intake),
   phase:phase.label,phaseNote:phase.note,founding:!!intake.founding,strength:on.length,started:intake.candidates.length,
   standing:standing(a,intake),cups:cupsWon(a,intake),ties:tiesWon(a,intake),merit:orderOfMerit(intake),
   syndicates:intake.syndicates.map((s     )=>({name:s.name,points:r2(s.points),strength:s.members.filter((id     )=>on.some((x     )=>x.id===id)).length}))
    .sort((x     ,y     )=>y.points-x.points),
   last:intake.events[intake.events.length-1]||null,
   watched:on.filter((x     )=>x.watched).map((x     )=>({id:x.id,name:x.name,why:x.watched.why})),
   honours:(intake.candidates||[]).filter((x     )=>x.honours&&x.honours.length).map((x     )=>({id:x.id,name:x.name,honours:x.honours.map((h     )=>h.label)}))};
 }).sort((x     ,y     )=>y.week-x.week);
 const past=a.history.filter((h     )=>h.board).map((h     )=>({id:h.id,course:h.name,cls:h.cls,name:clsName(h),board:h.board,
  founding:!!h.founding,cups:cupsWon(a,h),ties:tiesWon(a,h)}));
 return{running,past,week:a.week};
};
C.depotCups=(c     )=>depot(c).cups;
C.depotDigest=(c     )=>depot(c).digest;
C.depotFeed=(c     )=>depot(c).feed;
/* One kept cup leg, for watching. */
C.depotCupLeg=function(c     ,legId     ){
 const a=depot(c);
 for(const k of a.cups)for(const r of k.rounds)for(const m of r.matches)for(const l of m.legs)
  if(l.id===legId)return{cup:k,round:r,match:m,leg:l};
 return null;
};
/* What next week holds, class by class: the periods, the board, the cup and the cadre. */
C.depotNext=function(c     ){
 const a=depot(c);
 const classes=a.intakes.filter((x     )=>x.state==='RUNNING').map((intake     )=>{
  const w=intake.week,{phase,ends}=A.phaseAt(w);
  const items=[];
  if(w>=boardWeek(intake))items.push({kind:'board',text:'The board sits and the class passes out'});
  else{
   for(const ev of A.EVENTS.filter((e     )=>e.week===w)){
    if(ev.kind==='board'){items.push({kind:'board',text:'The board sits and the class passes out'});break;}
    if(ev.kind==='unscheduled')continue;
    items.push({kind:ev.kind,text:ev.label+(ev.kind==='exercise'?' — force on force, every bout fought out':'')});
   }
   if(ends&&phase.cut>0)items.push({kind:'cut',text:'The end of '+phase.label.toLowerCase()+': the cut'});
  }
  return{id:intake.id,name:clsName(intake),colour:intake.cls?intake.cls.colour:null,week:w,phase:phase.label,items};
 });
 const cup=a.cups.find((k     )=>k.state==='RUNNING');
 let cupNext=null;
 if(cup){
  const last=cup.rounds[cup.rounds.length-1];
  const left=last.matches.map((m     )=>m.winner).filter((x     )=>x!=null);
  cupNext={id:cup.id,name:cup.name,text:roundLabel(left.length)+' of '+cup.name+': '+left.map((k     )=>cup.entries[k].name).join(', ')};
 }else{
  const due=!a.cups.length||a.week+1-a.cups[0].formed>=DEPOT.cupEvery;
  const could=a.intakes.filter((x     )=>x.state==='RUNNING'&&x.week+1>=DEPOT.cupFrom&&x.week+1<boardWeek(x)&&live(x).length>=DEPOT.team).length;
  if(due&&could>=2)cupNext={text:'The next Depot Cup is drawn, and its first round played'};
  else cupNext={text:'The next Depot Cup is drawn in week '+Math.max(a.week+1,(a.cups[0]?a.cups[0].formed:a.week)+DEPOT.cupEvery)+
   (could<2?', if two classes are far enough on to enter':''),later:true};
 }
 const cadre=C.wingNext?C.wingNext(c):a.cadre&&a.cadre.running?{text:'Selection, week '+(a.cadre.running.week+1)+' of '+A.ACADEMY.selection.weeks+
  (a.cadre.running.week+1>=A.ACADEMY.selection.weeks?' — the results':'')+', '+a.cadre.running.candidates.length+' attempting'}:null;
 const forms=(a.week+1)%A.ACADEMY.intakeEvery===0;
 return{week:a.week+1,classes,cup:cupNext,cadre,forms:forms?{text:'A new class forms, if the draft has the men for it'}:null};
};

if(typeof module!=='undefined'&&module.exports)module.exports={DEPOT};
})(typeof globalThis!=='undefined'?globalThis:this);
