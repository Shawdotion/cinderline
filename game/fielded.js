/* GENERATED from src/fielded.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — men who are kept, put into a fight by name.

   A drill (drills.js) puts a man on a range; a campaign operation puts the company into a sector. Between
   them there was no way to take a man you have come to care about — a soldier of the company, a prisoner
   who has said he will serve — and put him somewhere: into the siege with the infected coming, or into an
   ordinary fight, to see what he does and let it change him.

   `S.settings.fielded` is {label, men:[{id, name, skills, traits, serviceMonths, experience, portraitKey,
   quirks, role}], team, only}. Each man takes a place on his side, in order, as himself: his name, his face,
   everything he can do and his temperament. With `only` the side is nobody else. Everything that happens to
   him is the simulation's ordinary business — he learns what the fight teaches (experience.js), is hit like
   anybody — and `fieldedOutcome()` reads him back afterwards: alive, wounded or dead, his skills now, how
   many he put down, his wounds. Whoever keeps him (the campaign, the cage) writes that onto his record.
   Nothing about it is a drill: a man killed in the siege is dead. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const baseSetup=P.setup;

P.setup=function(){
 baseSetup.apply(this,arguments);
 this.fieldedLink=null;
 const F=S.settings&&S.settings.fielded;
 if(!F||!F.men||!F.men.length)return;
 const team=F.team||0;
 const slots=this.units.filter((u     )=>u.team===team&&!u.zombie&&!u.vehicle&&!u.editorRemoved);
 /* A man goes to the place nearest his own trade where there is one. */
 const free=slots.slice(),link=[];
 for(const m of F.men){
  if(!free.length)break;
  let k=free.findIndex((u     )=>(u.role||u.weapon)===(m.role||'RIFLE'));if(k<0)k=0;
  const u=free.splice(k,1)[0];
  const p=this.ensurePerson?this.ensurePerson(u):null;
  if(p){
   p.name=m.name;
   if(m.skills){p.skills={...m.skills};p.skillsAtStart={...m.skills};}
   if(m.traits)p.traits={...p.traits,...m.traits};
   if(m.serviceMonths!=null)p.serviceMonths=m.serviceMonths;
   if(m.experience)p.experience=m.experience;
   if(m.portraitKey)p.portraitKey=m.portraitKey;
   if(m.quirks)p.quirks=m.quirks.map((q     )=>({...q}));
   if(this.skillAverage&&p.skills)p.training=this.skillAverage(p);
  }
  u.fieldedKey=m.id;
  link.push({unit:u.id,key:m.id,name:m.name});
 }
 if(F.only)for(const u of free){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}
 this.fieldedLink=link;
 this.fieldedLabel=F.label||'A fight';
 this.log?.('FIELDED',(F.label||'A fight')+': '+link.map(l=>l.name).join(', ')+'.');
};

/* What the fight did to each of them. */
P.fieldedOutcome=function(){
 if(!this.fieldedLink)return null;
 return this.fieldedLink.map((l     )=>{
  const u=this.units.find((x     )=>x.id===l.unit&&x.fieldedKey===l.key)||this.units.find((x     )=>x.fieldedKey===l.key);
  if(!u)return{key:l.key,name:l.name,state:'MISSING'};
  const p=this.ensurePerson?this.ensurePerson(u):null;
  /* Living 1 (infection.js): a man who turned is dead, and so is one whose skin they broke, whose clock runs on after
     the fight; the record says which. */
  const IN=S.infectionModel,turned=!!(IN&&IN.on&&(u.turned||u.exposure&&!u.dead));
  const dead=turned||u.dead||(!u.alive&&!u.incapacitated&&!u.extractedOff&&!u.withdrawnOff&&!u.pw);
  const hurt=!dead&&(u.incapacitated||(u.wounds&&u.wounds.length&&u.hp<75));
  const wounds=(u.wounds||[]).map((w     )=>({region:w.region,severity:Math.round((w.severity||0)*100)/100,cause:w.cause}));
  const severity=wounds.reduce((s     ,w     )=>Math.max(s,w.severity),0);
  return{key:l.key,name:l.name,state:dead?'DEAD':hurt?'WOUNDED':'FIT',severity:hurt?(severity>.6?'critical':severity>.3?'serious':'light'):null,
   skills:p&&p.skills?{...p.skills}:null,kills:u.kills||0,wounds,label:this.fieldedLabel,...(turned?{cause:'turned'}:{}),
   line:(turned?(u.turned?'Bitten, and turned':'Bitten; he turned after the fight'):dead?'Killed':hurt?'Wounded':'Came through')+(u.kills?', '+u.kills+' down by him':'')+'.'};
 });
};

if(typeof module!=='undefined'&&module.exports)module.exports={};
})(typeof globalThis!=='undefined'?globalThis:this);
