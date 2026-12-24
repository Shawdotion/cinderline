/* GENERATED from src/soundscape.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Senses 2.7 — what the battle sounds like from where you are.

   gunaudio.js makes each noise; this file decides what the ear actually receives. A sound is shaped
   by the place it was made:

     A ROOM       A shot inside a house is short, hard and enormous: nothing but early reflection off
                  walls a couple of metres away. Heard from outside it comes out through the walls
                  and windows — the low end carries, the crack does not — boomy and muffled, and then
                  the street or the field answers what came out.
     A HALL       A factory or a church rings for a second and more.
     A STREET     Between buildings a report comes back off the faces as distinct slaps.
     OPEN GROUND  A dry crack with little after it, and the far treeline answering late.
     A WOOD       Diffuse and dull. SNOW lying on everything soaks the tail up.

   and by what is round the listener: rain on everything, the wind and its gusts, a fire crackling, the
   hum of a transformer can overhead, a sodium lamp's ballast, a generator thudding in a yard, men's
   boots on snow or gravel or a wooden floor as they go past close by.

   WHERE THE LISTENER IS (Listening 2.9). The listener used to be the middle of the screen, on the
   ground, whatever the camera was doing — and footsteps were given a tenth of the camera's height as
   extra distance, so from high over the field a man walking below was heard as if he were ten metres
   away, boots on the sand and all. The listener is now where a camera would have to be to see what
   the screen shows: over the middle of the view, as high as the ground in view is wide for a lens of
   a man's field of view — about thirteen metres up when the view is closest, a hundred and more over
   a whole district, most of a kilometre over a valley. Every sound is at its true distance from
   there, in three dimensions, and arrives when sound would arrive.

   And what is heard at all is decided the way an ear decides it. Each noise has a level — what it
   measures a metre away, roughly — and loses six decibels for every doubling of the distance and a
   little more to the air, more at the top of the spectrum; it is heard if what reaches the listener
   is above the noise of the place he is in — the quiet of a field by night, the wind, the rain on
   everything. A boot on gravel is heard from a first-floor window and not from a hundred metres up;
   a rifle is heard across a valley; a lamp's ballast only if you are standing under it. Near the
   threshold a sound fades rather than cuts.

   And it is harsh where it should be. A rifle fired beside the listener is a blow, not a sound. A burst
   close by leaves the ears ringing and everything muffled for a few seconds, coming back slowly
   (switchable: HEARING in the setup, remembered). Nothing here reads anything but the simulation's
   state and the camera, and nothing is written back to either. */
(function(){
'use strict';
if(typeof playSound!=='function'||!window.CinderGunAudio)return;
const G=window.CinderGunAudio,clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
/* Tap 7.0.13 (sound-tap.js): what other files register here, looked up as it is used. With nothing registered each
   comes out as it was: the loss through what is between 14 dB for a building in the way and 12 from inside one (a loop
   and a case's gate each as they had it), the floor as computed, the buildings searched one by one, the time now. */
const TAP=()=>window.CinderTap||null;
function defaultLoss(pl     ,cls     ){
 /* (The drone 7.105) heard from inside a hull: its skin's loss on top of anything in the way */
 if(pl.hullLoss)return pl.hullLoss+(pl.occluded?14:0);
 if(cls==='loop')return(pl.occluded?14:0)+(pl.muffled?12:0);
 if(cls==='casing')return pl.occluded?14:pl.muffled?12:0;
 return pl.loss!=null?pl.loss:(pl.occluded?14:0)+(pl.muffled?12:0);
}
function lossOf(pl     ,cls     ){const d=defaultLoss(pl,cls),T=TAP();return T&&T.loss?T.loss(pl,cls,d):d;}
function buildingsNear(kind     ,a     ,b     ,c      ,d      ){const T=TAP();return T&&T.grid?T.grid[kind](a,b,c,d,sim):sim.buildings||[];}
const evNow=()=>{const T=TAP();return T&&T.now?T.now():audio.ac.currentTime;};
const SND     ={
 /* (The blast) a shot's slap and its stun are the ear's own law now, by the level that reaches it (gunaudio.js EAR):
    the radii slapWithin 9 m and deafShot 2.6 m are gone */
 stepsMax:8,                 // voices of footsteps at once
 stepEvery:{sprint:.3,run:.37,walk:.52,slow:.7,crawl:.95},
 /* The rain as it is drawn (gl-world.js PRECIP): steady rain, and a thunderstorm's downpour. */
 rain:{RAIN:.55,STORM:1.2},
 /* (Hush 7.101) the wind bed's gain in a 12 m/s wind at the ear; every other wind by its decibels from that */
 windAt12:.52
};

/* ---- the listener (Listening 2.9) ----------------------------------------------------------------

   The view is an orthographic one: it does not have a camera distance of its own. What it has is a
   width of ground across the screen, and a camera that sees that much ground through a lens of about
   a man's field of view has to be `range` away from it. The listener is put that far above the middle
   of the view — directly above it, rather than out behind it where a perspective camera would stand,
   because the picture has no perspective: the top of the screen does not look further away than the
   bottom, and it should not sound it. */
const LISTEN     ={
 fov:72,                     // degrees of the view the screen stands for, across its width
 stereo:1.5,                 // how wide the stereo image is: the edges of the screen come out near ±0.9
 /* (One ear) The field as a whole had been lifted for a listener a long way off, by up to eight decibels (makeup), so
    that a whole-map view was not a silent one. The ear's range does that now, by the place's own noise (gunaudio.js
    RANGE): from high over a quiet field everything is heard on a range that puts the quiet at the screen's foot. */
 /* The noise of the place, in dB: a field by day, by night, and what a town adds. */
 floor:{day:36,night:28,town:5},
 /* Over this many decibels either side of the threshold a sound fades in rather than cutting in. */
 fadeFrom:-3,fadeTo:9,
 /* Wind noise at the listener, from the wind speed there (m/s): 18 + 26·log10(1+v) dB. The wind is
    stronger with height (a log profile over rough ground), so a listener high up hears more of it. */
 windA:18,windB:26,roughness:.3,
 /* Rain on everything, at the ground: steady rain and a storm's downpour. From above, the rain heard
    is the rain landing over a wide area, a little quieter and a good deal duller for every ten times
    further up. */
 rainAt:{RAIN:52,STORM:60},rainPerDecade:4.5
};
/* (The wind) one law for the wind's noise, the men's ears and this one: the battle's (senses.js S.windNoise) */
/* (At the ear) the law is the battle's own now, a level and a shape (WNL below): windA and windB stand only for a battle with none */
const WNL=()=>{const N=window.CinderSim&&CinderSim.Simulation&&CinderSim.Simulation.windNoise;return N&&N.spec?N:null;};
const windLevel=(v        ,z         )=>{const N=WNL();return N?N.at(Math.max(0,v),z||1.6):LISTEN.windA+LISTEN.windB*Math.log10(1+Math.max(0,v));};

/* What each thing is, as a sound: its level at a metre (peak, roughly A-weighted) and how much of it
   the air takes per metre for the band that carries it (ISO 9613 at 20 °C and 70 % humidity, read at
   the band: 1.1 dB/km at 250 Hz, 5 at 1 kHz, 9 at 2 kHz, 23 at 4 kHz). Modelling choices in the bands
   published figures sit in, not measurements of any weapon, material or boot. */
const SHOT     ={m9_9mm:154,m4a1_556:157,m249_556:157,m240b_762:160,m110_762:160,m2hb_127:166,mk19_40:150,
 falconet_30:176,culverin_120:188,launcher_placeholder:172,torus1:150};
const LEVEL     ={
 rifle:157,mg:158,cannon:178,rocket:172,
 impact:{concrete:112,brick:110,wood:102,sand:94,earth:92,steel:120,armor:126,flesh:88,glass:106,
  metal:116,mud:86,snow:82,water:96,blunt:92},
 /* (The blast) a reload at a metre by its loudest act, the carrier slammed home on an empty chamber (EST; 78 had been the
    level of four clicks) */
 ricochet:112,reload:88,glass:104,arc:132,melee:92,casing:76,
 /* hurt is the yelp and groan the groan through shut teeth (7.404): cry.ts's levels at a metre and some 8 dB, as the rest.
    The gasp was 86, and the loudest of it the click it opened on; without the click it is as loud as it was at 80 */
 scream:{male:112,zombie:108,hurt:102,groan:88,gasp:80,moan:80,
  /* (Struggle 7.236) the effort's voice, on this scale as the cries are (the battle's level at a metre and some 8 dB; EST:
     a hard grunt near a shout, a held groan under it, a breath blown hard near a quiet voice) */
  grunt:92,strain:86,breath:70},
 /* Loops. An engine at a metre, idling and working; a tracked vehicle's running gear moving; the
    turret drive; a building on fire; a transformer can; a lamp's ballast; a generator; a helicopter. */
 engine:{tank:[100,108],carrier:[96,104],recce:[94,101],utility:[86,94],guntruck:[86,94],truck:[90,98]},
 tracks:{tank:106,carrier:102,recce:100},traverse:80,
 fire:[86,100],hum:58,buzz:45,genset:92,rotor:128,
 support:{'support-launch':190,'support-incoming':128,'support-aircraft':138,'support-gunrun':165}
};
const AIR={report:.004,blast:.0012,impact:.006,crack:.012,voice:.004,small:.012,step:.016,engine:.002,
 rotor:.0015,hum:.001,buzz:.004,fire:.003};
/* A boot at a metre, walking, by what it lands on — then the pace: a sprint is about eight
   decibels over a walk, a crawl ten under it. Men in fighting order are louder than men in plimsolls:
   webbing, a rifle, the kit on the back — a heel strike on a road is about 66 dB at a metre, on
   gravel 70. From the closest view (twelve metres up, the breeze at 40 dB) a man walking on a road
   below is just heard and one running on gravel plainly; from twenty-five metres only a run on hard
   ground; from sixty, nothing. */
const STEP={hard:66,gravel:70,snow:68,mud:62,grass:56,floor:69,water:68,rubble:70,sand:58,dry:63};
const PACE     ={sprint:8,run:5,walk:0,slow:-4,crawl:-10};

window.CinderSoundscape={model:SND,listening:LISTEN,levels:LEVEL,steps:STEP};

/* ---- (The drone 7.105) the ear inside a hull -------------------------------------------------------------------

   A body whose inside is drawn in its own frame (gl-world.js GL.craft) can say where an ear is in it: craft.ear() gives
   the eye in the world, the way to its right on the ground, and `hull`, what the ear is shut in and what is making a
   noise round it. While there is one, the eye is the listener. Before, aboard the radar aircraft the listener was the
   middle of the map's own view (the free camera does not move it), so the rider in a cabin 150 km off the map and 7.5 km
   up heard the battle's field from over its middle, wind bed and all, and nothing of the aircraft. Now the battle's
   sounds are 150 km off and fall away by the law every sound is heard by (audibility); the beds round the listener (the
   wind, the rain) are outside a hull that takes `loss` dB off them, heard only if what comes through stands over the
   cabin's own noise (placeFloor, throughHull); and the hull's own sources are played (hullHeard, hullVoices).

   hull: {id, loss (dB), eye [X, Y, Z] and yaw in its frame, headset (true while the ear is under a headset's cups),
     props: [{at [X, Y, Z], bpf now, bpf0 (the rated speed's), share (its power over a cruise's)}],
     tones [dB SPL at r0 m from one propeller at a cruise's power: the blade pass and its harmonics], r0,
     rush {db (the whole cabin's broadband, dB SPL), lo, hi (Hz), v, v0 (the airspeed now and a cruise's, m/s)}}
   Its figures are the aircraft's (aew-cabin.ts, EST); the laws are here. The decibels to a gain: until the sound road's
   One ear gives the battle one law, `ref` pins a cabin of 100 dB SPL at a gain of 0.25 (EST: loud, under the limiter). */
const HULL={ref:{db:100,gain:.25},rushPow:50,stereo:.8};
/* The A-weighting (IEC 61672) at f Hz, in dB: how much less loud the ear finds a low or a very high tone than one at
   1 kHz of the same pressure. 68 Hz is 25 dB down: a drone that measures 100 dB is heard as about 75. */
function aWeight(f     ){const f2=f*f,r=148693636*f2*f2/((f2+424.36)*Math.sqrt((f2+11599.29)*(f2+544496.41))*(f2+148693636));return 20*Math.log10(r)+2;}
/* What the ear in the hull is given, source by source (each propeller's tones by its own distance from the ear, the
   pressure falling as 1/r; its power share; the rush by the airspeed, as the boundary layer's noise goes, V^5, EST), and
   the totals: dB SPL, dB(A), and dB(A) under the cups (gunaudio.js CUPS, the headset's own curve). The A-weighted total is
   the cabin's noise floor: what everything from outside has to stand over. */
function hullHeard(H     ){
 const eye=H.eye||[0,0,1.6],cy=Math.cos(H.yaw||0),sy=Math.sin(H.yaw||0),tones=H.tones||[],r0=H.r0||4,G_=window.CinderGunAudio;
 const cups=(f     )=>G_&&G_.cupsDb?G_.cupsDb(f):0,voices=[];let e=0,eA=0,eC=0;
 const add=(L     ,f     )=>{const p=Math.pow(10,L/10),a=Math.pow(10,(L+aWeight(f))/10);e+=p;eA+=a;eC+=a*Math.pow(10,cups(f)/10);};
 (H.props||[]).forEach((P     ,i     )=>{
  if(!(P.share>.02)||!(P.bpf>1))return;
  const dx=P.at[0]-eye[0],dy=P.at[1]-eye[1],dz=P.at[2]-eye[2],d=Math.max(1,Math.hypot(dx,dy,dz));
  const L1=tones[0]+10*Math.log10(P.share)-20*Math.log10(d/r0);
  for(let h=0;h<tones.length;h++)add(L1+tones[h]-tones[0],P.bpf*(h+1));
  voices.push({key:'hull-'+H.id+'-p'+i,variant:'prop-'+P.bpf0.toFixed(1)+'-'+i,db:L1,
   spec:{bpf:P.bpf0,tones:tones.map((t     )=>Math.pow(10,(t-tones[0])/20)),seed:17*i+5},
   gain:HULL.ref.gain*Math.pow(10,(L1-HULL.ref.db)/20),rate:P.bpf/P.bpf0,pan:clamp((-dx*sy+dy*cy)/d,-1,1)*HULL.stereo});
 });
 const R=H.rush;
 if(R&&R.db>0){
  const Lr=R.db+HULL.rushPow*Math.log10(Math.max(1,R.v||R.v0)/R.v0);
  /* white noise between lo and hi: its power by the width of each third of an octave */
  const bands=[];for(let f=R.lo;f<R.hi;f*=Math.pow(2,1/3))bands.push([f,Math.min(R.hi,f*Math.pow(2,1/3))-f]);
  const W=bands.reduce((s,b)=>s+b[1],0);for(const [f,w] of bands)add(Lr+10*Math.log10(w/W),f*Math.pow(2,1/6));
  voices.push({key:'hull-'+H.id+'-rush',variant:'rush-'+R.lo+'-'+R.hi,db:Lr,spec:{rush:1,lo:R.lo,hi:R.hi,seed:3},
   gain:HULL.ref.gain*Math.pow(10,(Lr-HULL.ref.db)/20),rate:1,pan:0});
 }
 const db=(x     )=>x>0?10*Math.log10(x):-Infinity;
 return{voices,db:db(e),dbA:db(eA),cupsA:db(eC)};
}
let hullCache={at:-1,H:null,v:null};
function hullOf(H     )     {const now=performance.now();if(hullCache.H!==H||now-hullCache.at>200)hullCache={at:now,H,v:hullHeard(H)}       ;return hullCache.v;}
/* How much of a bed outside the hull of `db` at the listener comes through: faded over the threshold as every sound */
function throughHull(L     ,db     ){
 if(!L.hull)return 1;
 const t=clamp((db-L.hull.loss-noiseFloor(L)-LISTEN.fadeFrom)/(LISTEN.fadeTo-LISTEN.fadeFrom),0,1);
 return t*t*(3-2*t);
}
/* The hull's own sources, each its loop on the player (gunaudio.js renderDrone), kept while the ear is in it */
function hullVoices(L     ,player     ){
 if(!L.hull)return;
 for(const v of hullOf(L.hull) .voices){
  live.add(v.key+':drone');
  /* (One ear) the hull's own voices keep their hand-set share of the cabin (law: false), on the ear's range */
  player.loop(v.key,'drone',{variant:v.variant,spec:v.spec,volume:v.gain,distance:0,reference:1,pan:v.pan,rate:v.rate,wet:0,db:v.db,law:false});
 }
}
window.CinderSoundscape.hullHeard=hullHeard;window.CinderSoundscape.aWeight=aWeight;window.CinderSoundscape.hullModel=HULL;

/* (Muffs 7.267) the man the ear was last given to, to take up his ears' state when it comes to another */
const EARMAN     ={man:null};
/* (Off his ears) the man in the seat the view is in (seat-intercom.ts SI.seat: a vehicle whose crew have their intercom),
   whose ears the player hears through there: his helmet's cups over the world, or none while it is off his head (ear-
   defence.ts); null for a view from a vehicle that is no seat (behind it), whose ears are nobody's and open */
function seatMan(){
 const SI=(window       ).CinderSeatIntercom;
 return SI&&SI.man?SI.man(sim):null;
}
/* The listener, recomputed as often as it is asked for: it is a handful of multiplications. */
function listener(){
 /* (The drone 7.105) an ear inside a hull, drawn in its own frame: the eye, shut in it */
 const C=window.CinderGL&&window.CinderGL.craft,E=C&&typeof C.ear==='function'?C.ear():null;
 if(E&&E.at&&E.hull){const ground=sim.heightAt?.(E.at.x,E.at.y)||0;
  return{x:E.at.x,y:E.at.y,z:E.at.z,range:1.6,across:30,right:E.right||{x:1,y:0},ground,hull:E.hull};}
 /* Looking through a man's eyes (pov.js): he is the listener, at his own ears. */
 const pov=window.CinderGL&&window.CinderGL.pov;
 if(pov&&pov.on&&pov.eye){
  const ground=sim.heightAt?.(pov.eye.x,pov.eye.y)||0,y=pov.yaw||0;
  /* (Still air) a head stands in the wind here, so the wind's own noise at the ear is his */
  const L     ={x:pov.eye.x,y:pov.eye.y,z:pov.eye.z,range:Math.max(1,pov.eye.z-ground),across:30,right:{x:-Math.sin(y),y:Math.cos(y)},ground,head:true};
  /* (The blast) ...and a man in a house hears as a man in a house: his room, its walls, the room a shot is fired in.
     Before, a man's ears were always out of doors, so a shot fired beside him in the same room came to him muffled
     through the walls of a building he was standing in (the range house: 10 dB under the same shot on the open line) */
  if(INSIDE.on){const b=buildingAt(L.x,L.y);if(b&&b.rooms&&b.rooms.length&&L.z-ground<(b.ceiling||3)+.3)L.inside=b;}
  return L;
 }
 const k=scale();
 const at=unproject(W/2,H*.49);
 const across=W/(Math.SQRT2*Math.max(1e-3,k));                    // metres of ground across the screen
 const range=across/(2*Math.tan(LISTEN.fov*Math.PI/360));
 const ground=sim.heightAt?.(at.x,at.y)||0;
 /* The ground direction that runs left to right across the screen (district.js project()). */
 const c=Math.cos(rotation),s=Math.sin(rotation);
 const right={x:(c-s)/Math.SQRT2,y:-(s+c)/Math.SQRT2};
 /* The Stronghold 7.0.3 (INSIDE.on): looking closely into a house, the ear is in the room under the view, at a man's
    height. From thirteen metres over the cut-down walls every shot in the house was the same distant thud through the
    roof; a man in the room hears it as a blow, the next room through the partition, the street through the brick. */
 if(INSIDE.on&&range<INSIDE.within){const b=buildingAt(at.x,at.y);
  if(b&&b.rooms&&b.rooms.length)return{x:at.x,y:at.y,z:ground+1.6,range:1.6,across,right,ground,inside:b};}
 return{x:at.x,y:at.y,z:ground+range,range,across,right,ground};
}
/* The Stronghold 7.0.3 - sound inside a house. What a wall takes off a sound going through it, in dB (EST: a stud
   partition about 8 for an impulse, its low end coming through; a brick wall about 16; a shut door 10; glass 4), and
   the room a shot is fired in: its size for the tail, and its walls as mirrors for the first reflections (image
   sources: the four walls of a rectangular room, its floor and its ceiling). */
const INSIDE     ={on:true,within:26,loss:{wood:8,brick:16,concrete:22,steel:20,leaf:10,glass:4},most:42,refl:{brick:.82,concrete:.85,wood:.7,floor:.55,ceiling:.6}};
function wallLoss(a     ,b     ){
 if(!sim.collisionCandidates||!CinderSim.segmentBox)return 0;
 const p={x:a.x,y:a.y,z:1.4},q={x:b.x,y:b.y,z:1.4};let L=0;
 for(const o of sim.collisionCandidates(p,q)){
  if(o.hp<=0||o.furniture||o.yard||o.vehicle||(o.z||0)>1.5||(o.h||0)<1.4)continue;
  if(!CinderSim.segmentBox(p,q,o))continue;
  L+=o.leaf?INSIDE.loss.leaf:INSIDE.loss[o.material]||10;
  if(L>=INSIDE.most)return INSIDE.most;
 }
 return L;
}
function roomAt(b     ,p     ){return b&&b.rooms?b.rooms.find((r     )=>p.x>r.x0&&p.x<r.x1&&p.y>r.y0&&p.y<r.y1)||null:null;}
/* The first reflections of a shot in room r heard at L: each surface's mirror image of the source, its delay behind the
   direct sound and its level against it. */
/* (Lined 7.253) a lined room (Ac): its own box and ceiling, and each face giving back sqrt(1 - a) of the pressure */
function roomTaps(r     ,p     ,L     ,zs     ,Ac      ){
 const out=[],d0=Math.max(.3,Math.hypot(p.x-L.x,p.y-L.y,zs-L.z)),hc=Ac?Ac.h:2.6,g=sim.heightAt?.(p.x,p.y)||0;
 const imgs=[[2*r.x0-p.x,p.y,zs,'brick'],[2*r.x1-p.x,p.y,zs,'brick'],[p.x,2*r.y0-p.y,zs,'brick'],[p.x,2*r.y1-p.y,zs,'brick'],
  [p.x,p.y,2*g-zs,'floor'],[p.x,p.y,2*(g+hc)-zs,'ceiling']];
 for(const [x,y,z,m] of imgs){
  const d=Math.hypot(x-L.x,y-L.y,z-L.z);
  const k=Ac?(m==='floor'?Ac.refl.floor:m==='ceiling'?Ac.refl.ceiling:Ac.refl.walls):(INSIDE.refl[m]||.7);
  out.push([Math.max(0,(d-d0)/343),k*d0/Math.max(d,d0)]);
 }
 return out;
}
/* (The blast) The ground under a sound heard out of doors: its image as far below the ground as the sound is above it, a
   second arrival behind the first by the longer path, as loud as that path and the ground let it be. Hard ground gives
   nearly all of it back; grass, earth and sand the low end and less of the top; snow little (EST: one reflection
   coefficient and a cutoff for each kind of ground, standing in for the ground's impedance at the angles a man near a
   gun hears it at). At two metres from a rifle on grass: 4.6 ms behind, 5.2 dB under the shot by its path and 4.4 by the
   ground. [delay s, gain, cutoff Hz (0: none), 1: after the muzzle's pattern, as the direct sound is]. */
const GROUND     ={hard:[.95,0],floor:[.9,0],water:[.95,0],gravel:[.75,4000],rubble:[.75,4000],sand:[.65,2500],dry:[.65,2500],mud:[.7,2000],grass:[.6,1500],snow:[.4,700]};
function groundTaps(p     ,pl     ){
 const L=pl.listener;if(!L||L.hull)return null;
 const gs=sim.heightAt?.(p.x,p.y)||0,gl=sim.heightAt?.(L.x,L.y)||0,zs=sourceZ(p,p.z)-gs,zl=L.z-gl;
 if(!(zs>.05)||!(zl>.05))return null;
 const h=Math.hypot(p.x-L.x,p.y-L.y),d=Math.hypot(h,zs-zl),di=Math.hypot(h,zs+zl),f=zs/(zs+zl);
 /* a path under half a millisecond longer than the direct one (a shot far off, both near the ground) is not a second
    arrival but the ground effect itself, which the distance's law already carries: no tap for it */
 if((di-d)/343<.0005)return null;
 const R=GROUND[surfaceAt(p.x+(L.x-p.x)*f,p.y+(L.y-p.y)*f)]||GROUND.grass;
 return[[(di-d)/343,R[0]*d/di,R[1],1]];
}
/* (The blast) What stands round a shot and gives it back. The place's answer (gunaudio.js PLACES) is a diffuse field:
   the energy of a whole field or street returned evenly, a smooth tail. What a man near a gun hears after the bang is
   also, and first, the faces near him answering one by one: the range's earth berms either side of the lanes, a house
   wall across the road, the edge of a wood. Each is a mirror image of the shot behind the face (a specular reflection,
   less where the face cannot hold the first Fresnel zone at 500 Hz) or, for a wood's edge, the trunks and the foliage
   scattering part of it back; each arrives by its own path, late by the path's length over the speed of sound, as loud
   as that path, the face and its size let it be. They are the battle's own faces: its buildings, its big objects (a
   berm, a wall, a hangar), its woods. Taps on the voice: the strongest ECHO.most, each [delay s, gain against the direct
   sound, cutoff Hz, 0], with the muzzle's pattern towards the face in the gain.
     ECHO.reach    faces farther than this from both the shot and the ear are not asked, m
     ECHO.face     the pressure a face gives back, by its material (EST: brick, concrete and steel nearly all, a bank of
                   earth or sand a little over half, with the top taken off: `soft`, its cutoff)
     ECHO.minArea  a face smaller than this (m^2) gives back too little to count (EST)
     ECHO.wood     a wood's edge: `beta` of the pressure scattered back towards the sound (EST: a stand of trunks and
                   foliage, a weak and dull return, the top taken off at `fc`), found along `rays` lines from the ear
                   every `step` m out to the reach; the `keep` strongest
   A face is heard only where no building and no big object stands between it and the shot or the ear (hidden). Not
   modelled: the relief (a hillside's answer), a face's own slope. */
const ECHO     ={reach:250,most:6,minArea:12,c:343,
 face:{brick:.9,concrete:.92,stone:.9,steel:.95,metal:.95,armor:.95,glass:.9,wood:.75,sand:.6,earth:.6,mud:.55,snow:.4},
 soft:{sand:2500,earth:2500,mud:2000,snow:900,wood:4000},
 wood:{beta:.2,fc:1800,rays:24,step:4,keep:3}};
let echoKey='',echoList       =[],echoBlocks       =[];
/* the battle's faces that can give a shot back: every building's four walls and every big object's, vertical planes
   [ax, ay, bx, by, z0, z1, nx, ny, R, fc], kept until the battle's buildings or objects change */
function echoFaces(){
 const key=sim.operationSeed+':'+(sim.buildings||[]).length+':'+(sim.objects||[]).length;
 if(key===echoKey)return echoList;
 echoKey=key;echoList=[];echoBlocks=[];
 const add=(o     ,h     ,mat     )=>{
  if(!(o.w>0)||!(o.d>0)||!(h>0))return;
  const c=Math.cos(o.yaw||0),s=Math.sin(o.yaw||0),hw=o.w/2,hd=o.d/2,z0=o.z||0,R=ECHO.face[mat]??.85,fc=ECHO.soft[mat]||0;
  /* the four walls, each from one corner to the next (anticlockwise), with its outward normal */
  const P=(u     ,v     )=>[o.x+u*c-v*s,o.y+u*s+v*c];
  const corners=[P(-hw,-hd),P(hw,-hd),P(hw,hd),P(-hw,hd)];
  for(let k=0;k<4;k++){const a=corners[k],b=corners[(k+1)%4],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(len*h<ECHO.minArea)continue;
   echoList.push([a[0],a[1],b[0],b[1],z0,z0+h,(b[1]-a[1])/len,-(b[0]-a[0])/len,R,fc]);}
 };
 /* a building whose walls stand as objects of their own (the range house: its walls, their door gaps) is heard by those
    walls, not again by its box */
 const walled=new Set();for(const o of sim.objects||[])if(o.building!=null&&o.h>=1.5)walled.add(o.building);
 for(const b of sim.buildings||[])if(!b.ruined&&!walled.has(b.id))add(b,b.h||(b.levels?b.levels*3:0)||(b.ceiling||2.8)+.8,b.material||'brick');
 for(const o of sim.objects||[])if(!o.furniture&&!o.vehicle&&(o.hp==null||o.hp>0)&&o.h>=1.5&&Math.max(o.w,o.d)*o.h>=ECHO.minArea){add(o,o.h,o.material||'concrete');echoBlocks.push(o);}
 return echoList;
}
/* a wood's edges round a place: along each of `rays` lines from it, the first point inside a wood (none when the place
   is in one), kept by place (a 12 m square), as the woods do not move */
const woodMemo=new Map();
function woodEdges(x     ,y     ){
 const W=ECHO.wood,groves=(sim.zones||[]).filter((z     )=>z.type==='grove');
 if(!groves.length)return[];
 const k=sim.operationSeed+':'+Math.round(x/12)+','+Math.round(y/12);
 let v=woodMemo.get(k);if(v)return v;
 v=[];
 for(let i=0;i<W.rays;i++){const a=i*2*Math.PI/W.rays,cx=Math.cos(a),cy=Math.sin(a);
  for(let r=W.step;r<=ECHO.reach;r+=W.step){const px=x+cx*r,py=y+cy*r;if(groves.some((z     )=>inZone(z,px,py))){if(r>W.step)v.push([px,py]);break;}}}
 woodMemo.set(k,v);if(woodMemo.size>256)woodMemo.delete(woodMemo.keys().next().value);
 return v;
}
/* whether a building stands between two points (a shot and the face it reaches, the face and the ear), the box the direct
   sound is tested against (place): the far wall of a house is not heard through its near one. The last centimetres
   before a face are not asked, so the face's own building does not hide it. */
function hidden(ax     ,ay     ,az     ,bx     ,by     ,bz     ){
 const len=Math.hypot(bx-ax,by-ay);if(len<.3)return false;
 const k=Math.max(0,(len-.25)/len),ex=ax+(bx-ax)*k,ey=ay+(by-ay)*k,ez=az+(bz-az)*k;
 for(const b of buildingsNear('along',ax,ay,ex,ey)){if(b.ruined)continue;
  if(CinderSim.segmentBox({x:ax,y:ay,z:az},{x:ex,y:ey,z:ez},{x:b.x,y:b.y,z:0,w:b.w,d:b.d,h:(b.ceiling||2.8)+.8,yaw:b.yaw}))return true;}
 /* and the big objects that give echoes themselves (a berm between the line and the range house) */
 for(const o of echoBlocks)if(CinderSim.segmentBox({x:ax,y:ay,z:az},{x:ex,y:ey,z:ez},{x:o.x,y:o.y,z:o.z||0,w:o.w,d:o.d,h:o.h,yaw:o.yaw}))return true;
 return false;
}
/* `why`, when given, is filled with where each tap was given back ({x, y, z, kind, delay, gain}): for the gallery's map */
function echoTaps(p     ,pl     ,why      ){
 const L=pl.listener;if(!L||L.hull||L.inside||pl.inside)return null;
 const gs=sim.heightAt?.(p.x,p.y)||0,gl=sim.heightAt?.(L.x,L.y)||0,zs=sourceZ(p,p.z),d=Math.max(.5,pl.distance);
 /* the muzzle's pattern towards each face, from the shot's line (the report's, gun-report.js, else the battle's angle) */
 const GRp=window.CinderReport,N=GRp&&GRp.now&&GRp.now.p===p?GRp.now:null,line=N&&N.b!=null?N.b:p.angle,kind=N&&N.dir||'rifle';
 const lobe=(x     ,y     )=>{if(line==null||!GRp||!GRp.pattern)return 1;const dx=x-p.x,dy=y-p.y,h=Math.hypot(dx,dy)||1;
  return Math.pow(10,GRp.pattern(Math.acos(clamp((Math.cos(line)*dx+Math.sin(line)*dy)/h,-1,1)),kind).dL/20);};
 const out       =[],R2=ECHO.reach*ECHO.reach;
 for(const f of echoFaces()){
  const ax=f[0],ay=f[1],bx=f[2],by=f[3],z0=f[4],z1=f[5],nx=f[6],ny=f[7],mx=(ax+bx)/2,my=(ay+by)/2;
  if((mx-p.x)*(mx-p.x)+(my-p.y)*(my-p.y)>R2&&(mx-L.x)*(mx-L.x)+(my-L.y)*(my-L.y)>R2)continue;
  const ds=(p.x-ax)*nx+(p.y-ay)*ny,dl=(L.x-ax)*nx+(L.y-ay)*ny;
  if(!(ds>.2)||!(dl>.2))continue;                    // the face must look at both
  /* the image behind the face, and where the path from it to the ear crosses the face */
  const ix=p.x-2*ds*nx,iy=p.y-2*ds*ny,t=ds/(ds+dl),rx=ix+(L.x-ix)*t,ry=iy+(L.y-iy)*t,rz=zs+(L.z-zs)*t;
  const len=Math.hypot(bx-ax,by-ay),u=((rx-ax)*(bx-ax)+(ry-ay)*(by-ay))/len;
  const a=Math.hypot(rx-p.x,ry-p.y,rz-zs),b=Math.hypot(L.x-rx,L.y-ry,L.z-rz),dr=a+b;
  /* the face's size against the first Fresnel zone at 500 Hz (wavelength 0.686 m) round the point; a point just off
     the face's end or over its top still gets the edge's own return, half the pressure at the edge and fading over a
     zone's width beyond it (EST, the knife edge's diffraction) */
  const rF=Math.sqrt(.686*a*b/dr),off=Math.max(0,-u,u-len,z0-rz,rz-z1);
  if(off>=rF)continue;
  const room=off>0?0:Math.min(u,len-u,rz-z0,z1-rz)+.5*Math.min(len,z1-z0),edge=off>0?.5*(1-off/rF):1;
  const g=f[8]*(d/dr)*(off>0?edge:clamp(room/rF,.25,1))*lobe(rx,ry);
  if(g>.004&&!hidden(p.x,p.y,zs,rx,ry,rz)&&!hidden(rx,ry,rz,L.x,L.y,L.z)){out.push([(dr-d)/ECHO.c,g,f[9],0]);if(why)why.push({x:rx,y:ry,z:rz,kind:off>0?'edge':'face',delay:(dr-d)/ECHO.c,gain:g});}
 }
 const W=ECHO.wood,wood       =[];
 for(const [wx,wy] of woodEdges(L.x,L.y)){
  const a=Math.hypot(wx-p.x,wy-p.y,zs-gs-1.5),b=Math.hypot(L.x-wx,L.y-wy,L.z-gl-1.5),dr=a+b;
  const g=W.beta*(d/dr)*lobe(wx,wy);
  if(g>.004){wood.push([(dr-d)/ECHO.c,g,W.fc,0]);if(why)why.push({x:wx,y:wy,z:1.5,kind:'wood',delay:(dr-d)/ECHO.c,gain:g});}
 }
 wood.sort((q     ,r     )=>r[1]-q[1]);
 const all=out.concat(wood.slice(0,W.keep)).filter((t     )=>t[0]>.002).sort((q     ,r     )=>r[1]-q[1]).slice(0,ECHO.most);
 /* (Relief) and the hills' own, after the near faces have had their places */
 const hills=reliefTaps(p,pl,d,zs,lobe,why);
 if(hills)for(const t of hills)all.push(t);
 return all.length?all:null;
}

/* ---- (Relief) the terrain's own echoes -------------------------------------------------------------------------------

   A shot among hills is answered by the hillsides that face it: each patch of slope that both the gun and the ear can see
   gives back part of what reaches it, scattered rather than mirrored (a hillside is rough at a wavelength's size: grass,
   scrub, stones), so its answer goes all round as Lambert's law has it, and at the ear
     g = (d / (a b)) sqrt(A cos(i) cos(r) rho / pi)
   against the direct sound (amplitude), d the direct path, a and b the paths to the patch and on to the ear, A the
   patch's area along its slope, i and r the angles of the sound in and out against its normal, rho the share of the sound
   the ground gives back (EST: grass and scrub some 0.35; under the trees the wood's edge has it already). Its delay is its
   path's length over the direct's. The patches the ear can see are found once for where it stands (a viewshed over the
   battle's own ground, sim.heightAt, out to `reach`, again when the ear has moved `moved` m); for a shot, the strongest
   of them by that rule are tested for the gun's own sight of them, and summed into `bin` s of delay (a hillside's answer
   is many patches a few milliseconds apart: one echo, smeared), the strongest `most` bins kept as the shot's late taps,
   each darkened by the air over its path (EST: as `fc` Hz at a kilometre, falling as the path's length to the 0.7). A
   hillside 500 m off answers a rifle fired 2 m from the ear some 55 dB under the bang and 2.9 s late; from 100 m off the
   shot, where the direct is 34 dB weaker, the echo is plainly heard: the valley's rolling answer to distant fire. */
const RELIEF     ={on:true,cell:60,reach:3000,step:40,clear:2,rho:.35,top:160,bin:.025,most:6,lateAt:2,lateMost:2,rock:1.4,rhoRock:.9,moved:30,fc:4000,minG:3e-6,each:3e-7,above:25,budget:800,beyond:true,stats:{views:0,ms:0}};
/* (Answering hills) the ground the hills' echoes are found on: the battle's own on its map, and past its edges its world's
   (sim.worldGround, war-battle.js: the country made at 10 m out to its margin, then the atlas's), so the hills past the
   map's edge answer too (`beyond`; off, as before: nothing past the edge). The view reaches 3 km (it had 1.5): a ridge that
   far answers 17 s after the shot. A patch is kept for the sum while it gives `each` or more alone, and a bin of them heard
   when they give `minG` together (-110 dB under the direct: a rifle 2 m off is some 150 dB at its peak, so a far ridge's
   -95 dB is 55 dB in a valley whose quiet is 30; whether it is heard is the ear's to say, by the place's floor) (it had been each patch on its own: a hillside 3 km off is a hundred faint patches that
   together are plainly heard in a quiet valley); the strongest `top` patches tested, the strongest `most` bins kept. */
function reliefGround(a        ,b        ){
 if(RELIEF.beyond&&sim.worldGround&&sim.map&&(a<0||b<0||a>sim.map.w||b>sim.map.h)){const g=sim.worldGround(a,b);return g===g?g:0;}
 return sim.heightAt(a,b)||0;
}
let reliefView     =null;
/* the patches the ear at (x, y, z) can see, facing it: [x, y, h, nx, ny, nz, A] each */
/* (Ridge 7.255) the patches round the ear in the order they are looked at: nearest first, so a view part-built has the near
   slopes, which answer loudest and soonest */
let reliefOrder     =null;
function reliefRing(n     ){
 if(reliefOrder&&reliefOrder.n===n)return reliefOrder.ij;
 const ij       =[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)ij.push([i,j,i*i+j*j]);
 ij.sort((a     ,b     )=>a[2]-b[2]||a[0]-b[0]||a[1]-b[1]);
 reliefOrder={n,ij};return ij;
}
function reliefFrom(x     ,y     ,z     ){
 let v=reliefView;
 /* a new view when the ear has moved; built a slice (RELIEF.budget patches) a call, the patches found so far heard meanwhile,
    so no one moment pays for the whole of a country's ground (its heights may be dear: an atlas's) */
 if(!(v&&Math.hypot(v.x-x,v.y-y)<RELIEF.moved&&Math.abs(v.z-z)<RELIEF.moved&&v.sim===sim))v=reliefView={x,y,z,sim,cells:[],k:0};
 const c=RELIEF.cell,n=Math.ceil(RELIEF.reach/c),side=2*n+1;
 if(v.k>=side*side)return v.cells;
 const t0=typeof performance!=='undefined'?performance.now():0,H=reliefGround;
 const out=v.cells,W=sim.map?sim.map.w:Infinity,Hm=sim.map?sim.map.h:Infinity;x=v.x;y=v.y;z=v.z;
 for(let left=RELIEF.budget;left>0&&v.k<side*side;left--,v.k++){
  const o=reliefRing(n)[v.k],i=o[0],j=o[1];
  const cx=Math.round(x/c)*c+i*c,cy=Math.round(y/c)*c+j*c,dx=cx-x,dy=cy-y,r=Math.hypot(dx,dy);
  if(r<2*c||r>RELIEF.reach||(!(RELIEF.beyond&&sim.worldGround)&&(cx<0||cy<0||cx>W||cy>Hm)))continue;
  const h=H(cx,cy),gx=(H(cx+c/2,cy)-H(cx-c/2,cy))/c,gy=(H(cx,cy+c/2)-H(cx,cy-c/2))/c,m=Math.hypot(gx,gy,1),nx=-gx/m,ny=-gy/m,nz=1/m;
  /* it faces the ear (its normal toward him, more than grazing) */
  const ex=x-cx,ey=y-cy,ez=z-h,el=Math.hypot(ex,ey,ez)||1;if((nx*ex+ny*ey+nz*ez)/el<.05)continue;
  if(!seen(x,y,z,cx,cy,h+RELIEF.clear,H))continue;
  /* (Answering hills) its crag, if it has one: the steepest face of 20 m in it, standing past `rock` (rise over run), its
     middle and its normal (the patch's slope over 60 m averages a cliff band 10 to 30 m across away) */
  let face     =null,best=RELIEF.rock,steep=0;
  for(let fi=-1;fi<=1;fi++)for(let fj=-1;fj<=1;fj++){const fx=cx+fi*c/3,fy=cy+fj*c/3,hx=(H(fx+10,fy)-H(fx-10,fy))/20,hy=(H(fx,fy+10)-H(fx,fy-10))/20,s=Math.hypot(hx,hy);
   if(s>RELIEF.rock)steep++;
   if(s>best){const fm=Math.hypot(hx,hy,1),fnx=-hx/fm,fny=-hy/fm,fnz=1/fm;if((fnx*(x-fx)+fny*(y-fy))>0){best=s;face=[fx,fy,H(fx,fy),fnx,fny,fnz];}}}
  /* ...and the share of the patch that is rock (of 9 places in it), its area along its own face */
  out.push(face?[cx,cy,h,nx,ny,nz,c*c/nz,...face,steep/9,(steep/9)*c*c/face[5]]:[cx,cy,h,nx,ny,nz,c*c/nz]);
 }
 if(v.k>=side*side)RELIEF.stats.views++;RELIEF.stats.ms+=(typeof performance!=='undefined'?performance.now():0)-t0;
 return out;
}
/* whether the ground stands between (ax, ay, az) and (bx, by, bz), sampled every RELIEF.step m */
function seen(ax     ,ay     ,az     ,bx     ,by     ,bz     ,H     ){
 const L=Math.hypot(bx-ax,by-ay),n=Math.max(1,Math.floor(L/RELIEF.step));
 for(let k=1;k<n;k++){const t=k/n;if(H(ax+(bx-ax)*t,ay+(by-ay)*t)>az+(bz-az)*t)return false;}
 return true;
}
function reliefTaps(p     ,pl     ,d     ,zs     ,lobe     ,why      ){
 const L=pl.listener;if(!RELIEF.on||!sim.heightAt||!L||L.hull||L.inside||pl.inside)return null;
 if(L.z-(sim.heightAt(L.x,L.y)||0)>RELIEF.above)return null;                  // from high over it, the ground is a floor, not a wall
 const cells=reliefFrom(L.x,L.y,L.z);if(!cells.length)return null;
 const H=reliefGround,cand       =[];
 for(const q of cells){
  const ax=q[0]-p.x,ay=q[1]-p.y,az=q[2]-zs,a=Math.hypot(ax,ay,az),bx=L.x-q[0],by=L.y-q[1],bz=L.z-q[2],b=Math.hypot(bx,by,bz);
  const ci=-(q[3]*ax+q[4]*ay+q[5]*az)/a,cr=(q[3]*bx+q[4]*by+q[5]*bz)/b;if(ci<=0||cr<=0)continue;
  /* (Answering hills) a patch with rock in it answers as soil over the rest of it and as rock over its crag: the rock on
     its own face (steep, looking out over the valley, more nearly at the ear than the slope round it) and giving back
     `rhoRock` of what reaches it where grass and scrub give `rho` (EST: bare rock takes some 2 to 5 % of the sound it is
     struck by). A crag is rough and faceted: it answers all round, not as a mirror. A mirror's echo back to an ear by the
     gun would need a face square to it within some 2 degrees (15 m over 500 m), which no face of the country at 10 m holds
     (tried: a 72 or 87 degree face sends a level shot down into the ground at its foot) */
  let g2=q[6]*ci*cr*RELIEF.rho*(q.length>13?1-q[13]:1);
  if(q.length>13){const fx=q[7],fy=q[8],fz=q[9],fax=fx-p.x,fay=fy-p.y,faz=fz-zs,fa=Math.hypot(fax,fay,faz),fbx=L.x-fx,fby=L.y-fy,fbz=L.z-fz,fb=Math.hypot(fbx,fby,fbz);
   const fi=-(q[10]*fax+q[11]*fay+q[12]*faz)/fa,fr=(q[10]*fbx+q[11]*fby+q[12]*fbz)/fb;if(fi>0&&fr>0)g2+=q[14]*fi*fr*RELIEF.rhoRock;}
  const g=(d/(a*b))*Math.sqrt(g2/Math.PI)*lobe(q[0],q[1]);
  if(g>RELIEF.each)cand.push([g,a,b,q]);

 }
 cand.sort((u     ,v     )=>v[0]-u[0]);
 const bins=new Map();

 for(const [g,a,b,q] of cand.slice(0,RELIEF.top)){
  if(!seen(p.x,p.y,zs,q[0],q[1],q[2]+RELIEF.clear,H))continue;
  const dl=(a+b-d)/ECHO.c,k=Math.round(dl/RELIEF.bin),e=bins.get(k)||{E:0,dl:0,ab:0};
  e.E+=g*g;e.dl+=dl*g*g;e.ab+=(a+b)*g*g;bins.set(k,e);
  if(why)why.push({x:q[0],y:q[1],z:q[2],kind:'hill',delay:dl,gain:g});
 }
 const out       =[];
 for(const e of bins.values()){if(e.E<RELIEF.minG*RELIEF.minG)continue;const ab=e.ab/e.E;out.push([e.dl/e.E,Math.sqrt(e.E),clamp(RELIEF.fc*Math.pow(1000/ab,.7),500,12000),0]);}
 out.sort((u     ,v     )=>v[1]-u[1]);
 /* (Answering hills) the strongest `most` of the first answers, and of those after `lateAt` s the strongest `lateMost` in
    each doubling of the delay (2 to 4 s, 4 to 8, 8 and on), each kept by its own place in time: a far ridge's answer comes
    into the quiet after the near slopes' have died, weaker than any of them and plainly heard, and the farther ridges after
    it, a valley's rolling answer (it had been the strongest `most` of all, the near slopes every time) */
 const kept=out.filter((u     )=>u[0]<RELIEF.lateAt).slice(0,RELIEF.most);
 for(let lo=RELIEF.lateAt;lo<RELIEF.lateAt*8;lo*=2)kept.push(...out.filter((u     )=>u[0]>=lo&&(lo*2>=RELIEF.lateAt*8||u[0]<lo*2)).slice(0,RELIEF.lateMost));
 return kept.length?kept:null;
}
window.CinderSoundscape.relief={model:RELIEF,reliefTaps,reliefFrom};
window.CinderSoundscape.echoTaps=echoTaps;window.CinderSoundscape.echo=ECHO;window.CinderSoundscape.groundTaps=groundTaps;window.CinderSoundscape.echoFaces=echoFaces;
/* How far the field is lifted for a listener this far off. */

/* ---- hearing damage: a remembered preference ---------------------------------------------------- */
let hearing=(()=>{try{return localStorage.getItem('cinderline.hearing')!=='off';}catch(e){return true;}})();
/* Beside the lighting choice, which environment-ui.js builds after this file has loaded: so once the
   page's scripts have all run. */
function hearingControl(){
 const lighting=document.querySelector('#battleLighting');
 if(!lighting||document.querySelector('#hearingDamage'))return;
 lighting.closest('label') .insertAdjacentHTML('afterend',
  '<label class="setup-label setup-toggle"><input id="hearingDamage" type="checkbox"'+(hearing?' checked':'')+'> HEARING'+
  '<span>A burst or a shot close to where you are listening leaves your ears ringing and everything muffled for a few seconds.</span></label>');
 document.querySelector('#hearingDamage') .addEventListener('change',(e     )=>{
  hearing=e.target .checked;try{localStorage.setItem('cinderline.hearing',hearing?'on':'off');}catch(err){}
  if(audio&&audio.player)audio.player.hearingDamage=hearing;
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hearingControl);else hearingControl();
const enable=enableAudio;
enableAudio=function(){enable();if(audio&&audio.player){audio.player.hearingDamage=hearing;
 if(!audio.primedSenses){audio.primedSenses=true;try{audio.player.buffers('near','slap');}catch(e){}}}};

/* ---- the place a sound is made in ---------------------------------------------------------------- */

function buildingAt(x     ,y     ){
 for(const b of buildingsNear('at',x,y)){
  if(b.roofless||b.ruined)continue;
  if(Math.abs(x-b.x)<b.w/2-.2&&Math.abs(y-b.y)<b.d/2-.2){
   if(b.courtyards&&b.courtyards.some((c     )=>x>c.x0&&x<c.x1&&y>c.y0&&y<c.y1))return null;
   return b;
  }
 }
 return null;
}
/* Street or open: how much of the horizon within twenty metres is building. Memoised on a 4 m grid,
   per operation. */
let openKey='',openMemo=new Map();
function openness(x     ,y     ){
 const key=sim.operationSeed+':'+(sim.buildings||[]).length;
 if(key!==openKey){openKey=key;openMemo=new Map();}
 const k=Math.round(x/4)+','+Math.round(y/4);
 let v=openMemo.get(k);
 if(v!==undefined)return v;
 let walled=0;
 const near=buildingsNear('near',x,y,20);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,ex=x+Math.cos(a)*20,ey=y+Math.sin(a)*20;
  for(const b of near){
   if(b.ruined)continue;
   const hit=CinderSim.segmentBox({x,y,z:1.5},{x:ex,y:ey,z:1.5},{x:b.x,y:b.y,z:0,w:b.w,d:b.d,h:4});
   if(hit){walled++;break;}
  }
 }
 v=walled/8;openMemo.set(k,v);
 return v;
}
/* (The country at scale) Whether a place is in a zone: a wood of the world's by its own outline (trees.js S.inGrove),
   any other by its disc. */
const inZone=(z     ,x     ,y     )=>z.type==='grove'&&CinderSim.Simulation.inGrove?CinderSim.Simulation.inGrove(z,x,y):Math.hypot(z.x-x,z.y-y)<z.r;
/* The outdoor space at a place: street, wood, open ground or snow. */
function outdoorEnvAt(x     ,y     ){
 const snow=sim.biome&&sim.biome.key==='winter'||sim.weather==='SNOWFALL';
 if((sim.zones||[]).some((z     )=>z.type==='grove'&&inZone(z,x,y))||sim.biome&&sim.biome.key==='woodland'&&openness(x,y)<.2)return'forest';
 if(openness(x,y)>=.38)return'street';
 return snow?'snow':'open';
}
function envAt(p     ){
 const b=buildingAt(p.x,p.y);
 /* (Lined 7.253) a building that says what it is lined with: its own room (sound-level.js roomAcoustics), its own
    answer (gunaudio.js linedEnv: Eyring's time from its surfaces) */
 const Ac=b&&sim.roomAcoustics?sim.roomAcoustics(b):null,G=window.CinderGunAudio;
 if(b&&Ac&&G&&G.linedEnv)return{env:G.linedEnv(Ac.rt),inside:b,outside:outdoorEnvAt(b.x,b.y),acoustics:Ac};
 if(b)return{env:(b.ceiling||0)>3||b.w*b.d>350?'hall':'room',inside:b,outside:outdoorEnvAt(b.x,b.y)};
 return{env:outdoorEnvAt(p.x,p.y),inside:null,outside:null};
}
/* What a foot or a case lands on. */
function onRoad(x     ,y     ){
 for(const r of sim.roads||[]){
  const a=r.points[0],b=r.points[r.points.length-1],w=(r.width||4.5)/2;
  if(Math.abs(a[0]-b[0])<.5){if(Math.abs(x-a[0])<w&&y>=Math.min(a[1],b[1])&&y<=Math.max(a[1],b[1]))return true;}
  else if(Math.abs(y-a[1])<w&&x>=Math.min(a[0],b[0])&&x<=Math.max(a[0],b[0]))return true;
 }
 return false;
}
function surfaceAt(x     ,y     ){
 const b=buildingAt(x,y);
 if(b)return(b.ceiling||0)>3?'hard':'floor';
 /* Standing in the sea or a river (Hunters 4.2): what he lands on is water. */
 if(sim.waterDepth&&sim.waterDepth(x,y)>.06)return'water';
 /* Wet sand along the water's edge, dry sand above it. */
 if(sim.shoreAt){const s=sim.shoreAt(x,y);if(s==='sand')return'sand';}
 for(const z of sim.zones||[])if(inZone(z,x,y)){if(z.type==='rubble')return'rubble';if(z.type==='mud')return'mud';if(z.type==='grove')return'grass';}
 const wet=sim.weather==='RAIN'||sim.weather==='STORM';
 const key=sim.biome&&sim.biome.key;
 if(onRoad(x,y))return key==='winter'?'snow':wet?'water':'hard';
 if(key==='winter'||sim.weather==='SNOWFALL')return'snow';
 if(key==='ashen')return'rubble';
 /* Arid ground is sand and stone; the summer steppe is baked earth and burnt grass — which is what the
    depot's training grounds are. Both used to be gravel and a wet lawn. */
 if(key==='arid')return wet?'mud':'sand';
 if(key==='summer')return wet?'mud':'dry';
 return wet||key==='thaw'?'mud':'grass';
}
function groundMaterial(x     ,y     ){
 const s=surfaceAt(x,y);
 return s==='snow'?'snow':s==='mud'?'mud':s==='water'?'water':s==='hard'?'concrete':s==='floor'?'wood':s==='rubble'?'brick':s==='sand'?'sand':'earth';
}

/* ---- the ear ------------------------------------------------------------------------------------ */

/* (Your sound 7.147.5) The player's own settings for what he hears, kept in this browser: whether the free camera is a
   microphone standing in the wind (it hears the wind's noise at its own height, as before Still air) or a sheltered one
   (it hears only what the wind moves), and a level for each kind of sound, multiplying what the battle's laws give it:
   the battle and the world (every shot, voice and engine, through the player's bus), the wind (its bed, the street's
   whistle, the leaves) and the rain. 1 is the laws' own level. They change what reaches the speakers, nothing in a battle.
   (On camera) And what listens: 'ear', an ear with nothing in it (The blast), or 'camera', a camera's microphone at the
   same place (gunaudio.js CAM: its capsule overloads, its automatic level pumps), as the clips of the reference folder
   were made.
   (On air 7.296) A camera listens unless the player picks the ear (the top bar's icon or the panel; `picked` keeps that a
   choice). Settings kept before this edition held 'ear' only because it was the default then, written with whatever else
   was set, so a kept 'ear' without `picked` is read as the default and a camera listens. Decided 2026-12-06.
   (Both ears 7.300) And the radio's (radio-ears.js, comms-ui.js): radioSplit, the two sides' nets each in its own half of
   the head (off: our own net only, in both ears alike, as before); radioLeft, whose half is the left ('blue' or 'red');
   radioPlace, where a station is in its half ('placed' where he stands, 'middle' all from its half's middle, 'cups' all
   in the one earphone, nothing of it in the other); radioFar, how much quieter a station ten times farther is, in dB;
   radioLevel, the radio's own level, the radio panel's slider, kept. */
const PREFS     =(()=>{const d={micInWind:false,battle:1,wind:1,rain:1,hearAs:'camera',picked:false,range:50,shield:'none',
  radioSplit:true,radioLeft:'blue',radioPlace:'placed',radioFar:6,radioLevel:.85};
 try{const s=typeof localStorage!=='undefined'?localStorage.getItem('cinderline.sound'):null;if(s){const o=JSON.parse(s);Object.assign(d,o);if(!o.picked)d.hearAs='camera';}}catch(e){}
 return d;})();
/* what each setting may hold; anything else is a level, 0 to 2 */
const num=(v     ,dflt        )=>Number.isFinite(+v)&&v!==''&&v!==null?+v:dflt;
const PREF_OK     ={micInWind:(v     )=>!!v,picked:(v     )=>!!v,hearAs:(v     )=>v==='camera'?'camera':'ear',
 shield:(v     )=>v==='foam'||v==='fur'?v:'none',range:(v     )=>clamp(+v||50,30,100),
 radioSplit:(v     )=>!!v,radioLeft:(v     )=>v==='red'?'red':'blue',radioPlace:(v     )=>v==='middle'||v==='cups'?v:'placed',
 radioFar:(v     )=>clamp(num(v,6),0,12),radioLevel:(v     )=>clamp(num(v,.85),0,1)};
function setPrefs(p     ){
 for(const k in p){if(!(k in PREFS))continue;PREFS[k]=PREF_OK[k]?PREF_OK[k](p[k]):clamp(+p[k]||0,0,2);}
 if('hearAs' in p&&!('picked' in p))PREFS.picked=true;
 try{if(typeof localStorage!=='undefined')localStorage.setItem('cinderline.sound',JSON.stringify(PREFS));}catch(e){}
 floorCache.at=-1;   // the place's noise is heard afresh under the new setting
 return PREFS;
}
window.CinderSoundscape.prefs=PREFS;window.CinderSoundscape.setPrefs=setPrefs;
/* (One ear) the ear's range as it stands (updateWorld): its share k, where it is going, the place's noise it is from */
const EARK     ={k:null,target:1,floor:null,at:null};window.CinderSoundscape.range=EARK;
/* Whether the wind's noise is at this ear: a head (a man's) out of doors, a hull's skin, or the free camera when it is
   set to be a microphone in the wind; never in a room. */
const inWind=(L     )=>!!((L.head&&!L.inside)||L.hull||(PREFS.micInWind&&!L.inside));

/* The noise of the place the listener is in, in dB: the quiet of the field or the town, the wind where
   he is, the rain on everything. Recomputed a few times a second. */
let floorCache     ={at:-1,db:36};
/* ...and what a registered hook adds to it (the din of the fight masking what is under it: Din, through the tap). */
function noiseFloor(L     ){const db=placeFloor(L),T=TAP();return T&&T.floor?T.floor(L,db):db;}
function placeFloor(L     ){
 const now=performance.now();
 if(now-floorCache.at<250&&floorCache.x===L.x&&floorCache.z===L.z)return floorCache.db;
 const night=sim.timeOfDay==='night';
 let e=Math.pow(10,((night?LISTEN.floor.night:LISTEN.floor.day)+(openness(L.x,L.y)>=.38?LISTEN.floor.town:0))/10);
 /* (Hush 7.101) the place without its wind, kept beside the whole: the wind bed is heard by how far the wind's
    noise stands over the rest (updateWorld) */
 let rest=e;
 const w=sim.wind||{speed:0,gust:1};
 const above=Math.max(2,L.z-L.ground);
 /* `gust` is the peak over the mean (environment.js, storm.js); what the ear integrates is nearer the
    mean, with a share of the gusts. */
 const wa=typeof sim.windAt==='function'?sim.windAt(L.x,L.y,above):null;
 /* (The wind) the battle's own wind at the listener, its gusts as they pass (sward.js windAt), as the men hear through it */
 const v=wa?Math.hypot(wa.x,wa.y):(w.speed||0)*(1+((w.gust||1)-1)*.35)*Math.log(above/LISTEN.roughness)/Math.log(10/LISTEN.roughness);
 /* (Still air) the wind's noise at an ear is the air tearing past a head or a hull: none where neither stands */
 const eField=e;let eWind=0,eRain=0;
 let fxWind=0;
 if(inWind(L)){const N=WNL(),W=N?N.spec(Math.max(0,v),above):null;eWind=W?(W.LA>-1e9?Math.pow(10,W.LA/10):0):Math.pow(10,windLevel(v,above)/10);fxWind=W?W.fx:0;e+=eWind;}
 const rain=LISTEN.rainAt[sim.weather];
 if(rain){const r=Math.pow(10,(rain-LISTEN.rainPerDecade*Math.max(0,Math.log10(above/10)))/10);e+=r;rest+=r;eRain=r;}
 /* (Live air) the same floor band by band (floorBands): the field's quiet as pink noise, the wind at a head as its
    eddies' -8/3 slope (In the wind 7.250's law), the rain as white */
 const bands=floorBands(eField,eWind,eRain,fxWind);
 /* (The drone 7.105) inside a hull: the cabin's own noise (A-weighted), and what comes in of the place outside less the
    hull's loss; the wind outside is judged against the cabin as heard from outside the skin (its noise plus the loss) */
 if(L.hull){const cab=hullOf(L.hull) .dbA,lo=L.hull.loss;
  floorCache={at:now,x:L.x,z:L.z,db:10*Math.log10(Math.pow(10,cab/10)+e*Math.pow(10,-lo/10)),rest:cab+lo,hull:L.hull}       ;return floorCache.db;}
 floorCache={at:now,x:L.x,z:L.z,db:10*Math.log10(e),rest:10*Math.log10(rest),bands}       ;
 return floorCache.db;
}
/* (Live air) The floor, band by band: each part of it at its A-weighted level spread by its own shape (gunaudio.js
   slopeProfile): the field's quiet by pink noise (EST: a background of many far sources holds an equal share in each
   octave), the wind's noise at a head by the -8/3 slope of eddies smaller than the head (its band powers as f^-5/3:
   In the wind 7.250's turbulence, the head some 0.2 m across, so its corner U/(pi D) is under the band at any wind
   that is heard), the rain by white noise (EST: a hiss on leaves and the ground, an equal share in each hertz).
   In dB in each octave, unweighted. */
const FLOOR_SHAPE     ={field:null,wind:null,rain:null};
function floorBands(eField        ,eWind        ,eRain        ,fx         ){
 if(!G||!G.slopeProfile)return null;
 if(!FLOOR_SHAPE.field){FLOOR_SHAPE.field=G.slopeProfile(0);FLOOR_SHAPE.rain=G.slopeProfile(1);FLOOR_SHAPE.wind=new Map();}
 /* (At the ear) the wind's by its own law's shape, -5/3 to its corner and -8/3 past it (senses.ts S.earPitch.windDens) */
 let W     =null;if(eWind>0){const k=Math.round((fx||100)/5)*5;W=FLOOR_SHAPE.wind.get(k);
  if(!W){const EP=window.CinderSim&&CinderSim.Simulation&&CinderSim.Simulation.earPitch;W=EP&&G.densProfile?G.densProfile(EP.windDens(Math.max(5,k))):G.slopeProfile(-5/3);if(FLOOR_SHAPE.wind.size>256)FLOOR_SHAPE.wind.clear();FLOOR_SHAPE.wind.set(k,W);}}
 const out=new Float64Array(FLOOR_SHAPE.field.length);
 for(let k=0;k<out.length;k++)out[k]=10*Math.log10(eField*Math.pow(10,FLOOR_SHAPE.field[k]/10)+(W?eWind*Math.pow(10,W[k]/10):0)+eRain*Math.pow(10,FLOOR_SHAPE.rain[k]/10)+1e-30);
 return out;
}
/* (Live air) How plainly a sound of `got` dB(A) at the ear is heard over the floor, band by band: by the band where it
   stands highest over the floor's own (its profile, gunaudio.js profileOf), faded over the same few decibels as the
   whole had been. A sound shaped as the floor is heard as before; one whose energy lies where the floor's does not
   (a cricket's 4 kHz over a wind's rumble) is heard as far under the floor's whole as its best band allows. null when
   the floor's bands or the sound's profile are not known (the whole's rule then). */
function byBand(got        ,prof     ){
 const N=floorCache.bands;if(!prof||!N)return null;
 let m=-Infinity;for(let k=0;k<N.length;k++)m=Math.max(m,got+prof[k]-N[k]);
 const t=clamp((m-LISTEN.fadeFrom)/(LISTEN.fadeTo-LISTEN.fadeFrom),0,1);return t*t*(3-2*t);
}
/* how many dB under the floor's whole a sound of this profile can still be heard, against one shaped as the floor */
function bandAdvantage(prof     ){
 const N=floorCache.bands;if(!prof||!N)return 0;
 const F=floorCache.db;let a=-Infinity;for(let k=0;k<N.length;k++)a=Math.max(a,prof[k]-(N[k]-F));
 return Math.max(0,a);
}
/* How much of a sound of `level` dB at a metre is heard at `r` metres over `floor`: 0 not at all, 1
   plainly. Fades across the threshold rather than cutting. */
function audibility(level     ,r     ,alpha     ,floor     ,loss     ){
 const got=level-20*Math.log10(Math.max(1,r))-(alpha||0)*r-(loss||0);
 const t=clamp((got-floor-LISTEN.fadeFrom)/(LISTEN.fadeTo-LISTEN.fadeFrom),0,1);
 return t*t*(3-2*t);
}
/* Where a sound is, from the listener: range, direction, what is between them, what space it is in and
   how much of it is heard. `z` is the source's height if the caller knows it (a man's rifle is at his
   shoulder, an aircraft is in the air). */
function sourceZ(p     ,z     ){const ground=sim.heightAt?.(p.x,p.y)||0;return Number.isFinite(z)?z:Number.isFinite(p.z)&&p.z>ground-.5?p.z:ground+1.3;}
function place(p     ,z     ,L0      ){
 const L=L0||listener();
 const sz=sourceZ(p,z);
 const dx=p.x-L.x,dy=p.y-L.y,dz=sz-L.z;
 const d=Math.hypot(dx,dy,dz);
 const where=envAt(p);
 /* The line from the sound up to the listener, against the buildings the district is made of (plain
    boxes to their roofs). From high up it clears nearly everything, as it should. */
 let occluded=false;
 if(L.inside){
  /* the ear inside a house: what is between it and the sound, wall by wall */
  /* (Lined 7.253) a lined building is one room to the ear, whatever its rooms are to the men */
  const loss=wallLoss(p,L),same=where.inside===L.inside&&(!!where.acoustics||roomAt(L.inside,p)===roomAt(L.inside,L));
  const lat=dx*L.right.x+dy*L.right.y,night=sim.timeOfDay==='night';
  return{distance:d,occluded:false,muffled:loss>6,loss,same,env:where.env,inside:where.inside,room:where.inside?roomAt(where.inside,p):null,acoustics:where.acoustics||null,
   env2:where.inside?null:where.env,wet2:0,pan:clamp(lat/Math.max(1,d)*LISTEN.stereo,-1,1),indoor:true,night,
   dx:L.x-p.x,dy:L.y-p.y,listener:L,floor:noiseFloor(L),makeup:1,zs:sz};
 }
 if(!where.inside&&Math.hypot(dx,dy)>4){
  for(const b of buildingsNear('along',p.x,p.y,L.x,L.y)){
   if(b.ruined)continue;
   if(CinderSim.segmentBox({x:p.x,y:p.y,z:sz},{x:L.x,y:L.y,z:L.z},{x:b.x,y:b.y,z:0,w:b.w,d:b.d,h:(b.ceiling||2.8)+.8})){occluded=true;break;}
  }
 }
 const lateral=dx*L.right.x+dy*L.right.y;
 const night=sim.timeOfDay==='night';
 /* (The drone 7.105) heard from inside a hull: through its skin, the low end carrying */
 if(L.hull)return{distance:d,occluded,muffled:true,hullLoss:L.hull.loss,env:'room',inside:null,env2:null,wet2:0,
  pan:clamp(lateral/Math.max(1,d)*LISTEN.stereo,-1,1),indoor:true,night,dx:L.x-p.x,dy:L.y-p.y,listener:L,floor:noiseFloor(L),makeup:1,zs:sz};
 return{distance:d,occluded,muffled:!!where.inside,env:where.env,inside:where.inside,acoustics:where.acoustics||null,
  /* A shot in a room sets the street outside ringing too (gunaudio.js play: env2). */
  env2:where.outside,wet2:where.inside?.8:0,
  pan:clamp(lateral/Math.max(1,d)*LISTEN.stereo,-1,1),indoor:!!where.inside,night,
  dx:L.x-p.x,dy:L.y-p.y,listener:L,floor:noiseFloor(L),makeup:1};
}
/* The same, and whether it is heard: returns null if it is not. `cls` names the kind of sound for a registered loss
   (a voice loses more through a wall than a report's low end). The tap's cheap gate goes first: a sound far under the
   floor even with nothing in the way is not placed at all. What reaches the ear is stamped on it in dB (`db`): the one
   scale the voices are ranked on. */
function heard(p     ,level     ,alpha     ,z      ,cls      ){
 const L=listener(),T=TAP();
 if(T&&T.audibleCheap&&!T.audibleCheap(level,alpha,Math.hypot(p.x-L.x,p.y-L.y,sourceZ(p,z)-L.z),noiseFloor(L),p,L))return null;
 const pl     =place(p,z,L);
 const loss=lossOf(pl,cls||'sound');
 const a=audibility(level,pl.distance,alpha,pl.floor,loss);
 if(a<.02)return null;
 pl.audible=a;pl.db=level-20*Math.log10(Math.max(1,pl.distance))-(alpha||0)*pl.distance-loss;
 return pl;
}
/* How much of what the rain is falling on round the listener is hard — road, roof, wall, rubble —
   rather than grass and earth. From high up the rain heard is the rain over a wide circle, so the
   ground under the middle of the view is only part of it. */
function rainHardness(L     ){
 const one=(x     ,y     )=>{
  const s     =surfaceAt(x,y);
  let h=openness(x,y)>=.38?.72:.35;
  if(s==='hard'||s==='floor'||s==='rubble'||s==='gravel'||s==='water')h+=.18;
  else if(s==='grass'||s==='mud'||s==='dry'||s==='sand')h-=.2;
  return h;
 };
 const r=Math.min(120,Math.max(0,L.z-L.ground)*.6);
 let sum=one(L.x,L.y),n=1;
 if(r>8)for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;sum+=one(clamp(L.x+Math.cos(a)*r,1,sim.map.w-1),clamp(L.y+Math.sin(a)*r,1,sim.map.h-1));n++;}
 return clamp(sum/n,.1,.9);
}
window.CinderSoundscape.place=place;window.CinderSoundscape.inside=INSIDE;window.CinderSoundscape.wallLoss=wallLoss;window.CinderSoundscape.heard=heard;window.CinderSoundscape.envAt=envAt;
window.CinderSoundscape.surfaceAt=surfaceAt;window.CinderSoundscape.listener=listener;window.CinderSoundscape.lossOf=lossOf;window.CinderSoundscape.buildingAt=buildingAt;
window.CinderSoundscape.noiseFloor=()=>noiseFloor(listener());window.CinderSoundscape.audibility=audibility;

/* ---- events ------------------------------------------------------------------------------------ */

/* Supersonic crack, in three dimensions. A round passing near the listener arrives as a shock wave
   BEFORE its own muzzle blast, and only near the trajectory — so from high over the field it is heard
   only when the round passes under a low camera. */
function crack(p     ,pl     ){
 if(p.angle==null||!audio)return;
 const profile=CinderSim.Simulation.weaponProfiles?.[p.weaponId],speed=profile?.speed||880;
 if(speed<=G.SPEED_OF_SOUND)return;
 const L=pl.listener,ground=sim.heightAt?.(p.x,p.y)||0,muzzle=ground+1.4;
 const dx=Math.cos(p.angle),dy=Math.sin(p.angle),ex=L.x-p.x,ey=L.y-p.y,ez=L.z-muzzle;
 const along=ex*dx+ey*dy;
 if(along<=2||along>1000)return;
 const miss=Math.hypot(ex-along*dx,ey-along*dy,ez);
 if(miss>26)return;
 const when=evNow()+along/speed+miss/G.SPEED_OF_SOUND;
 /* (The blast) its db is the report's (the scale the voices are ranked on), not the crack's own level: the ear does not
    take it for the crack's */
 audio.player.crack({miss,distance:miss,pan:pl.pan,when,skipDelay:true,volume:clamp(1-miss/32,0,1),db:pl.db,dx:pl.dx,dy:pl.dy,ear:false});
}

const thunderCache=new Map();
playSound=function(type     ,p     ){
 if(!audioOn||!audio)return;
 const player=audio.player;
 /* Supporting fire: the battery kilometres off, the shell coming in, the aircraft. Its own synthesis
    (support-audio.js), at its own true distance from the listener. */
 if(window.CinderSupportAudio&&CinderSupportAudio.handles(type)){
  const pl=heard(p,LEVEL.support[type]||150,AIR.blast,type==='support-aircraft'||type==='support-gunrun'?(p.z??120):undefined);
  if(!pl)return;
  return void CinderSupportAudio.play(type,p,pl,audio);
 }
 /* The size of a burst is the blast scale the simulation used; indoors the same charge is bigger to
    the ear, and close by it takes the ears away for a while. */
 if(type==='blast'){
  const size=clamp(1.25*(p.size||p.blastScale||1),.3,4);
  const pl     =heard(p,170+18*Math.log10(size),AIR.blast);
  if(!pl)return;
  if(typeof shakeScreen==='function')shakeScreen(size,pl.distance);
  /* (The blast) what it does to the ears is the ear's own law, from the level that reaches them and the place's answer
     (gunaudio.js play: expose): before, a burst stunned within a radius of its size outside, and by its level only for an
     ear in a house */
  /* (Full quality) on the one law the shots are heard by (gunaudio.js earAmp): its reach where a rifle's 157 dB at a
     metre is heard at 18 m, 18 x 10^((L1 - 157)/20) m, and its volume its audibility. It had a reach of 90 + 70 size m and
     a volume up to 1.5: some 6 dB over the law, and past full scale near it, where the speakers' compressor bent it. */
  const L1=170+18*Math.log10(size);
  player.explosion(Object.assign({size,volume:(pl.inside?1.15:1)*pl.audible,
   reference:18*Math.pow(10,(L1-157)/20),wet:pl.inside?1.4:1},pl,{taps:pl.inside||pl.listener.inside?null:(groundTaps(p,pl)||[]).concat(echoTaps(p,pl)||[])}));
  return;
 }
 /* Thunder is rendered for the strike: its range decides whether it is a rip or a roll. The
    simulation already held it back by the time the sound takes to arrive. */
 if(type==='thunder'){
  const pl=place(p,0);
  const D=clamp(p.distance!=null?Math.hypot(p.distance,pl.listener.z-pl.listener.ground):pl.distance,40,9000);
  const k=Math.round(D/150)+':'+((p.x*7+p.y*13)|0)%5;
  let T=thunderCache.get(k);
  if(!T){T=G.renderThunder({distance:D,seed:(Math.abs(p.x*31+p.y*17)|0)%9973});thunderCache.set(k,T);if(thunderCache.size>12)thunderCache.delete(thunderCache.keys().next().value);}
  player.playData(T.data,T.sampleRate,{distance:0,skipDelay:true,volume:clamp(1.35*Math.pow(700/(700+D),.55),.18,1.35),
   pan:clamp(-(pl.dx*pl.listener.right.x+pl.dy*pl.listener.right.y)/Math.max(200,D),-.8,.8),env:'open',wet:.35});
  if(D<180)player.deafen(.5*(1-D/180),evNow());
  return;
 }
 if(type==='impact'){
  const m=p.material||groundMaterial(p.x,p.y);
  const pl     =heard(p,LEVEL.impact[m]??104,AIR.impact,p.z);
  if(pl)player.impact(m,Object.assign({},pl,{volume:.5*pl.audible}));
  return;
 }
 if(type==='ricochet'){
  const pl     =heard(p,LEVEL.ricochet,AIR.crack,p.z);
  if(pl)player.ricochet(p.material||groundMaterial(p.x,p.y),Object.assign({},pl,{volume:.55*pl.audible}));
  return;
 }
 if(type==='reload'){
  const pl     =heard(p,LEVEL.reload,AIR.small);
  /* (Clicks) a change his hands make move by move is heard move by move, as each ends (readHands); the span's one sound
     is for the changes that are not (a belt, a tube, a launcher, a revolver: hands.ts keeps their single span) */
  if(pl&&p&&p._unit&&handsHeard(p._unit,pl))return;
  if(pl)player.reload(shotKey(type,p),Object.assign({},pl,{volume:.85*pl.audible}));
  return;
 }
 if(type==='scream'){
  const voice=p.voice||'male';
  const pl     =heard(p,(LEVEL.scream[voice]||LEVEL.scream.male)+20*Math.log10(clamp(p.volume==null?1:p.volume,.05,2)),AIR.voice,(sim.heightAt?.(p.x,p.y)||0)+.6);
  /* (Struggle 7.236) an effort's sound is counted among effort, not cries (the tap's budgets) */
  if(!pl)return;
  const n=player.scream(voice,Object.assign({},pl,{volume:(p.volume==null?1:p.volume)*pl.audible,rate:p.rate,cat:p.cat||undefined}));
  /* (Cut off 7.347) kept as his, to be stopped when he can no longer make it (sound-tap.js hushVoices) */
  const T=TAP();if(n&&p.by!=null&&T&&T.voiceOf)T.voiceOf(p.by,n,voice);
  return;
 }
 if(type==='hush')return;       // (Cut off 7.347) no sound of its own: what it stops is the tap's (sound-tap.js hushVoices)
 if(type==='glass'){const pl     =heard(p,LEVEL.glass,AIR.small,p.z);if(pl)player.glass(Object.assign({},pl,{volume:.9*pl.audible}));return;}
 if(type==='arc'){
  const pl     =heard(p,LEVEL.arc,AIR.impact,p.z);if(!pl)return;
  player.arc(Object.assign({},pl,{volume:clamp(p.volume||1,.3,1.3)*pl.audible,reference:60}));
  if(pl.distance<10)player.deafen(.25*(1-pl.distance/10),evNow()+pl.distance/G.SPEED_OF_SOUND);return;
 }
 if(type==='melee'){const pl     =heard(p,LEVEL.melee,AIR.small);if(pl)player.impact('flesh',Object.assign({},pl,{volume:.7*pl.audible}));return;}
 /* A shot. A tank gun is loud enough that distance attenuation alone undersells it. */
 const key=shotKey(type,p);
 /* A suppressor takes some twenty-four decibels off the report (stealth.js): no slap off the walls and no
    ringing ears; the crack of the round, below, is the round's and is unchanged. */
 const hushed=!!p.suppressed;
 /* A gun not in the table plays at the level the battle hears it by (sound-level.js: the handguns of pistols.js). */
 const pl     =heard(p,(SHOT[key]||CinderSim.Simulation.soundLevelModel?.peaks?.[key]||LEVEL[type]||157)-(hushed?24:0),AIR.report);
 if(!pl)return;
 if(pl.listener.inside){
  /* (INSIDE) the ear in the house: the room the shot is in rings by its size (a bathroom, a bedroom, a long corridor), the
     first reflections off its own walls come in behind the report when it is the listener's room, and the ears take
     what reached them: a rifle in the same small room is around 160 dB at the ear with its reflections, and two or three
     of them leave everything dull and ringing for a while; the same through a wall is a thud */
  const r=pl.room,area=r?(r.x1-r.x0)*(r.y1-r.y0):30,Ac=pl.acoustics,env=Ac?pl.env:!pl.inside?pl.env:r&&r.kind==='corridor'?'corridor':area<9?'roomSmall':area>40?'hall':'room';
  const taps=pl.same&&(r||Ac)?roomTaps(Ac||r,p,pl.listener,pl.zs||1.4,Ac):null;
  player.shot(key,Object.assign({},pl,{env,taps,volume:(type==='cannon'?1.25:1)*pl.audible*(hushed?.8:1)*(pl.same?1.1:1),wet:(pl.same?1.7:pl.inside?1.2:.8)*(hushed?.5:1)}));
 }else{
 /* (The blast) the ground under it: the shot's image in the ground, a few milliseconds behind it (groundTaps); and
    the faces and the woods round it answering one by one (echoTaps) */
 player.shot(key,Object.assign({},pl,{taps:pl.inside?null:(groundTaps(p,pl)||[]).concat(echoTaps(p,pl)||[]),volume:(type==='cannon'?1.25:1)*pl.audible*(hushed?.8:1),wet:(pl.inside?1.5:pl.env==='street'?1.15:1)*(hushed?.5:1)}));
 }
 /* (The blast) the slap and the stun are the ear's own law now, from the level that reaches it (gunaudio.js play:
    expose): a rifle stunned within 2.6 m and slapped within 9 m outside, and by its level only for an ear in a house; a
    can's 24 dB keeps its shots under both */
 /* The case: on something hard, a tinkle a moment later — if it is close enough to be heard at all. */
 if(type!=='rocket'&&type!=='cannon'){
  const s     =surfaceAt(p.x,p.y);
  if(s==='hard'||s==='floor'||s==='rubble'||s==='gravel'){
   const loss=lossOf(pl,'casing'),a=audibility(LEVEL.casing,pl.distance,AIR.step,pl.floor,loss);
   if(a>.02)player.casing(Object.assign({},pl,{when:evNow()+.32+Math.random()*.4,volume:.28*a,
    db:LEVEL.casing-20*Math.log10(Math.max(1,pl.distance))-AIR.step*pl.distance-loss}));
  }
 }
 if(type!=='rocket'&&key!=='mk19_40')crack(p,pl);
};
if(typeof sim!=='undefined'&&sim)sim.onSound=playSound;

/* ---- what goes on all the time ----------------------------------------------------------------- */

/* A continuous sound at a place: started while it is heard, faded out when it is not. A little
   hysteresis, so a loop on the threshold does not stutter on and off as the camera drifts. */
const live=new Set();
function loopAt(id     ,kind     ,x     ,y     ,level     ,alpha     ,opt     ,z      ){
 const player=audio.player,key=id+':'+kind,L=listener(),T=TAP(),p={x,y};
 /* (Live air) the loop's own take, once it has been made, says how it stands against the floor band by band */
 const buf=player.cache&&player.cache.get('loop:'+kind+':'+((opt&&opt.variant)||'light')),prof=buf&&G.profileOf?G.profileOf(buf):null;
 const F0=noiseFloor(L),adv=prof?bandAdvantage(prof):0;
 if(T&&T.audibleCheap&&!T.audibleCheap(level,alpha,Math.hypot(x-L.x,y-L.y,sourceZ(p,z)-L.z),F0-adv,null,L))return false;
 const pl=place(p,z,L);
 const loss=lossOf(pl,'loop');
 const ab=prof&&!L.hull?byBand(level-20*Math.log10(Math.max(1,pl.distance))-(alpha||0)*pl.distance-loss,prof):null;
 const a=ab!=null?ab:audibility(level,pl.distance,alpha,pl.floor,loss);
 const playing=player.loops&&player.loops.has(key);
 if(a<(playing?.02:.08))return false;
 live.add(key);
 /* its place too (Reverb 7.33): a loop answers its space as a shot does, by the space and the range */
 player.loop(id,kind,Object.assign({distance:pl.distance,pan:pl.pan,occluded:pl.occluded,muffled:pl.muffled,env:pl.env,room:pl.room,inside:pl.inside},opt,
  {acoustics:pl.acoustics||null,volume:(opt.volume==null?1:opt.volume)*a,audible:a,db:level-20*Math.log10(Math.max(1,pl.distance))-(alpha||0)*pl.distance-loss,dx:pl.dx,dy:pl.dy}));
 return true;
}
/* A loop another file owns (Tap 7.0.13: an engine's own voice, a fire's own roar): not started here, so the reaper below
   never sees it either. */
const owned=(key     )=>{const T=TAP();return!!(T&&T.ownsLoop&&T.ownsLoop(key));};
/* Vehicles. Each live vehicle holds an engine loop while it can be heard, with track clatter while a
   tracked one is actually moving and a turret whine while the turret is actually slewing. Playback
   rate carries engine speed, so a vehicle under load reads lower and busier. Lorries have an engine
   too (they were silent), and a helicopter on the field is heard as one. */
function vehicles(){
 for(const v of sim.vehicles||[]){
  const id='veh:'+v.id;
  if(v.editorRemoved||v.hp<=0||v.destroyed||!v.alive||owned(id))continue;
  const cls=sim.vehicleClass?sim.vehicleClass(v):{key:'carrier'};
  const kind=LEVEL.engine[cls.key]?cls.key:'carrier';
  const heavy=cls.key==='tank'?'heavy':'light';
  const mobility=sim.vehicleMobility?sim.vehicleMobility(v):1;
  const load=(v.path&&v.path.length?1:0)*mobility;
  const [idle,work]=LEVEL.engine[kind];
  loopAt(id,'engine',v.x,v.y,idle+(work-idle)*load,AIR.engine,{variant:heavy,volume:.55,rate:.82+load*.4},(sim.heightAt?.(v.x,v.y)||0)+1.2);
  /* A wheeled vehicle does not clatter: that is running gear, and it has tyres. */
  if(load>.05&&!cls.wheeled&&LEVEL.tracks[kind])loopAt(id,'tracks',v.x,v.y,LEVEL.tracks[kind]-(1-load)*6,AIR.engine,{variant:heavy,volume:.5*load,rate:.78+load*.5},(sim.heightAt?.(v.x,v.y)||0)+.4);
  if((v.turretSlew||0)>.05)loopAt(id,'traverse',v.x,v.y,LEVEL.traverse,AIR.buzz,{variant:heavy,volume:.34});
 }
 for(const t of sim.transports||[]){
  if(t.departed||t.hp<=0||t.burnedOut||owned('truck:'+t.id))continue;
  const moving=!!(t.path&&t.path.length);
  const [idle,work]=LEVEL.engine.truck;
  loopAt('truck:'+t.id,'engine',t.x,t.y,moving?work:idle,AIR.engine,{variant:'light',volume:.5,rate:moving?1.08:.86},(sim.heightAt?.(t.x,t.y)||0)+1.2);
 }
 const air=[];
 /* (One rotor, and from One fleet 7.194 always: a mission's record of an aircraft is heard as the aircraft, below) */
 /* Over the river's aircraft (rotors.ts), heard as the extraction's are, each where it is, until its blades run down (Aboard 7.4.3) */
 for(const h of sim.rotors||[])if(h.state!=='GONE'&&h.state!=='WAITING'&&!(h.state==='DOWN'&&sim.time-(h.downAt||0)>12))air.push(['rotor:'+h.id,h]);
 for(const [id,h] of air){
  if(!Number.isFinite(h.x)||!Number.isFinite(h.y)||owned(id))continue;
  const hover=h.state==='DOWN'||h.state==='ON THE GROUND'||h.state==='LANDED'||h.state==='UNLOADING'||h.state==='BOARDING';
  loopAt(id,'rotor',h.x,h.y,LEVEL.rotor,AIR.rotor,{volume:.75,rate:hover?.97:1.03,reference:40},(sim.heightAt?.(h.x,h.y)||0)+(h.z!=null?h.z:h.h||0)+2);
 }
}

/* (The wind) What the wind moves round the listener, heard where it is (gunaudio.js renderRustle): the trees' crowns by
   their kind, their leaf and their size (trees.js), the battle's long grass by its height (sward.js swardGrid), within
   RUST.reach, gathered into RUST.sectors directions about him; each heard from where its leaves are and as loud as the
   gust there now (sward.js windAt at the leaves' height), so a gust going through a wood is heard going through it. The
   level at a metre, by the leaves' area A and the wind's speed v there: a + 10 log10(A / 30 m^2) + 50 log10(v / 5 m/s)
   dB (EST: one crown in a moderate breeze is heard a few metres off over the wind at the ear, a wood well beyond; foliage
   noise rises some 15 dB for a doubling of the wind). The leaves' places are gathered again every 1.5 s or 3 m. */
const RUST     ={on:true,reach:45,sectors:8,a:{leaves:58,pines:54,twigs:46,grass:46},slope:50,cache:null,heard:0};
function rustle(L     ){
 if(!RUST.on||typeof sim.windAt!=='function'){RUST.heard=0;return;}
 const C     =RUST.cache;
 if(!C||C.sim!==sim||Math.hypot(C.x-L.x,C.y-L.y)>3||performance.now()-C.at>1500){
  const SN=RUST.sectors,acc       =[];for(let i=0;i<SN;i++)acc.push({});
  const add=(kind     ,x     ,y     ,z     ,area     )=>{const a=Math.atan2(y-L.y,x-L.x),s=((Math.floor((a+Math.PI)/(2*Math.PI)*SN))%SN+SN)%SN,o     =acc[s][kind]||(acc[s][kind]={w:0,x:0,y:0,z:0});o.w+=area;o.x+=x*area;o.y+=y*area;o.z+=z*area;};
  const R=RUST.reach,R2=R*R;
  for(const t of sim.trees||[]){if(t.felled||t.kind==='dead')continue;const dx=t.x-L.x,dy=t.y-L.y;if(dx*dx+dy*dy>R2)continue;
   add(t.kind==='conifer'?'pines':t.inLeaf?'leaves':'twigs',t.x,t.y,(t.crownZ||3)+(t.crownR||2),Math.PI*(t.crownR||2)*(t.crownR||2)*(t.leaf||.3));}
  const G=sim.swardGrid?sim.swardGrid():null;
  if(G&&G.maxH>=.25)for(let y=L.y-R;y<=L.y+R;y+=3)for(let x=L.x-R;x<=L.x+R;x+=3){const dx=x-L.x,dy=y-L.y;if(dx*dx+dy*dy>R2)continue;
   const i=Math.floor(x/G.c),j=Math.floor(y/G.c);if(i<0||j<0||i>=G.w||j>=G.h)continue;const h=G.hgt[j*G.w+i]/100;if(h<.25)continue;add('grass',x,y,h,9*h);}
  const src       =[];acc.forEach((o     ,s)=>{for(const k in o){const q=o[k];src.push({key:'rustle-'+s+'-'+k,kind:k,x:q.x/q.w,y:q.y/q.w,z:q.z/q.w,area:q.w});}});
  RUST.cache={sim,x:L.x,y:L.y,at:performance.now(),src};
 }
 let heard=0;
 /* (Hush 7.101) no cut at 1 m/s: the level's own slope (50 dB a decade of the wind) takes a lull's leaves under
    hearing, and loopAt fades them by the same rule, with its hysteresis, as everything else. Cut there, a light wind's
    gusts going over 1 m/s and back stopped and started every sector's loop, from its first sample, as they passed. */
 /* (Crickets 7.252) long grass by the wind sweeping over it at 2 m: by the ground's log profile the air at its own tips
    (half a metre, over ground of 0.1 m roughness) is all but still, and the meadow was silent in any breeze; its stalks
    are swayed by the gusts running over the field above them (the waves that cross a meadow), not by that */
 for(const q of RUST.cache .src){const w=sim.windAt(q.x,q.y,q.kind==='grass'?Math.max(2,q.z):q.z),v=Math.max(.2,Math.hypot(w.x,w.y));
  if(loopAt(q.key,'rustle',q.x,q.y,RUST.a[q.kind]+10*Math.log10(q.area/30)+RUST.slope*Math.log10(v/5),AIR.small,{variant:q.kind,volume:PREFS.wind,pref:PREFS.wind,reference:10},q.z))heard++;}
 RUST.heard=heard;
}
/* (Crickets 7.252) The insects the battle says are singing (insects.ts: where they live, when they sing, what has
   hushed them), heard round the listener. The ground is asked every INSECT.step m out to INSECT.reach for its callers
   now; each caller is a point source of its kind's level at a metre, falling as 1/r^2 and losing INSECT.alpha dB a metre
   to the grass and the ground it sings a hand above (EST: a song of 4 to 9 kHz sung low over vegetation); they are
   summed by sector and kind, and each sum is one loop of that kind's chorus (gunaudio.js renderChorus, at the air's
   temperature to 2 °C, so the crickets chirp at Dolbear's rate) at the callers' centre, at the level the sum gives (the
   one law); the cicadas in the crowns the same. Asked again as the listener moves 2 m, or every INSECT.every s. */
const INSECT     ={on:true,reach:60,step:3,sectors:8,alpha:.12,every:.8,cache:null,heard:0,last:null};
function insectsHeard(L     ){
 const SM=window.CinderSim&&CinderSim.Simulation,M=SM&&SM.insectModel;
 if(!INSECT.on||!M||typeof sim.insectsAt!=='function'||typeof sim.insectActivity!=='function'){INSECT.heard=0;return;}
 const now=performance.now(),C0=INSECT.cache;
 if(!C0||C0.sim!==sim||Math.hypot(C0.x-L.x,C0.y-L.y)>2||now-C0.at>INSECT.every*1000){
  const wl=typeof sim.windAt==='function'?sim.windAt(L.x,L.y,2):null,w2=wl?Math.hypot(wl.x,wl.y):0;
  const act     ={cricket:sim.insectActivity('cricket',w2),grasshopper:sim.insectActivity('grasshopper',w2)},aC=sim.insectActivity('cicada',w2);
  const K=M.kinds,SN=INSECT.sectors,acc       =[];for(let i=0;i<SN;i++)acc.push({});
  const add=(kind     ,x     ,y     ,z     ,n     )=>{const r=Math.max(1,Math.hypot(x-L.x,y-L.y,z-L.z)),e=n*Math.pow(10,(K[kind].L1-INSECT.alpha*r)/10)/(r*r);
   const a=Math.atan2(y-L.y,x-L.x),sc=((Math.floor((a+Math.PI)/(2*Math.PI)*SN))%SN+SN)%SN,o     =acc[sc][kind]||(acc[sc][kind]={e:0,x:0,y:0,z:0,n:0});
   o.e+=e;o.x+=x*e;o.y+=y*e;o.z+=z*e;o.n+=n;};
  const R=INSECT.reach,st=INSECT.step,A=st*st;
  if(act.cricket>0||act.grasshopper>0){const out     ={};
   for(let y=L.y-R;y<=L.y+R;y+=st)for(let x=L.x-R;x<=L.x+R;x+=st){const dx=x-L.x,dy=y-L.y;if(dx*dx+dy*dy>R*R)continue;
    sim.insectsAt(x,y,act,out);if(!(out.cricket>0||out.grasshopper>0))continue;const g=(sim.heightAt?.(x,y)||0)+.1;
    if(out.cricket>0)add('cricket',x,y,g,out.cricket*A);if(out.grasshopper>0)add('grasshopper',x,y,g,out.grasshopper*A);}}
  if(aC>0&&typeof sim.insectsInTree==='function')for(const t of sim.trees||[]){const dx=t.x-L.x,dy=t.y-L.y;if(dx*dx+dy*dy>R*R)continue;
   const n=sim.insectsInTree(t,aC);if(n>0)add('cicada',t.x,t.y,(sim.heightAt?.(t.x,t.y)||0)+(t.crownZ||3),n);}
  const T=sim.airTempC?sim.airTempC():20,band=2*Math.round(T/2),src       =[];
  acc.forEach((o     ,sc)=>{for(const k in o){const q=o[k];if(!(q.e>0))continue;const x=q.x/q.e,y=q.y/q.e,z=q.z/q.e,d=Math.max(1,Math.hypot(x-L.x,y-L.y,z-L.z));
   /* the sum's level at the ear, as a level at a metre from its centre for loopAt to bring back by the same way */
   src.push({key:'ins-'+sc+'-'+k,kind:k,x,y,z,n:q.n,L1:10*Math.log10(q.e)+20*Math.log10(d)+AIR.small*d});}});
  INSECT.cache={sim,x:L.x,y:L.y,at:now,src,act,aC,T,band};
 }
 let heard=0;const C=INSECT.cache;
 for(const q of C.src)if(loopAt(q.key,'chorus',q.x,q.y,q.L1,AIR.small,{variant:q.kind+':'+C.band,reference:10},q.z))heard++;
 INSECT.heard=heard;INSECT.last={act:C.act,cicada:C.aC,tempC:C.T,sources:C.src.length};
}
window.CinderSoundscape.insects={model:INSECT,heard:insectsHeard};
/* (Beeps 7.260) The battle's sounders (beeps.js: what beeps, why and when) heard round the listener. Each beep is played
   at its own battle time (the tap's clock, so a beep the battle sets down ahead lands on its moment), made by its own
   transducer and drive (gunaudio.js renderBeep), at its level at the ear by the one law: its level at a metre less the
   spreading, the air's absorption at its own frequency (ISO 9613-1 by the battle's air, so a reversing alarm a few
   hundred metres off is the alarm and a smoke alarm's top is gone), and what is in the way: a building between them
   takes more off a high tone than a low one (diffraction over it, Maekawa's 10 log10 N: 10 dB a decade of frequency over
   1 kHz, EST). Whether it is heard at all is the battle's own rule for a tone (beeps.js toneThreshold): over the din in
   the ear's filter at its pitch, so a 3 kHz alarm is heard where a voice of the same dB(A) would not be. Its harmonics
   die with distance faster than it does (the air takes the square of the frequency): its buffer is softened over them by
   the difference. */
const BEEPS     ={on:true,reach:3000,ahead:.35,behind:.06,done:new Map(),heard:0,played:0,last:null,ground:true,eddies:true};
/* the man the player looks through, if any (pov.js) */
const povId=()=>{const P=window.CinderGL&&window.CinderGL.pov;if(!P||!P.on||!P.target)return null;return typeof P.target==='object'?P.target.id:P.target;};
/* (Beeps, the texture) A beep's buffer: its unit's own transducer (its pitch's share of the device's moves the
   resonance with it, as a unit's plate is the unit's) and its drive's glide and sag.
   (Sounders aboard) ITS TAKE. A vehicle's sounder (a horn, a whistle, a siren's driver, a chime, a relay, a gong, a
   receiver's pulses: gunaudio.js SOUNDER_KINDS) is a thing struck, blown or switched, never twice the same: each beep is
   one of eight takes by its unit and its moment, (h + floor(7.3 t)) mod 8 (h its key's hash, t its start), so a driver's
   presses, a signal's blasts and a gong's strokes are no two alike, and two units are never in step. A drone's motors are
   its airframe's own (where its rotors stopped, its controllers' clocks): one take a unit, h mod 8. A pure electronic tone
   (a speaker's, an earpiece's, a piezo's) is the same every time, as its circuit is: seed 7. Eight at most, so a unit's
   buffers still cache; the take is in the buffer's key. */
function beepSpec(B     ,D     ,s     ,g     ){
 /* (Alarms) the unit's share snapped to half a per cent: units still differ and beat, and a burning town's buffers stay few */
 const T0=B.transducers[D.tr],r=s.f&&D.f?Math.round(s.f/D.f/.005)*.005:1,T=r===1||!T0.f0?T0:Object.assign({},T0,{f0:T0.f0*r,fH:T0.fH?T0.fH*r:T0.fH});
 /* the unit's own pitch snapped with it (a beep at the unit's pitch is at its plate's) */
 const own=(x     )=>s.f&&Math.abs(x-s.f)<.01?D.f*r:x,fA=own(g[2]),fB=own(g[3]),dur=Math.round(g[1]*2000)/2000;
 const VK=G.SOUNDER_KINDS||{},h=hashKey(String(s.key)),take=T0.kind==='motor'?h%8:VK[T0.kind]?((h+Math.floor(g[0]*7.3))%8+8)%8:-1;
 return{key:s.kind+'|'+dur.toFixed(4)+'|'+Math.round(fA)+'|'+Math.round(fB)+'|'+(g[4]||'')+'|'+r.toFixed(3)+(take<0?'':'|t'+take),tr:T,drive:D.drive,dur,fA,fB,mod:g[4],
  ramp:D.ramp||0,glide:D.drive==='self'?D.glide||null:null,sag:D.sag||null,seed:take<0?7:7+101*take};
}
/* THE GROUND. Out of doors a tone reaches the ear twice: straight, and off the ground between, later by the paths'
   difference and changed by the ground's give: R = (Z sin a - 1)/(Z sin a + 1) at the grazing angle a, Z the ground's
   impedance by Delany and Bazley from its flow resistivity (a road rigid, gravel 500 kPa s/m2, grass and earth about 200,
   sand 300, snow 30; EST). For a tone the two add or cancel by where the ear stands, so its loudness swims as the ear
   moves a step, and near grazing over soft ground the image turns the wave over (the ground's dip). Played as a tap: its
   delay the path's and R's phase, its gain |R| r1/r2. */
const GROUND_SIGMA     ={road:2e7,concrete:2e7,paved:2e7,asphalt:2e7,floor:2e7,rock:2e7,rubble:1e6,gravel:5e5,sand:3e5,snow:3e4,mud:1e5};
function groundImage(p     ,L     ,f     ){
 if(!BEEPS.ground||L.inside||L.hull||p.indoor)return null;
 const gs=sim.heightAt?.(p.x,p.y)||0,gr=L.ground!=null?L.ground:(sim.heightAt?.(L.x,L.y)||0);
 const hs=Math.max(.05,(p.z!=null?p.z:gs+1)-gs),hr=Math.max(.05,L.z-gr),d=Math.hypot(p.x-L.x,p.y-L.y);
 if(hr>40)return null;
 const r1=Math.hypot(d,hs-hr),r2=Math.hypot(d,hs+hr),sa=(hs+hr)/r2;
 const kind=typeof sim.groundKindAt==='function'?sim.groundKindAt((p.x+L.x)/2,(p.y+L.y)/2):'grass',sig=GROUND_SIGMA[kind]||2e5;
 const X=1.2*f/sig,zr=1+.0571*Math.pow(X,-.754),zi=-.087*Math.pow(X,-.732);
 const ar=zr*sa-1,ai=zi*sa,br=zr*sa+1,bi=zi*sa,den=br*br+bi*bi,Rr=(ar*br+ai*bi)/den,Ri=(ai*br-ar*bi)/den;
 let dl=(r2-r1)/343-Math.atan2(Ri,Rr)/(TAU*f);
 while(dl<0)dl+=1/f;
 return[dl,Math.hypot(Rr,Ri)*r1/r2];
}
/* THE AIR'S EDDIES. Over tens of metres and more a tone swells and fades as eddies drift across its path: by the Rytov
   variance of its log-amplitude, 0.124 Cn2 k^(7/6) L^(11/6), Cn2 the turbulence's strength (EST 3e-6 m^-2/3 under a sun,
   1e-6 at dusk, 3e-7 on a still night, more in a wind), so a 1.25 kHz tone 300 m off swims some 3 dB and one 30 m off a
   decibel, never past the 5.6 dB of a fully broken wave; the swells pass at about the wind across the path over the
   Fresnel zone's width, sqrt(lambda L): a few seconds. Each beep takes the swell of its moment, a smooth seeded wander by
   its sounder (EST: the eddies themselves are not modelled). */
const TAU=Math.PI*2;
const hashKey=(k     )=>{let h=7;for(let i=0;i<k.length;i++)h=Math.imul(h,31)+k.charCodeAt(i)|0;return h>>>0;};
function eddies(s     ,d     ,f     ,t     ){
 if(!BEEPS.eddies||!(d>20))return 1;
 const k=TAU*f/343,tod=sim.timeOfDay||'day',w=sim.wind?(sim.wind.speed||0):2;
 const Cn2=(tod==='night'?3e-7:tod==='dusk'?1e-6:3e-6)*(1+w/5);
 const sdb=Math.min(5.6,8.686*Math.sqrt(.124*Cn2*Math.pow(k,7/6)*Math.pow(d,11/6)));
 if(sdb<.2)return 1;
 const ft=Math.max(.5,w)/Math.sqrt(343/f*d),id=hashKey(s.key);
 let x=0;for(let i=0;i<3;i++)x+=Math.sin(TAU*ft*(.7+.45*i)*t+((id>>>(i*7))&127)/127*TAU);
 return Math.pow(10,sdb*x/Math.sqrt(1.5)/20);
}
/* (Sounders aboard) A VEHICLE'S SOUNDERS. A sounder on a vehicle is heard where the vehicle is as the page draws it (the
   battle sets its place four times a second; a car at 20 m/s goes 5 m in that time), with the vehicle's velocity: its
   beeps and its held tones at their Doppler (sound-tap.js doppler, a playback rate), so a siren going by drops its pitch
   as it passes, two semitones from coming to going at 20 m/s ((c + v) / (c - v) = 1.124). A horn faces its way (a siren's speaker and a car's horns ahead, a reversing
   alarm astern): off its face it is quieter, by its device's front-to-back difference (beeps.js dirLoss). Its out says
   who hears it: the air; a cab's speaker, heard in the cab's air by whoever rides in it (the player looking through a
   man aboard, or from the vehicle's own seats) and outside only through the cab; a crew's headsets, heard by the crew
   alone. A sounder held on (a siren, a buzzer, a continuous warning) plays as a loop while it is on. */
const CAB     ={ear:3};          // dB over its level at a metre at a man's ear in its cab (EST 0.7 m off)
/* where a sounder is now: at its place on its host as the host is now (s.off: ahead, to starboard, up, as beeps.js seat
   has it: the battle's y runs south), with the host's velocity */
function placeOf(B     ,s     ){
 const H=s.host,f=H&&H.t==='v'&&H.list&&B.hosts&&B.hosts[H.list],P=f?f(sim,H.id):null;
 if(!P)return{x:s.x,y:s.y,z:s.z,vx:s.vx||0,vy:s.vy||0,vz:s.vz||0,yaw:s.yaw||0};
 const o=s.off||[0,0,1],c=Math.cos(P.yaw||0),n=Math.sin(P.yaw||0);
 return{x:P.x+c*o[0]-n*o[1],y:P.y+n*o[0]+c*o[1],z:(P.z||0)+o[2],vx:Number.isFinite(P.vx)?P.vx:s.vx||0,vy:Number.isFinite(P.vy)?P.vy:s.vy||0,vz:Number.isFinite(P.vz)?P.vz:s.vz||0,yaw:P.yaw||0};
}
/* is the listener riding in this sounder's vehicle: the player looking from the vehicle's own seats (not from behind it),
   or through the eyes of a man mounted in it or aboard it */
function aboard(s     ){
 const H=s.host;if(!H||H.t!=='v')return false;
 /* (Sounders aboard, the air) a helicopter whose cabin has the eye in it (river-cabin.js GL.cabin.inside: a crew seat, the
    gunship he flies, a man aboard it); the radar aircraft whose cabin he stands in (aew-cabin.js) */
 if(H.list==='rotors'){const C=window.CinderGL&&window.CinderGL.cabin,h=sim.rotorById?sim.rotorById(H.id):null;return!!(C&&h&&C.inside&&C.inside(h));}
 if(H.list==='aew'){const A=(window       ).CinderAEWCabin;return!!(A&&A.on&&A.craft&&A.craft.id===H.id);}
 const P=window.CinderGL&&window.CinderGL.pov;if(!P||!P.on||!P.target)return false;
 const t=P.target,tid=typeof t==='object'?t.id:t;
 if(typeof t==='object'&&t.vehicle)return t.id===H.id&&P.mode!=='chase';
 const u=typeof t==='object'?t:(sim.units||[]).find((q     )=>q.id===tid);
 if(!u||P.mode==='shoulder'||P.mode==='cinema')return false;
 const ah=u.aboardHost,aid=ah&&typeof ah==='object'?ah.id:ah;
 return u.mounted===H.id||aid===H.id;
}
/* (Sounders aboard, the air) a crew's headsets are heard at a crew station only: a helicopter's crew seat
   (GL.cabin.crew.riding) or the gunship he flies (GL.cabin.flown); in the radar aircraft the console whose jack his
   headset is plugged into (aew-cabin.js me.plugged, me.jack); a man riding in the back has no headset */
function crewEar(s     ){
 const H=s.host;if(!H||H.t!=='v')return false;
 if(H.list==='rotors'){const C=window.CinderGL&&window.CinderGL.cabin;if(!C)return false;if(C.flown&&C.flown.id===H.id)return true;const r=C.crew&&C.crew.riding;return!!(r&&r.id===H.id);}
 if(H.list==='aew'){const A=(window       ).CinderAEWCabin,me=A&&A.me;return!!(A&&A.on&&A.craft&&A.craft.id===H.id&&me&&me.plugged&&(!s.station||me.jack==null||me.jack===s.station));}
 return aboard(s);
}
function dopplerOf(at     ,L     ){
 const T=TAP();if(!T||!T.doppler)return 1;
 if(Math.hypot(at.vx||0,at.vy||0,at.vz||0)<.3&&Math.hypot(L.vx||0,L.vy||0,L.vz||0)<.3)return 1;
 return T.doppler({x:at.x,y:at.y,z:at.z,vx:at.vx||0,vy:at.vy||0,vz:at.vz||0},L);
}
/* a held sounder's loop: its device's transducer and drive, its mode's figures, its unit's pitch and pace */
function heldSpec(B     ,D     ,s     ){
 const mode=s.mode||D.mode||null,Mo=(D.modes&&mode&&D.modes[mode])||{},r=s.f&&D.f?s.f/D.f:1,ts=s.ts||1,T0=B.transducers[D.tr];
 const T=r===1||!T0.f0?T0:Object.assign({},T0,{f0:T0.f0*r,fH:T0.fH?T0.fH*r:T0.fH});
 /* (Sounders aboard, the road) a mode's amplifier gate (Hz, at the unit's pace as its cpm is) and its duty */
 const sp     ={tr:T,drive:Mo.drive||D.drive,f:(Mo.f||D.f)*r,mode:Mo.mode||mode,mod:Mo.mod||D.mod||null,len:Mo.len||D.len||1,
  fLo:Mo.fLo&&Mo.fLo*r,fHi:Mo.fHi&&Mo.fHi*r,fA:Mo.fA&&Mo.fA*r,fB:Mo.fB&&Mo.fB*r,cpm:Mo.cpm&&Mo.cpm/ts,gate:Mo.gate&&Mo.gate/ts,duty:Mo.duty||null,cycles:Mo.cycles||1,seed:7};
 sp.key=s.kind+'|'+(mode||'')+'|'+r.toFixed(3)+'|'+ts.toFixed(3);
 return sp;
}
function heldHeard(B     ,D     ,s     ,at     ,inV     ,L     ){
 const player=audio.player,M=B.math;
 if(!s.on||s.dead||!player.loop)return false;
 /* (Sounders aboard, the road) a horn heard by its tone disc's band (D.fHear), not its note */
 const sp=heldSpec(B,D,s),id='beep:'+s.key+'|'+(s.mode||'')+(inV?':in':''),f=D.fHear?D.fHear*(s.f&&D.f?s.f/D.f:1):sp.f||D.f;
 if(D.out==='crew'&&!inV)return false;
 if(inV&&(D.out==='crew'||D.out==='cab')){
  player.loop(id,'held',{spec:sp,variant:sp.key,db:(D.out==='crew'?(D.ear||s.L1):s.L1+CAB.ear)+aWeight(f),audible:1,dest:D.out==='crew'?'radio':'cabin',distance:0,pan:0,wet:0,rate:1});
  live.add(id+':held');return true;
 }
 const Lw=D.out==='cab'?M.outL1(s):s.L1,al=M.airAlpha(sim,f),lift=-(M.bandOffset('bg',f)+B.ear.K),dl=M.dirLoss?M.dirLoss(D,at,L.x,L.y):0;
 const pl     =heard({x:at.x,y:at.y,z:at.z,indoor:s.indoor},Lw-dl+lift,al,at.z,'beep');
 if(!pl)return false;
 const over=pl.occluded&&f>1000?10*Math.log10(f/1000):0,db=pl.db-lift-over;
 player.loop(id,'held',{distance:pl.distance,pan:pl.pan,occluded:pl.occluded,muffled:pl.muffled,env:pl.env,room:pl.room,inside:pl.inside,acoustics:pl.acoustics||null,
  spec:sp,variant:sp.key,db:db+aWeight(f),audible:pl.audible,rate:dopplerOf(at,pl.listener||L),dx:pl.dx,dy:pl.dy});
 live.add(id+':held');return true;
}
function beepsHeard(L     ){
 const SM=window.CinderSim&&CinderSim.Simulation,B=SM&&SM.beepModel,player=audio.player;
 if(!BEEPS.on||!B||!B.on||typeof sim.beepsNear!=='function'||!player||typeof player.beep!=='function'){BEEPS.heard=0;return;}
 const M=B.math,now=sim.time,ta=now-BEEPS.behind,tb=now+BEEPS.ahead,T=TAP(),ac=audio.ac;
 for(const [k,t] of BEEPS.done)if(t<ta-1||t>tb+5)BEEPS.done.delete(k);
 let heardN=0;
 for(const s of sim.beepsNear(L.x,L.y,BEEPS.reach)){
  const D=B.devices[s.kind],out=D&&(D.out||'air');if(!D||(out!=='air'&&out!=='ear'&&out!=='cab'&&out!=='crew'))continue;
  /* (Sounders aboard) where it is now, and whether the listener rides with it (a crew's headsets: whether he is at a crew
     station of it) */
  const at=placeOf(B,s),inV=out==='crew'?crewEar(s):aboard(s);
  if(D.held){if(heldHeard(B,D,s,at,inV,L))heardN++;continue;}
  if(out==='crew'&&!inV)continue;
  /* an earpiece's tone is in the ear of the man who wears it: heard as he hears it when the player looks through his
     eyes (on the headset's own way in, at its level at his ear), and otherwise only as what leaks out of it */
  const own=D.out==='ear'&&s.host&&s.host.t==='u'&&povId()===s.host.id;
  for(const g of sim.beepSegs(s,ta,tb)){
   if(g[0]<ta||g[0]>=tb)continue;
   const key=s.key+'@'+g[0].toFixed(3);
   if(BEEPS.done.has(key))continue;
   BEEPS.done.set(key,g[0]);
   /* (Sounders aboard, the road) a horn heard by its tone disc's band (D.fHear, the unit's share with it), not its note */
   const f=D.fHear?D.fHear*(s.f&&D.f?s.f/D.f:1):Math.sqrt(g[2]*g[3]),L1=s.L1+(g[5]||0),al=M.airAlpha(sim,f);
   if(own){const when=T&&T.mapTime?T.mapTime(g[0],ac.currentTime):ac.currentTime+Math.max(0,g[0]-now);
    player.beep(player.beepBuffer(beepSpec(B,D,s,g)),{db:(D.ear||L1)+(g[5]||0)+aWeight(f),when,dest:'radio',audible:1});heardN++;BEEPS.played++;continue;}
   /* (Sounders aboard) aboard its vehicle: a crew's tone in the headsets, a cab's in the cab's air */
   if(inV&&(out==='crew'||out==='cab')){const when=T&&T.mapTime?T.mapTime(g[0],ac.currentTime):ac.currentTime+Math.max(0,g[0]-now);
    player.beep(player.beepBuffer(beepSpec(B,D,s,g)),{db:(out==='crew'?(D.ear||L1):L1+CAB.ear)+aWeight(f),when,dest:out==='crew'?'radio':'cabin',audible:1});heardN++;BEEPS.played++;continue;}
   /* heard by the tone's own rule: the gate is given the tone's lift over the din in its band; a cab's through the cab;
      off a horn's face, less */
   const lift=-(M.bandOffset('bg',f)+B.ear.K),Lo=(out==='cab'?M.outL1(s)+(g[5]||0):L1)-(M.dirLoss?M.dirLoss(D,at,L.x,L.y):0);
   let pl     =heard({x:at.x,y:at.y,z:at.z,indoor:s.indoor},Lo+lift,al,at.z,'beep'),shift=0,cutN=0;
   /* (Sounders aboard) a horn whose bright band the air has taken is still heard by its note, which the air spares: played
      at the level its note has come with (the buffer set as if all of it had come the note's way) and its band filtered
      off by what the air took more of it than of the note */
   if(!pl&&D.fHear){
    const fN=Math.sqrt(g[2]*g[3]),dN=D.noteDb!=null?D.noteDb:-4,liftN=-(M.bandOffset('bg',fN)+B.ear.K),alN=M.airAlpha(sim,fN);
    pl=heard({x:at.x,y:at.y,z:at.z,indoor:s.indoor},Lo+dN+liftN,alN,at.z,'beep');
    if(pl){shift=lift-dN-liftN;cutN=Math.max(1.5*fN,f/Math.pow(10,(al-alN)*pl.distance/20));}
   }
   if(!pl)continue;
   const over=pl.occluded&&f>1000?10*Math.log10(f/1000):0,db=pl.db-lift-over+shift;
   /* the harmonics' extra loss on the way: the air's at 3f over its at f, and a wall's mass law (EST 9.5 dB) */
   const A3=(M.airAlpha(sim,3*f)-al)*pl.distance+(pl.occluded||pl.muffled?9.5:0);
   const cutoff=cutN||(A3>.5?Math.max(1.3*f,3*f/Math.pow(10,A3/20)):20000);
   const when=T&&T.mapTime?T.mapTime(g[0],ac.currentTime):ac.currentTime+Math.max(0,g[0]-now);
   /* the ground's image and the eddies' swell at this moment */
   const img=groundImage({x:at.x,y:at.y,z:at.z,indoor:s.indoor},pl.listener||L,f),sw=eddies(s,pl.distance,f,g[0]);
   player.beep(player.beepBuffer(beepSpec(B,D,s,g)),Object.assign({},pl,{db:db+aWeight(f),cutoff,when,audible:pl.audible*sw,taps:img?[img]:null,rate:dopplerOf(at,pl.listener||L)}));
   heardN++;BEEPS.played++;
  }
 }
 BEEPS.heard=heardN;
}
window.CinderSoundscape.beeps={model:BEEPS,heard:beepsHeard,placeOf,aboard,crewEar,heldSpec,beepSpec,cab:CAB};
/* (Hush 7.101) The wind bed's gain. By the battle's one law for the wind's noise at an ear (senses.js S.windNoise),
   L_w = a + b log10(1 + v) dB at the wind v (m/s) at the ear; heard as far as it stands over `rest`, the rest of the
   place's noise in dB (the field by day or night, a town, the rain), faded in over the same few decibels as every
   sound (audibility); and its gain going with its decibels, 10^((L_w - L_12)/20), pinned at the 12 m/s wind's gain as
   it was (SND.windAt12). Before, the bed was 0.22 whatever the wind, so a near calm at the whole-map view was the only
   sound of a battle's opening, as loud as a breeze. */
function windBed(v     ,rest     ){
 const Lw=windLevel(v),L12=windLevel(12);
 const t=clamp((Lw-rest-LISTEN.fadeFrom)/(LISTEN.fadeTo-LISTEN.fadeFrom),0,1),fade=t*t*(3-2*t);
 return{db:Lw,over:Lw-rest,fade,gain:clamp(SND.windAt12*Math.pow(10,(Lw-L12)/20)*fade,0,1.2)};
}
window.CinderSoundscape.windBed=windBed;
/* (The wind) what the ear was last given of the wind, for whoever looks (the gallery, a test) */
const WINDS     ={gust:0,level:0,rustle:RUST};window.CinderSoundscape.wind=WINDS;
const stepNext=new Map();
/* ---- boots (Underfoot 7.187) ------------------------------------------------------------------------------------

   A footfall is heard when the battle puts the foot down: each man's stride (locomotion.js: its phase and its steps a
   second) comes round, and a foot lands then, left and right in turn, a hand either side of his way. What it lands on
   and how loud it is at a metre are the battle's (footing.js P.footingAt, S.footfallLevel); what it sounds like is made
   for it from the same record (step-voice.js), in the sound worker. It is played at its own battle time through the
   tap's clock (sound-tap.js mapTime) and reaches the ear when sound would.

   The men whose feet are listened for are chosen each frame: the moving men whose loudest footfall could be heard from
   where the listener is, nearest first, at most SND.stepsMax. After each battle step a reader looks at their strides,
   and a stride that came round in the step put a foot down at the moment it came round. Before (7.186) the boots were
   a clock of their own, a step every 0.52 s at a walk whatever the man's legs were doing, on a surface guessed from the
   biome, the same four takes pitched up and down. The infected that are rows of the store have no stride: theirs keep
   that clock, at their own shuffle. */
const FOOT     ={gauge:.08,V0:.45,ref:66,loudest:84,jitter:1.2,keep:48,recent:[],stats:{heard:0,unheard:0,rows:0}};
const FEET=new Map();                 // id -> {u, ph, n}: the men listened for
let footReader     =null;
function footSeed(id     ,n     ){let h=2166136261;const s=String(id);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h=Math.imul(h^n,16777619);h=Math.imul(h^(h>>>13),0x5bd1e995);return(h^(h>>>15))>>>0;}
/* Where u's `side` foot comes down: a hand either side of his way */
function footAt(u     ,side     ){
 const vx=u._vx||0,vy=u._vy||0,sp=Math.hypot(vx,vy);
 let ux=1,uy=0;if(sp>.05){ux=vx/sp;uy=vy/sp;}else if(u.facing!=null){ux=Math.cos(u.facing);uy=Math.sin(u.facing);}
 return{x:u.x-uy*side*FOOT.gauge,y:u.y+ux*side*FOOT.gauge};
}
/* One footfall of u's at battle time t (or at audio time `at`, for a row's clock), his `side` foot, his n-th; `pre` the
   ground under it as it lay before the foot came down, when the reader has it */
function footfall(u     ,t     ,side     ,n     ,at      ,step      ,pre      ){
 const S=CinderSim.Simulation;
 if(!sim||!sim.footingAt||!S.footfallLevel||!audio||!audio.player||!audio.player.footfall)return;
 const {x,y}=footAt(u,side);
 const st=step||sim.stepOf(u),f=pre||sim.footingAt(x,y,st.mass*9.81/1000),seed=footSeed(u.id,n);
 const L1=S.footfallLevel(f,st)+FOOT.jitter*(((seed>>>8)&1023)/1023*2-1);
 const pl     =heard({x,y},L1,AIR.step,(sim.heightAt?.(x,y)||0)+.05,'step');
 /* (for whoever draws them: the gallery's marks) the last footfalls: where, on what, how loud at a metre and at the ear */
 const R=FOOT.recent;R.push({x,y,t:t!=null?t:sim.time,id:u.id,side,ground:f.ground,surface:f.surface,snow:f.snow,dz:f.dz,water:f.water,tempC:f.tempC,L1,db:pl?pl.db:null});
 if(R.length>FOOT.keep)R.splice(0,R.length-FOOT.keep);
 if(!pl){FOOT.stats.unheard++;return;}
 FOOT.stats.heard++;
 const T=TAP(),now=audio.ac.currentTime;
 const when=at!=null?at:T&&T.mapTime&&t!=null?T.mapTime(t,now):now;
 audio.player.footfall(Object.assign({},f,st,{seed,side}),Object.assign({},pl,{when,volume:FOOT.V0*Math.pow(10,(L1-FOOT.ref)/20)*pl.audible,wet:.5,reference:6}));
}
/* After each battle step: the strides of the men listened for that came round in it. The battle presses a footfall's
   print in snow in the same step (trail.ts), before this reader looks: so as a stride nears its turn the ground under
   the coming foot is read as it lies (e.pre), and that is the ground the foot is heard coming down on. Read after the
   step, every step in fresh snow had been heard as a step into a print already pressed. */
function readFeet(s     ,dt     ){
 if(s!==sim||!FEET.size)return;
 const h=s.stepSeconds||dt||1/60;
 for(const [id,e] of FEET){
  const u=e.u;
  if(!u||!u.alive||u.vehicle||u.mounted!=null&&u.mounted!==false||u.thrown||u.inBed){FEET.delete(id);continue;}
  const ph=u._stride,hz=u._strideHz;
  if(hz>0&&e.ph!=null&&ph<e.ph){e.n++;footfall(u,s.time-ph/hz,e.n&1?1:-1,e.n,null,null,e.pre);e.pre=null;}
  else if(hz>0&&ph+hz*h*1.5>=1&&sim.footingAt){const side=(e.n+1)&1?1:-1,p=footAt(u,side),c=u._lcap;e.pre=sim.footingAt(p.x,p.y,(c&&c.mass>0?c.mass:104)*9.81/1000);}
  e.ph=ph;
 }
}
window.CinderSoundscape.feet={model:FOOT,listened:FEET,footfall,readFeet};

/* ---- (Clicks) a man's hands at his gun, heard move by move ---------------------------------------------------------

   A change of magazine the battle makes in moves (hands.ts: S.handsPhased) is listened for from the moment it is raised:
   after each battle step its moves are read, and each act a move makes (gunaudio.js PHASE_ACTS, by the gun's action and
   the move) is heard at its own time in the move (its start, its end or a share between, the move's own t0 and t1), at
   the man's hands, or at his feet for the empty landing, which falls from his hands' height (sqrt(2 h / g): 0.45 s from
   a standing man's, 0.3 from a kneeling one's, 0.15 from a prone one's). Its level is the reload's at a metre
   (LEVEL.reload, by its loudest act, the bolt home) less the act's own (actOf). Before, the whole reload was one sound
   laid out at fixed shares of the gun's figure when it began, so a man whose hands fumbled or were quick was heard
   seating a magazine he had not reached yet. */
const HANDS=new Map();                 // id -> {u, h, fired, since}: the changes listened for
const HAND     ={fall:{stand:.45,kneel:.3,prone:.15},hands:1.15,max:8,keep:3};
let handReader     =null,handTap     =null;
/* The man behind a reload: the page's payload is a copy (the sound tap's), so a reader of the tap, which is handed the
   battle's own record beside it, ties the copy to him (a page-side mark on the page's copy; the battle is only read). */
function markHands(type     ,p     ,raw     ){if(type==='reload'&&raw&&raw.id!=null&&p&&typeof p==='object')p._unit=raw;}
function tapHands(){if(handTap)return;const T=TAP();if(T&&T.onSound)handTap=T.onSound(markHands);}
function handsHeard(u     ,pl     ){
 const S=CinderSim.Simulation,G=window.CinderGunAudio;
 if(!u||!S.handsPhased||!S.handsPhased(sim,u)||!G||!G.PHASE_ACTS||!audio||!audio.player||!audio.player.handAct)return false;
 if(!kindOf(u))return false;
 if(HANDS.size>=HAND.max&&!HANDS.has(u.id))return false;
 HANDS.set(u.id,{u,h:null,fired:new Set(),since:sim.time});
 if(!handReader){const T=TAP();if(T&&T.afterStep)handReader=T.afterStep(readHands);}
 return true;
}
/* the moves' table his gun's action reads: a heel release's own, else its action's */
function kindOf(u     ){
 const S=CinderSim.Simulation,G=window.CinderGunAudio,A=S.gunAction?S.gunAction(u.weaponId):null;
 if(!A||!G||!G.PHASE_ACTS)return null;
 const W=S.weaponProfiles&&S.weaponProfiles[u.weaponId],heel=W&&W.pistol&&W.pistol.release&&W.pistol.release!=='button';
 return heel?'heel':G.PHASE_ACTS[A.kind]?A.kind:null;
}
function readHands(s     ){
 if(s!==sim||!HANDS.size)return;
 for(const [id,e] of HANDS){
  const u=e.u,h=u.hands;
  if(h&&h.act==='reload'&&h!==e.h){e.h=h;e.fired=new Set();}
  if(e.h)fireDue(e,e.h,s.time);
  if(!u.alive||(!h||h.act!=='reload')&&(e.h||s.time-e.since>HAND.keep))HANDS.delete(id);
 }
}
/* every act of a change's moves, in order: [key, battle time, act, at his feet], by the moves' own times (a pure reading of
   his hands, so a test can ask it) */
function movesActs(T     ,h     ,pose     ){
 const out       =[];
 for(let k=0;k<(h.steps||[]).length;k++){
  const st=h.steps[k],acts=T[st.ph];if(!acts)continue;
  for(let j=0;j<acts.length;j++){
   const [at,act,only]=acts[j];
   if(only==='open'&&h.retention)continue;
   if(at==='fall'&&(h.keep||h.retention))continue;
   out.push([k+':'+j,at==='fall'?st.t0+HAND.fall[pose]:st.t0+(st.t1-st.t0)*at,act,at==='fall']);
  }
 }
 return out;
}
function fireDue(e     ,h     ,t     ){
 const G=window.CinderGunAudio,kind=kindOf(e.u),T=G&&kind?G.PHASE_ACTS[kind]:null;if(!T)return;
 const u=e.u,pose=u.posture==='prone'?'prone':u.posture==='kneel'||u.posture==='crouch'?'kneel':'stand';
 for(const [key,when,act,feet] of movesActs(T,h,pose)){if(e.fired.has(key)||when>t+1e-9)continue;e.fired.add(key);handAct(u,act,when,feet);}
}
function handAct(u     ,act     ,t     ,feet     ){
 const G=window.CinderGunAudio,player=audio&&audio.player;if(!G||!player)return;
 /* the gun's own key, the report's (gun-report.js keyFor: its receiver, its action, its reload's figures) */
 const GR=window.CinderReport,key=(GR&&GR.keyFor&&GR.keyFor(u.weaponId,null,!!u.suppressor))||shotKey('reload',u),a=G.actOf(key,act),g=sim.heightAt?.(u.x,u.y)||0;
 const pl     =heard({x:u.x,y:u.y},LEVEL.reload+a.db,AIR.small,g+(feet?.05:HAND.hands));if(!pl)return;
 const T=TAP(),now=audio.ac.currentTime,when=T&&T.mapTime?T.mapTime(t,now):now;
 /* on the ear's bus as the whole reload was (its loudest act at 0.55 of a take, at 0.85 of the heard level), each act by
    its own level under the loudest; a camera hears its decibels (db) */
 player.handAct(key,act,Object.assign({},pl,{when,volume:.85*.55*Math.pow(10,a.db/20)*pl.audible,wet:.6}));
}
window.CinderSoundscape.hands={model:HAND,listened:HANDS,readHands,handsHeard,movesActs,kindOf};
function updateWorld(){
 if(!audio||!audio.player)return;
 const player=audio.player,ac=audio.ac,now=ac.currentTime;
 if(!audioOn){player.weather('rain',0);player.weather('wind',0);player.weather('whistle',0);player.weather('rainhard',0);player.weather('rainsoft',0);
  if(player.loops)for(const key of [...player.loops.keys()]){const i=key.lastIndexOf(':');player.stopLoop(key.slice(0,i),key.slice(i+1));}
  return;}
 const L=listener(),up=Math.max(0,L.z-L.ground);
 /* (One ear) The ear's range (gunaudio.js RANGE): its share k from the place's noise here, followed as an ear settles
    into a place, over seconds (a gust's swell, a step indoors, are not heard as the whole battle pumping) */
 {const G=window.CinderGunAudio,fl=noiseFloor(L),kT=G&&G.rangeK?G.rangeK(PREFS.range,fl):1,dt=clamp(now-(EARK.at==null?now:EARK.at),0,1);
  EARK.at=now;EARK.floor=fl;EARK.target=kT;EARK.k=EARK.k==null?kT:EARK.k+(kT-EARK.k)*(1-Math.exp(-dt/(G&&G.RANGE?G.RANGE.tau:4)));
  player.range?.(EARK.k);}
 /* (Your sound 7.147.5) the battle and the world at the player's level, on the bus every voice and loop goes through */
 if(player.bus&&player.bus.gain&&player._battleLevel!==PREFS.battle){player._battleLevel=PREFS.battle;try{player.bus.gain.setTargetAtTime(PREFS.battle,now,.03);}catch(e){player.bus.gain.value=PREFS.battle;}}
 /* (The drone 7.105) under a headset's cups while the ear in a hull is plugged in; off everywhere else */
 player.headset?.(!!(L.hull&&L.hull.headset));
 /* (Muffs 7.267) and through a man's eyes, through what is in or over his ears as the battle has it (ear-defence.ts: his
    electronic set, his plugs pushed home or in his pocket, a crewman's cups); open everywhere else. The threshold his own
    fire has left him is taken up when the ear comes to him. (Off his ears) In a vehicle's seat the ears are the man's in
    it (seatMan): before, the view's target there was the vehicle, which has no ears, so the hull's engine and the guns
    came to the player open, under no helmet at all */
 {const SM=window.CinderSim&&CinderSim.Simulation,pov=window.CinderGL&&window.CinderGL.pov,t=!L.hull&&pov&&pov.on?pov.target||null:null,man=t&&t.vehicle?seatMan():t;
  player.protect?.(man&&SM&&SM.earProtectorSpec?SM.earProtectorSpec(man,sim):null);
  if(man!==EARMAN.man){EARMAN.man=man;const e=man&&SM&&SM.earsOf?SM.earsOf(man,sim):null,T=SM&&SM.earDefenceModel&&SM.earDefenceModel.tts;
   if(e&&T&&player.seedTts)player.seedTts(e.tts>0?e.tts*Math.exp(-Math.max(0,sim.time-e.ttsAt)/T.recover):0);}}
 /* (Clicks) the tap's reader that ties a reload to its man */
 tapHands();
 /* (On camera) what listens: the ear, or a camera's microphone at the same place (the SOUND panel) */
 player.listenAs?.(PREFS.hearAs);
 /* Weather: rain from its intensity, wind from the simulation's own wind vector and gusts. Close to
    the ground rain is its texture; from high up, a duller hiss off a wider circle.

    Honours 2.8: the rain is the rain that is drawn. Steady rain and a thunderstorm are the two
    intensities the renderer draws (2,600 and 5,600 drops in view), so they are the two the ear gets;
    what it falls on round the camera — road, roofs and walls, or grass and earth — is two beds
    crossfaded as the camera moves; the bands of heavier rain the renderer sweeps across a storm
    (gl-world.js CinderPrecip) swell it as they pass over. */
 const rain=SND.rain[sim.weather]||0;
 const decades=Math.max(0,Math.log10(Math.max(1,up)/10));
 player.weather('rain',0);
 if(rain){
  const hard=rainHardness(L);
  const sheet=window.CinderPrecip&&CinderPrecip.sheetAt?CinderPrecip.sheetAt(L.x,L.y):1;
  /* (The drone 7.105) inside a hull, only what of it stands over the cabin through the skin */
  const vol=clamp(.54*Math.pow(10,-LISTEN.rainPerDecade*decades/20),.12,.54)*(.72+.5*sheet)*throughHull(L,(LISTEN.rainAt[sim.weather]||0)-LISTEN.rainPerDecade*Math.max(0,Math.log10(Math.max(10,up)/10)));
  const cut=clamp(16000*Math.pow(10,-decades*.55),1800,16000);
  const puddles=sim.weather==='STORM'?.6:.35;
  /* (On camera) and in decibels, for a listener that hears levels (the camera): the same law, its 0.54 the rain's own
     level at the ear (LISTEN.rainAt) */
  const rdb=(LISTEN.rainAt[sim.weather]||0)+20*Math.log10(Math.max(1e-9,vol/.54));
  player.weather('rainhard',rain*(PREFS.rain>0?1:0),{volume:vol*hard*PREFS.rain,cutoff:cut,puddles,db:rdb+20*Math.log10(Math.max(1e-9,hard)),pref:PREFS.rain});
  player.weather('rainsoft',rain*(PREFS.rain>0?1:0),{volume:vol*(1-hard)*PREFS.rain,cutoff:cut,puddles,db:rdb+20*Math.log10(Math.max(1e-9,1-hard)),pref:PREFS.rain});
 }else{player.weather('rainhard',0);player.weather('rainsoft',0);}
 /* Wind: stronger the higher the listener is, as it is. The whistle round corners and wires is a
    thing of streets, heard in them — not from a hundred metres over the roofs. */
 const w=sim.wind||{speed:0,gust:1};
 const profile=Math.log(Math.max(2,up)/LISTEN.roughness)/Math.log(10/LISTEN.roughness);
 const windLevel=clamp((w.speed||0)*clamp(profile,.7,1.9)/12*(sim.weather==='STORM'?1.3:1),0,1.6);
 const urban=openness(L.x,L.y)>=.38&&up<25;
 /* (The wind) the bed is chosen by the mean wind there; how loud and how bright it is, by the battle's own gust at the
    listener this moment (sward.js windAt), so the gust heard is the gust the grass shows going over */
 const wl=typeof sim.windAt==='function'?sim.windAt(L.x,L.y,Math.max(2,up)):null;
 const gustLevel=wl?clamp(Math.hypot(wl.x,wl.y)/12*(sim.weather==='STORM'?1.3:1),0,1.8):windLevel;
 /* (Hush 7.101) how loud: windBed below, at the gust at the ear now and the rest of the place's noise there */
 const vEar=wl?Math.hypot(wl.x,wl.y):gustLevel*12;
 /* (Still air) The bed is the noise of the wind's eddies at an ear: flow tearing past a head (a man's, looking
    through his eyes) or a hull's skin. The free camera is neither; it is a point that drifts where it is put, and
    hung over the field it had been given the wind at its own height, hundreds of metres up at a map's opening,
    as a steady roar that stood for nothing in the battle. Over the ground it now hears what the wind does to the
    things there, the leaves and the long grass (rustle) and the streets' whistle, each where it is; unless the player
    sets it to be a microphone standing in the wind (PREFS.micInWind, the SOUND panel), which hears it as before. */
 placeFloor(L);const WB=windBed(vEar,floorCache.rest!=null?floorCache.rest:LISTEN.floor.day),windVol=inWind(L)?WB.gain*PREFS.wind:0;
 WINDS.gust=gustLevel;WINDS.level=windLevel;WINDS.db=WB.db;WINDS.over=WB.over;WINDS.volume=windVol;
 /* (Mic wind) A camera listening hears the wind at its own port (gunaudio.js portWind, WindPort): the wind there now, its
    gust and all, at its height over ground of the battle's roughness (sward.js); the wind tearing past a head is a head's
    bed, not a camera's. A camera sheltered (the free one, unless set in the wind) hears neither. */
 const camHears=PREFS.hearAs==='camera'&&!!player.cam,SimC=window.CinderSim&&CinderSim.Simulation;
 player.camWind?.(camHears&&inWind(L)?vEar:0,Math.max(2,up),SimC&&SimC.groundRoughness?SimC.groundRoughness(sim):.1,PREFS.shield);
 player.weather('wind',camHears||windLevel<.08||!windVol?0:windLevel,{volume:windVol,cutoff:2500+500*Math.min(19.2,vEar),db:WB.db,audible:WB.fade,pref:PREFS.wind});
 /* the whistle, its own bed: in streets, singing as the gust passes some 6 m/s */
 const sing=.5*clamp((vEar-5)/5,0,1),whistleVol=urban?WB.gain*PREFS.wind*sing:0;
 player.weather('whistle',urban&&windLevel>=.08?.25:0,{volume:whistleVol,db:whistleVol>0?WB.db+20*Math.log10(sing):-200,audible:WB.fade,pref:PREFS.wind});
 /* Positional loops: vehicles, fires, transformer cans, lamp ballasts, generators, helicopters; (The wind) and the leaves. */
 live.clear();
 hullVoices(L,player);
 rustle(L);
 /* (Crickets 7.252) and the insects */
 insectsHeard(L);
 /* (Beeps 7.260) and the battle's sounders */
 beepsHeard(L);
 /* (Ridge 7.255) the ear's view of the hills built as he arrives, a slice a frame (reliefFrom), not only when a shot asks
    for it: built only by shots, the first shots at a new place heard the hills of the part of the view looked at yet (a
    ridge 150 m east of the ear first answered the second shot) */
 if(RELIEF.on&&sim.heightAt&&!L.hull&&!L.inside&&L.z-(sim.heightAt(L.x,L.y)||0)<=RELIEF.above)reliefFrom(L.x,L.y,L.z);
 vehicles();
 for(const f of sim.fires||[])if(!owned('fire-'+f.id))loopAt('fire-'+f.id,'fire',f.x,f.y,LEVEL.fire[0]+(LEVEL.fire[1]-LEVEL.fire[0])*clamp(f.intensity||0,0,1),AIR.fire,{volume:clamp(.3+(f.intensity||0)*1.1,0,1.3),reference:30},(sim.heightAt?.(f.x,f.y)||0)+1.5);
 const Pw=sim.power;
 if(Pw){
  for(const n of Pw.nodes){
   if(n.kind==='pole'&&n.xfmr&&!n.xfmrDead&&n.live)loopAt('xf-'+n.id,'hum',n.x,n.y,LEVEL.hum,AIR.hum,{volume:.22,reference:6},(sim.heightAt?.(n.x,n.y)||0)+6);
   if((n.kind==='genset'||n.kind==='teamgen')&&n.live&&!owned('gen-'+n.id))loopAt('gen-'+n.id,'engine',n.x,n.y,LEVEL.genset,AIR.engine,{variant:'genset',volume:.55,reference:25,rate:1});
  }
  for(const l of Pw.lights)if(l.lit&&l.kind==='street'&&l.colour&&l.colour[2]<.5)loopAt('lamp-'+l.id,'buzz',l.x,l.y,LEVEL.buzz,AIR.buzz,{volume:.05,reference:3},(sim.heightAt?.(l.x,l.y)||0)+6);
 }
 /* A command post's generator is heard: that is how the enemy finds it (mode-hq.js). */
 for(const t of [0,1]){
  const cp=sim.hq&&sim.hq.cp&&sim.hq.cp[t];
  if(cp&&sim.fittingWorks&&sim.fittingWorks(t,'generator')&&!owned('cpgen-'+t)){const g=sim.fittingAt(cp,'generator');loopAt('cpgen-'+t,'engine',g.x,g.y,LEVEL.genset,AIR.engine,{variant:'genset',volume:.6,reference:25});}
 }
 if(player.loops)for(const key of [...player.loops.keys()]){
  if(!live.has(key)){const i=key.lastIndexOf(':');player.stopLoop(key.slice(0,i),key.slice(i+1));}
 }
 /* Boots (Underfoot 7.187). The men listened for: each moving man whose loudest footfall could be heard from where the
    listener is, nearest first. From high up there are none: even a sprint on ballast fades out by a few hundred metres
    on a still day, and a man walking on grass by twenty-five. Their footfalls are read after each battle step (readFeet,
    through the tap; with no tap, here, once a frame). */
 const floor=noiseFloor(L);
 const loudest=FOOT.loudest,reach=Math.pow(10,(loudest-floor+LISTEN.fadeFrom)/20);
 const keep=new Set();
 if(up<reach){
  const near       =[];
  for(const u of sim.units){
   if(!u.alive||u.vehicle||u.editorRemoved||u.mounted!=null&&u.mounted!==false||u.thrown||u.inBed)continue;
   if(!(u._strideHz>0))continue;
   const g=sim.heightAt?.(u.x,u.y)||0;
   const d=Math.hypot(u.x-L.x,u.y-L.y,g-L.z);
   if(reach<d)continue;
   near.push([d,u]);
  }
  near.sort((a,b)=>a[0]-b[0]);
  /* a man listened for is his own record: the same id in a new battle is another man, his stride read afresh */
  for(let i=0;i<near.length&&i<SND.stepsMax;i++){const u=near[i][1],e=FEET.get(u.id);keep.add(u.id);if(!e||e.u!==u)FEET.set(u.id,{u,ph:u._stride,n:0});}
 }
 for(const id of [...FEET.keys()])if(!keep.has(id))FEET.delete(id);
 if(!footReader){const T=TAP();if(T&&T.afterStep)footReader=T.afterStep(readFeet);}
 if(!footReader)readFeet(sim,0);
 if(up<reach){
  const near       =[];
  /* The infected that are rows of the store (Stage 2, z-draw.js): a walker's shuffle, a crawler's drag; one small
     record each for the loop below, which reads id, x, y, posture, pace and zombie. */
  if(sim.Z&&window.CinderZDraw)CinderZDraw.eachRow(sim,(r     )=>{
   if(!r.alive||r.v<=.35)return;
   const g=sim.heightAt?.(r.x,r.y)||0,d=Math.hypot(r.x-L.x,r.y-L.y,g-L.z);
   if(Math.pow(10,(loudest-floor+LISTEN.fadeFrom)/20)<d)return;
   near.push([d,{id:r.id,x:r.x,y:r.y,zombie:r.kind,posture:r.low?'prone':'stand',pace:r.v>2.2?'run':r.v>1.3?'walk':'slow'}]);
  });
  near.sort((a,b)=>a[0]-b[0]);
  /* the infected rows' shuffle, on a clock: each a footfall like any other, its feet dragged */
  let voices=0;
  for(const [,u] of near){
   if(voices>=SND.stepsMax)break;
   voices++;FOOT.stats.rows++;
   const pace=u.pace||'walk',every=(SND.stepEvery[pace]||.52)*1.2;
   let t=stepNext.get(u.id);
   if(t==null||t<now-.5)t=now+Math.random()*every;
   const st={mass:75,speed:pace==='run'?3:pace==='walk'?1.2:.7,hz:1/every,run:pace==='run',drag:true,prone:u.posture==='prone'};
   let n=stepNext.get('n'+u.id)|0;
   while(t<now+.26){n++;footfall(u,null,n&1?1:-1,n,t,st);t+=every*(.93+Math.random()*.14);}
   stepNext.set(u.id,t);stepNext.set('n'+u.id,n);
  }
 }
}
/* The vehicles are this file's now (they were game.js's, heard from the ground at the middle of the
   screen whatever the camera was doing, and a wheeled Mule clattered like a tank). */
updateVehicleAudio=function(){try{updateWorld();}catch(e){if(!(updateWorld       ).warned){(updateWorld       ).warned=true;console.warn('Cinderline soundscape:',e);}}};
})();
