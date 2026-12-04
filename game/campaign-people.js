/* GENERATED from src/campaign-people.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* How the company is organised, and what the men in it are to each other.

   Two things live here because they are the same thing seen from two ends.

   THE ORDER OF BATTLE. A roster is a list; a company is not a list. It is a set of sections,
   each with a name, a job, a commander and six or seven specific men in it, and which man is in
   which section is a decision — the most consequential one available between operations and
   the only one the campaign never let you make. Stripping the machine gunners out of three
   sections to make a support section is a real choice with a real cost. So is breaking up a
   section that has been mauled and posting its survivors out, and so is refusing to, and
   fielding it at half strength because the four of them will not be split up.

   BONDS. Men who fight in the same section, operation after operation, become something the
   simulation should know about. Not a morale bonus — a set of behaviours:

     - He goes to a bonded man who is hit, first, and from further away, and through things he
       would not cross for a stranger. medical.js already models dragging casualties; this
       decides whose casualty somebody is prepared to get killed for.
     - He holds ground longer while a bonded man is still on it, and he is much harder to
       detach from a position a bonded man is lying wounded on.
     - He breaks harder when one of them is killed in front of him.

   And what follows from the third of those is GRIEF, which is the mechanism that makes a loss
   cost something after the operation it happened in. A man who loses somebody he was bonded to
   comes back changed, and the change is a behavioural one drawn from the quirk model that
   already exists: some men come back hesitant at first contact, some come back unwilling to
   leave cover, and some come back harder than they were. It wears off, mostly, over several
   operations. It does not always wear off.

   The last piece is LEARNING, which is the section rather than the man. A section that has
   fought together has a shorter command loop: its contact reports are faster and its
   reorganisation after a casualty does not need to be ordered. That is `cohesion`, it is built
   only by being in contact together, and it is destroyed by reorganising — which is the price
   of making the order of battle a live decision rather than a form.

   All of this is a gameplay model of cohesion and bereavement. It is not a clinical model of
   grief and it does not claim to be one. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* Section templates. What a section is FOR decides what it should be made of, and the campaign
   checks what you have actually put in it against that. */
const TEMPLATES     ={
 assault  :{label:'Assault section',  size:7,wants:{RIFLE:4,MG:1,GRENADIER:1,MEDIC:1},
  note:'Closes and clears. Wants numbers, one gun and somebody who can throw.'},
 support  :{label:'Support section',  size:6,wants:{MG:2,MARKSMAN:1,AT:1,MEDIC:1,SUPPLY:1},
  note:'Fixes from a distance and does not move much. Eats link.'},
 recce    :{label:'Reconnaissance patrol',size:5,wants:{SCOUT:2,MARKSMAN:1,RIFLE:1,MEDIC:1},
  note:'Small, quiet, and the reason the other side has to guess.'},
 pioneer  :{label:'Pioneer section',  size:6,wants:{ENGINEER:2,RIFLE:2,MG:1,SUPPLY:1},
  note:'Digs, breaches and builds. Turns stores into positions.'},
 antiarmour:{label:'Anti-armour team',size:5,wants:{AT:2,RIFLE:2,SUPPLY:1},
  note:'Carries the rockets, which are the most expensive thing in the store.'},
 /* An airborne section is an ordinary section that goes in by air, and the company can only
    hold one at all if it has an airstrip to fly them off. Its men are emplaned rather than
    put on the start line, and they arrive when somebody marks a drop zone. */
 airborne :{label:'Airborne section', size:6,wants:{RIFLE:3,MG:1,MEDIC:1,ENGINEER:1},
  note:'Goes in by air. Needs an airstrip, and everything about the drop is a risk.',
  needs:'airstrip'},
 depot    :{label:'Unposted',         size:99,wants:{},
  note:'On the roll and not in a section. They do not deploy.'}
};

const PEOPLE     ={
 TEMPLATES,
 /* Bonds. One operation together is an acquaintance; six is something else. */
 bondPerOperation:.085,
 bondPerSharedCasualty:.14,          // he treated him, dragged him, or gave him a magazine
 bondPerBadOperation:.12,            // they came through a defeat together
 bondDecay:.02,                      // apart, per operation
 bondCap:1,
 closeAt:.42,                        // where a bond starts changing behaviour
 deepAt:.72,
 /* Grief. Thresholds on the bond, and how long it runs. */
 griefFrom:.32,
 griefOperations:[2,7],
 hardensAt:.25,                      // chance grief hardens him instead of shaking him
 permanent:.14,                      // chance it never lifts
 griefQuirks:{
  shaken:['first-contact','cover-bound','fumbles'],
  hardened:['cool','steady'],
  reckless:['cover-shy','heavy-trigger']
 },
 /* Cohesion. Built by fighting, destroyed by posting people about. */
 cohesionPerOperation:.09,
 cohesionPerCasualty:-.05,
 cohesionOnPosting:-.16,
 cohesionDecay:.02
};
C.peopleModel=PEOPLE;

const pairKey=(a     ,b     )=>a<b?a+'|'+b:b+'|'+a;

/* ---- building the order of battle ---------------------------------------------------------- */

function sectionName(index     ){
 const NAMES=['ALPHA','BRAVO','CHARLIE','DELTA','ECHO','FOXTROT','GOLF','HOTEL',
  'INDIA','JULIET','KILO','LIMA'];
 return NAMES[index%NAMES.length]+(index>=NAMES.length?' '+(Math.floor(index/NAMES.length)+1):'');
}

/* The default organisation: as many sections as the roster supports, filled to their templates
   in the order a commander would fill them — the assault sections first, because that is what
   the company is for. */
function organise(c     ){
 const orbat     ={sections:[],version:1};
 const pool=c.roster.filter((s     )=>s.state!=='DEAD').slice();
 const plan=[];
 const total=pool.length;
 const assaults=Math.max(1,Math.round(total/7*.55));
 for(let i=0;i<assaults;i++)plan.push('assault');
 if(total>=18)plan.push('support');
 if(total>=26)plan.push('recce');
 if(total>=34)plan.push('pioneer');
 if(total>=46)plan.push('support');
 if(total>=58)plan.push('antiarmour');
 if(total>=70)plan.push('assault');

 const taken=new Set();
 plan.forEach((type,i)=>{
  const template=TEMPLATES[type];
  const section     ={key:'s'+i,name:sectionName(i),type,members:[],cohesion:.12,
   operations:0,losses:0};
  for(const [role,n] of (Object.entries(template.wants)       ))
   for(let k=0;k<n;k++){
    const pick=pool.find((s     )=>!taken.has(s.id)&&s.role===role);
    if(!pick)continue;
    taken.add(pick.id);section.members.push(pick.id);
   }
  while(section.members.length<template.size){
   const pick=pool.find((s     )=>!taken.has(s.id));
   if(!pick)break;
   taken.add(pick.id);section.members.push(pick.id);
  }
  orbat.sections.push(section);
 });
 orbat.sections.push({key:'depot',name:'UNPOSTED',type:'depot',
  members:pool.filter((s     )=>!taken.has(s.id)).map((s     )=>s.id),cohesion:0,operations:0,losses:0});
 return orbat;
}

/* A company raised through the depot (academy.js) is organised out of its course rather than off
   a list: each section takes a syndicate as its home and fills its trades from that syndicate
   first, then from the same platoon, and only then from anybody. The trades do not always allow a
   syndicate to become a section whole — five riflemen and no gunner is not a section — so most
   sections are one syndicate and a man or two from the next one along, which is what happens.

   And the men start with what fourteen weeks together gives them: a bond to everybody from their
   own syndicate short of the level that changes behaviour — one or two operations together takes
   it over — and a lighter one to the rest of the platoon. A section of men who trained together
   starts with some cohesion already. */
function organiseFounding(c     ,F     ){
 F=F||{bondSyndicate:.34,bondCourse:.1,cohesion:.3};
 const plan=organise(c);
 const men=c.roster.filter((s     )=>s.state!=='DEAD');
 const synOf=(m     )=>m.academy&&m.academy.syndicate?m.academy.course+' · '+m.academy.syndicate:null;
 const courseOf=(m     )=>m.academy?m.academy.course:null;
 const taken=new Set();
 const sections     =plan.sections.filter((s     )=>s.type!=='depot');
 for(const section of sections){
  section.members=[];
  const counts=new Map();
  for(const m of men)if(!taken.has(m.id)&&synOf(m))counts.set(synOf(m),(counts.get(synOf(m))||0)+1);
  const home=[...counts.entries()].sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1))[0];
  const homeKey=home?home[0]:null,homeCourse=homeKey?homeKey.split(' · ')[0]:null;
  const rank=(list     )=>list.slice().sort((a     ,b     )=>
   ((synOf(b)===homeKey?2:0)+(courseOf(b)===homeCourse?1:0))-((synOf(a)===homeKey?2:0)+(courseOf(a)===homeCourse?1:0)));
  const template=TEMPLATES[section.type];
  for(const [role,n] of (Object.entries(template.wants)       ))
   for(let k=0;k<n;k++){
    const pick=rank(men.filter((m     )=>!taken.has(m.id)&&m.role===role))[0];
    if(!pick)continue;
    taken.add(pick.id);section.members.push(pick.id);
   }
  while(section.members.length<template.size){
   const pick=rank(men.filter((m     )=>!taken.has(m.id)))[0];
   if(!pick)break;
   taken.add(pick.id);section.members.push(pick.id);
  }
  section.syndicate=homeKey;
  section.cohesion=F.cohesion;
 }
 c.orbat={sections:[...sections,{key:'depot',name:'UNPOSTED',type:'depot',
  members:men.filter((m     )=>!taken.has(m.id)).map((m     )=>m.id),cohesion:0,operations:0,losses:0}],version:1,founded:true};
 c.bonds={pairs:{},roll:[],grief:{}};
 for(let i=0;i<men.length;i++)for(let j=i+1;j<men.length;j++){
  const a=men[i],b=men[j];
  const v=synOf(a)&&synOf(a)===synOf(b)?F.bondSyndicate:courseOf(a)&&courseOf(a)===courseOf(b)?F.bondCourse:0;
  if(v>0)c.bonds.pairs[pairKey(a.id,b.id)]=v;
 }
 return c.orbat;
}
C.organiseFounding=organiseFounding;

function ensure(c     ){
 if(!c.orbat)c.orbat=organise(c);
 if(!c.bonds)c.bonds={pairs:{},roll:[],grief:{}};
 // Anybody on the roll and in no section goes to the unposted list; anybody dead comes off.
 const placed=new Set();
 for(const section of c.orbat.sections){
  section.members=section.members.filter((id     )=>{
   const man=c.roster.find((s     )=>s.id===id);
   if(!man||man.state==='DEAD'||man.state==='CAPTURED')return false;
   /* Posted to the staff (staff.js): in the headquarters, not in a section. */
   if(man.hq)return false;
   if(placed.has(id))return false;
   placed.add(id);return true;
  });
 }
 let depot=c.orbat.sections.find((s     )=>s.type==='depot');
 if(!depot){depot={key:'depot',name:'UNPOSTED',type:'depot',members:[],cohesion:0,
  operations:0,losses:0};c.orbat.sections.push(depot);}
 for(const man of c.roster)
  if(man.state!=='DEAD'&&man.state!=='CAPTURED'&&!man.hq&&!placed.has(man.id))depot.members.push(man.id);
 /* Understrength sections are topped up from the unposted list without being asked. A company
    does not leave replacements standing in the depot while its sections fight at four men, and
    a player who never opens this screen should still field a whole company. Anything the
    player has deliberately arranged is untouched: this only ever fills empty establishment. */
 for(const section of c.orbat.sections){
  if(section.type==='depot')continue;
  const template=TEMPLATES[section.type];
  while(section.members.length<template.size&&depot.members.length){
   /* Role first, so the machine gun section gets the machine gunner. */
   const wanted=Object.entries(template.wants).find(([role,n]     )=>
    section.members.filter((id     )=>c.roster.find((s     )=>s.id===id)?.role===role).length<n);
   let pick=wanted?depot.members.findIndex((id     )=>c.roster.find((s     )=>s.id===id)?.role===wanted[0]):-1;
   if(pick<0)pick=0;
   section.members.push(depot.members.splice(pick,1)[0]);
  }
 }
 return c.orbat;
}
C.orbatOf=ensure;

function sectionOf(c     ,id     ){
 ensure(c);
 return c.orbat.sections.find((s     )=>s.members.includes(id))||null;
}
C.sectionOf=sectionOf;

/* Posting a man. The one editing operation, and it is not free: moving somebody out of a
   section costs that section the cohesion it had built with him in it. */
function post(c     ,id     ,sectionKey     ){
 ensure(c);
 const man=c.roster.find((s     )=>s.id===id);
 if(!man)return'No such soldier.';
 if(man.state==='DEAD'||man.state==='CAPTURED')return'He is not available.';
 const to=c.orbat.sections.find((s     )=>s.key===sectionKey);
 if(!to)return'No such section.';
 const from=sectionOf(c,id);
 if(from===to)return null;
 const template=TEMPLATES[to.type];
 /* A posting into a full section is not refused — it DISPLACES. Somebody comes out, because
    that is what happens: a section at establishment that is given another machine gunner gives
    up a rifleman. Refusing instead made the order of battle uneditable the moment the depot
    had filled every section, which is nearly always. The displaced man goes to the unposted
    list, and the top-up pass above generally walks him straight into the gap this posting has
    just made in the section the first man came from — which is a swap, and is what was wanted. */
 let displaced     =null;
 if(to.type!=='depot'&&to.members.length>=template.size){
  displaced=to.members.filter((m     )=>m!==id).pop();
  if(displaced==null)return to.name+' is at establishment ('+template.size+').';
  to.members=to.members.filter((m     )=>m!==displaced);
 }
 if(from){
  from.members=from.members.filter((m     )=>m!==id);
  from.cohesion=clamp(from.cohesion+PEOPLE.cohesionOnPosting,0,1);
 }
 to.members.push(id);
 to.cohesion=clamp(to.cohesion+PEOPLE.cohesionOnPosting*.5,0,1);
 if(displaced!=null){
  const depot=c.orbat.sections.find((s     )=>s.type==='depot');
  if(from&&from.members.length<TEMPLATES[from.type].size&&from.type!=='depot')from.members.push(displaced);
  else depot.members.push(displaced);
 }
 return null;
}
C.postSoldier=post;

function renameSection(c     ,key     ,name     ){
 ensure(c);
 const section=c.orbat.sections.find((s     )=>s.key===key);
 if(!section||section.type==='depot')return'That section cannot be renamed.';
 section.name=String(name||'').toUpperCase().slice(0,14)||section.name;
 return null;
}
C.renameSection=renameSection;

function retype(c     ,key     ,type     ){
 ensure(c);
 const section=c.orbat.sections.find((s     )=>s.key===key);
 if(!section||section.type==='depot')return'That section cannot be re-roled.';
 if(!TEMPLATES[type]||type==='depot')return'No such section type.';
 const needs=TEMPLATES[type].needs;
 if(needs&&!(C.hasFacility&&C.hasFacility(c,needs)))
  return'That needs a working '+
   ((C.infrastructureModel&&C.infrastructureModel.FACILITIES[needs]||{}).label||needs).toLowerCase()+'.';
 section.type=type;
 /* Re-roling is a bigger change than posting one man: the section has to learn a different
    job, and everything it knew about the old one is worth less. */
 section.cohesion=clamp(section.cohesion*.55,0,1);
 while(section.members.length>TEMPLATES[type].size){
  const id=section.members.pop();
  c.orbat.sections.find((s     )=>s.type==='depot').members.push(id);
 }
 return null;
}
C.retypeSection=retype;

function addSection(c     ,type     ){
 ensure(c);
 if(!TEMPLATES[type]||type==='depot')return'No such section type.';
 const needs=TEMPLATES[type].needs;
 if(needs&&!(C.hasFacility&&C.hasFacility(c,needs)))
  return'That needs a working '+
   ((C.infrastructureModel&&C.infrastructureModel.FACILITIES[needs]||{}).label||needs).toLowerCase()+'.';
 const fighting=c.orbat.sections.filter((s     )=>s.type!=='depot');
 if(fighting.length>=12)return'Twelve sections is the establishment.';
 /* The next key nobody has had. It was the section count plus Math.random(), which made a
    campaign replayed from the same seed differ, and could hand a new section the key of a
    standing one — or of one disbanded earlier, whose records would then have been its. */
 const used=c.orbat.sections.map((s     )=>/^s(\d+)$/.exec(s.key)).filter(Boolean).map((m     )=>+m[1]);
 c.orbat.nextKey=Math.max(c.orbat.nextKey||0,used.length?Math.max(...used)+1:0,c.orbat.sections.length);
 const section     ={
  key:'s'+(c.orbat.nextKey++),
  name:sectionName(fighting.length),type,members:[],cohesion:0,operations:0,losses:0};
 c.orbat.sections.splice(fighting.length,0,section);
 /* A new section is formed out of the company, not out of nowhere. It takes its establishment
    from the unposted list first and then from whichever sections are fullest, preferring men
    of the role it wants — which is what raising a support section actually costs you, and is
    the reason it is a decision rather than a button. */
 const template=TEMPLATES[type];
 const donors=()=>c.orbat.sections
  .filter((s     )=>s!==section&&(s.type==='depot'||s.members.length>3))
  .sort((a     ,b     )=>(b.type==='depot'?99:b.members.length)-(a.type==='depot'?99:a.members.length));
 for(const [role,wanted] of (Object.entries(template.wants)       )){
  for(let i=0;i<wanted&&section.members.length<template.size;i++){
   let taken=null;
   for(const donor of donors()){
    const at=donor.members.findIndex((id     )=>c.roster.find((m     )=>m.id===id&&m.role===role));
    if(at<0)continue;
    taken=donor.members.splice(at,1)[0];
    if(donor.type!=='depot')donor.cohesion=clamp(donor.cohesion+PEOPLE.cohesionOnPosting,0,1);
    break;
   }
   if(taken)section.members.push(taken);
  }
 }
 while(section.members.length<Math.min(template.size,4)){
  const donor=donors()[0];
  if(!donor||!donor.members.length)break;
  const taken=donor.members.pop();
  if(donor.type!=='depot')donor.cohesion=clamp(donor.cohesion+PEOPLE.cohesionOnPosting,0,1);
  section.members.push(taken);
 }
 return null;
}
C.addSection=addSection;

function disbandSection(c     ,key     ){
 ensure(c);
 const section=c.orbat.sections.find((s     )=>s.key===key);
 if(!section||section.type==='depot')return'That section cannot be disbanded.';
 const depot=c.orbat.sections.find((s     )=>s.type==='depot');
 depot.members.push(...section.members);
 c.orbat.sections=c.orbat.sections.filter((s     )=>s!==section);
 return null;
}
C.disbandSection=disbandSection;

/* How well a section matches what it is supposed to be. Shown, not enforced: a support section
   with no machine guns in it is allowed, and it is also a support section with no machine guns
   in it. */
function readiness(c     ,section     ){
 ensure(c);
 const template=TEMPLATES[section.type];
 const have     ={};
 for(const id of section.members){
  const man=c.roster.find((s     )=>s.id===id);
  if(!man)continue;
  have[man.role]=(have[man.role]||0)+1;
 }
 const missing=[];
 for(const [role,n] of (Object.entries(template.wants)       )){
  const short=n-(have[role]||0);
  if(short>0)missing.push({role,short});
 }
 const fit=section.members.filter((id     )=>c.roster.find((s     )=>s.id===id)?.state==='FIT').length;
 return{
  strength:section.members.length,establishment:template.size,
  fit,missing,
  deployable:fit>=Math.max(2,Math.ceil(template.size*.5)),
  cohesion:section.cohesion
 };
}
C.sectionReadiness=readiness;

/* ---- bonds --------------------------------------------------------------------------------- */

function bondBetween(c     ,a     ,b     ){
 ensure(c);
 return c.bonds.pairs[pairKey(a,b)]||0;
}
C.bondBetween=bondBetween;

function bondsOf(c     ,id     ){
 ensure(c);
 const out=[];
 for(const [key,strength] of Object.entries(c.bonds.pairs)){
  const [a,b]=key.split('|');
  if(a!==id&&b!==id)continue;
  const other=c.roster.find((s     )=>s.id===(a===id?b:a));
  if(!other)continue;
  out.push({id:other.id,name:other.name,state:other.state,strength});
 }
 return out.sort((x     ,y     )=>y.strength-x.strength);
}
C.bondsOf=bondsOf;

function strengthen(c     ,a     ,b     ,amount     ){
 const key=pairKey(a,b);
 c.bonds.pairs[key]=clamp((c.bonds.pairs[key]||0)+amount,0,PEOPLE.bondCap);
}

/* ---- what an operation does to all of it ------------------------------------------------------- */

function applyOutcome(c     ,outcome     ,report     ,rng     ){
 ensure(c);
 const fielded=new Set((outcome.soldiers||[]).map((s     )=>s.id));
 const bad=outcome.result==='DEFEAT';

 /* Bonds form inside sections, between men who were both there. Two men in different sections
    who happened to be on the same field are not comrades; they are colleagues. */
 for(const section of c.orbat.sections){
  if(section.type==='depot')continue;
  const there=section.members.filter((id     )=>fielded.has(id));
  if(there.length<2)continue;
  section.operations++;
  for(let i=0;i<there.length;i++)for(let j=i+1;j<there.length;j++)
   strengthen(c,there[i],there[j],PEOPLE.bondPerOperation+(bad?PEOPLE.bondPerBadOperation:0));
  section.cohesion=clamp(section.cohesion+PEOPLE.cohesionPerOperation,0,1);
 }

 /* Somebody who was carried is somebody who owes somebody. The battle reports who treated,
    dragged or resupplied whom, by campaign id, and this is the strongest bond in the model
    because it is the one a man would tell you about. */
 for(const [helper,helped] of outcome.helped||[]){
  if(!helper||!helped||helper===helped)continue;
  strengthen(c,helper,helped,PEOPLE.bondPerSharedCasualty);
 }

 // Apart, the bond fades. Slowly, and never to nothing while they are both on the roll.
 for(const key of Object.keys(c.bonds.pairs)){
  const [a,b]=key.split('|');
  if(fielded.has(a)&&fielded.has(b))continue;
  c.bonds.pairs[key]=clamp(c.bonds.pairs[key]-PEOPLE.bondDecay,0,PEOPLE.bondCap);
  if(c.bonds.pairs[key]<=0)delete c.bonds.pairs[key];
 }

 /* The dead. Everything below is the reason a campaign that kills one man should feel
    different afterwards, and it is deliberately not a number on a morale bar: the men who
    were bonded to him come back different, and they come back different in a way that shows
    up in what they do under fire. */
 const killed=(outcome.soldiers||[]).filter((s     )=>s.state==='DEAD');
 for(const record of killed){
  const man=c.roster.find((s     )=>s.id===record.id);
  if(!man)continue;
  const section=sectionOf(c,record.id);
  if(section){section.losses++;section.cohesion=clamp(section.cohesion+PEOPLE.cohesionPerCasualty,0,1);}
  const mourners=bondsOf(c,record.id).filter((b     )=>b.strength>=PEOPLE.griefFrom&&
   c.roster.find((s     )=>s.id===b.id)?.state!=='DEAD');
  c.bonds.roll.unshift({
   id:man.id,name:man.name,operation:c.operation,
   role:man.role,operations:man.operations,kills:man.kills,
   section:section?section.name:'unposted',
   mournedBy:mourners.map(m=>m.name)
  });
  for(const mourner of mourners)grieve(c,mourner.id,man,mourner.strength,rng,report);
 }
 c.bonds.roll=c.bonds.roll.slice(0,200);

 // Grief lifts, or it does not.
 for(const [id,grief] of (Object.entries(c.bonds.grief)       )){
  if(grief.permanent)continue;
  grief.operations--;
  if(grief.operations<=0){
   const man=c.roster.find((s     )=>s.id===id);
   if(man&&man.quirks&&grief.quirk)
    man.quirks=man.quirks.filter((q     )=>!(q.id===grief.quirk&&q.fromGrief));
   delete c.bonds.grief[id];
   (report.recovered??=[]).push((man?man.name:id)+' is himself again');
  }
 }

 for(const section of c.orbat.sections)
  section.cohesion=clamp(section.cohesion-PEOPLE.cohesionDecay,0,1);
 report.orbat=c.orbat.sections.filter((s     )=>s.type!=='depot')
  .map((s     )=>({name:s.name,strength:s.members.length,cohesion:Math.round(s.cohesion*100)/100}));
}

/* What losing him does to the man who was next to him. Three ways it can go, and which one is
   not a die roll alone: a man who is already carrying grief hardens, and a man with a lot of
   service behind him is more likely to absorb it than a replacement is. */
function grieve(c     ,id     ,lost     ,strength     ,rng     ,report     ){
 const man=c.roster.find((s     )=>s.id===id);
 if(!man)return;
 const already=c.bonds.grief[id];
 const seasoned=clamp((man.operations||0)/9,0,1);
 const roll=rng();
 let kind='shaken';
 if(already||roll<PEOPLE.hardensAt+seasoned*.25)kind=already?'hardened':'hardened';
 else if(roll>.82)kind='reckless';
 const pool=PEOPLE.griefQuirks[kind];
 const quirk=pool[Math.floor(rng()*pool.length)];
 man.quirks=(man.quirks||[]).filter((q     )=>!q.fromGrief);
 man.quirks.push({id:quirk,strength:clamp(.3+strength*.6,.2,.95),sign:rng()<.5?-1:1,
  fromGrief:true});
 const span=PEOPLE.griefOperations;
 c.bonds.grief[id]={
  kind,quirk,for:lost.name,at:c.operation,
  operations:span[0]+Math.floor(rng()*(span[1]-span[0]+1)),
  permanent:rng()<PEOPLE.permanent&&strength>PEOPLE.deepAt
 };
 (report.grief??=[]).push({name:man.name,kind,for:lost.name,
  permanent:!!c.bonds.grief[id].permanent});
}

/* ---- what the battle is told ------------------------------------------------------------------- */

/* The bonds and the cohesion the operation needs, keyed by campaign id so campaign-battle.js
   can hang them on the actual soldiers it fields. */
function deployment(c     ){
 ensure(c);
 const out     ={sections:[],bonds:{},grief:{}};
 for(const section of c.orbat.sections){
  if(section.type==='depot')continue;
  const fit=section.members.filter((id     )=>c.roster.find((s     )=>s.id===id)?.state==='FIT');
  if(!fit.length)continue;
  out.sections.push({key:section.key,name:section.name,type:section.type,
   cohesion:section.cohesion,members:fit,
   template:TEMPLATES[section.type]});
 }
 for(const [key,strength] of (Object.entries(c.bonds.pairs)       )){
  if(strength<PEOPLE.closeAt)continue;
  const [a,b]=key.split('|');
  (out.bonds[a]??=[]).push({id:b,strength});
  (out.bonds[b]??=[]).push({id:a,strength});
 }
 for(const [id,grief] of (Object.entries(c.bonds.grief)       ))out.grief[id]={kind:grief.kind,for:grief.for};
 return out;
}
C.deploymentOf=deployment;

function summary(c     ){
 ensure(c);
 const fighting=c.orbat.sections.filter((s     )=>s.type!=='depot');
 const pairs=Object.values(c.bonds.pairs);
 return{
  sections:fighting.length,
  unposted:(c.orbat.sections.find((s     )=>s.type==='depot')||{members:[]}).members.length,
  cohesion:fighting.length?fighting.reduce((a     ,s     )=>a+s.cohesion,0)/fighting.length:0,
  close:pairs.filter((v     )=>v>=PEOPLE.closeAt).length,
  deep:pairs.filter((v     )=>v>=PEOPLE.deepAt).length,
  grieving:Object.keys(c.bonds.grief).length,
  roll:c.bonds.roll.length
 };
}
C.peopleSummary=summary;

C.extend({
 onCreate(c     ){ensure(c);},
 onLoad(c     ){ensure(c);},
 onSettings(c     ,settings     ){
  ensure(c);
  const deploy=deployment(c);
  /* Only sections that can actually put a fire team on the ground count towards how many
     squads the operation generates. A company of thirty men was fielding ten sections of three
     because the count was taken off the order of battle rather than off the men in it, which
     spread a thin company thinner and then matched it against a full-strength enemy. */
  const deployable=deploy.sections.filter((s     )=>s.members.length>=3);
  return{campaign:{...settings.campaign,
   orbat:deployable.map((s     )=>({key:s.key,name:s.name,type:s.type,
    cohesion:s.cohesion,members:s.members})),
   bonds:deploy.bonds,grief:deploy.grief},
   /* Never fewer sections than the operation needs to represent BOTH sides: the generator
      builds the same number for each and campaign-battle.js mans ours from the order of
      battle, so squads we cannot fill simply stand empty rather than being filled with three
      men each. A thin company fights as fewer full sections, not as more hollow ones. */
   squads:Math.max(settings.squads,Math.min(32,deployable.length))};
 },
 onOutcome(c     ,outcome     ,report     ,rng     ){applyOutcome(c,outcome,report,rng);}
});

if(typeof module!=='undefined'&&module.exports)module.exports=PEOPLE;
})(typeof globalThis!=='undefined'?globalThis:this);
