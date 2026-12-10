/* GENERATED from src/ai-picture.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Command 2.2 — the picture: what a side knows, and nothing else.

   Every decision above the individual soldier reads from here. A contact exists on this side's
   picture because somebody on this side saw it or heard it, and it is where he saw it, when he
   saw it. It gets older; the man it describes keeps moving; the circle he could be in grows at
   walking pace. A report is not the enemy — it is a sentence about the enemy that somebody said
   a few seconds ago, and a commander who plans on it is planning on a sentence.

   What is allowed to be read directly: a side's own men, its own vehicles, its own ground (it
   knows which sectors it holds), and the fixed map. What is never read: where the other side's
   men and vehicles actually are, how many of them are left, and what they are doing. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

const PICTURE={
 moveRate:.9,          // m/s a reported man may have moved since the report: the circle grows
 fresh:45,              // seconds within which a report is counted in a strength estimate
 growFor:15,            // seconds over which a report's circle keeps growing
 unseen:1.15,           // a commander assumes more than he can see...
 unseenFloor:1,         // ...and at least one more than he can see, once he has seen anybody
 soundCluster:14,       // metres within which firing heard is taken to be the same position
 /* (7.310) A man who went by a round's crack (ears.js) put the shooter where the crack seemed to come from, at a range
    he guessed, 40-150 m: a crack points at the round's line beside him, not at the gun. He says how he knows it, and it
    is weighed as that (EST; a heard report .35, a sighting .9), counted as nobody at that place, and never the place an
    attack is aimed at (ai-company.js). On a 1 km skirmish (seed 5, 300-600 s) all 29 such reports on one side's
    picture were more than 150 m from any enemy, each nearer its own men; of 61 placed by the report's loudness 23
    were, and of 25 sightings none. */
 crack:.15
};
S.pictureModel=PICTURE;

/* What an observer can tell about the man he is looking at: a vehicle is a vehicle, a gunner on
   a belt-fed weapon is a gun team, a man with a tube on his shoulder is anti-armour. */
P.contactKind=function(v     ){
 if(!v)return'infantry';
 if(v.vehicle)return'vehicle';
 const w=v.weapon;
 if(w==='MG')return'MG';
 if(w==='AT')return'AT';
 if(w==='MARKSMAN'||w==='SNIPER'||w==='ANTIMAT')return'marksman';
 return'infantry';
};

/* Everything one man can report right now: each hostile he can currently see, where he is at
   this instant, plus what he last heard. Capped, because a man does not dictate a list. */
P.observationsOf=function(u     ){
 const out=[];
 /* Stage 2 (z-percept.js): a crowd is said first, and as one thing: "a crowd of about two hundred, there", with his count
    of it (n) and how far it spreads; the figures he made out of it follow, as before. */
 if(this.crowdsOf)for(const p of this.crowdsOf(u)){
  out.push({id:'crowd:'+p.id,crowd:p.id,n:p.n,x:p.x,y:p.y,spread:p.ext,time:this.time,source:'sight',confidence:.9,kind:'crowd',vehicle:false,
   by:u.id,team:u.team,carrying:false});
  if(out.length>=3)break;
 }
 for(const id of u.seen||[]){
  const v=this.entity(id);if(!v)continue;
  out.push({id:v.id,x:v.x,y:v.y,time:this.time,source:'sight',confidence:.9,
   kind:this.contactKind(v),vehicle:!!v.vehicle,by:u.id,team:u.team,
   /* A man with another man on his back is a thing an observer sees and says. */
   carrying:!v.vehicle&&(v.dragging!=null||v.carryingFor!=null)});
  if(out.length>=6)break;
 }
 const m=u.memory;
 if(m&&this.time-m.time<12&&(m.source!=='sight'||!out.some(r=>r.id===m.id))&&m.source!=='report'){
  out.push({id:m.id??null,x:m.x,y:m.y,time:m.time,source:m.source,confidence:m.source==='sound'?(m.how==='crack'?PICTURE.crack:.35):.8,how:m.how||null,
   kind:m.id!=null?this.contactKind(this.entity(m.id)):'unknown',vehicle:!!m.vehicle,by:u.id,team:u.team,beyond:m.beyond||0});
 }
 return out;
};
/* One report, for callers that want the old single-contact shape. */
P.reportFrom=function(u     ){
 const all=this.observationsOf(u);
 if(!all.length){const m=u.memory;return m?{...m,source:m.source,confidence:.5,by:u.id,team:u.team,kind:'unknown'}:null;}
 const first={...all[0]};if(all.length>1)first.more=all.slice(1);
 return first;
};
/* A report as it is merged: the extras it carries are contacts in their own right. */
const merge=P.mergeCommandReport;
P.mergeCommandReport=function(list     ,report     ){
 if(!report)return;
 const more=report.more;
 if(more){const head={...report};delete head.more;merge.call(this,list,head);for(const r of more)merge.call(this,list,r);}
 else merge.call(this,list,report);
};

/* ---- hearing ------------------------------------------------------------------------------------

   A rifle report is heard a long way off, and a man who hears one knows roughly where it came
   from — roughly. How roughly is the whole point: the error grows with distance, echoes off walls
   make it worse, and a suppressed weapon is heard only close. What he gets is a SOUND contact,
   which is a place to look and to point his section at, not a man to shoot. It used to be heard
   only inside twenty-four metres, so a section being shot at from a hundred and fifty metres had
   no idea where from and went on standing in the open. */
const HEARING={rifle:320,mg:420,cannon:1400,rocket:600,chance:.85,error:[4,.13],indoors:1.6};
S.hearingModel=HEARING;
P.hearShot=function(u     ,spec     ){
 const loud=spec&&spec.quiet?spec.quiet:1;
 /* Rain and wind mask a report; still air at night carries it (senses.js). */
 const R=(spec&&spec.cannon?HEARING.cannon:u.weapon==='AT'?HEARING.rocket:u.weapon==='MG'?HEARING.mg:HEARING.rifle)*loud*(this.soundCarry?this.soundCarry():1);
 const echo=this.indoors&&this.indoors(u)?HEARING.indoors:1;
 for(const v of this.units){
  if(!v.alive||v.team===u.team||v.zombie||v.pw)continue;
  const d=dist(v,u);if(d>R)continue;
  if(v.seen&&v.seen.includes(u.id))continue;
  if(v.memory&&v.memory.source==='sight'&&this.time-v.memory.time<3)continue;
  /* (Muffs 7.267) and what is in or over his ears, or the shift his fire has left him, on a report heard far off (ear-defence.ts) */
  const deaf=(v.deafUntil&&this.time<v.deafUntil?.15:1)*(this.hearQuiet?this.hearQuiet(v,1000):1);
  if(this.random()>=HEARING.chance*(1-d/R)*deaf+.1)continue;
  /* (Crack and thump 7.134) placed by his ears: the report's direction, its range by loudness (ears.ts) */
  if(this.earReport&&S.earModel&&S.earModel.on===true){this.earReport(v,u,d,echo);continue;}
  const err=(HEARING.error[0]+d*HEARING.error[1])*echo;
  v.memory={x:clamp(u.x+(this.random()-.5)*2*err,1,this.map.w-1),y:clamp(u.y+(this.random()-.5)*2*err,1,this.map.h-1),
   time:this.time,id:null,source:'sound'};
 }
};
/* The crack of a round going past tells a man two things: that he is being shot at, and — with
   the thump of the report arriving after it — roughly which way from. Rate-limited per man. */
P.crackHeard=function(v     ,shooter     ,p     ){
 if(!v||!shooter||v.zombie||this.time<(v.crackAt||0))return;
 v.crackAt=this.time+1.5;
 v.shotAtAt=this.time;
 if(v.seen&&v.seen.includes(shooter.id))return;
 if(v.memory&&this.time-v.memory.time<2&&v.memory.source==='sight')return;
 /* (Crack and thump 7.134) by his ears when the round is known: the crack's own direction, or the report's (ears.ts) */
 if(p&&this.earCrack&&S.earModel&&S.earModel.on===true&&this.earCrack(v,shooter,p))return;
 const d=dist(v,shooter),err=6+d*.18;
 v.memory={x:clamp(shooter.x+(this.random()-.5)*2*err,1,this.map.w-1),y:clamp(shooter.y+(this.random()-.5)*2*err,1,this.map.h-1),
  time:this.time,id:null,source:'sound'};
};

/* ---- whose picture ---------------------------------------------------------------------------- */

/* The company commander's picture: what has reached him, plus his own eyes. */
P.picture=function(team     ){
 const co=this.companyNode?.(team);
 const out=co?co.reports.slice():[];
 const cdr=this.companyCommander?.(team);
 if(cdr)for(const r of this.observationsOf(cdr))this.mergeCommandReport(out,r);
 return out.filter((r     )=>this.time-r.time<PICTURE.fresh*1.6);
};
/* A section leader's picture: his section's reports, and what he and the men within voice
   range of him can see right now — which is shouted, not transmitted. */
P.sectionPicture=function(key     ){
 const node=this.commandNet?.squads?.[key];
 const out=node?node.reports.slice():[];
 const leader=node&&this.unitById(node.leader);
 for(const u of this.units){
  if(!u.alive||u.squad!==key||u.zombie)continue;
  if(leader&&u!==leader&&dist(u,leader)>(S.netModel?.voice||18))continue;
  for(const r of this.observationsOf(u))this.mergeCommandReport(out,r);
 }
 return out.filter((r     )=>this.time-r.time<PICTURE.fresh);
};
/* A contact he can see is down — killed, hit and lying there, a prisoner, put out of an exercise — is not
   the threat to watch any more: he looks for the next one. Until this a man kept his head on the spot
   where the man he had just shot fell for as long as the memory lasted, fourteen seconds, while
   whoever was next to that man went unlooked-for (Boarding 2.9: found on the depot's range, where a
   man stared at a board that had gone down). Only what he can see: a man killed out of his sight is
   still, to him, a man over there. */
const basePerceive=P.perceive;
P.perceive=function(u     ){
 basePerceive.call(this,u);
 const m=u&&u.memory;
 if(!m||m.id==null||m.vehicle||m.source!=='sight')return;
 const e=this.entity(m.id);
 if(!e||e.vehicle)return;
 const down=e.dead||e.incapacitated||e.pw||e.surrendered||e.exOut||(e.editorRemoved&&!e.mounted&&!e.embarkedUnit);
 if(!down)return;
 const g=this.heightAt?.(u.x,u.y)||0,ge=this.heightAt?.(e.x,e.y)||0;
 if(!this.ray({x:u.x,y:u.y,z:g+1.4},{x:e.x,y:e.y,z:ge+.35}))u.memory=null;
};

/* What one man knows: his own memory, and the section's picture when it has reached him. */
P.soldierThreat=function(u     ){
 if(u.memory&&this.time-u.memory.time<14)return u.memory;
 const p=this.plans?.[u.squad];
 if(p&&p.contact&&this.time-p.contact.time<20)return p.contact;
 return null;
};

/* ---- estimating --------------------------------------------------------------------------------

   How many are there, near here? Distinct men seen, plus sound reports grouped into men, from
   reports young enough to still mean something. The circle each report could be in grows with
   its age, so an old report counts over a wider area and a commander does not "lose" a machine
   gun just because nobody has looked at it for twenty seconds. */
P.estimateNear=function(reports     ,at     ,radius     ){
 const ids=new Set(),vehicles=new Set(),sighted=[],sounds=[],crowds=new Map();let newest=-Infinity,mg=0,at_=0;
 for(const r of reports){
  const age=this.time-r.time;
  if(age>PICTURE.fresh)continue;
  /* The circle a man could be in grows as the report ages — but only for the first quarter-minute:
    a man reported half a minute ago is not counted as being anywhere within forty metres. */
  if(dist(r,at)>radius+Math.min(age,PICTURE.growFor)*PICTURE.moveRate+(r.spread||0))continue;
  newest=Math.max(newest,r.time);
  /* a crowd reported (z-percept.js) counts as many as its teller counted, once a crowd: the largest count of it */
  if(r.crowd!=null){crowds.set(r.crowd,Math.max(crowds.get(r.crowd)||0,r.n||1));continue;}
  if(r.id==null){if(r.how!=='crack')sounds.push(r);continue;}   // (7.310) a crack's guess is no place where anyone was heard
  if(r.vehicle){vehicles.add(r.id);continue;}
  if(!ids.has(r.id)){ids.add(r.id);sighted.push(r);if(r.kind==='MG')mg++;if(r.kind==='AT')at_++;}
 }
 /* Firing heard is a place, not a man. Forty reports of rifle fire from one hedge are one position,
    probably the men already seen there; firing heard from somewhere nobody has seen anyone is at
    least one more man. */
 const places       =[];
 for(const r of sounds){
  if(sighted.some(v=>dist(v,r)<PICTURE.soundCluster))continue;
  if(places.some(p=>dist(p,r)<PICTURE.soundCluster))continue;
  places.push(r);
 }
 let inCrowds=0;for(const n of crowds.values())inCrowds+=n;
 const seen=ids.size+places.length+inCrowds;
 return{seen,men:seen?Math.max(seen*PICTURE.unseen,seen+PICTURE.unseenFloor):0,
  vehicles:vehicles.size,mg,at:at_,newest:newest===-Infinity?null:newest};
};
/* Where the reported enemy is, taken together: a centre of mass and a spread, from the reports
   a picture holds. Null if there is nothing. */
P.contactMass=function(reports     ,near     ,radius     ){
 let n=0,x=0,y=0;
 for(const r of reports){
  if(this.time-r.time>PICTURE.fresh)continue;
  if(near&&dist(r,near)>radius)continue;
  const w=(r.confidence||.5)*(1-(this.time-r.time)/PICTURE.fresh*.7);
  x+=r.x*w;y+=r.y*w;n+=w;
 }
 return n?{x:x/n,y:y/n,weight:n}:null;
};
/* ---- heard twice (7.325) -------------------------------------------------------------------------

   A man's ears are often wrong about a shot he cannot see (ears.js): now and then front for back, a crack's direction for
   the gun's, a range by loudness out by half. That is how ears are. What was not right was what his section did with it.
   "The enemy" was the nearest report it held, a sighting worth ten metres more than a sound, so one man's reversed
   hearing, put near him at the edge of the ground, beat every report of the real fire from 150 m off for as long as a
   report lives, and the section laid its fire on its own back edge for most of a minute, over its own men (a 180 m
   skirmish, seed 3: 510 of its first 580 rounds laid on the edge of the ground, 309 of them behind every enemy).

   A section takes the enemy to be where it has reason to: a man seen, or a place two of its men heard (each heard
   place within the other's gate, K1's rule: the larger of 8 m and three times the larger spread, a heard place's spread
   the Ears' 4 m + 13 % of its range). One man's hearing is a place to watch; a crack's guess is never the gun's place
   (7.310), however many men guessed alike, since each crack is the round's line beside the man who heard it. With
   nothing firmer the section turns to the nearest such place, goes to ground facing it if it is being shot at, and holds
   its fire on it: a man laying area fire lays it only where his section's enemy was seen or heard twice (firmFire).
   Off (S.heardTwiceModel.on false): the nearest report, as before, and ears.js clamps as before. */
const TWICE=S.heardTwiceModel=S.heardTwiceModel||{on:true};
TWICE.stats={firm:0,once:0,none:0,held:0};
/* The spread a report's place has, from the man who made it: a heard place the Ears', a sighting his eye's (pictureView). */
function spreadOf(sim     ,r     ){
 if(r.spread)return r.spread;
 const by=r.by!=null&&sim.unitById?sim.unitById(r.by):null,range=by?Math.hypot(by.x-r.x,by.y-r.y):30;
 return r.source==='sight'?Math.max(.5,range*.06):S.knowEarSpread?S.knowEarSpread(range):4+.13*range;
}
/* A heard place another of the section's men also put there: by his own report inside the gate, or merged into it when
   the picture was taken in (pictureView counts each report it joins to another man's). One man's ears twice are one man. */
function heardTwice(sim     ,reports     ,r     ){
 if((r.merged|0)>0)return true;
 const sr=spreadOf(sim,r);
 for(const q of reports){
  if(q===r||q.how==='crack'||sim.time-q.time>PICTURE.fresh)continue;
  if(q.by!=null&&q.by===r.by)continue;
  if(Math.hypot(q.x-r.x,q.y-r.y)<=Math.max(8,3*Math.max(sr,spreadOf(sim,q))))return true;
 }
 return false;
}
/* The freshest, nearest contact in a picture — what a section leader means by "the enemy". (7.325) Among what was seen
   or heard twice; failing that, the nearest place one man heard, then the nearest crack's guess, marked `once`. */
P.primaryContact=function(reports     ,from     ){
 const twice=TWICE.on===true;
 let best=null,score=Infinity,lone=null,ls=Infinity,crack=null,cs=Infinity;
 for(const r of reports){
  const age=this.time-r.time;if(age>PICTURE.fresh)continue;
  /* (7.325) a place he heard past the edge of the ground is as far off as he judged it, not where the edge put it */
  const s=dist(r,from)+(twice?r.beyond||0:0)+age*3-(r.kind==='MG'?15:0)-(r.source==='sight'?10:0);
  if(twice&&r.source==='sound'){
   if(r.how==='crack'){if(s<cs){cs=s;crack=r;}continue;}
   if(!heardTwice(this,reports,r)){if(s<ls){ls=s;lone=r;}continue;}
  }
  if(s<score){score=s;best=r;}
 }
 if(!twice)return best;
 if(best){TWICE.stats.firm++;return best;}
 const guess=lone||crack;
 if(!guess){TWICE.stats.none++;return null;}
 TWICE.stats.once++;
 return{...guess,once:true};
};
/* Is a report one to put fire or an attack on: anything seen or said, or a place heard twice and not a crack's guess
   (a base of fire's marks, an intermediate objective, the gun a pinned man's section fires on). Give `by`, the man it
   came from, or his own report in the picture would be taken for a second man's. */
P.firmReport=function(reports     ,r     ){
 if(TWICE.on!==true||!r||r.source!=='sound')return true;
 return!r.once&&r.how!=='crack'&&heardTwice(this,reports,r);
};
/* May a man lay area fire on `at`? Not where it is his section's enemy only one man heard (or a crack's guess): there he
   watches, and fires on what he sees. Any other point is the drill's own affair, as before. */
P.firmFire=function(u     ,at     ){
 if(TWICE.on!==true||!u||!at)return true;
 const c=this.plans?.[u.squad]?.contact;
 if(!c||!c.once||Math.hypot(c.x-at.x,c.y-at.y)>3)return true;
 TWICE.stats.held++;
 return false;
};
/* Our own side, which a commander does know: where his men are and how many are standing. */
P.ownStrength=function(team     ){
 let n=0;
 for(const u of this.units){
  /* ...not the drone crews attached from the battalion (Drone Crews 4.7): they are not his rifles. */
  if(u.team!==team||u.zombie||u.editorRemoved||u.pw||u.droneCrew)continue;
  if(!(u.alive||this.embarked?.(u)))continue;
  if(u.incapacitated)continue;
  n+=u.suppression>.7?.4:1;
 }
 for(const v of this.vehicles||[])if(v.team===team&&v.alive&&!v.knockedOut&&!v.destroyed)n+=v.vehicleClass==='tank'?6:v.vehicleClass==='carrier'?4:1.5;
 return n;
};
/* The other side as this side's commander believes it to be. */
P.believedStrength=function(team     ){
 const e=this.estimateNear(this.picture(team),{x:this.map.w/2,y:this.map.h/2},Math.hypot(this.map.w,this.map.h));
 return e.men+e.vehicles*5;
};

/* ---- Stage 2, K4: PICTURES AS VIEWS (S.pictureViewModel, S.living2Switches; STAGE2-PLAN §5.5, agents M11) ----------

   picture(team) and sectionPicture(key) keep their signatures; with the model on they are what the commander, and the
   section leader, hold: his own eyes as they were, and every other man's report as that man made it and as the one
   who heard it could take it in.
   - A man puts what he saw where he judged it: his range by eye is off by a share of the range (EST 6 % by day, half as
     much again in the dark; the error of an unaided estimate), on his own dice for that man at that second, so two men
     who saw one enemy put him in two places, the further off the further apart.
   - The holder joins a report to a thing he already holds by K1's gate (know.js S.knowMergeThing's rule: within the
     larger of 8 m and three times the larger spread, a heard place's spread being the Ears' 4 m + 13 % of the range):
     the same group reported by two men is one group to him, and two men a few metres apart reported by two of his men
     are one man to him. He cannot know that two placements far apart are of one man: those he holds as two (a contact
     of his own, with no name: a negative id that no entity has).
   - What reached him from his own men's mouths names no man of theirs it did not see; nothing else changes: the times,
     the kinds, what he does not hold.
   So the sergeant's picture is wrong in the ways his men's reports were wrong: too few where they bunch, too many where
   two men saw one from far apart, and each a little off where it was. Read through a cache per holder and second. */
const VIEW={day:.06,dark:.5,floor:.5};
S.pictureViewModel=Object.assign(S.pictureViewModel||(S.pictureViewModel={on:true}),{view:VIEW,stats:{views:0,merged:0,split:0}});
const viewOn=()=>!!S.pictureViewModel.on;
/* His own dice for that report: an integer mix of the battle's seed, the report and a counter (no draw of the battle's). */
const dice=(seed     ,k     ,n     )=>{let h=Math.imul(seed^0x5bd1e995,0x01000193)^Math.imul(k,0x27d4eb2d)^Math.imul(n,0x165667b1);h^=h>>>15;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return(h>>>0)/4294967296;};
function viewOf(sim     ,holder     ,base     ,key     ){
 const C=sim._picView||(sim._picView={});
 const memo=C[key];let sig=base.length;for(const r of base)sig=(sig*31+Math.floor(r.time*16)+(r.id|0)*7)%2147483647;
 if(memo&&memo.t===sim.time&&memo.sig===sig&&memo.h===(holder?holder.id:-1))return memo.out.slice();
 S.pictureViewModel.stats.views++;
 const seed=(sim.operationSeed||sim.seed||1)|0,out=[],hid=holder?holder.id:null;
 const sorted=base.slice().sort((a     ,b     )=>a.time-b.time);
 for(const r0 of sorted){
  const own=r0.by==null||r0.by===hid;
  if(own){out.push({...r0});continue;}
  const r={...r0},by=sim.unitById?sim.unitById(r0.by):null,range=by?Math.hypot(by.x-r0.x,by.y-r0.y):30;
  let spread;
  if(r0.source==='sight'){
   const light=sim.knowLight?sim.knowLight(by||r0):1;
   const sd=Math.max(VIEW.floor,range*VIEW.day*(1+VIEW.dark*(1-light)));
   const k=((r0.by|0)*65599+(r0.id|0)*31+Math.floor(r0.time))|0;
   const a=Math.max(1e-9,dice(seed,k,1)),b=dice(seed,k,2),g=Math.sqrt(-2*CinderDMath.ln(a));
   r.x=clamp(r0.x+g*CinderDMath.cos(2*Math.PI*b)*sd,1,sim.map.w-1);r.y=clamp(r0.y+g*CinderDMath.sin(2*Math.PI*b)*sd,1,sim.map.h-1);
   spread=sd;
  }else spread=S.knowEarSpread?S.knowEarSpread(range):4+.13*range;
  r.spread=spread;
  let best=null,bd=Infinity;
  for(const e of out){
   if(e.by===r.by||(e.source==='sight')!==(r.source==='sight')||!!e.vehicle!==!!r.vehicle||(e.how==='crack')!==(r.how==='crack'))continue;
   const gate=Math.max(8,3*Math.max(e.spread||2,spread)),d=Math.hypot(e.x-r.x,e.y-r.y);
   if(d<=gate&&d<bd){bd=d;best=e;}
  }
  if(best){
   const wa=Math.max(.01,best.confidence||.5),wb=Math.max(.01,r.confidence||.5);
   best.x=(best.x*wa+r.x*wb)/(wa+wb);best.y=(best.y*wa+r.y*wb)/(wa+wb);
   best.time=Math.max(best.time,r.time);best.confidence=Math.max(wa,wb);best.spread=Math.min(best.spread||spread,spread);
   best.merged=(best.merged|0)+1;   // (7.325) another man's report joined to it: heard twice (heardTwice)
   S.pictureViewModel.stats.merged++;continue;
  }
  if(r.id!=null&&out.some(e=>e.id===r.id)){r.id=-(1+((Math.imul(r0.by|0,40503)^Math.floor(r0.time*10))>>>1)%1e9);S.pictureViewModel.stats.split++;}
  out.push(r);
 }
 C[key]={t:sim.time,sig,h:holder?holder.id:-1,out};
 return out.slice();
}
S.pictureView=viewOf;
const basePicture=P.picture,baseSectionPicture=P.sectionPicture;
P.picture=function(team     ){
 const base=basePicture.call(this,team);
 if(!viewOn())return base;
 return viewOf(this,this.companyCommander?.(team)||null,base,'co'+team);
};
P.sectionPicture=function(key     ){
 const base=baseSectionPicture.call(this,key);
 if(!viewOn())return base;
 const node=this.commandNet?.squads?.[key];
 return viewOf(this,node?this.unitById(node.leader):null,base,'s'+key);
};
})();
