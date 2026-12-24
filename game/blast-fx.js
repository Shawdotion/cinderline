/* GENERATED from src/blast-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What a detonation looks like.

   The old burst was one radial gradient that grew for a second and vanished. Everything that
   makes an explosion read as an explosion was missing, and no amount of making that gradient
   bigger or brighter was going to fix it, because size is not the thing the eye is reading.
   What it reads is the SEQUENCE, and the sequence has a fixed order and wildly different time
   constants:

     0–40 ms    the flash. Brighter than the scene, and over before you have registered it.
     0–120 ms   the shock ring on the ground, moving faster than anything else on screen.
     40–400 ms  the fireball: expands, goes from white through yellow and orange to a dirty
                red, and is swallowed by its own smoke rather than fading out.
     0.1–2 s    ejecta. Earth, masonry and fragments on real ballistic arcs, which land.
     0.3–2 s    the dust ring rolling outward along the ground.
     1–14 s     the column, rising and leaning over downwind, thinning as it climbs.
     permanent  the scorch.

   Nothing here touches the simulation. Particles live in this module, are driven by frame
   time rather than by simulation steps, and draw from their own random stream so that turning
   the effects off cannot change a battle. The scorch marks are the battle's (ground-marks.js,
   One way 7.247; they were laid here, on the simulation, like blood): this file draws them.

   Physics is deliberately cheap — constant gravity, one bounce, linear drag — because these
   are forty particles seen from two hundred metres in an isometric projection, and a real
   drag integration would cost more and look identical. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;

const G=9.81;
const MAX_PARTICLES=6000;      // (Bursts) a stonk's streamers each lay a trail of dust: this is the ceiling for all of them

/* Presentation randomness, isolated from combat randomness in the same way blood is. */
let prSeed=1;
function pr(){prSeed=(Math.imul(prSeed,1664525)+1013904223)>>>0;return prSeed/4294967296;}
function rng(a     ,b     ){return a+pr()*(b-a);}

/* Live particles. Flat arrays of plain objects; `kind` selects the draw path. */
let parts       =[];
/* The page builds its simulation before this file is parsed, so the first simulation of a
   session never runs the setup hook below. Everything that reads the simulation goes through
   here instead of through a reference captured at load. */
let simRef     =null;
function live(){return simRef||(window.cinderline&&window.cinderline.sim)||null;}
let shake={amp:0,at:0,seed:0};

/* Effect time, not wall-clock. Advanced by updateBlastFX and therefore stopped by the pause
   and scaled by the speed control: pausing a battle has to stop the smoke as well, or the
   field is clear again the moment you resume. */
let T=0;

function push(p     ){if(parts.length<MAX_PARTICLES)parts.push(p);}

/* ---- spawning ------------------------------------------------------------------------------

   `k` is the simulation's own blast scale: about 0.35 for a grenade, 1 for a light mortar
   bomb, 2.5 for a 120 mm, 4 for a heavy gun shell. Everything below scales off it, and the
   exponents are chosen so that a shell is obviously bigger than a grenade without a shell
   filling the screen — real burst radius goes roughly as the cube root of charge mass, and
   the visible cloud grows faster than that. */
/* (One way 7.247) watched at the battle's outlet (outlet.js), as each burst ends: it was a wrapper of the battle's blast */
if(S.outlet)S.outlet.watch('blast',{after(sim     ,a     ,r     ,_     ,threw     ){if(!threw&&a[0])spawnBlastFX(sim,a[0]);}});

/* (Already fought 7.407) What the battle made of this burst: its own record (burst.ts), the crater it dug (craters.ts), each the one
   made here and now. Looked for back through the list, and to the millisecond and the millimetre: where the battle is fought on
   another core the page is told of a step's bursts once all of that step is laid, and where it is read from a file its figures are
   as the file has them. */
function madeBy(sim     ,L     ,p     ){
 if(L)for(let i=L.length-1;i>=0&&sim.time-L[i].at<.002;i--)if(Math.abs(L[i].x-p.x)<.002&&Math.abs(L[i].y-p.y)<.002)return L[i];
 return null;
}
function spawnBlastFX(sim     ,p     ){
 simRef=sim;
 // A burst with no position is a caller bug; drawing NaN kills the whole frame, so refuse it.
 if(!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
 const k=clamp(p.blastScale||1,.2,5);
 const ground=(sim.heightAt?.(p.x,p.y)||0);
 const z=(p.z==null?ground+.4:p.z);
 // Seed from where and when, so the same burst in a replay throws its debris the same way.
 prSeed=(Math.imul(Math.round(p.x*97)^Math.round(p.y*61)^Math.round(sim.time*30),2654435761)^0xb5297a4d)>>>0||1;

 const wind=sim.wind||{x:0,y:0,speed:0};
 /* (Sparks) A picture drawn between the battle's steps is a step behind it (draw-tween.ts), and the round that makes this burst is still
    seen on its way: its fire and dust wait for that picture, where they stood alight ahead of the round that lit them */
 const TW=(window       ).CinderTween,now=T+(TW&&TW.valid?TW.step||0:0);
 /* (Bursts) The burst as the battle has it (burst.ts): its own fireball, skirt, earth and cloud, drawn from its figures.
    The cloud that lingers is the battle's (the smoke field and the smoke aloft); here is its first second or two. */
 const bl=madeBy(sim,sim.bursts,p);
 if(bl){spawnBurst(sim,bl,wind,now);return;}
 /* (Incoming 7.264) The crater this burst dug, if it dug one (craters.js: laid in the same burst, before this watch is
    called): its earth is what is thrown, as much as it dug, on the way the round was going, the colour of what it burst
    in; and the dust is that ground's. With none (a burst in the air, on a floor, a grenade's scrape), as before. */
 const dug=madeBy(sim,sim.craters,p);
 const earth=dug?earthOf(dug):null;

 /* The flash. Short enough that at 60 Hz it is two or three frames, which is correct: a
    detonation is over long before the fireball is. */
 push({kind:'flash',x:p.x,y:p.y,z,born:now,life:.045+k*.03,r:1.1*k+.6});

 /* The shock ring: a thin, fast, almost white disc on the ground. This is the single cheapest
    thing that makes a burst read as violent rather than as a puff of smoke. */
 push({kind:'shock',x:p.x,y:p.y,z:ground+.05,born:now,life:.13+k*.05,r0:.3,r1:5.5*Math.pow(k,.7)+2});

 /* The fireball. One core plus a few lobes, because a real one is not a sphere: the casing
    and the ground break it up and it goes further in some directions than others. */
 push({kind:'fire',x:p.x,y:p.y,z:z+.25*k,born:now,life:.24+k*.20,r0:.45*k+.2,r1:1.9*k+.7,core:1});
 const lobes=2+Math.round(k);
 for(let i=0;i<lobes;i++){
  const a=pr()*Math.PI*2,d=rng(.2,.9)*k;
  push({kind:'fire',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,z:z+rng(.1,1.1)*k,
   born:now+rng(0,.05),life:.18+k*.16,r0:.25*k,r1:rng(.8,1.5)*k+.4,core:0});
 }

 /* The dust ring rolling outward along the ground. Slower than the shock, lower and dirtier,
    and it is what sells the burst as having happened ON something. */
 push({kind:'dust',x:p.x,y:p.y,z:ground+.15,born:now,life:1.1+k*.5,r0:.5*k,r1:3.6*Math.pow(k,.75)+1.4,
  wx:wind.x,wy:wind.y,col:earth?earth.dust:null});

 /* The column. Puffs with their own rise rate, drifting downwind, expanding as they climb and
    thinning as they expand. Heavier charges throw more of it and throw it higher. */
 const puffs=Math.round(6+k*5);
 for(let i=0;i<puffs;i++){
  const a=pr()*Math.PI*2,d=pr()*.7*k;
  push({kind:'smoke',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,z:z+rng(0,.6)*k,
   vz:rng(1.4,3.4)*(.6+k*.3),
   born:now+i*rng(.01,.07),life:(2.6+rng(0,2.4))*(.7+k*.5),
   r0:.34*k+.18,grow:rng(.28,.62)*(.55+k*.35),
   wx:wind.x,wy:wind.y,dark:pr(),soil:earth&&i<puffs*.45?earth.dust:null});
 }

 /* Ejecta. Earth and masonry on ballistic arcs. Launch speed falls off with mass, which is
    why the big lumps land close and the grit goes everywhere. */
 /* (7.264) with a crater, its earth: 14 + 40 sqrt(V) clods for V cubic metres dug (the bowl a paraboloid, pi/2 R^2 H: an
    81 mm bomb's 0.08, a 122 mm shell's 0.6, a 500 lb bomb's 11; EST, as many as are worth drawing), sent more on downrange
    (as the lip is heaped: craters.js), the colour of the ground, a lump's size up to a tenth of the crater's radius */
 const V=dug?Math.PI/2*dug.Ra*dug.Ra*dug.H:0,chunks=dug?Math.min(150,Math.round(14+40*Math.sqrt(V))):Math.round(8+k*14);
 const fx=dug&&dug.fall?dug.fall.x:0,fy=dug&&dug.fall?dug.fall.y:0,hor=Math.hypot(fx,fy),dw=hor>1e-6?Math.atan2(fy,fx):0;
 for(let i=0;i<chunks;i++){
  let a=pr()*Math.PI*2;
  if(hor>.05)for(let t=0;t<6&&pr()*1.8>1+.8*hor*Math.cos(a-dw);t++)a=pr()*Math.PI*2;   /* drawn again while the lip there is light */
  const heavy=pr()<.3;
  const speed=(heavy?rng(4,9):rng(8,20))*(.65+k*.35);
  const up=rng(.55,1.15);                        // mostly up, because the ground is in the way
  const lump=dug?Math.min(heavy?rng(.16,.34):rng(.05,.13),dug.Ra*(heavy?.2:.08)+.03):heavy?rng(.16,.34):rng(.05,.13);
  push({kind:'debris',x:p.x,y:p.y,z:z,
   vx:Math.cos(a)*speed*(1-up*.5),vy:Math.sin(a)*speed*(1-up*.5),vz:speed*up,
   born:now,life:6,size:lump,heavy,
   ground,spin:rng(-9,9),ang:pr()*6.28,bounced:0,col:earth?(pr()<earth.second[1]?earth.second[0]:earth.clod):null});
 }

 /* Sparks: burning fragments. Bright, small, and gone inside half a second, which is what
    makes the first tenth of a second read as hot. */
 const sparks=Math.round(6+k*10);
 for(let i=0;i<sparks;i++){
  const a=pr()*Math.PI*2,speed=rng(9,26)*(.6+k*.3);
  push({kind:'spark',x:p.x,y:p.y,z:z,
   vx:Math.cos(a)*speed*.7,vy:Math.sin(a)*speed*.7,vz:speed*rng(.35,1),
   born:now,life:rng(.22,.65),ground});
 }

 // The mark it leaves is the battle's (ground-marks.js), laid as the burst is: drawn by drawScorch below.
}

/* ---- (Bursts) a burst drawn from the battle's own figures (burst.ts) ---------------------------------------------------

   What the footage of real bursts shows, in its order, each sized from the burst's own charge:
     the flash        a tenth of a fireball's radius of white, two or three frames
     the fireball     its radius 1.3 W^(1/3) m, orange, a tenth of a second to a few tenths for the biggest; a burst in the
                      air is drawn out along the way the round was going, its hot gas carried on down its path
     the soot         black billows that swallow the fireball as it cools (TNT burns black), handed to the battle's smoke
     the skirt        the dust the blast wind lifts, racing out low to the burst's own reach (Rg) in a few tenths of a
                      second and hanging, the colour of the ground
     the earth        streamers thrown in a cone up to 50 degrees off the vertical, as high as the burst's plume, more of
                      them downrange of a round that came in at a slant; each lays a trail of dust, and together they are
                      the fountain; clods further, landing and lying
     over water       a white column and its spray; in snow the trails white over dark heads; under a burst in the air,
                      the fragments' kicks of dust in a band across its line, and no earth */
function spawnBurst(sim     ,b     ,wind     ,now        ){
 const w3=b.w3,z=b.z,g=b.g,E=earthOf(b),snow=b.snow>.02;
 const fx=b.fall?b.fall.x:0,fy=b.fall?b.fall.y:0,fz=b.fall?b.fall.z:-1,hor=Math.hypot(fx,fy),dw=hor>1e-6?Math.atan2(fy,fx):0;
 const Rf=Math.max(.4,b.Rfb),dust=snow?[232,235,240]:E.dust;
 /* the flash */
 push({kind:'flash',x:b.x,y:b.y,z,born:now,life:.03+.012*w3,r:Rf*.55});
 /* the shock on the ground, out to where it lifts the dust */
 if(b.Rg>1&&!b.water)push({kind:'shock',x:b.x,y:b.y,z:g+.05,born:now,life:.12+.04*w3,r0:.3,r1:b.Rg*.9});
 /* the fireball: a core and lobes; in the air drawn on along its path */
 const fl=.07+.05*w3;
 push({kind:'fire',x:b.x,y:b.y,z:z+Rf*.25,born:now,life:fl*1.3,r0:Rf*.35,r1:Rf,core:1});
 const lobes=3+Math.round(w3*1.5);
 for(let i=0;i<lobes;i++){
  const a=pr()*Math.PI*2,d=rng(.25,.8)*Rf;
  push({kind:'fire',x:b.x+Math.cos(a)*d,y:b.y+Math.sin(a)*d,z:z+(b.air?rng(-.4,.4):rng(.1,.9))*Rf,born:now+rng(0,.03),life:fl*rng(.8,1.1),r0:Rf*.2,r1:Rf*rng(.5,.75),core:0});
 }
 if(b.air&&b.fall)for(let i=1;i<=4;i++){
  /* its hot gas carried on down the way it was going (the footage: a bright stem under the black ball) */
  const d=i*.55*Rf;
  push({kind:'fire',x:b.x+fx*d,y:b.y+fy*d,z:z+fz*d,born:now+i*.015,life:fl*(1.4+i*.25),r0:Rf*.2,r1:Rf*(.62-.08*i),core:0});
 }
 /* the soot: billows that swallow the fireball and rise a little before the battle's own smoke has them */
 const billows=4+Math.round(w3*2);
 for(let i=0;i<billows;i++){
  const a=pr()*Math.PI*2,d=rng(0,.7)*Rf;
  push({kind:'soot',x:b.x+Math.cos(a)*d,y:b.y+Math.sin(a)*d,z:z+(b.air?rng(-.3,.5):rng(.3,1.1))*Rf,born:now+rng(.02,.08),life:rng(1.1,1.8)+.15*w3,
   r0:Rf*.3,r1:Rf*rng(.8,1.25),vz:rng(1,2.5)*(.7+.3*w3),wx:wind.x||0,wy:wind.y||0,col:[44,41,38],tau:rng(1.6,2.6)});
 }
 /* the skirt, out along the ground to its reach */
 if(b.Rg>1&&!b.indoor){
  const n=Math.min(64,Math.round(18+b.Rg*1.6));
  for(let i=0;i<n;i++){
   const a=(i+pr()*.8)/n*Math.PI*2,R=b.Rg*rng(.55,1.05);
   push({kind:'skirt',x:b.x,y:b.y,a,R,tau0:(b.tau0||.16+.025*w3)*rng(.85,1.25),z0:rng(.25,1.1),born:now+(b.air?(z-g)/340:0),life:rng(2.2,3.6)+.25*w3,
    r0:.3,r1:Math.max(.9,b.Rg*rng(.12,.2)),col:b.water?[236,240,244]:dust,wx:wind.x||0,wy:wind.y||0,tau:rng(.9,1.6)});
  }
 }
 /* the earth: streamers in a cone, more of them downrange; or a column of water */
 if(b.crater||b.water&&!b.air){
  /* (from under the ground, a delayed round, fuzes.js: its earth goes up as a column, narrower and thicker) */
  const water=b.water&&!b.air,H=water?5*w3:Math.max(1,b.plume),buried=(b.dob||0)>.3;
  const N=water?Math.round(16+10*w3):Math.min(buried?110:64,Math.round((buried?30:12)+28*b.crater.Ra));
  for(let i=0;i<N;i++){
   let a=pr()*Math.PI*2;
   if(hor>.05)for(let t=0;t<6&&pr()*1.8>1+.8*hor*Math.cos(a-dw);t++)a=pr()*Math.PI*2;
   const off=(water?rng(0,12):buried?rng(0,24):rng(4,48))*Math.PI/180,h=H*(.35+.65*Math.pow(pr(),.7)),v0=Math.sqrt(2*G*h)/Math.max(.35,Math.cos(off));
   push({kind:'streamer',x:b.x,y:b.y,z:g+.2,vx:Math.cos(a)*Math.sin(off)*v0,vy:Math.sin(a)*Math.sin(off)*v0,vz:Math.cos(off)*v0,
    born:now+rng(0,.04),life:4,next:now,ground:g,col:water?[220,228,234]:(snow?[48,40,32]:E.clod),trail:water?[236,240,244]:(snow?[232,235,240]:dust),
    water,k:rng(.012,.03),size:(water?.25:buried?.26:.18)*(1+w3*.25)});
  }
 }
 /* clods further out, landing and lying (the earth the lip does not hold) */
 if(b.crater){
  const V=Math.PI/2*b.crater.Ra*b.crater.Ra*b.crater.H,chunks=Math.min(160,Math.round(14+40*Math.sqrt(V))),k=b.k;
  for(let i=0;i<chunks;i++){
   let a=pr()*Math.PI*2;
   if(hor>.05)for(let t=0;t<6&&pr()*1.8>1+.8*hor*Math.cos(a-dw);t++)a=pr()*Math.PI*2;
   const heavy=pr()<.3,speed=(heavy?rng(4,9):rng(8,20))*(.65+Math.min(5,k)*.35),up=rng(.55,1.15);
   const lump=Math.min(heavy?rng(.16,.34):rng(.05,.13),b.crater.Ra*(heavy?.2:.08)+.03);
   push({kind:'debris',x:b.x,y:b.y,z:g+.3,vx:Math.cos(a)*speed*(1-up*.5),vy:Math.sin(a)*speed*(1-up*.5),vz:speed*up,
    born:now,life:60,size:lump,heavy,ground:g,spin:rng(-9,9),ang:pr()*6.28,bounced:0,col:pr()<E.second[1]?E.second[0]:E.clod});
  }
 }
 /* under a burst in the air: its fragments' strikes on the ground, a band across its line (they leave a shell sideways) */
 if(b.air&&!b.water){
  const h=Math.max(1,z-g),n=Math.round(20+12*w3),across=2.4*h+2,along=1.1*h+1;
  const ux=hor>1e-6?fx/hor:1,uy=hor>1e-6?fy/hor:0;
  for(let i=0;i<n;i++){
   const r=Math.sqrt(pr()),t=pr()*Math.PI*2,ca=Math.cos(t)*across*r,al=Math.sin(t)*along*r;
   const x=b.x-uy*ca+ux*al,y=b.y+ux*ca+uy*al,d=Math.hypot(x-b.x,y-b.y,h);
   push({kind:'kick',x,y,z:(sim.heightAt?sim.heightAt(x,y)||0:g)+.05,born:now+d/1200,life:rng(1.2,2.2),r1:rng(.35,.8),col:snow?[232,235,240]:dust});
  }
 }
 /* sparks: burning fragments, gone in half a second. (Sparks) They, its embers, its soot with the fire in it and the ground's
    own grains are strikes.ts's now, in their thousands; these few are for a page without it */
 const ST=(window       ).CinderStrikes;if(ST&&ST.burst(b,E,b.at))return;
 const sparks=Math.round(6+w3*8);
 for(let i=0;i<sparks;i++){
  const a=pr()*Math.PI*2,speed=rng(9,26)*(.6+w3*.3);
  push({kind:'spark',x:b.x,y:b.y,z,vx:Math.cos(a)*speed*.7,vy:Math.sin(a)*speed*.7,vz:speed*rng(b.air?-.6:.35,1),born:now,life:rng(.22,.65),ground:g});
 }
}

/* (7.264) The colour of what a crater throws, by what it was dug in (craters.js `ground`, footing.js's kinds): a loam's dark
   clods; sand pale; a road's grey chips with the dark base under it; rubble's brick and grey; and on snow, its white
   with the earth under it. The dust the same, lighter. EST, by eye. */
function earthOf(c     ){
 const g=c.ground,snow=(c.snow||0)>.02;
 const E     =g==='sand'?{clod:[150,124,88],dust:[196,176,140]}:g==='hard'||g==='setts'?{clod:[72,70,66],dust:[150,146,138]}:
  g==='rubble'?{clod:[118,84,66],dust:[170,158,146]}:g==='mud'||g==='marsh'?{clod:[44,36,28],dust:[120,108,92]}:
  g==='gravel'||g==='ballast'||g==='pebbles'?{clod:[112,106,96],dust:[168,160,148]}:{clod:[40,32,24],dust:[146,132,112]};
 E.second=snow?[[232,234,238],.45]:g==='hard'||g==='setts'?[[40,32,24],.35]:g==='rubble'?[[96,94,90],.4]:[E.clod,0];
 if(snow)E.dust=[226,228,232];
 return E;
}

/* ---- a new battle --------------------------------------------------------------------------
   Craters and burn marks are simulation state, not renderer state (two renderers looking at the
   same seed should see the same ground): the battle lays them (ground-marks.js). A new battle set
   up starts the drawing afresh: watched at the outlet, as setup ends (it was a wrapper). */
if(S.outlet)S.outlet.watch('setup',{after(){parts=[];shake={amp:0,at:0,seed:0};SHAKES.length=0;}});

/* ---- the camera ------------------------------------------------------------------------------

   A shell landing near the observer moves the camera. Amplitude falls off with range rather
   than being on or off, decays in a third of a second, and is capped so that a heavy stonk
   does not make the battle unplayable. The renderer reads `blastShake()` and adds it to pan. */
/* (Bursts) The jolt is the blast's own, where the camera is: the overpressure there (Kinney and Graham at the scaled
   distance, blast-throw.js, the burst's charge from its size: size 1.25 k, W = 0.8 k^2.2), 4.2 Ps^0.6 pixels (EST: a
   jolt you see at a hundred metres from a 500 lb bomb, a twitch at that from a mortar bomb), arriving when the shock
   does, distance / 343 s after the burst. Before, a size over a distance (20 size / (1 + d / 14)) and at once. Each a
   jolt of its own (up to eight at once), added. */
const SHAKES       =[];
function shakeScreen(size     ,distance     ){
 const k=Math.max(.05,size/1.25),BT=window.CinderSim&&CinderSim.Simulation.blastThrowModel,C=BT&&BT.charge?BT.charge:{coefficient:.8,exponent:2.2};
 const W=C.coefficient*Math.pow(k,C.exponent),Z=Math.max(.5,distance)/Math.cbrt(W);
 const ps=BT&&BT.overpressure?BT.overpressure(Z):100/(Z*Z);
 const amp=clamp(4.2*Math.pow(Math.max(0,ps),.6),0,28);
 if(amp<.3)return;
 if(SHAKES.length>=8)SHAKES.shift();
 SHAKES.push({amp,at:T+Math.max(0,distance)/343,seed:(shake.seed=(shake.seed+1)%1000)});
}
function blastShake(){
 let x=0,y=0;
 for(let i=SHAKES.length-1;i>=0;i--){const s=SHAKES[i],t=T-s.at;
  if(t>.42){SHAKES.splice(i,1);continue;}if(t<0)continue;
  const decay=Math.pow(1-t/.42,2.1)*s.amp;
  // Two incommensurate frequencies, so it does not read as a sine wave.
  x+=Math.sin(t*61+s.seed)*decay;y+=Math.cos(t*47.3+s.seed*1.7)*decay*.62;}
 const m=Math.hypot(x,y);if(m>28){x*=28/m;y*=28/m;}
 return{x,y};
}

/* ---- integration ------------------------------------------------------------------------------
   Frame time, not simulation time, and it stops with the battle. */
function updateBlastFX(dt     ){
 dt=clamp(dt,0,.12);
 T+=dt;
 if(!parts.length)return;
 const sim=live(),wind=(sim&&sim.wind)||{x:0,y:0};
 const now=T;
 const kept=[];
 for(const q of parts){
  if(now-q.born>q.life)continue;
  if(q.kind==='streamer'){
   /* (Bursts) a streamer's head: thrown earth or water on its arc, its drag a lump's (a v^2), laying its trail as it goes */
   if(now<q.born){kept.push(q);continue;}
   const v=Math.hypot(q.vx,q.vy,q.vz),d=Math.exp(-q.k*v*dt);
   q.vx*=d;q.vy*=d;q.vz=q.vz*d-G*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
   const age=now-q.born,busy=parts.length>MAX_PARTICLES*.7;
   if(now>=q.next&&age<(q.water?1.6:1.1)){
    q.next=now+(busy?.09:.045);
    push({kind:'trail',x:q.x,y:q.y,z:q.z,born:now,life:(q.water?1.6:2.4)*(1-age*.3),r0:q.size,r1:q.size*(q.water?4:5.5),col:q.trail,vz:q.water?-1.2:-.25,
     wx:wind.x||0,wy:wind.y||0,tau:q.water?1.2:1.5});
   }
   if(q.z<q.ground+1.5){const s2=live();if(s2&&s2.heightAt)q.ground=s2.heightAt(q.x,q.y)||0;}   /* (as a clod's) */
   if(q.z<=q.ground){
    /* it lands: a puff where it struck, and it is done */
    push({kind:'kick',x:q.x,y:q.y,z:q.ground+.05,born:now,life:1.2,r1:q.size*3,col:q.trail});
    continue;
   }
   kept.push(q);continue;
  }
  if(q.kind==='soot'||q.kind==='trail'){
   if(now<q.born){kept.push(q);continue;}
   q.z+=(q.vz||0)*dt;if(q.kind==='soot')q.vz-=q.vz*.9*dt;
   q.x+=(q.wx||0)*dt*.5;q.y+=(q.wy||0)*dt*.5;
   kept.push(q);continue;
  }
  if(q.kind==='debris'||q.kind==='spark'){
   if(now<q.born){kept.push(q);continue;}
   q.vz-=G*dt;
   // Linear drag. Grit slows quickly, a lump of concrete does not.
   const drag=q.kind==='spark'?2.6:(q.heavy?.35:1.1);
   q.vx-=q.vx*drag*dt;q.vy-=q.vy*drag*dt;q.vz-=q.vz*drag*dt*.4;
   q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
   q.ang=(q.ang||0)+(q.spin||0)*dt;
   /* (Bursts) near the ground, the ground as it is where it is now: a crater's bowl is below where it burst, and a clod
      that came down over the hole lay on the air where the ground had been */
   if(q.kind==='debris'&&q.z<q.ground+1.5&&!q.settled){const s2=live();if(s2&&s2.heightAt)q.ground=s2.heightAt(q.x,q.y)||0;}
   if(q.z<=q.ground){
    q.z=q.ground;
    if(q.kind==='spark'){continue;}          // an ember that lands is out
    if(q.bounced<1&&Math.abs(q.vz)>2.2){
     q.bounced++;q.vz=-q.vz*.28;q.vx*=.45;q.vy*=.45;q.spin*=.4;
    }else{
     // Settled. Hold it on the ground for the rest of its life so the ground gets dirtier.
     q.vx=q.vy=q.vz=0;q.settled=q.settled||now;
    }
   }
  }else if(q.kind==='smoke'){
   q.z+=q.vz*dt;
   q.vz-=q.vz*.32*dt;                         // buoyancy bleeds off as it cools
   q.x+=(q.wx||wind.x)*dt*.35;q.y+=(q.wy||wind.y)*dt*.35;
  }else if(q.kind==='dust'){
   q.x+=(q.wx||0)*dt*.12;q.y+=(q.wy||0)*dt*.12;
  }
  kept.push(q);
 }
 parts=kept;
}

/* (Bursts) Where a soft part of a burst is now, how big and how opaque, for either drawing: the skirt racing out to its
   reach and slowing (r = R (1 - e^(-t / tau))), a trail or a billow growing and thinning as it mixes, a kick of dust
   springing up and settling. Its height is over the datum. Null while it is yet to come or gone. */
function burstPart(q     ,now        ){
 const age=now-q.born;if(age<0||age>q.life)return null;
 const t=age/q.life,col=q.col||[150,140,121];
 if(q.kind==='skirt'){
  const f=1-Math.exp(-age/q.tau0),R=q.R*f,x=q.x+Math.cos(q.a)*R+(q.wx||0)*age*.3,y=q.y+Math.sin(q.a)*R+(q.wy||0)*age*.3;
  const sm=live(),z=(sm&&sm.heightAt?sm.heightAt(x,y)||0:0)+q.z0*(.4+.6*f)+age*.15;
  return{x,y,z,r:q.r0+(q.r1-q.r0)*Math.min(1,f*1.3)+age*.35,a:Math.min(1,age/.04)*Math.pow(1-t,1.3)*.72,col,tau:q.tau*(1-t)};
 }
 if(q.kind==='kick'){
  const f=1-Math.exp(-age/.12);
  return{x:q.x,y:q.y,z:q.z+f*q.r1*.6,r:.1+q.r1*f+age*.12,a:Math.pow(1-t,1.6)*.6,col,tau:1.2*(1-t)};
 }
 const g=1-Math.exp(-age/.35);
 return{x:q.x,y:q.y,z:q.z,r:q.r0+(q.r1-q.r0)*g+age*.25,a:(age<.05?age/.05:1)*Math.pow(1-t,q.kind==='soot'?1.1:1.4)*(q.kind==='soot'?.85:.6),col,tau:(q.tau||1.5)*(1-t*.8)};
}
(window       ).CinderBurstPart=burstPart;

/* ---- drawing ----------------------------------------------------------------------------------

   Called from render(): `drawScorch` with the ground decals, `drawBlastFX` after everything
   standing. Uses the page's project/scale/ctx, like the blood decals do. */
function drawScorch(){
 const sim=live();
 if(!sim||!sim.scorch||!sim.scorch.length)return;
 const k=scale();
 for(const s of sim.scorch){
  const age=sim.time-s.born;
  // Snow and dust cover a crater eventually, but slowly.
  const a=clamp(.55-age/900,.1,.55);
  const p=project(s.x,s.y,(sim.heightAt?.(s.x,s.y)||0)+.02);
  const r=s.r*k;
  const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
  g.addColorStop(0,'rgba(24,20,17,'+a+')');
  g.addColorStop(.55,'rgba(42,35,28,'+(a*.72)+')');
  g.addColorStop(1,'rgba(60,52,42,0)');
  ctx.fillStyle=g;
  ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.51,0,0,Math.PI*2);ctx.fill();
 }
}

function drawBlastFX(){
 if(!parts.length)return;
 const now=T,k=scale();
 // Back to front, so the column draws over the debris under it.
 const sorted       =parts.slice().sort((a,b)=>(a.z||0)-(b.z||0));
 ctx.save();
 for(const q of sorted){
  const t=(now-q.born)/q.life;
  if(t<0||t>1)continue;
  const p=project(q.x,q.y,q.z);
  if(q.kind==='flash'){
   /* Additive, and it lights the ground around it as well as the point itself. The white core
      holds for the first third and then collapses, which is the shape of the real curve. */
   const f=t<.25?1:Math.pow(1-(t-.25)/.75,2.4);
   const r=q.r*k*(1+t*1.1);
   ctx.globalCompositeOperation='lighter';
   /* Two parts: a hard white core the size of the fireball, and a halo about twice that.
      The halo used to be three times the core and soft all the way out, which filled a
      quarter of the screen with haze and read as a lens flare rather than as a detonation. */
   const halo=ctx.createRadialGradient(p.x,p.y,r*.3,p.x,p.y,r*2.1);
   halo.addColorStop(0,'rgba(255,240,196,'+(.55*f)+')');
   halo.addColorStop(.4,'rgba(255,186,92,'+(.26*f)+')');
   halo.addColorStop(1,'rgba(255,128,42,0)');
   ctx.fillStyle=halo;ctx.beginPath();ctx.arc(p.x,p.y,r*2.1,0,6.2832);ctx.fill();
   const core=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
   core.addColorStop(0,'rgba(255,255,248,'+f+')');
   core.addColorStop(.55,'rgba(255,242,186,'+(.85*f)+')');
   core.addColorStop(1,'rgba(255,196,96,0)');
   ctx.fillStyle=core;ctx.beginPath();ctx.arc(p.x,p.y,r,0,6.2832);ctx.fill();
   ctx.globalCompositeOperation='source-over';
  }else if(q.kind==='shock'){
   const r=(q.r0+(q.r1-q.r0)*Math.pow(t,.45))*k;
   const a=Math.pow(1-t,1.7)*.7;
   ctx.strokeStyle='rgba(255,248,226,'+a+')';
   ctx.lineWidth=Math.max(1,(1-t)*3.4);
   ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.51,0,0,6.2832);ctx.stroke();
   // A second, wider, fainter front: the pressure wave lifting loose snow.
   ctx.strokeStyle='rgba(226,232,226,'+(a*.35)+')';
   ctx.lineWidth=Math.max(1,(1-t)*6);
   ctx.beginPath();ctx.ellipse(p.x,p.y,r*1.22,r*.62,0,0,6.2832);ctx.stroke();
  }else if(q.kind==='fire'){
   /* Colour is a function of age, not of a fixed palette: white-hot, yellow, orange, then a
      dirty red that is already turning into smoke. */
   /* Drawn opaque rather than additively. Stacking four additive lobes clipped every channel
      to 255 across the whole overlap, and a clipped region has a hard flat edge: the fireball
      came out looking like a yellow rectangle. Only the small inner core is additive now, and
      only while it is genuinely white-hot. */
   const r=(q.r0+(q.r1-q.r0)*Math.pow(t,.42))*k;
   const hot=Math.pow(1-t,1.5);
   const a=(q.core?.95:.72)*Math.pow(1-t,.85);
   const g=ctx.createRadialGradient(p.x,p.y-r*.25,0,p.x,p.y,r);
   g.addColorStop(0,'rgba(255,'+Math.round(168+86*hot)+','+Math.round(72+172*hot*hot)+','+a+')');
   g.addColorStop(.38,'rgba('+Math.round(242-46*t)+','+Math.round(122+62*hot)+',38,'+(a*.9)+')');
   g.addColorStop(.72,'rgba('+Math.round(112+34*hot)+','+Math.round(58+24*hot)+',38,'+(a*.6)+')');
   g.addColorStop(1,'rgba(48,40,34,0)');
   ctx.fillStyle=g;
   ctx.beginPath();ctx.ellipse(p.x,p.y-r*.22,r,r*.9,0,0,6.2832);ctx.fill();
   if(q.core&&t<.45){
    ctx.globalCompositeOperation='lighter';
    const c=ctx.createRadialGradient(p.x,p.y-r*.25,0,p.x,p.y-r*.25,r*.45);
    c.addColorStop(0,'rgba(255,248,214,'+(.8*Math.pow(1-t/.45,1.6))+')');
    c.addColorStop(1,'rgba(255,190,90,0)');
    ctx.fillStyle=c;
    ctx.beginPath();ctx.arc(p.x,p.y-r*.25,r*.45,0,6.2832);ctx.fill();
    ctx.globalCompositeOperation='source-over';
   }
  }else if(q.kind==='dust'){
   const r=(q.r0+(q.r1-q.r0)*Math.pow(t,.5))*k;
   const a=Math.pow(1-t,1.4)*.58;
   const g=ctx.createRadialGradient(p.x,p.y,r*.45,p.x,p.y,r),dc=q.col||[150,140,121];
   g.addColorStop(0,'rgba('+dc[0]+','+dc[1]+','+dc[2]+',0)');
   g.addColorStop(.72,'rgba('+dc[0]+','+dc[1]+','+dc[2]+','+a+')');
   g.addColorStop(1,'rgba('+Math.min(255,dc[0]+22)+','+Math.min(255,dc[1]+24)+','+Math.min(255,dc[2]+25)+',0)');
   ctx.fillStyle=g;
   ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.51,0,0,6.2832);ctx.fill();
  }else if(q.kind==='smoke'){
   const r=(q.r0*(.45+.55*Math.min(1,(now-q.born)*4))+q.grow*(now-q.born))*k;
   // Fades in over the first tenth, then out. Smoke does not appear at full opacity.
   const a=(t<.1?t/.1:Math.pow(1-(t-.1)/.9,1.25))*.62;
   const v=Math.round(40+q.dark*44+t*52);        // it goes from near-black through grey to nothing
   /* (7.264) the lower puffs carry the ground's own dust in them, more of it as the smoke thins */
   const sc=q.soil,mx=sc?.35+.45*t:0,cr_=(c0        ,i        )=>Math.round(c0*(1-mx)+(sc?sc[i]:0)*mx);
   const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
   g.addColorStop(0,'rgba('+cr_(v,0)+','+cr_(v-3,1)+','+cr_(v-8,2)+','+a+')');
   g.addColorStop(.6,'rgba('+cr_(v+10,0)+','+cr_(v+7,1)+','+cr_(v+2,2)+','+(a*.6)+')');
   g.addColorStop(1,'rgba('+cr_(v+18,0)+','+cr_(v+16,1)+','+cr_(v+12,2)+',0)');
   ctx.fillStyle=g;
   ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.82,0,0,6.2832);ctx.fill();
  }else if(q.kind==='soot'||q.kind==='trail'||q.kind==='skirt'||q.kind==='kick'){
   /* (Bursts) a soft disc of its colour: the GL view draws these as lumps of smoke (gl-world.js glBlast) */
   const P=burstPart(q,now);if(!P)continue;
   const pp=project(P.x,P.y,P.z-(live()&&live().heightAt?live().heightAt(P.x,P.y)||0:0)),r=P.r*k,c=P.col;
   const gr=ctx.createRadialGradient(pp.x,pp.y,0,pp.x,pp.y,r);
   gr.addColorStop(0,'rgba('+c[0]+','+c[1]+','+c[2]+','+P.a+')');gr.addColorStop(1,'rgba('+c[0]+','+c[1]+','+c[2]+',0)');
   ctx.fillStyle=gr;ctx.beginPath();ctx.arc(pp.x,pp.y,r,0,6.2832);ctx.fill();
  }else if(q.kind==='streamer'){
   const pp=project(q.x,q.y,q.z-(live()&&live().heightAt?live().heightAt(q.x,q.y)||0:0)),c=q.col;ctx.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+',.95)';
   ctx.beginPath();ctx.arc(pp.x,pp.y,Math.max(1.2,q.size*k*.8),0,6.2832);ctx.fill();
  }else if(q.kind==='debris'){
   const s=Math.max(1.6,q.size*k*1.5);
   const a=q.settled?clamp((q.born+q.life-now)/20,0,1)*.8:.95;   /* (Bursts) lies, going over its last twenty seconds */
   const dc=q.col||[38,32,26];ctx.fillStyle='rgba('+dc[0]+','+dc[1]+','+dc[2]+','+a+')';
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(q.ang||0);
   ctx.fillRect(-s*.6,-s*.45,s*1.2,s*.9);
   ctx.restore();
  }else if(q.kind==='spark'){
   const f=Math.pow(1-t,1.4);
   ctx.globalCompositeOperation='lighter';
   ctx.fillStyle='rgba(255,'+Math.round(150+90*f)+','+Math.round(40+70*f)+','+f+')';
   ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.8,1.8*f),0,6.2832);ctx.fill();
   ctx.globalCompositeOperation='source-over';
  }
 }
 ctx.restore();
 ctx.globalAlpha=1;
}

/* Exposed on the page the way the other presentation layers are, so game.js can call them
   without this file having to know which renderer is installed. */
window.spawnBlastFX=spawnBlastFX;
window.updateBlastFX=updateBlastFX;
window.drawBlastFX=drawBlastFX;
window.drawScorch=drawScorch;
window.shakeScreen=shakeScreen;
window.blastShake=blastShake;
window.blastParticleCount=()=>parts.length;
window.CinderBlastFX={clock:()=>T,earthOf,spawnBlastFX,updateBlastFX,drawBlastFX,drawScorch,shakeScreen,blastShake,
 particles:()=>parts};
})();
