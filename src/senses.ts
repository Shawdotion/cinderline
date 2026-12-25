/* Senses 2.7 — the body a man sees, hears and fights with.

   Until this file a man was a point with a direction that changed instantly. He faced wherever he
   was walking, then — for the length of one shot — wherever his target was, then wherever he was
   walking again, and he saw everything within his sight range all the way round him with the same
   eyes. So a man walking away from an enemy could turn, fire and turn back inside a sixtieth of a
   second, and a man could not be surprised from behind, because there was no behind.

   A man is three things that point, and they point at different speeds:

     HIS TRUNK   carries the weapon. It comes round at a few radians a second standing, slower with a
                 machine gun on it, and very slowly lying down — a man on his belly turns by shuffling
                 his whole body round on his elbows. A weapon fires along the trunk: a target more than
                 a few degrees off it must be turned onto first, and a man who has just swung onto a
                 target shoots wider than one who has been on it for a second.
     HIS HEAD    comes round much faster and goes most of the way to his shoulder without the trunk.
                 It is what he is looking at, and it is not always what he is aiming at: a man in a
                 fire position sweeps his arc; a man who hears a shot looks at it before he knows what
                 it was.
     HIS LEGS    go where the route goes. A trained man walks with his weapon on a target off to the
                 side of his route, or even behind it, more slowly; an untrained one cannot, and
                 either walks with his weapon pointing where he is going or stops.

   And he has two senses, which work the way the eye and the ear actually work:

     THE EYE     sees sharply only a little way either side of where it is pointed. Out to about sixty
                 degrees it still sees well enough to catch movement; out to a hundred only something
                 moving or flashing; behind that, nothing. Under fire the field narrows — the tunnel
                 vision every man who has been shot at describes. At night the centre of the eye is the
                 worst part of it (the cells that work in the dark are round the outside), which is why
                 soldiers are taught to look a little to one side of what they are trying to see.
     THE EAR     hears all the way round and says roughly where. A walking man is heard at twenty-odd
                 metres on a still night and at a few in a storm; a firefight drowns everything; a man
                 who has just had a grenade go off beside him hears nothing much for a while.

   Where he points his eyes is ATTENTION, decided every half-second in the order a man would: the man
   he is shooting at; a startle (a round cracking past, a report, a burst) — looked at before it is
   understood, and by some men, who place sounds badly, looked for on the wrong side first; a known
   enemy; his arc, which in a static section is spread round the clock so that somebody is watching
   every direction; his route, with a look over the shoulder now and then, and the last man in a
   moving section turning right round every few seconds to check behind.

   None of this draws on the combat random stream. Scanning, glances and whether a footstep is heard
   come from a hash of the man and the moment, so a battle is exactly as repeatable as it was.

   The physical `angle` every other file reads and writes is now the trunk. Writes to it are a WISH —
   the direction some layer would like him to face — and reads return where he actually faces. The
   figures are a plausible band for a fit, equipped man; they are not measurements of anybody. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const step=P.step,think=P.thinkUnit,shoot=P.shoot,move=P.movementFactor,spec=P.weaponSpec,
      throwGrenade=P.throwGrenade,blast=P.blast,sound=P.sound,moveSpread=P.movingSpread;

const SENSE: any={
 /* The trunk, radians a second, for a rifleman. */
 turn:{stand:5.2,crouch:3.8,prone:1.1},
 /* What he is carrying slows that: a belt-fed gun with its ammunition, a launcher on the shoulder,
    a long rifle with a telescope on it. */
 load:{MG:.6,AT:.7,MARKSMAN:.85,SNIPER:.8,ANTIMAT:.62},
 head:8.5,                 // rad/s the head comes round
 neck:1.4,                 // rad the head turns off the trunk (about 80 degrees)
 neckProne:1.0,            // ...lying on his elbows, less
 /* The weapon. */
 arc:.2,                   // rad off the trunk he can lay a weapon without turning (about 11 degrees)
 arcBipod:.42,             // a gun lying on its bipod traverses this far before it has to be re-laid
 swing:.45,                // share of dispersion added for each rad/s the trunk is turning
 swingTau:.35,             // s: how fast the swing settles once he stops turning
 /* (Raise 7.124) The trunk is a body: it gathers speed and brakes into what it turns to, at these rates (rad/s², EST: a
    man swinging onto a mark 90 degrees off takes about half a second), scaled with the turn rate above (his load, his
    wounds, how tired he is). An aimed round waits until the swing has all but stopped on the mark (settle, rad/s).
    S.turnBodyModel.on false: the 7.69 trunk, at its rate from the first step to the last, and no wait. */
 turnAcc:{stand:24,crouch:18,prone:5},
 settle:.6,
 /* Walking with the weapon off the line of the route. */
 gait:{side:.78,back:.55}, // share of walking speed side-stepping, and walking backwards
 reach:{run:.8,raw:.6,trained:[1.2,2.1]},  // rad off the route the trunk can hold a target while moving
 /* The eye. Angles either side of where the head points. */
 fovea:.35,                // about 20 degrees: really looking
 near:1.05,                // about 60 degrees: good enough to catch movement
 far:1.75,                 // about 100 degrees: the edge of the field
 periphery:{firing:.7,moving:.45,still:.22},  // detection rate at the edge of the near field
 edge:{firing:.35,moving:.2,still:0},         // ...and at the edge of the whole field
 rangeNear:.6,rangeFar:.35,                   // sight range there, as a share of straight ahead: only with S.sideSightModel off (sideRange)
 tunnel:.5,                // share of the periphery lost at full suppression
 aiming:.7,                // ...and while his eye is down a sight
 nightCentre:.85,          // at night the centre of the eye is no better than this...
 nightNear:.8,             // ...and the near periphery keeps this much: look to one side of it
 /* Night vision. Light takes it away in a second or two; it comes back over minutes. A man standing
    in a lit street, or who has just had a flare over him, sees little in the dark beyond it. */
 adaptDown:1.5,adaptUp:60,
 adaptLit:.4,adaptBlind:.75,  // light level at which his eyes start to lose the dark, and have lost it
 darkTarget:.5,             // a man in light below this level is "in the dark" to an eye that is not
 /* Attention. */
 dwell:[.7,1.5],           // s he holds his eyes on one part of an arc before moving them
 startle:2.4,              // s he looks at a sudden noise before going back to what he was doing
 wrongSide:1.2,            // s a man who places sounds badly spends looking the wrong way
 glance:[5,14],            // s between looks over the shoulder on the move, practised..unpractised
 glanceFor:1.1,            // s a look over the shoulder takes
 tailEvery:5.5,            // s between the last man's full turns to look behind
 allRound:[0,-.75,.75,-1.5,1.5,Math.PI,-2.3,2.3,-.35,.35,1.1,-1.1],  // arcs round a static section
 /* The ear: footsteps. Metres at which a walking man is heard on a still night. (Heard underfoot 7.188) on a road: a
    footfall of 66 dB at a metre; on any other ground and at any pace by its own level (footing.js S.footfallLevel). */
 steps:22,
 stepPace:{sprint:1.7,run:1.35,walk:1,slow:.45},
 crawl:.3,
 /* The dead that walk are not quiet: they drag their feet and they moan. */
 dead:1.6,
 /* Sound adds up. Each source is heard at its own reach alone; together they are heard wherever
    their intensities — (reach/distance)² each — sum past the threshold, so a crowd carries further
    than a man: sixteen walkers four times as far as one. Capped: a crowd is not a jet engine. */
 crowdCap:3,
 blastHeard:90             // m per unit of charge at which a burst makes a man look
};
S.senseModel=SENSE;

const TAU=Math.PI*2;
function wrap(a: any){a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI;}
function toward(a: any,b: any,maxStep: any){const d=wrap(b-a);return Math.abs(d)<=maxStep?b:a+Math.sign(d)*maxStep;}
/* Speed 7.3, move (S.speedMove, sim.js). Two NaNs added give one of the two, and which one depends on how far the
   engine has compiled the code: the interpreter gives the right-hand one, and so here does the top compiler, but the
   middle compiler (Maglev) gives the left-hand one. To the battle a NaN is a NaN, but its sign is a bit and the proofs
   hash the bits. A man whose trunk and head had gone to NaN (a holder in the stronghold until 7.3.1, whose holdFace
   was a point where this file reads a bearing) is hashed with whichever sign the code running stepBody at that moment
   gave him, so 7.2 against itself gives a stronghold two digests, with Maglev and without, and a speed-up that only
   changes when stepBody is compiled moves them again. With the switch on, the three sums of the trunk and the head that can meet
   two NaNs take the right-hand one whatever runs them, as 7.2 does without Maglev; any other sum is the same sum to
   the last bit. Switched off, the 7.2 lines run. */
const SPEED_MOVE=S.speedMove||{on:false};
function sumR(a: any,b: any){return b!==b?b:a+b;}
function towardR(a: any,b: any,maxStep: any){const d=wrap(b-a);return Math.abs(d)<=maxStep?b:sumR(a,Math.sign(d)*maxStep);}
function bearingTo(u: any,p: any){return CinderDMath.atan2(p.y-u.y,p.x-u.x);}
/* A number in [0,1) from integers: the man and the moment. Stands in for the random stream wherever
   the answer must not move the battle's own dice. */
function hash(a: any,b: any,c: any){
 let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x632be5ab,0xc2b2ae35)^Math.imul((c|0)+0x27d4eb2f,0x165667b1);
 h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;
 return(h>>>0)/4294967296;
}
const idNum=(u: any)=>typeof u.id==='number'?u.id:String(u.id).split('').reduce((s,c)=>s*31+c.charCodeAt(0)|0,7);

/* ---- the trunk is `angle` ----------------------------------------------------------------------

   Every file in the program reads `u.angle` as the way a man faces and many write it as the way they
   want him to. Rather than rewrite all of them, the property itself becomes the body: a read gives
   the trunk's actual heading, and a write records a wish that the trunk then turns towards at the
   rate a trunk turns. Before a man's first step the plain value stands, so a scenario that places
   him facing somewhere has him facing there. */
const installed=new WeakSet();
function getAngle(this: any){return this.facing;}
function setAngle(this: any, v: any){this._wish=v;}
/* The same accessor, carried from the moment a man is made (sim.js `soldierShape`). Redefining `angle` on a
   man who already had it as a plain field turned every man into a slow object on his first step (Tempo 5.1);
   a man built with this one has nothing redefined. Until his first step `_body` is unset and `angle` is
   the plain value he was placed with, exactly as before. */
const TRUNK={get(this: any): any{return this._body?this.facing:this._angle;},set(this: any, v: any){if(this._body)this._wish=v;else this._angle=v;},enumerable:true,configurable:true};
if(S.soldierShape){S.soldierShape.accessors.angle=TRUNK;S.soldierShape.fields.push('_angle','_body','facing','_wish','head','_hx','_hy','_swing','_travel','_speed','_px','_py','_yawV');}
/* (Raise 7.124) the trunk as a body: its turning speed (rad/s, + to his left), kept from step to step */
const TURNB=S.turnBodyModel||(S.turnBodyModel={on:true});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('turnBodyModel'))L.push('turnBodyModel');}
function install(u: any){
 const a=typeof u.angle==='number'&&isFinite(u.angle)?u.angle:0;
 u.facing=a;u._wish=a;u.head=a;u._hx=CinderDMath.cos(a);u._hy=CinderDMath.sin(a);
 u._swing=0;u._travel=a;u._speed=0;u._px=u.x;u._py=u.y;u._yawV=0;
 const d=Object.getOwnPropertyDescriptor(u,'angle');
 if(d&&d.get===TRUNK.get)u._body=true;
 else Object.defineProperty(u,'angle',{get:getAngle,set:setAngle,enumerable:true,configurable:true});
 installed.add(u);
}
P.hasBody=function(u: any){return installed.has(u);};
/* Face a direction now, without turning: for placing men, not for fighting them. */
P.faceNow=function(u: any,a: any){
 if(!installed.has(u)){u.angle=a;return;}
 /* A placement (step-frame.js): stamped, so smooth-movement tests leave this step out. Read by nobody else. */
 if(this.markPlaced)this.markPlaced(u);
 u.facing=a;u._wish=a;u.head=a;u._hx=CinderDMath.cos(a);u._hy=CinderDMath.sin(a);
};

/* ---- what he is doing with his weapon ------------------------------------------------------------ */

/* The thing he is aiming at or about to: the target his sight picture is on, the ground his area
   fire is on, or the nearest enemy he can see. */
P.engagedPoint=function(u: any){
 if(u.aimTarget!=null){
  if(u.aimTarget==='area'){if(u.fireAt)return u.fireAt;}
  else{const t=this.entity?this.entity(u.aimTarget):null;if(t&&(t.alive||t.hp>0))return t;}
 }
 /* A point he was just asked to put rounds on — searching fire, a lamp, ground — is what his weapon is on. */
 if(u._aimPoint&&this.time-u._aimPointAt<1.5)return u._aimPoint;
 if(u.seen&&u.seen.length){const t=this.entity?this.entity(u.seen[0]):null;if(t)return t;}
 if(u.fireAt&&!(u.path&&u.path.length))return u.fireAt;
 return null;
};
/* How far off his way, in radians, his trunk can hold a target while he goes at this pace: none at a sprint, a little
   at a run, and at a walk from six tenths of a radian for a man who has never learnt it to over two for one who has.
   One rule for the trunk here and for whoever asks whether a man can fire as he goes (ai-soldier.js, On sight 7.395). */
P.trunkReach=function(u: any,pace: any){
 if(pace==='sprint')return 0;
 const g=this.glideSkill(u);
 return pace==='run'?SENSE.reach.run:g<.3?SENSE.reach.raw:SENSE.reach.trained[0]+(SENSE.reach.trained[1]-SENSE.reach.trained[0])*clamp((g-.3)/.6,0,1);
};
/* How well he can walk and shoot: a skill of the hands and the eye together. */
P.glideSkill=function(u: any){
 if(!this.skill||u.zombie)return .5;
 return(this.skill(u,'handling')+this.skill(u,'marksmanship'))/2;
};
/* A man whose hands are full, or who is somebody's prisoner, faces the way the layer that has him
   says — the dragger backwards, the medic at the wound, the thrower at the throw. */
function handsBusy(sim: any,u: any){
 return u.dragging!=null||u.carryingFor!=null||u.treating!=null||(u.throwUntil||0)>sim.time||
  !!u.pw||!!u.captive||!!u.surrendered;
}

/* Which way the trunk wants to face this step. */
P.bodyWant=function(u: any,moving: any,travel: any){
 if(u.zombie||handsBusy(this,u))return u._wish;
 /* A deliberate turn — onto a target he was about to fire at, to throw, to look behind — wins over
    everything but full hands; a man crawling rolls to throw. */
 if(u._turnTo!=null&&this.time<(u._turnUntil||0))return u._turnTo;
 /* (From life 7.336) A fighter whose feet his measure steers (melee-men.ts mmFootwork) keeps his front to the man he
    fights as he steps in, out and round: a boxer's step back and step aside are taken facing him. Moving, the trunk
    went the way he went, and turning to it at the trunk's own rate while his feet stayed planted crossed his legs:
    circling, a duellist turned side-on to the other man, a radian in a third of a second. */
 {const M=u._mm;if(M&&M.v!=null&&this.time-(M.at??-9)<.5){const v=this.entity?this.entity(M.v):null;if(v&&v.alive)return bearingTo(u,v);}}
 if(moving&&u.posture==='prone')return travel;          // a man crawls the way he is crawling
 let target=null;
 {const e=this.engagedPoint(u);if(e)target=bearingTo(u,e);}
 if(target!=null){
  if(!moving)return target;
  const reach=this.trunkReach(u,u.slotPace||u.pace||'walk');
  return reach>0&&Math.abs(wrap(target-travel))<=reach?target:travel;
 }
 /* Clearing a building (cqc.js, holdFace): his weapon stays on what he was told to watch while his feet go along the
    wall — as far round from where he is walking as his training lets him carry it, and no further. */
 if(moving&&u.holdFace!=null&&(u.slotPace||u.pace)!=='sprint'){
  const g=this.glideSkill(u),reach=g<.3?SENSE.reach.raw:SENSE.reach.trained[0]+(SENSE.reach.trained[1]-SENSE.reach.trained[0])*clamp((g-.3)/.6,0,1);
  const off=wrap(u.holdFace-travel);
  return Math.abs(off)<=reach?u.holdFace:wrap(travel+Math.sign(off)*reach);
 }
 if(moving)return travel;
 /* Standing still with nothing to shoot: the way the layers asked, turned only as far as his neck needs to take his
    head comfortably (six tenths of its reach) to what his attention is on. Measured from the layers' way, not from where
    the trunk is: measured from the trunk, the turn that brought him in reach took him out of the rule, and he turned
    back, five times a second (two engineers filling sandbags, 7.147.3). */
 if(u._bodyLook!=null){
  const ok=(u.posture==='prone'?SENSE.neckProne:SENSE.neck)*.6,off=wrap(u._bodyLook-u._wish);
  if(Math.abs(off)>ok)return wrap(u._wish+Math.sign(off)*(Math.abs(off)-ok));
 }
 return u._wish;
};
P.turnRate=function(u: any){
 if(u.zombie)return 6;
 let r=SENSE.turn[u.posture]||SENSE.turn.stand;
 r*=SENSE.load[u.weapon]||1;
 if(u.vitals)r*=clamp(1-(u.vitals.legs||0)*.45-(u.vitals.arms||0)*.2,.35,1);
 r*=1-(u.fatigue||0)*.25;
 return r;
};

/* One step of the body: where it went, which way the trunk and the head now point. */
P.stepBody=function(u: any,dt: any){
 const dx=u.x-u._px,dy=u.y-u._py,d=Math.hypot(dx,dy);
 u._px=u.x;u._py=u.y;
 const speed=d/Math.max(dt,1e-6);
 u._speed=u._speed+(speed-u._speed)*Math.min(1,dt*8);
 if(d>1e-4)u._travel=CinderDMath.atan2(dy,dx);
 const moving=d>1e-4&&!!(u.path&&u.path.length);
 const want=this.bodyWant(u,moving,u._travel);
 const before=u.facing,pinned=SPEED_MOVE.on===true;
 if(TURNB.on&&!u.zombie){
  /* (Raise 7.124) The trunk gathers speed at turnAcc and brakes so as to come to rest on what it turns to: its speed is
     never more than the rate it can turn (turnRate) nor more than sqrt(2 a |left to turn|), the most it can stop from in
     what is left; it changes by at most a dt a step, and it never turns past. The acceleration goes with the rate, so a
     loaded, hurt or tired man is slower to start and to stop as well as slower to turn. */
  const vmax=this.turnRate(u),base=SENSE.turn[u.posture]||SENSE.turn.stand,acc=(SENSE.turnAcc[u.posture]||SENSE.turnAcc.stand)*vmax/base;
  const d=wrap(want-before);
  let v=u._yawV||0;
  const vw=Math.sign(d)*Math.min(vmax,Math.sqrt(2*acc*Math.abs(d))),dv=vw-v,most=acc*dt;
  v+=Math.abs(dv)<=most?dv:Math.sign(dv)*most;
  let st=v*dt;
  if(d===0||(d>0?st>=d:st<=d)){st=d;v=0;}
  u._yawV=v;
  u.facing=wrap(before+st);
 }
 else u.facing=wrap(pinned?towardR(before,want,this.turnRate(u)*dt):toward(before,want,this.turnRate(u)*dt));
 const w=Math.abs(wrap(u.facing-before))/Math.max(dt,1e-6),k=1-CinderDMath.exp(-dt/SENSE.swingTau);
 u._swing+=(w-u._swing)*k;
 /* The head: towards what his attention is on, as far as his neck allows, at the rate a head turns. */
 let look;
 if(u._lookAt)look=bearingTo(u,u._lookAt)+(u._lookOff||0);
 else if(u._lookRel)look=(moving?u._travel:u.facing)+(u._lookOff||0);
 else if(u._look!=null)look=u._look;
 else look=u.facing;
 if(u.zombie)look=u.facing;
 const lim=u.posture==='prone'?SENSE.neckProne:SENSE.neck;
 const rel=clamp(wrap(look-u.facing),-lim,lim);
 /* The head is carried round with the trunk, and then turns on the neck. */
 const carried=pinned?sumR(u.head,u.facing-before):u.head+(u.facing-before);
 u.head=wrap(pinned?towardR(carried,sumR(u.facing,rel),SENSE.head*dt):toward(carried,u.facing+rel,SENSE.head*dt));
 const hr=wrap(u.head-u.facing);
 if(Math.abs(hr)>lim)u.head=wrap(u.facing+clamp(hr,-lim,lim));
 u._hx=CinderDMath.cos(u.head);u._hy=CinderDMath.sin(u.head);
};

/* ---- attention ------------------------------------------------------------------------------------ */

/* A scanning pattern: his eyes rest on a part of the arc for a moment and then move on. Some men scan
   one side better than the other, and that is where their eyes go more often. */
P.sweep=function(u: any,width: any){
 const n=idNum(u),dw=SENSE.dwell[0]+hash(n,11,0)*(SENSE.dwell[1]-SENSE.dwell[0]);
 const seg=Math.floor((this.time+hash(n,12,0)*7)/dw);
 let off=width*(2*hash(n,seg,13)-1);
 const drift=this.quirk?this.quirk(u,'scan-drift'):0;
 if(drift)off+=width*.35*drift*(this.quirkSign?this.quirkSign(u,'scan-drift')||1:1);
 return clamp(off,-width*1.2,width*1.2);
};
/* The arc a man in a static section watches. With nobody known about, the section's men are spread
   round the clock so that somebody is watching every direction; with an enemy reported, every eye is
   on him. */
const STATIC_DRILLS=new Set(['DEFEND','HOLD','RESERVE','CONSOLIDATE','ASSEMBLE']);
P.arcRank=function(u: any){
 const key=u.squad;if(key==null)return 0;
 this._arcRanks??={};
 let R=this._arcRanks[key];
 if(!R||this.time-R.at>2){
  const men=this.units.filter((v: any)=>v.alive&&v.squad===key&&!v.vehicle&&!v.zombie)
   .sort((a: any,b: any)=>(a.weapon==='MG'?-1:0)-(b.weapon==='MG'?-1:0)||idNum(a)-idNum(b));
  R=this._arcRanks[key]={at:this.time,rank:new Map(men.map((v: any,i: any)=>[v.id,i])),n:men.length};
 }
 return R.rank.get(u.id)??0;
};
P.arcOf=function(u: any,threat: any){
 const s=u.slot;
 if(!s||!s.face)return null;
 const centre=bearingTo(u,s.face);
 /* A slot can say how wide the arc is: a man clearing a room alone looks over all of it (cqc.js). */
 const width=s.arc||.5;
 /* A ring's arcs are laid out already, one sector a man, facing out (ai-section.js ringSlots). */
 if(s.ring)return{centre,width};
 const sec=this.sectionAI?.[u.squad];
 if(!sec||!STATIC_DRILLS.has(sec.drill)||threat&&this.time-threat.time<30)return{centre,width};
 const rank=this.arcRank(u);
 return{centre:centre+(rank===0?0:SENSE.allRound[rank%SENSE.allRound.length]),width};
};
/* The man at the back of a section on the move, who is the one that looks behind it. */
P.isTailMan=function(u: any){
 const key=u.squad;if(key==null)return false;
 this._tails??={};
 let T=this._tails[key];
 if(!T||this.time-T.at>2){
  const men=this.units.filter((v: any)=>v.alive&&v.squad===key&&!v.vehicle&&!v.zombie&&v._speed>.3);
  let id=null;
  if(men.length>=3){
   let sx=0,sy=0;for(const v of men){sx+=CinderDMath.cos(v._travel);sy+=CinderDMath.sin(v._travel);}
   const l=Math.hypot(sx,sy);
   if(l>men.length*.5){let best=Infinity;for(const v of men){const p=(v.x*sx+v.y*sy)/l;if(p<best){best=p;id=v.id;}}}
  }
  T=this._tails[key]={at:this.time,id};
 }
 return T.id===u.id;
};
/* A sudden thing to look at: a burst, or a round going past. */
P.startle=function(u: any,at: any,kind: any){
 if(!u||!installed.has(u)||u.zombie)return;
 const s=u._stim;
 if(s&&this.time-s.t<.6&&s.kind==='crack')return;       // one crack at a time holds his eyes
 u._stim={x:at.x,y:at.y,t:this.time,kind};
};

P.attend=function(u: any){
 if(!installed.has(u)||u.zombie||!u.alive)return;
 const now=this.time;
 u._lookAt=null;u._lookRel=false;u._look=null;u._lookOff=0;u._bodyLook=null;u._lookKind=null;
 /* 1. The man he is shooting at, or about to. */
 const e=this.engagedPoint(u);
 if(e){u._lookAt=e;u._lookKind='aim';return;}
 /* 2. A startle: what he heard, looked at before he knows what it was. A sound contact that has
    just arrived counts as one. */
 const m=u.memory;
 if(m&&m.source==='sound'&&now-m.time<1.5&&(!u._stim||m.time>u._stim.t))u._stim={x:m.x,y:m.y,t:m.time,kind:'sound'};
 const st=u._stim;
 if(st&&now-st.t<SENSE.startle){
  let b=bearingTo(u,st);
  /* A man who places sounds badly looks for it on the wrong side first. */
  if(this.quirk&&this.quirk(u,'deaf-side')&&now-st.t<SENSE.wrongSide*this.quirk(u,'deaf-side')){
   const rel=wrap(b-u.facing);b=u.facing-rel;
  }
  u._look=b;u._bodyLook=b;u._lookKind='startle';return;
 }
 /* 3. An enemy he knows about. */
 const threat=this.soldierThreat?this.soldierThreat(u):(m&&now-m.time<14?m:null);
 const moving=u._speed>.3&&!!(u.path&&u.path.length);
 if(threat&&now-threat.time<25&&!moving){
  u._lookAt={x:threat.x,y:threat.y};u._lookOff=this.sweep(u,.3);u._bodyLook=bearingTo(u,threat);u._lookKind='threat';return;
 }
 /* 4. His arc. */
 const arc=!moving&&this.arcOf(u,threat);
 if(arc){u._look=arc.centre+this.sweep(u,arc.width);u._bodyLook=arc.centre;u._lookKind='arc';return;}
 /* 4a. Clearing a building (cqc.js): his eyes over the part of the room he was given — or, going through a door,
    the corner nearest him — not along the way his feet are going. */
 if(u.holdFace!=null){const w=u.slot&&u.slot.arc||.6;u._look=u.holdFace+this.sweep(u,Math.min(w,.9));u._bodyLook=u.holdFace;u._lookKind='sector';return;}
  /* 4b. (Quarters 7.424) His eyes on the floor for something to pick up (seek-arms.ts): on the thing he is going for, or over
    the ground he is coming to, wider than a man on the march looks. */
 const al=u.armsLook;
 if(al){
  if(al.x!=null){u._lookAt=al;u._lookOff=this.sweep(u,.45);u._lookKind='arms';return;}
  if(moving){u._lookRel=true;u._lookOff=this.sweep(u,al.sweep||1);u._lookKind='arms';return;}
  u._look=u.facing+this.sweep(u,1.3);u._lookKind='arms';return;
 }
/* 5. On the move: along his route, with his eyes going over the ground either side of it, and now
    and then a look over his shoulder. The last man of a section turns right round. */
 if(moving){
  const n=idNum(u),fc=this.skill?this.skill(u,'fieldcraft'):.5;
  const tail=this.isTailMan(u)&&!(threat&&now-threat.time<6);
  const period=tail?SENSE.tailEvery:SENSE.glance[0]+(SENSE.glance[1]-SENSE.glance[0])*clamp(1-fc,0,1);
  const shift=hash(n,21,0)*period,t=(now+shift)%period,cycle=Math.floor((now+shift)/period);
  if(t<SENSE.glanceFor){
   if(tail){const back=wrap(u._travel+Math.PI);u._turnTo=back;u._turnUntil=now+SENSE.glanceFor-t;u._look=back;u._lookKind='rear';return;}
   u._lookRel=true;u._lookOff=(cycle%2?1:-1)*1.35;u._lookKind='glance';return;
  }
  u._lookRel=true;u._lookOff=this.sweep(u,threat?.45:.7);u._lookKind='route';
  if(threat&&now-threat.time<25){u._lookAt={x:threat.x,y:threat.y};u._lookRel=false;u._lookOff=this.sweep(u,.35);u._lookKind='threat';}
  return;
 }
 /* 6. Nothing in particular: looking about him. */
 u._look=u.facing+this.sweep(u,1);u._lookKind='idle';
};

/* ---- the eye ---------------------------------------------------------------------------------------

   What share of his full ability to find `v` a man has, given where his head is pointed. Two numbers:
   the rate his certainty builds, and the range he can make a man out at. Returned in a shared object —
   read it at once. */
const EYE={rate:1,range:1},EYE_ALL={rate:1,range:1};
const COS_FOVEA=CinderDMath.cos(SENSE.fovea);
/* A vehicle's eyes are its crew's (Combined Arms 3.0). It used to see all round, as well in every
   direction as down its gun. The gunner looks through a sight that sees far and narrow, wherever the
   turret is laid; the commander with his head out of the hatch sees all round, and buttoned up — after
   a burst beside the hull — has periscopes, which see all round badly; the driver sees the ground in
   front of the hull through his block. A crew that has lost its commander has lost most of its eyes,
   which is why a tank wants infantry round it and why a turret laid onto a reported contact finds it. */
const VEYE={sight:.2,sightRate:1.3,open:{rate:.7,range:.8},shut:{rate:.3,range:.55},driver:{arc:.7,rate:.35,range:.5},ring:{rate:.65,range:.8}};
S.vehicleEyeModel=VEYE;
P.vehicleEye=function(u: any,v: any,d: any){
 if(!this.stationCrew||!this.crewAble)return EYE_ALL;
 /* (Vision points 7.99) each place the crew see from, with its own field and glass and the man at it (vision.ts) */
 if(this.visionEye){const e=this.visionEye(u,v,EYE);if(e)return e;}
 const bearing=CinderDMath.atan2(v.y-u.y,v.x-u.x);
 const off=(a: any)=>Math.abs(CinderDMath.atan2(CinderDMath.sin(bearing-a),CinderDMath.cos(bearing-a)));
 const able=(s: any)=>{const c=this.stationCrew(u,s);return !!c&&this.crewAble(c);};
 let rate=0,range=0;
 const take=(e: any)=>{if(e.rate>rate)rate=e.rate;if(e.range>range)range=e.range;};
 const turret=(this.vehicleClass?this.vehicleClass(u).guns||[]:[]).length>0;
 if(turret&&(able('Gunner')||able('Commander'))&&off(u.turretAngle??u.angle??0)<VEYE.sight){rate=VEYE.sightRate;range=1;}
 if(able('Commander'))take(this.time<(u.buttonedUntil??-1)?VEYE.shut:VEYE.open);
 /* An open vehicle's ring gunner stands in the open with his head up. */
 if(!turret&&able('Gunner'))take(VEYE.ring);
 if(able('Driver')&&off(u.angle||0)<VEYE.driver.arc)take(VEYE.driver);
 EYE.rate=rate;EYE.range=range;
 return EYE;
};
/* What an eye makes of v at e rad off the line it is looking along, past the centre of the eye (e over SENSE.fovea):
   rate and range into o, or false where v is behind the edge of the field. (Vision points 7.99) One rule for every eye:
   a man's (eyeWeight below) and a crewman's looking out of his hatch, his ring, his seat or his cab (vision.ts). */
const OFF={rate:0,range:0};
/* (Out of the corner of his eye 7.426) HOW FAR, TO THE SIDE. It was a share set by hand, the same by any light: 0.6 at 60 degrees,
   0.35 at 100. That is a moonlit night's. By day an eye is blunt to the side and finds a still man there half as far off as that; by
   starlight hardly worse than ahead. It is asked of the one law of sight now (eyesight.ts aside), by the light on what he looks at,
   what lies over the ground's in his eye (over, cd/m2) and what the thing does: a shape, a thing that moves, which the edge of an eye
   catches from further, or a flash in the dark, which has no shape to make out. Within the fovea's 20 degrees his eyes go to the
   thing itself, and he has all of his range there. `who`: whose eye, for a man with goggles down looks at a lit picture, and a
   machine by what things give off. By day the light is the open sky's, or in a battle with rooms the light where the man stands,
   which the look asks in any case (interior-light.ts). S.sideSightModel.on false: the shares of before. */
const SIDE=S.sideSightModel||(S.sideSightModel={on:true});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('sideSightModel'))L.push('sideSightModel');}
const sideLaw=(sim: any)=>SIDE.on===true&&byLaw()&&!!(EY.aside&&sim.luxOn&&sim.openLux);
/* The open sky's light and whether it is night, for this sky record (night-light.ts makes a new one when the light has moved on): asked
   for by every look, and worked out again only for a new one (or, where a battle has no such record, another time of day). */
let SKY: any=null,SKYL: any=null,SKYD='',SKYS: any=null,SKYE=0,SKYN=false;
function underSky(sim: any){
 const L=S.skyLight?S.skyLight(sim):null;
 if(SKY!==sim||L!==SKYL||SKYD!==sim.timeOfDay||SKYS!==sim.snow||sim.place){SKY=sim;SKYL=L;SKYD=sim.timeOfDay;SKYS=sim.snow;SKYE=sim.openLux?sim.openLux():0;SKYN=!!(sim.isDark&&sim.isDark());}
 return SKYN;
}
function sideRange(sim: any,v: any,e: any,kind: any,who: any,over: any,lux: any,night: any){
 const dark=lux>=0?night:underSky(sim),what=kind==='still'?0:kind==='firing'&&dark?2:1;
 const k=v.vehicle||v.vehicleClass?EY.SIZE.hull:v.rcCraft!=null?EY.SIZE.boat:1;
 if(lux>=0)return EY.aside(lux,over,k,e,what);         /* (a bare eye, its light asked already: eyeWeight below) */
 if(dark&&who&&(sim.gogglesOn?sim.gogglesOn(who):who.nightSight))
  return EY.beside(who.mech?EY.HEAT.reach:EY.tubeReach(sim.showLux(v,sim.tubeLux(v)),who.tubeKind),k,e,what);
 return EY.aside(dark||sim.interiorLight&&!v.vehicle?sim.showLux(v,sim.luxOn(v)):SKYE,0,k,e,what);
}
function offAxis(sim: any,v: any,e: any,night: any,o: any,who?: any,over=0,lux=-1){
 if(e>=SENSE.far){o.rate=0;o.range=0;return false;}
 /* A man with a light on his weapon is as plain as a man firing. */
 /* A suppressed rifle has no flash to catch the corner of the eye (stealth.js). */
 const firing=sim.time-(v.shotAt??-99)<3&&!v.suppressor||!!v.torch,movingT=v.vehicle||(v.path&&v.path.length&&(v._speed??1)>.2);
 const kind=firing?'firing':movingT?'moving':'still';
 if(e<=SENSE.near){
  const k=(e-SENSE.fovea)/(SENSE.near-SENSE.fovea);
  const edge=night?Math.max(SENSE.periphery[kind],SENSE.nightNear*(kind==='still'?.6:1)):SENSE.periphery[kind];
  const top=night?SENSE.nightCentre:1;
  o.rate=top+(edge-top)*k;o.range=1+(SENSE.rangeNear-1)*k;
 }else{
  const k=(e-SENSE.near)/(SENSE.far-SENSE.near);
  const a=SENSE.periphery[kind],b=SENSE.edge[kind];
  o.rate=a+(b-a)*k;o.range=SENSE.rangeNear+(SENSE.rangeFar-SENSE.rangeNear)*k;
 }
 if(o.rate>0&&sideLaw(sim))o.range=sideRange(sim,v,e,kind,who,over,lux,night);
 return true;
}
S.eyeOffAxis=offAxis;
const HAZE_A={x:0,y:0,z:0},HAZE_B={x:0,y:0,z:0};
P.eyeWeight=function(u: any,v: any,distance: any){
 if(u.vehicle){
  const e=this.vehicleEye(u,v,distance);
  /* (By their own light 7.422) the lit air of its own spotlight, for whoever looks along it */
  if(e.rate>0&&this._beamWho&&this._beamWho.has(u)&&this.hazeOver&&byLaw()&&this.isDark&&this.isDark()){
   const a=this.eyeAt(u,HAZE_A),b=this.lookPoint(v,HAZE_B),o=this.hazeOver(u,a.x,a.y,a.z,b.x,b.y,b.z);
   if(o>0){EYE.rate=e.rate;EYE.range=e.range;return veiled(this,v,o,EYE);}
  }
  return e;
 }
 if(!installed.has(u)||u.zombie)return EYE_ALL;
 const dx=v.x-u.x,dy=v.y-u.y,d=distance||Math.hypot(dx,dy)||1;
 const c=(dx*u._hx+dy*u._hy)/d;
 const night=underSky(this);
 let rate,range;
 /* (On his head 7.379) his helmet's brim down over his eyes (headgear.ts u._brim: the share of his sight it cuts) */
 const brim=u._brim>0?1-u._brim:1;
 if(c>=COS_FOVEA){rate=(night?SENSE.nightCentre:1)*brim;range=1;return this.adapted(u,v,rate,range,night);}
 const e=CinderDMath.acos(clamp(c,-1,1));
 /* what lies over the ground's light in his eye blunts its edges by the same law: asked here, and kept for `adapted` below */
 let over=0,lux=-1;
 if(night&&e<SENSE.far&&sideLaw(this)&&!(this.gogglesOn&&this.gogglesOn(u))){
  lux=OVERE=this.showLux(v,this.luxOn(v));OVER=this.eyeOver(u,v,lux);if(OVER>GROUND*lux*.05)over=OVER;
 }else if(!night&&SKYE>0)lux=this.interiorLight&&!v.vehicle&&this.luxOn?this.showLux(v,this.luxOn(v)):SKYE;
 if(!offAxis(this,v,e,night,OFF,u,over,lux)){EYE.rate=0;EYE.range=0;return EYE;}
 rate=OFF.rate*brim;range=OFF.range;
 /* Tunnel vision: fear, and an eye down a sight, take the edges away. */
 rate*=1-SENSE.tunnel*clamp(u.suppression||0,0,1);
 if(u.aimTarget!=null)rate*=SENSE.aiming;
 /* Hands 6.7.2 (hands.js): looking at his hands to find a holster or a magazine well, he sees little else. */
 if(u._eyesDown>this.time)rate*=S.handlingModel.eyesDown;
 return this.adapted(u,v,rate,range,night);
};
/* Speed 7.3 (weapons.js perceive): whether eyeWeight(u, v, distance) goes on to `adapted`, which is the only part of it
   that can ask the light at v for the first time in a tick (levelAtCached keeps the first answer). The same tests in the
   same order, and nothing else. A look the sight batch says has no line asks only this, and then the light if this says
   eyeWeight would have; the rest of the eye is arithmetic nobody keeps. A wrapper of eyeWeight that decides whether
   `adapted` is reached wraps this too (machines-mind.js). */
P.eyeAsksLight=function(u: any,v: any,distance: any){
 if(u.vehicle||!installed.has(u)||u.zombie)return false;
 const dx=v.x-u.x,dy=v.y-u.y,d=distance||Math.hypot(dx,dy)||1;
 const c=(dx*u._hx+dy*u._hy)/d;
 if(c>=COS_FOVEA)return true;
 return !(CinderDMath.acos(clamp(c,-1,1))>=SENSE.far);
};
/* The light where a man is, once a step: every observer looking at him asks. */
P.levelAtCached=function(v: any){
 if(v._llT===this.tick)return v._ll;
 v._llT=this.tick;
 if(byLaw()&&this.luxOn&&S.lightLevel)return v._ll=S.lightLevel(this.luxOn(v));
 return v._ll=this.lightLevelAt?this.lightLevelAt(v):(this.illuminationAt?this.illuminationAt(v):1);
};
/* (As dark as it is 7.421) THE EYE AND THE DARK. By the law of sight (eyesight.ts) an eye not yet used to the dark, and an eye with a
   lamp shining into it, both see as if the ground behind a thing were brighter by so much. So a man carries what his eye is
   used to (_eyN, the log of a luminance: his nerves', back in seconds) and what light has bleached in it (_eyP: minutes),
   and a lamp in his face lays its veil by how far off it stands from what he looks at (beams.ts glareAt). What is over the
   ground's own brightness is asked of the law again, for the man he is looking at. A lit man is seen from the dark all the
   same; a man in the dark is lost to one who has just come out of the light, or who has a torch in his eyes. */
const EY=(globalThis as any).CinderEyesight;
const byLaw=()=>!!(EY&&S.nightLit&&S.nightLit());
const EYE_NP={n:0,p:0},GROUND=.15/Math.PI;
let OVER=-1,OVERE=0;            /* what eyeWeight has just asked of eyeOver for this very look, or -1, and the light at the man */
if(S.soldierShape)S.soldierShape.fields.push('_eyN','_eyP','_eyAt','_lxE','_lxT','_lxF','_lxX','_lxY','_lxP');
/* what is over the ground's brightness in his eye as he looks at v (cd/m2) */
P.eyeOver=function(u: any,v: any,lux?: any){
 let o=0;
 if(u._eyN!=null){EYE_NP.n=u._eyN;EYE_NP.p=u._eyP||0;o=EY.eyeOver(EYE_NP)-GROUND*(lux>=0?lux:this.showLux(v,this.luxOn(v)));if(!(o>0))o=0;}
 return this.glareAt?o+this.glareAt(u,v):o;
};
/* An eye with so much over the ground's own light in it (o, cd/m2) sees v by so much less, and no so far (e: its rate and range). */
let VE=-1,VK=0,VS=0,VQ=1;       /* the share a bare eye used to the dark has by the last light asked, and how quick it is: most men stand under one sky */
function veiled(sim: any,v: any,o: any,e: any,lux=-1){
 const E=lux>=0?lux:sim.showLux(v,sim.luxOn(v));
 if(!(o>GROUND*E*.05))return e;
 const k=v.vehicle?EY.SIZE.hull:1;
 if(E!==VE||k!==VK){VE=E;VK=k;VS=EY.share(E,0,k);VQ=EY.quick(VS);}
 const s0=VS,s=EY.share(E,o,k);
 if(s0>0){e.range*=s/s0;e.rate*=s>0?EY.quick(s)/VQ:0;}
 return e;
}
/* An eye that has lost the dark finds little in it. */
P.adapted=function(u: any,v: any,rate: any,range: any,night: any){
 if(night&&byLaw()){
  EYE.rate=rate;EYE.range=range;
  if(OVER>=0){const o=OVER;OVER=-1;return veiled(this,v,o,EYE,OVERE);}
  if(this.gogglesOn&&this.gogglesOn(u))return EYE;
  const E=this.showLux(v,this.luxOn(v));return veiled(this,v,this.eyeOver(u,v,E),EYE,E);
 }
 if(night&&u._adapt!=null&&u._adapt<.995&&!v.vehicle){
  const Lt=this.levelAtCached(v);
  if(Lt<SENSE.darkTarget){
   const k=clamp((SENSE.darkTarget-Lt)/.2,0,1),a=u._adapt;
   rate*=1-k*(1-(.3+.7*a));range*=1-k*(1-(.55+.45*a));
  }
 }
 EYE.rate=rate;EYE.range=range;
 return EYE;
};
P.stepAdaptation=function(u: any){
 if(byLaw()){
  /* what his eye is used to, and what light has bleached, followed by day too: a man who walks out of the sun into a
     cellar, or whose day turns to night, brings the sun with him. Goggles are little lamps at his eyes (EST 3 cd/m2: a
     tube's screen), so a man who puts them up is blind for some seconds. */
  u._adapt=1;u._adaptAt=this.time;
  const nv=this.gogglesOn&&this.gogglesOn(u),L=nv?3:GROUND*this.luxOn(u)+(this.glareIn?this.glareIn(u):0);
  if(u._eyN==null){u._eyN=EY.log10(Math.max(EY.LMIN,L));u._eyP=0;u._eyAt=this.time;return;}
  const dt=Math.max(0,this.time-(u._eyAt??this.time));u._eyAt=this.time;
  EYE_NP.n=u._eyN;EYE_NP.p=u._eyP||0;EY.dark(EYE_NP,L,dt,this.lightTint?this.lightTint(u):undefined);
  u._eyN=EYE_NP.n;u._eyP=EYE_NP.p;
  return;
 }
 if(!(this.isDark&&this.isDark())||(this.gogglesOn?this.gogglesOn(u):u.nightSight)){u._adapt=1;u._adaptAt=this.time;return;}
 const L=this.levelAtCached(u);
 const want=clamp(1-(L-SENSE.adaptLit)/(SENSE.adaptBlind-SENSE.adaptLit),0,1);
 const dt=Math.max(0,this.time-(u._adaptAt??this.time));u._adaptAt=this.time;
 const a=u._adapt??1;
 u._adapt=want<a?a+(want-a)*(1-CinderDMath.exp(-dt/SENSE.adaptDown)):a+(want-a)*(1-CinderDMath.exp(-dt/SENSE.adaptUp));
};

/* ---- the ear: footsteps -------------------------------------------------------------------------- */

/* (The wind) What the wind does to a man's hearing is its noise at his ear, by the player's own ear's law (soundscape.js,
   Listening 2.9): N = a + b log10(1 + v) dB from the wind's speed v at the ear, against the quiet of the place (F, 36 dB
   by day, 28 by night). It lifts the floor he hears against by 10 log10(1 + 10^((N - F)/10)) dB, and a sound falling off
   6 dB a doubling of its distance is then heard to 1 / sqrt(1 + 10^((N - F)/10)) of the distance, taken against the same
   with no wind. The speed is the battle's one wind (sward.js windAt) at his own place, his ear's height and the moment,
   gusts and all: lying in the grass he is out of most of it. Where no hearer is named (a shot's reach, a shout's), the
   middle of the map at a standing man's ear. Before: 1 - 0.022 v of the mean wind, never under 0.6 (a man standing in a
   10 m/s wind heard footsteps to 0.78 of the calm's; now 0.50, and at night 0.22). S.windNoise.on false: as before. */
/* (At the ear) The law: the wind's noise at an ear is the swing of the air's stagnation pressure at its opening, as at a
   camera's microphone (gunaudio.js portWind, In the wind 7.250): p' = c rho U u', the surface layer's turbulence at the
   ear's height (EN 1991-1-4: sigma_u = U / ln(z / z0), z no lower than 2 m; L = 300 (z / 200)^(0.67 + 0.05 ln z0)), its
   spectrum von Karman's (-5/3) until the eddies are smaller than the body round the opening, and -8/3 past
   f_x = U / (pi D). An ear's opening is the canal's mouth in the concha (D 2 cm, EST) behind the tragus, where the air
   runs at about half the stream's speed with half its swing (c 0.25, EST). Its A-weighted level (WN.at) and its corner
   (fx), for hearing by pitch (S.earPitch, below). It had been N = 18 + 26 log10(1 + v) dB(A), from no law: 44 dB(A) in a
   9 m/s wind, where this gives 72 (an open microphone's 84). portSpec is the law for any opening (a camera's, a shield's). */
const WN=S.windNoise||(S.windNoise={on:true,floor:{day:36,night:28}});
WN.port=WN.port||{c:.25,D:.02,rho:1.2,zMin:2,z0:.1};
const WMEMO=new Map();
WN.portSpec=function(U: number,z: number,z0: number,c: number,D: number){
 const P=WN.port;U=Math.round(Math.max(0,U||0)*20)/20;
 if(!(U>.05))return{U,S100:0,fx:1,LA:-Infinity,LZ:-Infinity};
 const zz=Math.max(P.zMin,Math.round((z||1.6)*10)/10),r0=z0>0?z0:P.z0,key=U+':'+zz+':'+r0+':'+c+':'+D;
 let w=WMEMO.get(key);if(w)return w;
 const DM=CinderDMath,I=1/DM.ln(zz/r0),su=I*U,L=300*DM.pow(zz/200,.67+.05*DM.ln(r0));
 const Su=(f: number)=>4*su*su*(L/U)/DM.pow(1+70.8*DM.pow(f*L/U,2),5/6),S100=DM.pow(c*P.rho*U,2)*Su(100),fx=U/(Math.PI*D);
 let eA=0,eZ=0;for(let f=20;f<20000;f*=1.0293){const df=f*.0293,s=S100*DM.pow(f/100,-5/3)/(1+(f/fx)*(f/fx))*df;eZ+=s;eA+=s*DM.pow(10,EARP.aw(f)/10);}
 w={U,S100,fx,LA:10*DM.log10(eA/4e-10),LZ:10*DM.log10(eZ/4e-10)};
 if(WMEMO.size>4096)WMEMO.clear();WMEMO.set(key,w);return w;
};
WN.spec=(U: number,z?: number,z0?: number)=>WN.portSpec(U,z||1.6,z0||WN.port.z0,WN.port.c,WN.port.D);
WN.at=(U: number,z?: number,z0?: number)=>WN.spec(U,z,z0).LA;
/* (At the ear) Hearing by pitch, one for every ear in the battle (the men's footsteps and voices, the beeps, the player's):
   the ear hears in filters an ERB wide (Glasberg and Moore 1990: 24.7 (4.37 f/1000 + 1) Hz), and a sound is heard in the
   filter where it stands highest over the noise. A shape's level in the filter at f against its A-weighted whole, from
   its density a hertz (offset); how many dB a noise of a shape at N dB(A) takes off a sound's best margin over the place's
   own quiet of D dB(A) (drop). Shapes (EST): the place's din pink, falling 3 dB an octave faster over 500 Hz (beeps.ts);
   a footfall's crunch between some 300 Hz and 4 kHz; a voice between some 150 Hz and 3 kHz; the wind's by its corner. */
const EARP=S.earPitch||(S.earPitch={});
EARP.erb=(f: number)=>24.7*(4.37*f/1000+1);
EARP.aw=(f: number)=>{const f2=f*f,r=148693636*f2*f2/((f2+424.36)*Math.sqrt((f2+11599.29)*(f2+544496.41))*(f2+148693636));return 20*CinderDMath.log10(r)+2;};
EARP.shapes={bg:(f: number)=>(1/f)*(f>500?CinderDMath.pow(f/500,-3/(10*CinderDMath.log10(2))):1),
 step:(f: number)=>(1/f)/(1+(300/f)*(300/f))/(1+(f/4000)*(f/4000)),voice:(f: number)=>(1/f)/(1+(150/f)*(150/f))/(1+(f/3000)*(f/3000))};
EARP.fs=(()=>{const a: number[]=[];for(let f=125;f<=8001;f*=1.12246)a.push(f);return a;})();
const OFFS=new Map();
EARP.offset=function(key: string,dens: (f: number)=>number,f: number){
 let C=OFFS.get(key);
 if(!C){let tot=0;for(let x=20;x<20000;x*=1.0293)tot+=dens(x)*x*.0293*CinderDMath.pow(10,EARP.aw(x)/10);C={tot,memo:new Map()};OFFS.set(key,C);}
 const k=Math.round(f);let v=C.memo.get(k);
 if(v==null){const B=EARP.erb(f),a=Math.max(1,f-B/2),b=f+B/2;let p=0;for(let i=0;i<16;i++){const x=a+(b-a)*(i+.5)/16;p+=dens(x)*(b-a)/16;}v=10*CinderDMath.log10(p/C.tot);C.memo.set(k,v);}
 return v;
};
EARP.windDens=(fx: number)=>(f: number)=>CinderDMath.pow(f/100,-5/3)/(1+(f/fx)*(f/fx));
EARP.windOffset=(fx: number,f: number)=>{const k=Math.round(fx/5)*5;return EARP.offset('wind:'+k,EARP.windDens(Math.max(5,k)),f);};
const DROPS=new Map();
EARP.drop=function(shape: string,D: number,N: number,fx: number){
 if(!(N>-1e9)||!Number.isFinite(D))return 0;
 const key=shape+':'+Math.round(D)+':'+Math.round(N*2)/2+':'+Math.round(fx/5)*5;let v=DROPS.get(key);if(v!=null)return v;
 const DM=CinderDMath,S0=EARP.shapes[shape],e=(a: number,b: number)=>10*DM.log10(DM.pow(10,a/10)+DM.pow(10,b/10));
 let calm=-Infinity,wind=-Infinity;
 for(const f of EARP.fs){const s=EARP.offset(shape,S0,f),bg=D+EARP.offset('bg',EARP.shapes.bg,f);calm=Math.max(calm,s-bg);wind=Math.max(wind,s-e(bg,N+EARP.windOffset(fx,f)));}
 v=Math.max(0,calm-wind);if(DROPS.size>8192)DROPS.clear();DROPS.set(key,v);return v;
};
/* the ear's height for the wind's noise: a standing man's, else a metre: down in the grass the wind is weak (the log
   profile falls to nothing a few tenths of a metre over rough ground), but what he hears there is the grass thrashing
   about his head, about as loud as the wind a crouching man's ear is in (EST) */
const earZ=(u: any)=>!u||u.posture!=='prone'&&u.posture!=='crouch'&&!u.incapacitated&&u.alive?1.6:1;
/* (At the ear) A footfall heard by pitch through the wind: by as many dB as the wind takes off its best margin over the
   place's quiet, a sound falling 6 dB a doubling of its distance is heard to 10^(-drop/20) of the calm's. In a light
   wind the noise lies under a footfall's crunch and a man hears nearly as far as in a calm; in a gale it is all round
   it. Before (one number against one number): a 9 m/s wind left 0.37 of the calm's distance; now 0.14, and 3 m/s 0.97
   where it was 0.80 (design-work/wind wear.cjs). */
function windMasking(sim: any,u: any){
 if(!WN.on||typeof sim.windAt!=='function')return clamp(1-(sim.wind?sim.wind.speed:0)*.022,.6,1);
 const w=sim.windAt(u?u.x:sim.map.w/2,u?u.y:sim.map.h/2,earZ(u)),v=Math.hypot(w.x,w.y),F=sim.timeOfDay==='night'?WN.floor.night:WN.floor.day;
 const W=WN.spec(v,earZ(u));
 return CinderDMath.pow(10,-EARP.drop('step',F,W.LA,W.fx)/20);
}
S.windMasking=windMasking;
/* How far sound carries in this weather: rain and wind mask it, snow soaks it up, still fog and a
   night inversion carry it. A multiplier on the distance at which a thing is heard (by u, if named). */
P.soundCarry=function(u: any){
 const w=this.weather;
 let k=w==='STORM'?.5:w==='RAIN'?.72:w==='SNOWFALL'?.85:w==='FOG'?1.08:1;
 k*=windMasking(this,u);
 if(this.timeOfDay==='night')k*=1.12;
 return k;
};
/* The whole battle's noise: a firefight anywhere on a field this size drowns footsteps everywhere. */
P.battleNoise=function(){return this._noise||0;};
P.hearMovement=function(u: any){
 if(!u.alive||u.zombie||u.vehicle||!installed.has(u))return;
 const now=this.time,carry=this.soundCarry(u)/(1+this.battleNoise()*.35);
 /* (Muffs 7.267) a footfall is a quiet sound: what is in or over his ears, or the shift his fire has left him (ear-defence.ts) */
 const deaf=(u.deafUntil&&now<u.deafUntil?.15:1)*(this.hearQuiet?this.hearQuiet(u,2000):1);
 const self=u._speed>.4&&(u.slotPace||u.pace)!=='slow'?.6:1;     // his own feet
 const reach=SENSE.steps*carry*deaf*self;
 if(reach<2)return;
 const FE=S.footfallModel&&S.footfallModel.on===true&&S.footfallModel.ears&&S.footfallModel.ears.on===true?S.footfallModel.ears:null;
 /* (Heard underfoot 7.188) men are looked for as far as the loudest footfall carries; the dead that walk as far as before */
 const R0=reach*Math.max(SENSE.stepPace.sprint,SENSE.dead)*SENSE.crowdCap,R=FE?reach*Math.max(SENSE.stepPace.sprint,SENSE.dead,FE.loudest)*SENSE.crowdCap:R0;
 const n=idNum(u),slot=Math.floor(now*2);
 /* Every source he could hear, summed; the loudest is the one he places. One source alone is heard
    exactly as it always was: within its reach, likelier the nearer it is. */
 let sum=0,loudest=null,top=0,topD=0;
 for(const v of this.units){
  if(!v.alive||v.team===u.team||v.vehicle||v.pw)continue;
  if(Math.abs(v.x-u.x)>R||Math.abs(v.y-u.y)>R)continue;
  if(v.zombie&&(Math.abs(v.x-u.x)>R0||Math.abs(v.y-u.y)>R0))continue;
  if(!installed.has(v)||v._speed<.25)continue;
  if(u.seen&&u.seen.includes(v.id))continue;
  /* (Heard underfoot 7.188) how loud his footfall is against a walk on a road: the battle's one footfall, by what he walks
     on, his weight and kit, his pace and his care (footing.js P.footfallLoud); before, by his pace alone */
  const loud=v.zombie?SENSE.dead:FE&&this.footfallLoud?this.footfallLoud(v):v.posture==='prone'?SENSE.crawl:(SENSE.stepPace[v.slotPace||v.pace||'walk']||1);
  const d=Math.max(.5,dist(u,v)),level=(reach*loud/d)**2;
  sum+=level;
  if(level>top){top=level;loudest=v;topD=d;}
 }
 /* Stage 2: the infected are rows of the store (z-store.js); their feet are heard as the units' were. */
 if(this.Z&&this.Z.open)this.forInfectedNear(u.x,u.y,R0,(v: any)=>{
  if(!v.alive||v.team===u.team||v.editorRemoved||Math.abs(v.x-u.x)>R0||Math.abs(v.y-u.y)>R0||v._speed<.25)return;
  if(u.seen&&u.seen.includes(v.id))return;
  const d=Math.max(.5,dist(u,v)),level=(reach*SENSE.dead/d)**2;
  sum+=level;if(level>top){top=level;loudest=v;topD=d;}
 });
 if(!loudest||sum<=1)return;
 const p=.55*(1-1/Math.sqrt(Math.min(sum,SENSE.crowdCap*SENSE.crowdCap)));
 if(hash(n,idNum(loudest),slot)>=p)return;
 if(u.memory&&u.memory.source==='sight'&&now-u.memory.time<4)return;
 const v=loudest,d=topD;
 const err=1.5+d*.22,a=hash(n,idNum(v),slot+1)*TAU,r=hash(n,idNum(v),slot+2)*err;
 u.memory={x:clamp(v.x+CinderDMath.cos(a)*r,1,this.map.w-1),y:clamp(v.y+CinderDMath.sin(a)*r,1,this.map.h-1),time:now,id:null,source:'sound',heard:'movement'};
 u._stim={x:u.memory.x,y:u.memory.y,t:now,kind:'steps'};
};

/* ---- the weapon ------------------------------------------------------------------------------------ */

/* (On the rail 7.37.19) lying down, on its bipod if it has one, its own or fitted (attach.ts hasBipod); by role where the kit does not say */
function bipodded(u: any,sim: any){if(u.posture!=='prone')return false;const b=sim&&sim.hasBipod?sim.hasBipod(u):null;return b!=null?b:(u.weapon==='MG'||u.weapon==='MARKSMAN'||u.weapon==='SNIPER'||u.weapon==='ANTIMAT');}
/* Only along the trunk. A target off it is turned onto first; nothing is fired behind him. */
P.shoot=function(u: any,target: any,...rest: any[]){
 if(!u||!target||u.vehicle||u.zombie||!installed.has(u))return shoot.call(this,u,target,...rest);
 if(!this.shotGate(u,target))return;
 return shoot.call(this,u,target,...rest);
};
/* The shot gate (a seam, 6.1 frame): whether the weapon is on the target, for a man on his feet. False, and he
   turns onto it, or the shot is not taken. */
P.shotGate=function(u: any,target: any){
 const b=bearingTo(u,target),off=Math.abs(wrap(b-u.facing));
 if(target.id==null||typeof target.id==='string'&&!this.entity?.(target.id)){u._aimPoint={x:target.x,y:target.y};u._aimPointAt=this.time;}
 if(off>(bipodded(u,this)?SENSE.arcBipod:SENSE.arc)){
  /* Standing still he turns onto it. On the move, whether his trunk can hold it off the route is the
     walking rule's business (bodyWant); a target he cannot bring his weapon onto is simply not shot. */
  if(!(u.path&&u.path.length)||u.rakeFiring){u._turnTo=b;u._turnUntil=this.time+.7;u.intent=off>1.6?'Turning to face his target':'Bringing his weapon round';}
  return false;
 }
 /* (Raise 7.124) On the mark is not enough: the swing that brought him onto it must have all but stopped before an aimed
    round goes (a rake is fired on the swing, and is not held) */
 if(TURNB.on&&!u.rakeFiring&&Math.abs(u._yawV||0)>SENSE.settle){if(!(u.path&&u.path.length))u.intent='Steadying on his target';return false;}
 return true;
};
/* A man who has just swung onto a target shoots wider than one who has been on it. */
P.weaponSpec=function(u: any,need: any){
 const w=spec.call(this,u,need);
 if(!S.specNeeds(need,'spread')||!w||!w.spread||!u||!installed.has(u)||!(u._swing>.05))return w;
 w.spread=w.spread*this.swingFactor(u);// this call's own spec (weapons.js)
 return w;
};
/* How much the swing opens his shot (a seam, 6.1 frame). */
P.swingFactor=function(u: any){return 1+SENSE.swing*u._swing;};
/* How much walking opens a man's group: the combat glide is a skill. */
P.movingSpread=function(u: any){
 const base=moveSpread?moveSpread.call(this,u):.025;
 if(!u||u.vehicle||u.zombie)return base;
 const g=this.glideSkill(u),pace=u.slotPace||u.pace||'walk';
 return base*(1.45-.9*g)*(pace==='slow'?.55:pace==='run'?1.9:pace==='sprint'?2.6:1)*(u.posture==='crouch'?1.1:1);
};
/* Walking with the weapon off the route: side-stepping is slower, walking backwards slower still. */
P.movementFactor=function(u: any){
 const f=move.call(this,u);
 if(!installed.has(u)||u.zombie||u.vehicle||!u.path||!u.path.length)return f;
 const p=u.path[0],off=Math.abs(wrap(CinderDMath.atan2(p.y-u.y,p.x-u.x)-u.facing));
 /* f*1 is f to the last bit, so the forward gait costs nothing here as before. */
 return f*this.gaitFactor(u,off);
};
/* The gait (a seam, 6.1 frame): what walking `off` radians away from his trunk does to his pace. */
P.gaitFactor=function(u: any,off: any){
 if(off<=.8)return 1;
 if(off>=2)return SENSE.gait.back;
 return 1+(SENSE.gait.side-1)*(off-.8)/1.2;
};
/* A grenade goes the way he is facing: a man turns to throw. */
if(throwGrenade)P.throwGrenade=function(u: any,at: any,...rest: any[]){
 if(installed.has(u)&&!u.zombie&&at){
  const b=bearingTo(u,at);
  if(Math.abs(wrap(b-u.facing))>1.2){u._turnTo=b;u._turnUntil=this.time+.9;return false;}
 }
 return throwGrenade.call(this,u,at,...rest);
};
/* A shot's sound goes out along the line it was fired on, which is where the round went, not where
   his trunk is at the end of the step. */
P.sound=function(type: any,p: any){
 if(p&&installed.has(p)&&(type==='rifle'||type==='mg'||type==='cannon'||type==='rocket')){
  const b=this.soundBearing(p);
  if(b!=null){
   const f=p.facing;p.facing=b;
   try{return sound.call(this,type,p);}finally{p.facing=f;}
  }
 }
 return sound.call(this,type,p);
};
/* The bearing a man's shot is heard along (a seam, 6.1 frame): the line he laid, or null for his trunk. */
P.soundBearing=function(p: any){return p._wish;};
/* A burst: everybody who hears it looks at it. */
P.blast=function(p: any){
 const r=blast.call(this,p);
 this.blastHeard(p);
 return r;
};
/* Who hears a burst, and the look it draws (a seam, 6.1 frame). */
P.blastHeard=function(p: any){
 const reach=SENSE.blastHeard*Math.max(.4,p.blastScale||1)*this.soundCarry();
 for(const u of this.units){
  if(!u.alive||u.zombie||u.vehicle)continue;
  if(Math.abs(u.x-p.x)>reach||Math.abs(u.y-p.y)>reach)continue;
  if(dist(u,p)<reach)this.startle(u,p,'blast');
 }
};

/* ---- installation --------------------------------------------------------------------------------- */

P.thinkUnit=function(u: any){
 think.call(this,u);
 if(!u.alive||u.vehicle)return;
 if(!installed.has(u))install(u);
 /* A round cracking past is a startle towards where it came from. */
 if(u.shotAtAt!=null&&this.time-u.shotAtAt<.6&&u.memory&&u.memory.source==='sound')this.startle(u,u.memory,'crack');
 this.stepAdaptation(u);
 this.hearMovement(u);
 this.attend(u);
};
P.step=function(dt: any){
 if(this.result)return;
 for(const u of this.units)if(!u.vehicle&&!installed.has(u)&&(u.alive||!u.dead))install(u);
 const shots=this.stats.shots;
 step.call(this,dt);
 this.noiseStep(dt,shots);
 for(const u of this.units){
  if(!u.alive||u.vehicle||!installed.has(u))continue;
  this.stepBody(u,dt);
 }
};
/* The battle's noise (a seam, 6.1 frame): rounds fired in the last few seconds, decaying. `shots` is the count
   before this step. */
P.noiseStep=function(dt: any,shots: any){
 this._noise=(this._noise||0)*CinderDMath.exp(-dt/2.5)+(this.stats.shots-shots);
};
})();
