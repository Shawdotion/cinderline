/* GENERATED from src/marksmanship.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What a man shoots at, and the weapons for men whose job is choosing.

   Until now every soldier engaged whichever enemy the perception pass happened to list first,
   which is an artefact of array order rather than a decision. Nobody fights that way. A
   rifleman shoots at whatever is nearest and shooting at him; a machine gunner shoots at
   whatever is in the open; and a marksman does not shoot at whatever is nearest at all — the
   entire reason to give one man a telescopic sight and let him fight on his own is that he
   picks, and what he picks is the thing that is hurting you most.

   So this file is two things:

   1. A target-selection model. A score per candidate, built out of range, exposure, whether he
      is firing at us, and what he is carrying. Roles weight those terms differently, which is
      what makes a marksman play differently from a rifleman with a better rifle.

   2. Three more weapons and the roles that carry them, filling gaps the arsenal actually had:
      a full-power battle rifle, a heavy anti-materiel rifle that defeats the cover everything
      else has to go around, and a suppressed carbine for the men whose job is not to be heard.

   One deliberate omission: medical personnel are scored DOWN, not up. They are the highest-value
   target on any battlefield by any cold reading of the arithmetic, and deliberately shooting
   them is a war crime. The model does not do it.

   Ballistic figures sit in the published band for those cartridges; every handling, dispersion
   and preference number is a scenario parameter chosen to behave plausibly. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const W=S.weaponProfiles,ROLES=S.roleArsenal;

/* ---- more weapons ---------------------------------------------------------------------- */

Object.assign(W,{
 /* A full-power rifle. Heavier, slower to get back on aim, and it reaches and penetrates where
    an intermediate cartridge has stopped mattering — which is the whole argument for it. */
 g3:{name:'G3 battle rifle',caliber:'7.62×51 mm',mass:.0095,drag:.00105,speed:800,range:600,
  cyclic:600,magazine:20,reserve:140,reload:3.4,spread:1.5,aim:.95,burst:1,pause:.95,move:.94,
  sound:'m240b_762',
  note:'Full-power cartridge in a rifle. Twenty rounds, and it climbs.'},
 /* The designated marksman's rifle: the same cartridge, a better barrel, a sight, and a man
    who has been told to take his time. */
 dmr762:{name:'Mk 14 marksman rifle',caliber:'7.62×51 mm',mass:.0098,drag:.00098,speed:838,
  range:800,cyclic:null,magazine:20,reserve:100,reload:3.4,spread:.48,aim:1.3,burst:1,pause:1.9,
  move:.93,sound:'m110_762',
  note:'Semi-automatic and accurate. A section marksman, not a sniper.'},
 /* Anti-materiel. It is not an anti-personnel weapon and is not scored as one: what it is for
    is shooting through the thing somebody is standing behind. */
 amr127:{name:'12.7 mm anti-materiel rifle',caliber:'12.7×108 mm',mass:.048,drag:.00042,speed:820,
  range:1800,cyclic:null,magazine:5,reserve:25,reload:5.5,spread:.34,aim:2.8,burst:1,pause:4.5,
  move:.7,sound:'m110_762',penetration:.12,
  note:'Goes through the wall rather than round it. Slow, heavy, and it gives away the position.'},
 /* Suppressed. Quieter, subsonic, short-ranged, and the point of it is that nobody localises
    the firing point — which in this simulation means it does not seed a sound contact. */
 carbineSuppressed:{name:'Suppressed carbine',caliber:'5.56×45 mm subsonic',mass:.0042,drag:.0026,
  speed:315,range:180,cyclic:750,magazine:30,reserve:150,reload:3,spread:1.3,aim:.55,burst:2,
  pause:.8,move:1.04,sound:'m9_9mm',quiet:.35,
  note:'Subsonic: no crack, and the report does not carry. Short reach in exchange.'},
 /* A belt-fed light gun for the other side's sections, so the two forces do not both carry the
    same two machine guns. */
 rpd:{name:'RPD light machine gun',caliber:'7.62×39 mm',mass:.008,drag:.0019,speed:735,range:600,
  cyclic:650,magazine:100,reserve:400,reload:7,spread:1.5,aim:.95,burst:6,pause:3.4,move:.82,
  sound:'m240b_762'},
 /* Pristan 7.10 (A8): the special forces' carbine as it is carried, which the entry above is not. A 14.5-inch 5.56
    carbine (the SOPMOD M4A1, an HK416) firing full-power ball through a suppressor: the round leaves at full speed,
    so it reaches as a carbine does and cracks wherever it passes a man (ballistics.js); the can takes the report and
    the flash, and adds about half a kilogram and fifteen centimetres at the muzzle, a little slower onto a target
    (EST). It carries no quiet of its own: the suppressor is the man's (stealth.js fitSuppressor, fitted by trades.js),
    and stealth.js alone decides how quiet a suppressed shot is. Ballistics as the M4A1 (weapons.js). */
 m4sd:{name:'Suppressed carbine',caliber:'5.56×45 mm Mk 318',mass:.004,drag:.00135,speed:880,range:500,
  cyclic:825,magazine:30,reserve:180,reload:3,spread:1.1,aim:.68,burst:1,pause:.65,move:.99,sound:'m4a1_556',draw:'m4a1',
  note:'Full-power 5.56 through a suppressor: no flash and the report cut, and the crack where the round passes.'},
 /* The quiet task's carbine: .300 Blackout subsonic through a suppressor, the round that cartridge was made for (AAC,
    2011): a 220-grain bullet (14.3 g) at about 1,000 ft/s (305 m/s) from a 9-inch barrel. Under the speed of sound
    it makes no crack, and its report is the quietest a rifle makes (stealth.js). It drops steeply, about 2.5 m at
    200 m from a 100 m zero (EST), so it is a weapon for short ranges. Its drag from the heavy bullet's ballistic
    coefficient, near .6 (G1): k = rho Cd A / 2m about .00048 a metre (EST). The `sound` key's level is sound-level.js's
    (trades.js gives it: about 9 dB under a supersonic 5.56, EST); the page plays a carbine's report for it. Nobody
    is issued it but by a mission's choice (trades.js sofQuietLoad). */
 blk300:{name:'Suppressed carbine (.300 BLK subsonic)',caliber:'7.62×35 mm .300 BLK, 220 gr subsonic',mass:.0143,
  drag:.00048,speed:310,range:180,cyclic:850,magazine:30,reserve:150,reload:3,spread:1.25,aim:.62,burst:1,pause:.75,
  move:1.02,sound:'blk300_sub',draw:'m4a1',
  note:'Subsonic through a suppressor: no crack and the quietest report a rifle makes. Short reach.'}
});
/* (Pristan 7.10) `draw`: the model the map draws each as until it has one of its own (gl-world.js modelOf reads it, as it
   reads pistols.js's): an AR, the M4's, whatever his role. Without it a Delta breacher's carbine was drawn as the role's
   gun, a shotgun. The first-person view has both, with their cans (pov-weapons.js). Drawing only. */

// The roles that carry them.
if(ROLES){
 ROLES.MARKSMAN.guns=['m110','svd','dmr762'];
 ROLES.RIFLE.guns=['m4a1','ak74','ak103','g3'];
 ROLES.MG.guns=['m249','m240b','pkm','rpd'];
 ROLES.SNIPER.guns=['sniper338','m110','amr127'];
 ROLES.SCOUT.guns=['m4a1','mp5','ak74','carbineSuppressed'];
 ROLES.ANTIMAT={guns:['amr127','sniper338'],standoff:.85,posture:'prone',sight:1400};
}
if(S.loadouts){
 S.loadouts['marksman-pair']={label:'Marksman pair',roles:['MARKSMAN','SCOUT']};
 S.loadouts['sniper-team']={label:'Sniper team',roles:['SNIPER','ANTIMAT','SCOUT']};
}

/* ---- who to shoot ----------------------------------------------------------------------- */

/* How much trouble each thing on the other side is. These are the weights everybody shares;
   what changes between roles is how heavily the value term counts against range and exposure. */
const VALUE     ={
 MG:26,        // a gun in action is what is pinning your section
 AT:22,        // ...and the launcher is what is about to kill your carrier
 SNIPER:24,
 ANTIMAT:24,
 MARKSMAN:18,
 GRENADIER:16,
 BREACHER:8,
 ENGINEER:8,
 SCOUT:7,
 SUPPLY:5,
 RIFLE:6,
 PISTOL:3,
 /* An ordinary value, and it used to be -40. The negative weight was there to stop the
    scoring function picking out the man treating the wounded, but it was modelling the wrong
    thing: a MEDIC in this simulation is a rifleman with medical training who carries a
    carbine, fights alongside his section and is indistinguishable at two hundred metres from
    anybody else in it. Making him almost unshootable did not represent a protected person, it
    represented a hole in the middle of every section that fire flowed around — one man in six
    whom nobody would engage, standing up in the open, and sections that fought from behind
    him. The whole table is tactical value and nothing else. */
 MEDIC:7
};

/* How much each role cares about what, as multipliers on the terms below. A rifleman fights
   what is in front of him; a marksman ignores what is in front of him and looks for the gun. */
const DOCTRINE     ={
 default  :{value:1,   range:1,   exposure:1,   threat:1.6, maxRange:1   },
 MG       :{value:1.2, range:.7,  exposure:1.8, threat:1.2, maxRange:1   },
 MARKSMAN :{value:3.4, range:.28, exposure:1.5, threat:.7,  maxRange:1   },
 SNIPER   :{value:4.2, range:.16, exposure:1.4, threat:.4,  maxRange:1   },
 ANTIMAT  :{value:3.0, range:.16, exposure:.5,  threat:.3,  maxRange:1   },
 AT       :{value:2.0, range:.6,  exposure:.8,  threat:1.0, maxRange:1   },
 GRENADIER:{value:1.6, range:.8,  exposure:.4,  threat:1.2, maxRange:1   }
};

function roleOf(v     ){return v&&(v.role||v.weapon)||'RIFLE';}

/* Is he shooting at us? Recent fire, and roughly in our direction. This is the term that makes
   ordinary riflemen behave sensibly without any doctrine at all: you engage what is engaging
   you, which is both correct and what everybody does. */
P.isEngaging=function(shooter     ,at     ,now     ){
 if(!shooter.shotAt||now-shooter.shotAt>3.5)return 0;
 if(!shooter.seen||!shooter.seen.includes(at.id))return .4;
 return 1;
};

/* (On sight 7.395) DANGER: how soon this man could put a round into him. The score above weighed range against the
   gun's whole reach (38 points over 500 m for a carbine), so a man 8 m off was worth four points more than one at 60 m,
   less than a standing posture's twelve, and a man with his rifle on him who had not fired yet was worth nothing for it:
   a blue rifleman stayed on a red at 40 m while two reds a few metres away brought their rifles onto him (the arena,
   seed unknown, 46 s). What kills a man soonest is the nearest enemy with his weapon on him: the closer, the larger the
   man he is aiming at and the shorter his aim (Fitts' law, fire-pace.ts), and a muzzle pointed at you is a thing you see.
   Points: gain x min(1, near/d) x how he is facing (his muzzle on him, weapon up: 1; facing his way: .6; neither: .25;
   firing at him: 1), times the role's care for threats. Inside 15 m a rifleman's is 64 points, at 60 m 16, at 150 m 6:
   it decides close, and leaves far fights to the score as it was. Mark 'danger'. */
const DANGER     =S.dangerModel={on:true,
 near:15,     // m: inside this he is as dangerous as he can be
 gain:40,     // points at full danger, before the role's threat weight
 muzzle:.3,   // rad: his weapon this close to the line to him, and up (raise.ts), is on him
 facing:.9,   // rad: his face this close to it is looking his way
 up:.6};      // raise.ts: this far up is up
if(S.mindMark)S.mindMark({key:'danger',label:'Shoots the danger first',edition:'7.395',date:'2026-12-20',model:DANGER,
 what:'The nearest enemy with his weapon on him is shot first: a danger score (near/d, his muzzle and his face) joins the target choice.'});
const wrapD=(a        )=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
P.dangerOf=function(u     ,v     ,d        ,now        ){
 if(!v||v.vehicle||(this.threatens&&!this.threatens(v)))return 0;
 if(!v.zombie&&this.canShoot&&!this.canShoot(v))return 0;
 const look=v.facing??v.angle,off=look==null?Math.PI:Math.abs(wrapD(Math.atan2(u.y-v.y,u.x-v.x)-look));
 const face=off<DANGER.muzzle&&(v.raise??1)>=DANGER.up?1:off<DANGER.facing?.6:.25;
 return DANGER.gain*Math.min(1,DANGER.near/Math.max(.5,d))*Math.max(face,this.isEngaging(v,u,now));
};

P.selectTarget=function(u     ,candidates     ){
 if(!candidates||!candidates.length)return null;
 if(candidates.length===1)return candidates[0];
 const spec=this.weaponSpec?this.weaponSpec(u,'range'):null;// its reach alone (weapons.js)
 const reach=spec?.range||400;
 const doctrine=DOCTRINE[u.role]||DOCTRINE[u.weapon]||DOCTRINE.default;
 const now=this.time;
 const danger=DANGER.on===true&&!u.vehicle&&(!this.mindHas||this.mindHas(u,'danger'));
 let best=null,bestScore=-Infinity;
 for(const v of candidates){
  const d=dist(u,v);
  if(d>reach*1.05)continue;                       // out of the gun's reach; not a target
  /* Range term. Everyone would rather shoot something close, but how much rather varies
     enormously: it is most of a rifleman's decision and almost none of a sniper's. */
  const range=-(d/Math.max(1,reach))*38*doctrine.range;
  /* Exposure. A man standing in the open is a target; a man behind a wall with his head down
     is a waste of ammunition. Posture is the cheapest honest proxy for it. */
  const exposure=(v.posture==='stand'?12:v.posture==='crouch'?6:0)*doctrine.exposure
   -(v.suppression>.6?9:0)*doctrine.exposure;
  const value=(VALUE[roleOf(v)]??6)*doctrine.value;
  const threat=this.isEngaging(v,u,now)*20*doctrine.threat;
  /* A vehicle is a different problem, and only the men with something that can hurt it should
     be looking at it. */
  const armour=v.vehicle?(u.weapon==='AT'||u.role==='ANTIMAT'?55:
   /* (7.310) ...and a vehicle with one of its crew out of its armour, where he can see him, is that man to him
      (hatch-shot.js crewTarget), weighed as a man is */
   this.crewTarget&&!(this.canDefeat&&this.canDefeat(u,v))&&this.crewTarget(u,v)?0:-80):0;
  /* Finishing a wounded man who is already out of the fight is a waste of a round the section
     will want later, and this simulation has an evacuation chain that makes him a liability to
     the other side alive. */
  const spent=(v.incapacitated?-45:0)+(v.vitals&&v.vitals.blood<.75?-6:0);
  /* The man he is already on. A rifleman stays on his target until it is down or gone, because
     every change of target is another second and more of getting a sight picture — and a man
     who swapped every time the list of faces changed fired once in three seconds and hit nothing
     (Honours 2.8). He changes for something clearly better: much closer, or shooting at him. */
  const onHim=u.aimTarget===v.id&&this.time-(u.aimPoint?.t??-99)<2?(now>=(u.aimReady||0)?16:10):0;
  const score=range+exposure+value+threat+armour+spent+onHim+(danger?this.dangerOf(u,v,d,now)*doctrine.threat:0);
  if(score>bestScore){bestScore=score;best=v;}
 }
 return best||candidates[0];
};

/* ---- how a marksman fights -------------------------------------------------------------- */

/* He does not move with the assault, he does not close, and between shots he does not stand
   up. What he does is find somewhere he can see a long way from, and stay there while it is
   still useful. This runs after the ordinary thinking and overrides the movement part of it. */
const think=P.thinkUnit;
const LONG=['MARKSMAN','SNIPER','ANTIMAT'];
P.thinkUnit=function(u     ){
 think.call(this,u);
 if(!u||!u.alive||u.incapacitated||u.manual||u.zombie)return;
 if(!LONG.includes(u.role)&&!LONG.includes(u.weapon))return;
 if(u.dragging!=null||u.treating!=null||u.buildSite)return;
 /* Only while his section is somewhere it can leave him to it: in a line, a fire position or in
    reserve. A marksman walking with an assault stays with the assault. */
 if(this.sectionAllowsWork&&!this.sectionAllowsWork(u)&&this.sectionAI?.[u.squad]?.drill!=='SUPPORT'){u.hide=null;return;}
 /* Holding a position that can see. He gives it up when he has been seen — a firing point
    that has been located is a firing point that is about to be shelled — or when there is
    nothing left to see from it. Seen is what he can tell: rounds arriving round him. He does
    not know who is looking at him, only who is shooting at him. */
 /* (The sand table 7.406) A place he was given is his firing point, and he holds it as the riflemen beside him hold
    theirs: he does not look for a better one, nor leave it when he is fired at or when there is nothing yet to see. A
    sniper put at a window used to walk off to a point of his own, ten to forty metres behind it. */
 const own=this.placeGiven?this.placeGiven(u):null;
 if(own){if(!u.hide||u.hide.x!==own.x||u.hide.y!==own.y)u.hide={x:own.x,y:own.y};u.hideSince=this.time;}
 const spotted=!own&&(u.suppression>.3||this.time-(u.nearMissAt||-99)<4);
 const stale=this.time-(u.hideSince||0)>70,by=own?.9:2.5;
 if(u.hide&&!spotted&&!stale&&dist(u,u.hide)<by){
  let lie=u.stanceOrder==='auto'?this.marksmanPosture(u):u.stanceOrder,down=false;
  /* (Head down 7.409) ...and he keeps his head down there as any man behind cover does (ai-soldier.ts headDown). This
     runs after his ordinary thinking, and put him back at the height he sees from whatever that had decided: pinned at
     his window, he was told to lie flat and knelt up again in the same instant, for as long as he was shot at. */
  if(u.stanceOrder==='auto'&&this.headDownHas&&this.headDownHas(u)&&!this.meleeThreat(u)&&!this.forcedMan(u)){
   const s=u.slot,look=(u.seen||[]).length?this.entity(u.seen[0]):s&&(s.fire&&s.fire.at||s.face)||u.memory;
   const at=u.pinned?'prone':this.headDown(u,look,lie);
   if(at&&at!==lie){lie=at;down=true;u.coverDown=true;u.coverDownAt=this.time;if(!u.pinned)u.intent='In cover: keeping his head down';}
   else u.coverDown=false;
  }
  u.path=[];u.errand={until:this.time+2,at:u.hide,stay:true,posture:lie,why:'Marksman in position'};
  u.posture=lie;
  if(!u.seen.length&&!down)u.intent='In position, observing';
  return;
 }
 /* A shot in front of him now is worth more than a better place to take one from later: a marksman who
    can see a man well inside his reach, and has not been found, goes down where he is and takes it rather
    than walking off across the enemy's front to his firing point (The War 4.0). */
 if(!spotted&&!(u.hide&&dist(u,u.hide)<by)){
  const reach=(this.weaponSpec?this.weaponSpec(u,'range').range:400)*.7;
  if((u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&!e.vehicle&&e.alive&&!e.incapacitated&&dist(u,e)<reach;})){
   u.hide={x:u.x,y:u.y};u.hideSince=this.time;u.path=[];u._lieAt=null;
   u.errand={until:this.time+2,at:u.hide,stay:true,posture:u.stanceOrder==='auto'?this.marksmanPosture(u):u.stanceOrder,why:'Marksman: taking the shot from here'};
   return;
  }
 }
 if(u.hide&&!spotted&&!stale)return;               // still on his way there
 const spot=this.firingPoint(u);
 if(!spot)return;
 u.hide={x:spot.x,y:spot.y};
 u.hideSince=this.time;
 u.commitUntil=0;
 u.path=this.pathTo(u,spot);
 u.errand={until:this.time+25,at:{x:spot.x,y:spot.y},why:'Marksman firing point'};
 u.intent=spotted?'Position compromised: moving to another':'Moving to a firing position';
};

/* The wheat 7.30.2: how he lies at his firing point. Prone, as he always did, where lying down he can see the way the
   enemy is; kneeling where only kneeling clears what is in front of him (a bank, a sill, the corn); standing where only
   that does. Seeing is the shot gate's own test (ai-section.js viewFrom: a clear line from his eye to a man's middle)
   and, where there is corn, its ears (stands.js standLeafAlong) on the line to a man's shoulders; towards what he last
   knew of the enemy, or the way the enemy is, 120 m out. Asked again every ten seconds at most, or when he moves. */
const LIE={every:10,out:120,leaf:.4};
P.marksmanPosture=function(u     ){
 const h=u.hide||u,now=this.time;
 if(u._lieAt&&now-u._lieAt.t<LIE.every&&u._lieAt.x===h.x&&u._lieAt.y===h.y)return u._lieAt.p;
 let th=u.memory&&now-(u.memory.time||0)<120?u.memory:null;
 if(!th){const b=this.enemyBearing?this.enemyBearing(u.team,h):(u.team?Math.PI:0);th={x:h.x+CinderDMath.cos(b)*LIE.out,y:h.y+CinderDMath.sin(b)*LIE.out};}
 const g=this.heightAt?this.heightAt(h.x,h.y)||0:0,gt=this.heightAt?this.heightAt(th.x,th.y)||0:0;
 let p='stand';
 for(const q of ['prone','crouch']){
  if(this.viewFrom&&!this.viewFrom(h,th,q))continue;
  if(this.standLeafAlong&&this.stands&&this.stands.length){
   const leaf=this.standLeafAlong({x:h.x,y:h.y,z:g+(q==='prone'?.35:1.05)},{x:th.x,y:th.y,z:gt+1.45},.5);
   if(leaf>LIE.leaf)continue;
  }
  p=q;break;
 }
 u._lieAt={t:now,x:h.x,y:h.y,p};
 return p;
};
S.marksmanLieModel=LIE;

/* Somewhere with a long view and something in front of him. Scored on how far he can see
   towards the enemy, how much cover he has where he is, and how far he has to walk. */
P.firingPoint=function(u     ){
 const threat=u.memory||this.plans?.[this.groupKey(u)]?.contact;
 const w=this.map.w,h=this.map.h;
 const towards=threat?CinderDMath.atan2(threat.y-u.y,threat.x-u.x)
  :(u.team?Math.PI:0);
 let best=null,bestScore=-Infinity;
 // Sample a fan behind him and to the flanks: he goes back and sideways, never forward.
 for(let i=0;i<14;i++){
  const spread=(i/13-.5)*2.4;
  const back=towards+Math.PI+spread;
  const reach=10+(i%4)*9;
  const p={x:clamp(u.x+CinderDMath.cos(back)*reach,3,w-3),y:clamp(u.y+CinderDMath.sin(back)*reach,3,h-3)};
  if(this.blocked(p.x,p.y,.4))continue;
  // Height helps more than anything else a marksman can choose.
  const elevation=(this.heightAt?.(p.x,p.y)||0);
  // Cover beside him, not in front of him: he needs to shoot from it.
  const nearCover=(this.solids?.()||[]).some((o     )=>o.hp>0&&Math.abs(o.x-p.x)<o.w/2+2.2&&Math.abs(o.y-p.y)<o.d/2+2.2);
  const sight=threat?(this.ray({x:p.x,y:p.y,z:.7},{x:threat.x,y:threat.y,z:1.2})?0:26):8;
  const score=elevation*7+(nearCover?12:0)+sight-dist(u,p)*.55;
  if(score>bestScore){bestScore=score;best=p;}
 }
 return best;
};

/* A suppressed weapon does not seed a sound contact at the same range as an unsuppressed one.
   The command model's hearing already exists; this is the one line that makes "quiet" mean
   something rather than being a word in a weapon description. */
const sound=P.sound;
P.sound=function(type     ,p     ){
 if(p&&p.quiet&&type!=='blast')p={...p,volume:(p.volume==null?1:p.volume)*p.quiet};
 return sound.call(this,type,p);
};
})(typeof globalThis!=='undefined'?globalThis:this);
