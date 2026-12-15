/* GENERATED from src/blast-throw.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What a detonation actually does to the man standing near it.

   Films throw people. A charge goes off and a soldier sails twenty metres backwards through
   the air, arms out, and lands. That is not what happens, and building it would be the single
   most arcade thing in this simulation — so this file works out what DOES happen, from the
   blast parameters, and the answer turns out to be more interesting than the film version.

   A blast wave does three separate things to a body, at three different ranges:

     PRIMARY      The overpressure itself, acting on air-filled organs. Eardrums go at around
                  35 kPa, which is a long way out; lung damage begins around 200 kPa and is
                  usually fatal by 550-700. This is what kills people who are found without a
                  mark on them. It is not a push — the wave passes through you.
     TERTIARY     Whole-body translation. The blast wind — the dynamic pressure behind the
                  shock front — drags the body like any other object in a gust, and imparts a
                  velocity of roughly Cd·(A/m)·i, where i is the dynamic-pressure impulse. For
                  a man that A/m is about 0.0086 m²/kg, and the numbers that come out are small:
                  one kilogram of TNT at three metres gives him about 0.2 m/s, and it takes a
                  heavy shell bursting inside five metres to reach 2-3 m/s. So he is knocked
                  clean off his feet, tumbled, and moved one to three metres. He is not thrown
                  across the street, and the injury that matters is usually the landing.
     QUATERNARY   Everything else: the ground, the wall he was put into, and burns.

   The fragments are the other file's job (ballistics.js) and they are what most casualties in
   the open are actually caused by. This file is the part a viewer can see: a man goes down.

   The numbers come from the standard Kinney & Graham scaled-distance correlations for a free
   air burst, with Z = r / W^(1/3):

     Ps/P0 = 808·[1+(Z/4.5)²] / { √[1+(Z/0.048)²]·√[1+(Z/0.32)²]·√[1+(Z/1.35)²] }
     i/W^(1/3) = 0.067·√[1+(Z/0.23)⁴] / { Z²·∛[1+(Z/1.55)³] }   (bar·ms per kg^(1/3))

   They are published open-field correlations for bare TNT, applied here to a charge mass
   inferred from the simulation's own `blastScale`. That inference is the approximation: the
   simulation does not carry filler weights, so `blastScale` is mapped onto a TNT equivalent
   that puts a grenade, a mortar bomb and a tank shell in roughly the right places. Everything
   downstream of that mapping is ordinary blast physics rather than a tuning curve, which is
   the point — the reason a man is thrown two metres and not twenty is arithmetic, not taste. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseBlast=P.blast,baseStep=P.step,baseSetup=P.setup,baseMovement=P.movementFactor,
      baseThink=P.thinkUnit,baseShoot=P.shoot;

const P0=101.325;                      // kPa, one atmosphere

const THROW     ={
 /* `blastScale` to kilograms of TNT equivalent. k=1 is a light mortar bomb, and the exponent
    is below the cube so that the biggest natures in the game do not come out as demolition
    charges. This is the one fitted number in the file. */
 charge:{coefficient:.8,exponent:2.2},
 body:{mass:78,area:.62,drag:1.2},     // a man in fighting order, side-on
 /* Thresholds, in metres per second of imparted whole-body velocity. Below the first he keeps
    his feet; above the second the landing is itself an injury. */
 stagger:.35,
 knockdown:.9,
 tumble:2.4,
 injurious:4.5,                        // impact speeds above this break things
 /* Overpressure thresholds in kPa. `startle` is not an injury and not a push: it is the
    pressure at which a man reacts, and he reacts by throwing himself flat. This is the
    honest answer to why everybody near a burst ends up on the ground when the blast wind is
    nowhere near strong enough to put them there — they get down, hard and fast, because a
    burst that close means another one is coming. It is the common case and the visible one;
    actually having your feet taken by the wave is the rare one. */
 startle:9,
 ear:35,
 lung:210,
 lethal:600,
 /* How long a man spends on the ground before he is fighting again. Getting up is not
    instant and being concussed is not a half second of screen shake. */
 recovery:[1.6,4.2],
 flat:[.9,2.3],                        // a man who got himself down, and then gets back up
 concussion:[3,11],
 deafFor:[25,140],
 // Cover between him and the burst takes most of the wind out of it.
 shielded:.28,
 // Nothing is looked at beyond this multiple of the simulation's own blast radius.
 reach:3
};
S.blastThrowModel=THROW;

/* ---- the correlations ------------------------------------------------------------------- */

function chargeOf(k     ){return THROW.charge.coefficient*Math.pow(Math.max(.1,k),THROW.charge.exponent);}

/* Peak side-on overpressure in kPa at scaled distance Z. */
function overpressure(Z     ){
 if(Z<=0)return 1e5;
 const top=808*(1+Math.pow(Z/4.5,2));
 const bottom=Math.sqrt(1+Math.pow(Z/.048,2))*Math.sqrt(1+Math.pow(Z/.32,2))*
              Math.sqrt(1+Math.pow(Z/1.35,2));
 return P0*top/bottom;
}
/* (Hot metal 7.37.8) the same correlations for the rest of the battle: a burst's blast on an aircraft's skin (airframe.ts) */
THROW.overpressure=overpressure;
THROW.impulse=(Z     ,W     )=>impulse(Z,W);
/* Positive-phase specific impulse in Pa·s for charge W at scaled distance Z. */
function impulse(Z     ,W     ){
 if(Z<=0)return 1e5;
 const scaled=.067*Math.sqrt(1+Math.pow(Z/.23,4))/(Z*Z*CinderDMath.cbrt(1+Math.pow(Z/1.55,3)));
 return scaled*CinderDMath.cbrt(W)*100;       // bar·ms → Pa·s
}
/* The share of that impulse that is blast WIND rather than overpressure passing through. At
   low overpressures almost none of it pushes; close in, most of it does. */
function windFraction(Ps     ){return Ps/(Ps+2*P0);}

/* (The trial) What the wind takes hold of is his own body: the area he shows it by his own size (his hit boxes' height
   and breadth over the standard man's, physique.js) and the mass it has to move, his body and everything he carries
   (locomotion.js locoMass; a frame's own body, machines.js). It was the standard man's for everybody (78 kg, 0.62 m2),
   so a 165 kg frame flew as far as a man. A man in fighting order is heavier than 78 kg with his kit on him, and the same
   burst moves him a little less than it did. Off (S.blastBodyModel.on false): the standard man for everybody, as before.
   A point asked about (devices.js judging a throw: no unit) is the standard man. */
const BBM=S.blastBodyModel||(S.blastBodyModel={on:true});
function windBody(sim     ,u     ){
 if(!BBM.on||!u||u.vehicle||!sim||!sim.bodyOf||!sim.locoMass||typeof u.id!=='number'||sim.units[u.id]!==u)return THROW.body;
 const b=sim.bodyOf(u),bx=b&&b.box,m=sim.locoMass(u);
 if(!bx||!(m>0))return THROW.body;
 return{area:THROW.body.area*(bx.z||1)*(bx.w||1),mass:m};
}
/* What one burst does to one body, before anything is decided about it. Exposed because the
   tests check the physics rather than the consequences. */
P.blastEffectOn=function(u     ,p     ,shielded     ){
 const k=clamp(p.blastScale||1,.15,6);
 const W=chargeOf(k);
 const r=Math.max(.4,Math.hypot(u.x-p.x,u.y-p.y,(u.z||0)+ (u.posture==='prone'?.3:.9)-(p.z||.3)));
 const Z=r/CinderDMath.cbrt(W);
 const Ps=overpressure(Z);
 const i=impulse(Z,W);
 const shield=shielded?THROW.shielded:1;
 /* A man on the ground presents a fraction of the area to the wind and is already at the
    bottom of it, which is the whole reason for getting down. */
 const wb=windBody(this,u);
 const area=wb.area*(u.posture==='prone'?.35:u.posture==='crouch'?.72:1);
 const v=THROW.body.drag*area/wb.mass*i*windFraction(Ps)*shield;
 return{charge:W,range:r,scaled:Z,overpressure:Ps*shield,impulse:i*shield,velocity:v};
};

/* ---- putting him down -------------------------------------------------------------------- */

P.setup=function(){baseSetup.call(this);this.thrown=[];};

P.blast=function(p     ){
 /* The bodies are looked at BEFORE the burst is resolved, and moved after. A man who is
    killed by a shell is also thrown by it, and if the list were taken afterwards he would be
    dead by then and would stay standing exactly where he was — which is how the most violent
    event in the simulation ended up with no visible effect on anybody. */
 const k=clamp(p.blastScale||1,.15,6);
 const reach=Math.max(12,5*k*THROW.reach);
 const ground=this.heightAt?.(p.x,p.y)||0;
 const caught=[];
 for(const u of this.units){
  if(u.editorRemoved||u.pw)continue;
  if(dist(u,p)>reach)continue;
  /* The unshielded effect first: it is arithmetic, and it decides whether the ray cast that
     asks whether he was behind anything is worth paying for at all. */
  const open=this.blastEffectOn(u,p,false);
  if(open.overpressure<THROW.startle&&open.velocity<THROW.stagger)continue;
  const shielded=!!this.ray({x:p.x,y:p.y,z:ground+.8},
                            {x:u.x,y:u.y,z:(this.heightAt?.(u.x,u.y)||0)+(u.perchZ>0?u.perchZ:0)+.8});   // (Open sky 7.364: where he is, a man in the air or up on something)
  caught.push({u,e:shielded?this.blastEffectOn(u,p,true):open,wasDead:!!u.dead});
 }
 baseBlast.call(this,p);
 for(const c of caught)this.applyBlastBody(c.u,p,c.e,c.wasDead);
};

/* The consequences, in the order they happen to him. */
P.applyBlastBody=function(u     ,p     ,e     ,wasDead     ){
 const person=this.ensurePerson?.(u);
 /* A body is still a body. It is knocked over and moved by the wind like everything else that
    is standing there, and nothing that follows about hearing or concussion applies to it. */
 if(wasDead||u.dead)return this.throwBody(u,p,e,true);
 /* Living 1 (zbody.js): one of the infected has no ears that matter to it and nothing in it that throws itself flat
    because another one is coming: the startle below is fear. The wind is a push on a body like any other, and its
    balance decides what it does; a blow to the brain from the wave stops it for a moment. */
 if(u.zombie&&S.zbodyModel&&S.zbodyModel.on&&this.zBlastBody)return this.zBlastBody(u,p,e);

 /* Ears first, because that is the one almost everybody near a burst gets. A deafened man
    cannot hear a shouted order, cannot hear a contact report, and cannot hear the thing that
    is about to be behind him — the sound memory model already exists and this switches it off
    for a while. */
 if(e.overpressure>THROW.ear){
  const seconds=THROW.deafFor[0]+this.random()*(THROW.deafFor[1]-THROW.deafFor[0])*
   clamp(e.overpressure/(THROW.lung),0,1.6);
  u.deafUntil=Math.max(u.deafUntil||0,this.time+seconds);
  if(person&&!person.deafenings)person.deafenings=0;
  if(person)person.deafenings++;
 }

 /* Primary blast injury — lungs and gut, from the wave itself — is NOT added here. The base
    blast already applies a flat casualty effect inside its own radius and routes it through
    the wound model as `blast`, and ballistics.js throws the casing on top of that; a third
    helping of damage from the same detonation would be counting one burst three times. What
    this file adds is the part that had no representation at all: hearing, concussion, and
    being put on the ground. The overpressure figure is still computed and still decides how
    bad each of those is. */
 // Concussion. Well below the injury threshold and very common.
 if(e.overpressure>THROW.ear*2.2){
  const seconds=THROW.concussion[0]+this.random()*(THROW.concussion[1]-THROW.concussion[0]);
  u.stunUntil=Math.max(u.stunUntil||0,this.time+seconds*clamp(e.overpressure/THROW.lung,.4,2));
  u.suppression=1;
 }

 /* Getting down. Everything above this point was something done TO him; this is the first
    thing he does himself, and it is the reason a bombardment empties a skyline. */
 if(e.overpressure>THROW.startle&&e.velocity<THROW.stagger){
  if(!u.incapacitated&&!u.thrown){
   /* Close Quarters 2 (devices.js, deviceModel.expected): our own grenade, the call heard or the throw seen — he
      knew it was coming and when, and braces for it instead of throwing himself flat. */
   if(this.burstBrace&&this.burstBrace(u,p,e))return;
   const flat=THROW.flat[0]+this.random()*(THROW.flat[1]-THROW.flat[0]);
   u.posture='prone';u.path=[];
   u.downUntil=Math.max(u.downUntil||0,this.time+flat*clamp(e.overpressure/THROW.ear,.6,2.2));
   u.intent='Down: flat, waiting for the next one';
   u.suppression=clamp((u.suppression||0)+clamp(e.overpressure/THROW.ear,.2,1),0,1);
  }
  return;
 }
 if(e.velocity<THROW.stagger)return;

 /* Off his feet. Everything from here is the tertiary effect, and the figures it produces are
    small on purpose: this is a man being knocked down and rolled, not launched. */
 const lay=u._ph!=null&&u._ph<.3;   // (Off his feet 7.78) lying before the burst wrote him prone (placed outside a step, at once)
 u.posture='prone';
 u.path=[];
 const down=THROW.recovery[0]+this.random()*(THROW.recovery[1]-THROW.recovery[0]);
 u.downUntil=Math.max(u.downUntil||0,this.time+down*clamp(e.velocity/THROW.knockdown,.7,2.6));

 if(e.velocity<THROW.knockdown){
  u.intent='Knocked off balance by the blast';
  return;
 }
 this.throwBody(u,p,e,false,lay);
};

/* The tertiary effect on its own, so that it applies to a body as readily as to a man. */
P.throwBody=function(u     ,p     ,e     ,corpse     ,lay     ){
 if(u.thrown&&!u.thrown.held)return;                   // already in the air from another burst
 if(e.velocity<(corpse?THROW.knockdown:THROW.stagger))return;
 const person=corpse?null:this.ensurePerson?.(u);
 if(corpse)u.posture='prone';
 const bearing=CinderDMath.atan2(u.y-p.y,u.x-p.x);
 /* Directly away from the burst, with the wind's vertical component: near a ground burst the
    wave is still expanding upwards, so a man close in goes up as well as back. The elevation
    is small — a thrown man clears knee height, not a wall. */
 const elevation=clamp(.18+e.velocity*.04,.15,.45);
 const speed=e.velocity;
 /* (Off his feet 7.78) one flight for every body (P.launchBody): his feet, caught by the ground as the wind takes the rest
    of him, set him turning over toward where he is thrown, not a turn drawn from the battle's dice */
 this.launchBody(u,CinderDMath.cos(bearing)*CinderDMath.cos(elevation)*speed,CinderDMath.sin(bearing)*CinderDMath.cos(elevation)*speed,
  CinderDMath.sin(elevation)*speed,{why:'blast',from:p,lying:lay});
 if(corpse)return;
 u.intent=e.velocity>THROW.tumble?'Thrown down by the blast':'Blown off his feet';
 if(e.velocity>THROW.tumble)
  this.log?.('BLAST',(person?.name||'A soldier')+' was picked up and put down by the burst.');
};

/* ---- the short flight -------------------------------------------------------------------- */

/* A body in the air, for the fraction of a second it is in it. Ordinary ballistics, an
   inelastic landing, and a slide that friction stops. Hitting a wall on the way is the
   quaternary injury nobody talks about and it is by far the most likely way this hurts him. */
/* ---- Off his feet 7.78: one flight for every body that leaves the ground ---------------------------------------------
   Until now a blown man was a point that slid off whatever stopped it at a fixed 15 % of its speed, gave it nothing, and was
   hurt on a part the battle's dice picked. Now every body in the air (a burst's wind, a vehicle that struck him, a man who
   bowled him over, the lab's hand that let him fall or flung him) is the same flight:
     IN THE AIR    ordinary ballistics on his centre of mass, and a turn: the moment he leaves the ground his feet are held
                   by it while the rest of him goes, so he turns over toward where he is going at about his speed over the
                   height of his middle (omega = k v / l); a body let go standing still does not turn (FLY.catch).
     WHAT HE MEETS what he flies or slides into is met by the one law (contact.ts): a wall takes him, sandbags and loose
                   things are pushed, a hull lurches, a man is bowled; he comes back off it by what the meeting leaves him,
                   and the part of him that met it takes its share.
     THE LANDING   the part that lands is the part his turn has brought down: feet within 35 degrees of upright (his
                   knees give: the battle's own law for a fall onto the feet, rotors.ts, legs from 5 m/s, a frame's
                   stronger legs taking more), flat (his trunk, 5 cm of give against the ground's), or head first; then he
                   slides until the ground has his speed.
     AFTER         down for as long as the blow that threw him put him down, then up by his legs' power (locomotion.js).
   His height is the flight's own (t.z, absolute); u.z is his height over the ground while he flies, as the things' bodies
   and the drawing read it, and nought when he is down. Switched off (S.flightModel.on false), a man still flies, a point
   that slides off what stops it as before. */
const FLY=S.flightModel={on:true,
 catch:.55,              // share of his speed his caught feet turn into turning him over (EST)
 feet:.6,                // rad: within this of upright he lands on his feet
 head:2.5,               // rad: past this he lands head first
 com:.56,                // his middle's height over his stature (men-balance.js)
 slide:9,                // m/s2 the slide sheds (webbing on the ground)
 /* (the open road) a slide on a made road wears through what he wears and then his skin: wear goes with the distance slid
    under his weight (Archard's law), so his clothes last cloth m of it (EST: combat dress about as denim, holed in 0.6 s
    at 8 m/s on the Cambridge abrasion test) and past that his skin is burnt, to the worst at skin m more (EST); none
    under v m/s (a man shoved a metre or two) */
 rash:{cloth:5,skin:12,v:2},
 /* (the open road) a sliding man under gravity as a flying one is (off: he glided on over ground that fell away from him,
    as before); a vehicle in his way met as a wall is (off: he flew and slid through it, as before) */
 slideFall:true,hulls:true,
 /* (Footing 7.282) on the ground the slope pushes him down it (gravity along a surface, over the level ground: -g grad h /
    (1 + |grad h|^2)) and the ground holds him by its friction on his body, mu g cos(theta) against his way over it: slide
    (above) where nothing better is known, the ground's own where it is (steep.ts S.bodyGrip: snow by the snow law, ice,
    rock), and his own braking (t.brake, N: steep.ts, a man arresting his slide). He follows the ground down; where it falls
    away faster than he does (a crag's lip), he is in the air again by more than lip m, and lands as any flight does. Off:
    on the ground he only slows, as before. */
 slope:true,lip:.05,
 hold:{w:12},            // rad/s: the hand's spring on a man it holds, critically damped
 stats:{launched:0,landed:0,met:0,hurt:0,held:0,feet:0,flat:0,headFirst:0,over:0,ranOut:0,ko:0,rash:0,lipped:0,slopeSlid:0}
};
/* (Footing 7.282) a body on the ground for a frame: the slope's push, then the ground's friction, his braking and the snow
   he ploughs (R.drag, N per (m/s)^2) take from his speed over the ground, never past stopping him. t.pushed: the slope
   still moves him (more push than the ground and his braking can hold), so he is not stopped yet. */
function intoGround(sim     ,u     ,t     )         {
 const x=u.x,y=u.y,gx=(sim.heightAt(x+.5,y)-sim.heightAt(x-.5,y)),gy=(sim.heightAt(x,y+.5)-sim.heightAt(x,y-.5));
 return Math.abs(t.vz-gx*t.vx-gy*t.vy)/Math.sqrt(1+gx*gx+gy*gy);
}
function onSlope(sim     ,u     ,t     ,dt        ,R     ){
 const x=u.x,y=u.y,gx=(sim.heightAt(x+.5,y)-sim.heightAt(x-.5,y)),gy=(sim.heightAt(x,y+.5)-sim.heightAt(x,y-.5));
 const q=1+gx*gx+gy*gy,cos=1/Math.sqrt(q),M=sim.locoMass?sim.locoMass(u):80;
 /* (at the battle's edge he lies against it, as against a wall: the push's share out past it is held there, and he stops
    where the rest of it would not move him) */
 const W=sim.map&&sim.map.w>4?sim.map.w:0,Hm=W?sim.map.h:0;
 let ex=gx,ey=gy;
 if(W){if((x<=2.01&&gx>0)||(x>=W-2.01&&gx<0))ex=0;if((y<=2.01&&gy>0)||(y>=Hm-2.01&&gy<0))ey=0;}
 const mu=R?R.mu:FLY.slide/9.81,hold=mu*9.81*cos+(t.brake||0)/M,push=9.81*Math.sqrt(ex*ex+ey*ey)*cos;
 /* (Green light 7.354) something pulling him over the ground (t.tow, N: a canopy still full of wind, paratroopers.ts): its
    pull is with the slope's, against what holds him; held at the battle's edge as the slope's is */
 let tx=t.tow?t.tow.x/M:0,ty=t.tow?t.tow.y/M:0;
 if(W&&t.tow){if((x<=2.01&&tx<0)||(x>=W-2.01&&tx>0))tx=0;if((y<=2.01&&ty<0)||(y>=Hm-2.01&&ty>0))ty=0;}
 let vx=t.vx+(tx-9.81*ex/q)*dt,vy=t.vy+(ty-9.81*ey/q)*dt;
 const vn=vx*gx+vy*gy,vs=Math.sqrt(vx*vx+vy*vy+vn*vn);
 const dec=hold+(R&&R.drag?R.drag*vs*vs/M:0),k=vs>1e-9?Math.max(0,1-dec*dt/vs):0;
 t.vx=vx*k;t.vy=vy*k;
 /* he follows the ground: his height's rate is the ground's along his way */
 t.vz=gx*t.vx+gy*t.vy;
 t.pushed=push>hold+1e-6||Math.sqrt(tx*tx+ty*ty)>hold+1e-6;
 if(t.pushed&&vs>1)FLY.stats.slopeSlid++;
}
/* A body leaves the ground (or a held one is let go) with this velocity. o: {why, spin (rad/s; else from his caught
   feet), held, lift (m he starts above the ground), z (m: the height he starts at, where he is up on something: a bridge's
   deck)}. Already in the air, the new push adds to his flight. */
P.launchBody=function(u     ,vx     ,vy     ,vz     ,o     ){
 o=o||{};
 if(!u||u.vehicle||u.editorRemoved)return false;
 const g=this.heightAt?.(u.x,u.y)||0;
 if(!this.thrown)this.thrown=[];
 if(u.thrown){const t=u.thrown;t.vx+=vx;t.vy+=vy;t.vz+=vz;if(o.held!=null)t.held=!!o.held;if(o.spin!=null)t.spin=(t.spin||0)+o.spin;t.landed=false;if(!this.thrown.includes(u))this.thrown.push(u);return true;}
 const vh=Math.hypot(vx,vy),b=this.bodyOf?this.bodyOf(u):null,H=b&&b.stature?b.stature:1.75;
 const spin=o.spin!=null?o.spin:FLY.on&&!o.held?FLY.catch*vh/(.56*H):0;
 this.thrown.push(u);
 /* lying when it took him (a man already down) he starts on his back; one it put out of the fight in the same moment was
    still in the posture his fall starts from (bodies.js: that fall has only begun) */
 const B=u.body,fresh=!u.alive&&B&&B.born!=null&&this.time-B.born<(B.duration||.5);
 const lying=o.lying!=null?!!o.lying:fresh?B.startPosture==='prone':u.alive?u._ph!=null&&u._ph<.3:true;
 u.thrown={vx,vy,vz,spin,pitch:lying?1.4:0,z:o.z!=null?o.z:g+(o.lift!=null?o.lift:.05),at:this.time,from:{x:u.x,y:u.y},peak:Math.hypot(vh,vz),
  held:!!o.held,why:o.why||'',landed:false,landedAt:null,landedOn:null,hx:null,hy:null,hz:null,fromV:null,slid:0};
 u.z=u.thrown.z-g;
 FLY.stats.launched++;
 return true;
};
/* The lab's hand (the god hand): it takes a man and holds him in the air with his chest at (x, y, z), or lets him go with
   the velocity it had (P.handRelease). While held he is a body in the air on the hand's spring, his feet off the ground;
   let go, he is any flight. */
P.handHold=function(u     ,x     ,y     ,z     ){
 if(!u||u.vehicle||u.editorRemoved)return false;
 if(!u.thrown||!u.thrown.held){this.launchBody(u,0,0,0,{held:true,why:'hand',spin:0,lift:.05});FLY.stats.held++;}
 const t=u.thrown;t.held=true;t.landed=false;t.hx=x;t.hy=y;t.hz=z;u.path=[];
 return true;
};
P.handRelease=function(u     ,vx     ,vy     ,vz     ){
 const t=u&&u.thrown;if(!t||!t.held)return false;
 t.held=false;t.vx=vx||0;t.vy=vy||0;t.vz=vz||0;
 /* flung: the hand had him by the chest, so his top went with it and his legs trail: he turns as the hand swung him */
 const vh=Math.hypot(t.vx,t.vy),b=this.bodyOf?this.bodyOf(u):null,H=b&&b.stature?b.stature:1.75;
 t.spin=FLY.catch*.5*vh/(.56*H);
 return true;
};
const wrapPi=(a     )=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI;};
function landHurt(sim     ,u     ,t     ,vz     ,force      ){
 const p=Math.abs(wrapPi(t.pitch||0)),part=force||(p<FLY.feet?'feet':p>FLY.head?'head':'trunk');
 t.landedOn=part;FLY.stats[part==='feet'?'feet':part==='head'?'headFirst':'flat']++;
 /* the battle's one law for a body meeting the ground (rotors.ts S.fallModel, from the paratroopers' hard landing): the
    part that meets it first takes (s - 4) / 6 past 5 m/s, at the speed it feels by how strong he is (a frame's take what
    a man's cannot). Flat ground spreads a landing over his back or side as his legs spread one on his feet; what is
    smaller than he is (a crate's edge, a fist) is met by the energy it puts into him instead (contact.ts, things.ts). */
 const F=S.fallModel||{safe:5,first:[4,6,1.6]},b=sim.bodyOf?sim.bodyOf(u):null;
 const k=Math.sqrt(Math.max(.3,b&&b.strength?b.strength.index:1)),s=vz/k,region=part==='feet'?'legs':part==='head'?'brain':'chest';
 /* head first: out or not by how fast the ground turns his head, the melee's own law for a blow (melee-contact.js) */
 let ctx=null;const MK=S.meleeModel&&S.meleeModel.knockout;
 if(part==='head'&&!u.mech&&MK&&sim.meleeKnockout&&vz>0){const r=sim.meleeKnockout(u,{mu:MK.head,v:vz,cosT:1},0);ctx={ko:r.ko,alpha:Math.round(r.alpha)};if(r.ko)FLY.stats.ko++;}
 if((s>=F.safe||(ctx&&ctx.ko))&&sim.addWound){
  const sev=clamp((s-F.first[0])/F.first[1],.1,F.first[2]),E=vz*vz*(part==='feet'?22:18);
  if(ctx&&sim.woundWith)sim.woundWith(u,ctx,region,sev,'blunt',E,null);else sim.addWound(u,region,sev,'blunt',E,null);
  FLY.stats.hurt++;
 }
 return part;
}
/* (Long way down) the same law for a part of a man meeting the ground at a speed where he is not in flight here: a man
   landing under a canopy who goes over (paratroopers.ts). part: 'feet', 'trunk' or 'head'. */
P.bodyMeets=function(u     ,v        ,part        ){return landHurt(this,u,u.thrown||{pitch:0},v,part);};
P.stepThrownBodies=function(dt     ){
 if(!this.thrown||!this.thrown.length)return;
 const still=[],C=root.CinderContact;
 for(const u of this.thrown){
  const t=u.thrown;
  if(!t){u.z=0;continue;}
  /* (the open road) the ground at his level: a bridge's deck under him when he is up on it (decks.ts), else the ground */
  const ground=(this.groundAtLevel?this.groundAtLevel(u.x,u.y,t.z==null?undefined:t.z):this.heightAt?.(u.x,u.y))||0;
  if(t.z==null)t.z=(u.z||0)>ground+.01?u.z:ground+(u.z||0);   // a flight handed over without its own height (ejection.ts)
  if(t.pitch==null)t.pitch=0;
  const b=this.bodyOf?this.bodyOf(u):null,H=b&&b.stature?b.stature:1.75;
  if(t.held){
   /* on the hand's spring at his chest, critically damped: it brings him where the hand is with no swing left over */
   const w=FLY.hold.w,cz=t.z+.72*H;
   const ax=w*w*((t.hx??u.x)-u.x)-2*w*t.vx,ay=w*w*((t.hy??u.y)-u.y)-2*w*t.vy,az=w*w*((t.hz??cz)-cz)-2*w*t.vz;
   t.vx+=ax*dt;t.vy+=ay*dt;t.vz+=az*dt;
   t.pitch*=Math.max(0,1-6*dt);t.spin=0;
  }else if(!t.landed||FLY.slideFall)t.vz-=9.81*dt;   // (the open road) landed and sliding too: he follows the ground down and it sheds his way (he glided on over ground that fell away)
  let nx=u.x+t.vx*dt,ny=u.y+t.vy*dt;
  /* (Footing 7.282) the battle's ground ends at its map's edge (a walker is kept 2 m inside it: operations.ts blocked); a
     body flying or sliding there stops at it, its way out taken off, rather than fall off the ground the battle has */
  if(FLY.slope&&this.map&&this.map.w>4){
   const W=this.map.w,Hm=this.map.h;
   if(nx<2||nx>W-2){nx=nx<2?2:W-2;t.vx=0;}
   if(ny<2||ny>Hm-2){ny=ny<2?2:Hm-2;t.vy=0;}
  }
  if(FLY.on&&C&&C.meet&&this.contactBox&&!t.held){
   const hit=this.contactBox(nx,ny,.25);
   if(hit){
    const vn=-(t.vx*hit.nx+t.vy*hit.ny);
    if(vn>.3){
     /* into something: met by the one law, at the height of his middle over the ground he is above */
     const zrel=clamp(t.z-ground+.56*H*Math.abs(Math.cos(t.pitch)),.1,H);
     const r=C.meet(this,u,hit,vn,zrel,'thrown into '+(hit.o.label||'it'));
     const M=this.locoMass?this.locoMass(u):80,J=r?r.J:(1.25*M*vn);
     t.vx+=hit.nx*J/M;t.vy+=hit.ny*J/M;FLY.stats.met++;
    }else{u.x=nx;u.y=ny;}
   }else{
    /* (the open road) a vehicle in his way at his height: he meets it by the same law, at his way into its face less its
       own (contact.ts contactHull: not the one he has just been thrown from) */
    const hh=FLY.hulls&&this.contactHull?this.contactHull(nx,ny,.25,t.z,t.fromV!=null&&this.time-t.at<.5?t.fromV:null):null;
    const vn=hh?-(t.vx-hh.vx)*hh.nx-(t.vy-hh.vy)*hh.ny:0;
    if(hh&&vn>.3){
     const zrel=clamp(t.z-hh.g0+.56*H*Math.abs(Math.cos(t.pitch)),.1,H);
     const r=C.meet(this,u,hh,vn,zrel,'thrown into the '+hh.name);
     const M=this.locoMass?this.locoMass(u):80,J=r?r.J:(1.25*M*vn);
     t.vx+=hh.nx*J/M;t.vy+=hh.ny*J/M;FLY.stats.met++;
    }else{u.x=nx;u.y=ny;}
   }
  }else if(t.held||!this.blocked(nx,ny,.25)){u.x=nx;u.y=ny;}
  else{const into=Math.hypot(t.vx,t.vy);this.blastImpact(u,into,'struck cover');t.vx*=-.15;t.vy*=-.15;}
  t.z+=t.vz*dt;t.pitch=(t.pitch||0)+(t.spin||0)*dt;
  const g2=(this.groundAtLevel?this.groundAtLevel(u.x,u.y,t.z):this.heightAt?.(u.x,u.y))||0;
  if(t.z<=g2){
   t.z=g2;
   if(t.held)t.vz=Math.max(0,t.vz);
   else{
    if(!t.landed){
     /* the landing: the part his turn brought down takes it */
     /* (Footing 7.282) the speed he meets it at is his speed into it, along its normal: on a slope, a body coming down it
        as it falls meets it gently (on the level, his fall's own speed, as before) */
     const vz=FLY.slope&&this.heightAt?intoGround(this,u,t):Math.abs(t.vz);t.landed=true;t.landedAt=this.time;FLY.stats.landed++;
     if(!u.dead&&FLY.on)landHurt(this,u,t,vz);
     else if(!u.dead&&vz>1.4)this.blastImpact(u,vz,'hard landing');
     /* onto his feet with more way on him than his legs can run out (their own top speed, locomotion.js), his feet are
        caught and he goes over the way he was going: down as a man falls from his own height (the same law: nothing,
        for a man); with less, he runs it out, staggering as the balance has him (men-balance.js) */
     if(FLY.on&&!u.dead&&t.landedOn==='feet'){
      const vh=Math.hypot(t.vx,t.vy),c=this.locoCaps?this.locoCaps(u):null,v0=c&&c.v0>0?c.v0:6;
      if(vh>v0){landHurt(this,u,t,Math.sqrt(2*9.81*FLY.com*H),'trunk');t.spin=FLY.catch*vh/(FLY.com*H);FLY.stats.over++;}
      else{if(vh>.3&&this.manImpulse){const M=this.locoMass?this.locoMass(u):80;this.manImpulse(u,{x:t.vx*M,y:t.vy*M},this.time,'landing');}t.vx=0;t.vy=0;FLY.stats.ranOut++;}
     }
     t.spin*=.2;
     /* down for a moment at least after any landing he did not make on his feet */
     if(!u.dead&&t.landedOn!=='feet')u.downUntil=Math.max(u.downUntil||0,this.time+1.2+.3*vz);
    }
    t.vz=0;
    const slide=Math.hypot(t.vx,t.vy),shed=Math.max(0,1-FLY.slide*dt/Math.max(.5,slide));
    /* (Footing 7.282) the ground under him, what it holds him by, and whether it wears what he slides on */
    const R=FLY.slope&&S.bodyGrip?S.bodyGrip(this,u,t):null;
    /* (the open road) how far he has slid on a made road, fast enough to wear (Footing 7.282: or on rock and scree) */
    if(FLY.rash&&!u.dead&&slide>FLY.rash.v&&(R&&R.rash||this.onRoad&&this.onRoad(u.x,u.y)))t.slid=(t.slid||0)+slide*dt;
    if(FLY.slope&&this.heightAt)onSlope(this,u,t,dt,R);
    else{t.vx*=shed;t.vy*=shed;}
   }
  }
  /* (Footing 7.282) on the ground still, unless it fell away from under him by more than a lip: off a crag's edge he flies */
  else if(FLY.slope&&t.landed&&!t.held&&t.z-g2>FLY.lip){t.landed=false;t.lipped=(t.lipped||0)+1;FLY.stats.lipped++;}
  u.z=t.z-g2;
  if(!t.held&&t.landed&&Math.hypot(t.vx,t.vy)<.35&&!(FLY.slope&&t.pushed)){
   /* (the open road) stopped: the friction burns of the slide, past what his clothes took, on the limbs he slid on */
   if(FLY.rash&&t.slid>FLY.rash.cloth&&!u.dead&&this.addWound){
    const s=clamp((t.slid-FLY.rash.cloth)/FLY.rash.skin,.05,1);
    this.addWound(u,'legs',s,'burn',0,null);this.addWound(u,'arms',s*.8,'burn',0,null);FLY.stats.rash++;
   }
   u.z=0;u.thrown=null;
   if(t.landedOn==='feet'&&!u.dead){u.posture='stand';}else u.posture='prone';
   continue;
  }
  still.push(u);
 }
 this.thrown=still;
};


/* Blunt trauma from being put into the ground or a wall. Energy from the impact speed and an
   effective mass of the part that arrives first; routed through the ordinary wound model so a
   blast casualty is treated, dragged and evacuated like any other. */
P.blastImpact=function(u     ,speed     ,how     ){
 if(speed<THROW.injurious*.55||u.dead)return;
 const over=(speed-THROW.injurious*.55)/THROW.injurious;
 const region=this.random()<.34?'brain':this.random()<.5?'chest':this.random()<.6?'arms':'legs';
 const severity=clamp(over*(region==='brain'?1.5:1.1),.1,2);
 if(this.addWound)this.addWound(u,region,severity,'blunt',speed*speed*18,null);
 u.stunUntil=Math.max(u.stunUntil||0,this.time+2+speed);
 u.intent='Down: '+how;
};

/* ---- being down -------------------------------------------------------------------------- */

/* A man on his back after a burst is not simply slower. He does not move, he does not shoot,
   and for as long as the concussion lasts he does not think clearly either — which in this
   simulation means he does not act on what he can see. */
P.movementFactor=function(u     ){
 const base=baseMovement?baseMovement.call(this,u):1;
 if(!u||u.dead)return base;
 if(u.thrown)return 0;
 if(u.downUntil&&this.time<u.downUntil)return 0;
 if(u.stunUntil&&this.time<u.stunUntil)return base*.45;
 return base;
};

P.thinkUnit=function(u     ){
 if(u&&!u.dead&&!u.incapacitated){
  /* Deafness first, and unconditionally: a man who is also on the ground is still deaf, and
     putting this after the early return meant the one state that lasts for minutes only
     applied to men who happened to be standing up. */
  if(u.deafUntil&&this.time<u.deafUntil&&u.memory&&u.memory.source==='sound')u.memory=null;
  if(u.thrown||(u.downUntil&&this.time<u.downUntil)){
   u.path=[];u.posture='prone';
   if(!u.intent||!u.intent.startsWith('Down'))u.intent=u.thrown?'In the air':'Down: getting up';
   return;
  }
  if(u.stunUntil&&this.time<u.stunUntil){
   /* Concussed. He is upright and armed and he is not taking anything in — his own
      observation stops, though he still has whatever the section last told him. */
   u.seen=[];
   u.intent='Concussed: no useful observation';
   baseThink.call(this,u);
   u.seen=[];
   return;
  }
 }
 baseThink.call(this,u);
};

/* A man on his back does not shoot. He is not holding fire — his weapon is not where his
   hands are — so this is a refusal rather than a change to his rules of engagement, which
   would be undone by the next thing that sets them. */
P.shoot=function(u     ,target     ){
 if(u&&!u.vehicle&&(u.thrown||(u.downUntil&&this.time<u.downUntil)))return;
 return baseShoot.call(this,u,target);
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 this.stepThrownBodies(dt);
};

if(typeof module!=='undefined'&&module.exports)module.exports=THROW;
})(typeof globalThis!=='undefined'?globalThis:this);
