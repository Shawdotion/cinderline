/* GENERATED from src/air-guard.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Air Guard 4.5 — the drill for drones.

   Factions 4.3 put drones over the fight, and the men under them reacted to every one the same way: hearing one put
   a man under fire (suppression, as if rounds were cracking past him), a reconnaissance quad a hundred metres up
   sent him to ground for ten or twenty seconds whenever he did not happen to have an enemy in his sights that
   instant, and anybody not busy shot at whatever he could hear. Measured in a close fight with the sky full of
   them, the men fired more rounds at drones than at the enemy — six to nine hundred a battle into the sky against
   two to seven hundred at the other side — and the drones killed nobody. It was not drones changing the fight. It
   was a wrong drill changing it.

   This is the drill units fighting under drones actually use: the react-to-UAS steps of the manuals, and what the
   last few years' wars taught the men who survived them.

     GROUND CONTACT FIRST    A man fighting infantry does not stop for a drone. Only a drone attacking him — an FPV
                             coming at him, a bomber over his head — changes what he does; and then only for as long
                             as it takes.
     AIR GUARD               One man in each section watches and listens to the sky, hears further than the rest,
                             and calls what he finds: "DRONE, NORTH-EAST, HIGH", "FPV!", "BOMBER OVERHEAD". The call
                             carries to the men round him, so they know without looking up.
     UNSEEN: FREEZE          A reconnaissance drone that has not found you is looking for movement. Out of a fight, a
                             man under concealment holds still in it until it passes; a man in the open gets to the
                             concealment he can reach, and keeps moving rather than lie down in the open if he cannot.
     SEEN: MOVE              A drone holding over a section that it has found is a fire mission or an FPV in a few
                             minutes. Watched long enough, the section leader moves the section to concealment forty
                             to seventy metres away, holds there, and goes back to the task afterwards.
     FPV                     The man it is going for gets into a building or under a tree if one is a few steps off,
                             and otherwise throws himself aside as it comes in. The men round him scatter away from
                             him — not flat beside him, inside the warhead's reach. Whoever has a shotgun, or a clear
                             shot at it close, fires.
     BOMBER                  Under a roof, it cannot touch him. Otherwise out from under it; and when it lets go, a
                             man who sees the grenade go has four seconds to step out of its way.
     WHO SHOOTS              Never a rifle at a reconnaissance drone a hundred metres up: it wastes rounds and shows
                             the drone where you are. The air guard may take a low one. A bomber hovering over the
                             section: the air guard and the machine gunner. An FPV coming in: anybody close.
     DISPERSAL               Under a sky with enemy drones in it, sections open their spacing, and a casualty gets
                             one man at a time, not a crowd round him for a drone to find.

   THE KIT, as each army issues it (its `drones.cd` habits in factions.js):

     A SHOTGUN               carried by the air guard as well as his rifle, with heavy shot for drones: inside
                             twenty-five metres it is the best thing there is against an FPV.
     A DETECTOR              a passive receiver on the section commander's vest that picks up a drone's control link
                             out to three hundred metres — before it can be heard, and before an FPV is on its last
                             run. A fibre-optic FPV has no link, and the detector does not know it is there.
     A DRONE GUN             a directional jammer the air guard points at a drone: a reconnaissance quad or a bomber
                             loses its link and goes home, an FPV loses its picture. Out to a few hundred metres, and
                             no rounds fired, so nothing shows where he is.
     A THERMAL PONCHO        that holds his heat in: still, at night, a thermal camera has to be nearly on top of him.
     CAGES AND JAMMERS       on the vehicles: a cage that sets an FPV's charge off a foot from the armour, and a
                             jammer on the roof that takes FPVs and bombers out of the air near it.

   Hearing a drone is fear, not fire: it sets a man's attention, not his suppression. An FPV coming in on the men
   round him is another matter. Figures — the distances, the times, the shares — are plausible values from what is
   described of these drills, not measurements. */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S,dist,clamp}=Sim,P=S.prototype;
const DR=S.droneModel;if(!DR)return;

const AIR     ={
 voice:40,                  // metres a shouted call carries to the men of his section
 guardHear:1.35,            // the air guard's ears, against everybody else's
 contactFresh:6,            // seconds since he saw, fired at or was fired on by the enemy: in a ground fight
 contactRange:220,          // metres within which an enemy he can see makes it a ground fight
 freeze:[8,16],             // seconds a man out of a fight holds still in concealment under a searching drone
 freezeNear:110,            // metres: a searching drone further off than this is not over him
 concealReach:20,           // metres a man in the open will go to get under concealment
 watchRadius:45,            // metres: a drone holding this close over a section that it has found is watching it
 watchFor:25,               // seconds of being watched before the section moves
 displace:[35,70],          // metres it moves
 hold:[25,40],              // seconds it holds the new place
 displaceAgain:120,         // seconds before it moves again for the same reason
 fpvNear:12,                // metres round an FPV's target inside which men react to it
 scatter:[6,10],            // metres they put between themselves and him
 dodgeAt:24,                // metres out the FPV is when the man it is going for throws himself aside
 dodge:[3,5],               // metres he throws himself
 dropWatch:8,               // metres round a dropped grenade's point from which a man can step away
 dropStep:[4,6],
 dispersal:1.35,            // section spacing under a sky with enemy drones in it
 skyFresh:90,               // seconds since a side last heard an enemy drone
 fear:{fpv:.32,drop:.12},   // suppression on the men a drone is attacking, and on those round them
 shoot:{isr:{alt:55,range:70},drop:{range:85,over:16},fpv:{range:40,self:15}},
 call:12,                   // seconds between a side's calls of the same kind of drone
 /* How many times a man fires at one drone before he gives it up: a burst that has not brought it down is not
    going to, and the rounds are needed on the ground. */
 burst:{mg:3,rifle:5,marksman:4,shotgun:4},
 /* The kit. */
 detector:300,              // metres a detector picks up a drone's control link
 preWarn:160,               // metres out an FPV going for the section is when the detector has it on its run
 gun:{isr:350,drop:260,fpv:160,link:{isr:.12,drop:.18,fpv:.3}},   // drone gun reach (m), and its chance a look of breaking the link
 poncho:.3,                 // what is left of a still man's heat to a thermal camera under a poncho
 cage:.5,                   // share of FPVs into a caged vehicle that go off on the cage
 vehicleEW:100              // metres round a vehicle's jammer
};
S.airGuardModel=AIR;

/* ---- who is fighting what -------------------------------------------------------------------------------- */
/* In a ground fight: he can see the enemy, or has fired at them or been fired on, a moment ago. */
P.inGroundFight=function(u     ){
 if(!u)return false;
 if(this.time-(u.shotAt??-99)<AIR.contactFresh||this.time-(u.shotAtAt??-99)<AIR.contactFresh)return true;
 if((u.suppression||0)>.3)return true;
 for(const id of u.seen||[]){
  const e=this.entity?this.entity(id):this.units[id];
  if(e&&e.alive&&!e.zombie&&Math.hypot(e.x-u.x,e.y-u.y)<AIR.contactRange)return true;
 }
 const sec=this.sectionAI&&this.sectionAI[u.squad];
 return !!(sec&&sec.phase==='assault'&&sec.assault);
};
/* The air guard: one man to a section, chosen once and replaced if he goes down — a man with a shotgun if the
   section has one, and otherwise a rifleman who is not the section commander. */
P.airGuardOf=function(key     ){
 const G=this.airGuards??(this.airGuards={});
 const cur=G[key]!=null?this.unitById(G[key]):null;
 if(cur&&cur.alive&&!cur.incapacitated&&!cur.pw&&cur.squad===key)return cur;
 const men=this.units.filter((u     )=>u.squad===key&&u.alive&&!u.incapacitated&&!u.pw&&!u.vehicle&&!u.zombie&&!u.mounted);
 if(!men.length){delete G[key];return null;}
 const lead=this.commandNet&&this.commandNet.squads&&this.commandNet.squads[key]&&this.commandNet.squads[key].leader;
 const pick=men.find((u     )=>u.weaponId==='shotgun')||men.find((u     )=>u.weapon==='RIFLE'&&u.id!==lead)||men.find((u     )=>u.id!==lead&&u.weapon!=='MG'&&u.weapon!=='MEDIC')||men[0];
 if(cur&&cur!==pick)cur.airGuard=false;
 pick.airGuard=true;G[key]=pick.id;
 return pick;
};
/* Has this side heard an enemy drone lately: is the sky one to open out under. */
P.airThreat=function(team     ){
 const D=this.drones;if(!D||!D.level)return false;
 const t=(D.heardAt||[])[team];
 return t!=null&&this.time-t<AIR.skyFresh;
};

/* ---- hearing, and calling it ------------------------------------------------------------------------------ */
P.droneHeard=function(u     ,d     ){
 const K=DR.kinds[d.kind];if(!K.hear||d.quiet)return false;   // (The halter 7.330) d.quiet: its rotors stopped
 const h=Math.hypot(u.x-d.x,u.y-d.y,(d.z-(this.heightAt?this.heightAt(u.x,u.y):0))*.6);
 /* (Muffs 7.267) a drone's buzz is a low hum: what is in or over his ears takes it (ear-defence.ts) */
 const deaf=(this.time<(u.deafUntil||0)?.35:1)*(this.hearQuiet?this.hearQuiet(u,250):1);
 const din=this.battleNoise?Math.max(.35,1-this.battleNoise()*.12):1;
 /* The air guard is listening for it, and knows what he is listening for. */
 const ear=u.airGuard?AIR.guardHear:1;
 /* (The halter 7.330) d.loud: how hard its rotors are working against the hover the kind's range is for */
 /* (Its voice 7.333) a kind whose level does not go simply as its thrust gives its own range (halter-sound.ts) */
 return h<(K.range?K.range(d):K.hear*(d.loud!=null?d.loud:1))*deaf*din*ear;
};
const COMPASS=['EAST','SOUTH-EAST','SOUTH','SOUTH-WEST','WEST','NORTH-WEST','NORTH','NORTH-EAST'];
function bearingWord(from     ,to     ){
 const a=CinderDMath.atan2(to.y-from.y,to.x-from.x);
 return COMPASS[((Math.round(a/(Math.PI/4))%8)+8)%8];
}
/* The call: the man who hears it first says what and where, and the men of his section near him know. */
P.droneCall=function(u     ,d     ){
 const D=this.drones,know=u.droneKnown??(u.droneKnown={});
 (D.heardAt??=[null,null])[u.team]=this.time;
 if(know[d.id]!=null)return false;
 know[d.id]=this.time;
 this.startle?.(u,{x:d.x,y:d.y},'drone');
 for(const v of this.units){
  if(v===u||v.team!==u.team||v.squad!==u.squad||!v.alive||v.incapacitated)continue;
  if(Math.hypot(v.x-u.x,v.y-u.y)>AIR.voice)continue;
  const k=v.droneKnown??(v.droneKnown={});
  if(k[d.id]==null){k[d.id]=this.time;this.startle?.(v,{x:d.x,y:d.y},'drone');}
 }
 const said=D.calledAt??(D.calledAt=[{},{}]);
 if(this.time-(said[u.team][d.kind]??-1e9)>AIR.call){
  said[u.team][d.kind]=this.time;
  const where=bearingWord(u,d),high=d.z-(this.heightAt?this.heightAt(u.x,u.y):0)>60?', HIGH':'';
  const text=d.kind==='fpv'?'FPV! FPV, '+where+'!':d.kind==='drop'?'BOMBER, '+where+', OVERHEAD.':d.kind==='wing'?'FIXED-WING DRONE, '+where+', HIGH.':'DRONE, '+where+high+'.';
  this.commandEvent?.(u.team,'AIR',text);
 }
 return true;
};

/* ---- the reaction ------------------------------------------------------------------------------------------- */
/* A point `go` metres from him, away from `from` — straight away if there is room, and angled off if the edge of
   the ground or a wall is in the way. */
function awayFrom(sim     ,u     ,from     ,go     ){
 const ax=u.x-from.x,ay=u.y-from.y,al=Math.hypot(ax,ay)||1,a0=CinderDMath.atan2(ay/al,ax/al);
 for(const off of [0,.6,-.6,1.2,-1.2,1.8,-1.8]){
  const a=a0+off,p={x:u.x+CinderDMath.cos(a)*go,y:u.y+CinderDMath.sin(a)*go};
  if(p.x<2||p.y<2||p.x>sim.map.w-2||p.y>sim.map.h-2)continue;
  if(sim.blocked&&sim.blocked(p.x,p.y,.35))continue;
  return p;
 }
 return{x:clamp(u.x+ax/al*go,2,sim.map.w-2),y:clamp(u.y+ay/al*go,2,sim.map.h-2)};
}
/* An errand to a spot: what the man does next, until it is done, instead of his slot. */
function sendTo(sim     ,u     ,at     ,secs     ,why     ,opts     ){
 const p=sim.standable?sim.standable(at):at;
 u.path=sim.pathTo?sim.pathTo(u,p):[];
 if(!u.path.length&&Math.hypot(p.x-u.x,p.y-u.y)>1.2)return false;
 u.goal={x:p.x,y:p.y};
 u.errand={until:sim.time+secs,at:p,why,stay:!!(opts&&opts.stay),posture:opts&&opts.posture||null,air:true};
 u.intent=why;
 if(opts&&opts.sprint){u.slotPace='sprint';u.posture='stand';}
 return true;
}
P.droneReact=function(u     ,d     ){
 (d.heardBy??={})[u.team]=this.time;
 this.droneCall(u,d);
 if(u.manual||u.isOperator||u.vehicle||this.forcedMan?.(u))return;
 if(d.kind==='fpv'||d.kind==='wing')return;            // an FPV is answered when it comes in (droneWarn); a fixed-wing a kilometre up, not at all
 const h=Math.hypot(u.x-d.x,u.y-d.y);
 if(d.kind==='drop'&&(d.state==='HOVER'||d.state==='APPROACH')&&h<AIR.shoot.drop.over){this.bomberOverhead(u,d,h);return;}
 this.searchedFor(u,d,h);
};
/* A drone looking: unseen, freeze in concealment; in the open, get to concealment, and do not lie down in the open
   to do it. In a fight, none of this. */
P.searchedFor=function(u     ,d     ,h     ){
 if(this.inGroundFight(u)||h>AIR.freezeNear)return;
 if(this.time<(u.airUntil||0)||u.errand&&!u.errand.air)return;
 const r=this.drones.rng;
 const decided=u.airDecided??(u.airDecided={});
 if(decided[d.id])return;
 decided[d.id]=true;
 if(r()<.25)return;                                   // he has not seen it, or does not think it is over him
 const cover=this.droneCover(u);
 const moving=!!(u.path&&u.path.length);
 const sec=this.sectionAI&&this.sectionAI[u.squad];
 const pressing=!!(sec&&sec.task&&(sec.task.pressOn||sec.task.type==='ATTACK'));
 if(cover>=.7){
  /* Concealed: still, until it passes — unless his section is pressing on, which is the commander's call. */
  if(pressing)return;
  const hold=AIR.freeze[0]+r()*(AIR.freeze[1]-AIR.freeze[0]);
  u.path=[];
  u.errand={until:this.time+hold,at:{x:u.x,y:u.y},why:'Drone overhead: still, under cover',stay:true,posture:(this.postureWant?this.postureWant(u):u.posture)==='stand'?'crouch':(this.postureWant?this.postureWant(u):u.posture),air:true};
  u.intent='Drone overhead: still, under cover';u.airUntil=this.time+hold;
  return;
 }
 const c=this.droneCoverNear(u,AIR.concealReach);
 if(c&&!pressing){
  if(sendTo(this,u,c,10,'Drone overhead: into concealment',{posture:'crouch'}))u.airUntil=this.time+10;
  return;
 }
 /* No concealment in reach: a man moving keeps moving; a man still in the open gets down where he is. */
 if(!moving&&(this.postureWant?this.postureWant(u):u.posture)!=='prone'&&!pressing){u.posture='prone';u.intent='Drone overhead: flat in the open';u.airUntil=this.time+6;}
};
/* A bomber over his head. */
P.bomberOverhead=function(u     ,d     ,h     ){
 if(this.droneCover(u)>=1)return;                     // a roof takes it
 if(this.time<(u.airUntil||0))return;
 const r=this.drones.rng;
 u.suppression=clamp((u.suppression||0)+AIR.fear.drop*.5,0,1);
 if(this.inGroundFight(u)){
  /* Fighting: a few metres out from under it, across the line he is firing on, and on with the fight. */
  const threat=this.soldierThreat?this.soldierThreat(u):null;
  const ax=threat?threat.x-u.x:1,ay=threat?threat.y-u.y:0,al=Math.hypot(ax,ay)||1,side=r()<.5?-1:1;
  const to={x:clamp(u.x-ay/al*6*side,2,this.map.w-2),y:clamp(u.y+ax/al*6*side,2,this.map.h-2)};
  if(sendTo(this,u,to,4,'Bomber overhead: out from under it',{}))u.airUntil=this.time+5;
  return;
 }
 const c=this.droneCoverNear(u,15);
 const away=c||awayFrom(this,u,d,12);
 if(sendTo(this,u,away,8,c?'Bomber overhead: under a roof':'Bomber overhead: moving out from under it',{}))u.airUntil=this.time+8;
};

/* ---- an FPV coming in ------------------------------------------------------------------------------------------- */
/* Its last seconds: the man it is going for and the men round him. */
P.droneWarn=function(d     ,t     ){
 const r=this.drones.rng;
 const target=t&&t.unit;
 for(const u of this.units){
  if(!u.alive||u.team===d.team||u.zombie||u.incapacitated||u.vehicle||u.mounted)continue;
  const near=Math.hypot(u.x-t.x,u.y-t.y);
  if(near>AIR.fpvNear*2.5)continue;
  this.droneCall(u,d);
  if(near>AIR.fpvNear)continue;
  u.suppression=clamp((u.suppression||0)+AIR.fear.fpv*(u===target?1:.6),0,1);
  if(u.manual||u.isOperator||this.forcedMan?.(u))continue;
  if(this.droneCover(u)>=1)continue;                  // inside: it will have to find a window
  if(u===target){
   /* Into a doorway or under a tree a few steps off; and if there is none, aside at the last moment. */
   const c=this.droneCoverNear(u,5);
   if(c){sendTo(this,u,c,4,'FPV coming in: into cover',{sprint:true});continue;}
   u.dodgeFrom=d.id;u.intent='FPV coming at him: waiting to throw himself aside';
   continue;
  }
  /* Round him: away from him, not flat beside him. */
  const go=AIR.scatter[0]+r()*(AIR.scatter[1]-AIR.scatter[0]);
  const c=this.droneCoverNear(u,6);
  const to=c&&Math.hypot(c.x-t.x,c.y-t.y)>Math.hypot(u.x-t.x,u.y-t.y)?c:awayFrom(this,u,t,go);
  sendTo(this,u,to,4,'FPV on '+(target&&this.ensurePerson?(this.ensurePerson(target)?.name||'a man'):'a man')+': getting away from him',{sprint:true});
 }
};
/* The man it is going for throws himself aside as it comes in. */
P.airDodge=function(){
 const D=this.drones;if(!D)return;
 for(const d of D.list){
  if(d.kind!=='fpv'||d.state!=='TERMINAL')continue;
  const t=d.target&&!d.target.vehicle?this.unitById(d.target.id):null;
  if(!t||!t.alive||t.dodgeFrom!==d.id)continue;
  const h=Math.hypot(t.x-d.x,t.y-d.y);
  if(h>AIR.dodgeAt)continue;
  t.dodgeFrom=null;
  const ax=d.x-t.x,ay=d.y-t.y,al=Math.hypot(ax,ay)||1,side=D.rng()<.5?-1:1,go=AIR.dodge[0]+D.rng()*(AIR.dodge[1]-AIR.dodge[0]);
  /* Across its line: it cannot turn in the last metres as fast as a man can jump. */
  sendTo(this,t,{x:clamp(t.x-ay/al*go*side,2,this.map.w-2),y:clamp(t.y+ax/al*go*side,2,this.map.h-2)},2.5,'FPV: throwing himself aside',{sprint:true});
  t.dodged=this.time;
 }
};
/* Where it goes in: a man who threw himself aside, or who is under a crown, is a harder target. */
const baseImpact=P.droneImpact;
P.droneImpact=function(d     ,t     ){
 if(t&&t.unit&&!t.vehicle){
  const u=t.unit,cover=this.droneCover(u);
  if(this.time-(u.dodged??-99)<1.5||cover>=.7){
   const r=this.drones.rng,miss=(this.time-(u.dodged??-99)<1.5?2+r()*3:0)+(cover>=.7&&cover<1?1.5+r()*2.5:0)+(cover>=1?3+r()*2:0);
   const a=r()*6.283,g=this.heightAt?this.heightAt(t.x,t.y):0;
   this.drones.stats[d.team].strikes++;
   this.droneDetonate(d,{x:t.x+CinderDMath.cos(a)*miss,y:t.y+CinderDMath.sin(a)*miss,z:g+.5},t);
   return;
  }
 }
 return baseImpact.call(this,d,t);
};

/* ---- a bomber letting go -------------------------------------------------------------------------------------- */
/* Four seconds of fall: the men who see it go step out of its way. */
const baseDrop=P.droneDrop;
P.droneDrop=function(d     ,t     ){
 const before=this.drones.munitions.length;
 baseDrop.call(this,d,t);
 const m=this.drones.munitions[before];if(!m)return;
 const r=this.drones.rng;
 for(const u of this.units){
  if(!u.alive||u.team===d.team||u.zombie||u.incapacitated||u.vehicle||u.mounted||u.manual)continue;
  const h=Math.hypot(u.x-m.x,u.y-m.y);if(h>AIR.dropWatch)continue;
  if(this.droneCover(u)>=1)continue;
  const aware=!!(u.droneKnown&&u.droneKnown[d.id]!=null);
  const busy=this.inGroundFight(u);
  const p=(aware?.5:.15)+(u.airGuard?.25:0)-(busy?.2:0);
  if(r()>=p)continue;
  const go=AIR.dropStep[0]+r()*(AIR.dropStep[1]-AIR.dropStep[0]);
  sendTo(this,u,awayFrom(this,u,m,go),3,'Grenade dropped: out of its way',{sprint:true});
 }
};

/* ---- who shoots, and at what -------------------------------------------------------------------------------------- */
P.droneFire=function(u     ,d     ){
 const K=DR.kinds[d.kind];
 if(d.kind==='wing'||!K||!K.hit||d.on!=null)return;              // (7.330) nor at a thing that is on a mate's head
 if((u.rounds||0)<=0||this.time<(u.cooldown||0)||this.time<(u.reactionUntil||0)||u.manual||u.isOperator)return;
 const g=this.heightAt?this.heightAt(u.x,u.y):0;
 const h=Math.hypot(u.x-d.x,u.y-d.y,d.z-g-1.4),flat=Math.hypot(u.x-d.x,u.y-d.y);
 const close=h<30&&u.droneShotgun;
 const cls=u.weaponId==='shotgun'||close?'shotgun':u.weapon==='MG'?'mg':u.weapon==='MARKSMAN'||u.weapon==='SNIPER'?'marksman':'rifle';
 const fight=this.inGroundFight(u);
 /* The drone gun first: it costs no rounds and shows nothing. */
 if(u.droneGun&&this.droneGunAt(u,d,flat,fight))return;
 let ok=false;
 if(d.kind==='fpv'){
  /* Coming in: anybody close enough to have a chance; in a fight, only a man it is coming at, or nearly. */
  const coming=d.state==='TERMINAL'||d.state==='STRIKE';
  const toward=d.target&&!d.target.vehicle?this.unitById(d.target.id):null;
  const mine=toward&&Math.hypot(toward.x-u.x,toward.y-u.y)<AIR.shoot.fpv.self;
  ok=coming&&h<AIR.shoot.fpv.range&&(!fight||mine);
 }else if(d.kind==='drop'){
  /* A bomber over the section: its air guard and its machine gun. */
  const over=flat<AIR.shoot.drop.over*2;
  ok=(d.state==='HOVER'||d.state==='APPROACH')&&h<AIR.shoot.drop.range&&(u.airGuard||cls==='mg')&&(over||!fight);
 }else if(d.kind==='isr'){
  /* Never a rifle at a speck a hundred metres up. A low one, out of a fight, the air guard may take. */
  ok=u.airGuard&&!fight&&d.z-g<AIR.shoot.isr.alt&&h<AIR.shoot.isr.range;
 }
 if(!ok)return;
 /* Whether he does, decided once: his nerve. */
 const will=u.droneEngage??(u.droneEngage={});
 if(will[d.id]==null){
  const t=this.ensurePerson?.(u)?.traits||{composure:.5};
  will[d.id]=this.drones.rng()<Math.min(.95,(d.kind==='fpv'?.85:.6)*(.6+t.composure*.8));
 }
 if(!will[d.id])return;
 const fired=u.droneBursts??(u.droneBursts={});
 if((fired[d.id]||0)>=(AIR.burst[cls]||4))return;
 /* (Raise 7.124) A burst at a drone is a shot like any other: his weapon on the sights (raise.ts, a refusal asks for it
    up) and his trunk on the drone with its swing stopped (senses.js shotGate, which turns him onto it). Without this the
    burst went out from any carry and any facing, the moment a shot at the enemy was waiting for the weapon or the swing. */
 if(this.raiseGate&&this.raiseGate(u))return;
 if(this.shotGate&&!this.shotGate(u,{x:d.x,y:d.y,id:null}))return;
 fired[d.id]=(fired[d.id]||0)+1;
 const range=DR.shootRange[d.kind]||40;
 const per=(K.hit[cls]||.005)*(cls==='shotgun'?clamp(1.6-h/30,0,1.4):clamp(1.3-h/range,.2,1.2))*(1-(u.suppression||0)*.5);
 const shots=cls==='mg'?5:cls==='shotgun'?1:2;
 u.rounds=Math.max(0,(u.rounds||0)-shots);
 u.cooldown=this.time+(cls==='mg'?.9:cls==='shotgun'?.8:.45);
 u.angle=CinderDMath.atan2(d.y-u.y,d.x-u.x);
 u.intent='Firing at the '+K.short.toLowerCase();
 this.drones.firedAt=(this.drones.firedAt||0)+shots;
 this.effects?.push({x:u.x+CinderDMath.cos(u.angle)*.7,y:u.y+CinderDMath.sin(u.angle)*.7,z:g+1.4,type:'muzzle',life:.08,max:.08,team:u.team,scale:1,owner:u.id});
 this.sound?.(cls==='mg'?'mg':'rifle',u);
 let down=false;for(let i=0;i<shots;i++)if(this.drones.rng()<per)down=true;
 if(!down)return;
 d.state=d.kind==='fpv'?'DOWN':'LOST';d.hp=0;d.downBy=u.id;
 this.drones.stats[d.team].lost.shot++;this.drones.stats[u.team].shotDown++;
 if(d.kind==='fpv'){
  const gz=this.heightAt?this.heightAt(d.x,d.y):0;
  /* A warhead shot out of the air near the ground may still go off. */
  if(d.z-gz<4&&this.drones.rng()<.4)this.droneDetonate(d,{x:d.x,y:d.y,z:Math.max(gz+.2,d.z)},null);
 }
 const p=this.ensurePerson?.(u);
 this.droneSay(d,(p?.name||'A soldier')+' shot down '+(d.team?'their':'our')+' '+K.label+'.');
 if(p){p.journal=p.journal||[];p.journal.push({time:this.time,text:'Shot down a '+K.label+'.'});}
};

/* ---- seen: move --------------------------------------------------------------------------------------------------- */
/* A drone holding over a section that it has found. Watched long enough, the section goes somewhere else. */
P.stepAirWatch=function(){
 const D=this.drones;if(!D||!D.level)return;
 const W=this.airWatched??(this.airWatched={});
 const bySec=new Map();
 for(const u of this.units){
  if(!u.alive||u.incapacitated||u.zombie||u.vehicle||u.mounted||u.pw||!u.squad||u.isOperator)continue;
  if(!bySec.has(u.squad))bySec.set(u.squad,[]);
  bySec.get(u.squad).push(u);
 }
 for(const [key,men] of bySec){
  const team=men[0].team;
  this.airGuardOf(key);
  const cx=men.reduce((a     ,u     )=>a+u.x,0)/men.length,cy=men.reduce((a     ,u     )=>a+u.y,0)/men.length;
  const seen=D.seen[1-team];
  const watching=D.list.some((d     )=>d.team!==team&&(d.kind==='isr'||d.kind==='drop')&&d.state!=='GONE'&&d.state!=='DOWN'&&d.state!=='LOST'&&d.state!=='RTB'&&
   Math.hypot(d.x-cx,d.y-cy)<AIR.watchRadius&&men.some((u     )=>{const c=seen.get(u.id);return c&&this.time-c.time<8;}));
  const w=W[key]??(W[key]={for:0,movedAt:-1e9});
  w.for=watching?w.for+1:Math.max(0,w.for-2);
  if(w.for<AIR.watchFor||this.time-w.movedAt<AIR.displaceAgain)continue;
  const sec=this.sectionAI&&this.sectionAI[key];
  if(sec&&sec.phase==='assault')continue;
  /* Ground contact first: a section in a fight fights; the drone over it is a reason to finish it, not to leave. */
  if(men.some((u     )=>this.inGroundFight(u)))continue;
  /* A man the player is driving is the player's. */
  if(men.some((u     )=>u.manual||u.possessed))continue;
  if(this.airDisplace(key,men,{x:cx,y:cy}))w.movedAt=this.time,w.for=0;
 }
};
/* Somewhere concealed forty to seventy metres off, not towards the enemy, and the men spread round it. */
P.airDisplace=function(key     ,men     ,at     ){
 const team=men[0].team,r=this.drones.rng;
 const pic=(this.picture?this.picture(team):[]).filter((c     )=>this.time-c.time<60);
 const enemy=pic.length?{x:pic.reduce((a     ,c     )=>a+c.x,0)/pic.length,y:pic.reduce((a     ,c     )=>a+c.y,0)/pic.length}:{x:this.bases?this.bases[1-team]:this.map.w/2,y:at.y};
 let best=null,bs=-Infinity;
 const cand=[];
 for(const b of this.buildings||[]){
  if(b.roofless||b.ruined)continue;
  const rooms=b.rooms&&b.rooms.length?b.rooms.filter((q     )=>q.roof!==false).map((q     )=>({x:q.cx,y:q.cy})):[{x:b.x,y:b.y}];
  cand.push(...rooms.map((p     )=>({...p,c:1})));
 }
 for(const t of this.trees||[])if(!t.felled&&t.crownR>1.5)cand.push({x:t.x,y:t.y,c:.75});
 for(const p of cand){
  const d=Math.hypot(p.x-at.x,p.y-at.y);
  if(d<AIR.displace[0]||d>AIR.displace[1])continue;
  const closer=Math.hypot(enemy.x-at.x,enemy.y-at.y)-Math.hypot(enemy.x-p.x,enemy.y-p.y);
  const s=p.c*10-Math.max(0,closer)*.6-d*.05+r()*2;
  if(s>bs){bs=s;best=p;}
 }
 if(!best)return false;
 const hold=AIR.hold[0]+r()*(AIR.hold[1]-AIR.hold[0]);
 /* Places under cover round the one chosen — the rooms of the house, the crowns of the belt — a man to each, and
    two to a crown if there are not enough: still under it, and not in a heap. */
 const spots=cand.filter(p=>Math.hypot(p.x-best.x,p.y-best.y)<14).sort((a,b)=>Math.hypot(a.x-best.x,a.y-best.y)-Math.hypot(b.x-best.x,b.y-best.y))
  .map(p=>this.standable?this.standable(p):p).filter(p=>this.droneCover(p)>=.7);
 if(!spots.length)return false;
 let n=0;
 men.forEach((u     ,i     )=>{
  if(u.dragging!=null||u.carryingFor!=null||u.treating!=null)return;
  const base=spots[i%spots.length],k=Math.floor(i/spots.length),a=i*2.4;
  let spot={x:base.x+(k?CinderDMath.cos(a)*.9:0),y:base.y+(k?CinderDMath.sin(a)*.9:0)};
  if(this.droneCover(spot)<.7)spot=base;
  if(sendTo(this,u,spot,hold+Math.hypot(spot.x-u.x,spot.y-u.y)/2.5,'Seen from the air: moving',{stay:true,posture:'crouch'}))n++;
 });
 if(!n)return false;
 this.commandEvent?.(team,'AIR','WE\'VE BEEN SEEN FROM THE AIR. '+(this.squadCallsign?this.squadCallsign(key):key)+' IS MOVING.');
 this.log?.('DRONES',(this.sideName?this.sideName(team):team?'Red':'Blue')+': '+(this.squadCallsign?this.squadCallsign(key):key)+' was watched from the air and has moved '+Math.round(Math.hypot(best.x-at.x,best.y-at.y))+' m to cover.');
 this.airMoves=(this.airMoves||0)+1;
 return true;
};

/* ---- dispersal --------------------------------------------------------------------------------------------------- */
const baseStance=P.stanceOf;
if(baseStance)P.stanceOf=function(team     ){
 const s=baseStance.call(this,team);
 if(!s||!this.airThreat||!this.airThreat(team))return s;
 const c=this._airStance??(this._airStance=new Map());
 let out=c.get(s);
 if(!out){out={...s,spacing:(s.spacing||1)*AIR.dispersal};c.set(s,out);}
 return out;
};
/* One man to a casualty under a sky with drones in it: a crowd round a wounded man is what a drone is looking for. */
const baseCare=P.casualtyCare;
if(baseCare)P.casualtyCare=function(u     ){
 if(!u||!u.alive||u.incapacitated||u.weapon==='MEDIC'||!this.airThreat||!this.airThreat(u.team))return baseCare.call(this,u);
 if(u.treating!=null||u.dragging!=null||u.carryingFor!=null)return baseCare.call(this,u);
 const r=baseCare.call(this,u);
 const care=u.errand&&u.errand.care;
 if(care!=null){
  const already=this.units.some((v     )=>v!==u&&v.alive&&v.team===u.team&&(v.treating===care||v.dragging===care||v.errand&&v.errand.care===care));
  if(already){u.errand=null;u.path=[];u.slotMoved=true;u.intent='Drones about: one man to a casualty';return false;}
 }
 return r;
};

/* ---- the kit ----------------------------------------------------------------------------------------------------- */
/* Issued when there are drones over the fight — at the start, or when they come — by the army's habits. */
P.issueCounterDrone=function(){
 const D=this.drones;if(!D||!D.level||D.kitIssued)return;
 D.kitIssued=true;
 const r=D.rng;
 for(const team of [0,1]){
  const F=this.factionOf?this.factionOf(team):null,cd=F&&F.drones&&F.drones.cd||{shotgun:.7,detector:.5,gun:.2,poncho:.5,cage:.5,vew:.4};
  const secs=new Map();
  for(const u of this.units){
   if(u.team!==team||u.zombie||u.vehicle||!u.squad||u.isOperator)continue;
   if(!secs.has(u.squad))secs.set(u.squad,[]);
   secs.get(u.squad).push(u);
   if(r()<cd.poncho)u.thermalPoncho=true;
  }
  for(const [key,men] of secs){
   const guard=this.airGuardOf(key);
   const lead=men.find((u     )=>this.commandNet?.squads?.[key]?.leader===u.id)||men[0];
   if(guard&&guard.weaponId!=='shotgun'&&r()<cd.shotgun)guard.droneShotgun=true;
   if(lead&&r()<cd.detector)lead.droneDetector=true;
   if(guard&&r()<cd.gun*.6)guard.droneGun=true;
  }
  for(const v of this.vehicles||[]){
   if(v.team!==team||v.editorRemoved)continue;
   if(r()<cd.cage)v.droneCage=true;
   if(r()<cd.vew)v.droneEW=true;
  }
 }
};
/* The drone gun: pointed at it, the link goes. A reconnaissance quad or a bomber flies itself home; an FPV loses its
   picture and goes where it was pointed. Not a fibre-optic one, which has no link to lose. */
P.droneGunAt=function(u     ,d     ,flat     ,fight     ){
 if(d.fiber||d.kind==='wing'||d.state==='LOST'||d.state==='RTB'||d.state==='DOWN')return false;
 const reach=AIR.gun[d.kind];if(!reach||flat>reach)return false;
 /* In a fight, only at one that is attacking. */
 const attacking=d.kind==='fpv'&&(d.state==='STRIKE'||d.state==='TERMINAL')||d.kind==='drop'&&(d.state==='HOVER'||d.state==='APPROACH');
 if(fight&&!attacking)return false;
 u.angle=CinderDMath.atan2(d.y-u.y,d.x-u.x);u.path=[];
 u.intent='Jamming the '+DR.kinds[d.kind].short.toLowerCase();
 u.cooldown=this.time+.5;
 /* (The sky wave 7.41: with radio-net.ts on, the gun is a jammer pointed at this drone while he holds it on it, and the
    drone's links decide by its power at their receivers; the chance a look is the rule only with it off.) */
 if(this.radioNetOn&&this.radioNetOn()){u.droneGunOn={id:d.id,until:this.time+.75};return true;}
 if(this.drones.rng()<AIR.gun.link[d.kind]){
  d.state=d.kind==='fpv'?'LOST':'RTB';d.lostAt=this.time;
  if(d.kind==='fpv')this.drones.stats[d.team].lost.jammed++;
  const p=this.ensurePerson?.(u);
  this.droneSay(d,(p?.name||'A soldier')+'\'s drone gun took '+(d.team?'their':'our')+' '+DR.kinds[d.kind].label+' off its operator.');
  this.drones.gunned=(this.drones.gunned||0)+1;
 }
 return true;
};
/* A detector on the section commander's vest: the drone's link, before its sound — and an FPV on its run at the section,
   in time to get into cover. */
P.stepDetectors=function(){
 const D=this.drones;if(!D||!D.level)return;
 for(const u of this.units){
  if(!u.droneDetector||!u.alive||u.incapacitated||u.pw)continue;
  for(const d of D.list){
   if(d.team===u.team||d.fiber||d.state==='GONE'||d.state==='DOWN'||d.state==='LOST')continue;
   const h=Math.hypot(d.x-u.x,d.y-u.y);if(h>AIR.detector)continue;
   if(!(u.droneKnown&&u.droneKnown[d.id]!=null)){this.droneCall(u,d);(D.detected??=[0,0])[u.team]++;}
   if(d.kind==='fpv'&&d.state==='STRIKE'&&!d.preWarned){
    const t=d.target&&!d.target.vehicle?this.unitById(d.target.id):null;
    if(t&&t.alive&&t.squad===u.squad&&Math.hypot(t.x-d.x,t.y-d.y)<AIR.preWarn){d.preWarned=true;this.droneWarn(d,{x:t.x,y:t.y,unit:t});}
   }
  }
 }
};
/* A vehicle's own jammer takes FPVs and bombers out of the air round it. */
const baseJammed=P.droneJammed;
P.droneJammed=function(d     ){
 if(baseJammed.call(this,d))return true;
 if(d.kind!=='fpv'&&d.kind!=='drop')return false;
 for(const v of this.vehicles||[]){
  if(!v.droneEW||v.team===d.team||v.editorRemoved||v.knockedOut||!(v.hp>0))continue;
  if(Math.hypot(v.x-d.x,v.y-d.y)<AIR.vehicleEW)return true;
 }
 return false;
};
/* An FPV into a caged vehicle: half the time the charge goes off on the cage, a foot short of the armour, and what
   reaches the hull is the fragments and what is left of the jet. */
const baseDetonate=P.droneDetonate;
P.droneDetonate=function(d     ,at     ,t     ){
 const before=this.projectiles?this.projectiles.length:0;
 const r=baseDetonate.call(this,d,at,t);
 if(t&&t.vehicle&&t.veh&&t.veh.droneCage&&this.drones.rng()<AIR.cage){
  const p=this.projectiles&&this.projectiles[before];
  if(p&&p.droneKind==='fpv'){p.penetration*=.3;p.energy*=.5;p.caged=true;}
  this.drones.caged=(this.drones.caged||0)+1;
  this.droneSay(d,'The FPV went off on the cage of the '+(t.veh.name||t.veh.label||t.veh.vehicleClass||'vehicle')+'.');
 }
 return r;
};
/* Issued when drones come to a fight that had none. */
const baseLevel=P.droneSetLevel;
if(baseLevel)P.droneSetLevel=function(level     ){const r=baseLevel.apply(this,arguments);this.issueCounterDrone();return r;};
P.counterDroneReport=function(team     ){
 const men=this.units.filter((u     )=>u.team===team&&u.alive&&!u.vehicle&&!u.zombie);
 const veh=(this.vehicles||[]).filter((v     )=>v.team===team&&!v.editorRemoved);
 return{guards:men.filter((u     )=>u.airGuard).length,shotguns:men.filter((u     )=>u.droneShotgun||u.airGuard&&u.weaponId==='shotgun').length,
  detectors:men.filter((u     )=>u.droneDetector).length,guns:men.filter((u     )=>u.droneGun).length,jammers:men.filter((u     )=>u.jammer).length,
  ponchos:men.filter((u     )=>u.thermalPoncho).length,men:men.length,cages:veh.filter((v     )=>v.droneCage).length,vehicleEW:veh.filter((v     )=>v.droneEW).length,vehicles:veh.length};
};

/* ---- every step ----------------------------------------------------------------------------------------------------- */
const baseSetupAG=P.setup;
P.setup=function(){baseSetupAG.call(this);this.airGuards={};this.issueCounterDrone();};
const baseStep=P.step;
P.step=function(dt     ){
 baseStep.call(this,dt);
 const D=this.drones;
 if(!D||!D.level||this.result)return;
 this.airDodge();
 if(this.time>=(D.detAt||0)){D.detAt=this.time+.5;this.stepDetectors();}
 if(this.time>=(D.watchAt||0)){D.watchAt=this.time+1;this.stepAirWatch();}
};
})(typeof globalThis!=='undefined'?globalThis:this);
