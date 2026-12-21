/* GENERATED from src/medical.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Bleeding, treatment and casualty evacuation — 1.2

   Until now a wound had one number, `bleed`, which drained blood at a fixed rate for ever, and
   one treatment, a medic kneeling for five seconds. That made every wound the same wound: it
   could not distinguish a nicked vein that will stop on its own from a femoral artery that
   will not, so it could not make a tourniquet mean anything, and there was nothing to drag a
   man towards.

   This file replaces the single number with three things that behave differently:

   - WHAT was cut. Capillary, venous or arterial, rolled per wound. Arterial bleeding is an
     order of magnitude faster and does not stop by itself.
   - WHETHER it clots. Minor bleeding tapers off on its own; arterial bleeding does not, which
     is the whole reason field care exists.
   - WHAT was done about it. Four tiers of control, from a man's own dressing to a surgical
     stabilisation at an aid post, and a tourniquet that only works where you can put one.

   Bleeding also slows as the casualty runs out of blood to lose, because pressure falls with
   it. That is not mercy: it is why a man can lie on a field for a long time at a blood volume
   that will still kill him.

   Every threshold is published in `S.medicalModel`. They are modelling choices chosen to sit
   in a plausible band and to order correctly against each other. They are not clinical data
   and nothing here predicts a real injury. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,addWound=P.addWound,think=P.thinkUnit,move=P.movementFactor;
/* Speed 7.3: the minds' switch (people.js says what it covers). Here, the search for a casualty. */
const SM=S.speedMinds=S.speedMinds||{on:true};

const BLEED     ={
 /* Chance a wound involves a major vessel, before severity scaling. A limb has big vessels
    close to the surface and nothing in the way; a torso wound that reaches one is usually
    doing a great deal else as well. */
 arterial:{brain:.05,chest:.11,abdomen:.13,arms:.09,legs:.11,default:.1},
 venous:{brain:.3,chest:.5,abdomen:.5,arms:.42,legs:.45,default:.45},
 /* Blood volume lost per second per unit of wound severity, at full pressure. A whole blood
    volume is 1.0, so 0.019 is a fatal arterial bleed in about a minute untreated. */
 rate:{capillary:.0008,venous:.0042,arterial:.019},
 /* Seconds for the rate to fall to 1/e as the wound clots. Arterial bleeding does not clot:
    the pressure keeps blowing the clot out, which is the entire point of a tourniquet. */
 clot:{capillary:22,venous:75,arterial:Infinity},
 /* Bleeding scales with perfusion pressure, which falls with volume. The exponent is below 1
    so the effect is real but not a cheat code. */
 pressureExponent:.7,
 // Below this volume a casualty is unconscious whatever else is true of him.
 unconscious:.62
};

/* Four tiers of control, as the fraction of a wound's bleeding they stop.

   A tourniquet works on a limb and essentially nowhere else, which is the most important
   asymmetry in field medicine and the reason the model separates region from severity at all.
   Packing and pressure work anywhere but less well, and worst on a torso wound where there is
   nothing to press against. */
const CARE     ={
 self:{control:.32,seconds:16,label:'own dressing'},
 buddy:{control:.55,seconds:11,label:'field dressing'},
 medic:{control:.78,seconds:7,label:'wound packing'},
 /* Everybody carries a tourniquet; not everybody can put one on well, and nobody puts one on
    themselves quickly with one usable hand. Three tiers of the same device. */
 /* A correctly applied tourniquet stops limb arterial bleeding outright — the failure mode
    is a bad application, not a partial one — so the tiers differ mostly in how long they take
    to get on, which under fire is the number that kills people. */
 /* A tourniquet is not a partial measure. Applied correctly it stops limb arterial bleeding
    outright; applied badly it slows it and has to be done again. So these carry a SUCCESS
    chance rather than a fractional control, and the tiers differ in how likely they are to
    get it right and how long they take — which under fire is the number that kills people. */
 selfTourniquet:{control:1,success:.78,seconds:30,limb:true,label:'self-applied tourniquet'},
 buddyTourniquet:{control:1,success:.88,seconds:22,limb:true,label:'tourniquet'},
 tourniquet:{control:1,success:.97,seconds:18,limb:true,label:'tourniquet'},
 aidPost:{control:1,seconds:26,label:'surgical stabilisation'}
};
const LIMBS=['arms','legs'];
// Enough of an improvement to be worth the time and the exposure.
const CARE_MARGIN=.04;
// What a badly applied tourniquet achieves before somebody redoes it.
const FAILED_TOURNIQUET=.45;

/* How a casualty is moved.

   Dragging is the emergency method and only the emergency method. You drag a man because you
   are in the beaten zone and standing up to lift him would kill you both, you drag him about
   as far as the nearest piece of cover, and then you stop, because dragging is exhausting, it
   is slow, it grinds the wound along the ground and you cannot do it for eighty metres.

   Everything past that is a CARRY, on somebody's feet:

     support    — the casualty can still walk. An arm over the shoulder and he takes his own
                  weight on one leg. Much the fastest, and by far the most common, because most
                  wounded men are not unconscious.
     fireman    — one man, casualty across the shoulders. Hands free-ish, slow, and it needs
                  the casualty to be liftable: you cannot throw a man with a chest wound over
                  your shoulder without killing him.
     two-man    — two men, fore and aft. Nearly walking pace, needs a second man to be spare.

   The old model dragged everyone everywhere, which is why casualty evacuation looked like men
   crawling backwards across the map for two minutes at a time. */
const EVAC={
 dragSpeed:.34,            // fraction of walking speed while dragging a man
 rope:true,                // (From life 7.336) a dragged man trails along the line from the hands (the step, below)
 carrySpeed:.55,           // ...carrying one over the shoulders
 pairSpeed:.78,            // ...between two men
 supportSpeed:.62,         // ...with a conscious man walking on one leg
 liftSeconds:6,            // to get an unconscious man up onto a shoulder
 pairLiftSeconds:4,
 supportSeconds:3,
 dragDistance:16,          // metres beyond which dragging stops being the sensible method
 partnerRange:9,           // how far a second man will come to take the other end
 partnerWay:6,             // ...by a way that keeps within this many metres of him and the casualty: further round is not near
 pairGap:1.45,             // metres between the two men of a two-man carry, centre to centre
 reach:1.6,                // metres at which a helper can take hold
 search:26,                // metres a helper will cross to reach a casualty
 abandonSuppression:.86,   // the helper lets go and takes cover above this
 helperSuppression:.72,    // ...and will not start above this
 carrySuppression:.45,     // nobody stands up with a man on his shoulders above this
 postRange:90,             // metres within which an aid post is worth carrying to
 recoverBlood:.006,        // blood volume per second restored once stabilised at a post
 recoverShock:.05,
 dutyBlood:.8,             // a stabilised casualty this far recovered can stand up again
 dutyShock:.35,
 careInterval:2,           // seconds between a soldier reconsidering casualty care
 unreachable:20            // seconds a man with no way to a casualty leaves him for somebody else
};

S.medicalModel={bleed:BLEED,care:CARE,evac:EVAC};

/* ---- bleeding ------------------------------------------------------------------------------ */

/* Which vessel a wound opened. Rolled once, when the wound is made. */
P.classifyVessel=function(u     ,region     ,severity     ){
 const scale=clamp(severity*1.5,.15,2.2);
 if(this.random()<(BLEED.arterial[region]??BLEED.arterial.default)*scale)return 'arterial';
 if(this.random()<(BLEED.venous[region]??BLEED.venous.default)*scale)return 'venous';
 return 'capillary';
};
P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 const count=u.wounds?.length||0;
 addWound.call(this,u,region,severity,cause,energy,owner);
 const wound=u.wounds?.at(-1);
 if(!wound||(u.wounds.length)===count||u.zombie)return;
 /* Seam 1 (melee.md §8, §4.8): a blow the contact model placed names the vessel it opened (this._woundCtx, set for one
    addWound by P.woundWith); anything else is rolled by region as before. */
 const X=this._woundCtx;
 wound.vessel=X&&X.vessel?X.vessel:this.classifyVessel(u,region,severity);
 wound.control=0;
 wound.openedAt=this.time;
 /* The base model's flat per-region rate is replaced by one derived from the vessel. The
    aggregate it added to `vitals.bleed` is undone, because from here `vitals.bleed` is
    recomputed from the wounds rather than accumulated into. */
 u.vitals.bleed=Math.max(0,u.vitals.bleed-wound.bleed);
 wound.bleed=BLEED.rate[wound.vessel]*Math.max(.15,severity);
 this.refreshBleeding(u);
};
/* Live bleeding rate: every open wound, less whatever has been done about it, scaled by the
   pressure the casualty still has to push blood out with.
   Bodies (physique.js): a wound's rate is the standard man's share of his five litres a second; a cut vessel bleeds
   millilitres, so for a man with more blood it is a smaller share of his and for a man with less a larger one. The
   thresholds are shares of his own volume, so a big man tolerates more litres lost and a small one fewer
   (P.bodyBloodK: the standard man's volume over his, 1 with the switch off). */
P.refreshBleeding=function(u     ){
 if(!u||!u.vitals)return 0;
 let sum=0;
 for(const w of u.wounds||[])if(w.bleed>0)sum+=w.bleed*(1-(w.control||0));
 const pressure=Math.pow(clamp(u.vitals.blood,0,1),BLEED.pressureExponent);
 u.vitals.bleed=sum*pressure*(this.bodyBloodK?this.bodyBloodK(u):1);
 u.bleedUncontrolled=sum;
 return u.vitals.bleed;
};
P.clotWounds=function(u     ,dt     ){
 for(const w of u.wounds||[]){
  if(!(w.bleed>0)||w.control>=1)continue;
  const tau=BLEED.clot[w.vessel||'venous'];
  /* A vessel with no clot time of its own does not clot. The bleeding inside a break (injuries.js) had none here, and
     exp(-dt/undefined) made it NaN after one step, which every sum of bleeding then left out: it never bled (7.9.2). */
  if(!(tau>0))continue;
  if(tau!==Infinity)w.bleed*=CinderDMath.exp(-dt/tau);
  if(w.bleed<1e-6)w.bleed=0;
 }
};
/* A conscious casualty is one who can still do something about his situation. */
P.conscious=function(u     ){
 return !!u&&!u.dead&&u.vitals&&u.vitals.blood>BLEED.unconscious&&u.vitals.shock<.95;
};
P.worstWound=function(u     ){
 let worst=null;
 for(const w of u.wounds||[])
  if(w.bleed>0&&w.control<1&&(!worst||w.bleed*(1-w.control)>worst.bleed*(1-worst.control)))worst=w;
 return worst;
};

/* ---- treatment ----------------------------------------------------------------------------- */

/* The best tier this carer can apply to this wound. A medic reaches for a tourniquet on a
   limb and packs everything else; anyone else presses on it. */
P.careTier=function(carer     ,patient     ,wound     ){
 if(!wound)return null;
 /* A burn is dressed, not tourniqueted: it weeps, it does not pump (fire.js). */
 const limb=LIMBS.includes(wound.region)&&!wound.burn;
 const tier=carer==='post'?'aidPost':
  carer==='medic'?(limb?'tourniquet':'medic'):
  carer==='self'?(limb?'selfTourniquet':'self'):
  (limb?'buddyTourniquet':'buddy');
 // No point repeating work somebody has already done as well or better.
 return CARE[tier].control>(wound.control||0)+CARE_MARGIN?tier:null;
};
P.applyCare=function(patient     ,tier     ,wound     ){
 const care=CARE[tier];
 if(!care||!wound)return false;
 if(care.success!==undefined&&this.random()>=care.success){
  // It slipped. The bleeding is slowed but not stopped, and somebody has to do it again.
  wound.control=Math.max(wound.control||0,FAILED_TOURNIQUET);
  wound.careTier=tier;wound.careFailed=true;wound.treatedAt=this.time;
  this.refreshBleeding(patient);
  this.log('MEDICAL',(this.ensurePerson?.(patient)?.name||patient.squad)+
   ': the tourniquet slipped and is still bleeding.');
  return false;
 }
 wound.careFailed=false;
 wound.control=Math.max(wound.control||0,care.control);
 wound.treated=true;
 wound.careTier=tier;
 wound.treatedAt=this.time;
 if(wound.control>=1)wound.bleed=0;
 this.refreshBleeding(patient);
 if(this.casualtyStats)this.casualtyStats.treated++;
 return true;
};
/* Aid posts are a handful of the hundreds of structures on the map, and an object's `fixture` is
   set when it is made. So the candidates are collected once a step — or whenever the object
   list changes — instead of filtering every structure for every man on every step. Whether
   each post is still standing and whose it is are read live, in the original order. */
P.aidCandidates=function(){
 /* Room: the fixtures registry (fixtures.js) keeps them, in the same order: gathered once, then only the objects
    added since are looked at. Gathering them afresh every step walked every object on the map, and on a 5 km map
    that is 153,000 objects and 9 ms of a 35 ms step. */
 if(this.fixtureList)return this.fixtureList('aid');
 const objs=this.objects;let c=this._aidCache;
 if(!c||c.objs!==objs||c.len!==objs.length||c.tick!==this.tick){
  c=this._aidCache={objs,len:objs.length,tick:this.tick,list:[]};
  for(const o of objs)if(o.fixture==='aid')c.list.push(o);
 }
 return c.list;
};
P.aidPosts=function(team     ){
 const out=[];
 for(const o of this.aidCandidates())if(o.hp>0&&(o.team===undefined||o.team===team))out.push(o);
 return out;
};
P.nearestAidPost=function(u     ){
 let best=null,d=Infinity;
 for(const o of this.aidPosts(u.team)){const n=dist(u,o);if(n<d){d=n;best=o;}}
 return best&&d<EVAC.postRange?best:null;
};
P.atAidPost=function(u     ){
 for(const o of this.aidCandidates())
  if(o.hp>0&&(o.team===undefined||o.team===u.team)&&dist(u,o)<Math.max(o.w,o.d)/2+2.2)return true;
 return false;
};

/* ---- treated before he got here (The tourniquet 7.362) ---------------------------------------

   A casualty who comes into the battle already treated (one flown in to a field's casualty pad, airbase.ts) has each
   bleeding wound as a medic forward left it, by the care a medic gives in the battle and nothing else: careTier picks
   a tourniquet for a limb and packing for anything else, applyCare puts it on. A tourniquet that slipped is put on
   again, as it is in the battle (he was not loaded until somebody had tried again: three goes at most). What packing
   cannot hold still bleeds: a man with an artery open in his chest or belly is flown with .78 of it stopped, and can
   die of the rest on the way. Returns how many wounds were treated. */
P.treatedForward=function(u     ){
 if(!u||!u.vitals)return 0;
 let n=0;
 for(const w of u.wounds||[]){
  if(!(w.bleed>0))continue;
  let held=false;
  for(let go=0;go<3&&!held;go++){
   const tier=this.careTier('medic',u,w);
   if(!tier)break;
   held=this.applyCare(u,tier,w);
  }
  if(held)n++;
 }
 this.refreshBleeding(u);
 return n;
};

/* ---- casualty care and evacuation ----------------------------------------------------------

   Returns true when the soldier is doing something medical this tick and should not also be
   fighting. Everything that follows is a decision an actual soldier makes: whether the man on
   the ground can be reached at all, whether it is survivable to stand up and go to him, and
   whether to treat him where he lies or drag him somewhere it is possible to work. */
P.casualtyCare=function(u     ){
 if(!u||!u.alive||u.zombie||!u.vitals||u.buildSite)return false;

 // 1. Being dragged, or dragging: those states own the tick.
 if(u.draggedBy!==undefined&&u.draggedBy!==null)return true;
 if(u.dragging!==undefined&&u.dragging!==null)return this.continueDrag(u);
 // ...and the second man on a two-man carry is not available for anything else either.
 if(u.carryingFor!=null&&this.unitById(u.carryingFor)?.dragging!=null)return true;

 // 2. Treating somebody already.
 if(u.treating!==undefined&&u.treating!==null&&this.continueTreatment(u))return true;

 // 3. His own wounds. A man who is bleeding and can still act puts his own dressing on
 //    before he does anything else, unless he is being shot at right now.
 const own=this.worstWound(u);
 const ownTier=own&&this.careTier('self',u,own);
 if(ownTier&&!u.incapacitated&&u.suppression<.55&&this.conscious(u)&&u.vitals.bleed>.0006){
  u.treating=u.id;u.treatTier=ownTier;u.treatWound=own;
  u.treatUntil=this.time+CARE[ownTier].seconds*(this.handlingFactor?.(u)||1);
  /* "Applying his own own dressing" (Beachhead 4.6): the tiers' labels already say whose it is. */
  const L=CARE[ownTier].label;
  u.path=[];u.intent=/tourniquet/.test(L)?'Putting a tourniquet on himself':/^own /.test(L)?'Putting his '+L+' on':'Applying his own '+L;
  return true;
 }

 if(this.time<(u.careAt||0))return false;
 u.careAt=this.time+EVAC.careInterval;
 if(u.suppression>EVAC.helperSuppression)return false;
 /* Under a FORCED order the commander has said the job matters more than the men doing it: he
    presses on, and the casualties are for whoever comes behind. */
 if(this.forcedMan?.(u)){if(u.errand&&u.errand.care!=null)u.errand=null;return false;}
 /* (On sight 7.395) Care under fire is fire: with an armed man in his sight who is his to fight (ai-soldier.js
    contactThreat), he does not leave the fight for a casualty, and a man on his way to one stops and fights. The
    wounded man's own dressing is his (above), and somebody out of the fight goes. He went, and came back to his place,
    and went, every second or two, under the eyes of the man who had shot the casualty (seed 56675947 at 73 s). */
 if(this.onSightHas?.(u)&&this.contactThreat(u,undefined,true)){if(u.errand&&u.errand.care!=null)u.errand=null;return false;}

 // 4. Somebody else's.
 const patient=this.findCasualty(u);
 if(!patient)return false;
 const near=dist(u,patient)<=EVAC.reach;
 if(!near){
  /* On his way, the route is his until he gets there. Care is looked at every two seconds, and in
     between the drill he belonged to had him: it re-routed him to his slot, or stopped him dead if
     he was still standing in it, and a man "moving to" a casualty stood a few metres off him for
     the rest of the battle — a withdrawal left all three of its wounded behind that way. Re-routed
     every time care is looked at, rather than keeping a route to somewhere else because it was
     committed to a moment ago — except a route the player has just given this man himself. */
  const before=u.path;
  if(!u.manual)u.commitUntil=0;
  /* 7.33 (cry.js casualtyPlace): to where he believes the man is, seen, heard or told, and searching there */
  const at=this.casualtyPlace?this.casualtyPlace(u,patient):patient;
  if(!at){u.careAt=0;return false;}
  this.assignTactical(u,{x:at.x,y:at.y},(at.searching?'Searching for ':u.weapon==='MEDIC'?'Medic moving to ':'Moving to ')+
   (this.ensurePerson?.(patient)?.name||patient.squad));
  if(u.path!==before&&u.path.length)u.errand={until:this.time+EVAC.careInterval+2,at:{x:at.x,y:at.y},why:u.intent,care:patient.id};
  /* a point of his search he cannot get to: the next one, not the man given up */
  else if(!u.path.length&&at!==patient&&this.casualtySeekSkip){this.casualtySeekSkip(u,patient);u.careAt=0;return false;}
  /* No way to him from here (Beachhead 4.6) — across wire, a field he knows is mined, a wall with no gap near:
     he is not his to reach just now. He used to be sent again every two seconds to a man there was no route to,
     standing "moving to" him for minutes, and lost to his section for all of it. Somebody else may get there, or
     he will look again in a while. */
  else if(!u.path.length){
   (u.careSkip??={})[patient.id]=this.time+EVAC.unreachable;
   if(u.errand&&u.errand.care===patient.id)u.errand=null;
   u.slotMoved=true;u.careAt=0;
   return false;
  }
  return true;
 }
 // In reach. Treat what is bleeding; then move him if there is somewhere better to be.
 const wound=this.worstWound(patient);
 /* (A mate's hands 7.251) a medic's care is from his bag: with his bag left lying somewhere, he has his own aid kit */
 const tier=wound&&patient.vitals.bleed>.0004
  ?this.careTier(u.weapon==='MEDIC'&&u.medical>0&&(!S.medicBagWith||S.medicBagWith(this,u))?'medic':'buddy',patient,wound):null;
 if(tier){
  u.treating=patient.id;u.treatTier=tier;u.treatWound=wound;
  u.treatUntil=this.time+CARE[tier].seconds*(this.handlingFactor?.(u)||1);
  u.path=[];
  u.intent='Applying a '+CARE[tier].label+': '+(this.ensurePerson?.(patient)?.name||patient.squad);
  return true;
 }
 /* Evacuated if he cannot fight: unconscious, or conscious with a leg he cannot stand on.
    The second case is the common one and used to be ignored entirely, which left walking
    wounded lying in the firing line for the rest of the battle. */
 const cannotFight=patient.incapacitated||(this.conscious(patient)&&patient.vitals.legs>.55);
 if(cannotFight&&!patient.dead&&this.beginDrag(u,patient))return true;
 return false;
};
/* Who is worth going to. Bleeding first, then the man who is still under fire, then the
   nearest. The dead are not candidates and neither is a man somebody else already has. */
P.findCasualty=function(u     ){
 /* The man being escorted (mode-escort.js) dresses his own wounds and is looked after; he does not go
    round looking after others. */
 if(u.vip)return null;
 if(SM.on===true)return findFast(this,u);
 let best=null,score=-Infinity;
 const skip=u.careSkip;
 /* Who already has whom, gathered once per search: a casualty somebody is treating, or one somebody — a medic
    or not — is on his way to. It used to be asked of every man on the field for every casualty weighed, which
    in a heavy fight was thirty passes over three hundred men for each man looking (Tempo 5.1). Same rule, same
    answer: a man treating him has him; failing that, a man whose errand or fetch is him is going to him; nobody
    counts for himself, and the man searching does not count. */
 let has     =null;
 const gather=()=>{
  has={treated:new Set(),man:new Set(),medic:new Set()};
  for(const w of this.units){
   if(w===u||!w.alive)continue;
   const t=w.treating,going=w.weapon==='MEDIC'?has.medic:has.man;
   if(t!==w.id)has.treated.add(t);
   if(w.errand){const c=w.errand.care;if(c!==t&&c!==w.id)going.add(c);}
   const f=w.fetching;if(f!==t&&f!==w.id)going.add(f);
  }
 };
 for(const v of this.units){
  if(skip&&skip[v.id]>this.time)continue;
  /* Our own, and anybody we have taken into our care. A wounded man picked up on ground you
     have taken is treated and evacuated with your own — that is what the custody flag means,
     and it is the only reason a prisoner is a candidate for a stretcher at all. */
  /* ...and not a man who is no longer on the field: carried off it in a withdrawal, taken out
     by the editor. One was being picked up again, off the edge of the map, and counted twice. */
  if(v===u||v.dead||v.zombie||!v.vitals||v.editorRemoved)continue;
  if(v.team!==u.team&&v.custody!==u.team)continue;
  if(v.draggedBy!==undefined&&v.draggedBy!==null)continue;
  if(!v.incapacitated&&!(v.vitals.bleed>.0009))continue;
  /* A man already at the aid post who has stopped bleeding is where he needs to be: going to him
     is a walk to the aid post and back, every few seconds, for nothing. */
  if(!(v.vitals.bleed>.0009)&&this.atAidPost(v))continue;
  /* ...and the same for a man already lying where he would be dragged to — the casualty point at the foot of a wall,
     say — who has stopped bleeding: the last man who went to him found nothing to do (Shores 5.9: a rifleman walked
     two metres to him and back every two seconds, for ten minutes, instead of going to his fire position). */
  if(!(v.vitals.bleed>.0009)&&v.careNeedless>this.time&&Math.hypot(v.x-v.careNeedlessAt.x,v.y-v.careNeedlessAt.y)<1)continue;
  /* ...nor a man somebody is already treating, or already on his way to. Every free man in reach
     used to set off for the same casualty — whoever was bleeding worst — and in one battle fifteen of
     them stood in a ring round him for two minutes, too crowded for any of them to get a hand on him.
     One man goes; a medic may come as well. */
  /* A man putting his own tourniquet on is not somebody else having him (Theatre 5.0: a man hit hard and still
     conscious treats himself, and his mate comes anyway — that is what buddy aid is). */
  const d0=dist(u,v);
  if(d0>EVAC.search*1.5)continue;
  /* The wheat 7.30.2 (cry.js): only a mate he knows is down (seen, heard or told of), and the bleeding he can see. */
  /* (The ride 7.86: asked before who has him, as findFast asks it. A look at a mate lying there is remembered, seen or
     missed (cry.js knowsCasualty), so the two searches must look at the same men: this one looked only at men nobody
     had, the fast one at every man in reach, and a battle with S.speedMinds on was not the battle with it off once a
     casualty lay where both could see him, test-speed-73) */
  if(this.knowsCasualty&&!this.knowsCasualty(u,v))continue;
  if(!has)gather();
  const treated=has.treated.has(v.id),goingMan=has.man.has(v.id),goingMedic=has.medic.has(v.id);
  if(treated||(goingMan||goingMedic)&&!(u.weapon==='MEDIC'&&!goingMedic))continue;
  /* 7.33 (cry.js casualtyPlace): how far he is from where he believes the man lies, not from the man (seen, the same) */
  const at=this.casualtyPlace?this.casualtyPlace(u,v):v;if(!at)continue;
  const d=at===v?d0:dist(u,at);if(d>EVAC.search)continue;
  const person=this.ensurePerson?.(u);
  const buddy=person&&person.buddyId===v.id?6:0;
  const empathy=person?.traits?.empathy??.5;
  let s=(this.casualtyBleedSeen?this.casualtyBleedSeen(u,v):v.vitals.bleed)*4000+(this.casualtyHeardUrgency?this.casualtyHeardUrgency(u,v):0)+(v.incapacitated?8:0)+buddy+empathy*4-d*.35;
  if(u.weapon==='MEDIC')s+=12;
  if(s>score){score=s;best=v;}
 }
 /* Nobody stands up and crosses open ground, in view of an enemy, for a man who is not in
    danger of bleeding out. He gets fetched when the shooting moves on. */
 /* Mates 6.9 (mates-close.js, mateCareModel 'route'): in view of an enemy is read as an enemy who could hurt him on the
    way, inside his weapon's reach and with a line onto the way; false when off, so any enemy in view, as before. */
 if(best&&u.seen.length&&dist(u,best)>EVAC.reach&&!(best.vitals.bleed>.0025)&&!this.mateWayClear?.(u,best,'route'))return null;
 return best;
};
/* Speed 7.3 (S.speedMinds): the same search, its tests asked cheapest first. Nearly every man on the field is neither
   down nor bleeding, and that is two readings of him; the order above asked up to eight things of every man before it
   got there, a man being a large object to read. Every test before the aid post's is a plain reading with no effect, so
   their order cannot change who passes them; the aid post and the score are then asked of the same men, in the same
   order, as above. How far he is now comes before who has him (both plain readings), so a search with nobody in reach
   never looks round the field for helpers. Who has whom keeps only real ids (a man's id is a number); a man without one,
   which no field makes, is answered from the full sets as before. */
function gatherFast(sim     ,u     ){
 const has={treated:new Set(),man:new Set(),medic:new Set()};
 for(const w of sim.units){
  if(w===u||!w.alive)continue;
  const t=w.treating,e=w.errand,f=w.fetching;
  if(t==null&&f==null&&!e)continue;
  const id=w.id,going=w.weapon==='MEDIC'?has.medic:has.man;
  if(t!=null&&t!==id)has.treated.add(t);
  if(e){const c=e.care;if(c!=null&&c!==t&&c!==id)going.add(c);}
  if(f!=null&&f!==t&&f!==id)going.add(f);
 }
 return has;
}
function gatherFull(sim     ,u     ){
 const has={treated:new Set(),man:new Set(),medic:new Set()};
 for(const w of sim.units){
  if(w===u||!w.alive)continue;
  const t=w.treating,going=w.weapon==='MEDIC'?has.medic:has.man;
  if(t!==w.id)has.treated.add(t);
  if(w.errand){const c=w.errand.care;if(c!==t&&c!==w.id)going.add(c);}
  const f=w.fetching;if(f!==t&&f!==w.id)going.add(f);
 }
 return has;
}
function findFast(sim     ,u     ){
 let best=null,score=-Infinity;
 const skip=u.careSkip,now=sim.time;
 let has=null,full=null;
 for(const v of sim.units){
  const vt=v.vitals;
  if(!vt||!v.incapacitated&&!(vt.bleed>.0009))continue;
  if(skip&&skip[v.id]>now)continue;
  if(v===u||v.dead||v.zombie||v.editorRemoved)continue;
  if(v.team!==u.team&&v.custody!==u.team)continue;
  if(v.draggedBy!==undefined&&v.draggedBy!==null)continue;
  if(!(vt.bleed>.0009)&&sim.atAidPost(v))continue;
  if(!(vt.bleed>.0009)&&v.careNeedless>now&&Math.hypot(v.x-v.careNeedlessAt.x,v.y-v.careNeedlessAt.y)<1)continue;
  const d0=dist(u,v);
  if(d0>EVAC.search*1.5)continue;
  /* The wheat 7.30.2 (cry.js): only a mate he knows is down, as above; and how far from where he believes he lies. */
  if(sim.knowsCasualty&&!sim.knowsCasualty(u,v))continue;
  const id=v.id;let h;
  if(id==null){if(!full)full=gatherFull(sim,u);h=full;}else{if(!has)has=gatherFast(sim,u);h=has;}
  const treated=h.treated.has(id),goingMan=h.man.has(id),goingMedic=h.medic.has(id);
  if(treated||(goingMan||goingMedic)&&!(u.weapon==='MEDIC'&&!goingMedic))continue;
  const at=sim.casualtyPlace?sim.casualtyPlace(u,v):v;if(!at)continue;
  const d=at===v?d0:dist(u,at);if(d>EVAC.search)continue;
  const person=sim.ensurePerson?.(u);
  const buddy=person&&person.buddyId===v.id?6:0;
  const empathy=person?.traits?.empathy??.5;
  let s=(sim.casualtyBleedSeen?sim.casualtyBleedSeen(u,v):vt.bleed)*4000+(sim.casualtyHeardUrgency?sim.casualtyHeardUrgency(u,v):0)+(v.incapacitated?8:0)+buddy+empathy*4-d*.35;
  if(u.weapon==='MEDIC')s+=12;
  if(s>score){score=s;best=v;}
 }
 if(best&&u.seen.length&&dist(u,best)>EVAC.reach&&!(best.vitals.bleed>.0025)&&!sim.mateWayClear?.(u,best,'route'))return null;
 return best;
}
P.continueTreatment=function(u     ){
 const patient=u.treating===u.id?u:this.unitById(u.treating);
 if(!patient||patient.dead||!u.alive||u.suppression>EVAC.abandonSuppression){
  u.treating=null;u.treatWound=null;return false;
 }
 if(patient!==u&&dist(u,patient)>EVAC.reach+.6){u.treating=null;u.treatWound=null;return false;}
 u.path=[];
 if(this.time<u.treatUntil)return true;
 const wound=u.treatWound&&patient.wounds.includes(u.treatWound)?u.treatWound:this.worstWound(patient);
 if(wound){
  this.applyCare(patient,u.treatTier||'buddy',wound);
  if(u.treatTier!=='self'&&u.treatTier!=='selfTourniquet'){
   u.medical=Math.max(0,(u.medical||0)-1);
   this.log('MEDICAL',(this.ensurePerson?.(u)?.name||u.squad)+' applied a '+
    CARE[u.treatTier].label+' to '+(this.ensurePerson?.(patient)?.name||patient.squad)+'.');
  }
 }
 u.treating=null;u.treatWound=null;
 return true;
};

/* ---- moving a casualty ---------------------------------------------------------------------- */

/* Under observation you drag a man the shortest distance that gets him out of the beaten
   zone, and no further. When the shooting has moved on, you take him all the way back. That
   produces the staged evacuation that actually happens, out of two simple cases. */
/* Whether this spot is still in the beaten zone. Not "does anybody remember a contact" — in a
   battle somebody always does, and using that made every casualty move a two-metre drag into
   the nearest doorway and nothing afterwards. What matters is whether the man doing the
   carrying is standing somewhere he can be shot right now: he can see the enemy, or the last
   report was recent and close. */
P.underObservation=function(u     ,patient     ){
 if(u.seen&&u.seen.length)return true;
 const threat=u.memory||patient.memory;
 if(!threat)return false;
 if(this.time-threat.time>10)return false;
 return dist(patient,threat)<38;
};
P.dragDestination=function(u     ,patient     ){
 /* Somewhere else to take him, set by whoever asked. The aftermath uses it to send bearers to
    a waiting helicopter rather than to the aid post, which is where a priority casualty
    actually goes once there is an aircraft on the ground. */
 if(u.aidPostOverride)return{...u.aidPostOverride,post:true,rear:true,override:true};
 const exposed=this.underObservation(u,patient);
 const post=this.nearestAidPost(u);
 if(post&&!exposed)return{x:post.x,y:post.y,post:true,rear:true};
 const threat=u.memory||patient.memory;
 if(threat&&exposed){
  const cover=this.safeCover?.(u,threat,u,true);
  if(cover)return{x:cover.x,y:cover.y,cover:true};
  const dx=u.x-threat.x,dy=u.y-threat.y,l=Math.hypot(dx,dy)||1;
  return{x:clamp(u.x+dx/l*14,3,(this.map?.w||50)-3),y:clamp(u.y+dy/l*14,3,(this.map?.h||40)-3)};
 }
 /* Nothing shooting, and nowhere formal to take him. He still does not stay where he fell:
    casualties go to a collection point behind the line, and somebody carries him there. This
    is the second half of the staged evacuation, and without it a man who had been pulled into
    cover simply lay in that cover for the rest of the battle. */
 const ccp=this.collectionPoint(u.team,patient);
 if(ccp&&dist(patient,ccp)>6)return{...ccp,ccp:true,rear:true};
 return null;
};
/* Where casualties are gathered: on your own side of the field, level with where the man was
   hit rather than at one fixed corner, so a company spread over a hundred and eighty metres
   does not carry everybody to the same doorway. */
P.collectionPoint=function(team     ,near     ){
 if(!this.bases)return null;
 const base=this.bases[team];
 if(base==null)return null;
 const inward=base<(this.map.w/2)?6:-6;
 const x=clamp(base+inward,4,this.map.w-4);
 const y=clamp(near?near.y:this.map.h/2,5,this.map.h-5);
 return{x,y};
};

/* Which method. In order of preference, and every branch here is a real decision:

   - A conscious man with a leg wound WALKS, leaning on somebody. Nothing about him needs
     lifting, and this is what happens to most casualties most of the time.
   - Under effective fire, or for a short move into the nearest cover, you drag. You cannot
     stand up, so the method that needs you to stand up is not available.
   - For anything further, somebody picks him up. Two men if there is a second man free,
     because it is faster and it does less damage; one man across the shoulders if not.
   - A chest, abdominal or spinal wound rules out a fireman's carry outright. Folding a man
     with a sucking chest wound over your shoulder kills him. Two men, or nothing. */
P.carryMethod=function(u     ,patient     ,to     ){
 const far=dist(u,to);
 /* The helper's own suppression, not the casualty's. A casualty is not alive as far as the
    integrator is concerned, so nothing decays his suppression: he keeps for the rest of the
    battle whatever value he had at the moment he was hit, and reading it made every evacuation
    look like it was happening under fire. The man who has to stand up is the one whose state
    matters. */
 const underFire=u.suppression>EVAC.carrySuppression||this.underObservation(u,patient);
 if(!patient.incapacitated&&this.conscious(patient)&&patient.vitals.legs<1.1)return 'support';
 if(underFire||(far<=EVAC.dragDistance&&!to.rear))return 'drag';
 const fragile=patient.vitals.chest>.25||patient.vitals.abdomen>.3;
 const partner=this.findCarryPartner(u,patient);
 if(partner)return 'pair';
 return fragile?'drag':'fireman';
};
/* A second man to take the legs: near, not already carrying or treating somebody, and not
   pinned. Medics are not preferred — a medic's hands are worth more on the next casualty. */
/* Near by the way he would come, not as the crow flies (7.9.1). The nearest man was taken from the other side of a
   wall: in Lift after lift a man 6.4 m off, over the compound's wall with no way through it for a hundred metres,
   was given the legs. He could never come round, and the man at the shoulders stood waiting for him at a fifth of his
   pace. The nearest who can walk to the casualty, straight or round something close by, is taken. */
P.findCarryPartner=function(u     ,patient     ){
 const near=[];
 for(const v of this.units){
  if(v===u||v===patient||!v.alive||v.team!==u.team||v.zombie||v.incapacitated||v.vip)continue;
  if(v.dragging!=null||v.draggedBy!=null||v.treating!=null||v.buildSite)continue;
  /* ...nor a man putting up the aid tent or bringing in a body (field-medicine.js). */
  if(v.errand&&v.errand.pitch!=null||v.bodyCarry)continue;
  /* ...and not already holding the other end of somebody else. He was: two men could each think
     they had him, and one of them carried on with nobody on the shoulders. */
  if(v.carryingFor!=null&&this.unitById(v.carryingFor)?.dragging!=null)continue;
  /* (From life 7.336) ...nor a man with prisoners in his charge (prisoners.ts `escortDuty`): his duty went on driving him,
     to search and take them back, while he had the legs, and the man at the shoulders hauled the casualty alone */
  if(v.escortDuty)continue;
  if(v.suppression>EVAC.helperSuppression)continue;
  if(v.weapon==='MEDIC')continue;
  /* ...nor a man who cannot carry (7.9.1). In Lift after lift a man frozen where he had broken was taken for the legs;
     his way to his place was found every step and taken off him every step by the rule that keeps him where he froze,
     for three minutes, and the front man waited for him. */
  if(cannotCarry(this,v))continue;
  const d=dist(v,patient);
  if(d<EVAC.partnerRange)near.push({v,d});
 }
 /* the nearest first, and among the equally near the battle's own order, as before */
 near.sort((a,b)=>a.d-b.d);
 for(const {v} of near)if(this.canComeToCarry(v,patient))return v;
 return null;
};
/* Who cannot take the legs of a casualty, or keep them: a man who has broken (breaking.js: he hears no orders and goes
   nowhere he is told), one just come round from a blow (injuries.js), one who cannot walk. */
const cannotCarry=(sim     ,v     )=>!!v.broken||!!(sim.confused&&sim.confused(v))||!!(v.injury&&v.injury.mobility!=='walk');
/* Nothing in the way on the straight line, a man's breadth wide, as cqc.js's clearLine (this file is loaded without it
   in its own test). */
function straightWay(sim     ,a     ,b     ){
 const n=Math.max(1,Math.ceil(dist(a,b)/.25));
 for(let i=1;i<=n;i++){const t=i/n;if(sim.blocked(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,.24))return false;}
 return true;
}
/* Whether a man can get to a casualty to take hold of him: straight, or by a way round that keeps close to the two of
   them. A short search inside a box, asked only of a man who cannot walk straight to him, and asked for a point, not
   for him: a free man could climb the wall (traverse.js), but the second man of a carry cannot, his place moves with
   the front man's back, and that is the way he will have to go. */
P.canComeToCarry=function(v     ,patient     ){
 if(straightWay(this,v,patient))return true;
 const m=EVAC.partnerWay;
 const box={x0:Math.min(v.x,patient.x)-m,y0:Math.min(v.y,patient.y)-m,x1:Math.max(v.x,patient.x)+m,y1:Math.max(v.y,patient.y)+m};
 return this.pathTo({x:v.x,y:v.y,team:v.team},patient,false,{box}).length>0;
};

P.beginDrag=function(u     ,patient     ){
 // A man already at an aid post does not need moving, and a helper standing in one is there.
 /* (One rotor) unless the man taking hold of him has been told to take him on from it (u.aidPostOverride: a casualty
    aircraft's door, a mission's pickup, the way home): the aid post is where they wait for that, and a casualty lying at
    one was left there when the aircraft came for him */
 if(this.atAidPost(patient)&&!u.aidPostOverride)return false;
 const to=this.dragDestination(u,patient);
 if(!to)return false;
 if(to.post&&this.atAidPost(u))return false;
 if(dist(u,to)<2.5){                                  // already where he is going
  /* ...and if the man is lying there too and not bleeding, he needs nothing from anybody but the medics. */
  if(dist(patient,to)<3&&!(patient.vitals&&patient.vitals.bleed>.0009)){patient.careNeedless=this.time+30;patient.careNeedlessAt={x:patient.x,y:patient.y};}
  return false;
 }
 const method=this.carryMethod(u,patient,to);
 u.dragging=patient.id;patient.draggedBy=u.id;
 u.carryMethod=method;
 u.dragTo=to;u.commitUntil=0;
 u.path=this.pathTo(u,to);u.dragRoute=u.path;
 if(!u.path.length){u.dragging=null;patient.draggedBy=null;u.carryMethod=null;return false;}
 /* Getting him up takes time, and it is time spent standing still in the open. Dragging is
    the only method you can start instantly, which is most of why it is used under fire. */
 u.liftUntil=this.time+(method==='drag'?0:method==='support'?EVAC.supportSeconds:
  method==='pair'?EVAC.pairLiftSeconds:EVAC.liftSeconds)*(this.handlingFactor?.(u)||1)*(method==='drag'?1:(this.bodyLiftK?this.bodyLiftK(u,patient):1));
 if(method==='pair'){
  const partner=this.findCarryPartner(u,patient);
  if(partner){u.carryPartner=partner.id;partner.carryingFor=u.id;partner.path=[];}
  else u.carryMethod='fireman';
 }
 const name=this.ensurePerson?.(patient)?.name||patient.squad;
 const where=to.post?' to the aid post':to.ccp?' back to the casualty point':' into cover';
 u.posture=u.carryMethod==='drag'?'crouch':'stand';
 u.intent=(({drag:'Dragging ',support:'Walking ',fireman:'Carrying ',pair:'Carrying '}       )[u.carryMethod])+name+where;
 const helper=this.ensurePerson?.(u)?.name||u.squad;
 this.log('CASUALTY / EVAC',(({
  drag:helper+' is pulling '+name,
  support:helper+' is walking '+name+' out, an arm over his shoulder,',
  fireman:helper+' has '+name+' across his shoulders,',
  pair:helper+' and another man have '+name+' between them,'
 }       )[u.carryMethod])+(to.post?' back to the aid post.':to.ccp?' back to the casualty collection point.':' out of the open.'));
 return true;
};
P.dropCasualty=function(u     ,reason     ){
 const patient=this.unitById(u.dragging);
 if(patient)patient.draggedBy=null;
 const partner=u.carryPartner!=null?this.unitById(u.carryPartner):null;
 if(partner)partner.carryingFor=null;
 u.dragging=null;u.dragTo=null;u.path=[];u.commitUntil=0;u.dragRoute=null;
 u.carryMethod=null;u.carryPartner=null;u.liftUntil=0;
 if(reason)u.intent=reason;
};
P.continueDrag=function(u     ){
 const patient=this.unitById(u.dragging);
 if(!patient||patient.dead||!u.alive||u.incapacitated){this.dropCasualty(u,'Casualty released');return false;}
 if(u.suppression>EVAC.abandonSuppression){this.dropCasualty(u,'Pinned: casualty left under cover');return true;}
 /* Fire that arrives while a man is on your shoulders puts him back on the ground: you cannot
    take cover carrying somebody, and standing there is how both of you are hit. */
 if(u.carryMethod!=='drag'&&u.suppression>EVAC.carrySuppression+.2){
  const to=u.dragTo;
  this.dropCasualty(u,'Under fire: casualty set down');
  patient.posture='prone';
  u.dragTo=to;
  return true;
 }
 // Getting him up. The helper is stationary and exposed for as long as it takes.
 if(this.time<(u.liftUntil||0)){
  u.path=[];
  u.posture=u.carryMethod==='drag'?'crouch':'crouch';
  return true;
 }
 const to=u.dragTo;
 /* An aid post is a building: you cannot stand on its centre, so arrival is "inside its
    doorway", not "within 1.8 m of the middle of it". */
 const arrived=!to||(to.override?dist(u,to)<3.5:to.post?(this.atAidPost(patient)||this.atAidPost(u)):dist(u,to)<1.8);
 if(arrived){
  // Set him down where the helper is standing, not a metre short of the door.
  if(to&&to.post&&!this.atAidPost(patient)&&!this.blocked(u.x,u.y,.2)){patient.x=u.x;patient.y=u.y;}
  this.dropCasualty(u,'Casualty brought in');
  patient.posture='prone';
  u.aidPostOverride=null;
  return true;
 }
 /* The route is the carry's own. Anything else that writes routes — the section he is being
    moved to, most often — used to find it empty while he stood getting the man up, give him one of
    its own, and he carried the casualty round the field after his new section for the rest of the
    battle. Getting out of a fire is the one thing allowed to take him another way. */
 const escaping=u.fireEscape&&this.time-u.fireEscape.at<4;
 if(!u.path.length||u.path!==u.dragRoute&&!escaping){
  u.path=this.pathTo(u,to);u.dragRoute=u.path;
  if(!u.path.length){this.dropCasualty(u,'No route: casualty left in place');return true;}
 }
 /* A man dragging stays low. A man carrying cannot: he is upright with a second body on him,
    which is the trade the method is. */
 u.posture=u.carryMethod==='drag'?'crouch':'stand';
 return true;
};

/* ---- per-step ------------------------------------------------------------------------------- */

/* A stabilised casualty at an aid post gets his volume back slowly, and if he comes far enough
   back he stands up again. This is the only route in the game from casualty to soldier. */
P.aidPostCare=function(u     ,dt     ){
 if(!this.atAidPost(u)||u.dead){u.postCareOn=null;return;}
 const open=this.worstWound(u);
 if(open){
  // Surgical control takes the time it takes; arriving is not the same as being treated.
  if(u.postCareOn!==open){u.postCareOn=open;u.postCareUntil=this.time+CARE.aidPost.seconds;return;}
  if(this.time<u.postCareUntil)return;
  this.applyCare(u,'aidPost',open);
  u.postCareOn=null;u.stabilised=true;
  return;
 }
 u.postCareOn=null;
 if(u.vitals.bleed>.00002)return;
 u.stabilised=true;
 u.vitals.blood=clamp(u.vitals.blood+EVAC.recoverBlood*dt*(this.bodyBloodK?this.bodyBloodK(u):1),0,1);
 u.vitals.shock=Math.max(0,u.vitals.shock-EVAC.recoverShock*dt);
 if(u.incapacitated&&u.vitals.blood>=EVAC.dutyBlood&&u.vitals.shock<=EVAC.dutyShock&&
    u.vitals.brain<.3&&u.vitals.chest<.6&&u.vitals.legs<1.2)this.returnToDuty(u);
};
P.returnToDuty=function(u     ){
 if(!u.incapacitated||u.dead)return false;
 u.incapacitated=false;u.alive=true;u.posture='crouch';
 u.intent='Back on his feet after treatment';
 u.suppression=Math.min(u.suppression,.4);
 if(this.casualtyStats)this.casualtyStats.recovered=(this.casualtyStats.recovered||0)+1;
 this.log('MEDICAL / RETURNED',(this.ensurePerson?.(u)?.name||u.squad)+
  ' has been patched up and is back in the line.');
 return true;
};

P.setup=function(){
 setup.call(this);
 if(this.casualtyStats)this.casualtyStats.recovered=0;
 for(const u of this.units){u.dragging=null;u.draggedBy=null;u.treating=null;u.careAt=0;u.stabilised=false;
  u.carryMethod=null;u.carryPartner=null;u.carryingFor=null;u.carried=null;u.liftUntil=0;}
};

const CARRY_SPEED     ={drag:EVAC.dragSpeed,fireman:EVAC.carrySpeed,pair:EVAC.pairSpeed,support:EVAC.supportSpeed};
P.movementFactor=function(u     ){
 const base=move.call(this,u);
 /* Moving a casualty costs pace, and how much depends on how he is being moved: dragging is a
    third of walking, a man over the shoulders is a bit over half, two men fore and aft is
    nearly walking pace, and a man who can still limp is faster than any of them. */
 if(u.dragging!=null){
  /* Two men carrying one move together. The front man checks his pace when the man on the
     shoulders has dropped back, rather than walking on and pulling him out of the other man's
     arms. */
  /* ...and on how strong he is for the weight of the man he is moving (physique.js; 1 with the switch off). */
  let k=(CARRY_SPEED[u.carryMethod]??EVAC.dragSpeed)*(this.bodyCarryPace?this.bodyCarryPace(u):1);
  const partner=u.carryMethod==='pair'&&u.carryPartner!=null?this.unitById(u.carryPartner):null;
  if(partner&&partner.alive&&!(this.time<(u.liftUntil||0))){
   const lag=this.pairLag(u,partner);
   k*=lag>2?.2:lag>1.1?.6:1;
  }
  return base*k;
 }
 // The second man on a two-man carry moves at the same pace as the first, and closes up if he
 // has dropped back.
 if(u.carryingFor!=null){
  const lead=this.unitById(u.carryingFor);
  if(lead&&lead.alive&&lead.dragging!=null)return base*Math.min(1,EVAC.pairSpeed*(this.pairLag(lead,u)>.5?1.35:1));
 }
 return base;
};

/* Where the second man of a two-man carry belongs — at the front man's back, facing the same way
   — and how far he is from it. */
/* It is a point on the ground the front man has just walked over, a body length back, rather than
   a point behind his back: when he turns a corner the man behind comes round the corner after him
   instead of being swung out wide round the far side of it. */
P.pairSlot=function(lead     ){
 const trail=lead.carryTrail;
 if(trail&&trail.length){
  let need=EVAC.pairGap,px=lead.x,py=lead.y;
  for(let i=trail.length-1;i>=0;i--){
   const q=trail[i],d=Math.hypot(q.x-px,q.y-py);
   if(d>=need){const t=need/d;return{x:px+(q.x-px)*t,y:py+(q.y-py)*t};}
   need-=d;px=q.x;py=q.y;
  }
 }
 const a=lead.angle||0;
 return{x:lead.x-CinderDMath.cos(a)*EVAC.pairGap,y:lead.y-CinderDMath.sin(a)*EVAC.pairGap};
};
P.pairLag=function(lead     ,partner     ){return dist(partner,this.pairSlot(lead));};

P.thinkUnit=function(u     ){
 // Casualties never reach here: the integrator only thinks for the living. Aid-post care and
 // being dragged are handled in step() instead, which runs for everyone.
 if(u&&!u.zombie&&u.vitals&&!u.dead&&!u.incapacitated&&this.casualtyCare(u))return;
 think.call(this,u);
};

P.step=function(dt     ){
 if(this.result)return;
 for(const u of this.units){
  // A man with no wounds has nothing to clot and is already bleeding at zero.
  if(u.zombie||!u.vitals||u.dead||!u.wounds||!u.wounds.length)continue;
  this.clotWounds(u,dt);
  this.refreshBleeding(u);
 }
 step.call(this,dt);
 for(const u of this.units){
  if(u.zombie||!u.vitals)continue;
  /* A man who is hit while dragging somebody lets go of him. `continueDrag` cannot catch this
     on its own: the integrator stops thinking for a soldier the moment he becomes a casualty,
     so the hold has to be released from here or it never is. */
  if(!u.alive&&u.dragging!==undefined&&u.dragging!==null)this.dropCasualty(u,null);
  if(u.dead){if(u.draggedBy!==undefined&&u.draggedBy!==null){const h=this.unitById(u.draggedBy);if(h)this.dropCasualty(h,'Casualty died');}continue;}
  /* Where the casualty rides. A dragged man is on the ground behind his helper and leaves a
     smear; a carried man is off the ground and leaves nothing, which is one more reason to
     pick him up. On a two-man carry he is between the pair. */
  if(u.draggedBy!==undefined&&u.draggedBy!==null){
   const helper=this.unitById(u.draggedBy);
   if(!helper||!helper.alive||helper.dragging!==u.id){u.draggedBy=null;u.carried=null;}
   else{
    const angle=helper.angle||0;
    const method=helper.carryMethod||'drag';
    const partner=helper.carryPartner!=null?this.unitById(helper.carryPartner):null;
    let x,y;
    if(method==='pair'&&partner&&partner.alive){x=(helper.x+partner.x)/2;y=(helper.y+partner.y)/2;}
    else if(method==='drag'){x=helper.x-CinderDMath.cos(angle)*.75;y=helper.y-CinderDMath.sin(angle)*.75;}
    else{x=helper.x;y=helper.y;}                      // on his shoulders, or on his arm
    /* (From life 7.336) Pulled by the shoulders, a dragged man trails along the line from the hands to where he lay, at
       arm's length (a tow rope's curve, which cuts the corner a little), and lies along it. Laid out behind the way the
       helper faced, his place was a wall each time the helper turned by a door, so he stayed where he was while the
       helper went on without him: three metres and more apart, still "dragged", for the rest of the battle. The old
       place is kept for when the line is a wall too. */
    let along=false;
    if(method==='drag'&&EVAC.rope){const ox=u.x-helper.x,oy=u.y-helper.y,ol=Math.sqrt(ox*ox+oy*oy);
     if(ol>1e-3){const rx=helper.x+ox/ol*.75,ry=helper.y+oy/ol*.75;if(!this.blocked(rx,ry,.2)){x=rx;y=ry;along=true;}}}
    if(!this.blocked(x,y,.2)||method!=='drag'){u.x=x;u.y=y;}
    u.posture=method==='drag'?'prone':'carried';
    u.carried=method;
    u.angle=along?CinderDMath.atan2(helper.y-u.y,helper.x-u.x):angle;
    // Only a man on the ground leaves a trail.
    if(method==='drag'&&u.vitals.bleed>.0005)this.smearBlood?.(u,dt);
   }
  }else u.carried=null;
  /* The front man of a two-man carry: where he has walked, for the man behind to follow, and a
     partner who has gone — hit, or taken by something else — leaves him to carry on alone. */
  if(u.dragging!=null&&u.carryMethod==='pair'){
   const partner=u.carryPartner!=null?this.unitById(u.carryPartner):null;
   if(!partner||!partner.alive||partner.carryingFor!==u.id){
    const patient=this.unitById(u.dragging);
    const fragile=patient&&(patient.vitals.chest>.25||patient.vitals.abdomen>.3);
    u.carryPartner=null;u.carryMethod=fragile?'drag':'fireman';u.carryTrail=null;
    u.posture=u.carryMethod==='drag'?'crouch':'stand';
   }else{
    const t=u.carryTrail||(u.carryTrail=[]),last=t[t.length-1];
    if(!last||Math.hypot(u.x-last.x,u.y-last.y)>.3){t.push({x:u.x,y:u.y});if(t.length>14)t.shift();}
   }
  }else if(u.carryTrail)u.carryTrail=null;
  /* The second man on a two-man carry follows the first. He has no orders of his own while
     he has hold of somebody's legs. */
  if(u.carryingFor!=null){
   const lead=this.unitById(u.carryingFor);
   /* ...and a man who breaks, is knocked down dazed or cannot walk lets go (7.9.1); the front man carries on alone. */
   if(!lead||!lead.alive||lead.dragging==null||lead.carryPartner!==u.id||cannotCarry(this,u)){u.carryingFor=null;}
   else{
    /* He walks at the other man's back. His place moves every step the front man takes, and a
       route to where it was a second ago is a route to the wrong place: he used to follow a path
       to a point until he reached it, fall a couple of metres behind on every bend, and pull the
       man they were carrying out between them. Straight to it when it is in reach; round
       whatever is in the way when it is not, once a second, his path empty or not (7.9.1): an
       empty path was asked again at once, and something else can empty it every step. */
    const to=this.pairSlot(lead),d=dist(u,to);
    let noWay=false;
    if(d<.25)u.path=[];
    else if(d<4&&!this.blocked(to.x,to.y,.23))u.path=[to];
    else if(this.time>=(u.pairRepathAt||0)){u.path=this.pathTo(u,to);u.pairRepathAt=this.time+1;noWay=!u.path.length;}
    /* No way to his place: he cannot take hold from where he is, and the next search would find the same wall. He used
       to search again at once, every step, a full search that found nothing: twelve milliseconds of a step for the rest
       of a Lift (7.9.1). He says so and lets go of the carry he never had hold of; the front man carries on alone. */
    if(noWay){u.carryingFor=null;u.intent='No way round to take the legs';}
    else{
     if(d<.8)u.angle=lead.angle||0;            // at his place, facing the way they are going
     u.intent='Taking the shoulders';
     u.posture='stand';
    }
   }
  }
  if(!u.dead)this.aidPostCare(u,dt);
 }
};

/* Hands full. A man with somebody across his shoulders, on his arm or by the collar is not firing his
   rifle; he did, and his own rounds went through the man he was carrying. */
const shoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(u&&!u.vehicle&&(u.dragging!=null||u.carryingFor!=null&&this.unitById(u.carryingFor)?.dragging!=null))return;
 return shoot.call(this,u,target);
};
})();
