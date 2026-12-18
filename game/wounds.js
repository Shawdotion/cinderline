/* GENERATED from src/wounds.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Combat model 0.4. Explicit game approximations, not a medical prediction engine. */
(function(){const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;const setup=P.setup,step=P.step,think=P.thinkUnit,move=P.movementFactor,shoot=P.shoot;
const ammunition     ={RIFLE:{mass:.004,velocity:900,interval:.32,spread:1.3,range:90},MG:{mass:.0095,velocity:800,interval:.1,spread:2,range:100},MARKSMAN:{mass:.0095,velocity:830,interval:1.4,spread:.45,range:110},SCOUT:{mass:.004,velocity:850,interval:.3,spread:1.5,range:75},MEDIC:{mass:.004,velocity:820,interval:.4,spread:1.7,range:65},ENGINEER:{mass:.004,velocity:820,interval:.32,spread:1.6,range:65},AT:{mass:1,velocity:110,interval:9,spread:1,range:95}};
P.setup=function(){setup.call(this);this.casualtyStats={wounded:0,incapacitated:0,killed:0,treated:0,hitZones:{}};for(const u of this.units){u.vitals={blood:1,bleed:0,shock:0,brain:0,chest:0,abdomen:0,arms:0,legs:0};u.wounds=[];u.dead=false;u.incapacitated=false;u.medical=6;u.reactionUntil=0;}};
P.weaponSpec=function(u     ){const a=ammunition[u.weapon]||ammunition.RIFLE;return{range:a.range,speed:a.velocity,energy:.5*a.mass*a.velocity*a.velocity,interval:a.interval,spread:a.spread,move:u.weapon==='SCOUT'?1.15:u.weapon==='MG'?.86:1};};
/* What a round loses going through a thing (J): how much of it the round goes through, times what a metre of its
   material takes; both are the material's (materials.js, Seed 7.1). A tree is as thick as it is (trees.js): its trunk,
   a log or a stump is solid timber through its whole width, where a wall of wood is planks. Canvas is canvas
   (field-medicine.js). */
P.materialResistance=function(o     ,p     ,hit     ){
 const m=CinderMaterials.of(o);
 return CinderMaterials.through(o,m,hit)*CinderMaterials.perMetre(m);
};
/* The materials model's switch, where the proof and the menus look for a model's switch: the same object as
   CinderMaterials.model, so turning S.materialsModel.on off turns off what the rules read. */
S.materialsModel=CinderMaterials.model;
/* Bodies (physique.js, S.bodySizeModel): his own body's boxes — heights by his stature, breadth and depth by his build,
   the head a little with stature; lying, along him by his stature and its thickness by his girth. The standard man's
   factors are all 1, so with the switch off every box is the box it was. */
const BOX1={z:1,w:1,d:1,head:1};
/* Square 7.69 (S.turnedBodyModel): a man's hit boxes turn with him. Each part was a box turned to his facing and then
   handed over as the box square to the map that holds it (w = |cos a| length + |sin a| width), so a man facing 45 degrees
   off the map's axes had a head 0.33 m across, not 0.23, and to a round along his facing 0.46 m: in four test battles
   the rounds that passed men saw heads and chests 9-17% wider than they are, one in ten 26-57% wider. A part is now its
   own length and width with his facing as its yaw, and the round's line is turned into it (sim.js segmentTurned, Boxes
   that turn 7.65). A reader that wants the square-to-the-map footprint asks CinderSim.boxHalfX / boxHalfY. Off, as 7.68
   (the yaw 0, which segmentBox reads as not turned). */
const TURN=S.turnedBodyModel||(S.turnedBodyModel={on:true});
P.bodyVolumes=function(u     ){/* (Flesh and bone) off his feet he is met where his body is (flesh-men.ts) */if(u._solid===2&&this.fleshVolumes){const V=this.fleshVolumes(u);if(V)return V;}const c=CinderDMath.cos(u.angle),s=CinderDMath.sin(u.angle),volumes       =[],B=this.bodyBox?this.bodyBox(u):BOX1,lying=u.posture==='prone';const add=(region     ,forward     ,side     ,length     ,width     ,z     ,h     )=>{const hd=region==='brain',fa=lying?B.z:hd?B.head:B.d,la=hd?B.head:lying?B.z:B.d,sa=hd?B.head:B.w,za=lying?(hd?B.head:B.d):B.z;forward*=fa;length*=la;side*=sa;width*=sa;z*=za;h*=za;volumes.push(TURN.on===true?{region,x:u.x+c*forward-s*side,y:u.y+s*forward+c*side,w:length,d:width,z,h,yaw:+u.angle||0,yc:c,ys:s}:{region,x:u.x+c*forward-s*side,y:u.y+s*forward+c*side,w:Math.abs(c)*length+Math.abs(s)*width,d:Math.abs(s)*length+Math.abs(c)*width,z,h,yaw:0,yc:1,ys:0});};if(lying){add('brain',.62,0,.25,.25,.18,.27);add('chest',.23,0,.5,.36,.1,.32);add('abdomen',-.18,0,.32,.31,.1,.28);for(const side of [-.12,.12])add('legs',-.62,side,.58,.15,.04,.2);for(const side of [-.25,.25])add('arms',.27,side,.45,.14,.08,.2);}else{const f=u.posture==='crouch'?.7:1;add('brain',0,0,.23,.23,1.51*f,.29*f);add('chest',0,0,.28,.36,.96*f,.55*f);add('abdomen',0,0,.27,.32,.64*f,.32*f);for(const side of [-.265,.265])add('arms',.02,side,.16,.14,.85*f,.58*f);for(const side of [-.105,.105])add('legs',0,side,.2,.15,0,.64*f);}return volumes;};
P.hitRegion=function(u     ,p     ){if(p.hitRegion)return p.hitRegion;const h=(u.posture==='prone'?.65:u.posture==='crouch'?1.25:1.8)*(this.bodyK?this.bodyK(u):1),f=clamp(p.z/h,0,1),side=Math.abs((p.x-u.x)*CinderDMath.sin(u.angle)-(p.y-u.y)*CinderDMath.cos(u.angle));if(f>.84)return'brain';if(f>.55)return side>.18?'arms':'chest';if(f>.35)return'abdomen';return'legs';};
P.incapacitate=function(u     ,dead     ,reason     ){if(u.dead)return;if(dead){u.dead=true;u.incapacitated=false;this.casualtyStats.killed++;}else if(!u.incapacitated){u.incapacitated=true;this.casualtyStats.incapacitated++;}else return;u.alive=false;u.path=[];u.seen=[];u.intent=dead?'Killed: '+reason:'Incapacitated: '+reason;u.posture='prone';this.log((dead?'KIA / ':'WIA / ')+(u.person?.name||u.squad),reason);for(const v of this.units)if(v.alive&&v.team===u.team&&dist(v,u)<14)v.morale=Math.max(.1,v.morale-.12);};
P.evaluateVitals=function(u     ){const v=u.vitals;if(v.brain>=.85||v.chest>=1.45||v.blood<=.38){this.incapacitate(u,true,v.blood<=.38?'critical blood loss':'catastrophic vital injury');return;}if(v.brain>.35||v.chest>.7||v.shock>.92||v.blood<.64||v.legs>1.35)this.incapacitate(u,false,v.blood<.64?'blood loss':v.legs>1.35?'unable to stand':'severe trauma');u.hp=Math.round(100*clamp(Math.min(v.blood,1-v.shock*.55,1-v.chest*.65),0,1));};
/* (Which side 7.238) Which side of him a point is on, 'L' or 'R'. His left in this world is (sin a, -cos a) (x east, y south:
   Right-handed 7.234), so a point's offset along it is positive on his left. The one rule for the side a round met him on:
   the wound's side (an arm or a leg: injuries.ts readWound), and what the page draws of it (gore-fx.ts, the flinch). */
P.sideOn=function(u     ,x        ,y        ){const a=u.angle||0;return(x-u.x)*CinderDMath.sin(a)-(y-u.y)*CinderDMath.cos(a)>=0?'L':'R';};
P.applyProjectileHit=function(u     ,p     ){if(u.dead)return;const region=this.hitRegion(u,p),energy=Math.max(0,p.energy),deposited=energy*(({brain:.72,chest:.6,abdomen:.55,arms:.24,legs:.3}       )[region]),severity=clamp(deposited/900,0,2);
 /* (Which side 7.238) a round that wounds an arm or a leg wounds the one on the side it met him, its point against his
    facing, named to the wound as a blow the contact model places names its side (seam 1, this._woundCtx). It had been a
    coin tossed in injuries.ts: a round through his right arm as it is drawn broke his left half the time. */
 const X=this._woundCtx;
 if((region==='arms'||region==='legs')&&p.x!=null&&p.y!=null&&!(X&&X.side)){
  this._woundCtx=Object.assign({},X,{side:this.sideOn(u,p.x,p.y)});
  try{this.addWound(u,region,severity,'projectile',energy,p.owner);}finally{this._woundCtx=X||null;}
  return;}
 this.addWound(u,region,severity,'projectile',energy,p.owner);};
/* (The arena 7.189) a wound remembers who made it: the round's owner, the shooter's id; null when it names nobody (a fall, a
   fire, a wreck, or the -1 the battle gives a cook-off or a grenade with no man behind it), for any record of a fight that
   asks who hit whom */
P.addWound=function(u     ,region     ,severity     ,cause     ,energy=0,owner=null){if(u.dead)return;const v=u.vitals;if(!u.wounds.length)this.casualtyStats.wounded++;this.casualtyStats.hitZones[region]=(this.casualtyStats.hitZones[region]||0)+1;v[region]+=severity;const bleed=severity*(({brain:.002,chest:.008,abdomen:.007,arms:.003,legs:.005}       )[region]);v.bleed+=bleed;v.shock=clamp(v.shock+severity*(region==='arms'?.25:.55),0,1.5);u.wounds.push({region,severity,bleed,treated:false,cause,energy:Math.round(energy),time:this.time,by:owner!=null&&owner!==-1&&this.entity(owner)?owner:null});/* Seam 1 (melee.md §8, §4.8): a blow the contact model placed (P.woundWith, melee-contact.js) leaves its mechanism on the record; else nothing. */if(this._woundCtx){const X=this._woundCtx,w=u.wounds[u.wounds.length-1];w.mech=X.mech;w.part=X.part;w.depth=X.depth;w.force=X.force;w.obj=X.obj;if(X.entry)w.entry=X.entry;}u.lastHit={region,energy:Math.round(energy),severity,time:this.time};u.reactionUntil=this.time+.5+severity*.3;u.suppression=clamp(u.suppression+.6,0,1);u.commitUntil=0;u.path=[];this.evaluateVitals(u);if(!u.alive&&this.entity(owner))this.entity(owner).kills++;};
P.damage=function(u     ,n     ,owner     ){if(u.dead)return;const region=n>85?'chest':n>40?'abdomen':'legs';this.addWound(u,region,n/85,'blast',0,owner);};
P.movementFactor=function(u     ){return move.call(this,u)*clamp(1-u.vitals.legs*.65,.08,1)*clamp(u.vitals.blood,.3,1);};
P.shoot=function(u     ,target     ){if(u.vitals&&(u.incapacitated||u.dead||this.time<u.reactionUntil))return;const original=u.fatigue;if(u.vitals)u.fatigue=clamp(u.fatigue+u.vitals.arms*.5+u.vitals.shock*.25,0,1);shoot.call(this,u,target);u.fatigue=original;};
P.thinkUnit=function(u     ){if(u.dead||u.incapacitated)return;if(this.time<u.reactionUntil){u.path=[];u.intent='Hit reaction: unable to fire or advance';return;}
 /* Casualty care used to live here as a five-second kneel that only happened when the medic
    could see no enemy at all. It is now a system of its own in medical.js — vessel-dependent
    bleeding, four tiers of control, and dragging men to where they can be worked on — so this
    layer just passes the tick along. */
 if(this.casualtyCare&&this.casualtyCare(u))return;
 think.call(this,u);
 // A threatened soldier establishes a firing position rather than walking and shooting indefinitely.
 if(u.seen.length&&u.suppression>.2&&u.weapon==='MG'){u.path=[];u.intent='Braced automatic fire / suppressing contact';u.commitUntil=this.time+1.5;}
};
/* A man who has left the field — walked off it, carried off it, lifted out — is in the evacuation chain behind it, and what happens to him there is the campaign's to decide (it rolls for died-of-wounds). Bleeding him out on a field he is no longer on recorded men carried to safety as killed. */
/* Nothing wrong with him (Weight 6.1, Physio P0): no blood lost and none going, no shock, nothing in the vitals
   evaluateVitals reads, no wound, his hp where it puts a whole man, and not down. For him the drain below leaves the
   blood at 1 and the shock at 0, and evaluateVitals finds nothing and writes back the hp that is there, so the step
   passes him over: the same battle, without re-judging every whole man on the field every step. injuries.js adds
   his injury record; the hurt set of the body clock is this test kept as a list. */
P.bodyCalm=function(u     ){const v=u.vitals;return v.bleed===0&&v.blood===1&&v.shock===0&&v.brain===0&&v.chest===0&&v.legs===0&&u.hp===100&&!u.incapacitated&&!(u.wounds&&u.wounds.length);};
P.step=function(dt     ){if(this.result)return;const calm=dt>=0&&dt<Infinity;for(const u of this.units){if(u.dead||u.editorRemoved&&(u.withdrawnOff||u.extracted||u.lifted))continue;if(calm&&this.bodyCalm(u))continue;const v=u.vitals;v.blood=Math.max(0,v.blood-v.bleed*dt);v.shock=Math.max(0,v.shock-dt*.007);this.evaluateVitals(u);}step.call(this,dt);};
})();
