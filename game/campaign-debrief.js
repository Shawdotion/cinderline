/* GENERATED from src/campaign-debrief.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What happened to the people, told afterwards.

   A campaign operation reported a result, a number killed and a number wounded. That is the
   shape of a casualty return and it is the wrong shape for the thing a player is actually
   attached to, which is forty men he has been fielding for six weeks.

   So every operation now produces a DEBRIEF: not a scoreboard, a set of specific facts about
   specific people, drawn from what the simulation actually counted rather than from a formula.
   Three kinds of thing:

     WHAT THEY LEARNED   Skills are earned per man, in seven separate things, by doing them —
                         and until now nobody was ever told. A man who spent an afternoon
                         firing at four hundred metres comes back a better shot by a
                         measurable amount, and the debrief is where you find out which of
                         your men are getting better at what, and which are not improving
                         because they never get to do anything.
     WHO DID WHAT        The section commander who lost nobody. The machine gunner who fired
                         eleven hundred rounds. The medic who treated nine men. The rifleman
                         who dragged two people out of the open. The man who was closest to
                         a shell and got up. These come out of counters the simulation keeps
                         anyway; what is new is that somebody reads them.
     WHAT IT COST        Named, in order. The roll of honour already exists; this is the
                         paragraph that puts it in front of you while it still means something.

   And where something genuinely exceptional happened, a CITATION, which goes on the man's
   record permanently. They are rare on purpose: a citation in every operation is a
   participation medal. (Honours 2.8: with campaign-honours.js loaded a citation is a
   recommendation for a Mention, a Gallantry Medal or the Ember Cross, and what comes back
   from the chain is what goes on him — beside the service ribbons that file also keeps.)

   Nothing here decides anything. It is a readout over data the rest of the simulation already
   produced, which is why it cannot drift out of step with what actually happened. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

const SKILL_LABEL     ={
 marksmanship:'marksmanship',handling:'weapon handling',acquisition:'target acquisition',
 observation:'observation',discipline:'fire discipline',fieldcraft:'fieldcraft',
 composure:'composure'
};

const DEBRIEF={
 /* How much a skill has to move before it is worth telling somebody about. Below this it is
    noise and a list of forty men who each improved by half a per cent is not a report. */
 notableGain:.004,
 /* Citations. Each is a specific thing that happened, with a threshold that is deliberately
    hard — most operations produce none. */
 citations:[
  {key:'stand',label:'Held the position',
   test:(s     )=>s.kills>=5&&s.wounded&&!s.dead,
   text:(s     )=>s.name+' accounted for '+s.kills+' of them and was still on the position when it was over, wounded.'},
  {key:'carried',label:'Recovered wounded under fire',
   test:(s     )=>s.dragged>=2,
   text:(s     )=>s.name+' went out and brought '+s.dragged+' men in.'},
  {key:'medic',label:'Treated under fire',
   test:(s     )=>s.treated>=6,
   text:(s     )=>s.name+' worked on '+s.treated+' casualties while the position was being shot at.'},
  {key:'gun',label:'Sustained the gun',
   test:(s     )=>s.rounds>=900&&s.role==='MG',
   text:(s     )=>s.name+' put '+s.rounds+' rounds down and the gun did not stop.'},
  {key:'command',label:'Brought his section through',
   test:(s     )=>s.commander&&s.sectionStrength>=5&&s.sectionLost===0&&s.kills>=1,
   text:(s     )=>s.name+' took his section through it and did not lose anybody.'},
  {key:'alone',label:'Fought on alone',
   test:(s     )=>s.lastStand,
   text:(s     )=>s.name+' was cut off and chose not to be taken.'}
 ]
};
C.debriefModel=DEBRIEF;

/* ---- reading the operation ------------------------------------------------------------------- */

/* One line per man who was there, built from the record the battle produced. `soldiers` entries
   carry the after-state; `skillsBefore` is what campaign-battle.js stashed when it fielded him. */
function people(c     ,outcome     ){
 const orbat=C.orbatOf(c);
 const out=[];
 for(const record of outcome.soldiers||[]){
  const man=c.roster.find((s     )=>s.id===record.id);
  if(!man)continue;
  const section=orbat.sections.find((s     )=>s.members.includes(record.id));
  const before=record.skillsBefore||{};
  const after=record.skills||{};
  const gains     ={};
  let total=0;
  for(const key of Object.keys(after)){
   const delta=(after[key]||0)-(before[key]||0);
   if(delta>DEBRIEF.notableGain){gains[key]=delta;total+=delta;}
  }
  out.push({
   id:record.id,name:man.name,role:man.role,
   section:section?section.name:'unposted',
   sectionKey:section?section.key:null,
   commander:!!(section&&section.commander===record.id),
   state:record.state,
   dead:record.state==='DEAD',
   captured:record.state==='CAPTURED',
   wounded:record.state==='WOUNDED',
   severity:record.severity||null,
   kills:record.kills||0,
   rounds:record.rounds||0,
   treated:record.treated||0,
   dragged:record.dragged||0,
   shared:record.shared||0,
   blastsSurvived:record.blastsSurvived||0,
   lastStand:!!record.lastStand,
   longestShot:record.longestShot||0,
   /* Counted for the honours (campaign-honours.js). */
   draggedUnderFire:record.draggedUnderFire||0,
   tookCommand:record.tookCommand||0,
   vehicles:record.vehicles||0,
   gains,gain:total,
   operations:man.operations,
   career:{kills:man.kills,wounds:man.wounds.length,operations:man.operations}
  });
 }
 return out;
}

/* Section-level facts, which is where a commander's name gets attached to an outcome. */
function sections(c     ,list     ){
 const by=new Map();
 for(const s of list){
  if(!s.sectionKey)continue;
  const row=by.get(s.sectionKey)||{key:s.sectionKey,name:s.section,strength:0,lost:0,kills:0,
   commander:null};
  row.strength++;
  if(s.dead||s.captured)row.lost++;
  row.kills+=s.kills;
  if(s.commander)row.commander=s.name;
  by.set(s.sectionKey,row);
 }
 return [...by.values()].sort((a,b)=>b.kills-a.kills);
}

/* The superlatives. Each is "the man who did most of X, if anybody did enough of it to be worth
   mentioning" — so a quiet operation produces a short list rather than six meaningless awards. */
function notable(list     ){
 const out       =[];
 const best=(field     ,floor     ,make     )=>{
  const top=list.filter((s     )=>s[field]>=floor).sort((a     ,b     )=>b[field]-a[field])[0];
  if(top)out.push({id:top.id,name:top.name,role:top.role,section:top.section,...make(top)});
 };
 best('kills',3,(s     )=>({what:'Most engagements',detail:s.kills+' accounted for'}));
 best('rounds',450,(s     )=>({what:'Most ammunition',detail:s.rounds+' rounds fired'}));
 best('treated',3,(s     )=>({what:'Most casualties treated',detail:s.treated+' men worked on'}));
 best('dragged',1,(s     )=>({what:'Casualties recovered',detail:s.dragged+' dragged out'}));
 best('shared',2,(s     )=>({what:'Kept others firing',detail:s.shared+' magazines passed across'}));
 best('gain',.02,(s     )=>({what:'Learned most',
  detail:Object.keys(s.gains).map(k=>SKILL_LABEL[k]).slice(0,2).join(' and ')}));
 best('blastsSurvived',4,(s     )=>({what:'Most shelled',detail:s.blastsSurvived+' bursts close enough to knock him down'}));
 best('longestShot',260,(s     )=>({what:'Longest hit',detail:Math.round(s.longestShot)+' m'}));
 return out;
}

/* Things worth saying that are not about one man. Built only from figures the operation
   actually produced, so an operation in which nothing interesting happened says so. */
function facts(c     ,outcome     ,list     ,report     ){
 const out=[];
 const fired=Object.values(outcome.expenditure||{}).reduce((a     ,b     )=>a+b,0);
 const hits=list.reduce((a     ,s     )=>a+s.kills,0);
 const rounds=list.reduce((a     ,s     )=>a+s.rounds,0);
 if(rounds>200&&hits>0)
  out.push(Math.round(rounds/hits)+' rounds fired for every man hit.');
 const untouched=list.filter((s     )=>s.state==='FIT'&&s.rounds===0).length;
 if(untouched>2)
  out.push(untouched+' men did not fire their weapons at all.');
 const carried=list.reduce((a     ,s     )=>a+s.dragged,0);
 if(carried)out.push(carried+' men were dragged out of the open by somebody.');
 if(outcome.prisonersTaken>0)
  out.push(outcome.prisonersTaken+' prisoners taken, '+(outcome.interrogations||0)+' questioned.');
 if(report.hospital)out.push('The field hospital took a week off every recovery.');
 const veterans=list.filter((s     )=>s.operations>=6&&!s.dead).length;
 if(veterans>4)out.push(veterans+' of the men who came back have now done six operations or more.');
 const green=list.filter((s     )=>s.operations<=1).length;
 if(green>5)out.push(green+' of them had never done this before.');
 const worst=list.filter((s     )=>s.dead).length;
 if(worst&&list.length)
  out.push('One man in '+Math.max(1,Math.round(list.length/worst))+' did not come back.');
 if(outcome.seconds)
  out.push('The whole thing took '+Math.floor(outcome.seconds/60)+' minutes and '+
   (outcome.seconds%60)+' seconds.');
 return out;
}

/* Citations. Rare, specific, and permanent. */
function citations(c     ,list     ,rows     ){
 const out=[];
 const bySection=new Map(rows.map((r     )=>[r.key,r]));
 for(const s of list){
  if(s.captured)continue;
  const row     =s.sectionKey?bySection.get(s.sectionKey):null;
  const context={...s,
   sectionStrength:row?row.strength:0,
   sectionLost:row?row.lost:0};
  for(const spec of DEBRIEF.citations){
   if(!spec.test(context))continue;
   const man=c.roster.find((x     )=>x.id===s.id);
   if(!man)continue;
   /* One of each per man for the whole campaign: a citation is for a thing he did, not a thing
      he keeps doing. */
   man.decorations??=[];
   if(man.decorations.some((d     )=>d.key===spec.key))continue;
   const award={key:spec.key,label:spec.label,operation:c.operation,text:spec.text(context)};
   man.decorations.push(award);
   out.push({id:s.id,name:s.name,...award});
   break;
  }
 }
 return out;
}

/* ---- the hook ---------------------------------------------------------------------------------- */

C.extend({
 onOutcome(c     ,outcome     ,report     ,rng     ){
  if(!outcome.soldiers||!outcome.soldiers.length){report.debrief=null;return;}
  const list=people(c,outcome);
  const rows=sections(c,list);
  const debrief={
   result:outcome.result,
   fielded:list.length,
   returned:list.filter(s=>s.state==='FIT').length,
   improved:list.filter(s=>s.gain>0).sort((a,b)=>b.gain-a.gain),
   notable:notable(list),
   sections:rows,
   /* The honours system when it is loaded (campaign-honours.js): recommendations that go up the chain
      and come back as awards. Without it, the citations below, as they always were. */
   citations:C.awardHonours?C.awardHonours(c,outcome,list,rows):citations(c,list,rows),
   facts:facts(c,outcome,list,report),
   lost:list.filter(s=>s.dead).map(s=>({name:s.name,role:s.role,section:s.section,
    operations:s.operations,kills:s.career.kills})),
   taken:list.filter(s=>s.captured).map(s=>({name:s.name,role:s.role,section:s.section})),
   hurt:list.filter(s=>s.wounded).map(s=>({name:s.name,role:s.role,severity:s.severity}))
  };
  report.debrief=debrief;
  c.lastDebrief=debrief;
 }
});

C.debriefOf=(c     )=>c.lastDebrief||null;
C.skillLabels=SKILL_LABEL;

if(typeof module!=='undefined'&&module.exports)module.exports=DEBRIEF;
})(typeof globalThis!=='undefined'?globalThis:this);
