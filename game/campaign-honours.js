/* GENERATED from src/campaign-honours.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Honours 2.8 — what a man is given for what he did.

   A soldier had one kind of recognition: a citation, written when the counters crossed a line, one of
   each kind per man per campaign. It was rare on purpose, and right to be — but it left nothing between
   "nothing" and "a citation", and nothing on the man to show he had been in it at all.

   Now he wears what he has, as a ribbon bar, in the order ribbons are worn:

     THE EMBER CROSS            gallantry of the highest order. Most campaigns will not see one.
     THE GALLANTRY MEDAL        gallantry in the presence of the enemy.
     MENTIONED IN DESPATCHES    his name in the despatch: a bronze leaf on the ribbon, one for each.
     THE CINDERLINE STAR        three operations on the line; a clasp at six, ten, fifteen, twenty-one.
     THE WOUND STRIPE           one for each time he was wounded badly enough to go to hospital.
     THE COMBAT BADGE           he has been in action: fired, or been hit, with the enemy in front of him.

   and after them, smaller, whatever the depot gave him (academy-classes.js): the Depot Cup, top of his
   class, best shot. Nods, not decorations.

   GALLANTRY IS RECOMMENDED, NOT SCORED. What the simulation counted — the men he went out for under
   fire, the casualties he worked on while the position was being shot at, the section he took over when
   its commander fell, the vehicle he stopped, the position he would not leave — is a recommendation at
   the level the deed warrants, and it goes up the chain. What comes back is not always what went up:
   the higher the award, the likelier it comes back a step down, and the citation says both. A man can be
   decorated posthumously; a man in their hands is not decorated while he is there.

   The awards, their names and their ribbons belong to this campaign and to no real army.

   THE SPECIAL OPERATIONS RECORD. Every recovery a detachment runs on the battlefield is kept, operation by
   operation, with its narrative — and goes into the depot's selection feed, so the program reads as a
   running story rather than a table of rates (academy-ui.js).

   Nothing here decides anything in a battle: it reads what the battle counted. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const Sim=root.CinderSim,P=Sim&&Sim.Simulation&&Sim.Simulation.prototype;

const HONOURS     ={
 awards:{
  ember:{label:'Ember Cross',short:'EC',ribbon:['#4a0f0f','#c8952e','#4a0f0f'],
   note:'Gallantry of the highest order in the presence of the enemy.'},
  gallantry:{label:'Gallantry Medal',short:'GM',ribbon:['#1f3d5c','#d9d9d9','#1f3d5c','#d9d9d9','#1f3d5c'],
   note:'Gallantry in the presence of the enemy.'},
  mention:{label:'Mentioned in Despatches',short:'MiD',ribbon:['#355c38','#6f8f4e','#355c38'],
   note:'His name in the despatch for something he did: a bronze leaf, one for each.'},
  star:{label:'Cinderline Star',short:'STAR',ribbon:['#2a2622','#b3562a','#e2b24c','#b3562a','#2a2622'],
   note:'Three operations on the line, and a clasp for each landmark after.'},
  wound:{label:'Wound Stripe',short:'WS',ribbon:['#6d1a1a','#a83232','#6d1a1a'],
   note:'Wounded in action badly enough to go to hospital.'},
  combat:{label:'Combat Badge',short:'CB',ribbon:['#4f5a45','#8e9a7c','#4f5a45'],
   note:'In action: fired, or hit, with the enemy in front of him.'}
 },
 /* The order ribbons are worn in: gallantry first, then service, then the depot's. */
 order:['ember','gallantry','mention','star','wound','combat','depot'],
 depot:{
  'Depot Cup':['#6d5a1f','#e0c25a','#6d5a1f'],
  'Depot Cup — best player':['#6d5a1f','#f2e3a0','#e0c25a','#f2e3a0','#6d5a1f'],
  'Top of the Class':['#3a4a5e','#e8e8e8','#3a4a5e'],
  'Best Shot':['#3d4a3a','#c8c8c8','#3d4a3a'],
  'Best in the Field':['#4a3d2c','#c8b48c','#4a3d2c']
 },
 star:{ops:3,clasps:[6,10,15,21,28]},
 /* How often a recommendation comes back at the level it went up at; otherwise a step down. */
 approve:{ember:.4,gallantry:.62,mention:.9},
 down:{ember:'gallantry',gallantry:'mention',mention:null},
 levels:['mention','gallantry','ember'],
 /* What each is worth when the company looks for somebody to give a section to (campaign-officers.js). */
 weight:{ember:18,gallantry:12,mention:8,citation:8,star:2,wound:1,combat:1,depot:1},
 tasks:40              // recoveries kept on the special operations record
};
C.honoursModel=HONOURS;

/* ---- what the battle counts ----------------------------------------------------------------------

   Three counters the debrief did not have, each on a function the simulation already calls: a drag
   started with the enemy in sight or rounds landing round him; a section taken over when its leader
   fell; an enemy vehicle stopped. Counting only — nothing here changes what anybody does. */
if(P){
 const tally=(u     ,k     )=>{if(!u)return;u.tally??={treated:0,dragged:0,shared:0,blastsSurvived:0,longestShot:0};u.tally[k]=(u.tally[k]||0)+1;};
 const baseDrag=P.beginDrag;
 if(baseDrag)P.beginDrag=function(u     ,patient     ){
  const started=baseDrag.call(this,u,patient);
  if(started&&this.campaign&&u&&patient&&((u.suppression||0)>.08||(u.seen||[]).length)){
   u.dragFireIds??=[];
   if(!u.dragFireIds.includes(patient.id)){u.dragFireIds.push(patient.id);tally(u,'draggedUnderFire');}
  }
  return started;
 };
 for(const name of ['knockOutVehicle','destroyVehicle']){
  const base=P[name];if(!base)continue;
  P[name]=function(v     ,reason     ,owner     ){
   const was=!!(v&&(v.knockedOut||v.destroyed));
   const out=base.apply(this,arguments);
   if(this.campaign&&v&&!was&&(v.knockedOut||v.destroyed)&&owner!=null){
    const s=this.entity?.(owner);
    if(s&&!s.vehicle&&s.team!==v.team)tally(s,'vehicles');
   }
   return out;
  };
 }
 const baseEvent=P.commandEvent;
 if(baseEvent)P.commandEvent=function(team     ,type     ,text     ){
  const out=baseEvent.apply(this,arguments);
  if(this.campaign&&type==='SUCCESSION'&&team===0){
   const m=/takes command of (.+)$/.exec(String(text||''));
   const node=m&&this.commandNet?.squads?.[m[1]];
   const u=node&&this.unitById(node.leader);
   if(u&&!u.vehicle)tally(u,'tookCommand');
  }
  return out;
 };
 const baseOutcome=P.campaignOutcome;
 if(baseOutcome)P.campaignOutcome=function(){
  const out=baseOutcome.apply(this,arguments);
  if(!out)return out;
  for(const rec of out.soldiers||[]){
   const entry=(this.campaign.fielded||[]).find((e     )=>e.id===rec.id);
   const t=(entry&&this.unitById(entry.unit)&&this.unitById(entry.unit).tally)||{};
   rec.draggedUnderFire=t.draggedUnderFire||0;rec.tookCommand=t.tookCommand||0;rec.vehicles=t.vehicles||0;
  }
  out.recoveries=(this.extraction?.history||[]).map((h     )=>({id:h.id,detachment:h.detachment,method:h.method,result:h.result,
   casualty:h.casualty,reach:h.reach,seconds:h.seconds,compromised:!!h.compromised,contacts:h.contacts||0,losses:h.losses||0,
   stabilised:!!h.stabilised,note:h.note||'',narrative:(h.narrative||[]).slice(0,6)}));
  return out;
 };
}

/* ---- gallantry ---------------------------------------------------------------------------------------- */

/* The deeds. Each reads one man's line of the operation and says what it would be recommended for, if
   anything, and in what words. */
const DEEDS=[
 {key:'carried',level:(s     )=>{const n=s.draggedUnderFire||0;
   if(n>=4||n>=3&&s.wounded)return'ember';
   if(n>=2||(s.dragged||0)>=3)return'gallantry';
   if(n>=1&&s.wounded||(s.dragged||0)>=2)return'mention';
   return null;},
  text:(s     )=>{const n=Math.max(s.draggedUnderFire||0,s.dragged||0);return'went out under fire to '+(n===1?'a wounded man':n+' wounded men')+' and dragged '+(n===1?'him':'them')+' out of the open'+(s.wounded?', and was hit doing it':'');}},
 {key:'alone',level:(s     )=>!s.lastStand?null:s.kills>=3?'ember':'gallantry',
  text:(s     )=>'was cut off and chose not to be taken'+(s.kills?', and accounted for '+s.kills+' of them before it was over':'')},
 {key:'stand',level:(s     )=>s.dead?null:s.kills>=5&&s.wounded?'gallantry':s.kills>=7?'mention':null,
  text:(s     )=>'accounted for '+s.kills+' of them'+(s.wounded?' and stayed on the position wounded':'')},
 /* Taking over a section is common — section commanders are the men most often hit — and it is not a
    deed in itself. It is one when the section came through it: most of it still there at the end, and
    the man who took it doing something with it. */
 {key:'took',level:(s     )=>{
   if(!s.tookCommand||s.dead||s.sectionStrength<3||s.sectionLost>s.sectionStrength*.4)return null;
   if(!(s.result==='VICTORY'||s.kills>=1||(s.dragged||0)>=1))return null;
   return s.result==='VICTORY'&&(s.kills>=2||(s.draggedUnderFire||0)>=1)?'gallantry':'mention';},
  text:(s     )=>'took command of '+(s.section&&s.section!=='unposted'?s.section:'his section')+' when its commander fell'+
   (s.result==='VICTORY'?', and took it on to the objective':', and kept it in the fight')},
 {key:'armour',level:(s     )=>s.vehicles>=2?'gallantry':s.vehicles>=1?'mention':null,
  text:(s     )=>s.vehicles>1?'stopped '+s.vehicles+' of their vehicles':'stopped one of their vehicles'},
 {key:'medic',level:(s     )=>s.treated>=10?'gallantry':s.treated>=6?'mention':null,
  text:(s     )=>'worked on '+s.treated+' casualties while the position was being shot at'},
 {key:'command',level:(s     )=>s.commander&&s.sectionStrength>=5&&s.sectionLost===0&&s.kills>=1?'mention':null,
  text:(s     )=>'took '+(s.section||'his section')+' through it and did not lose anybody'},
 {key:'gun',level:(s     )=>s.role==='MG'&&s.rounds>=900?'mention':null,
  text:(s     )=>'put '+s.rounds+' rounds down and the gun did not stop'}
];
HONOURS.deeds=DEEDS;
const rank=(l     )=>HONOURS.levels.indexOf(l);

/* Called by the debrief (campaign-debrief.js) in place of its old citations: the recommendations, what
   came back, and the awards on the men. Its own random stream, so the rest of the week draws exactly
   what it drew before. */
C.awardHonours=function(c     ,outcome     ,list     ,rows     ){
 const rng=C.makeRng(((c.seed^0x40a0d)+c.operation*104729)>>>0);
 const bySection=new Map((rows||[]).map((r     )=>[r.key,r]));
 const out=[];
 for(const s of list){
  if(s.captured)continue;
  const row     =s.sectionKey?bySection.get(s.sectionKey):null;
  const ctx={...s,sectionStrength:row?row.strength:0,sectionLost:row?row.lost:0,result:outcome.result};
  const hits=[];
  for(const d of DEEDS){const level=d.level(ctx);if(level)hits.push({d,level});}
  if(!hits.length)continue;
  const man=c.roster.find((x     )=>x.id===s.id);if(!man)continue;
  hits.sort((a,b)=>rank(b.level)-rank(a.level));
  const recommended=hits[0].level;
  const level=rng()<HONOURS.approve[recommended]?recommended:HONOURS.down[recommended];
  if(!level)continue;
  const a=HONOURS.awards[level];
  const award={key:level+':'+c.operation,kind:level,label:a.label,operation:c.operation,
   text:s.name+' '+hits.slice(0,2).map(h=>h.d.text(ctx)).join('; and ')+'.',
   deeds:hits.map(h=>h.d.key),posthumous:!!s.dead,
   recommended:recommended!==level?HONOURS.awards[recommended].label:null};
  man.decorations??=[];
  if(man.decorations.some((d     )=>d.key===award.key))continue;
  man.decorations.push(award);
  out.push({id:s.id,name:s.name,...award});
 }
 return out.sort((x,y)=>rank(y.kind)-rank(x.kind));
};

/* ---- service, wounds, and the program's record ----------------------------------------------------- */

C.extend({
 onOutcome(c     ,outcome     ,report     ){
  const soldiers=outcome.soldiers||[];
  const earned=[];
  for(const rec of soldiers){
   const man=c.roster.find((x     )=>x.id===rec.id);if(!man)continue;
   man.decorations??=[];
   const acted=rec.rounds>0||rec.kills>0||rec.state==='WOUNDED'||rec.state==='DEAD'||(rec.wounds||[]).length>0;
   if(acted&&!man.decorations.some((d     )=>d.kind==='combat')){
    const d={key:'combat',kind:'combat',label:HONOURS.awards.combat.label,operation:c.operation,text:'First in action in operation '+c.operation+'.'};
    man.decorations.push(d);earned.push({id:man.id,name:man.name,...d});
   }
   if(rec.state==='WOUNDED'){
    const d={key:'wound:'+c.operation,kind:'wound',label:HONOURS.awards.wound.label,operation:c.operation,
     text:'Wounded in operation '+c.operation+((rec.wounds||[])[0]?' ('+rec.wounds.map((w     )=>w.region).slice(0,2).join(', ')+')':'')+'.'};
    if(!man.decorations.some((x     )=>x.key===d.key)){man.decorations.push(d);earned.push({id:man.id,name:man.name,...d});}
   }
  }
  /* The star goes to everybody who has done three operations, alive or not, and gains its clasps. */
  for(const man of c.roster){
   if(man.state==='CAPTURED')continue;
   man.decorations??=[];
   const star=man.decorations.find((d     )=>d.kind==='star');
   const clasps=HONOURS.star.clasps.filter((n     )=>(man.operations||0)>=n).length;
   if(!star&&(man.operations||0)>=HONOURS.star.ops){
    const d={key:'star',kind:'star',label:HONOURS.awards.star.label,operation:c.operation,clasps,
     text:'Three operations on the Cinderline'+(man.state==='DEAD'?', the last of them the one he did not come back from':'')+'.'};
    man.decorations.push(d);earned.push({id:man.id,name:man.name,...d});
   }else if(star&&clasps>(star.clasps||0)){
    star.clasps=clasps;star.text=(man.operations||0)+' operations on the Cinderline: '+clasps+' clasp'+(clasps===1?'':'s')+'.';
    earned.push({id:man.id,name:man.name,...star,clasp:true});
   }
  }
  report.honours={service:earned,gallantry:(report.debrief&&report.debrief.citations)||[]};
  /* The special operations record: every recovery a detachment ran, and a line of news for each. */
  const tasks=outcome.recoveries||[];
  if(tasks.length){
   c.specialOps??={tasks:[]};
   const a=c.academy;
   for(const t of tasks){
    const rec={...t,operation:c.operation,week:a?a.week:null};
    c.specialOps.tasks.unshift(rec);
    if(a&&a.feed)a.feed.unshift({key:'task:'+c.operation+':'+t.id,week:a.week,operation:c.operation,kind:'task',
     result:t.result,text:'Operation '+c.operation+': '+t.detachment+' went in '+methodWord(t.method)+' for '+(t.casualty||'a casualty')+' — '+
      resultWord(t.result)+(t.seconds?' in '+Math.floor(t.seconds/60)+':'+String(Math.round(t.seconds%60)).padStart(2,'0'):'')+
      (t.losses?', '+t.losses+' of the team hit':'')+(t.compromised?', compromised on the way':'')+'.'});
   }
   c.specialOps.tasks=c.specialOps.tasks.slice(0,HONOURS.tasks);
   if(a&&a.feed)a.feed=a.feed.slice(0,(C.depotModel&&C.depotModel.feed)||48);
  }
 }
});
function methodWord(m     ){return({foot:'on foot',vehicle:'by vehicle',air:'by air'}       )[m]||m||'';}
function resultWord(r     ){return({RECOVERED:'brought out',DIED:'he died before they reached him',ABORTED:'called off'}       )[r]||String(r||'').toLowerCase();}

/* ---- readouts --------------------------------------------------------------------------------------- */

/* What a man wears, in the order it is worn: one ribbon per award, a count on the ones that repeat —
   the wound stripe, the leaves on a mention — clasps on the star, and the depot's after everything. */
C.ribbonsOf=function(man     ){
 const out=[];
 const list=(man&&man.decorations)||[];
 const byKind=(k     )=>list.filter((d     )=>(d.kind||'citation')===k);
 for(const k of ['ember','gallantry']){
  const got=byKind(k);
  if(got.length)out.push({kind:k,label:HONOURS.awards[k].label,short:HONOURS.awards[k].short,ribbon:HONOURS.awards[k].ribbon,count:got.length,items:got});
 }
 const mentions=[...byKind('mention'),...byKind('citation')];
 if(mentions.length)out.push({kind:'mention',label:HONOURS.awards.mention.label,short:'MiD',ribbon:HONOURS.awards.mention.ribbon,count:mentions.length,items:mentions});
 const star=byKind('star')[0];
 if(star)out.push({kind:'star',label:HONOURS.awards.star.label,short:'STAR',ribbon:HONOURS.awards.star.ribbon,clasps:star.clasps||0,count:1,items:[star]});
 const wounds=byKind('wound');
 if(wounds.length)out.push({kind:'wound',label:HONOURS.awards.wound.label,short:'WS',ribbon:HONOURS.awards.wound.ribbon,count:wounds.length,items:wounds});
 const combat=byKind('combat')[0];
 if(combat)out.push({kind:'combat',label:HONOURS.awards.combat.label,short:'CB',ribbon:HONOURS.awards.combat.ribbon,count:1,items:[combat]});
 for(const d of byKind('depot'))
  out.push({kind:'depot',label:d.label,short:'DEPOT',ribbon:HONOURS.depot[d.label]||['#555','#999','#555'],count:1,items:[d],depot:true});
 return out;
};
/* What his record is worth, when somebody is looking for a man to give a section to. */
C.honourWeight=function(man     ){
 let n=0;
 for(const d of (man&&man.decorations)||[])n+=HONOURS.weight[d.kind||'citation']||0;
 return n;
};
/* The company's honours: every gallantry award and mention, newest first, and who wears what. */
C.honoursOf=function(c     ){
 const awards       =[],wearers=[];
 for(const man of c.roster||[]){
  const ribbons=C.ribbonsOf(man);
  if(ribbons.length)wearers.push({id:man.id,name:man.name,role:man.role,state:man.state,ribbons,weight:C.honourWeight(man)});
  for(const d of man.decorations||[]){
   const k=d.kind||'citation';
   if(k==='ember'||k==='gallantry'||k==='mention'||k==='citation')awards.push({id:man.id,name:man.name,state:man.state,...d,kind:k==='citation'?'mention':k});
  }
 }
 awards.sort((x,y)=>(y.operation||0)-(x.operation||0)||rank(y.kind)-rank(x.kind));
 wearers.sort((x,y)=>y.weight-x.weight||x.name.localeCompare(y.name));
 const count     =(k     )=>awards.filter(a=>a.kind===k).length;
 return{awards,wearers,counts:{ember:count('ember'),gallantry:count('gallantry'),mention:count('mention'),
  star:wearers.filter(w=>w.ribbons.some((r     )=>r.kind==='star')).length,
  wound:wearers.reduce((n,w)=>n+((w.ribbons.find((r     )=>r.kind==='wound')||{}).count||0),0),
  combat:wearers.filter(w=>w.ribbons.some((r     )=>r.kind==='combat')).length,
  depot:wearers.filter(w=>w.ribbons.some((r     )=>r.kind==='depot')).length}};
};
C.specialOpsOf=(c     )=>(c&&c.specialOps&&c.specialOps.tasks)||[];

if(typeof module!=='undefined'&&module.exports)module.exports=HONOURS;
})(typeof globalThis!=='undefined'?globalThis:this);
