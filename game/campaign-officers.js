/* GENERATED from src/campaign-officers.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The men who decide things, and the fact that they are not interchangeable.

   Every section in this campaign was commanded by nobody. The planner made the same decision for
   all of them, at the same moment, for the same reason — so a company of ten sections was one
   mind operating ten bodies, and losing a section commander cost you a rifle.

   An officer is a man on the roster with a COMMAND STYLE: a small, coherent set of preferences
   that shows up in what his section does under fire. Not a stat block — three or four levers
   that already exist in the simulation, pushed in a direction:

     - how close he wants to fight, and whether he will close with something he cannot see;
     - how long he lets a plan run before he changes it;
     - what he does when he takes a casualty: press, consolidate, or get everybody down;
     - whether he calls for supporting fire early, late or not at all;
     - and how much his men's morale depends on him being there.

   The styles are not better and worse. A deliberate officer takes ground slowly and cheaply; an
   impetuous one takes it quickly and expensively, and sometimes takes it when a deliberate one
   would not have taken it at all. What makes them matter is that you can lose one — an officer
   is a man, he is on the roster, he can be killed, and when he is, the section he commanded gets
   whoever is next in seniority, who is somebody else.

   Command style is a gameplay model of temperament. It is not a personality inventory, it does
   not claim to predict how anybody behaves, and the names are descriptions of behaviour on a
   battlefield rather than of people. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* Each style states what it does rather than what it is worth.

   `standoff` multiplies the range his men want to fight at; `aggression` multiplies the
   planner's own aggression term; `commit` multiplies how long a plan runs before it is
   reconsidered; `rally` is how much of his men's morale is his presence; `support` is how
   readily he calls for indirect fire; `pressOnCasualty` is what happens to the section when
   somebody goes down — above one it presses, below one it goes to ground. */
const STYLES     ={
 deliberate:{
  label:'Deliberate',
  note:'Sets a base, finds the flank, and does not move until the fire is on. Slow, and cheap.',
  standoff:1.22,aggression:.78,commit:1.45,rally:1,support:1.35,pressOnCasualty:.8,
  tell:'"Nobody moves until that gun is firing."'},
 impetuous:{
  label:'Impetuous',
  note:'Closes. Takes ground nobody else would have taken, and pays for the ones he loses.',
  standoff:.72,aggression:1.4,commit:.7,rally:1.05,support:.7,pressOnCasualty:1.3,
  tell:'"We are not going to sit here being shot at. Move."'},
 cautious:{
  label:'Cautious',
  note:'Will not spend men on ground. Breaks off early and brings everybody home.',
  standoff:1.35,aggression:.62,commit:1.1,rally:.95,support:1.2,pressOnCasualty:.6,
  tell:'"That is not worth one of you. Get back behind the wall."'},
 methodical:{
  label:'Methodical',
  note:'Fire control, ammunition discipline, and a section that is never surprised.',
  standoff:1.08,aggression:.95,commit:1.25,rally:1,support:1.1,pressOnCasualty:.95,
  tell:'"Aimed shots. Tell me what you can see before you fire at it."'},
 inspiring:{
  label:'Inspiring',
  note:'His men do not break while he is standing. What happens when he stops is the problem.',
  standoff:1,aggression:1.1,commit:1,rally:1.55,support:.95,pressOnCasualty:1.1,
  tell:'"Stay with me. On me. We are going."'},
 cold:{
  label:'Cold',
  note:'Casualties do not move him and they do not move his section. Afterwards is different.',
  standoff:1.05,aggression:1.15,commit:1.3,rally:1.2,support:1,pressOnCasualty:1.15,
  tell:'"Leave him. Two of you on that corner. Now."'}
};

const OFFICERS={
 STYLES,
 /* Ranks, by how many sections he is responsible for. A campaign of this size has one company
    commander, two or three platoon commanders and a section commander per section. */
 ranks:['SGT','LT','CPT','MAJ'],
 /* What being commanded well is worth, and it is small on purpose: a good officer is worth a
    few per cent of everything, which over an operation is a man or two. */
 experiencePerOperation:.05,
 experienceCap:1,
 /* How long it takes the next man to take over when his commander is hit. Command does not
    transfer instantly — that pause is the reason losing an officer matters at all. */
 handoverSeconds:[8,26]
};
C.officerModel=OFFICERS;

const STYLE_KEYS=Object.keys(STYLES);

/* ---- who commands what --------------------------------------------------------------------- */

/* An officer's style is HIS, drawn once from his own id, so he is the same man every time he is
   looked at and two campaigns with the same seed produce the same officers. */
function makeOfficer(id     ,rng     ){
 return{
  style:STYLE_KEYS[Math.floor(rng()*STYLE_KEYS.length)],
  experience:0,
  operations:0,
  commanded:0,          // men under him across the campaign
  lost:0,               // ...and how many of them did not come back
  ground:0,             // sectors taken while he was commanding
  since:0
 };
}

/* Seniority: service first, then what he has done. A section's commander is the most senior man
   in it who is fit, which means a section that loses its commander promotes from inside itself. */
function seniority(man     ){
 /* Service, then what he has done. The role penalty is not about ability: a machine gunner or a
    medic commanding a section means the section's gun or its medic is doing something else
    while he does it, so a company gives the section to a rifleman if it has one. */
 const busy=man.role==='MG'||man.role==='MEDIC'||man.role==='AT'?-22:0;
 /* The depot picked some men for command. In a company that all passed out of the same course
    together, with the same few months of service, that is most of what seniority is. */
 const picked=man.academy?(man.academy.commission?30:man.academy.command?18:0):0;
 return (man.serviceMonths||0)+(man.operations||0)*3+(man.kills||0)*.5+
  (C.honourWeight?C.honourWeight(man):man.decorations?man.decorations.length*8:0)+busy+picked;
}

function ensure(c     ){
 if(!c.officers)c.officers={};
 const rng=C.makeRng((c.seed^0x0ff1)>>>0);
 C.orbatOf(c);
 for(const section of c.orbat.sections){
  if(section.type==='depot')continue;
  const fit=section.members
   .map((id     )=>c.roster.find((s     )=>s.id===id))
   .filter((m     )=>m&&m.state==='FIT')
   .sort((a     ,b     )=>seniority(b)-seniority(a));
  const held=section.commander&&fit.find((m     )=>m.id===section.commander);
  const pick=held||fit[0];
  if(!pick){section.commander=null;continue;}
  if(section.commander!==pick.id){
   section.commander=pick.id;
   section.commandSince=c.operation;
  }
  if(!c.officers[pick.id])c.officers[pick.id]=makeOfficer(pick.id,rng);
 }
 /* The company commander: the most senior officer in the formation. He is not a section
    commander as well — he is the man whose style colours everything that is not decided at
    section level, which in this simulation is the supporting fire and the tempo. */
 const commanders=Object.keys(c.officers)
  .map(id=>c.roster.find((s     )=>s.id===id))
  .filter(m=>m&&m.state==='FIT')
  .sort((a,b)=>seniority(b)-seniority(a));
 c.commandingOfficer=commanders.length?commanders[0].id:null;
 return c.officers;
}
C.officersOf=ensure;

function officerOf(c     ,id     ){ensure(c);return c.officers[id]||null;}
C.officerOf=officerOf;

/* Rank follows responsibility rather than time: the company commander is the company
   commander, a man holding a section is a sergeant, and the two or three most senior section
   commanders are carrying a platoon as well. */
function rankOf(c     ,id     ){
 ensure(c);
 return rankRead(c,id);
}
C.rankOf=rankOf;
/* (6.3.3) The same rank, read from the order of battle as it stands, appointing nobody: rankOf first settles who
   commands what (ensure), and the personnel database (personnel-db.js) must never write the campaign it reads. */
function rankRead(c     ,id     ){
 if(!c||!c.orbat)return null;
 if(c.commandingOfficer===id)return 'CPT';
 const section=c.orbat.sections.find((s     )=>s.commander===id);
 if(!section)return null;
 const holders=c.orbat.sections.filter((s     )=>s.commander).map((s     )=>s.commander)
  .map((x     )=>c.roster.find((m     )=>m.id===x)).filter(Boolean)
  .sort((a     ,b     )=>seniority(b)-seniority(a));
 const place=holders.findIndex((m     )=>m.id===id);
 return place>=0&&place<3?'LT':'SGT';
}
C.rankRead=rankRead;

/* Everything about an officer, for the console and the soldier card. */
function profile(c     ,id     ){
 const officer=officerOf(c,id);
 if(!officer)return null;
 const man=c.roster.find((s     )=>s.id===id);
 const style=STYLES[officer.style];
 const section=c.orbat.sections.find((s     )=>s.commander===id);
 return{
  id,name:man?man.name:id,
  rank:rankOf(c,id),
  style:officer.style,label:style.label,note:style.note,tell:style.tell,
  experience:officer.experience,
  operations:officer.operations,
  commanded:officer.commanded,lost:officer.lost,ground:officer.ground,
  /* The number that means something to a commander: how many of the men he has been given did
     not come back. It is not a score — a deliberate officer in a quiet sector will always look
     better than an impetuous one on the main axis — but it is the fact. */
  attrition:officer.commanded?officer.lost/officer.commanded:0,
  section:section?section.name:null,
  sectionKey:section?section.key:null,
  since:section?section.commandSince:null
 };
}
C.officerProfile=profile;

function roster(c     ){
 ensure(c);
 return Object.keys(c.officers)
  .map(id=>profile(c,id))
  .filter(p=>p&&c.roster.find((s     )=>s.id===p.id&&s.state!=='DEAD'))
  .sort((a     ,b     )=>(a.rank==='CPT'?-1:0)-(b.rank==='CPT'?-1:0)||b.experience-a.experience);
}
C.officerRoster=roster;

/* ---- what the battle is told ------------------------------------------------------------------ */

/* The levers, resolved per section, plus the company commander's own contribution to the two
   things he actually decides. */
function deployment(c     ){
 ensure(c);
 const out     ={sections:{},company:null};
 for(const section of c.orbat.sections){
  if(section.type==='depot'||!section.commander)continue;
  const officer=c.officers[section.commander];
  if(!officer)continue;
  const style=STYLES[officer.style];
  const skill=1+officer.experience*.35;      // a practised officer does his own thing better
  out.sections[section.key]={
   commander:section.commander,
   rank:rankOf(c,section.commander)||'SGT',
   name:(c.roster.find((m     )=>m.id===section.commander)||{}).name||'',
   style:officer.style,label:style.label,tell:style.tell,
   standoff:1+(style.standoff-1)*skill,
   aggression:1+(style.aggression-1)*skill,
   commit:1+(style.commit-1)*skill,
   rally:1+(style.rally-1)*skill,
   support:style.support,
   pressOnCasualty:1+(style.pressOnCasualty-1)*skill
  };
 }
 if(c.commandingOfficer&&c.officers[c.commandingOfficer]){
  const officer=c.officers[c.commandingOfficer];
  const style=STYLES[officer.style];
  const man=c.roster.find((s     )=>s.id===c.commandingOfficer);
  out.company={
   id:c.commandingOfficer,name:man?man.name:'',
   style:officer.style,label:style.label,tell:style.tell,
   support:style.support,aggression:style.aggression,commit:style.commit
  };
 }
 return out;
}
C.officerDeployment=deployment;

/* ---- what an operation does to them ------------------------------------------------------------- */

function applyOutcome(c     ,outcome     ,report     ,rng     ){
 ensure(c);
 const fielded=new Map((outcome.soldiers||[]).map((s     )=>[s.id,s]));
 const lostGround=outcome.result==='VICTORY';
 const notes=[];
 for(const section of c.orbat.sections){
  if(section.type==='depot'||!section.commander)continue;
  const officer=c.officers[section.commander];
  if(!officer)continue;
  const under=section.members.filter((id     )=>fielded.has(id));
  if(!under.length)continue;
  officer.operations++;
  officer.commanded+=under.length;
  officer.lost+=under.filter((id     )=>{
   const record     =fielded.get(id);
   return record.state==='DEAD'||record.state==='CAPTURED';
  }).length;
  if(lostGround)officer.ground++;
  officer.experience=clamp(officer.experience+OFFICERS.experiencePerOperation,0,OFFICERS.experienceCap);
 }
 /* Officers who were killed. This is the line in the report that people read, because a
    company knows the difference between losing six men and losing the man who was telling
    six men what to do. */
 for(const record of outcome.soldiers||[]){
  if(record.state!=='DEAD'&&record.state!=='CAPTURED')continue;
  if(!c.officers[record.id])continue;
  const man=c.roster.find((s     )=>s.id===record.id);
  const style=STYLES[c.officers[record.id].style];
  const section=c.orbat.sections.find((s     )=>s.commander===record.id);
  notes.push({
   name:man?man.name:record.id,
   rank:rankOf(c,record.id)||'SGT',
   style:style.label,
   section:section?section.name:'',
   state:record.state,
   operations:c.officers[record.id].operations
  });
  if(section)section.commander=null;
  if(c.commandingOfficer===record.id)c.commandingOfficer=null;
 }
 if(notes.length)report.officersLost=notes;
 // The list is rebuilt: sections promote from inside themselves.
 ensure(c);
 report.command=Object.values(deployment(c).sections).length;
}

function summary(c     ){
 ensure(c);
 const list     =roster(c);
 const styles     ={};
 for(const p of list)styles[p.label]=(styles[p.label]||0)+1;
 const co=c.commandingOfficer?profile(c,c.commandingOfficer):null;
 return{officers:list.length,styles,commanding:co,
  seasoned:list.filter((p     )=>p.experience>.5).length};
}
C.officerSummary=summary;

C.extend({
 onCreate(c     ){ensure(c);},
 onLoad(c     ){ensure(c);},
 onSettings(c     ,settings     ){
  const deploy=deployment(c);
  return{campaign:{...settings.campaign,officers:deploy.sections,company:deploy.company}};
 },
 onOutcome(c     ,outcome     ,report     ,rng     ){applyOutcome(c,outcome,report,rng);}
});

if(typeof module!=='undefined'&&module.exports)module.exports=OFFICERS;
})(typeof globalThis!=='undefined'?globalThis:this);
