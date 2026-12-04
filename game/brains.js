/* GENERATED from src/brains.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The War 4.0 — brains: where an evolved network can take a decision instead of the written AI.

   The AI that runs every battle and the war is written: rules, scores and drills that a person designed.
   The aim (BRAINS.md) is to grow soldiers, officers and commanders whose decisions are their own —
   evolved with NEAT (neat.js) against the simulation itself — without ever losing the written AI, which
   stays the default and stays exactly as it is unless a brain is put in its place.

   A DECISION POINT is one place in the AI where a choice is made, given a name, a fixed list of inputs
   (numbers the decider can see, scaled to about nought to one) and a kind of answer:

     score    every candidate is scored by the same network; the highest is taken (which man to shoot)
     choice   one output per option; the largest is taken (what to do next)
     gate     one output; above a half means yes (attack now or not)

   A POLICY is something that answers at a decision point: the written AI (always there), or a NEAT
   network from a saved genome. Policies are ASSIGNED to a scope — one man, a side, or everybody — and the
   most particular one wins, so a single man can carry an evolved brain into an otherwise written battle.

   RECORDING. With recording on, every time the written AI decides at a point, the inputs it saw and what
   it chose are kept. That is the training data for imitation — a network taught first to do what the
   written AI does (so evolution starts from a competent soldier, not a random one) — and it is the way to
   compare an evolved brain with the written one decision by decision.

   Nothing changes unless something is assigned or recording is on: with neither, every decision point
   calls straight through to the written AI and a battle is exactly what it was. */
(function(root){
'use strict';
const B=root.CinderBrains=root.CinderBrains||{};
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
B.points={};B.policies={};B.assigned={};B.recording=null;B.stats={};

/* ---- the registry --------------------------------------------------------------------------------- */

B.define=function(name     ,spec     ){B.points[name]={name,inputs:spec.inputs,outputs:spec.outputs||['out'],kind:spec.kind||'gate',doc:spec.doc||''};return B.points[name];};
/* A NEAT policy from a genome (CinderNEAT). */
B.fromGenome=function(id     ,point     ,genome     ,meta     ){
 const N=root.CinderNEAT;if(!N)throw new Error('neat.js is not loaded');
 const P=B.points[point];if(!P)throw new Error('No decision point called '+point);
 const net=N.networkOf(genome,{recurrent:!!(meta&&meta.recurrent)});
 if(net.inputs.length!==P.inputs.length)throw new Error('This genome has '+net.inputs.length+' inputs; '+point+' gives '+P.inputs.length);
 return B.register({id,point,kind:'neat',genome,net,meta:meta||{}});
};
B.register=function(policy     ){B.policies[policy.id]=policy;return policy;};
/* Scope: 'all', 'team:0', 'team:1', or 'person:<key>' (a person's war id, campaign id or portrait key). */
B.assign=function(scope     ,point     ,policyId     ){(B.assigned[scope]=B.assigned[scope]||{})[point]=policyId;};
B.unassign=function(scope     ,point     ){if(B.assigned[scope]){if(point)delete B.assigned[scope][point];else delete B.assigned[scope];}};
B.clear=function(){B.assigned={};B.recording=null;};
B.any=function(point     ){for(const s in B.assigned)if(B.assigned[s][point])return true;return false;};
B.policyFor=function(point     ,who     ){
 const look=(scope     )=>{const a=B.assigned[scope];return a&&a[point]?B.policies[a[point]]:null;};
 if(who){
  for(const k of who.persons||[]){const p=look('person:'+k);if(p)return p;}
  if(who.team!=null){const p=look('team:'+who.team);if(p)return p;}
 }
 return look('all');
};
/* Recording: `points` is a list of names, or true for all. Samples are capped. */
B.record=function(points     ,max     ){B.recording={points:points===true?null:new Set(points),max:max||20000,samples:{}};};
B.recordingOf=function(point     ){const R=B.recording;if(!R)return false;return !R.points||R.points.has(point);};
B.keep=function(point     ,sample     ){
 const R=B.recording;if(!R)return;
 const a=R.samples[point]||(R.samples[point]=[]);
 if(a.length<R.max)a.push(sample);
};
B.samples=function(point     ){return B.recording&&B.recording.samples[point]||[];};
B.count=function(point     ,how     ){const s=B.stats[point]||(B.stats[point]={written:0,brain:0});s[how]++;};

/* Ask a policy. `inputs` is an array (gate, choice) or an array of arrays (score: one per candidate). */
B.ask=function(policy     ,point     ,inputs     ){
 const P=B.points[point];
 if(policy.kind==='neat'){
  if(P.kind==='score'){
   let best=-1,bs=-Infinity;
   inputs.forEach((x     ,i     )=>{const s=policy.net.activate(x)[0];if(s>bs){bs=s;best=i;}});
   return best;
  }
  const out=policy.net.activate(inputs);
  if(P.kind==='gate')return out[0]>.5;
  let best=0;for(let i=1;i<out.length;i++)if(out[i]>out[best])best=i;
  return best;
 }
 if(policy.kind==='fn')return policy.fn(inputs);
 return null;
};

/* ---- the decision points ------------------------------------------------------------------------------ */

/* 1. A soldier choosing which of the men he can see to shoot at (marksmanship.js selectTarget). */
B.define('soldier.target',{kind:'score',
 inputs:['range over reach','standing','kneeling','suppressed','value of his role','shooting at us','a vehicle','he can hurt it',
  'down already','bleeding','the man I am on','sights ready','my role is long-range','my suppression'],
 doc:'Which visible enemy a soldier engages. Each candidate is scored; the best is taken.'});
const VALUE     ={MG:26,AT:22,SNIPER:24,ANTIMAT:24,MARKSMAN:18,GRENADIER:16,BREACHER:8,ENGINEER:8,SCOUT:7,SUPPLY:5,RIFLE:6,PISTOL:3,MEDIC:7};
B.targetInputs=function(sim     ,u     ,v     ,reach     ){
 const d=Math.hypot(v.x-u.x,v.y-u.y);
 return[clamp(d/Math.max(1,reach),0,1.2),v.posture==='stand'?1:0,v.posture==='crouch'?1:0,(v.suppression||0)>.6?1:0,
  (VALUE[v.role||v.weapon]??6)/26,sim.isEngaging?sim.isEngaging(v,u,sim.time):0,v.vehicle?1:0,(u.weapon==='AT'||u.role==='ANTIMAT')?1:0,
  v.incapacitated?1:0,v.vitals&&v.vitals.blood<.75?1:0,u.aimTarget===v.id?1:0,sim.time>=(u.aimReady||0)?1:0,
  ['MARKSMAN','SNIPER','ANTIMAT'].includes(u.role)||['MARKSMAN','SNIPER','ANTIMAT'].includes(u.weapon)?1:0,clamp(u.suppression||0,0,1)];
};
B.whoIs=function(sim     ,u     ){
 const p=sim&&sim.ensurePerson?sim.ensurePerson(u):null;
 const persons=[];if(p){if(p.warId)persons.push(p.warId);if(p.campaignId)persons.push(p.campaignId);if(p.portraitKey)persons.push(p.portraitKey);}
 return{team:u.team,persons};
};

/* 2. A side's command deciding whether to send an attack it has worked out (war-command.js). */
B.define('war.attack',{kind:'gate',
 inputs:['strength over what is needed','believed defence','estimate is old','worth','share of the line short','own losses lately',
  'night','in supply','attacks lost lately','ground held share','the other side\'s armour seen','days of war'],
 doc:'Whether the staff sends a planned attack now. Yes above a half.'});

/* 3. A works party choosing its job (war-command.js commandWorks) — defined for the plan; wired next. */
B.define('war.works',{kind:'score',
 inputs:['need for what it makes','inputs on hand','distance','contested ground','pile waiting','in supply','already worked'],
 doc:'Which works or site a works party goes to.'});

/* ---- wiring into the simulation ---------------------------------------------------------------------- */

const SIM=root.CinderSim;
if(SIM){
 const P=SIM.Simulation.prototype,baseSelect=P.selectTarget;
 if(baseSelect)P.selectTarget=function(u     ,candidates     ){
  const point='soldier.target';
  const record=B.recordingOf(point);
  const policy=candidates&&candidates.length>1&&(B.any(point))?B.policyFor(point,B.whoIs(this,u)):null;
  if(!policy&&!record)return baseSelect.call(this,u,candidates);
  const spec=this.weaponSpec?this.weaponSpec(u):null,reach=spec&&spec.range||400;
  const usable=(candidates||[]).filter((v     )=>Math.hypot(v.x-u.x,v.y-u.y)<=reach*1.05);
  if(policy&&usable.length>1){
   const i=B.ask(policy,point,usable.map((v     )=>B.targetInputs(this,u,v,reach)));
   B.count(point,'brain');
   return usable[i]||usable[0];
  }
  const chosen=baseSelect.call(this,u,candidates);
  if(record&&usable.length>1)B.keep(point,{inputs:usable.map((v     )=>B.targetInputs(this,u,v,reach)),chosen:usable.indexOf(chosen),t:Math.round(this.time),team:u.team});
  B.count(point,'written');
  return chosen;
 };
}
/* The war's command asks through this when it is loaded (war-command.js). */
B.warGate=function(war     ,team     ,point     ,inputs     ,written     ){
 const record=B.recordingOf(point);
 const policy=B.any(point)?B.policyFor(point,{team}):null;
 if(policy){B.count(point,'brain');return!!B.ask(policy,point,inputs);}
 if(record)B.keep(point,{inputs,chosen:written?1:0,t:war.time,team});
 B.count(point,'written');
 return written;
};
})(typeof globalThis!=='undefined'?globalThis:this);
