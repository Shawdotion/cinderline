/* GENERATED from src/machines.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Foundry 7.0.20 — a combatant that is not a man: the frame, and its body.

   WHAT WAS MISSING. Every army in the game is men, and a man is a long chain of systems: a round finds a region of him,
   the wound model makes it blood lost and shock, the injury model makes it a broken bone or a man knocked out, the medics
   come for him, and on the other side of the same chain sit his fear (suppression, morale, breaking, surrender) and his
   body's housekeeping (breath, heart, fatigue). The infected (zbody.js) showed how a different kind of body joins the
   battle: close every road from it into the human chain and give it its own. This file does that for a machine.

   THE FOUNDRY. Sixty years ago the Compact and Zarechye both bought the same thing from the same firm: an arms works on the
   middle Vir that built, armed and repaired its own frames, to make the river line cheaper in men. Its standing order was
   to keep the line clear. When the treaty closed the works nobody was left who could tell it to stop, and it has kept the
   line clear ever since, of everybody. It does not negotiate, it does not take prisoners, and nobody surrenders to it.

   THE LINEAGE. Each series keeps less of what was only there because men expected it.
   - The S3, the treaty frame, is built to men's pattern because the treaty said frames must use men's rifles, doors and
     trucks: a humanoid alloy endoskeleton, 1.85 m, plated (chest plates front and back, thinner side plates, a plated
     neck, thin plating on the limbs, the actuators at the shoulders, elbows, hips and knees under housings), with two
     optics in the front of an armoured skull and the processor behind them. The head is the weak point men expect.
   - The S5, the works' first revision, is still humanoid, because it still uses the doors, the stairs and some of men's
     weapons; but the processor has gone down into an armoured core beside the power cell, four optics ring the head (a
     head shot now blinds it, it does not kill it), and the knee and elbow housings are thicker, because men learned to
     shoot the joints. The S7 humanoid is the same pattern, newer.
   - The S7 hound is the works' own design: a hull on four digitigrade legs, a stabilised turret on it, six optics round
     the hull, the processor and the cell deep inside under the thickest plate, and nothing anywhere shaped like a head.
     The S7s that carry what a hull and a turret cannot (the launcher, the grenade launcher, the long rifles fired off the
     arm) are still built as frames.

   WHERE A ROUND STRIKES IT. A frame: the round's height on the standing figure and its offset from the centre line name
   the part, the way zbody.js names a bone (the skull, the neck, the torso, the spine, the pelvis, an actuator, a limb's
   plating, a hand), and an optic is struck when the round's own line passes through one that faces it. A hound: the
   round's line through the hull, so the face it met and at what angle, the turret above it, an optic on the hull ring, or
   a leg below it, by where along and across the hull the leg is. Lying down, or a fragment that brings no height of its
   own, by shares.

   WHAT THE PLATE DOES. Each part has a rating, joules at the face, by series: a round under it is stopped (a spark, a
   flake of spall, a dent), and every round a plate stops cracks it a little, so concentrated fire tells. A round over it
   goes through, losing most of the rating on the way, and leaves the rest of its energy in the part. A hound's faces are
   flat, so a round that meets one at an angle meets more metal along its line. Plasma is met at a share of the rating:
   it burns through a plate rather than pushing on it (machines-arms.js makes the bolts).

   WHAT THE PART DOES. A part fails by what it is for. The processor: where it sits, a round that reaches it with enough
   left ends the frame (in the S3's skull, 400 J; in the core of the later series, its own armoured box). An optic: that
   eye is gone, and what the frame sees is its series' sensors times the share of its optics left. A skull shot through on
   an S5 or S7 wrecks the sensor head and leaves the frame blind and fighting. The neck: cut, the head comes off (the end
   of an S3; an S5 fights on blind). The core: breached, the cell vents and burns, and the frame shuts down within a few
   seconds. The trunk: the frame's own strength, spent, and it cannot stand; spent twice over, it is torn in half. A
   hound's turret is its arms: shot out, it cannot fight; blown off its ring, it is a piece on the ground.

   WORKING AND HOLDING ON. A limb's working and what holds it on are different things. Its working is the actuators at
   its joints and the cable loom that runs down it with their power and their orders; what holds it on is its members,
   the upper and the lower, and the bearing pin in each joint. A round through a joint's housing leaves its energy in the
   actuator, and on its way it crosses whatever lies on its line in the housing's section: the drive motor, a hydraulic
   line, the loom, the pin, or only the housing's webs. That is the luck a man's rifle has: a 5.56 that a housing barely
   lets through can still find the loom and stop the leg, and a holed line bleeds the joint dry in a few seconds. A
   joint stopped holds the limb on as well as ever. It parts only when one hit leaves twice what the holding member has
   in it (a .50, plasma close in, a burst at the frame), or the round broke the pin: a 7.62 into an elbow stops the arm,
   and takes it off only if it met the pin.

   WHAT THE ROUND IS. A hard core does not flatten on the face, so it meets a frame's plates at a share of their rating
   (AP, SLAP, the API's core: machines-men.js tags the men's rounds), and an incendiary lights the hydraulic fluid in what
   it reaches: the part's actuators burn out over seconds, and in the trunk the fire finds the cell.

   WHAT THE WORKS HAD BUILT BY THEN. The share of each series, how many of the S7s are hounds, and how many frames carry
   the works' own guns are the battle's year (machines-era.js); the rest carry the men's arms they were built to use.

   NO BLOOD. A frame never enters the wound model: no bleeding, no shock, no pain, no medic. What the injury model reads
   to put a man on the ground and keep him fighting from it (his limbs, whether he can walk, whether he can fight) is
   written from the frame's own parts, so a frame without its legs crawls on its arms and fights from the ground by the
   same machinery as a man with a broken leg, and one without a gun arm fights with the other. A hound never lies down:
   on three legs it limps, on two it drags itself, on fewer it is a pillbox whose turret still turns.

   Everything here is a model chosen to order things plausibly — what stops a 5.56 and what does not, what a .50 takes off
   — and the figures are design values, not data about any real machine. A frame's dice are its own (living.js), never
   the battle's: nothing here moves anybody else's battle. */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S,clamp}=Sim,P=S.prototype;
const DM=root.CinderDMath;

const MB     ={
 on:true,
 /* By series: the old S3, the S5, the new S7. Mass in kg; chest plates, limb plating and skull as joules at the face;
    `skill` the series' fire control (knowledge); `sense` its sensors; `pace` its gait against a man's. `share` the part
    of the works' frames in the field that are of that series. `jointK` its actuator housings against its limb plating
    (thickened from the S5: men learned to shoot the joints); `optics` how many lenses its head carries; `cpuAt` where
    its processor sits. EST throughout. */
 series:{
  3:{mass:190,plate:3600,limb:1200,skull:2600,skill:.6,sense:.9,pace:.88,share:.3,jointK:.6,optics:2,cpuAt:'skull',
   strength:1.6,legs:{f0:7,v0:7.5}},
  5:{mass:175,plate:4600,limb:1500,skull:2800,skill:.78,sense:1,pace:.95,share:.5,jointK:.8,optics:4,cpuAt:'core',
   strength:3.2,legs:{f0:10,v0:13}},
  7:{mass:165,plate:5600,limb:1800,skull:3100,skill:.92,sense:1.15,pace:1.02,share:.2,jointK:.8,optics:4,cpuAt:'core',
   strength:4.8,legs:{f0:13,v0:18}}
 },
 /* (Iron 7.72) The frame's body (physique.js S.bodyBuilt; P.frameBody below): what its legs, its hands and its weight are
    to everything in the battle that reads a body. `strength` its actuators against the standard man's grip and knee
    (the index: what it lifts, how hard it throws, swings, thrusts and kicks, and how it forces a door); `legs` its legs'
    force-velocity line: f0 the push-off at a standstill, N per kg of its own mass, falling to nothing at v0 m/s (a
    man's is 6.2-8.6 N/kg and 7-9.5 m/s by his fitness: locomotion.js). The S3 is the treaty frame, built to do a man's
    work as a strong man does it, and heavy for its strength (1.6 of a man's on 190 kg, two thirds of his for each
    kilogram: it gets going more slowly than he does). The works built each series after it to its own order, with
    nothing in the treaty to hold it to a man: the S5 half again as strong for each kilogram as a man and half again as
    fast, the S7 more than twice both. What a body keeps up in a run or a sprint is the same share of its legs' top
    speed for a frame as for a man (`run`, against `v0Std`, the standard man's); a walk is set by the length of its legs
    (the Froude number), so a frame walks as a tall man does. `stature` the height a man's figure of 1.8 m with his boots
    and hair is scaled from to stand 1.85 m (MB.frame below). `load` the share of a man's fighting load a frame carries:
    his weapon and its ammunition, without his armour, water, food and pack (EST). Design values (EST): no real machine.
    `pace` above is the old gait figure, kept for the record; the legs say it now. */
 body:{stature:1.80,run:['run','sprint'],v0Std:8.5,load:.45},
 square:.35,                     // |cos| of the line against its front above which a round meets the chest plate
 cover:{front:.9,side:.7,belly:.55},  // shares of torso hits the plates are in the way of, square on and across
 sideK:.75,                      // a side plate's rating against the chest plate's
 neckK:1,                        // the neck plating against the limbs'
 jointK:.6,                      // an actuator housing against the limb plating, where a series names none
 handK:.4,
 pelvisK:.6,
 crack:.05,                      // integrity a plate loses for a stopped round at its full rating
 floor:.4,                       // a plate cracked right through still has this share of its rating
 loss:.55,                       // share of the rating a defeated plate still takes off the round
 /* Share of what is left after the plate that stays in the part (a round through thin metal keeps going; through
    the trunk it meets the frame and the cell). */
 keep:{skull:.85,optic:.9,neck:.8,torso:.75,spine:.8,pelvis:.8,limb:.6,joint:.85,hand:.7,hull:.75,turret:.8,sensor:.9},
 cpu:400,                        // J left inside the skull that ends the processor
 /* From the S5 the processor sits in the armoured core beside the cell. Of the rounds that reach the core, `cpu` the
    share that find the processor's box rather than the cell; `hp` the J that destroy the processor in its box. */
 core:{cpu:.35,hp:900},
 neck:1300,                      // J of structure in the neck
 cell:{struck:.33,hp:2500,vent:[1,4]},   // share of trunk hits that meet the core; J to breach the cell; seconds to shut down
 trunk:25000,                    // J the spine and the frame take before it cannot stand; twice over, it is torn apart
 pelvis:3500,
 spineCut:3000,                  // J in one hit on the spine that cuts the power to the legs
 /* A limb's parts, J. The members are its structure, what holds it on: the upper (humerus, femur), the lower (forearm,
    shin), the hand. A joint's figure is its actuator's working: what the actuator takes before it stops, which stops
    the limb and holds nothing on. */
 limb:{upper:2600,lower:1800,joint:900,hand:600},
 sever:2,                        // one hit leaving this many times the holding member's remaining strength parts the limb
 /* What is inside a joint's housing, by its share of the housing's cross-section (what a round through it meets), and
    the J left in the joint that wrecks it. The drive motor and its gearhead fill most of it; the hydraulic lines and the
    valve block a little; the cable loom that carries the power and the signal on down the limb less; the bearing pin
    that is the joint's axle less again; the rest is the housing's webs and the gear train. A round through the housing
    leaves its energy in the actuator as a whole, and on its way it may meet one of these: the motor wrecked, or the
    loom cut, stops the limb at once; a holed line bleeds the actuator dry in `bleed` s and stops it then; a broken pin
    parts the limb, whatever the members have left. Down a limb, the loom is `limbLoom` of the plating's section. EST. */
 weak:{joint:[['motor',.28],['line',.14],['loom',.08],['pin',.07],['housing',.43]],
  J:{motor:250,line:30,loom:60,pin:1400},bleed:[1.5,5],limbLoom:.12},
 plasma:.45,                     // a plate's rating against a plasma bolt
 /* Hard cores (phase-2 contract, design sheet 3): a round that does not flatten on the face meets a plate at a share of
    its rating. AP, a tungsten-carbide core; SLAP, a tungsten dart; API, the M8's hardened core with the incendiary behind
    it. Only a frame's plates read these. API through a part lights the hydraulic fluid in it: the part's actuators lose
    `burn` J a second for `secs` s; in the trunk, the burning fluid and fragments reach the cell (beside the core it
    meets in `cell.struck` of hits) in `cell` of the hits that miss the core. EST. */
 hard:{ap:.6,slap:.4,api:.6},
 api:{burn:300,secs:6,cell:.4},
 /* The optics: unarmoured lenses, `r` m in radius by how many the body carries (the old S3's two big ones, the ring's
    smaller). A frame's sit `head` m out from the middle of its head at `z` on a 1.8 m figure. A round whose line passes
    within `r` of one that faces it (`face`, the cosine between the lens's axis and the way back along the round) struck
    it, from whatever side that lens looks. */
 optic:{head:.11,z:1.652,r:{2:.04,4:.03,6:.035},face:.5,
  blow:1},                        // (Blows 7.80) J a blow by hand or a held thing must bring a lens to crack it (EST; a round's has no floor)
 /* The humanoid frame is 1.85 m: the figure the rounds meet is a 1.8 m man's scaled to that, a little broader. */
 frame:{h:1.85,box:{z:1.85/1.8,w:1.08,d:1.05,head:1}},
 /* The S7 hound (sheet 2). A hull `len` m long and `wid` wide carried `z0`-`z1` m off the ground on four legs, a turret
    on it to `top` (a drum `tlen` m across at `turretAt` along the hull), 240 kg. Its plates as joules at the face,
    square on; a face met at an angle offers more metal along the line, up to `oblique` (the cosine past which a flatter
    angle helps no more: twice the rating at most). `turret` J of ring and mount, `trunk` the hull's own strength, more
    than a frame's for a longer, heavier body. Its legs stand at `legAt` (along, across, m) and their parts
    begin at `hip`, `thigh` and `knee` m up. `gait` its pace against a man's on 0-4 working legs; `k` its height
    against a man's, for every eye, muzzle and aim point (physique.js bodyK): the optic ring and the gun stand about a
    metre up. `sensors` the six optics round the hull, [along, across, and the way each looks], at `sensorZ`. `boxes`
    the boxes along its length the rounds meet (corners.js's boxes stand square to the map). `roles` the work a hull
    and a turret do. */
 hound:{mass:240,len:1.7,wid:.6,z0:.45,z1:.95,top:1.2,turretAt:0,tlen:.5,twid:.5,boxes:3,
  legAt:{f:.62,l:.24,w:.14},hip:.38,thigh:.27,knee:.2,
  plates:{front:5600,side:4200,back:4000,top:3000,turret:3000},oblique:.5,
  turret:2000,trunk:30000,pace:1.4,gait:[0,0,.25,.6,1],k:.6,
  /* (Iron 7.72) its body (P.frameBody): an S7's actuators on four legs, and four legs' push (EST). Its walk is its trot at
     `pace`; its run and its sprint the share of its legs' top speed a man's are of his. */
  strength:5,legs:{f0:12,v0:16},
  sensors:[[.85,.17,1,0],[.85,-.17,1,0],[0,.3,0,1],[0,-.3,0,-1],[-.85,.17,-1,0],[-.85,-.17,-1,0]],sensorZ:.88,
  roles:['RIFLE','MG','SCOUT','MEDIC','SUPPLY','ENGINEER','BREACHER'],
  /* Its hull among the walls (moving, below). The ground under it is tested at `at` m along its heading, each `r` m
     clear round about (points 0.4 m apart and 0.35 m round each cover a 0.6 m hull's sides at any heading); a place on
     its route has `route` m clear all round, its width and room to turn; a place it is sent that is too tight is moved
     to the nearest that is not, within `goal` m. Too tight to turn where it stands, it edges along its length up to
     `edge`[0] m at `edge`[1] m/s to where it can. Held by its hull `wait` s, it looks for another way; held `squeeze` s,
     it forces its way on as it can, as a wedged machine would. EST. */
  clear:{r:.35,at:[-.6,-.2,.2,.6],route:.5,goal:3,wait:.5,squeeze:3,edge:[.8,.6]}},
 /* A mine under a foot: J per unit of mines.js's leg severity that go into the leg it stood on, and the share of them
    that reach the trunk. */
 mine:{perSeverity:2400,trunk:.3},
 /* What does not go through the rounds: the blast wave (severity as explosions.js gives it to a man), a blow. */
 blast:{perSeverity:2500,tear:1.6,plates:.15,halve:2.1},
 blunt:{perSeverity:700,joint:1.2},
 burn:{optic:1.5,joint:300},     // burn severity that blinds; J of actuator a unit of burn costs
 stats:null
};
S.machineModel=MB;
const SERIES_ORDER=[3,5,7];
const HOUND_ROLES=new Set(MB.hound.roles);
const LEGS_OF     ={frame:['ll','rl'],hound:['fl','fr','bl','br']};
const LIMBS_OF     ={frame:['la','ra','ll','rl'],hound:['fl','fr','bl','br']};
const LEG_KEYS=new Set(['ll','rl','fl','fr','bl','br']);

/* ---- the faction ------------------------------------------------------------------------------------------------ */
const FACTION     ={
 key:'machines',name:'The Foundry',short:'Foundry',adj:'Foundry',men:'frames',color:'#5a5f66',
 line:'The arms works on the middle Vir that nobody could switch off: plated frames, plasma, no prisoners.',
 about:'Sixty years ago both banks of the Vir bought frames from the same works to make the river line cheaper in men. Its order was to keep the line clear. When the treaty closed the works there was nobody left who could countermand it. It builds, arms and repairs its own frames, and keeps the line clear of everybody: it takes no prisoners, does not stop for a surrender, and makes sure of the men it puts down.',
 expect:['Rifle rounds spark off its chests. The joints, the optics, a .50 and a rocket are what stop a frame.',
  'It is not suppressed. Near misses do nothing to it; it walks through fire that cannot hurt it.',
  'It takes cover only from weapons that can hurt it.',
  'Plasma: bolts that burn through armour and lose their power with range.',
  'No quarter, either way. It finishes the wounded: a man down can come round.',
  'A frame that loses its legs crawls and keeps firing. Count the pieces, not the hits.',
  'The newer frames have no head to shoot: a shot head blinds them. The newest are not shaped like men at all.'],
 culture:'foundry',
 people:{months:0,traits:{discipline:0,composure:0,caution:0,empathy:0}},
 kit:{weapons:{RIFLE:'p9lance',MG:'m6saw',MARKSMAN:'spike127',AT:'launcher',SCOUT:'p9lance',MEDIC:'p9lance',ENGINEER:'p9lance',
   BREACHER:'m6saw',GRENADIER:'gl40',SUPPLY:'p9lance',SNIPER:'spike127'},
  plate:null,soft:null,helmet:null,nvg:1,headgear:{bare:1}},
 dress:{machine:true,jacket:'#62686e',trousers:'#585e64',vest:'#6d7379',pouch:'#4c5157',pack:'#4c5157',helmet:'#7a8187',rim:'#8d949a',
  glove:'#3a3e42',pad:'#3a3e42',boot:'#3f4448',dark:'#24282b',gloves:0,pads:0,eye:'#ff3a1e',joint:'#9aa2a8',cell:'#e0a040'},
 portrait:{skin:[1,1,1,1,1,1,1],beard:0,uniform:['#62686e','#4c5157']},
 doctrine:{levers:{attackRatio:.8,push:1.5,fire:.9,spacing:1.2,breakAt:.15,cover:.5,recover:.3,supportUse:.8},
  quarter:0,resolve:5,keeps:'none',stance:'machine'},
 drones:{use:1.2,isr:.6,drop:.2,fpv:.4,wing:.2,ew:.8,fiber:.2,cd:{shotgun:.4,detector:1,gun:1,poncho:0,cage:.6,vew:.9},
  stock:1.2,remote:1,commercial:0,df:1,idrx:true}
};
if(S.factions&&!S.factions.machines){
 S.factions.machines=FACTION;
 if(S.factionOrder&&!S.factionOrder.includes('machines'))S.factionOrder.push('machines');
}
/* Its own way of calling a frame: its series and its number in the works' register. */
if(S.factionPools&&!S.factionPools.foundry)S.factionPools.foundry={
 make(r     ,ctx     ){
  const sim=ctx&&ctx.sim,u=ctx&&ctx.u;
  const s=sim&&u?seriesOf(sim,u):5;
  const n=String(Math.floor(r()*9000)+1000);
  return{name:'S'+s+'-'+n,callsign:'S'+s+'-'+n};
 }
};
/* What its own world calls it (colours.js keeps the armies' words). */
if(S.armies&&!S.armies.machines){
 S.armies.machines={
  key:'machines',name:'The Foundry',
  native:{text:'VIR-WORKS 4',gloss:'the works\' name on its own register'},
  official:'Vir Joint Arms Works No. 4, on its standing order',
  motto:{text:'LINE CLEAR',lang:'its register',gloss:'the last line of its standing order'},
  self:'frames, by series and number.',
  called:[['The Compact','the Foundry',''],['Zarechye','zhelezo','"iron".'],['The Fifth','the Bell that does not ring',''],['The Whistle','the scrap','and worse.']],
  from:'A walled arms works on an island in the middle Vir, where the two banks once agreed to keep their frames.',
  history:['The works built frames for both banks of the Vir under the treaty, and kept them in repair.',
   'The treaty closed it. Its standing order did not: keep the line clear. It has been doing so since, of everybody.',
   'Each series it has built since keeps less of what was only there because men expected it. The newest walk on four legs.'],
  fights:['It walks at you through rifle fire that cannot hurt it, and goes to cover only from what can.',
   'Every frame knows what any frame sees.','It finishes the wounded and takes nobody alive.'],
  code:{name:'The standing order',text:'"Keep the line clear." Nothing in its register says of what, or until when.'},
  naming:'A series and a number: S5-0417 is the four hundred and seventeenth frame of the fifth series.',
  units:{regiments:['Line Group North','Line Group Island','Line Group South'],note:'Groups by the stretch of the line they clear.',
   battalion:(r     )=>r,company:(i     )=>'Lot '+(i+1),section:(i     )=>'Cell '+(i+1)},
  ranks:{PVT:{title:'Frame',short:'Fr',gloss:'a frame',ins:{kind:'none'}},CPL:{title:'Relay',short:'Rly',gloss:'carries its cell\'s datalink',ins:{kind:'bar',n:1}},
   SGT:{title:'Node',short:'Nd',gloss:'its lot\'s datalink node',ins:{kind:'bar',n:2}},LT:{title:'Controller',short:'Ctl',gloss:'controller',ins:{kind:'vbar',n:1}},
   CPT:{title:'Controller',short:'Ctl',gloss:'controller',ins:{kind:'vbar',n:2}}},
  callsigns:{family:['LINE','CLEAR'],note:'It does not use them; the men listening to it do.'},
  /* Its own kind of flag, though the renderer draws it with the plain square it gives any flag it has no pattern for:
     the register's red square on gunmetal is exactly that. */
  flag:{kind:'register',field:'#3a3f44',mark:'#d2402a'},
  emblem:'A red square on gunmetal: the works\' register mark.',
  camo:{name:'Gunmetal',kind:'plain',colours:['#5a5f66'],scale:.05,note:'Bare metal. Nothing the works builds is painted to be hidden from men.'},
  tape:null,tapeNote:'None. It needs no help telling its own apart.',
  helmet:{note:'No helmet: an armoured skull.'},
  vehicle:{hull:'#4d5257',turret:'#555a5f',marking:'square',mark:'#d2402a',note:'Gunmetal, with the register\'s red square.'},
  theme:{ink:'#24282b',accent:'#5a5f66',soft:'#e2e4e6',paper:'#f3f4f5',mark:'#d2402a'}
 };
 if(S.armyOrder&&!S.armyOrder.includes('machines'))S.armyOrder.push('machines');
}

/* ---- which frame, and its body ------------------------------------------------------------------------------------ */
function hash(s     ){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function hash01(sim     ,tag     ,id     ){return(hash((sim.operationSeed||sim.seed||1)+':'+tag+':'+id)%10000)/10000;}
/* The battle's year (machines-era.js, design sheet 3): what the works had built by then and how it armed it. Without
   that file, nothing: the series' own shares, every S7 fit for a hull a hound, and the treaty's arms on the S3s. */
function eraOf(sim     ){
 if(typeof S.foundryEra!=='function')return null;
 try{const e=S.foundryEra(sim);return e&&e.mix?e:null;}catch(err){return null;}
}
/* The series is the frame's own, from the operation and its id, so the name, the body and the fire control agree. */
function seriesOf(sim     ,u     ){
 if(u.series)return u.series;
 const x=hash01(sim,'series',u.id),E=eraOf(sim);
 let acc=0,last=5;
 for(const k of SERIES_ORDER){const sh=E?+E.mix[k]||0:MB.series[k].share;if(sh>0)last=k;acc+=sh;if(x<acc&&sh>0)return k;}
 return last;
}
/* Its form follows from its series and its work: an S7 made for work a hull and a turret do is built as a hound — as
   many of them as the works was building that way by the battle's year. */
function formOf(sim     ,u     ){
 if(u.form)return u.form;
 if(seriesOf(sim,u)!==7||!HOUND_ROLES.has(u.weapon))return'frame';
 const E=eraOf(sim);
 return !E||hash01(sim,'hound',u.id)<E.hounds?'hound':'frame';
}
P.mechSeriesOf=function(u     ){return seriesOf(this,u);};
P.mechFormOf=function(u     ){return formOf(this,u);};
/* Whose gun it carries. The works armed its newest frames first with its own guns: of the year's share that carry them,
   the S7s have theirs, then the S5s, then the S3s; the rest carry what the treaty frames were built to use, men's arms —
   the other side's own pattern for the frame's work (a Lance's work, in a year before the Lance, as well). A hound's gun
   is its turret's. Without a year, the S3s carry the treaty's (machines-arms.js ARMS.inherited). null: its own. */
function ownShare(E     ,series     ){
 let g=clamp(+E.ownGuns||0,0,1);
 for(const k of [7,5,3]){const m=+E.mix[k]||0;if(k===series)return m>0?clamp(g/m,0,1):g>0?1:0;g=Math.max(0,g-m);}
 return 0;
}
function mensGunFor(sim     ,u     ){
 const W=S.weaponProfiles||{},A=S.foundryArmsModel,F=sim.factionOf?sim.factionOf(u.team?0:1):null,K=F&&F.key!=='machines'&&F.kit;
 if(K&&K.weapons){
  let want=K.weapons[u.weapon];
  const mix=K.mix&&K.mix[u.weapon];
  if(mix){let x=hash01(sim,'mensgun',u.id);for(const [id,sh] of mix){x-=sh;if(x<=0){want=id;break;}}}
  if(want&&W[want]&&!W[want].foundry)return want;
 }
 const t=A&&A.inherited&&A.inherited[u.weapon];
 return t&&W[t]?t:null;
}
function menGunOf(sim     ,u     ,b     ){
 const E=eraOf(sim),A=S.foundryArmsModel;
 if(!E)return b.series===3&&A&&A.inherited?A.inherited[u.weapon]||null:null;
 if(hash01(sim,'guns',u.id)<ownShare(E,b.series)){
  const W=S.weaponProfiles||{},mine=W[FACTION.kit.weapons[u.weapon]];
  if(!(E.plasma===false&&mine&&mine.plasma))return null;
 }
 return mensGunFor(sim,u);
}
P.mechMenGun=function(u     ){
 if(!u||!u.mech||u.form==='hound')return null;
 const b=this.mechBody(u);
 if(b.menGun===undefined)b.menGun=menGunOf(this,u,b);
 return b.menGun;
};

/* Where its optics are, each as a point in the body's own frame (forward, left, up) and the way it looks. A frame's
   ring is on its head and the head's height goes with its posture, so those are made when a round asks. */
const OPTIC_AT     ={2:[.4,-.4],4:[0,Math.PI/2,Math.PI,-Math.PI/2]};
const BEARING     ={};
for(const n in OPTIC_AT)BEARING[n]=OPTIC_AT[n].map((a     )=>({c:DM.cos(a),s:DM.sin(a)}));
const SENSORS=MB.hound.sensors.map(([f,l,nf,nl]     )=>({f,l,z:MB.hound.sensorZ,nf,nl}));
BEARING.hound=SENSORS.map((q     )=>{const h=Math.hypot(q.f,q.l)||1;return{c:q.f/h,s:q.l/h};});
function frameOptics(b     ,h     ){
 const B=BEARING[b.eyes.n]||BEARING[4],r=MB.optic.head,z=MB.optic.z*h/1.8;
 return B.map((q     )=>({f:r*q.c,l:r*q.s,z,nf:q.c,nl:q.s}));
}
function eyesFor(n     ){return{n,left:n,out:new Array(n).fill(false),l:true,r:true};}
/* How many are left, and (for anything that still reads a frame's two eyes) whether it still sees to each side. */
function eyesTally(b     ){
 const e=b.eyes,B=b.form==='hound'?BEARING.hound:BEARING[e.n]||BEARING[4];
 let left=0,l=false,r=false;
 for(let i=0;i<e.n;i++){if(e.out[i])continue;left++;if(B[i].s>=-1e-9)l=true;if(B[i].s<=1e-9)r=true;}
 e.left=left;e.l=l;e.r=r;
}
function opticOut(b     ,i     ){if(i>=0&&i<b.eyes.n){b.eyes.out[i]=true;eyesTally(b);}}
function allOpticsOut(b     ){b.eyes.out.fill(true);eyesTally(b);}

/* `fn` why the limb no longer works though it is still on (null while it works); `leak` a holed line bleeding its
   joint's actuator dry; `fire` its hydraulic fluid alight. */
function limb(){const L=MB.limb;return{upper:L.upper,lower:L.lower,root:L.joint,mid:L.joint,hand:L.hand,lost:null,fn:null,leak:null,fire:null};}
P.mechBody=function(u     ){
 if(u.mb)return u.mb;
 const s=seriesOf(this,u),T=MB.series[s],form=formOf(this,u);
 if(form==='hound'){
  const H=MB.hound,HP=H.plates,pl=(r     )=>({rating:r,integrity:1});
  const b=u.mb={series:s,form,mass:H.mass,n:0,cpuAt:'core',
   plates:{front:pl(HP.front),back:pl(HP.back),sideL:pl(HP.side),sideR:pl(HP.side),top:pl(HP.top),turret:pl(HP.turret)},
   eyes:eyesFor(SENSORS.length),neck:null,cpu:true,cell:{hp:MB.cell.hp,breached:false,ventAt:null},
   trunk:H.trunk,trunk0:H.trunk,pelvis:MB.pelvis,spineCut:false,
   limbs:{fl:limb(),fr:limb(),bl:limb(),br:limb()},turret:{hp:H.turret,full:H.turret,lost:null},
   lost:[],headOff:false,halved:false,dead:null,hits:0,stopped:0,through:0,lastPart:null};
  return b;
 }
 return u.mb={series:s,form,mass:T.mass,n:0,cpuAt:T.cpuAt,
  plates:{front:{rating:T.plate,integrity:1},back:{rating:T.plate,integrity:1},sideL:{rating:T.plate*MB.sideK,integrity:1},
   sideR:{rating:T.plate*MB.sideK,integrity:1},skull:{rating:T.skull,integrity:1}},
  eyes:eyesFor(T.optics),neck:MB.neck,cpu:true,cell:{hp:MB.cell.hp,breached:false,ventAt:null},
  trunk:MB.trunk,trunk0:MB.trunk,pelvis:MB.pelvis,spineCut:false,
  limbs:{la:limb(),ra:limb(),ll:limb(),rl:limb()},
  lost:[],headOff:false,halved:false,dead:null,hits:0,stopped:0,through:0,lastPart:null};
};
/* The frame's own dice: the battle's seed, its id, its own counter. */
P.mechRand=function(u     ){const b=this.mechBody(u);return S.livingDice((this.diceSeed>>>0)^0x6d656368,typeof u.id==='number'?u.id:0,b.n++);};
P.mechStats=function(){return this._mechStats??={hits:0,stopped:0,through:0,parts:{},lost:{},deaths:{},plasmaHits:0,
 hound:{hits:0,stopped:0,through:0},core:{struck:0,processor:0,cell:0},blinded:0,mines:0,
 weak:{motor:0,line:0,loom:0,pin:0,housing:0,limbLoom:0},leaks:0,fires:0,stoppedBy:{},letGo:0,
 hull:{refused:0,slid:0,edged:0,turnsHeld:0,squeezed:0,routes:0,manRoutes:0,goalsMoved:0},
 hard:{ap:{hits:0,through:0},slap:{hits:0,through:0},api:{hits:0,through:0,cell:0}}};};

/* A hound has no other posture than on its feet: it has nothing to crouch with and no belly to lie on, and its turret is
   what fights. A man's posture is a body height that goes down and comes up at its own rate (locomotion.js, an accessor
   on every man); a hound's is its own accessor that reads standing whatever is written, so whatever in the game sets a
   man's posture (the cover rules, the injury model, a fall) finds it standing, and locomotion.js, seeing it is not a
   man's body, takes its height as written: a standing one. */
const STAND={get(){return'stand';},set(v     ){},enumerable:true,configurable:true};
function standing(u     ){
 const d=Object.getOwnPropertyDescriptor(u,'posture');
 if(d&&d.get===STAND.get)return;
 u._pr='stand';u._pw='stand';u._ph=1;
 Object.defineProperty(u,'posture',STAND);
}

/* ---- the frame in the field --------------------------------------------------------------------------------------- */
const baseIssue=P.issueKit;
P.issueKit=function(u     ){
 if(!u||u.vehicle||u.zombie||u.kitIssued||!MB.on)return baseIssue.call(this,u);
 const F=this.kitFactionOf?this.kitFactionOf(u):null;
 if(!F||F.key!=='machines')return baseIssue.call(this,u);
 baseIssue.call(this,u);
 u.mech=true;u.series=seriesOf(this,u);u.form=formOf(this,u);
 u.armour=null;u.headgear='bare';u.nightSight=true;
 /* (Iron 7.72) what it carries: its weapon and the ammunition for it, not a man's armour, water, food and pack */
 {const L=S.locomotionModel,l=L?(L.load[u.weapon]??L.loadDefault):24;u.issuedLoadKg=MB.body.load*l;}
 this.mechBody(u);
 if(u.form==='hound')standing(u);
};
/* (The trial) A unit that was issued as a man made a frame of the Foundry of a series, where a scenario asks for one in a
   place of its own (the duel yard, the trial's course): what the issue above makes of the Foundry's own, so it is the
   battle's one frame (its plates, its body, its mind), with whatever the scenario puts in its hands. */
S.makeFrame=function(sim     ,u     ,series     ,form     ){
 if(!MB.on||!sim||!u||u.vehicle||u.zombie)return null;
 u.mech=true;u.series=series||seriesOf(sim,u);u.form=form||'frame';u.mb=null;u.physique=undefined;
 u.armour=null;u.helmet=null;u.headgear='bare';u.nightSight=true;
 {const L=S.locomotionModel,l=L?(L.load[u.weapon]??L.loadDefault):24;u.issuedLoadKg=MB.body.load*l;}
 sim.mechBody(u);sim._hasMechs=true;
 if(u.form==='hound')standing(u);
 return u.mb;
};
/* (Iron 7.72) The body it was built with, for physique.js's record (S.bodyBuilt): a frame stands 1.85 m in a man's
   proportions, a hound's optic ring and gun about a metre up; the mass, strength and legs are its series'. */
P.frameBody=function(u     ){
 if(!MB.on||!S.bodyBuilt||!u||!u.mech)return null;
 const hound=u.form==='hound',T=hound?MB.hound:MB.series[u.series]||MB.series[5];
 return S.bodyBuilt({pop:'works',label:hound?'the works, an S7 hound':'the works, series '+(u.series||5),
  stature:hound?MB.hound.k*1.75:MB.body.stature,mass:hound?MB.hound.mass:T.mass,strength:T.strength,legs:T.legs,
  /* (Blows 7.80) its arms are driven as its legs are: the same actuators, so the same speed against a man's */
  limbs:hound||!T.legs?null:{k:T.legs.v0/MB.body.v0Std},
  box:hound?null:MB.frame.box});
};
/* Its record: a series and a number, the series' fire control, and the hours it has fought (what it has practised).
   What a man's people and service give him, the series gives it; nothing in it is afraid or tired. */
const baseMake=P.makePerson;
P.makePerson=function(key     ){
 const p=baseMake.call(this,key);
 const u=this._makingFor;
 if(!p||!u||!MB.on||u.zombie||u.vehicle||!this.factionOf||this.factionOf(u.team).key!=='machines')return p;
 const s=seriesOf(this,u),T=MB.series[s],r=hash('frame:'+p.id),form=formOf(this,u);
 const hours=r%4000;                                  // hours of fighting in its register
 const practice=clamp(hours/4000,0,1)*.06;
 if(p.skills){for(const k in p.skills)p.skills[k]=clamp(T.skill+practice-.02+((r>>>(k.length%16))&7)/350,.3,.97);if(p.skillsAtStart)p.skillsAtStart={...p.skills};}
 p.training=this.skillAverage?this.skillAverage(p):T.skill;
 if(p.traits){p.traits.discipline=.97;p.traits.composure=.97;p.traits.caution=.35;p.traits.empathy=.03;}
 p.serviceMonths=Math.round(hours/730);
 p.experience='Series '+s+(form==='hound'?' hound':'')+', '+hours+' hours';
 p.machine=true;p.series=s;p.form=form;p.hours=hours;
 return p;
};

/* A dead man's long gun lands beside him (kit.js), and so does a dead frame's: it was carried in a hand. A hound's is
   part of it, on the turret, fed from the hull, with no stock and no grip for anybody's hands, and it stays there. Kit
   lays a gun down only for a man who has none down already, so while a hound dies its gun reads as down. */
const TURRET_GUN='turret';
const baseIncap=P.incapacitate;
P.incapacitate=function(u     ,dead     ,reason     ){
 if(!MB.on||!dead||!u||u.dead||u.form!=='hound'||!u.mech||!this.kitInit||!(S.kitModel&&S.kitModel.on===true))return baseIncap.apply(this,arguments);
 const K=this.kitInit(u),was=K.longDown;
 if(was==null)K.longDown=TURRET_GUN;
 try{return baseIncap.apply(this,arguments);}
 finally{if(K.longDown===TURRET_GUN)K.longDown=was;}
};

/* ---- what the rounds meet ----------------------------------------------------------------------------------------- */
/* The hound's own boxes, in corners.js's shape (axis-aligned, standing on the ground under it): its hull as boxes along
   its length, the turret on it, and its four legs under the corners, each as much of it as is still there. */
function houndBoxes(sim     ,u     ,b     ){
 const H=MB.hound,a=u.angle||0,ca=DM.cos(a),sa=DM.sin(a),aca=Math.abs(ca),asa=Math.abs(sa);
 const g=sim.heightAt?sim.heightAt(u.x,u.y)||0:0,out       =[];
 const box=(region     ,f     ,l     ,hf     ,hl     ,z0     ,z1     )=>out.push({region,x:u.x+ca*f-sa*l,y:u.y+sa*f+ca*l,w:2*(aca*hf+asa*hl),d:2*(asa*hf+aca*hl),z:g+z0,h:z1-z0});
 const n=H.boxes,hf=H.len/(2*n),hl=H.wid/2;
 if(!b.halved)for(let i=0;i<n;i++)box('chest',-H.len/2+hf*(2*i+1),0,hf,hl,H.z0,H.z1);
 if(!b.turret.lost)box('chest',H.turretAt,0,H.tlen/2,H.twid/2,H.z1,H.top);
 const L=H.legAt;
 for(const k of LEGS_OF.hound){const lb=b.limbs[k];if(lb.lost==='root')continue;
  box('legs',k[0]==='f'?L.f:-L.f,k[1]==='l'?L.l:-L.l,L.w/2,L.w/2,lb.lost==='mid'?H.thigh:0,H.z0);}
 return out;
}
/* A frame's figure is a man's (wounds.js), scaled to 1.85 m by its bodyK and bodyBox below, without what it has lost:
   no head box once the head is off, no box for a limb gone at the shoulder or the hip. */
const baseVolumes=P.bodyVolumes;
P.bodyVolumes=function(u     ){
 if(!u||!u.mech||!MB.on)return baseVolumes.call(this,u);
 const b=this.mechBody(u);
 if(b.form==='hound')return houndBoxes(this,u,b);
 const boxes=baseVolumes.call(this,u);
 if(!b.headOff&&!b.lost.length)return boxes;
 const a=u.angle||0,lx=-DM.sin(a),ly=DM.cos(a);
 return boxes.filter((x     )=>{
  if(x.region==='brain')return !b.headOff;
  if(x.region!=='legs'&&x.region!=='arms')return true;
  const lb=b.limbs[((x.x-u.x)*lx+(x.y-u.y)*ly>=0?'l':'r')+(x.region==='arms'?'a':'l')];
  return !(lb&&lb.lost==='root');
 });
};
/* The height rules for a man (wounds.js hitRegion) read a 1.8 m figure. A hound is a hull on legs: what is below the
   hull is its legs, the rest is the hull and its turret, named as the human regions so what reads them (ballistics.js,
   the page's ears) has a region it knows. */
const baseRegion=P.hitRegion;
P.hitRegion=function(u     ,p     ){
 if(!u||u.form!=='hound'||!MB.on)return baseRegion.call(this,u,p);
 if(p&&p.hitRegion)return p.hitRegion;
 const g=this.heightAt?this.heightAt(u.x,u.y)||0:0;
 return p&&p.z!=null&&p.z-g<MB.hound.z0?'legs':'chest';
};
/* Every eye, muzzle and aim point stands on the figure's height (physique.js): the frame's is 1.85 m, the hound's optic
   ring and gun about a metre up. What else raises a man (traverse.js's climbing) still raises it. */
const baseK=P.bodyK;
if(baseK)P.bodyK=function(u     ){
 const k=baseK.call(this,u);
 if(!MB.on||!u||!u.mech)return k;
 const k0=this.bodyOf?this.bodyOf(u).k||1:1;
 return k-k0+(u.form==='hound'?MB.hound.k:MB.frame.box.z);
};
const baseBox=P.bodyBox;
if(baseBox)P.bodyBox=function(u     ){
 if(!MB.on||!u||!u.mech||u.form==='hound')return baseBox.call(this,u);
 return MB.frame.box;
};

/* ---- where it was struck --------------------------------------------------------------------------------------------- */
function pickBy(sim     ,u     ,list     ){let x=sim.mechRand(u);for(const [k,w] of list){x-=w;if(x<=0)return k;}return list[list.length-1][0];}
const SHARES     ={
 brain:[['skull',.8],['optic',.2]],
 chest:[['torso',.84],['spine',.08],['neck',.08]],
 abdomen:[['torso',.5],['pelvis',.3],['spine',.06],['hip',.06],['thigh',.08]],
 arms:[['shoulder',.18],['upperArm',.3],['elbow',.14],['forearm',.28],['hand',.1]],
 legs:[['thigh',.38],['knee',.18],['shin',.44]]
};
/* A hound's, for a fragment that brings no height of its own: the man-shaped region it was given read as a hull's. */
const HSHARES     ={
 brain:[['turret',.75],['sensor',.1],['hull',.15]],
 chest:[['hull',.8],['turret',.12],['sensor',.08]],
 abdomen:[['hull',.8],['leg',.2]],
 arms:[['hull',.65],['leg',.35]],
 legs:[['leg',1]]
};
const HLEG_SHARES=[['hip',.2],['thigh',.3],['knee',.15],['shin',.35]];
const H0=MB.hound;
const HULL_BOX={f0:-H0.len/2,f1:H0.len/2,l0:-H0.wid/2,l1:H0.wid/2,z0:H0.z0,z1:H0.z1};
const TURRET_BOX={f0:H0.turretAt-H0.tlen/2,f1:H0.turretAt+H0.tlen/2,l0:-H0.twid/2,l1:H0.twid/2,z0:H0.z1,z1:H0.top};
const AXES=['f','l','z'],FACES     ={f:['back','front'],l:['sideR','sideL'],z:['belly','top']};

/* The optic a round's line passed through, if any: the nearest to the line of those that look back along it, within its
   radius. `o` a point on the line and `d` its direction, in the body's own frame. */
function opticOnLine(list     ,r     ,o     ,d     ){
 let best=-1,bd=r;
 for(let i=0;i<list.length;i++){
  const q=list[i];
  if(-(q.nf*d.f+q.nl*d.l)<MB.optic.face)continue;
  const wf=q.f-o.f,wl=q.l-o.l,wz=q.z-o.z;
  const m=Math.hypot(wl*d.z-wz*d.l,wz*d.f-wf*d.z,wf*d.l-wl*d.f);
  if(m<bd){bd=m;best=i;}
 }
 return best;
}
/* With no line to go on, the optic that looks most nearly back along the round, if any does. */
function facingOptic(b     ,d     ){
 const B=b.form==='hound'?BEARING.hound:BEARING[b.eyes.n]||BEARING[4];
 let best=-1,bf=MB.optic.face;
 for(let i=0;i<B.length;i++){const f=-(B[i].c*d.f+B[i].s*d.l);if(f>=bf){bf=f;best=i;}}
 return best;
}
/* The face of a box a round entered, and the cosine it met it at: the round's line, from three metres back, through the
   box as it stands on the hound (the slab test). The box the round met in the battle is square to the map and so a
   little larger than the hull at an angle; a round through that margin is taken as glancing off the nearest face. */
function faceOn(o     ,d     ,B     ,out     ){
 const bk     ={f:o.f-3*d.f,l:o.l-3*d.l,z:o.z-3*d.z};
 let t0=-Infinity,t1=Infinity,ax=null,sg=0,miss=false;
 for(const k of AXES){
  const lo=B[k+'0'],hi=B[k+'1'],dk=d[k],ok=bk[k];
  if(Math.abs(dk)<1e-9){if(ok<lo||ok>hi){miss=true;break;}continue;}
  let a=(lo-ok)/dk,c=(hi-ok)/dk,s=-1;
  if(a>c){const x=a;a=c;c=x;s=1;}
  if(a>t0){t0=a;ax=k;sg=s;}
  if(c<t1)t1=c;
 }
 if(!miss&&ax&&t0<=t1){out.face=FACES[ax][sg>0?1:0];out.cos=Math.abs(d[ax]);return;}
 const cf=(B.f0+B.f1)/2,cl=(B.l0+B.l1)/2,cz=(B.z0+B.z1)/2;
 const nf=Math.abs(o.f-cf)/((B.f1-B.f0)/2),nl=Math.abs(o.l-cl)/((B.l1-B.l0)/2),nz=Math.abs(o.z-cz)/((B.z1-B.z0)/2);
 ax=nf>=nl&&nf>=nz?'f':nl>=nz?'l':'z';
 out.face=FACES[ax][o[ax]-(ax==='f'?cf:ax==='l'?cl:cz)>=0?1:0];out.cos=Math.max(.2,Math.abs(d[ax]));
}
/* The turret is a drum, whichever way it is turned: a round meets its side at the angle its line makes with the drum's
   surface where it strikes (square on through the axis, glancing at the edge), or its top. The face is named by the
   way the drum's surface there looks, against the hull. */
function drumFace(o     ,d     ,out     ){
 const H=MB.hound,R=H.tlen/2,bk={f:o.f-3*d.f,l:o.l-3*d.l,z:o.z-3*d.z},rf=bk.f-H.turretAt,rl=bk.l;
 const a=d.f*d.f+d.l*d.l,b=2*(rf*d.f+rl*d.l),c=rf*rf+rl*rl-R*R,disc=b*b-4*a*c;
 let ts0=-Infinity,ts1=Infinity,tz0=-Infinity,tz1=Infinity;
 if(a>1e-12){if(disc>=0){const q=Math.sqrt(disc);ts0=(-b-q)/(2*a);ts1=(-b+q)/(2*a);}else ts1=-Infinity;}
 else if(c>0)ts1=-Infinity;
 if(Math.abs(d.z)>1e-9){let p=(H.z1-bk.z)/d.z,q=(H.top-bk.z)/d.z;if(p>q){const x=p;p=q;q=x;}tz0=p;tz1=q;}
 else if(bk.z<H.z1||bk.z>H.top)tz1=-Infinity;
 const t0=Math.max(ts0,tz0),t1=Math.min(ts1,tz1);
 if(t0<=t1&&t1>=0){
  if(tz0>ts0){out.face=d.z<0?'top':'belly';out.cos=Math.abs(d.z);return;}
  const nf=(rf+d.f*t0)/R,nl=(rl+d.l*t0)/R;
  out.cos=Math.abs(nf*d.f+nl*d.l);
  out.face=Math.abs(nf)>=Math.abs(nl)?(nf>=0?'front':'back'):(nl>=0?'sideL':'sideR');
  return;
 }
 /* Through the margin of the square box round the drum: a glancing blow on its edge. */
 const nf=o.f-H.turretAt,nl=o.l;
 out.face=Math.abs(nf)>=Math.abs(nl)?(nf>=0?'front':'back'):(nl>=0?'sideL':'sideR');out.cos=.2;
}
/* With no line: a face by how much of each the round's direction shows it (its area seen along the line). */
function faceByArea(sim     ,u     ,d     ,B     ,out     ){
 const lf=B.f1-B.f0,ll=B.l1-B.l0,lz=B.z1-B.z0;
 const wf=ll*lz*Math.abs(d.f),wl=lf*lz*Math.abs(d.l),wz=lf*ll*Math.abs(d.z),x=sim.mechRand(u)*((wf+wl+wz)||1);
 const ax=x<wf?'f':x<wf+wl?'l':'z';
 out.face=FACES[ax][d[ax]<0?1:0];out.cos=Math.max(.2,Math.abs(d[ax]));
}
function houndPart(sim     ,u     ,b     ,p     ,region     ,side     ,along     ,d     ,ca     ,sa     ){
 const H=MB.hound,out     ={region,part:'hull',side,along,square:Math.abs(along)>MB.square,optic:-1,key:null,face:null,cos:1};
 /* A caller that knows the part says so (the proving range; close combat later). */
 if(p.mechPart||p.counted||p.z==null||p.x==null){
  let part=p.mechPart||pickBy(sim,u,HSHARES[region]||HSHARES.chest);
  if(part==='leg')part=pickBy(sim,u,HLEG_SHARES);
  if(part==='turret'&&b.turret.lost)part='hull';
  out.part=part;
  if(LIMB_OF[part])out.key=p.mechKey||(d.f<0?'f':'b')+(d.l<0?'l':'r');
  else if(part==='sensor'){out.optic=p.mechOptic??facingOptic(b,d);if(out.optic<0)out.part='hull';}
  if(out.part==='hull'||out.part==='turret'){
   if(p.mechFace){out.face=p.mechFace;out.cos=p.mechCos??1;}
   else faceByArea(sim,u,d,out.part==='turret'?TURRET_BOX:HULL_BOX,out);
  }
  return out;
 }
 const g=sim.heightAt?sim.heightAt(u.x,u.y)||0:0,rx=p.x-u.x,ry=p.y-u.y;
 const o={f:rx*ca+ry*sa,l:ry*ca-rx*sa,z:p.z-g};
 if(o.z<H.z0-.02){
  out.key=(o.f>=0?'f':'b')+(o.l>=0?'l':'r');
  out.part=o.z>=H.hip?'hip':o.z>=H.thigh?'thigh':o.z>=H.knee?'knee':'shin';
  return out;
 }
 if(o.z>=H.z1-.02&&!b.turret.lost){out.part='turret';drumFace(o,d,out);return out;}
 const s=opticOnLine(SENSORS,MB.optic.r[6],o,d);
 if(s>=0){out.part='sensor';out.optic=s;return out;}
 faceOn(o,d,HULL_BOX,out);
 return out;
}
P.mechPart=function(u     ,p     ){
 const b=this.mechBody(u);
 const region=p.hitRegion||(this.hitRegion?this.hitRegion(u,p):'chest');
 const a=u.angle||0,ca=DM.cos(a),sa=DM.sin(a),lx=-sa,ly=ca;
 const sl=p&&p.x!=null?(p.x-u.x)*lx+(p.y-u.y)*ly:0,side=sl>=0?'l':'r',c=Math.abs(sl);
 const v=Math.hypot(p.vx||0,p.vy||0)||1,along=-((p.vx||0)*ca+(p.vy||0)*sa)/v;
 const sp=Math.hypot(p.vx||0,p.vy||0,p.vz||0)||1;
 const d={f:((p.vx||0)*ca+(p.vy||0)*sa)/sp,l:((p.vy||0)*ca-(p.vx||0)*sa)/sp,z:(p.vz||0)/sp};
 if(b.form==='hound')return houndPart(this,u,b,p,region,side,along,d,ca,sa);
 /* A fragment a burst names a region for brings no height of its own (explosions.js puts it at the torso): by shares. */
 const geo=p&&p.z!=null&&!p.counted&&u.posture!=='prone'&&!b.halved;
 let part,optic=-1;
 if(p.mechPart)part=p.mechPart;
 else if(!geo)part=pickBy(this,u,SHARES[region]||SHARES.chest);
 else{
  const g=this.heightAt?this.heightAt(u.x,u.y)||0:0;
  const h=(u.posture==='crouch'?1.25:MB.frame.h),z=clamp((p.z-g)/h,0,1)*1.8;
  if(region==='brain'){
   const o={f:(p.x-u.x)*ca+(p.y-u.y)*sa,l:sl,z:p.z-g};
   optic=opticOnLine(frameOptics(b,h),MB.optic.r[b.eyes.n]||.03,o,d);
   part=optic>=0?'optic':'skull';
  }else if(region==='chest'){
   if(z>=1.45)part='neck';else part=c<.03?'spine':'torso';
  }else if(region==='abdomen'){
   if(z>=.85)part=c<.03?'spine':z<.99&&this.mechRand(u)<.35?'pelvis':'torso';
   else part=z>=.78?'hip':'thigh';
  }else if(region==='arms'){
   part=z>=1.36?'shoulder':z>=1.22?'upperArm':z>=1.14?'elbow':z>=1.04?'forearm':'hand';
  }else part=z>=.55?'thigh':z>=.45?'knee':'shin';
 }
 if(part==='optic'&&optic<0){optic=p.mechOptic??facingOptic(b,d);if(optic<0)part='skull';}
 return{region,part,side,along,square:Math.abs(along)>MB.square,optic};
};
const LIMB_OF     ={shoulder:'a',upperArm:'a',elbow:'a',forearm:'a',hand:'a',hip:'l',thigh:'l',knee:'l',shin:'l'};
/* Which piece of a limb, and the joint above it that a hit there parts it at. */
const PIECE     ={shoulder:['root','root'],upperArm:['upper','root'],elbow:['mid','mid'],forearm:['lower','mid'],hand:['hand','mid'],
 hip:['root','root'],thigh:['upper','root'],knee:['mid','mid'],shin:['lower','mid']};

/* What a round's nature makes of a rating: a bolt burns through, a hard core does not flatten on the face. The plates of
   a frame, its housings and its limb plating alike, are hard faces made to break up a round. */
function coreK(p     ){
 if(!p)return 1;
 const H=MB.hard;
 return Math.min(p.plasma?MB.plasma:1,p.slap?H.slap:1,p.ap?H.ap:1,p.api?H.api:1);
}
/* The plate in the way of the part, and its rating as it is now. */
P.mechArmourAt=function(u     ,hp     ,p     ){
 const b=this.mechBody(u),T=MB.series[b.series],k=coreK(p);
 const eff=(pl     )=>pl.rating*(MB.floor+(1-MB.floor)*pl.integrity)*k;
 const jk=T.jointK??MB.jointK;
 switch(hp.part){
  case'optic':case'sensor':return{rating:0,plate:null};
  case'skull':return{rating:eff(b.plates.skull),plate:b.plates.skull};
  case'neck':return{rating:T.limb*MB.neckK*k,plate:null};
  /* A hound's flat faces: the angle the round met it at puts more metal on its line. */
  case'hull':case'turret':{
   const pl=hp.part==='turret'?b.plates.turret:b.plates[hp.face==='belly'?'top':hp.face]||b.plates.sideL;
   return{rating:eff(pl)/Math.max(hp.cos??1,MB.hound.oblique),plate:pl};
  }
  case'torso':case'spine':{
   const x=this.mechRand(u);
   if(hp.square&&x<MB.cover.front){const pl=hp.along>0?b.plates.front:b.plates.back;return{rating:eff(pl),plate:pl};}
   if(!hp.square&&x<MB.cover.side){const pl=hp.side==='l'?b.plates.sideL:b.plates.sideR;return{rating:eff(pl),plate:pl};}
   return{rating:T.limb*k,plate:null};
  }
  case'pelvis':return{rating:T.plate*MB.pelvisK*k,plate:null};
  case'hand':return{rating:T.limb*MB.handK*k,plate:null};
  case'shoulder':case'elbow':case'hip':case'knee':return{rating:T.limb*jk*k,plate:null};
  default:return{rating:T.limb*k,plate:null};
 }
};

/* ---- a round on it ------------------------------------------------------------------------------------------------------ */
const baseHit=P.applyProjectileHit;
P.applyProjectileHit=function(u     ,p     ){
 if(!MB.on||!u||!u.mech||!p)return baseHit.call(this,u,p);
 if(u.dead||p.stoppedBy)return;
 /* A marking round on an exercise and a drill's board are the human chain's business. */
 if(p.training||u.drillTarget)return baseHit.call(this,u,p);
 const b=this.mechBody(u),St=this.mechStats(),Hs=b.form==='hound'?St.hound:null;
 const E=Math.max(0,p.energy||0);
 const hp=this.mechPart(u,p);
 const A=this.mechArmourAt(u,hp,p);
 b.hits++;St.hits++;if(Hs)Hs.hits++;if(p.plasma)St.plasmaHits++;
 const Hc=p.slap?St.hard.slap:p.api?St.hard.api:p.ap?St.hard.ap:null;
 if(Hc){Hc.hits++;if(E>A.rating)Hc.through++;}
 if(p.api)hp.api=true;
 St.parts[hp.part]=(St.parts[hp.part]||0)+1;
 u.lastHit={region:hp.region,part:hp.part,energy:Math.round(E),severity:+(E/3000).toFixed(2),time:this.time};
 (u.impactHistory??=[]).push({time:this.time,region:hp.region,energy:Math.round(E),owner:p.owner});
 if(u.impactHistory.length>40)u.impactHistory.shift();
 if(p.fos&&u.id===p.fos.t)p.fos.hit=true;
 if(E<=A.rating){
  /* Stopped: a spark, a flake of spall, and the plate a little weaker for it. */
  if(A.plate)A.plate.integrity=Math.max(0,A.plate.integrity-MB.crack*Math.max(.04,E/A.plate.rating));
  b.stopped++;St.stopped++;if(Hs)Hs.stopped++;
  this.mechPlateStruck(u,p,hp,E,true);
  p.stoppedBy='frame';p.energy=1e-6;p.vx*=1e-4;p.vy*=1e-4;p.vz*=1e-4;p.life=0;
  return;
 }
 /* Through. The plate takes most of its rating off the round; the part keeps a share of what is left, and the rest
    goes on out of it (ballistics.js carries it on). */
 const left=Math.max(1,E-A.rating*MB.loss);
 if(A.plate)A.plate.integrity=Math.max(0,A.plate.integrity-MB.crack*1.5);
 const cls=LIMB_OF[hp.part]?(hp.part==='hand'?'hand':PIECE[hp.part][0]==='root'||PIECE[hp.part][0]==='mid'?'joint':'limb'):hp.part;
 const keep=p.plasma?.95:MB.keep[cls]??.75;
 const dep=left*keep;
 b.through++;St.through++;if(Hs)Hs.through++;
 this.mechPlateStruck(u,p,hp,E,false);
 const sp=Math.hypot(p.vx||0,p.vy||0,p.vz||0)||1,dir={x:(p.vx||0)/sp,y:(p.vy||0)/sp,z:(p.vz||0)/sp};
 this.mechInjure(u,hp,dep,p.plasma?'plasma':p.kind==='fragment'?'fragment':'round',p.owner,dir);
 const rest=Math.max(1e-6,left-dep),k=Math.sqrt(rest/(E||1));
 p.energy=rest;p.vx*=k;p.vy*=k;p.vz*=k;
 carryOn(p);
};
/* What leaves a frame is `rest`: the frame has already kept its share. ballistics.js, once a hit is dealt with, takes a
   man's share for the region off whatever comes out of a body (what wounds.js left in him), and here it would take it a
   second time: a .50 through a frame's chest went on with 0.4 of what it had. ballistics.js marks the body passed
   (bodyIgnored) the moment before it takes the share, after every wrapper of the hit has read the round: there, once,
   the round is given back the share it is about to lose, so it carries on with `rest`, less only the air. A round no
   flight carries on (a fragment a burst names, the proving range) has no such mark, and is left as it is. */
const MAN_SHARE     ={brain:.72,chest:.6,abdomen:.55,arms:.24,legs:.3};   // ballistics.js's own table
const SET_ADD=Set.prototype.add;
function carryOn(p     ){
 const B=p.bodyIgnored,s=MAN_SHARE[p.hitRegion];
 if(!B||B.add!==SET_ADD||!(s>0&&s<1))return;
 B.add=function(id     ){
  delete this.add;
  const g=1/(1-s),f=Math.sqrt(g);
  p.energy*=g;p.vx*=f;p.vy*=f;p.vz*=f;
  return SET_ADD.call(this,id);
 };
}
/* The struck plate, for what sees and hears it (machines-fx.js sparks, the ring of the metal). Nothing here. */
P.mechPlateStruck=function(u     ,p     ,hp     ,E     ,stopped     ){};
/* A piece leaving the frame (machines-fx.js throws it). Nothing here; the body has already lost it. */
P.mechPartLeft=function(u     ,piece     ,at     ,dir     ,E     ,cause     ){};
/* A hydraulic line holed in a joint (`hp.weak` 'line', `hp.key` the limb, `hp.at` the joint), or the fluid in a part
   lit by an incendiary (`hp.fire`): fluid under pressure out of the hole, along `dir` (machines-fx.js spits it).
   Nothing here; the joint already bleeds. */
P.mechLeak=function(u     ,hp     ,dir     ){};

/* ---- a blow (melee-contact.js: a fist, a held thing, a blade) ------------------------------------------------------------
   (Blows 7.80) Not a round: a blow passes through nothing. It meets the part the melee found, on its side, from where it
   came, and the frame keeps of it only what its own plate's give stores at the peak (h.keep, F^2 / 2 kPlate: a man's
   fist keeps most of a punch in its own soft face; a club's or a butt's face gives the plate all of it). A plate or a
   housing that a round of that energy would not pass holds the blow as it holds the round: the plate a little weaker
   for it, by a stopped round's crack without the spall a round flakes from it (MB.crack E/rating); what is more than it
   holds goes on into the part as what a round leaves there does (mechInjure). A lens has nothing in front of it (its
   rating 0): a blow or a point that brings it what cracks it (MB.optic.blow) puts it out. The head is met as a round
   meets it: the lens whose middle lies near the blow's line where it met the head and faces it, else the skull
   (mechPart's own geometry); with no point to go by (a frame lying, or none given), the lens facing the blow on the
   side the melee found. A blade or a point on a plate or a housing skates off (addWound's own rule). A part it no longer
   has is not struck. A hound's hull takes a blow as its landing does. Its own hand, meeting the share of its own blow
   (h.back), is counted apart and is no blow on it: nothing drawn, no lastHit unless the hand is hurt. */
const MELEE_PART     ={eye:'optic',brain:'skull',face:'skull',jaw:'skull',neck:'neck',cspine:'neck',trunk:'torso',spine:'torso',
 pelvis:'pelvis',humerus:'upperArm',forearm:'forearm',hand:'hand',femur:'thigh',knee:'knee',tibia:'shin'};
const MELEE_REGION     ={optic:'brain',skull:'brain',neck:'chest',torso:'chest',pelvis:'abdomen',upperArm:'arms',forearm:'arms',
 hand:'arms',thigh:'legs',knee:'legs',shin:'legs'};
/* The lens facing a blow on one side of the head (d in the frame's own axes): the best-facing on that side, else the
   best-facing at all, else none (-1). A lens already out is where it was. */
function sideOptic(b     ,d     ,side     ){
 const B=BEARING[b.eyes.n]||BEARING[4];
 let best=-1,bf=-Infinity,any=-1,af=-Infinity;
 for(let i=0;i<B.length;i++){
  const f=-(B[i].c*d.f+B[i].s*d.l);if(f<MB.optic.face)continue;
  if(f>af){af=f;any=i;}
  if((side==='l'?B[i].s>=-1e-9:B[i].s<=1e-9)&&f>bf){bf=f;best=i;}
 }
 return best>=0?best:any;
}
P.mechStruck=function(u     ,h     ){
 if(!MB.on||!u||!u.mech||u.dead||!h)return null;
 const b=this.mechBody(u),St=this.mechStats(),Sm=St.melee??={blows:0,held:0,into:0,optics:0,skated:0,J:0};
 const back=!!h.back,T=back?(Sm.hand??={blows:0,held:0,into:0,J:0}):Sm;
 const keep=Math.max(0,h.keep||0);
 if(b.form==='hound'){
  T.blows++;T.J+=keep;
  if(!back&&h.mech==='blunt'&&keep>0)this.addWound(u,'chest',keep/MB.blunt.perSeverity,'blunt',keep,h.owner);
  return null;
 }
 const part=MELEE_PART[h.part]||'torso';
 if(b.headOff&&(part==='optic'||part==='skull'||part==='neck'))return null;
 /* a piece of a limb it has lost (mechInjure's own rule: the whole limb from the root, the piece below the joint from the
    middle) is not there to meet */
 const LK=LIMB_OF[part],lb=LK?b.limbs[(h.side==='l'||h.side==='L'?'l':'r')+LK]:null;
 if(lb){const pc=PIECE[part][0];if(lb.lost==='root'||lb.lost==='mid'&&(pc==='lower'||pc==='hand'||pc==='mid'))return null;}
 T.blows++;T.J+=keep;
 const a=u.angle||0,ca=DM.cos(a),sa=DM.sin(a),lx=-sa,ly=ca,s=h.side==='l'||h.side==='L'?.15:-.15;
 const dr=h.dir,d=Array.isArray(dr)?{x:dr[0]||0,y:dr[1]||0,z:dr[2]||0}:dr||{x:-ca,y:-sa,z:0};
 let hp;
 if((part==='optic'||part==='skull')&&h.at&&u.posture!=='prone'&&!b.halved)
  hp=this.mechPart(u,{hitRegion:'brain',x:h.at[0],y:h.at[1],z:h.at[2],vx:d.x,vy:d.y,vz:d.z});
 else{
  const p     ={mechPart:part,hitRegion:MELEE_REGION[part]||'chest',x:u.x+lx*s,y:u.y+ly*s,vx:d.x,vy:d.y,vz:d.z};
  if(part==='optic'){const sp=Math.hypot(d.x,d.y,d.z)||1;p.mechOptic=sideOptic(b,{f:(d.x*ca+d.y*sa)/sp,l:(d.y*ca-d.x*sa)/sp,z:d.z/sp},s>0?'l':'r');}
  hp=this.mechPart(u,p);
 }
 const A=this.mechArmourAt(u,hp,null);
 const hit={region:hp.region,part:hp.part,energy:Math.round(keep),severity:Math.max(1e-3,keep/3000),time:this.time,cause:'blow'};
 if(!back)u.lastHit=hit;
 if(hp.part==='optic'){
  const J=h.mech==='blunt'?keep:Math.max(keep,h.E||0);
  if(J<MB.optic.blow){T.held++;return hp;}
  Sm.optics++;
  this.mechInjure(u,hp,J,h.mech==='blunt'?'blunt':'blade',h.owner,d);
  return hp;
 }
 if(h.mech!=='blunt'){T.skated=(T.skated||0)+1;return hp;}
 if(keep<=A.rating){
  if(A.plate&&A.plate.rating>0)A.plate.integrity=Math.max(0,A.plate.integrity-MB.crack*keep/A.plate.rating);
  T.held++;return hp;
 }
 T.into++;
 if(back)u.lastHit=hit;
 this.mechInjure(u,hp,keep-A.rating*MB.loss,'blunt',h.owner,d);
 return hp;
};

/* The core: of the rounds through the trunk, a share reach it. In an S5 or later the processor's box is in there beside
   the cell, and a round that finds it with enough left ends the frame; otherwise it is the cell. */
function breachCell(sim     ,u     ,b     ,owner     ){
 const St=sim.mechStats(),V=MB.cell.vent;
 b.cell.breached=true;b.cell.ventAt=sim.time+V[0]+(V[1]-V[0])*sim.mechRand(u);b.ventBy=owner??null;
 St.core.cell++;St.parts.cellBreached=(St.parts.cellBreached||0)+1;
}
function struckCore(sim     ,u     ,b     ,dep     ,owner     ,api     ){
 if(sim.mechRand(u)>=MB.cell.struck){
  /* An incendiary that missed the core still burns in the trunk: the fluid it lights and the fragments of its core run
     on into the compartment, and the cell is the largest thing in it. */
  if(api&&!b.cell.breached&&sim.mechRand(u)<MB.api.cell){breachCell(sim,u,b,owner);sim.mechStats().hard.api.cell++;}
  return;
 }
 const St=sim.mechStats();St.core.struck++;
 if(b.cpuAt==='core'&&b.cpu&&sim.mechRand(u)<MB.core.cpu){
  if(dep>=MB.core.hp){b.cpu=false;St.core.processor++;sim.mechKill(u,'processor destroyed','dropped',owner);}
  return;
 }
 if(b.cell.breached)return;
 b.cell.hp-=dep;
 if(b.cell.hp<=0){breachCell(sim,u,b,owner);if(api)St.hard.api.cell++;}
}
/* The sensor head of an S5 or later shot through, or gone: every optic in it out. Blind, not dead. */
function headBlind(sim     ,b     ,gone     ){
 if(b.eyes.left>0)sim.mechStats().blinded++;
 allOpticsOut(b);b.sensorHead=gone?'gone':'wrecked';
}
function turretOff(sim     ,u     ,b     ,dir     ,E     ,kind     ){
 const t=b.turret;if(!t||t.lost)return;
 t.lost='ring';t.hp=0;
 b.lost.push({limb:'turret',at:'ring',time:sim.time,kind});
 const St=sim.mechStats();St.lost.turret=(St.lost.turret||0)+1;
 sim.mechPartLeft(u,'turret','ring',dir||{x:0,y:0,z:1},E,kind);
}
function turretWorks(b     ){return !!b.turret&&!b.turret.lost&&b.turret.hp>0;}

/* What the energy left in a part does to it. `dep` joules; `kind` round, plasma, fragment, blast, blunt, burn, mine. */
P.mechInjure=function(u     ,hp     ,dep     ,kind     ,owner     ,dir     ){
 if(u.dead)return;
 const b=this.mechBody(u),St=this.mechStats();
 b.lastPart={part:hp.part,side:hp.side,time:this.time,kind,dep:Math.round(dep)};
 const L=LIMB_OF[hp.part],key=L?hp.key||(hp.side==='l'?'l':'r')+L:null;
 if(key&&b.limbs[key]){
  const lb=b.limbs[key];
  const [piece,at]=PIECE[hp.part];
  /* What is gone cannot be hit again: the whole limb from the root, the piece below the joint from the middle. */
  if(lb.lost==='root'||lb.lost==='mid'&&(piece==='lower'||piece==='hand'||piece==='mid'))return;
  /* What holds the limb on at the joint above the hit is a member, not the actuator: the upper member at the shoulder
     or the hip, the lower at the elbow or the knee (a hand hangs on the forearm). */
  const member=at==='root'?'upper':'lower',held=lb[member];
  /* Only something that passes through has a line through the housing's cross-section; a mine's blast up the leg
     crushes it whole. */
  const line=kind==='round'||kind==='plasma'||kind==='fragment';
  let parted=false;
  lb[piece]=Math.max(0,lb[piece]-dep);
  if(line&&(piece==='root'||piece==='mid')){
   /* Through the housing: the actuator has taken the energy (above); what the round met on its way may do more. */
   const w=pickBy(this,u,MB.weak.joint),J=MB.weak.J[w];
   St.weak[w]++;b.lastPart.weak=w;
   if(w!=='housing'&&dep>=J){
    if(w==='pin'){parted=true;this.mechLose(u,key,at,dir,dep,kind,owner);}
    else if(w==='motor'||w==='loom'){
     /* The motor wrecked stops this joint; the loom cut at it stops it and everything below it. */
     lb[at]=0;if(w==='loom'&&at==='root')lb.mid=0;
     lb.fn??=w;
    }else if(!lb.leak&&lb[at]>0){
     lb.leak={at,until:this.time+MB.weak.bleed[0]+(MB.weak.bleed[1]-MB.weak.bleed[0])*this.mechRand(u)};b.timed=1;
    }
    if(w==='line')this.mechLeak(u,{...hp,key,at,weak:'line'},dir);
   }
  }else if(line&&piece!=='hand'&&dep>=MB.weak.J.loom&&this.mechRand(u)<MB.weak.limbLoom){
   /* Down the limb's plating to the loom: what is below the cut has no power and no signal. */
   St.weak.limbLoom++;b.lastPart.weak='loom';
   if(piece==='upper')lb.mid=0;else if(LIMB_OF[hp.part]==='a')lb.hand=0;
   lb.fn??='loom';
  }
  /* One hit that leaves twice what the holding member had in it parts the limb at the joint above — and never less
     than half the member's whole strength, so a limb already shot through hangs on its cables until something heavy
     finds it. A joint's actuator stopped holds it on as well as it did. */
  if(!parted&&dep>=MB.sever*Math.max(held,MB.limb[member]*.25))this.mechLose(u,key,at,dir,dep,kind,owner);
  /* An incendiary in it: the fluid alight in what is left of the limb's actuators. */
  if(hp.api&&lb.lost!=='root'&&!u.dead){
   lb.fire={until:this.time+MB.api.secs,last:this.time};b.timed=1;St.fires++;
   this.mechLeak(u,{...hp,key,at,fire:true},dir);
  }
 }else switch(hp.part){
  case'optic':case'sensor':
   opticOut(b,hp.optic);
   /* Deep enough, the round goes on into what is behind the lens. Behind an S3's is its processor. A later frame's
      lenses each sit in their own socket in the ring, so a round through one takes that one, unless it has enough
      left to go on through the head from inside (the skull's own rating) and wreck the rest. */
   if(hp.part==='optic'){
    if(b.cpuAt==='skull'){if(dep>=MB.cpu*1.5){b.cpu=false;this.mechKill(u,'optic and processor destroyed','dropped',owner);}}
    else if(dep>=MB.series[b.series].skull)headBlind(this,b,false);
   }
   break;
  case'skull':
   if(dep>=MB.cpu){
    if(b.cpuAt==='skull'){b.cpu=false;this.mechKill(u,'processor destroyed','dropped',owner);}
    else headBlind(this,b,false);
   }
   break;
  case'neck':
   if(b.headOff)break;
   b.neck-=dep;
   if(b.neck<=0||dep>=MB.sever*Math.max(1,b.neck+dep)){
    b.headOff=true;headBlind(this,b,true);
    this.mechPartLeft(u,'head','neck',dir,dep,kind);St.lost.head=(St.lost.head||0)+1;
    if(b.cpuAt==='skull')this.mechKill(u,'head taken off','dropped',owner);
   }
   break;
  case'torso':case'hull':
   struckCore(this,u,b,dep,owner,!!hp.api);
   b.trunk-=dep;
   break;
  case'turret':{
   const t=b.turret;if(!t||t.lost)break;
   const before=t.hp;t.hp=Math.max(0,before-dep);
   /* The same rule as a limb's: one hit that leaves twice what the ring and mount had in them takes the turret off. */
   if(dep>=MB.sever*Math.max(before,t.full*.25))turretOff(this,u,b,dir,dep,kind);
   /* The traverse is hydraulic too: an incendiary in the mount burns it out. */
   else if(hp.api&&t.hp>0){t.fire={until:this.time+MB.api.secs,last:this.time};b.timed=1;St.fires++;this.mechLeak(u,{...hp,fire:true},dir);}
   break;
  }
  case'spine':
   b.trunk-=dep*1.5;
   if(dep>=MB.spineCut)b.spineCut=true;
   break;
  case'pelvis':
   b.pelvis-=dep;b.trunk-=dep*.5;
   break;
 }
 if(u.dead)return;
 if(b.trunk<=-(b.trunk0||MB.trunk)){
  /* Spent twice over: the trunk parts, and what is below it goes its own way; a hound's hull comes apart in two. */
  b.halved=true;
  if(b.form==='hound'){this.mechPartLeft(u,'hull','halves',dir,-b.trunk,kind);St.lost.hull=(St.lost.hull||0)+1;}
  else{
   for(const k of ['ll','rl'])if(!b.limbs[k].lost)b.limbs[k].lost='root';
   this.mechPartLeft(u,'legs','waist',dir,-b.trunk,kind);
   St.lost.legs=(St.lost.legs||0)+1;
  }
  this.mechKill(u,'torn in half','slumped',owner);
  return;
 }
 this.mechProject(u);
};
/* A limb gone at a joint. */
P.mechLose=function(u     ,key     ,at     ,dir     ,E     ,kind     ,owner     ){
 const b=this.mechBody(u),lb=b.limbs[key];
 if(!lb||lb.lost==='root'||lb.lost===at)return;
 lb.lost=at;
 if(at==='root'){lb.upper=0;lb.root=0;}
 lb.mid=0;lb.lower=0;lb.hand=0;
 b.lost.push({limb:key,at,time:this.time,kind});
 const St=this.mechStats(),w=LEG_KEYS.has(key)?'leg':'arm';St.lost[w]=(St.lost[w]||0)+1;
 this.mechPartLeft(u,key,at,dir||{x:0,y:0,z:1},E,kind);
};
P.mechKill=function(u     ,reason     ,how     ,owner     ){
 if(u.dead)return;
 const b=this.mechBody(u);
 b.dead=how||'dropped';
 const St=this.mechStats();St.deaths[reason]=(St.deaths[reason]||0)+1;
 const o=owner!=null&&this.entity?this.entity(owner):null;
 if(o&&o.team!==u.team)o.kills=(o.kills||0)+1;
 u.hp=0;
 /* The kill is credited here, once. battle-integration.js credits whoever a dying man's last damage came from; a
    frame's death is not a man's, and a source left on it (a burn) would have the kill counted twice, or given to a
    burn's owner who did not end it. */
 u.lastDamageSource=undefined;
 this.incapacitate(u,true,reason);
};

/* ---- what it can still do, written where the injury model reads a man ---------------------------------------------- */
function legWorks(b     ,lb     ){return !lb.lost&&!lb.fn&&lb.upper>0&&lb.lower>0&&lb.root>0&&lb.mid>0&&!b.spineCut&&b.pelvis>0&&b.trunk>0;}
function armWorks(lb     ){return !lb.lost&&!lb.fn&&lb.upper>0&&lb.lower>0&&lb.root>0&&lb.mid>0&&lb.hand>0;}
P.mechLegs=function(u     ){const b=this.mechBody(u);let n=0;for(const k of LEGS_OF[b.form||'frame'])if(legWorks(b,b.limbs[k]))n++;return n;};
/* A hound's turret is its arms: it works, or there is nothing to fire with. */
P.mechArms=function(u     ){const b=this.mechBody(u);if(b.form==='hound')return turretWorks(b)?2:0;return(armWorks(b.limbs.la)?1:0)+(armWorks(b.limbs.ra)?1:0);};
P.mechArmWorks=function(u     ,side     ){const b=this.mechBody(u);if(b.form==='hound')return turretWorks(b);return armWorks(b.limbs[side==='l'?'la':'ra']);};
P.mechTurretWorks=function(u     ){const b=this.mechBody(u);return b.form==='hound'&&turretWorks(b);};
/* What its eyes are worth: the series' sensors, times what the optics it has left still cover. Half of them still see
   most of the way round (a frame with one of its two eyes keeps 70 % of its sight); with none it hunts by its
   microphones and the datalink (machines-mind.js). */
function sightShare(s     ){return s<=0?.2:s<.5?.2+s:.7+.6*(s-.5);}
P.mechSight=function(u     ){const b=this.mechBody(u),e=b.eyes;return MB.series[b.series].sense*sightShare(e.left/e.n);};
/* Whether a round of this energy, plasma or not, gets through its chest plate (a hound's hull front) square on as the
   plate is now — what machines-mind.js asks of the weapons it can see. `plasma` may instead be the share of the rating
   the round meets the plate at (a hard core's, machines-men.js menRoundShare). */
P.mechCanBeHurtBy=function(u     ,E     ,plasma     ){
 const b=this.mechBody(u),pl=b.plates.front;
 return E>pl.rating*(MB.floor+(1-MB.floor)*pl.integrity)*(typeof plasma==='number'?plasma:plasma?MB.plasma:1);
};
P.mechProject=function(u     ){
 const b=this.mechBody(u),I=this.injuryOf?this.injuryOf(u):u.injury;
 const legs=this.mechLegs(u),arms=this.mechArms(u);
 if(b.form==='hound'){
  standing(u);
  if(I){
   /* Its four legs read as a man's two: a side's leg half gone for each of that side's legs that does not work, and
      both gone when it is down to fewer than two. The turret is both its arms. */
   const L=b.limbs,lw=(legWorks(b,L.fl)?1:0)+(legWorks(b,L.bl)?1:0),rw=(legWorks(b,L.fr)?1:0)+(legWorks(b,L.br)?1:0);
   I.limbs.lLeg=legs<2?1:(2-lw)/2;I.limbs.rLeg=legs<2?1:(2-rw)/2;
   I.limbs.lArm=arms?0:1;I.limbs.rArm=arms?0:1;
   I.mobility=this.injuryMobility(u);
   I.canFight=this.injuryCanFight(u);
  }
  b.mode=legs>=2?'up':'fixed';
  if(!u.dead&&!u.incapacitated&&!arms)this.incapacitate(u,false,this.unfitWhy?this.unfitWhy(u):'turret gone');
  return;
 }
 if(I){
  const L=b.limbs;
  I.limbs.lLeg=legWorks(b,L.ll)?0:1;I.limbs.rLeg=legWorks(b,L.rl)?0:1;
  I.limbs.lArm=armWorks(L.la)?0:1;I.limbs.rArm=armWorks(L.ra)?0:1;
  I.mobility=this.injuryMobility(u);
  I.canFight=this.injuryCanFight(u);
 }
 b.mode=legs>=2?'up':legs+arms>0?'crawl':'down';
 if(b.mode!=='up'){u.posture='prone';}
 if(!u.dead&&!u.incapacitated&&arms===0){
  /* No arm to fire with or pull itself along by: out of the fight, where it lies. */
  this.incapacitate(u,false,legs?'both arms gone':'nothing left to fight with');
 }
 if(arms===0&&u.incapacitated&&!u.dead)letGo(this,u);
};
/* Its gun goes with the hands that held it. kit.js lays a long gun on the ground only for the dead, because a man knocked
   down keeps his on its sling and may come round to use it. A frame with no working arm has nothing holding its gun,
   and never will: a limb's loss and its working are not undone. So the gun falls beside it, by kit.js's own drop (its
   rounds, a launcher as a tube, a broken gun as broken), and lies there for whoever can use it; its cells or boxes stay
   in the wreck for the stripping. A hound's gun is the turret's and stays on it, whatever is left of it. */
function letGo(sim     ,u     ){
 if(u.form==='hound'||u.kit&&u.kit.longDown!=null)return;
 if(!sim.kitOn||!sim.kitOn()||!sim.kitStepEnd||!S.handsHeld)return;
 const H=S.handsHeld(u);
 if(H.long==='back'||H.long==='none')return;
 const h     ={arg:{}};
 sim.kitStepEnd(u,h,{fx:'discard'});
 const L=sim.groundItems,it=h.discarded!=null&&L?L.find((x     )=>x.id===h.discarded):null;
 if(!it)return;
 /* Counted as let go, not put down by choice (kit.js's discard). */
 it.why='arms';
 const D=S.kitModel&&S.kitModel.stats&&S.kitModel.stats.dropped;
 if(D){if(D.discard>0)D.discard--;D.arms=(D.arms||0)+1;}
 sim.mechStats().letGo++;
}
const baseMobility=P.injuryMobility;
if(baseMobility)P.injuryMobility=function(u     ){
 if(!u||!u.mech||!MB.on)return baseMobility.call(this,u);
 const legs=this.mechLegs(u),arms=this.mechArms(u);
 /* A hound on two legs or more is on its feet, however slowly (movementFactor); on fewer it cannot move itself. */
 if(u.form==='hound')return legs>=2?'walk':'none';
 if(legs>=2)return'walk';
 if(legs===1)return arms?'crawl':'none';
 return arms?'arms':'none';
};
const baseCanFight=P.injuryCanFight;
if(baseCanFight)P.injuryCanFight=function(u     ){
 if(!u||!u.mech||!MB.on)return baseCanFight.call(this,u);
 const b=this.mechBody(u);
 if(b.form==='hound')return b.cpu&&turretWorks(b);
 return b.cpu&&!(b.headOff&&b.cpuAt==='skull')&&this.mechArms(u)>0;
};
const baseUnfit=P.unfitWhy;
if(baseUnfit)P.unfitWhy=function(u     ){
 if(!u||!u.mech||!MB.on)return baseUnfit.call(this,u);
 const b=this.mechBody(u);
 if(b.form==='hound')return b.turret.lost?'turret gone':'turret out of action';
 return this.mechLegs(u)?'both arms gone':'nothing left to fight with';
};
/* Its vitals are its parts, and it has no blood to lose. */
const baseVitals=P.evaluateVitals;
P.evaluateVitals=function(u     ){
 if(!u||!u.mech||!MB.on)return baseVitals.call(this,u);
 if(u.dead)return;
 this.mechProject(u);
 const b=this.mechBody(u);
 u.hp=Math.round(100*clamp(b.trunk/(b.trunk0||MB.trunk),0,1));
};

/* ---- everything that was a wound ----------------------------------------------------------------------------------------- */
/* A mine under a foot (mines.js): the charge goes up the leg it stood on — a man's mine takes it off at the knee, a
   bigger charge at the hip, a bounding mine's small lifting charge wrecks the shin without parting it — and some of it
   reaches the trunk. The burst above the ground is explosions.js's, as for anybody. */
function mineUnder(sim     ,u     ,b     ,sev     ,M     ,owner     ){
 const St=sim.mechStats();St.mines++;
 const a=u.angle||0,ca=DM.cos(a),sa=DM.sin(a),rx=M.x-u.x,ry=M.y-u.y,f=rx*ca+ry*sa,l=ry*ca-rx*sa;
 let key=null;
 if(b.form==='hound'){
  const L=MB.hound.legAt;let best=Infinity;
  for(const k of LEGS_OF.hound){if(b.limbs[k].lost)continue;
   const lf=k[0]==='f'?L.f:-L.f,ll=k[1]==='l'?L.l:-L.l,dd=(f-lf)*(f-lf)+(l-ll)*(l-ll);if(dd<best){best=dd;key=k;}}
 }else key=l>=0?'ll':'rl';
 const E=sev*MB.mine.perSeverity,up={x:0,y:0,z:1};
 b.trunk-=E*MB.mine.trunk;
 if(key&&!b.limbs[key].lost){
  if(E>=MB.sever*(MB.limb.upper+MB.limb.joint))sim.mechLose(u,key,'root',up,E,'mine',owner);
  else sim.mechInjure(u,{region:'legs',part:'shin',key,side:(b.form==='hound'?key[1]:key[0])},E,'mine',owner,up);
 }
 if(!u.dead)sim.mechInjure(u,{region:'legs',part:'none',side:'l'},0,'mine',owner,null);
}
const baseMine=P.mineStrike;
if(baseMine)P.mineStrike=function(m     ,u     ,vehicle     ){
 if(!u||!u.mech||!MB.on||!m)return baseMine.call(this,m,u,vehicle);
 const was=this._mechMine;this._mechMine={x:m.x,y:m.y,kind:m.kind,u};
 try{return baseMine.call(this,m,u,vehicle);}finally{this._mechMine=was;}
};
const baseWound=P.addWound;
P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 if(!MB.on||!u||!u.mech)return baseWound.call(this,u,region,severity,cause,energy,owner);
 if(u.dead)return;
 const b=this.mechBody(u),sev=Math.max(0,severity||0);
 u.lastHit={region:region||'chest',energy:Math.round(energy||0),severity:sev,time:this.time,cause};
 const M=this._mechMine;
 if(cause==='blast'&&region==='legs'&&M&&M.u===u){mineUnder(this,u,b,sev,M,owner);return;}
 if(cause==='blast'){
  /* The wave has no lungs or gut to find. What it does to a frame is mechanical: the plates take a beating, and on top
     of a big charge it tears a limb away at its joint, or two (a hound's turret, top-heavy on its ring, among them). */
  for(const k in b.plates)b.plates[k].integrity=Math.max(0,b.plates[k].integrity-sev*MB.blast.plates);
  b.trunk-=sev*MB.blast.perSeverity;
  /* At contact — a rocket or a shell on the frame itself — the charge goes through it. */
  if(sev>=MB.blast.halve)b.trunk=Math.min(b.trunk,-(b.trunk0||MB.trunk)-1);
  if(sev>=MB.blast.tear){
   const n=sev>=2?2:1,keys=LIMBS_OF[b.form||'frame'].filter((k     )=>!b.limbs[k].lost);
   if(b.form==='hound'&&b.turret&&!b.turret.lost)keys.push('turret');
   for(let i=0;i<n&&keys.length;i++){const k=keys.splice(Math.floor(this.mechRand(u)*keys.length),1)[0];
    if(k==='turret'){turretOff(this,u,b,{x:0,y:0,z:1},sev*MB.blast.perSeverity,'blast');continue;}
    this.mechLose(u,k,this.mechRand(u)<.5?'root':'mid',{x:0,y:0,z:1},sev*MB.blast.perSeverity,'blast',owner);}
  }
  this.mechInjure(u,{region:'chest',part:'none',side:'l'},0,'blast',owner,null);
  return;
 }
 if(cause==='blunt'||cause==='helmet struck'||cause==='behind armour'){
  /* Put into the ground or a wall: the frame's strength, and a joint that takes the landing. */
  b.trunk-=sev*MB.blunt.perSeverity;
  if(sev>=MB.blunt.joint){
   const L=b.form==='hound'?LEGS_OF.hound[Math.floor(this.mechRand(u)*4)]:region==='arms'?(this.mechRand(u)<.5?'la':'ra'):(this.mechRand(u)<.5?'ll':'rl');
   b.limbs[L].mid=Math.max(0,b.limbs[L].mid-MB.limb.joint*.8);
  }
  this.mechInjure(u,{region:region||'chest',part:'none',side:'l'},0,'blunt',owner,null);
  return;
 }
 /* A blade or a bayonet on alloy plating: it skates off. A burn is addBurn's. Anything else unknown: the structure. */
 if(cause==='blade'||cause==='stab'||cause==='cut')return;
 b.trunk-=sev*300;
 this.mechInjure(u,{region:region||'chest',part:'none',side:'l'},0,'other',owner,null);
};
/* Fire cooks cable insulation and seals: the actuators stiffen and fail over a long burn, and flame on the optics
   blinds them. No pain, nothing to put out by rolling. */
const baseBurn=P.addBurn;
P.addBurn=function(u     ,region     ,severity     ,owner     ){
 if(!MB.on||!u||!u.mech)return baseBurn?baseBurn.call(this,u,region,severity,owner):undefined;
 if(u.dead||!(severity>0))return;
 const b=this.mechBody(u);
 b.burn=(b.burn||0)+severity;
 if(b.burn>=MB.burn.optic&&b.eyes.left>0){this.mechStats().blinded++;allOpticsOut(b);}
 for(const k of LIMBS_OF[b.form||'frame']){const lb=b.limbs[k];if(!lb.lost){lb.root=Math.max(0,lb.root-severity*MB.burn.joint*.5);lb.mid=Math.max(0,lb.mid-severity*MB.burn.joint*.5);}}
 /* No damage source is left on it: a frame's kill is mechKill's to credit, not the last thing that burned it. */
 this.mechProject(u);
};
const baseDamage=P.damage;
P.damage=function(u     ,n     ,owner     ){
 if(!MB.on||!u||!u.mech)return baseDamage.call(this,u,n,owner);
 return this.addWound(u,'chest',Math.max(0,n||0)/85,'blast',0,owner);
};
/* The blast wind moves 175 kg of frame less than 78 kg of man; what it does with it is blast-throw.js's. Nothing in a
   frame throws itself flat or is deafened. */
const baseEffect=P.blastEffectOn;
if(baseEffect)P.blastEffectOn=function(u     ,p     ,shielded     ){
 const e=baseEffect.call(this,u,p,shielded);
 if(MB.on&&u&&u.mech&&e){const m=(S.blastThrowModel&&S.blastThrowModel.body&&S.blastThrowModel.body.mass)||78;e.velocity*=m/this.mechBody(u).mass;}
 return e;
};
const baseBody=P.applyBlastBody;
if(baseBody)P.applyBlastBody=function(u     ,p     ,e     ,wasDead     ){
 if(!MB.on||!u||!u.mech||wasDead||u.dead)return baseBody.call(this,u,p,e,wasDead);
 const T=S.blastThrowModel||{tumble:2.4};
 if(e.velocity>=(T.tumble||2.4)&&this.throwBody)return this.throwBody(u,p,e,false);
 /* (Off his feet 7.78) below that, the wind still pushes it (its own mass scaled the speed above): nothing in it flinches
    or throws itself flat, but the push goes into its balance as into a man's (men-balance.js), and a frame on two legs
    staggers or goes down as the push and its stance say; a hound on four does not */
 if(u.form!=='hound'&&e.velocity>=(T.stagger||.35)&&this.manImpulse){
  const d=Math.hypot(u.x-p.x,u.y-p.y)||1,M=this.locoMass?this.locoMass(u):this.mechBody(u).mass;
  this.manImpulse(u,{x:(u.x-p.x)/d*M*e.velocity,y:(u.y-p.y)/d*M*e.velocity},this.time,'blast');
 }
};

/* ---- moving ------------------------------------------------------------------------------------------------------------ */
/* Its gait, by its legs, and nothing tires in it. What a frame's legs leave it is the injury model's crawl; a hound's
   pace goes with the legs it has: four at its full stride, three a limp, two a drag, fewer not at all.
   (Iron 7.72) What it keeps up running or sprinting is the share of its legs' top speed a man's is of his: the movement
   chain's man, times its legs' v0 over the standard man's. A walk is the length of its legs (Froude: speed as the root of
   leg length), so a frame walks as a man of its height; a hound walks at its trot. A man's fitness and talent for pace
   (heart.js, talent.js) are not a frame's: its series is (both stand aside for it). */
const baseMove=P.movementFactor;
P.movementFactor=function(u     ){
 const f=baseMove.call(this,u);
 if(!MB.on||!u||!u.mech)return f;
 const b=this.mechBody(u),B=MB.body,fast=B.run.includes(u.pace);
 if(b.form==='hound'){const H=MB.hound;return f*(fast?Math.max(H.pace,H.legs.v0/B.v0Std):H.pace)*(H.gait[this.mechLegs(u)]||0);}
 const T=MB.series[b.series]||MB.series[5];
 return f*(fast?T.legs.v0/B.v0Std:Math.sqrt(B.stature/1.75));
};

/* ---- the hound's hull among the walls ------------------------------------------------------------------------------ */
/* A man is a point with 0.29 m round it to the route search and 0.23 m to the mover, and so was a hound: its 1.7 m hull
   went where a man's shoulders go, and its nose and tail through the walls beside him. A hound is a hull
   now wherever the ground is asked about it. Its route keeps to places with room for it; each step is taken only if the
   hull fits where it puts it, sliding along what is in the way as a man does; its hull turns only where it fits; it does
   not climb or go through windows; and, standing, the hull keeps its heading, since the turret aims and its ring of optics
   looks all round. Nothing here is asked for anybody but a hound. */
const HC=MB.hound.clear;
const hound=(u     )=>!!(u&&u.mech&&u.form==='hound'&&MB.on);
function wrapA(a     ){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}
/* Whether its hull, centred at (x, y) and heading a, is on open ground: the same test of the ground the mover makes for a
   man, at points along the hull. */
function hullFits(sim     ,x     ,y     ,a     ){
 const ca=DM.cos(a),sa=DM.sin(a),at=HC.at;
 for(let i=0;i<at.length;i++)if(sim.blocked(x+ca*at[i],y+sa*at[i],HC.r))return false;
 return true;
}
/* The route search (operations.js, through routeCost's layer contract): a cell without room for the hull is closed to
   a hound's route; to everybody else nothing is added and the search is the one it was. */
const roomless=function(           x     ,y     ){return this.blocked(x,y,HC.route)?Infinity:0;};
const baseCost=P.routeCost;
if(baseCost){
 P.routeCost=function(u     ,a     ,b     ,vehicle     ){
  const c=baseCost.call(this,u,a,b,vehicle);
  return vehicle||!hound(u)||this._hullRoute===false?c:c+roomless.call(this,b.x,b.y);
 };
 P.routeCost.layer={inner:baseCost,prepare(u     ,vehicle     ){return vehicle||!hound(u)||this._hullRoute===false?null:roomless;}};
}
/* No vaulting, no climbing in at a window: it has no hands, and its hull does not go through a window. It goes round. */
const baseTrav=P.travSearch;
if(baseTrav)P.travSearch=function(u     ){return hound(u)?null:baseTrav.call(this,u);};
/* The nearest place within reach of the one it was sent to with room for its hull, or null. */
function roomNear(sim     ,t     ){
 const cx=Math.round(t.x),cy=Math.round(t.y);
 for(let r=1;r<=HC.goal;r++){
  let best=null,bd=Infinity;
  for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){
   if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
   const x=cx+dx,y=cy+dy,d=(x-t.x)*(x-t.x)+(y-t.y)*(y-t.y);
   if(d<bd&&!sim.blocked(x,y,HC.route)){bd=d;best={x,y};}
  }
  if(best)return best;
 }
 return null;
}
/* Its route: to the place it was sent, or the nearest with room for it, by ground with room for it. Where there is no
   such way (the only way in is a doorway the search reads as too tight), it is given a man's route and its steps
   (below) find whether the hull goes through. */
const basePath=P.pathTo;
P.pathTo=function(u     ,target     ,vehicle     ,opts     ){
 if(vehicle||!hound(u)||!target||this._hullRoute!=null)return basePath.apply(this,arguments);
 const St=this.mechStats().hull;
 let goal=target;
 if(this.blocked(Math.round(target.x),Math.round(target.y),HC.route)){const g=roomNear(this,target);if(g){goal=g;St.goalsMoved++;}}
 let p;
 this._hullRoute=true;
 try{p=basePath.call(this,u,goal,vehicle,opts);}finally{this._hullRoute=null;}
 St.routes++;
 if(p&&p.length||Math.round(u.x)===Math.round(goal.x)&&Math.round(u.y)===Math.round(goal.y))return p;
 this._hullRoute=false;
 try{p=basePath.call(this,u,target,vehicle,opts);}finally{this._hullRoute=null;}
 if(p&&p.length)St.manRoutes++;
 return p;
};
/* Turning a corner too tight to turn in where it stands: it edges along its own length, forward or back, towards the
   nearest place (within `HC.edge` m) where its hull fits a little turned towards its way, and turns there (below). */
function edgeToTurn(sim     ,u     ,x0     ,y0     ,dt     ){
 const p=u.path&&u.path[0];if(!p)return false;
 const h0=u.angle||0,want=DM.atan2(p.y-y0,p.x-x0),turn=(sim.turnRate?sim.turnRate(u):5)*dt;
 const dh=wrapA(want-h0);if(Math.abs(dh)<1e-3)return false;
 const h1=h0+clamp(dh,-turn,turn),ca=DM.cos(h0),sa=DM.sin(h0),go=Math.min(HC.edge[1]*dt,HC.edge[0]/8);
 for(const s of [1,-1])for(let k=1;k<=8;k++){
  const d=s*k*HC.edge[0]/8,x=x0+ca*d,y=y0+sa*d;
  if(!hullFits(sim,x,y,h0))break;
  if(hullFits(sim,x,y,h1)){u.x=x0+ca*s*go;u.y=y0+sa*s*go;return true;}
 }
 return false;
}
/* Its steps: the mover (locomotion.js) has moved it as it would a man; the step stands if the hull fits where it is now.
   If not, it slides along what is in the way, or edges along its length to where it can turn, or the step is not taken
   and it stops. Held there, it turns towards its way (below) and goes on when the hull fits; held longer, it asks for
   another way, and held longer still it forces its way on. A hound already wedged moves as it can, to get out. */
const baseMoveMan=P.moveMan;
P.moveMan=function(u     ,dt     ){
 if(!hound(u)||u.dead)return baseMoveMan.call(this,u,dt);
 const x0=u.x,y0=u.y;
 const r=baseMoveMan.call(this,u,dt);
 if(u.x===x0&&u.y===y0)return r;
 const a=u.angle||0;
 if(hullFits(this,u.x,u.y,a)){u._hullHeld=0;return r;}
 const St=this.mechStats().hull;
 if((u._hullHeld||0)>=HC.squeeze||!hullFits(this,x0,y0,a)){St.squeezed++;return r;}
 const x1=u.x,y1=u.y;
 if(Math.abs(x1-x0)>1e-4&&hullFits(this,x1,y0,a)){u.y=y0;u._vy=0;St.slid++;}
 else if(Math.abs(y1-y0)>1e-4&&hullFits(this,x0,y1,a)){u.x=x0;u._vx=0;St.slid++;}
 else if(edgeToTurn(this,u,x0,y0,dt)){u._vx=0;u._vy=0;St.edged++;}
 else{u.x=x0;u.y=y0;u._vx=0;u._vy=0;St.refused++;}
 /* Every step the hull would not take as it came counts as held, until one does. */
 const held=u._hullHeld||0;u._hullHeld=held+dt;
 if(held<HC.wait&&u._hullHeld>=HC.wait&&u.goal&&u.path&&u.path.length)u.path=this.pathTo(u,u.goal);
 u._lx=u.x;u._ly=u.y;
 return r;
};
/* Its hull's heading (senses.js, the trunk): towards the next point of its way, or the way it walks when it is on that
   point; standing, the heading it has, or the nearest that fits if the one it has does not. Never round to a target, to
   look, or to a call: the turret and the optics do those. */
function fitHeading(sim     ,u     ){
 const a=u.facing??u.angle??0,N=u._hullNone;
 /* Where no heading fits (a place too tight for it all round), it is not asked again until it has moved. */
 if(N&&N.x===u.x&&N.y===u.y)return a;
 for(let k=1;k<=8;k++)for(const s of [1,-1]){const b=wrapA(a+s*k*Math.PI/8);if(hullFits(sim,u.x,u.y,b))return b;}
 u._hullNone={x:u.x,y:u.y};
 return a;
}
const baseWant=P.bodyWant;
if(baseWant)P.bodyWant=function(u     ,moving     ,travel     ){
 if(!hound(u))return baseWant.call(this,u,moving,travel);
 const p=u.path&&u.path.length?u.path[0]:null;
 if(p&&Math.abs(p.x-u.x)+Math.abs(p.y-u.y)>.3)return DM.atan2(p.y-u.y,p.x-u.x);
 if(moving)return travel;
 const a=u.facing??u.angle??0;
 return hullFits(this,u.x,u.y,a)?a:fitHeading(this,u);
};
/* The turn itself, at the trunk's rate: a turn that would put the hull into a wall it was clear of is not made. */
const baseStepBody=P.stepBody;
if(baseStepBody)P.stepBody=function(u     ,dt     ){
 if(!hound(u)||u.dead)return baseStepBody.call(this,u,dt);
 const before=u.facing;
 const r=baseStepBody.call(this,u,dt);
 if(before!=null&&u.facing!==before&&!hullFits(this,u.x,u.y,u.facing)&&hullFits(this,u.x,u.y,before)){
  const d=wrapA(u.facing-before);
  u.facing=before;
  if(u.head!=null){u.head=wrapA(u.head-d);u._hx=DM.cos(u.head);u._hy=DM.sin(u.head);}
  this.mechStats().hull.turnsHeld++;
 }
 return r;
};

/* ---- what runs on after the hit: a line bleeding, fluid burning, the cell venting ----------------------------------- */
/* A holed line empties its actuator and the joint stops when it is dry; burning fluid takes the actuators of what is
   left of the limb (or a hound's traverse) a little each second it burns. `b.timed` says whether anything is running. */
function burnDown(sim     ,o     ,keys     ,el     ){
 let stopped=false;
 for(const k of keys){if(o[k]>0){o[k]=Math.max(0,o[k]-MB.api.burn*el);if(o[k]<=0)stopped=true;}}
 return stopped;
}
function mechTimers(sim     ,u     ,b     ){
 const t=sim.time,St=sim.mechStats();
 let busy=0,changed=false;
 for(const k in b.limbs){
  const lb=b.limbs[k];
  if(lb.leak){
   const L=lb.leak;
   if(lb.lost==='root'||lb.lost===L.at)lb.leak=null;
   else if(t>=L.until){lb.leak=null;if(lb[L.at]>0){lb[L.at]=0;lb.fn??='line';St.leaks++;changed=true;}}
   else busy++;
  }
  if(lb.fire){
   const F=lb.fire,el=clamp(t-F.last,0,1);F.last=t;
   if(lb.lost==='root')lb.fire=null;
   else{
    if(burnDown(sim,lb,lb.lost==='mid'?['root']:['root','mid'],el)){lb.fn??='fire';changed=true;}
    if(t>=F.until)lb.fire=null;else busy++;
   }
  }
 }
 const T=b.turret;
 if(T&&T.fire){
  const F=T.fire,el=clamp(t-F.last,0,1);F.last=t;
  if(T.lost)T.fire=null;
  else{if(burnDown(sim,T,['hp'],el))changed=true;if(t>=F.until)T.fire=null;else busy++;}
 }
 b.timed=busy;
 if(changed)sim.mechProject(u);
}
P.mechStep=function(){
 for(const u of this.units){
  if(!u.mech||u.dead)continue;
  const b=u.mb;if(!b)continue;
  if(b.timed){mechTimers(this,u,b);if(u.dead)continue;}
  const c=b.cell;
  if(c&&c.breached&&c.ventAt!=null&&this.time>=c.ventAt)this.mechKill(u,'power cell vented','slumped',b.ventBy);
 }
};
if(S.onStepEnd)S.onStepEnd('machines',function(         ){if(MB.on&&this._hasMechs)this.mechStep();});
/* Its setup runs inside the seal (machines-setup.js): a layer over the setup, not a wrapper after it. */
S.machineSetupLayer((baseSetup     )=>function(         ){
 this._mechStats=null;
 baseSetup.call(this);
 this._hasMechs=this.units.some((u     )=>u.mech);
});
const baseSpawn=P.newInfantry;
if(baseSpawn)P.newInfantry=function(...args       ){
 const u=baseSpawn.apply(this,args);
 if(u&&u.mech)this._hasMechs=true;
 return u;
};

/* ---- for the card and the after-action ----------------------------------------------------------------------------------- */
const LIMB_NAME     ={la:'left arm',ra:'right arm',ll:'left leg',rl:'right leg',fl:'front left leg',fr:'front right leg',bl:'rear left leg',br:'rear right leg'};
const FN_WORDS     ={motor:'a drive motor wrecked',loom:'its cable loom cut',line:'a hydraulic line bled dry',fire:'its hydraulics burnt out'};
P.mechSummary=function(u     ){
 if(!u||!u.mech)return null;
 const b=this.mechBody(u),words=[],e=b.eyes;
 if(b.dead)words.push(u.intent||'destroyed');
 for(const l of b.lost){
  if(l.limb==='turret'){words.push('turret blown off its ring');continue;}
  const arm=l.limb==='la'||l.limb==='ra';
  words.push(LIMB_NAME[l.limb]+' gone at the '+(l.at==='root'?(arm?'shoulder':'hip'):(arm?'elbow':'knee')));
 }
 /* A limb still on that no longer works, and why; what is still running on in it. */
 for(const k in b.limbs){
  const lb=b.limbs[k];if(lb.lost==='root')continue;
  if(lb.fn)words.push(LIMB_NAME[k]+' dead: '+FN_WORDS[lb.fn]);
  if(lb.leak)words.push(LIMB_NAME[k]+' bleeding hydraulic fluid');
  if(lb.fire)words.push(LIMB_NAME[k]+': its hydraulics alight');
 }
 if(b.turret&&b.turret.fire&&!b.turret.lost)words.push('turret traverse alight');
 if(b.headOff)words.push('head gone'+(u.dead||b.cpuAt==='skull'?'':': fighting blind'));
 else if(e.left<e.n)words.push(e.left===0?(b.sensorHead==='wrecked'?'sensor head wrecked: blind':'all '+e.n+' optics out'):(e.n-e.left)+' of '+e.n+' optics out');
 if(b.turret&&!b.turret.lost&&b.turret.hp<=0)words.push('turret out of action');
 if(b.cell.breached)words.push('cell breached');
 if(!b.cpu&&!u.dead)words.push('processor destroyed');
 if(b.spineCut)words.push('spine cut');
 return{series:b.series,form:b.form||'frame',mass:b.mass,hits:b.hits,stopped:b.stopped,through:b.through,
  plates:Object.fromEntries(Object.entries     (b.plates).map(([k,v])=>[k,Math.round(v.integrity*100)])),
  optics:{n:e.n,left:e.left},sight:+this.mechSight(u).toFixed(2),legs:this.mechLegs(u),arms:this.mechArms(u),words};
};
})(typeof globalThis!=='undefined'?globalThis:this);
