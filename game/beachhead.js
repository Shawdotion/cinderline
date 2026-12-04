/* GENERATED from src/beachhead.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Beachhead 4.6 — the men on the beach, fighting the way the men who got off beaches fought.

   Measured first. Fourteen company landings, every man ashore followed second by second — where he was, what he
   was doing, whether anything was between him and the nearest enemy, what hit him — and the one that failed traced
   section by section. The landing that failed had cut the defence from eighteen men to five inside two and a half
   minutes, with fourteen of its own on the sand, and then sat in front of the wall for four minutes until the
   enemy's reserve came down the causeway and finished it. Nothing was wrong with how hard the men fought. What they
   were doing with the time was:

     · bounding across the sand by teams long after anybody was firing at them, half of each section lying in the
       open "covering" the other half, because the briefing said "always" (landing.js);
     · standing in the surf at the foot of the ramp, and stopping in water too deep to lie down in, when pinned;
     · walking into the mines in front of the gaps in the wall — every mine that went off under a man was in a field
       nobody had told him of, twenty to forty metres from the lane the night party had cleared and marked, because
       neither the lane nor what the swimmers had seen of the mines was ever on the company's map (landing.js);
     · then waiting on the sand while a man prodded five metres of it at a tenth of a metre a second;
     · nursing: a sixth of all the time men spent ashore was spent on casualty care on the open sand — riflemen going
       back down the beach for a man, under the guns that had hit him; an aid tent being put up in the lee of the
       wall in the middle of the assault; a man going back for the body of another;
     · and, once the wall was reached, being ordered to give ground: the company commander counted his men still in
       the landing craft as men lost, and a company that had not yet landed read as down to a few per cent of its
       strength; and a careful army's habit, past its losses, was to give ground rather than men — on a beach, back
       towards the sea.

   What the men who lived were taught, and did: across the sand by rushes, a team down and firing while the other
   goes, and nobody stopping for anybody — the wounded are the medics' and the next wave's. Up the lane if it is where
   they landed. At the wall, in its lee, spread along it, and along it to the gap rather than through what is in front
   of it. And off the beach the moment the fire slackens, because the wall is where the mortars are registered and the
   reserve is coming: the ones who stayed at the shingle died there.

   Each change was measured against the game as it was, on the same landings, and the ones that did not help came out
   again (the UPDATE says which). This file is the men; landing.js is the plan and the map. Figures are drill and
   what men remember, not measurement. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const BEACH=S.beachModel;if(!BEACH)return;
/* Speed 7.3: the minds' switch (people.js says what it covers). */
const SM=S.speedMinds=S.speedMinds||{on:true};

const HEAD={
 /* Care while the beach is being fought for. A man may see to the one beside him; at the wall he may pull a man along
    its foot into its lee; nobody but a medic goes back onto the sand, and a medic not to the water's edge. */
 care:{buddy:4,lee:4,alongWall:10,medic:30,medicSand:20},
 /* The commander's stance on a beach: from what he has ashore and coming in against what he believes is in front of
    him — never back towards the sea. */
 stance:{hold:.9,press:1.8,afloat:.5,pinned:.55},
 /* Water a man cannot lie down in. */
 deep:.6,
 /* Along the wall: how much more of it to each man than in a field, and no closer than this. */
 spread:{wall:1.35,gap:4}
};
S.beachheadModel=HEAD;

/* The foot of the first cover above the water (Shores 5.9: on a generated coast it follows the coast). */
const wallAt=(sim     ,y     )=>sim.beachCover?sim.beachCover(y):BEACH.wall;
/* The beach is being fought for: until the objectives are held, nobody is putting up tents. */
const assault=(sim     )=>!!(sim.landing&&sim.landing.heldSince==null&&!sim.result);
const ashore=(u     )=>!!(u&&u.team===0&&u.landedAt!=null&&u.alive&&!u.incapacitated&&!u.mounted);
const H=(sim     )=>sim.beachH||BEACH.h;

/* ---- the commander ------------------------------------------------------------------------------------------ */
/* What is in front of him is what is firing at him: the weight of fire off the dunes, which is what every man at the
   wall can hear, read from his picture (ai-picture.js). Counting the briefing as still true until he had seen each
   man fall — tried, and measured — left a commander believing in a dozen defenders when the ships and the mortars had
   killed all but two of them inside their pillboxes, where nobody on the beach saw them go, and he sat at the wall
   until their reserve arrived. When the fire slackens, it has slackened. */
P.beachEstimate=function(){return this.believedStrength?this.believedStrength(0):0;};
/* On a beach the choice is not between attacking and giving ground: there is nowhere to give it to. It is between
   going now and holding at the wall for the next wave — and going is right the moment what is in front is weaker
   than what is ashore, because the wall is where the mortars are laid and the reserve is on its way.

   Each army's habits still shape it (factions.js), in the beach's terms: a careful army holds at the wall and puts
   fire on the dunes before it goes, where it would elsewhere give ground; an army that attacks on close odds goes in
   on them; one that masses, masses. None gives ground into the sea. This is loaded after the armies (factions.js) so
   that it is the last word for a landing force, and the army's word is taken first. */
const baseStance=P.commanderStance;
const DOCTRINE     ={
 careful:(k     )=>k==='aggressive'?'balanced':k,
 assault:(k     )=>k==='balanced'?'aggressive':k,
 mass:(k     )=>k==='aggressive'?'concentrate':k,
 ambush:(k     )=>k==='aggressive'?'balanced':k
};
P.commanderStance=function(team     ){
 if(!(this.landing&&team===0&&assault(this)))return baseStance.call(this,team);
 const want=this.beachStance();
 const D=this.factionOf?this.factionOf(0).doctrine:null;
 const bend=D&&DOCTRINE[D.stance];
 const key=bend?bend(want.key):want.key;
 return key===want.key?want:{key,why:want.why+' ('+(this.factionOf(0).short||'')+' habit: '+key+')'};
};
P.beachStance=function(){
 let up=0,afloat=0,pressure=0,n=0;
 for(const u of this.units){
  if(u.team!==0||u.zombie||u.dead||u.incapacitated||u.editorRemoved&&!this.embarked?.(u))continue;
  if(this.embarked?.(u)){afloat++;continue;}
  if(!u.alive)continue;
  up+=u.suppression>.7?.4:1;pressure+=u.suppression;n++;
 }
 if(!n)return{key:'balanced',why:'still at sea: the plan stands'};
 const theirs=this.beachEstimate();
 const mine=up+afloat*HEAD.stance.afloat;
 const odds=theirs>0?mine/theirs:null;
 if(pressure/n>HEAD.stance.pinned&&!(odds===null||odds>=HEAD.stance.press))return{key:'hold',why:'pinned along the wall: down in its lee until the fire eases or the ships get onto it'};
 if(odds!==null&&odds<HEAD.stance.hold)return{key:'hold',why:'more of them than of us ashore: in the lee of the wall until the next wave is in'};
 if(odds===null||odds>=HEAD.stance.press)return{key:'aggressive',why:'their fire has slackened: off the beach while it lasts'};
 return{key:'balanced',why:'off the beach: fire and movement up the draw'};
};

/* ---- the wounded ------------------------------------------------------------------------------------------- */
/* Nobody stops for anybody on the beach (the orders for every assault landing of the last war said so in as many
   words). The man beside you gets a tourniquet; at the wall a man is pulled along its foot into its lee; the rest are
   for the medics and for the beach parties of the next waves, and the dead are left until it is over. */
P.beachCareOk=function(u     ,v     ){
 const d=dist(u,v);
 if(u.weapon==='MEDIC')return d<=HEAD.care.medic&&v.x>=wallAt(this,v.y)-HEAD.care.medicSand;
 if(d<=HEAD.care.buddy)return true;
 /* Pulled along the foot of the wall into its lee — while his section is waiting at the wall. A section that has been
    told to go on, off the wall to what is beyond it, leaves the men along the wall to the medics, as the orders said:
    its men were turning back to a different wounded man every few seconds and never left the wall (Shores 5.9). */
 const sec=this.sectionAI&&this.sectionAI[u.squad],t=sec&&sec.task;
 if(t&&t.at&&(t.type==='MOVE'||t.type==='ATTACK')&&t.at.x>wallAt(this,t.at.y)+8)return false;
 const lee=(p     )=>p.x>=wallAt(this,p.y)-HEAD.care.lee;
 return lee(u)&&lee(v)&&d<=HEAD.care.alongWall;
};
const baseFind=P.findCasualty;
P.findCasualty=function(u     ){
 const v=baseFind.call(this,u);
 if(!v||u.team!==0||!assault(this))return v;
 if(this.beachCareOk(u,v))return v;
 /* The one he would have gone to is not his to go to on this beach. Is there one that is? */
 let best=null,score=-Infinity;
 if(SM.on===true)return beachFindFast(this,u);
 for(const w of this.units){
  if(w===u||w.team!==0||w.dead||w.zombie||!w.vitals||w.editorRemoved||w.draggedBy!=null)continue;
  if(!w.incapacitated&&!(w.vitals.bleed>.0009))continue;
  if(u.careSkip&&u.careSkip[w.id]>this.time)continue;
  if(!this.beachCareOk(u,w))continue;
  let taken=false;
  for(const x of this.units){
   if(x===u||!x.alive)continue;
   if(x.treating===w.id||x.errand&&x.errand.care===w.id&&!(u.weapon==='MEDIC'&&x.weapon!=='MEDIC')){taken=true;break;}
  }
  if(taken)continue;
  const s=w.vitals.bleed*4000+(w.incapacitated?8:0)-dist(u,w)*.35;
  if(s>score){score=s;best=w;}
 }
 return best;
};
/* Speed 7.3 (S.speedMinds): the same search. Down or bleeding is asked first (two readings; most men are neither), and
   whether somebody already has him is read once for the search instead of the whole field once for each man weighed:
   nothing in the search changes who is treating whom, so the answer is the same. A man whose id is not a plain number,
   which no field makes, is asked the old way. */
function beachFindFast(sim     ,u     ){
 let best=null,score=-Infinity,taken=null;
 const medic=u.weapon==='MEDIC';
 for(const w of sim.units){
  const vt=w.vitals;
  if(!vt||!w.incapacitated&&!(vt.bleed>.0009))continue;
  if(w===u||w.team!==0||w.dead||w.zombie||w.editorRemoved||w.draggedBy!=null)continue;
  if(u.careSkip&&u.careSkip[w.id]>sim.time)continue;
  if(!sim.beachCareOk(u,w))continue;
  const id=w.id;let has=false;
  if(typeof id==='number'&&id===id){
   if(!taken){
    taken=new Set();
    for(const x of sim.units){
     if(x===u||!x.alive)continue;
     if(x.treating!=null)taken.add(x.treating);
     if(x.errand&&x.errand.care!=null&&!(medic&&x.weapon!=='MEDIC'))taken.add(x.errand.care);
    }
   }
   has=taken.has(id);
  }else{
   for(const x of sim.units){
    if(x===u||!x.alive)continue;
    if(x.treating===id||x.errand&&x.errand.care===id&&!(medic&&x.weapon!=='MEDIC')){has=true;break;}
   }
  }
  if(has)continue;
  const s=w.vitals.bleed*4000+(w.incapacitated?8:0)-dist(u,w)*.35;
  if(s>score){score=s;best=w;}
 }
 return best;
}
/* No tent in the middle of an assault landing: the casualty point is the foot of the wall (landing.js), and the
   aid post goes up when the beach is ours. */
const basePitch=P.pitchParty;
if(basePitch)P.pitchParty=function(svc     ){
 if(svc&&svc.team===0&&assault(this))return[];
 return basePitch.call(this,svc);
};
/* ...and nobody goes out for the dead, on either side of the wire, while the beach is being fought for. */
const baseBody=P.bodyToFetch;
if(baseBody)P.bodyToFetch=function(u     ,svc     ){
 if(assault(this))return null;
 return baseBody.call(this,u,svc);
};

/* ---- the water --------------------------------------------------------------------------------------------- */
/* Waist-deep, nobody lies down: the drill for the fire was to go flat and wait for it to ease, and in water that is
   a man standing still in front of the guns until it does. He wades on, rifle up out of the water. */
const baseReflex=P.reflex;
P.reflex=function(u     ){
 if(this.landing&&ashore(u)&&u.dragging==null&&u.carryingFor==null&&!u.manual&&u.x<wallAt(this,u.y)-2.2&&
  (this.seaDepth?this.seaDepth(u.x,u.y):0)>HEAD.deep&&!this.forcedMan?.(u)){
  const M=S.soldierModel||{pinned:.7,unpinned:.45};
  const pinned=u.pinned?u.suppression>M.unpinned:u.suppression>M.pinned;
  if(pinned){
   if(!u.path.length||this.time>(u.wadeAt||0)){
    u.wadeAt=this.time+2;
    const wp=this.beachWallPoint?this.beachWallPoint(u.y):{y:u.y};
    const yy=clamp(wp.y,8,H(this)-8),to=this.standable({x:wallAt(this,yy)-1.6,y:yy});
    u.path=this.pathTo(u,to);u.goal=to;
   }
   u.posture='stand';u.pinned=false;u.slotPace='run';u.roe='hold';u.intent='In the water under fire: wading on for the beach';
   return true;
  }
 }
 return baseReflex.call(this,u);
};
/* ...and he holds his fire until he is out of it: a man in the surf to his waist is not going to hit a slit in the
   dunes a hundred metres off, and stopping to try was the commonest way to die at the water's edge. */
const deepWater=(sim     ,u     )=>sim.landing&&ashore(u)&&u.x<wallAt(sim,u.y)-2.2&&(sim.seaDepth?sim.seaDepth(u.x,u.y):0)>HEAD.deep;

/* ---- the wall ---------------------------------------------------------------------------------------------- */
/* Behind it, a man stands to see over it — tried otherwise, and measured. A rhythm of down behind the wall and up to look
   for a few seconds, the way a man under fire peeks (ai-soldier.js), kept him crouched below a wall a metre and a quarter
   high most of the time, and crouched there he sees nothing at all: the dunes went unwatched and unshot-at, their last
   few men lived, and landings that should have been over in two minutes waited for the enemy's reserve. A man stood at
   the foot of that wall shows his head over it, which is what watching over a wall is. With somebody shooting at him he
   already goes down and comes up again somewhere else (peekPosture). What he must not do is stand up in deep water
   with nowhere to go, which is above. */
const baseSlot=P.executeSlot;
P.executeSlot=function(u     ){
 const r=baseSlot.call(this,u);
 if(this.landing&&u&&u.alive&&!u.vehicle&&!u.incapacitated&&deepWater(this,u))u.roe='hold';
 return r;
};

/* ...and along it, spread out. The line a section takes at the wall's foot was a line for a field — three metres a
   man, two and a half at the closest — and the wall is where the defence's mortars are laid: a section in its lee is
   a row of men along one line on their map. A third as much wall again to each man, and never closer than four. */
const baseLine=P.lineSlots;
P.lineSlots=function(sec     ,men     ,at     ,target     ,opts     ){
 if(this.landing&&sec&&sec.team===0&&at&&at.x>=wallAt(this,at.y)-5&&at.x<=wallAt(this,at.y)+1){
  opts={...(opts||{}),spacing:(opts&&opts.spacing||1)*HEAD.spread.wall,minGap:Math.max(opts&&opts.minGap||2.4,HEAD.spread.gap)};
 }
 return baseLine.call(this,sec,men,at,target,opts);
};

/* ---- the mines --------------------------------------------------------------------------------------------- */
/* A mine has gone off and every man near it stands still where he is (mines.js) — the drill, and right. On an open
   beach with the dunes looking down at him he stands still on his knees, not on his feet. */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 const r=baseThink.call(this,u);
 if(this.landing&&u&&u.alive&&this.time<(u.freezeUntil||0)&&(this.postureWant?this.postureWant(u):u.posture)==='stand'&&u.x<wallAt(this,u.y)+40&&(this.seaDepth?this.seaDepth(u.x,u.y):0)<HEAD.deep)u.posture='crouch';
 return r;
};

/* ---- round it, not through it -------------------------------------------------------------------------------- */
/* The breach drill (mines.js): a section whose way to its task crosses a field it knows of, and cannot sensibly go
   round, stops and waits while its engineer — or a rifleman, prodding — makes a lane. Asked of a section with men
   standing in the field (they had walked into it before anybody knew), every way round started inside it, and a
   section of ten lay on the sand for three minutes behind a man prodding a lane to a wall ten metres off. On the
   sand the men caught in it back out on their own footprints (mines.js), and the section goes round: the fields in
   front of the wall are a few metres deep. The wire on top of the wall is another matter, and still a Bangalore's. */
const baseBreach=P.sectionBreach;
if(baseBreach)P.sectionBreach=function(sec     ){
 const t=sec&&sec.task;
 if(this.landing&&sec.team===0&&t&&t.type==='MOVE'&&/^Off the sand/.test(t.reason||'')){
  const b=sec.breach;
  if(b&&(b.kind==='field'||b.kind==='suspect')){sec.breach=null;for(const u of this.sectionMembers(sec.key))u.slotMoved=true;}
  const r=baseBreach.call(this,sec);
  if(r&&(r.kind==='field'||r.kind==='suspect')){sec.breach=null;sec.breachCheckAt=this.time+8;return null;}
  return r;
 }
 return baseBreach.call(this,sec);
};

/* For the interface: what the landing force is doing, in the terms of this file. */
P.beachheadReport=function(){
 const Lg=this.landing;if(!Lg)return null;
 const men=this.units.filter(ashore);
 const w=(u     )=>wallAt(this,u.y);
 const onSand=men.filter((u     )=>u.x<w(u)-2.2).length,atWall=men.filter((u     )=>u.x>=w(u)-2.2&&u.x<=w(u)+3).length,beyond=men.filter((u     )=>u.x>w(u)+3).length;
 const care=men.filter((u     )=>u.treating!=null&&u.treating!==u.id||u.dragging!=null||u.errand&&u.errand.care!=null).length;
 return{onSand,atWall,beyond,care,stance:this.stances&&this.stances[0],plotted:Lg.plotted||0,
  lanes:(this.lanes||[]).filter((l     )=>l.team===0).length,assault:assault(this)};
};
})();
