/* GENERATED from src/academy-range.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Field Kit 3.1 — the course's range days, fired.

   The syllabus had range days and a live-firing period, and each was a figure drawn round a man's
   aptitude: "nineteen of twenty-eight, an eleven centimetre group", and nobody had seen the nineteen
   hits. Drills (drills.js, personnel.js) put any man on the range or through the shoot house in the
   simulation; now the course's own range days are exactly that. The course goes down to the range a
   detail at a time, six to a detail, and fires the practice — grouping at a hundred metres, application
   of fire, the same again in the dark — and the live pairs go through the shoot house two at a time. What
   the depot writes down is what they did: the groups on the paper, the figures down and how fast, the
   round in the unarmed figure. What it believes about a man is folded from that, as it was always folded
   from a reading, and the order of merit is made of it. Every detail goes into the formation's drill book
   and can be watched.

   It costs time, which is the point: a founding course fires twenty details on a range day. The depot's
   week runs off the page's thread (depot-worker.js), and says how far it has got. */
(function(root){
'use strict';
const C=root.CinderCampaign,A=root.CinderAcademy;
if(!C||!A||!C.drillSpec||!C.drillRun)return;
const {EVENTS,bell,round,ordinal}=A;

/* Which practice each range period is, and the details it goes down to the range in. */
const RANGE_DAYS     ={
 'range-grouping':'grouping',
 'range-app':'application',
 'range-night':'night',
 'live-pairs':'house'
};
/* `simulate` false falls back to the figure drawn round the man — kept only for tests that raise
   hundreds of campaigns to look at the shape of the depot rather than at any one range day. */
const MODEL={simulate:true};
C.rangeDayModel=MODEL;

function progress(text     ){if(typeof root.CinderProgress==='function')try{root.CinderProgress({text});}catch(e){}}

function runRangeDay(c     ,intake     ,ev     ,r     ,fallback     ){
 const practice=RANGE_DAYS[ev.key];
 const Sim=root.CinderSim&&root.CinderSim.Simulation;
 /* On paper when the depot's exercises are (a test raising hundreds of campaigns says so once, for both). */
 const paper=!MODEL.simulate||C.exerciseModel&&C.exerciseModel.simulate===false;
 if(paper||!Sim||!practice)return fallback(c,intake,ev,r);
 const a=c.academy;
 const staff=a.staff.find((s     )=>s.phase===ev.phase)||{name:'The staff',bias:0};
 const live=intake.candidates.filter((x     )=>x.state==='TRAINING');
 const per=(C.personnelModel.practices[practice]||{men:6}).men;
 const details=Math.ceil(live.length/per);
 const results=[],drills=[];
 for(let i=0,d=1;i<live.length;i+=per,d++){
  const men=live.slice(i,i+per);
  progress(intake.name+': '+ev.label.toLowerCase()+', detail '+d+' of '+details);
  const spec=C.drillSpec(c,men.map((x     )=>'a:'+x.id),practice,{salt:intake.id+':'+ev.key+':'+intake.week+':'+d});
  if(!spec)continue;
  spec.label=ev.label+', '+intake.name+(details>1?', detail '+d:'');
  spec.syllabus=ev.key;
  const outcome=C.drillRun(spec);
  if(!outcome)continue;
  C.drillRecord(c,spec,outcome);
  drills.push(spec.id);
  for(const m of outcome.men){
   const cand=men.find((x     )=>'a:'+x.id===m.id);if(!cand)continue;
   const score=C.drillScore(outcome,m),line=C.drillLine(outcome,m);
   results.push({id:cand.id,name:cand.name,score,line:line+' — {place}',drill:spec.id});
   /* Points towards the competition table, and the syndicate is its people. */
   cand.points+=score*(ev.weight||.5);
   const syn=intake.syndicates.find((s     )=>s.name===cand.syndicate);
   if(syn)syn.points+=score*(ev.weight||.5);
  }
 }
 results.sort((x,y)=>y.score-x.score);
 results.forEach((res     ,i)=>{
  res.place=i+1;res.line=res.line.replace('{place}',ordinal(i+1)+' of '+results.length);
  const cand=live.find((x     )=>x.id===res.id);
  if(cand){cand.record.push({week:intake.week,event:ev.label,score:round(res.score,3),line:res.line,drill:res.drill});
   if(cand.record.length>28)cand.record.shift();}
 });
 /* Live rounds hurt people now and then, as the syllabus says they do. */
 if(ev.injury)for(const cand of live){
  if(cand.state!=='TRAINING'||r()>=ev.injury*(1.25-(cand.measured.physical??.3)*.5))continue;
  cand.state='INJURED';
  cand.note=A.injuryNote(r)+' on the '+ev.label.toLowerCase()+'.';
  a.tally.injured++;
  a.backsquad??=[];
  a.backsquad.push({...cand,course:intake.name,note:cand.note+' Returns to a later course when he is fit.'});
 }
 const record={key:ev.key,label:ev.label,week:intake.week,kind:ev.kind,phase:ev.phase,note:ev.note,
  conditions:details+' detail'+(details===1?'':'s')+' fired, every one in the drill book',instructor:staff.name,
  results,drills,fired:true,
  top:results[0]?results[0].name:null,bottom:results[results.length-1]?results[results.length-1].name:null};
 intake.events.push(record);
 if(intake.events.length>40)intake.events.shift();
 return record;
}

/* Into the course calendar: the range periods carry their own runner, which fires them. */
const plain=A.runEvent;
for(const ev of EVENTS)if(RANGE_DAYS[ev.key]&&!ev.run)ev.run=(c     ,intake     ,e     ,r     )=>runRangeDay(c,intake,e,r,(c2     ,i2     ,e2     ,r2     )=>{
 /* The figure drawn round him, for when nothing can be fired: the event without its runner. */
 const run=e2.run;delete e2.run;try{return plain(c2,i2,e2,r2);}finally{e2.run=run;}
});
void bell;
})(typeof globalThis!=='undefined'?globalThis:this);
