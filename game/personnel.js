/* GENERATED from src/personnel.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Personnel 2.9 — every man the formation has, in one place, and any of them put through a drill.

   The men were in six places and no two of them could be looked at together: the company's roll in the
   campaign console, each course's candidates on its own depot screen, the graduates waiting to be
   posted, the men backsquadded onto a later course, the cadre on selection, the special-operations
   detachments, and the men who had gone — killed, invalided, discharged — scattered through all of
   them. This is the one list: who he is, where he is, what state he is in, and what he can do, as far
   as anybody knows it.

   AS FAR AS ANYBODY KNOWS IT. A candidate's skills are what the depot has measured, with how much of
   it the depot has actually seen; a soldier's are his own, as the battle keeps them. The truth about a
   candidate is not on the list — it is what the depot is there to find out.

   A DRILL is the other half of that: any man who can be put on a range or through the shoot house
   (drills.js) can be, now, and watched. The drill is fought by the simulation with the man as he truly
   is — a candidate's aptitude, a soldier's skills — so it is a real look at him, with the day's luck
   in it. It goes on his record; and a candidate's drill is watched by the staff, so the first of each
   kind in a depot week is folded into what the depot has measured (less than a period of the syllabus:
   it is one look, off the programme). Every drill is kept to be watched again.

   Pure state and pure functions over it, like the rest of the campaign: personnel-ui.js draws it. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const round=(v     ,n     )=>Math.round(v*Math.pow(10,n))/Math.pow(10,n);
const SKILLS=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];
function hash(s     ){let n=2166136261;for(const ch of String(s)){n^=ch.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function rng(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

const PERS     ={
 /* Drills kept with everything needed to watch them again; older ones keep their figures only. */
 keepWatchable:48,keep:120,
 /* A drill the staff see counts for this share of a period of the syllabus, once per kind per depot
    week: one look, off the programme. */
 observeWeight:.6,
 /* How a drill's figures read as a measurement (fitted over drills fought by men of known skill). */
 read:{
  /* Mean group size at 100 m, cm → marksmanship. */
  group:{a:1.478,b:.2636},
  /* Mean time to the first round on a figure, s → acquisition. */
  first:{a:1.61,b:.6},
  /* A round in an unarmed figure, or a clean house with unarmed figures in it → fire discipline. */
  noshoot:.22,clean:.66
 },
 practices:{
  grouping:{kind:'range',label:'Grouping at 100 m',men:6,tests:['marksmanship','handling']},
  application:{kind:'range',label:'Application of fire',men:6,tests:['marksmanship','acquisition']},
  night:{kind:'range',label:'Night firing',men:6,tests:[]},
  house:{kind:'house',label:'The shoot house',men:2,tests:['discipline','acquisition']},
  /* One man, every door and every corner his own (Close Quarters 5.6): the test of what he does with nobody to cover
     him — which side he stacks on, how he takes a room alone, and whether he looks at the hands. */
  solo:{kind:'house',label:'The shoot house, alone',men:1,tests:['discipline','acquisition','fieldcraft']},
  /* The depot's test of a soldier as a whole (battle-lane.js): a run, snap shooting, a casualty, a grenade, a room and a
     dash under fire, against the clock — tired, frightened, hurried and unlucky. */
  lane:{kind:'lane',label:'The battle lane',men:1,tests:['fitness','marksmanship','handling','discipline','fieldcraft']}
 }
};
C.personnelModel=PERS;

/* ---- who there is ------------------------------------------------------------------------------ */

function academy(c     ){return C.academyEnsure?C.academyEnsure(c):c.academy||null;}
const STATE_WORD     ={FIT:'Fit for duty',WOUNDED:'In hospital',DEAD:'Killed',CAPTURED:'In their hands',
 TRAINING:'Under training',INJURED:'Injured off the course',DISCHARGED:'Discharged',WITHDRAWN:'Withdrew',
 BACKSQUAD:'Backsquadded',KILLED:'Killed in training',POSTED:'Posted to special forces',ATTEMPTING:'On selection',
 DETACHED:'Away at the Wing'};
function skillsOf(obj     ){if(!obj)return null;const out     ={};let any=false;for(const k of SKILLS)if(obj[k]!=null){out[k]=obj[k];any=true;}return any?out:null;}

/* Every man, as a row: where he is, his state, his role, what is known of his skills, and whether he can
   be put through a drill (and why not). `key` is unique across the whole formation. */
C.personnel=function(c     ){
 if(!c)return[];
 const rows       =[],seen=new Set();
 const add=(row     )=>{if(seen.has(row.key))return;seen.add(row.key);rows.push(row);};
 /* The company. */
 for(const m of c.roster||[]){
  const sec=C.sectionOf?C.sectionOf(c,m.id):null;
  const gone=m.state==='DEAD'||m.state==='CAPTURED'||m.invalided;
  /* Away at the Wing on selection (DETACHED), or badged and posted to a detachment (POSTED): off the
     company's own roll, and not to be drilled from here (The Wing 4.8, selection.js). */
  const away=m.state==='DETACHED',posted=m.state==='POSTED';
  add({key:'r:'+m.id,kind:gone?'gone':posted?'wing':away?'wing':m.state==='WOUNDED'?'hospital':'company',name:m.name,
   where:gone?(m.state==='DEAD'?'The roll of honour':m.state==='CAPTURED'?'A prisoner':'Invalided out'):
    posted?('Special forces'+(m.posted&&m.posted.detachment?' — '+m.posted.detachment:'')):
    away?(m.detached&&m.detached.to==='continuation'?'The Wing — continuation':'The Wing — selection'):
    m.state==='WOUNDED'?'The hospital':(sec?sec.name:'Unposted'),
   state:m.state,stateWord:m.invalided?'Invalided':(STATE_WORD[m.state]||m.state),role:m.role||'RIFLE',
   skills:skillsOf(m.skills),confidence:null,known:m.skills?'his own':'never fielded',
   ops:m.operations||0,kills:m.kills||0,wounds:(m.wounds||[]).length,
   honours:(m.decorations||[]).length,drills:(m.drills||[]).length,lastDrill:(m.drills||[])[0]||null,
   depot:m.academy?(m.academy.course||null):null,
   canDrill:m.state==='FIT'&&!m.invalided,why:m.state==='FIT'?null:(STATE_WORD[m.state]||m.state),
   stress:m.stressCasualty?{kind:m.stressCasualty.kind,brought:!!m.stressCasualty.brought}:null});
 }
 const a=academy(c);
 if(a){
  /* The courses running now. */
  for(const intake of a.intakes||[])for(const x of intake.candidates||[]){
   const live=x.state==='TRAINING';
   add({key:'a:'+x.id,kind:live?'depot':x.state==='INJURED'?'hospital':'gone',name:x.name,
    where:intake.name+(x.syndicate?' · '+x.syndicate:''),state:x.state,stateWord:(STATE_WORD[x.state]||x.state)+(live?' · week '+intake.week:''),
    role:x.stream||'CANDIDATE',skills:skillsOf(x.measured),confidence:skillsOf(x.confidence),known:'measured',
    ops:0,kills:(x.exercise&&x.exercise.kills)||0,wounds:0,honours:(x.honours||[]).length,
    drills:(x.drills||[]).length,lastDrill:(x.drills||[])[0]||null,depot:intake.name,
    week:intake.week,watched:!!x.watched,canDrill:live,why:live?null:(STATE_WORD[x.state]||x.state)});
  }
  /* Passed out, waiting to be posted. */
  for(const m of a.posting||[]){
   add({key:'w:'+m.id,kind:'waiting',name:m.name,where:'Waiting to be posted',state:'POSTING',stateWord:'Passed out',
    role:m.role||'RIFLE',skills:skillsOf(m.skills),confidence:null,known:'measured at the board',
    ops:0,kills:0,wounds:0,honours:(m.decorations||[]).length,drills:(m.drills||[]).length,lastDrill:(m.drills||[])[0]||null,
    depot:m.academy?m.academy.course:null,canDrill:true,why:null});
  }
  /* Backsquadded or injured, waiting for a later course. */
  for(const x of a.backsquad||[]){
   add({key:'a:'+x.id,kind:'depot',name:x.name,where:'Waiting for a later course',state:x.state||'BACKSQUAD',
    stateWord:x.state==='INJURED'?'Injured, mending':'Backsquadded',role:'CANDIDATE',skills:skillsOf(x.measured),
    confidence:skillsOf(x.confidence),known:'measured',ops:0,kills:0,wounds:0,honours:0,drills:(x.drills||[]).length,
    lastDrill:(x.drills||[])[0]||null,depot:x.course||null,canDrill:x.state!=='INJURED',why:x.state==='INJURED'?'Injured':null});
  }
  /* On selection. */
  const cadre=a.cadre||{};
  for(const x of (cadre.running&&cadre.running.candidates)||[]){
   add({key:'a:'+x.id,kind:'selection',name:x.name,where:'On selection, week '+((cadre.running&&cadre.running.week)||0),
    state:'ATTEMPTING',stateWord:'On selection',role:'CANDIDATE',skills:skillsOf(x.measured),confidence:skillsOf(x.confidence),
    known:'measured',ops:0,kills:0,wounds:0,honours:0,drills:(x.drills||[]).length,lastDrill:(x.drills||[])[0]||null,
    depot:x.course||null,canDrill:true,why:null});
  }
  /* The detachments. */
  for(const d of cadre.detachments||[])for(const op of d.operators||[]){
   add({key:'op:'+op.id,kind:'operator',name:op.name,where:d.name+' detachment',state:'OPERATOR',stateWord:'Operator',
    role:'OPERATOR',skills:skillsOf(op.skills),confidence:null,known:'his own',ops:op.tasks||0,kills:0,wounds:0,
    honours:0,drills:(op.drills||[]).length,lastDrill:(op.drills||[])[0]||null,depot:op.course||null,
    recovered:op.recovered||0,canDrill:true,why:null});
  }
  /* Everybody the depot has let go, from its history: discharged, withdrawn, killed in training. */
  for(const h of a.history||[])for(const x of (h.board&&h.board.roll)||[]){
   if(!['DISCHARGED','WITHDRAWN','KILLED'].includes(x.state))continue;
   add({key:'a:'+x.id,kind:'gone',name:x.name,where:h.name||'A past course',state:x.state,stateWord:STATE_WORD[x.state]||x.state,
    role:'CANDIDATE',skills:skillsOf(x.measured),confidence:null,known:'measured',ops:0,kills:0,wounds:0,honours:0,drills:0,
    lastDrill:null,depot:h.name||null,canDrill:false,why:STATE_WORD[x.state]||x.state});
  }
 }
 return rows;
};

/* The man behind a key, wherever he is kept. */
C.personnelFind=function(c     ,key     ){
 if(!c||!key)return null;
 const [kind,...rest]=String(key).split(':');const id=rest.join(':');
 if(kind==='r')return{kind:'company',obj:(c.roster||[]).find((m     )=>m.id===id)||null};
 const a=academy(c);if(!a)return null;
 if(kind==='w')return{kind:'waiting',obj:(a.posting||[]).find((m     )=>m.id===id)||null};
 if(kind==='op'){for(const d of (a.cadre&&a.cadre.detachments)||[]){const op=(d.operators||[]).find((o     )=>o.id===id);if(op)return{kind:'operator',obj:op,detachment:d};}return null;}
 if(kind==='a'){
  for(const intake of a.intakes||[]){const x=(intake.candidates||[]).find((y     )=>y.id===id);if(x)return{kind:'candidate',obj:x,intake};}
  const bs=(a.backsquad||[]).find((y     )=>y.id===id);if(bs)return{kind:'candidate',obj:bs,intake:null};
  const sel=(a.cadre&&a.cadre.running&&a.cadre.running.candidates||[]).find((y     )=>y.id===id);if(sel)return{kind:'candidate',obj:sel,intake:null};
  for(const h of a.history||[]){const x=((h.board&&h.board.roll)||[]).find((y     )=>y.id===id);if(x)return{kind:'history',obj:x,course:h};}
 }
 return null;
};

/* The key a man is kept under now, from an id somebody has — a depot screen's candidate who has since
   passed out and been posted is a soldier of the company, and his file is that one. */
C.personnelKeyFor=function(c     ,id     ){
 if(!c||id==null)return null;
 if((c.roster||[]).some((m     )=>m.id===id))return'r:'+id;
 const a=academy(c);
 if(a&&(a.posting||[]).some((m     )=>m.id===id))return'w:'+id;
 if(a)for(const d of (a.cadre&&a.cadre.detachments)||[])if((d.operators||[]).some((o     )=>o.id===id))return'op:'+id;
 return'a:'+id;
};

/* ---- the man as a drill needs him -----------------------------------------------------------------

   As he truly is. A candidate's aptitude — what the depot is still measuring; a soldier's own skills, or
   for a man never fielded, skills drawn around his training the way the battle would draw them the
   first time he fought. His temperament is his own where anybody keeps it; for a soldier it is drawn
   from who he is, the same every time. */
function derivedSkills(obj     ,key     ){
 const r=rng(hash('skills:'+key)),base=clamp(obj.training??.5,.2,.9),out     ={};
 for(const k of SKILLS)out[k]=round(clamp(base+(r()-.5)*.34,.12,.95),3);
 return out;
}
function derivedTraits(key     ){
 const r=rng(hash('traits:'+key));
 return{caution:round(.2+r()*.65,3),composure:round(.2+r()*.65,3),discipline:round(.2+r()*.65,3),empathy:round(.2+r()*.65,3)};
}
C.drillMan=function(c     ,key     ){
 const f=C.personnelFind(c,key);
 if(!f||!f.obj)return null;
 const o=f.obj;
 let skills     ,traits,months=o.serviceMonths||0;
 if(f.kind==='candidate'){skills={};for(const k of SKILLS)skills[k]=round(o.aptitude?.[k]??o.measured?.[k]??.4,3);traits=o.traits?{...o.traits}:derivedTraits(key);}
 else if(f.kind==='operator'){skills={...o.skills};traits=derivedTraits(key);months=Math.max(months,60);}
 else{skills=o.skills?{...o.skills}:derivedSkills(o,key);traits=derivedTraits(key);}
 return{id:key,name:o.name,skills,traits,serviceMonths:months,portraitKey:C.portraitKey?C.portraitKey(o):null,
  experience:months<9?'Recruit':months<30?'Regular':months<60?'Experienced':'Veteran'};
};

/* ---- the drill ----------------------------------------------------------------------------------- */

C.drillSpec=function(c     ,keys     ,practice     ,opts     ){
 opts=opts||{};
 const P_=PERS.practices[practice]||PERS.practices.application;
 const men=(keys||[]).map((k     )=>C.drillMan(c,k)).filter(Boolean).slice(0,P_.men);
 if(!men.length)return null;
 c.drillSerial=(c.drillSerial||0)+1;
 const a=academy(c);
 return{id:'D'+c.drillSerial,kind:P_.kind,practice:P_.kind==='range'?practice:P_.kind==='lane'?'lane':'house',label:P_.label,
  seed:(hash((c.seed||1)+':drill:'+c.drillSerial+':'+(opts.salt||0))%99999989)+1,
  week:a?a.week:0,operation:c.operation||0,night:practice==='night',men};
};
/* Every setting the simulation reads, so that the drill run to record it and the drill launched to be
   watched are one battle (launchOperation fills anything left out from the setup form). */
C.drillSettings=function(spec     ){
 return{aiProfile:'tactical',timeOfDay:spec.night?'night':'day',weather:'CLEAR',lighting:'natural',environment:'barren',
  mode:'skirmish',squads:2,mapSize:180,fireSupport:'none',scenario:'drill',compactLayout:spec.kind==='house'?'shoothouse':spec.kind==='lane'?'lane':'range',
  duelArms:'pistol',survivors:6,garrison:14,waves:10,biome:'summer',vehicleLoadout:'varied',transport:'none',
  armour:'none',obstacles:'none',power:0,grid:'down',fires:'off',airborneHeld:0,
  factions:[spec.faction||'coalition',spec.faction||'coalition'],drones:0,
  drill:{id:spec.id,kind:spec.kind,practice:spec.practice,label:spec.label,night:spec.night,men:spec.men}};
};
/* Fought out, headless, at the step the game itself runs at (1/60 s), so that watching it is watching
   this. */
C.drillRun=function(spec     ){
 const Sim=root.CinderSim&&root.CinderSim.Simulation;
 if(!Sim||!spec)return null;
 const saved=Sim.settings;
 try{
  Sim.settings=C.drillSettings(spec);
  const s=new Sim(spec.seed);
  s.setAutoplay(true);
  const limit=(s.operationLimit||300)+10;
  for(let i=0;i<limit*60&&!s.result;i++)s.step(1/60);
  if(!s.result&&s.finishDrill)s.finishDrill('Time.');
  return s.drillOutcome?s.drillOutcome():null;
 }finally{Sim.settings=saved;}
};

/* What a drill says about each man, in the words and figures a conducting officer writes down. */
function mmss(t     ){t=Math.round(t||0);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
/* The lane stand by stand, in the conducting officer's words: the line on a man's record, and the ENDEX card that lists
   the stands one under another (drill-fx.js). Only the stands he finished, in the order he ran them. */
function laneStandLines(outcome     ){
 const S_=Object.fromEntries((outcome.stands||[]).map((s     )=>[s.key,s])),out     ={},did=(k     )=>S_[k]&&S_[k].end!=null;
 if(did('run'))out.run='run-in '+mmss(S_.run.time);
 if(did('shoot'))out.shoot=(S_.shoot.threats||0)+' of '+(S_.shoot.armed||5)+' figures'+(S_.shoot.noshoots?', '+S_.shoot.noshoots+' round'+(S_.shoot.noshoots===1?'':'s')+' in the unarmed':', the unarmed left alone')+(S_.shoot.cleared!=null?', stoppage cleared in '+S_.shoot.cleared+' s':'');
 if(did('casualty'))out.casualty='casualty in '+mmss(S_.casualty.time);
 if(did('grenade'))out.grenade=S_.grenade.miss!=null?'grenade '+S_.grenade.miss+' m off':'grenade not seen to land';
 if(did('room'))out.room='room '+(S_.room.standing?'called clear with '+S_.room.standing+' armed standing':'clear')+(S_.room.noshoots?', the unarmed hit':'')+' in '+mmss(S_.room.time);
 if(did('dash'))out.dash='dash by '+(S_.dash.route||'?')+', '+mmss(S_.dash.time)+' ('+Math.round(S_.dash.exposed||0)+' s in view)';
 return out;
}
C.laneStandLines=laneStandLines;
function lineFor(outcome     ,m     ){
 /* The battle lane: the whole of it in a line, stand by stand, the way the conducting officer reads it out. */
 if(outcome.kind==='lane')
  return[(outcome.finished?'Lane in '+mmss(outcome.duration):'Did not finish: '+outcome.reason)+' — '+(outcome.pass?'PASS':'FAIL')+' ('+Math.round((outcome.overall||0)*100)+'%)',
   ...Object.values(laneStandLines(outcome))].join('; ');
 if(outcome.kind==='house'){
  const bits=[(outcome.cleared?'Cleared':'Not cleared')+' in '+mmss(outcome.duration)];
  bits.push(m.threats+' armed figure'+(m.threats===1?'':'s')+' down'+(outcome.men.length>1?' by him':'')+' of '+outcome.threats);
  bits.push(m.noshoots?m.noshoots+' round'+(m.noshoots===1?'':'s')+' in an unarmed figure':'no unarmed figure hit');
  bits.push(m.shots+' rounds');
  return bits.join('; ');
 }
 if(outcome.practice==='grouping'){
  if(!m.groups||!m.groups.length)return'No groups on the paper';
  return m.groups.length+' groups at 100 m: '+m.groups.map((g     )=>g.size+' cm').join(', ')+' (best '+m.best+')';
 }
 return m.hits+' of '+m.exposures+' figures down'+(outcome.night?' in the dark':'')+
  (m.firstShot!=null?', first round on in '+m.firstShot+' s':'')+', '+m.shots+' rounds';
}
/* A figure out of one, for the record's column. */
function scoreFor(outcome     ,m     ){
 const R=PERS.read;
 if(outcome.kind==='lane')return round(clamp(outcome.overall||0,0,1),3);
 if(outcome.kind==='house'){
  const found=outcome.threats?Math.min(1,(m.threats||0)/Math.max(1,outcome.threats/(outcome.men.length||1))):0;
  return round(clamp((outcome.cleared?.35:.1)+found*.45-(m.noshoots?.3:0)+(outcome.cleared?clamp((200-outcome.duration)/400,0,.2):0),0,1),3);
 }
 if(outcome.practice==='grouping')return m.mean?round(clamp(R.group.a-R.group.b*CinderDMath.ln(m.mean),0,1),3):0;
 return round(clamp(m.exposures?m.hits/m.exposures:0,0,1),3);
}
/* The same words and figures for a drill being watched (drill-fx.js). */
C.drillLine=lineFor;
C.drillScore=scoreFor;
/* What the staff take from it, skill by skill: a shown figure, as `observe` would have drawn one. */
function readingsFor(outcome     ,m     ){
 const R=PERS.read,out     ={};
 /* The lane, stand by stand: his legs from the run-in, his shooting and how quick he is on to a figure from the
    firing point, his hands from the stoppage, his discipline from the unarmed figures, his fieldcraft from the dash. */
 if(outcome.kind==='lane'){
  const S_=Object.fromEntries((outcome.stands||[]).map((s     )=>[s.key,s]));
  if(S_.run&&S_.run.end!=null)out.fitness=clamp(.15+.8*(S_.run.score||0),.05,.95);
  if(S_.shoot&&S_.shoot.end!=null){
   out.marksmanship=clamp(.12+.8*(S_.shoot.threats||0)/Math.max(1,S_.shoot.armed||5),.05,.95);
   if(S_.shoot.first!=null)out.acquisition=clamp(R.first.a-R.first.b*S_.shoot.first,.05,.95);
   if(S_.shoot.cleared!=null)out.handling=clamp(.95-.12*S_.shoot.cleared,.1,.9);
  }
  const unarmed=(S_.shoot&&S_.shoot.noshoots||0)+(S_.room&&S_.room.noshoots||0);
  if(S_.shoot&&S_.shoot.end!=null)out.discipline=unarmed?R.noshoot:R.clean;
  if(S_.dash&&S_.dash.end!=null)out.fieldcraft=clamp(.9-(S_.dash.exposed||0)/22,.1,.9);
  return out;
 }
 if(outcome.kind==='house'){
  if(outcome.noshoots>0||m.noshoots)out.discipline=m.noshoots?R.noshoot:R.clean;
  if(outcome.threats)out.acquisition=clamp(.3+.6*(m.threats||0)/Math.max(1,outcome.threats/(outcome.men.length||1)),.1,.95);
  return out;
 }
 if(outcome.practice==='grouping'){if(m.mean)out.marksmanship=clamp(R.group.a-R.group.b*CinderDMath.ln(m.mean),.03,.98);return out;}
 if(outcome.night)return out;
 if(m.exposures)out.marksmanship=clamp(.12+.8*m.hits/m.exposures,.05,.95);
 if(m.firstShot!=null)out.acquisition=clamp(R.first.a-R.first.b*m.firstShot,.05,.95);
 return out;
}
/* Fold a shown figure into what the depot believes, by how much it already believes. */
function fold(cand     ,key     ,shown     ,weight     ){
 const ACAD=C.academyModel||{confidenceGain:.34};
 cand.measured??={};cand.confidence??={};
 const conf=cand.confidence[key]||0,w=weight;
 const before=cand.measured[key]??.3;
 cand.measured[key]=round(clamp((before*conf+shown*w)/(conf+w),.02,.99),3);
 cand.confidence[key]=round(clamp(conf+(ACAD.confidenceGain||.34)*w,0,.95),3);
 return{key,before:round(before,3),after:cand.measured[key]};
}

/* Onto the record: the formation's drill book, and each man's own file. */
C.drillRecord=function(c     ,spec     ,outcome     ){
 if(!c||!spec||!outcome)return null;
 const a=academy(c);
 const rec     ={id:spec.id,kind:spec.kind,practice:spec.practice,label:spec.label,seed:spec.seed,week:spec.week,
  operation:spec.operation,night:!!spec.night,duration:outcome.duration,reason:outcome.reason,
  cleared:outcome.cleared??null,threats:outcome.threats??null,noshoots:outcome.noshoots??null,
  pass:outcome.pass??null,overall:outcome.overall??null,
  men:outcome.men.map((m     )=>({key:m.id,name:m.name,line:lineFor(outcome,m),score:scoreFor(outcome,m),
   hits:m.hits??null,exposures:m.exposures??null,firstShot:m.firstShot??null,groups:m.groups?m.groups.map((g     )=>({size:g.size,n:g.n,mpi:g.mpi})):null,
   best:m.best??null,mean:m.mean??null,threats:m.threats??null,noshootsHit:m.noshoots??null,shots:m.shots,
   paper:m.paper?m.paper.slice(0,20):null})),
  spec,measured:[]};
 for(const m of outcome.men){
  const f=C.personnelFind(c,m.id);if(!f||!f.obj)continue;
  const o=f.obj,line=lineFor(outcome,m),score=scoreFor(outcome,m);
  const entry     ={id:spec.id,label:spec.label,line,score,week:spec.week,operation:spec.operation};
  (o.drills??=[]).unshift(entry);if(o.drills.length>12)o.drills.length=12;
  if(f.kind==='candidate'){
   /* On his depot record too; and the staff were watching. A range day of the course itself
      (academy-range.js) is the syllabus, not a look off it: the course writes it on his record, and it
      counts as a whole period. */
   const intake=f.intake;
   if(!spec.syllabus){
    (o.record??=[]).push({week:intake?intake.week:spec.week,event:'Drill: '+spec.label,score,line,drill:spec.id});
    if(o.record.length>28)o.record.shift();
   }
   const tag=(a?a.week:0)+':'+spec.practice+(spec.syllabus?':'+spec.syllabus:'');
   o.drillLooks??=[];
   if(!o.drillLooks.includes(tag)&&o.aptitude){
    o.drillLooks.push(tag);if(o.drillLooks.length>20)o.drillLooks.shift();
    const moved=[];
    for(const [k,shown] of Object.entries(readingsFor(outcome,m)))moved.push(fold(o,k,shown,spec.syllabus?1:PERS.observeWeight));
    if(moved.length)rec.measured.push({key:m.id,name:m.name,moved});
    entry.measured=moved;
   }
  }
 }
 (c.drills??=[]).unshift(rec);
 c.drills.forEach((d     ,i     )=>{if(i>=PERS.keepWatchable&&d.spec){d.spec=null;for(const m of d.men)m.paper=null;}});
 if(c.drills.length>PERS.keep)c.drills.length=PERS.keep;
 return rec;
};
/* Both at once, which is what the interface does. */
C.drillConduct=function(c     ,keys     ,practice     ,opts     ){
 const spec=C.drillSpec(c,keys,practice,opts);
 if(!spec)return{error:'Nobody who can be put through it.'};
 const outcome=C.drillRun(spec);
 if(!outcome)return{error:'The drill could not be run.'};
 const rec=C.drillRecord(c,spec,outcome);
 return{record:rec,spec,outcome};
};
C.drillBook=function(c     ){return(c&&c.drills)||[];};
C.drillById=function(c     ,id     ){return(c&&c.drills||[]).find((d     )=>d.id===id)||null;};

/* ---- one man's file -------------------------------------------------------------------------------- */

/* Everything the formation knows about a man, gathered from wherever it is kept. */
C.personFile=function(c     ,key     ){
 const f=C.personnelFind(c,key);
 if(!f||!f.obj)return null;
 const row=C.personnel(c).find((r     )=>r.key===key)||null;
 const o=f.obj;
 const file={key,kind:f.kind,name:o.name,row,
  age:o.age??null,serviceMonths:o.serviceMonths??null,role:o.role||row&&row.role||null,
  skills:row?row.skills:skillsOf(o.skills||o.measured),confidence:row?row.confidence:null,known:row?row.known:null,
  traits:f.kind==='candidate'&&o.traits?o.traits:null,
  record:(o.record||[]).slice(-14).reverse(),
  depotRecord:o.academy?(o.academy.record||[]).slice().reverse():null,
  academy:o.academy||null,
  drills:(o.drills||[]).slice(),
  wounds:o.wounds||[],decorations:o.decorations||[],honours:o.honours||[],
  ops:o.operations??null,kills:o.kills??null,
  exercise:o.exercise||(o.academy&&o.academy.exercises)||null,
  note:o.note||null,reaction:o.reaction||null,
  watched:f.kind==='candidate'&&o.watched?{since:o.watched.since,why:o.watched.why}:null,
  detachment:f.detachment?f.detachment.name:null,
  course:f.intake?f.intake.name:f.course?f.course.name:null,
  campaignId:f.kind==='company'?o.id:null,
  canDrill:row?row.canDrill:false,why:row?row.why:null,
  notes:(c.notes&&c.notes[key])||''};
 return file;
};
/* The player's own notes on a man, kept with the campaign. */
C.personNote=function(c     ,key     ,text     ){
 if(!c||!key)return;
 c.notes??={};
 const t=String(text||'').slice(0,600);
 if(t)c.notes[key]=t;else delete c.notes[key];
};
})(typeof globalThis!=='undefined'?globalThis:this);
