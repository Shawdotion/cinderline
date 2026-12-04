/* GENERATED from src/talent.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Landfall 3.2 — talent: what a man is, under what he has learned.

   Skills (experience.js) are what a man can do now, earned by doing it. Under them there was nothing: every
   man's skills were drawn around his service in a flat band, grew at the same rate towards the same
   ceiling, and so the depot's best recruit and its worst ended up in the same place if they served as long.
   That is not how people are. A man is born with some things — good eyes, quick hands, a steady nerve, the
   wind to keep going, the knack of learning — and what training does is take him towards the best HE can
   be, at the pace HE learns.

   ATTRIBUTES. Ten, each a percentile against the men a nation actually puts into uniform:
     BODY          strength · endurance · speed
     COORDINATION  hands (fine motor: reloads, stoppages, the trigger)
     SENSES        eyes (acuity) · ears
     MIND          wits (learning, judgement, the quick read)
     TEMPERAMENT   nerve (how much fear it takes to take his hands away) · drive (application) · presence
   They are drawn with a general factor under them — a man good at one thing is a little likelier to be good
   at others, which is the one thing every large aptitude battery ever given agrees on — and most men are
   near the middle. A few in a hundred have a gift in one thing; a few have a real weakness; about one man in
   eighty is exceptional at nearly everything, and he is the man selection is looking for. Knobs below.

   POTENTIAL. Each skill grows towards a ceiling of the man's own, set by the attributes that feed it —
   marksmanship by his eyes, his hands, his nerve and his application — at a learning rate of his own, from
   his wits and his drive. And men bloom differently: an EARLY man arrives near his best and gets little
   better (the recruit who is the best on the range in week two and the same in year three); a LATE man
   arrives well short of it and keeps getting better for years.

   IN THE BATTLE. Attributes act directly where they are the thing: endurance is how fast he is blown and
   how fast he comes back (and how fit his heart is), speed is his pace, strength is how fast he drags a man
   and how much the gun and its belts cost him, eyes is how far he sees, hands is his reloads and stoppages,
   nerve is how far fear reaches into him. Everything else reaches the battle through the skills.

   ROLES. What he is suited to, from the attributes each trade leans on — the way an aptitude battery's line
   scores are read — graded A to E: a rifleman, a machine gunner, a marksman, a scout, a medic, an engineer,
   an anti-armour gunner, a leader.

   Drawn from who he is (his name and his place on the roll), the same everywhere he is fought. */
(function(root){
'use strict';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

const TALENT     ={
 attributes:{
  strength:{label:'Strength',group:'Body',note:'Carrying, dragging, the weight of the gun and its belts'},
  endurance:{label:'Endurance',group:'Body',note:'How long before he is blown, and how fast he comes back'},
  speed:{label:'Speed',group:'Body',note:'His pace across open ground'},
  hands:{label:'Hands',group:'Coordination',note:'Fine movement: reloads, stoppages, the trigger'},
  eyes:{label:'Eyes',group:'Senses',note:'Seeing the man at the edge of the trees'},
  ears:{label:'Ears',group:'Senses',note:'Hearing, and telling where it came from'},
  wits:{label:'Wits',group:'Mind',note:'Learning, judgement, the quick read of what is happening'},
  nerve:{label:'Nerve',group:'Temperament',note:'How much fear it takes to take his hands away'},
  drive:{label:'Drive',group:'Temperament',note:'Application: he keeps at it'},
  presence:{label:'Presence',group:'Temperament',note:'Men do what he says'}
 },
 general:.42,                    // the weight of the general factor in every attribute
 gift:{chance:.06,lift:1.35},    // one attribute well above the rest
 weakness:{chance:.03,drop:1.3}, // one attribute well below
 exceptional:{chance:.0125,lift:1.55},   // raise this for more super soldiers
 bloom:{early:.2,late:.2},       // shares of early and late developers
 /* The attributes each skill is built on. */
 feeds:{
  marksmanship:{eyes:.35,hands:.35,nerve:.15,drive:.15},
  handling:{hands:.6,wits:.2,drive:.2},
  acquisition:{eyes:.45,wits:.35,nerve:.2},
  observation:{eyes:.4,ears:.35,wits:.25},
  discipline:{wits:.35,drive:.35,nerve:.3},
  fieldcraft:{wits:.3,endurance:.2,drive:.2,eyes:.15,speed:.15},
  composure:{nerve:.7,drive:.15,presence:.15}
 },
 /* The attributes each trade leans on. */
 roles:{
  RIFLE:{endurance:.25,nerve:.2,eyes:.2,hands:.15,drive:.2},
  MG:{strength:.35,endurance:.3,nerve:.2,hands:.15},
  MARKSMAN:{eyes:.4,hands:.3,nerve:.2,drive:.1},
  SCOUT:{eyes:.25,ears:.25,speed:.2,endurance:.15,wits:.15},
  MEDIC:{hands:.3,wits:.3,nerve:.25,drive:.15},
  ENGINEER:{wits:.4,hands:.3,drive:.3},
  AT:{strength:.3,nerve:.3,hands:.2,eyes:.2},
  LEADER:{presence:.45,wits:.3,nerve:.25}
 },
 roleLabel:{RIFLE:'Rifleman',MG:'Machine gunner',MARKSMAN:'Marksman',SCOUT:'Scout',MEDIC:'Medic',ENGINEER:'Engineer',AT:'Anti-armour',LEADER:'Leader'},
 /* The base ceilings in experience.js are the best a gifted man reaches; an ordinary man's is lower. */
 ceiling:{low:.58,high:1.02}
};

function hash(s     ){let n=2166136261;s=String(s);for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}return n>>>0;}
function rng(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function gauss(r     ){let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*CinderDMath.ln(u))*CinderDMath.cos(2*Math.PI*v);}
const pctl=(z     )=>1/(1+CinderDMath.exp(-1.702*z));
const KEYS=Object.keys(TALENT.attributes);

/* One man's talent, from who he is. */
function make(key     ){
 const r=rng(hash('talent:'+key));
 const g=gauss(r);
 const z     ={};
 for(const k of KEYS)z[k]=TALENT.general*g+Math.sqrt(1-TALENT.general*TALENT.general)*gauss(r);
 const exceptional=r()<TALENT.exceptional.chance;
 if(exceptional)for(const k of KEYS)z[k]+=TALENT.exceptional.lift*(.6+r()*.4);
 const gifts=[],weak=[];
 if(r()<TALENT.gift.chance){const k=KEYS[Math.floor(r()*KEYS.length)];z[k]+=TALENT.gift.lift;gifts.push(k);}
 if(!exceptional&&r()<TALENT.weakness.chance){const k=KEYS[Math.floor(r()*KEYS.length)];z[k]-=TALENT.weakness.drop;weak.push(k);}
 const attr     ={};for(const k of KEYS)attr[k]=Math.round(pctl(z[k])*1000)/1000;
 /* How he develops. */
 const b=r();
 const bloom=b<TALENT.bloom.early?'early':b>1-TALENT.bloom.late?'late':'steady';
 const learning=clamp((.6+.8*(.6*attr.wits+.4*attr.drive))*(bloom==='late'?1.3:bloom==='early'?.7:1),.35,1.9);
 /* His ceiling in each skill. */
 const S=root.CinderSim&&root.CinderSim.Simulation&&root.CinderSim.Simulation.skillCatalog;
 const ceiling     ={},fit     ={};
 for(const [skill,w] of Object.entries(TALENT.feeds)){
  let f=0,t=0;for(const [k,x] of (Object.entries(w       )       )){f+=attr[k]*x;t+=x;}
  f/=t;fit[skill]=Math.round(f*1000)/1000;
  const base=S&&S[skill]?S[skill].ceiling:.93;
  ceiling[skill]=Math.round(clamp(base*(TALENT.ceiling.low+(TALENT.ceiling.high-TALENT.ceiling.low)*f)+(exceptional?.03:0),.45,.98)*1000)/1000;
 }
 return{key:String(key),attr,gifts,weak,exceptional,bloom,learning:Math.round(learning*100)/100,ceiling,fit};
}

/* What each trade asks of him, graded. */
function suits(t     ){
 const out=[];
 for(const [role,w] of Object.entries(TALENT.roles)){
  let f=0,s=0;for(const [k,x] of (Object.entries(w       )       )){f+=t.attr[k]*x;s+=x;}
  f/=s;
  out.push({role,label:TALENT.roleLabel[role]||role,score:Math.round(f*1000)/1000,grade:f>=.8?'A':f>=.64?'B':f>=.45?'C':f>=.3?'D':'E'});
 }
 return out.sort((a,b)=>b.score-a.score);
}
/* Where a man of this talent and this much service starts. His service sets the level, as it always did
   (a man two years in is better than a man two months in); his talent sets the shape — higher in the
   skills he is built for, lower in the others — and when he blooms: an early man is ahead of his service,
   a late one behind it. Never past his ceiling. */
function startSkills(t     ,training     ,r      ){
 r=r||rng(hash('start:'+t.key));
 const served=clamp(training??.5,.2,.92);
 const caps       =Object.values(t.ceiling),mean=caps.reduce((a     ,b     )=>a+b,0)/caps.length;
 const lean=t.bloom==='early'?.06:t.bloom==='late'?-.06:0;
 const out     ={};
 for(const [skill,cap] of (Object.entries(t.ceiling)       ))
  out[skill]=Math.round(clamp(served*(cap/mean)+lean+(r()-.5)*.12,.1,cap)*1000)/1000;
 return out;
}
/* A band a player can read. */
function band(p     ){return p>=.98?'top 2%':p>=.9?'top 10%':p>=.75?'well above average':p>=.6?'above average':p>=.4?'average':p>=.25?'below average':p>=.1?'well below average':'bottom 10%';}

const API={model:TALENT,make,suits,startSkills,band,keys:KEYS};
root.CinderTalent=API;

/* ==== the battle ================================================================================== */

const Sim=root.CinderSim;
if(Sim){
 const {Simulation:S}=Sim,P=S.prototype;
 S.talentModel=TALENT;
 const baseMake=P.makePerson,basePractise=P.practise,baseMove=P.movementFactor,baseHandling=P.handlingFactor,baseObserve=P.observationFactor;
 /* His talent: from who he is where anybody keeps it (campaign.js portraitKey), from his name here
    otherwise. Worked out when it is first asked for, since who he is is often written onto the person
    after the person is made. */
 /* Asked about 150 times a step at battle360 (his legs, his wind, his heart), and each time it joined
    the name and id into a new string only to find it equal to the one already kept. The joined key is
    kept by person, with the name and id it was joined from, and joined again only when either has
    changed (Engine 6.0): the same key, so the same talent. */
 const KEYS=new WeakMap();
 P.talentOf=function(u     ){
  const p=u&&(u.vehicle?null:this.ensurePerson?this.ensurePerson(u):u.person);
  if(!p)return null;
  let key=p.portraitKey;
  /* (6.3.3) A person of the town called by his register's name keeps the talent he was dealt under the battle's (nameKey). */
  if(!key){const name=p.nameKey??p.name,id=p.id,k=KEYS.get(p);
   if(k&&k.name===name&&k.id===id)key=k.key;
   else KEYS.set(p,{name,id,key:key=(name||'')+':'+id});}
  if(!p.talent||p.talent.key!==key)p.talent=make(key);
  return p.talent;
 };
 /* A man made for a battle nobody keeps a record of starts where his talent and his service put him. */
 if(baseMake)P.makePerson=function(key     ){
  const p=baseMake.call(this,key);
  if(!p||!p.skills)return p;
  const t=make((p.name||'')+':'+p.id);
  p.talent=t;
  const s     =startSkills(t,p.training);
  for(const k in p.skills)if(s[k]!=null)p.skills[k]=s[k];
  if(this.skillAverage)p.training=this.skillAverage(p);
  return p;
 };
 /* Practice takes him towards his own ceiling, at his own rate. */
 if(basePractise)P.practise=function(u     ,name     ,amount     ){
  const t=this.talentOf(u);
  if(!t||!t.ceiling[name])return basePractise.call(this,u,name,amount);
  const p=this.ensurePerson(u);
  const Sk=S.skillCatalog&&S.skillCatalog[name];
  if(!p||!p.skills||!Sk||!u.alive)return;
  const before=p.skills[name],cap=t.ceiling[name];
  p.practice[name]=(p.practice[name]||0)+amount;
  const attention=clamp(1.1-(p.stress||0)*.9,.15,1);
  p.skills[name]=clamp(before+amount*Sk.rate*t.learning*Math.max(0,cap-before)*attention,0,Math.max(before,cap));
  p.growth[name]=(p.growth[name]||0)+(p.skills[name]-before);
  p.training=this.skillAverage(p);
 };
 /* His legs. */
 if(baseMove)P.movementFactor=function(u     ){
  const f=baseMove.call(this,u);
  /* (Iron 7.72) a frame's legs are its series' (machines.js), not a man's talent */
  if(!u||u.vehicle||u.zombie||u.mech)return f;
  const t=this.talentOf(u);if(!t)return f;
  let m=.93+t.attr.speed*.14;
  /* The gun and its belts, a launcher, a man on his back: what they cost him depends on how strong he is. */
  const heavy=u.weapon==='MG'||u.weapon==='AT'||u.dragging!=null||u.carryingFor!=null;
  if(heavy)m*=.94+t.attr.strength*.12;
  return f*m;
 };
 /* His hands. */
 if(baseHandling)P.handlingFactor=function(u     ){
  const f=baseHandling.call(this,u);
  const t=u&&!u.vehicle?this.talentOf(u):null;
  return t?f*(1.12-t.attr.hands*.24):f;
 };
 /* His eyes. */
 if(baseObserve)P.observationFactor=function(u     ){
  const f=baseObserve.call(this,u);
  const t=u&&!u.vehicle?this.talentOf(u):null;
  return t?f*(.9+t.attr.eyes*.2):f;
 };
 /* His wind: how much each second of effort costs him, and how fast he comes back. The fatigue each man brings into
    the step is kept in two lists the battle reuses (Weight 6.1, Physio P0), where it was a Map made afresh every step:
    the same men, in the same order (ids are places in the list, so no man is in it twice), with the same numbers. A
    step taken inside a step, which nothing does today, would get lists of its own. Each place is let go when it has
    been read, so a finished battle's men are not kept alive by them. */
 const baseStep=P.step,WIND       =[];let windDepth=0;
 P.step=function(dt     ){
  const w     =WIND[windDepth]||(WIND[windDepth]={men:[],was:[]}),men=w.men,was=w.was;
  let n=0;
  for(const u of this.units)if(u.alive&&!u.vehicle&&!u.zombie){men[n]=u;was[n]=u.fatigue||0;n++;}
  windDepth++;
  try{baseStep.call(this,dt);}finally{windDepth--;}
  if(!(dt>0)){men.fill(null,0,n);return;}
  for(let i=0;i<n;i++){
   const u=men[i];men[i]=null;
   const now=u.fatigue||0,d=now-was[i];
   if(!d||!u.alive)continue;
   const t=this.talentOf(u);if(!t)continue;
   const e=t.attr.endurance;
   u.fatigue=clamp(was[i]+(d>0?d*(1.3-e*.6):d*(.75+e*.5)),0,1);
  }
 };
}
})(typeof globalThis!=='undefined'?globalThis:this);
