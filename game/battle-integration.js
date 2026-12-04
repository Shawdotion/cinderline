/* GENERATED from src/battle-integration.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Cross-layer bookkeeping: use final deaths, physical stores, and custody rather than HP guesses. */
(function(){
'use strict';
const S=CinderSim.Simulation,P=S.prototype,{dist}=CinderSim;
const setup=P.setup,step=P.step,blast=P.blast,wound=P.addWound,incap=P.incapacitate;
P.setup=function(){this.battleLedger={support:{artillery:0,air:0},friendlyFire:0};setup.call(this);};
P.blast=function(p     ){const previous=this.damageSource;this.damageSource={owner:p.owner,team:p.team,kind:p.supportKind||'explosive'};try{return blast.call(this,p);}finally{this.damageSource=previous;}};
P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 /* A prisoner in custody is out of the fight and takes no wounds. A hostage of the stronghold is held as a prisoner of
    the holders (mode-stronghold.js) but is in the middle of it: what goes astray, a grenade in the room, the guard who
    turns on him, all reach him (7.3.1; until then he was made of nothing that a round could hurt). */
 if(u.dead||u.prisoner&&!u.hostage)return;
 const actor=owner!=null?this.entity(owner):null;
 u.lastDamageSource=this.damageSource||{owner,team:actor?.team,kind:cause};
 // The original wound model increments kills on incapacitation (and every later hit).
 // Restore that counter; the final-death hook below owns attribution in this full build.
 const before=actor?.kills||0,dead=u.dead;
 const result=wound.call(this,u,region,severity,cause,energy,owner);
 if(actor)actor.kills=before+(!dead&&u.dead&&actor.team!==u.team?1:0);
 return result;
};
P.incapacitate=function(u     ,dead     ,reason     ){
 const was=u.dead,result=incap.call(this,u,dead,reason);
 if(!was&&u.dead){
  const source=u.lastDamageSource,actor=source?.owner!=null?this.entity(source.owner):null;
  if(source?.team===u.team)this.battleLedger.friendlyFire++;
  else if(source){
   if(actor)actor.kills=(actor.kills||0)+1;
   if(source.kind==='air'||source.kind==='artillery')this.battleLedger.support[source.kind]++;
  }
 }
 return result;
};

// Rearm only beside a delivered, nonempty cache, stopped and clear of immediate contacts.
// A shell consumes stores; this is an abstract cargo conversion, not a caliber-specific inventory.
P.rearmArmor=function(dt     ){
 for(const v of this.vehicles){
  if(!v.alive||v.knockedOut||v.editorRemoved||v.path?.length||v.seen?.length)continue;
  /* A vehicle whose only armament is a ring mount has no main gun, so `ensureWeapon` hands
     back nothing at all — which threw here the moment the wheeled classes were fielded. */
  const w=this.ensureWeapon(v);if(!w||!w.natures)continue;
  const cache=(this.ammoCaches||[]).find((c     )=>c.team===v.team&&c.hp>0&&c.rounds>0&&dist(v,c)<9);
  if(!cache)continue;
  v.rearmWork=(v.rearmWork||0)+dt;if(v.rearmWork<4)continue;v.rearmWork=0;
  const key=Object.keys(w.natures).find(k=>(v.ammo[k]||0)<w.natures[k].rounds);
  if(!key)continue;
  const cost=v.vehicleClass==='tank'?25:5;if(cache.rounds<cost)continue;
  cache.rounds-=cost;v.ammo[key]=(v.ammo[key]||0)+1;
  v.reserveRounds=Object.values     (v.ammo).reduce((sum,n)=>sum+n,0);
  v.intent='Rearming from delivered ammunition';
 }
};
// One decision when a retreating soldier is cornered. Variation is a gameplay model,
// not a claim about real-world rates. Prisoners are removed from combat, never shot at.
P.resolveCornered=function(){
 const a=this.aftermath;if(!a||a.done||a.loser<0)return;
 for(const u of this.units){
  if(!u.alive||u.team!==a.loser||u.zombie||u.prisoner||u.corneredDecision)continue;
  /* The same overrun figures the in-battle decision uses, rather than a second set: at seven
     metres this almost never fired, and a withdrawal that produces no prisoners at all is the
     one part of an operation everybody remembers happening. */
  const PW=S.prisonerModel||{overrunRange:15,overrunBy:2,overwhelmRadius:26,overwhelmBy:3};
  const enemies=this.units.filter((v     )=>v.alive&&v.team===a.winner&&dist(v,u)<PW.overrunRange&&this.sight(v,u));
  if(enemies.length<PW.overrunBy)continue;
  const them=this.units.filter((v     )=>v.alive&&v.team===a.winner&&!v.pw&&dist(v,u)<PW.overwhelmRadius).length;
  const us=this.units.filter((v     )=>v!==u&&v.alive&&v.team===u.team&&!v.pw&&dist(v,u)<PW.overwhelmRadius).length;
  if(them-us<PW.overwhelmBy)continue;
  const person=this.ensurePerson(u);u.corneredDecision=true;
  /* His army's habit, and whether the men in front of him take prisoners at all (factions.js). */
  const extra=this.surrenderResolve?this.surrenderResolve(u,a.winner):0;
  if(person.traits.composure>.65&&person.traits.discipline<.5||extra>0&&this.random()<extra){u.lastStand=true;u.intent='Isolated: holding a last position';continue;}
  // prisoners.js owns what happens next: securing, the walk back, and the lorry.
  if(this.takePrisoner)this.takePrisoner(u,a.winner,'surrendered');
  else{u.prisoner=true;u.surrendered=true;u.custody=a.winner;u.alive=false;u.path=[];u.seen=[];u.holdFire=true;u.intent='Surrendered; in custody';}
  this.commandEvent?.(a.winner,'CONTACT','ISOLATED SOLDIER HAS SURRENDERED. HOLD FIRE.');
 }
};
P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 if(!this.result){this.rearmArmor(dt);this.resolveCornered();}
};
})();
