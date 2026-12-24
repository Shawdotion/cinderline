/* GENERATED from src/craft.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — river craft (S.riverCraftModel): the rubber raiding craft, the riverine assault craft, the enemy's patrol
   launch and a skiff off the bank; driven, drifted and paddled on the river's own current, heard, seen, shot at, hit
   where they are hit, swamped and sunk. And hull charges: what a charge under the waterline does to a barge, the water
   coming in through the hole it makes, and its cargo going up.

   THE CRAFT       sim.riverCraft, a list. A craft is never one of sim.objects: a structure that moves is the grid
                   rebuilt, a square of the picture rebuilt, the rotor grid rebuilt and the sight workers sent everything
                   again, every step it moves. It is a shape in its own frame made of the parts that matter (the CRRC's
                   tubes in their chambers, its floor, outboard and fuel; the SOC-R's hull and its engines behind plate;
                   the launch's hull, wheelhouse, engine, searchlight and the shield of its gun; the skiff's planks) and
                   the men sitting in it where they sit. A round asks what it meets (collisionCandidates, as rotors.ts
                   asks an aircraft) and pays what each part costs to go through (materialResistance); a burst near one
                   does what a burst does to whatever is inside its reach. No sight line meets a craft: the sight
                   workers know none, and the battle's own lines must say what the workers say. A craft is seen by its
                   own rule, below.
   ON THE WATER    It floats where the water is deeper than it draws, and the water moves: a river runs down its own
                   course, fastest mid-stream and slack at the banks (waters.js: the channel's flow down the nearest
                   reach). Its speed is through the water; what it makes good over the ground is that and the current
                   together, so a coxswain heads up into the current to hold a line across it, and men paddling upstream
                   against a thaw current barely move. The quiet approach is a drift with the current, engines off, the
                   boat keeper steering with a paddle; then the paddles; the engine when quiet no longer matters. It
                   turns no tighter than its radius, and goes by the water that has room for its hull, round jetties,
                   hulls and gangways; it puts its bow on a bank a man can walk up or into a stair's slot, or lies
                   alongside a deck, a quay or a ladder with its side a fender off it and is pushed off before it goes;
                   it holds off a point against the current, or waits there.
   MEN IN IT       Aboard, a man is off the field, as in an aircraft (extraction.js putAboard): he does not think or
                   walk for himself; he is carried, and hit where he sits; he looks with its crew and fires from his
                   seat by its rules, worse for the boat under him. He comes and goes one at a time, over the bow onto
                   the bank or the side onto a deck or a ladder, in the seconds that takes (boarding.js stepOut puts him
                   down and has him step clear), and the men waiting climb in one at a time.
   SEEN AND HEARD  Its engine is heard by its throttle (P.rcSoundSources: the levels Life's ears take). It is seen as a
                   shape low on the water by the eye a man is seen with (weapons.js perceive): the light where it is (a
                   searchlight's beam on it most of all), how low it lies, its wake and its guns. Whoever sees one keeps
                   it as a sight contact; whoever has it in reach and is free to fire fires at it, leading it as he
                   judges (rotors.ts's ground fire, as men fire at an aircraft). Its crew sees the same way from its own
                   height, with its own goggles and its own searchlight (a swimmer as a man's eye takes him: his head,
                   or nothing if he is under); its guns are laid by its gunners, never on a townsman, and held while
                   it puts men in until it is fired on (the weapons hold, as the door guns keep).
   HIT             A holed tube chamber goes soft over seconds and slows it; most of them gone, it swamps. A round
                   through the outboard stops it. Plate stops what it was made to stop (the SOC-R's, 7.62 x 39 mm ball).
                   A man is hit in his seat. Sunk, its men are in the water: cold.js's swimmers when its model is on,
                   otherwise left where they are.
   HULL CHARGES    P.hullCharge(hull, at, delay, kg): a charge on a hull's side below the waterline, on a fuse (the deep
                   tasks' fuse, deep-tasks.js), going off through explosions.js tamped by the water over it. Its hole
                   floods the hold it is in as an orifice passes water under its head (Cd A sqrt(2 g h)); the barge
                   settles by the water's weight over its waterplane and lolls toward the holed side; flooded past its
                   reserve of buoyancy its deck goes awash, and it goes down, in one change of its deck (a new
                   sim.duelGround, 4.1(d)), onto the bed if the bed is near enough to stop it. A hold of a laden barge
                   flooded alone does not sink it; two do. Its cargo (crates with ammoKg) catches from a burst or a fire
                   and cooks off over the minutes after, each crate a burst of its own; water over a crate puts it out.

   Figures: published where they are (the CRRC's length, load and outboard; the SOC-R's length, draught, speed, crew and
   guns; the rounds as weapons.js and rotors.ts have them); everything else EST, said so beside it. Nothing here runs in
   a battle that has launched no craft and set no charge, and nothing draws on the battle's random() but the systems it
   uses (a burst, a fire, a man hearing a shot), and only in such a battle: craft and charges keep their own streams. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const TAU=Math.PI*2,KT=.5144;
const wrap=(a     )=>{a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI;};

const RC=S.riverCraftModel||(S.riverCraftModel={});
if(RC.on===undefined)RC.on=true;
{const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('riverCraftModel'))L.push('riverCraftModel');}
RC.stats={launched:0,hits:0,seatHits:0,rounds:0,groundRounds:0,paxRounds:0,sunk:0,charges:0,cookoffs:0,landed:0,boarded:0};

/* Private dice: a stream per craft, per hull and for the cargo, from the battle's seed and the thing's own number, so
   nothing here moves another system's draws. */
function stream(seed     ){let s=(seed>>>0)||0x9e3779b9;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function hash(a     ,b     ,c     ){let h=Math.imul((a|0)^0x27d4eb2d,0x165667b1)^Math.imul((b|0)+0x3c6ef372,0x85ebca6b)^Math.imul((c|0)+0x9e3779b9,0xc2b2ae35);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return(h>>>0)/4294967296;}
const seedOf=(sim     )=>(sim.operationSeed||sim.seed||1)|0;

/* ---- the types --------------------------------------------------------------------------------------------------------

   Frame: x forward from the middle, y to starboard, z up from the waterline. Speeds through the water (m/s) by throttle.
   A seat is where a man sits (`pose` sit, kneel or stand: how much of him shows above it); a part is a box with what it
   takes (hp, J) and what a round pays to go through it (cost, J; `armour` more, for plate). */
const TYPES     ={
 /* The F470 combat rubber raiding craft: 4.7 m long, at most ten aboard, a full load six raiders and two of its own as
    coxswain and boat keeper; one 55 hp pump-jet outboard (r9 3.2). Its beam (1.9 m), loaded speed (18 kt), paddled speed
    (2-2.5 kt), draught with the jet (0.45 m), the tube's seven chambers (three a side and the bow) and every part's
    figures are EST. */
 crrc:{label:'CRRC',len:4.7,beam:1.9,draught:.45,eye:1.15,aimZ:.75,profile:.5,
  speed:{paddle:2.25*KT,idle:2*KT,slow:5*KT,half:11*KT,full:18*KT},acc:1.2,dec:.9,radius:8,pivot:.6,pivotPaddle:.28,
  sound:{full:103,half:97,slow:90,idle:75,paddle:45},engine:'outboard',tow:true,
  seats:[{key:'cox',role:'cox',x:-1.85,y:.55,z:.3,pose:'sit'},{key:'keeper',role:'keeper',x:1.6,y:-.05,z:.05,pose:'kneel'},
   {key:'p1',role:'pax',x:.95,y:-.72,z:.34,pose:'sit',paddle:-1},{key:'p2',role:'pax',x:.95,y:.72,z:.34,pose:'sit',paddle:1},
   {key:'p3',role:'pax',x:.15,y:-.72,z:.34,pose:'sit',paddle:-1},{key:'p4',role:'pax',x:.15,y:.72,z:.34,pose:'sit',paddle:1},
   {key:'p5',role:'pax',x:-.65,y:-.72,z:.34,pose:'sit',paddle:-1},{key:'p6',role:'pax',x:-.65,y:.72,z:.34,pose:'sit',paddle:1},
   {key:'p7',role:'pax',x:-.45,y:0,z:.05,pose:'kneel'},{key:'p8',role:'pax',x:.55,y:0,z:.05,pose:'kneel'}],
  parts:[
   {name:'tP0',x:[-2.35,-.9],y:[-.95,-.49],z:[-.12,.34],cost:30,kind:'tube',mat:'canvas',side:-1},
   {name:'tP1',x:[-.9,.55],y:[-.95,-.49],z:[-.12,.34],cost:30,kind:'tube',mat:'canvas',side:-1},
   {name:'tP2',x:[.55,1.9],y:[-.95,-.49],z:[-.12,.34],cost:30,kind:'tube',mat:'canvas',side:-1},
   {name:'tS0',x:[-2.35,-.9],y:[.49,.95],z:[-.12,.34],cost:30,kind:'tube',mat:'canvas',side:1},
   {name:'tS1',x:[-.9,.55],y:[.49,.95],z:[-.12,.34],cost:30,kind:'tube',mat:'canvas',side:1},
   {name:'tS2',x:[.55,1.9],y:[.49,.95],z:[-.12,.34],cost:30,kind:'tube',mat:'canvas',side:1},
   {name:'bow',x:[1.9,2.35],y:[-.6,.6],z:[-.05,.4],cost:30,kind:'tube',mat:'canvas',side:0},
   {name:'floor',x:[-2.2,1.9],y:[-.49,.49],z:[-.2,-.06],cost:300,kind:'floor',mat:'wood'},
   {name:'engine',x:[-2.75,-2.35],y:[-.2,.2],z:[-.2,.75],hp:2500,cost:4000,kind:'engine',mat:'alloy'},
   {name:'fuel',x:[-2.1,-1.55],y:[-.32,.32],z:[-.06,.16],hp:400,cost:60,kind:'fuel',mat:'canvas'}],
  guns:[]},
 /* The SOC-R: 33 ft (10 m), 2 ft draught, 40 kt, a crew of four (a helmsman and three gunners) and eight SEALs; twin
    miniguns forward, a .50 aft, M240s on the sides; armour over the engines, the helm and the gunners against 7.62 x 39
    mm ball (r9 3.2). Its beam (2.7 m), lesser speeds, turning, sound and every part's figures EST; the plate is taken to
    stop a round of up to 2.4 kJ (7.62 x 39 mm ball leaves the muzzle with about 2.0), and the troop well's gunwale panels
    half that. It tows two CRRCs no faster than 20 kt (EST). */
 socr:{label:'SOC-R',len:10,beam:2.7,draught:.61,eye:2.2,aimZ:1.3,profile:1.15,
  speed:{idle:3*KT,slow:8*KT,half:25*KT,full:40*KT},acc:2.2,dec:1.6,radius:14,pivot:.45,towMax:20*KT,
  sound:{full:110,half:103,slow:95,idle:80},engine:'diesel',gunwale:1.1,wellArmour:1200,pump:true,
  seats:[{key:'helm',role:'cox',x:.2,y:0,z:.4,pose:'stand',armour:2400},
   {key:'gBow',role:'gun',x:3.55,y:0,z:.4,pose:'stand',armour:2400,mounts:['bow']},
   {key:'gPort',role:'gun',x:-.9,y:-.95,z:.4,pose:'stand',armour:2400,mounts:['port','stern']},
   {key:'gStbd',role:'gun',x:-.9,y:.95,z:.4,pose:'stand',armour:2400,mounts:['stbd','stern']},
   {key:'s1',role:'pax',x:2.4,y:-.62,z:.8,pose:'sit'},{key:'s2',role:'pax',x:2.4,y:.62,z:.8,pose:'sit'},
   {key:'s3',role:'pax',x:1.6,y:-.62,z:.8,pose:'sit'},{key:'s4',role:'pax',x:1.6,y:.62,z:.8,pose:'sit'},
   {key:'s5',role:'pax',x:-1.9,y:-.62,z:.8,pose:'sit'},{key:'s6',role:'pax',x:-1.9,y:.62,z:.8,pose:'sit'},
   {key:'s7',role:'pax',x:-2.7,y:-.62,z:.8,pose:'sit'},{key:'s8',role:'pax',x:-2.7,y:.62,z:.8,pose:'sit'}],
  parts:[
   {name:'hull',x:[-5,5],y:[-1.35,1.35],z:[-.6,.75],hp:60000,cost:250,kind:'hull',mat:'alloy'},
   {name:'engineP',x:[-4.6,-2.9],y:[-1.05,-.15],z:[-.5,.55],hp:6000,cost:9000,armour:2400,kind:'engine',mat:'alloy'},
   {name:'engineS',x:[-4.6,-2.9],y:[.15,1.05],z:[-.5,.55],hp:6000,cost:9000,armour:2400,kind:'engine',mat:'alloy'}],
  guns:[{key:'bow',gun:'m134x2',at:[4.2,0,1.6],bearing:0,arc:1.75},{key:'port',gun:'m240',at:[-.9,-1.3,1.5],bearing:-Math.PI/2,arc:1.4},
   {key:'stbd',gun:'m240',at:[-.9,1.3,1.5],bearing:Math.PI/2,arc:1.4},{key:'stern',gun:'m2',at:[-4.7,0,1.6],bearing:Math.PI,arc:1.6}]},
 /* The other side's river launch, EST throughout: a 12 m steel harbour launch of the kind a garrison keeps on a river,
    3.2 m of beam, a crew of four, a DShK on the foredeck behind a shield and a searchlight on the wheelhouse roof (a
    25 cm lamp, EST 2 Mcd). Its hull's 5 mm of mild steel costs a rifle round a little under a kilojoule (EST). */
 patrol:{label:'patrol launch',len:12,beam:3.2,draught:.9,eye:3,aimZ:1.6,profile:1.5,
  speed:{idle:2.5*KT,slow:5*KT,half:9*KT,full:15*KT},acc:.9,dec:.7,radius:18,pivot:.25,
  sound:{full:105,half:99,slow:92,idle:78},engine:'diesel',pump:true,
  seats:[{key:'helm',role:'cox',x:.6,y:0,z:.9,pose:'stand'},{key:'gun',role:'gun',x:3.7,y:0,z:.9,pose:'stand',mounts:['dshk']},
   {key:'light',role:'light',x:-.4,y:0,z:3,pose:'stand'},{key:'hand',role:'crew',x:-3.8,y:.7,z:.9,pose:'stand'},
   {key:'q1',role:'pax',x:-2.4,y:-.85,z:1.3,pose:'sit'},{key:'q2',role:'pax',x:-2.4,y:.85,z:1.3,pose:'sit'}],
  parts:[
   {name:'hull',x:[-6,6],y:[-1.6,1.6],z:[-.9,1],hp:30000,cost:900,kind:'hull',mat:'alloy'},
   {name:'house',x:[-1.5,1.5],y:[-1.1,1.1],z:[1,3],hp:9000,cost:300,kind:'house',mat:'alloy'},
   {name:'engine',x:[-4.6,-2],y:[-.9,.9],z:[-.8,.5],hp:9000,cost:9000,kind:'engine',mat:'alloy'},
   {name:'lamp',x:[-.25,.25],y:[-.25,.25],z:[3,3.45],hp:150,cost:50,kind:'light',mat:'alloy'},
   {name:'shield',x:[4.45,4.55],y:[-.45,.45],z:[1.2,2.1],hp:8000,cost:1600,kind:'shield',mat:'alloy'}],
  guns:[{key:'dshk',gun:'dshk',at:[4.2,0,2],bearing:0,arc:2.3}],
  light:{at:[0,0,3.3],cd:2e6,half:.045}},
 /* A fisherman's skiff (EST): rowed at about 2.5 kt by one man, two more aboard; planks a rifle round goes through. */
 rowing:{label:'skiff',len:4.2,beam:1.4,draught:.2,eye:1.1,aimZ:.7,profile:.45,
  speed:{paddle:2.5*KT},acc:.5,dec:.6,radius:5,pivot:.3,pivotPaddle:.3,oars:true,
  sound:{paddle:42},engine:null,
  seats:[{key:'oars',role:'cox',x:0,y:0,z:.25,pose:'sit'},{key:'bow',role:'pax',x:1.3,y:0,z:.2,pose:'sit'},{key:'stern',role:'pax',x:-1.4,y:0,z:.25,pose:'sit'}],
  parts:[{name:'hull',x:[-2.1,2.1],y:[-.7,.7],z:[-.2,.35],hp:3000,cost:200,kind:'hull',mat:'wood'}],
  guns:[]}
};
RC.types=TYPES;
/* The guns: the rounds as weapons.js (M240, M2) and rotors.ts (M134) have them; the DShK's 12.7 x 108 mm (48 g at about
   840 m/s); every gun's bursts, pauses and level EST. `rate` rounds a second; a twin mount is two guns' worth. */
const GUNS     ={
 m134x2:{label:'twin M134',rate:100,speed:853,mass:.0095,drag:.00092,spread:.012,range:1000,burst:[.3,.9],pause:[.8,1.6],ammo:8000,round:'7.62x51',L1:160},
 m240:{label:'M240',rate:10,speed:840,mass:.0095,drag:.00096,spread:.01,range:800,burst:[.5,1.5],pause:[.9,1.8],ammo:800,round:'7.62x51',L1:160},
 m2:{label:'M2',rate:9,speed:890,mass:.042,drag:.00058,spread:.007,range:1500,burst:[.4,1.2],pause:[1,2],ammo:600,round:'12.7x99',L1:166},
 dshk:{label:'DShK',rate:10,speed:840,mass:.048,drag:.00055,spread:.009,range:1500,burst:[.4,1.2],pause:[1,2.2],ammo:500,round:'12.7x108',L1:166}
};
RC.gunTypes=GUNS;

/* ---- what the model leans on (EST unless said) ------------------------------------------------------------------------ */
const M     =RC.figures={
 /* The current across a channel: full mid-stream, falling to nothing at the banks, flat over the middle (a turbulent
    open channel's shape). */
 bankSlack:4,
 /* A chamber holed by a rifle round goes soft in about twenty seconds, by a heavy round or a fragment in a few; below a
    quarter of its air it is lost. Each lost side chamber costs 15% of the speed, the bow 20%; five of seven gone, or
    both sides, and it swamps. */
 leak:{rifle:.05,heavy:.25,fragment:.12},lostAt:.25,chamberSlow:.85,bowSlow:.8,swampAt:5,
 /* Out and in, seconds a man: over the bow onto a bank; up the side onto a deck; up a ladder with his kit (3.5 m of
    quay); a stair; over the side into the water; hauled in from it; across to a craft alongside. Half as long again
    for a hurt man. */
 out:{bank:[1.2,1.9],deck:[1.6,2.6],ladder:[6,10],stair:[2.2,3.2],water:[1.2,1.8]},
 into:{bank:[2,3],deck:[1.8,2.8],ladder:[5,8],stair:[2.2,3.2],water:[4,7]},transfer:[2.5,4],hurt:1.6,
 /* The most a man climbs out of a boat onto a bank or a deck with no ladder or stair: about 1.4 m over the water (a knee
    on the tube or the gunwale, his hands on the top). A quay's 3.5 m wall is climbed by its ladders and stairs. */
 reach:1.4,
 /* Six men paddle a CRRC at its paddled speed; fewer, slower, as the cube root of the paddlers (power against drag). */
 paddlers:6,arrive:2,
 /* The eye on a craft (weapons.js perceive's rule): its wake at speed up to two and a half times as plain (a white V on
    black water), from 3 m/s; its guns' flashes as a man firing. A crew looks all round, at 0.7 of a man's straight look. */
 wakeAt:3,wake:1.5,firing:2.5,crewEye:.7,
 /* Who fires at a craft, and how far (as rotors.ts's ground fire): a rifleman within 300 m, a machine gunner 600; where
    Life keeps the other side's alarm, only a man already alerted (Life's .6): a sentry's challenge and warning shot come
    first, and are Life's. */
 groundRange:{RIFLE:300,MG:600,MARKSMAN:600,SNIPER:700,AT:300,default:250},alarmed:.6,
 /* A searchlight's beam: full in its core, fading to nothing at twice the core's half-angle. */
 beamEdge:2,
 /* Hull charges. The hole a contact charge makes in a barge's side plate: radius 0.35 m for a kilogram of TNT, as the
    cube root of the charge (from the Second World War's limpets: a couple of kilograms holed merchant hulls by about a
    square metre); plastic explosive taken at 1.34 of TNT; its air blast tamped to half by the water over it; an orifice's
    coefficient 0.6; a laden hold's permeability 0.6 (the SOLAS figure for stores), an empty one's 0.95; a laden river
    barge drawing 2 m below whatever freeboard it is given, an empty one 0.8; once its deck is awash the open holds take
    the river over their coamings and it is gone in about forty-five seconds; the list as it floods, up to 3° toward the
    holed side (a wide box barge is stiff, and the water spreads across its holds), which puts its low edge under first. */
 hole:.35,pe:1.34,tamp:.5,cd:.6,perm:{laden:.6,empty:.95},draught:{laden:2,empty:.8},sinkAfter:45,list:.05,
 /* Under water a charge's shock reaches a swimmer far beyond its air blast: lethal within about 3 m a kilogram's cube
    root, hurting to 12. */
 shockKill:3,shockHurt:12,
 /* Cargo: the share of a shell's mass that is its filling (122 mm HE: about 3.8 kg in 21.8, so 0.17); a cook-off is part
    of a crate going high order (0.3-1); it cooks off 20-150 s after it catches; a burst sets a crate alight within
    1.5 m + 2 m a unit of its scale, and sets it off with it within 0.4 m a kilogram's cube root; a fire within 3.5 m
    sets one alight at 5% a second at full intensity. */
 filler:.17,highOrder:[.3,1],cook:[20,150],ignite:1.5,igniteK:2,sympathetic:.4,fireReach:3.5,fireRate:.05
};

/* ---- the frame -------------------------------------------------------------------------------------------------------- */
const TL={x:0,y:0,z:0},TA={x:0,y:0,z:0},TB={x:0,y:0,z:0};
/* The craft's frame stands on the water under it, less how far it has settled or gone down. */
function baseZ(c     ){return c.level-(c.sink||0);}
function toLocal(c     ,p     ,out     ){const s=c.sa,co=c.ca,dx=p.x-c.x,dy=p.y-c.y;out.x=dx*co+dy*s;out.y=-dx*s+dy*co;out.z=p.z-baseZ(c);return out;}
function toWorld(c     ,l     ){return{x:c.x+l[0]*c.ca-l[1]*c.sa,y:c.y+l[0]*c.sa+l[1]*c.ca,z:baseZ(c)+l[2]};}
RC.toLocal=toLocal;RC.toWorld=toWorld;RC.baseZ=baseZ;
function setAngle(c     ,a     ){c.angle=wrap(a);c.ca=DM.cos(c.angle);c.sa=DM.sin(c.angle);}
/* The segment a->b against a box in the frame: the entry fraction, or -1. */
function slab(a     ,b     ,X     ,Y     ,Z     ){
 let lo=0,hi=1,o,d,t1,t2;
 o=a.x;d=b.x-a.x;if(Math.abs(d)<1e-9){if(o<X[0]||o>X[1])return -1;}else{t1=(X[0]-o)/d;t2=(X[1]-o)/d;if(t1>t2){const t=t1;t1=t2;t2=t;}if(t1>lo)lo=t1;if(t2<hi)hi=t2;if(lo>hi)return -1;}
 o=a.y;d=b.y-a.y;if(Math.abs(d)<1e-9){if(o<Y[0]||o>Y[1])return -1;}else{t1=(Y[0]-o)/d;t2=(Y[1]-o)/d;if(t1>t2){const t=t1;t1=t2;t2=t;}if(t1>lo)lo=t1;if(t2<hi)hi=t2;if(lo>hi)return -1;}
 o=a.z;d=b.z-a.z;if(Math.abs(d)<1e-9){if(o<Z[0]||o>Z[1])return -1;}else{t1=(Z[0]-o)/d;t2=(Z[1]-o)/d;if(t1>t2){const t=t1;t1=t2;t2=t;}if(t1>lo)lo=t1;if(t2<hi)hi=t2;if(lo>hi)return -1;}
 return lo;
}
/* A man in his seat: sat, his hips on it and his head 0.95 m up; kneeling 1.2; standing 1.8. */
const BODY     ={sit:.95,kneel:1.2,stand:1.8};
RC.body=BODY;
function seatBox(st     ){const h=BODY[st.pose]||.95,w=st.pose==='stand'?.25:.24;return[[st.x-w,st.x+w],[st.y-.28,st.y+.28],[st.z,st.z+h]];}

/* ---- the water ---------------------------------------------------------------------------------------------------------- */
/* The current at a point: down the nearest reach of the nearest channel at the channel's own speed mid-stream, slack
   toward its banks; nothing off the channels (a sea, a basin). Where cold.js keeps its swimmers it has a current of its
   own (coldCurrentAt), and a boat drifts in that one, so that a man over the side drifts with his boat. */
function currentAt(sim     ,x     ,y     ,out     ){
 out.x=0;out.y=0;
 if(sim.coldCurrentAt){const v=sim.coldCurrentAt(x,y);if(v){out.x=v.x||0;out.y=v.y||0;}return out;}
 const L=sim.channels;if(!L||!L.length)return out;
 let best=null,bd=Infinity,bs=null;
 for(const ch of L){
  if(!ch.segs||!ch.flow||x<ch.bbox.x0||x>ch.bbox.x1||y<ch.bbox.y0||y>ch.bbox.y1)continue;
  for(const s of ch.segs){
   const dx=s.bx-s.ax,dy=s.by-s.ay,t=clamp(((x-s.ax)*dx+(y-s.ay)*dy)/(s.len*s.len),0,1);
   const d=Math.hypot(x-(s.ax+dx*t),y-(s.ay+dy*t));
   if(d<bd){bd=d;best=ch;bs=s;}
  }
 }
 if(!best||bd>best.width/2)return out;
 const v0=Math.hypot(best.flow.x,best.flow.y);if(!(v0>0))return out;
 let ux=(bs.bx-bs.ax)/bs.len,uy=(bs.by-bs.ay)/bs.len;
 if(ux*best.flow.x+uy*best.flow.y<0){ux=-ux;uy=-uy;}
 const q=bd/(best.width/2),k=Math.sqrt(Math.max(0,1-Math.pow(q,M.bankSlack)));
 out.x=ux*v0*k;out.y=uy*v0*k;
 return out;
}
P.rcCurrent=function(x     ,y     ){return currentAt(this,x,y,{x:0,y:0});};
/* The level of the water at a point, if there is water there. */
function waterLevel(sim     ,x     ,y     ){const d=sim.waterDepth?sim.waterDepth(x,y):0;return d>0?sim.heightAt(x,y)+d:null;}
/* Deep enough for this craft at this point, and nothing standing there (a pile, a hull's side, a quay). */
function floats(sim     ,c     ,x     ,y     ){
 if(x<1||y<1||x>sim.map.w-1||y>sim.map.h-1)return false;
 if(!(sim.waterDepth(x,y)>=c.T.draught+.05))return false;
 return !(sim.fixedCoverAt&&sim.fixedCoverAt(x,y,Math.min(.9,c.T.beam/2),0,false));
}
/* Room for the hull's middle line at a point: deep enough, and nothing standing within half its beam (floats asks only
   for the middle, within 0.9 m: where a craft is put or comes in). */
function room(sim     ,c     ,x     ,y     ,spare      ){
 if(x<1||y<1||x>sim.map.w-1||y>sim.map.h-1)return false;
 if(!(sim.waterDepth(x,y)>=c.T.draught+.05))return false;
 return !(sim.fixedCoverAt&&sim.fixedCoverAt(x,y,c.T.beam/2+(spare||0),0,false));
}
/* The whole hull afloat at (x, y) heading a: its middle line from stern to bow, a point every 2.5 m or less, each with
   room for its beam. Its middle, bow and stern each with room for 0.9 m let a twelve-metre launch lie with its side over a
   deck, and step over a pile. */
function hullFloats(sim     ,c     ,x     ,y     ,a     ,spare      ){
 const h=c.T.len/2-.3,n=Math.max(2,Math.ceil(2*h/2.5)),ca=DM.cos(a),sa=DM.sin(a);
 for(let i=0;i<=n;i++){const f=-h+2*h*i/n;if(!room(sim,c,x+ca*f,y+sa*f,spare))return false;}
 return true;
}
/* The nearest water this craft floats in, within r of a point (rings outward), or null. */
function nearestWater(sim     ,c     ,p     ,r     ){
 if(floats(sim,c,p.x,p.y))return{x:p.x,y:p.y};
 for(let k=1;k<=r;k++)for(let i=0;i<16;i++){const a=i/16*TAU,x=p.x+DM.cos(a)*k,y=p.y+DM.sin(a)*k;if(floats(sim,c,x,y))return{x,y};}
 return null;
}
/* A straight run for this hull on the water: room for it every metre and a half of the way, so that nothing standing in
   the water (a jetty six metres wide, a pile, a barge's gangway to the quay) lies between two points it asked about. */
function laneClear(sim     ,c     ,a     ,b     ){
 const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(d/1.5));
 for(let i=1;i<=n;i++){const t=i/n;if(!room(sim,c,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;}
 return true;
}
/* A route on the water: a string of points with room for the hull the whole way. Straight, where that is clear and is not
   a long way against the current. Otherwise along the channel: a station every 25 m along its line, at each a choice of
   places across it (mid-stream, and out toward either bank to nine tenths of the half-width), and of the strings of those
   with room between them, the one that has it there soonest by its speed through the water at its throttle and the
   current each leg runs with or against (fastest mid-stream, slack at the banks: currentAt). Against a thaw current for
   any distance that is the slack water by a bank, round whatever stands in it; with the current, the middle; drifting,
   the current's own line. (Upstream took the first point at each station that floated, without asking what lay between
   them: the leg from one to the next ran under the fuel jetty, or between a barge and the quay into her gangway, and the
   craft stuck there for good.) */
const ACROSS=[0,.45,-.45,.75,-.75,.9,-.9],STATION=25,GREED=1.3,CUR2={x:0,y:0};
function route(sim     ,c     ,to     ,via      )     {
 /* (by a point off it first, when one is given that the last leg in from has room: a landing's way in) */
 if(via&&room(sim,c,via.x,via.y)&&laneClear(sim,c,via,to)){const r     =route(sim,c,via);r.push({x:to.x,y:to.y});return r;}
 const from={x:c.x,y:c.y};
 let W     =null;
 for(const ch of sim.channels||[]){
  if(!ch.segs||!ch.segs.length)continue;
  const A=nearestOnCh(ch,from),B=nearestOnCh(ch,to);
  if(A.d>ch.width||B.d>ch.width)continue;
  const sc=A.d+B.d;if(!W||sc<W.sc)W={ch,A,B,sc};
 }
 /* a long way against the current: by the stations, though the straight line be clear (it is the fast water) */
 let up=false;
 if(W&&W.ch.flow&&Math.abs(W.B.at-W.A.at)>=60){const sg=W.A.seg,down=(sg.bx-sg.ax)*W.ch.flow.x+(sg.by-sg.ay)*W.ch.flow.y>=0?1:-1;up=(W.B.at>=W.A.at?1:-1)!==down;}
 if(!up&&laneClear(sim,c,from,to))return[{x:to.x,y:to.y}];
 if(W)W.up=up;
 return W&&stations(sim,c,W,from,to)||[{x:to.x,y:to.y}];
}
function nearestOnCh(ch     ,p     ){let bd=Infinity,at=0,seg=null;for(const s of ch.segs){const dx=s.bx-s.ax,dy=s.by-s.ay,t=clamp(((p.x-s.ax)*dx+(p.y-s.ay)*dy)/(s.len*s.len),0,1),d=Math.hypot(p.x-(s.ax+dx*t),p.y-(s.ay+dy*t));if(d<bd){bd=d;at=s.along+t*s.len;seg=s;}}return{d:bd,at,seg};}
/* The soonest string of stations' places from `from` to `to` (A*: a leg's time is its length over the craft's speed
   through the water and the current along it, taken a quarter and three quarters of the way; what is left is reckoned
   at the craft's own speed against the current, or with the fastest current a thaw river runs, EST 1.5 m/s, behind it,
   and weighed a third again (GREED), so that the search follows the likeliest way on rather than proving the best: a
   coxswain's choice, not a surveyor's, and a long route in a few milliseconds rather than twenty-five).
   A leg is asked about (laneClear) only when the place it reaches comes up as the best way on, and if it has no room the
   place is reached from the next best of those already settled. The stations stand every 25 m from the channel's head,
   the same for every route, and what was found of their places and the legs between them, for each kind of craft, is
   kept until the decks or the grid change (sim._rcLattice): a coxswain told again and again where to go (a gunboat kept
   on station by its mission) asks the river once. Null if nothing gets there. */
function lattice(sim     ){
 const K=sim._rcLattice;
 if(K&&K.g===sim.duelGround&&K.v===sim.gridVersion)return K;
 return sim._rcLattice={g:sim.duelGround,v:sim.gridVersion,room:new Map(),lane:new Map()};
}
function stations(sim     ,c     ,W     ,from     ,to     ){
 const {ch,A,B}=W,dir=B.at>=A.at?1:-1,half=ch.width/2,K=lattice(sim),kind=c.kind+'|'+ch.id+'|';
 const nodes=[{x:from.x,y:from.y,i:-1,left:Math.abs(B.at-A.at),key:null}],layers       =[];
 const lo=Math.min(A.at,B.at)+STATION/2,hi=Math.max(A.at,B.at)-STATION/2;
 const j0=dir>0?Math.ceil(lo/STATION):Math.floor(hi/STATION),j1=dir>0?Math.floor(hi/STATION):Math.ceil(lo/STATION);
 /* first, the places abeam of where it is: across to the slack water before going up, as a coxswain does */
 {const q=S.riverPointAlong(ch,A.at),nx=-DM.sin(q.angle),ny=DM.cos(q.angle),L=[];
  for(const k of ACROSS){const x=q.x+nx*k*half,y=q.y+ny*k*half;if(Math.hypot(x-from.x,y-from.y)>3&&room(sim,c,x,y))L.push(nodes.push({x,y,i:layers.length,left:Math.abs(B.at-A.at),key:null})-1);}
  if(L.length)layers.push(L);}
 for(let j=j0;dir>0?j<=j1:j>=j1;j+=dir){
  const s=j*STATION,q=S.riverPointAlong(ch,s),nx=-DM.sin(q.angle),ny=DM.cos(q.angle),L=[];
  for(let ki=0;ki<ACROSS.length;ki++){
   const k=ACROSS[ki],x=q.x+nx*k*half,y=q.y+ny*k*half,key=kind+j+'|'+ki;
   let ok=K.room.get(key);if(ok===undefined){ok=room(sim,c,x,y);K.room.set(key,ok);}
   if(ok)L.push(nodes.push({x,y,i:layers.length,left:Math.abs(B.at-s),key:j+'|'+ki}       )-1);
  }
  if(L.length)layers.push(L);
 }
 const end=nodes.push({x:to.x,y:to.y,i:layers.length,left:0,key:null})-1,N=nodes.length;
 const v0=c.throttle==='drift'?0:topSpeed(sim,c,c.throttle),vh=Math.max(.05,W.up?v0:v0+1.5)/GREED;
 /* (the current at a quarter and three quarters of the way: a leg across the stream crosses its fast middle) */
 const legT=(a     ,b     )=>{const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1e-6;let t=0;for(const f of [.25,.75]){currentAt(sim,a.x+dx*f,a.y+dy*f,CUR2);t+=d/2/Math.max(.05,v0+(CUR2.x*dx+CUR2.y*dy)/d);}return t;};
 const clear=(a     ,b     )=>{
  if(a.key==null||b.key==null)return laneClear(sim,c,a,b);
  const key=kind+(a.key<b.key?a.key+'>'+b.key:b.key+'>'+a.key);
  let ok=K.lane.get(key);if(ok===undefined){ok=laneClear(sim,c,a,b);K.lane.set(key,ok);}
  return ok;
 };
 const g=new Float64Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),shut=new Uint8Array(N),bad=new Set(),open=[0];
 const before     =(n     )=>{const i=nodes[n].i;return i<=0?[0]:layers[i-1];};
 g[0]=0;
 while(open.length){
  let bi=0,bf=Infinity;
  for(let i=0;i<open.length;i++){const f=g[open[i]]+nodes[open[i]].left/vh;if(f<bf){bf=f;bi=i;}}
  const n=open[bi];open[bi]=open[open.length-1];open.pop();
  if(shut[n]||!(g[n]<Infinity))continue;
  /* the leg in to it, asked now; with no room, in from the next best place already settled */
  const p=prev[n];
  if(p>=0&&!clear(nodes[p],nodes[n])){
   bad.add(p*N+n);g[n]=Infinity;prev[n]=-1;
   for(const q of before(n)){if(!shut[q]||bad.has(q*N+n))continue;const t=g[q]+legT(nodes[q],nodes[n]);if(t<g[n]){g[n]=t;prev[n]=q;}}
   if(prev[n]>=0)open.push(n);
   continue;
  }
  shut[n]=1;
  if(n===end)break;
  const Nn=nodes[n];
  for(const m of Nn.i+1<layers.length?layers[Nn.i+1]:[end]){
   if(shut[m]||bad.has(n*N+m))continue;
   const t=g[n]+legT(Nn,nodes[m]);
   if(t<g[m]){g[m]=t;prev[m]=n;open.push(m);}
  }
 }
 if(!shut[end])return null;
 const out=[];for(let n=end;n>0;n=prev[n])out.push({x:nodes[n].x,y:nodes[n].y});
 return out.reverse();
}

/* ---- launching, seats, aboard ------------------------------------------------------------------------------------------ */
const CALL     ={crrc:'BOAT',socr:'SOC-R',patrol:'LAUNCH',rowing:'SKIFF'};
/* `opts`: team; angle; crew (men, or a number of the craft's own side to make); men (passengers); callsign; throttle; roe
   ('hold', 'return' or 'free': its guns and its men's rifles; a SOC-R and a CRRC return fire unless told otherwise, the
   others hold it); light (on); skill (its coxswain's: else his trade's). Returns the craft. */
P.rcLaunch=function(type     ,at     ,opts     ){
 if(RC.on!==true||!TYPES[type]||!at)return null;
 opts=opts||{};
 const T=TYPES[type],L=this.riverCraft||(this.riverCraft=[]),n=L.length+1,team=opts.team??0;
 const c     ={id:'rc'+n,serial:n,kind:type,T,team,callsign:opts.callsign||CALL[type]+' '+(L.filter((q     )=>q.kind===type).length+1),
  x:at.x,y:at.y,angle:0,ca:1,sa:0,u:0,vx:0,vy:0,level:0,sink:0,list:0,throttle:opts.throttle||(T.engine?'idle':'paddle'),
  state:'AFLOAT',task:null,seats:T.seats.map((s     )=>({...s,id:null})),parts:{},chambers:null,engineOut:false,
  guns:T.guns.map((g     )=>({key:g.key,gun:g.gun,ammo:GUNS[g.gun].ammo,until:0,next:0,target:null,craft:false,fired:0,lay:g.bearing,choose:0,said:false})),
  roe:opts.roe||(type==='socr'||type==='crrc'?'return':'hold'),gunsHold:null,light:T.light?{on:!!opts.light,bearing:0,sweep:0,fix:null,broken:false}:null,
  spotted:new Map(),sees:[],seesCraft:[],seenBy:{},shotAt:-1e9,hitsTaken:0,log:[],tows:[],towedBy:null,stuck:0,
  rng:stream(seedOf(this)*7919+n*104729+type.length*13),born:this.time,made:[]};
 for(const p of T.parts)c.parts[p.name]={hp:p.hp??1e9,hits:0,lost:false};
 if(type==='crrc')c.chambers=T.parts.filter((p     )=>p.kind==='tube').map((p     )=>({name:p.name,side:p.side,air:1,leak:0,lost:false}));
 setAngle(c,opts.angle??0);
 const w=nearestWater(this,c,at,30)||at;c.x=w.x;c.y=w.y;
 c.level=waterLevel(this,c.x,c.y)??0;
 L.push(c);RC.stats.launched++;
 let crew=opts.crew;
 if(typeof crew==='number')crew=this.rcMakeCrew(c,crew,opts.role);
 for(const u of crew||[])this.rcSeat(c,u,'crew');
 for(const u of opts.men||[])this.rcSeat(c,u,'pax');
 c.skill=opts.skill??coxSkill(this,c);
 const n0=men(c).length;
 say(this,c,'Launched'+(n0?' with '+n0+' aboard':'')+'.');
 return c;
};
/* Men of the craft's own side to crew it, in a squad of its own, seated as they are made. */
P.rcMakeCrew=function(c     ,n     ,role     ){
 const key=c.callsign,out=[];
 if(this.squads&&!this.squads.some((s     )=>s.key===key))this.squads.push({key,team:c.team,type:'ASSAULT',initial:0,index:this.squads.filter((s     )=>s.team===c.team).length,aggression:.8,flankSign:1,campaignName:key});
 for(let i=0;i<n;i++){
  const u=this.newInfantry?this.newInfantry(c.team,role||'RIFLE',key,{x:clamp(c.x,2,this.map.w-2),y:clamp(c.y,2,this.map.h-2)}):null;
  if(!u)break;out.push(u);c.made.push(u.id);
  const q=this.squads&&this.squads.find((s     )=>s.key===key);if(q)q.initial++;
 }
 return out;
};
/* A craft's men, by id. */
function men(c     ){const out=[];for(const s of c.seats)if(s.id!=null)out.push(s.id);return out;}
RC.men=men;
P.rcById=function(id     ){const L=this.riverCraft;if(!L)return null;for(let i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null;};
const crewRole=(r     )=>r==='cox'||r==='keeper'||r==='gun'||r==='light'||r==='crew';
/* A man into a seat: the crew's (coxswain, boat keeper, gunners, the light) or a passenger's. Off the field as he sits,
   as a man in an aircraft is; carried with the craft. False if there is no seat for him. */
P.rcSeat=function(c     ,u     ,as     ){
 if(!c||!u||u.dead)return false;
 if(u.aboardHost===c)return true;
 let i=-1;
 if(as==='crew')i=c.seats.findIndex((s     )=>s.id==null&&crewRole(s.role));
 if(i<0)i=c.seats.findIndex((s     )=>s.id==null&&s.role==='pax');
 if(i<0&&as!=='crew')i=c.seats.findIndex((s     )=>s.id==null&&s.role==='keeper');
 if(i<0)return false;
 if(this.putAboard)this.putAboard(u,c);else Object.assign(u,{alive:false,mounted:true,editorRemoved:true,aboardHost:c});
 c.seats[i].id=u.id;u.rcSeat=i;u.rcCraft=c.id;u.embarkedUnit=true;u.rcBoard=null;
 u.x=clamp(c.x,1,this.map.w-1);u.y=clamp(c.y,1,this.map.h-1);
 u.intent='Aboard '+c.callsign;
 if(CinderSim.menMoved)CinderSim.menMoved();
 return true;
};
/* Off the craft at a point: on his feet if he can be, a casualty laid down if not. */
P.rcLetOff=function(c     ,u     ,p     ){
 if(!u)return null;
 const i=c.seats.findIndex((s     )=>s.id===u.id);if(i>=0)c.seats[i].id=null;
 if(this.letOff)this.letOff(u,c);else Object.assign(u,{mounted:false,editorRemoved:false,aboardHost:null,alive:!u.incapacitated&&!u.dead});
 u.rcSeat=null;u.rcCraft=null;u.embarkedUnit=false;
 if(p){u.x=clamp(p.x,1,this.map.w-1);u.y=clamp(p.y,1,this.map.h-1);}
 u.path=[];u.goal=null;u.landedAt=this.time;
 if(CinderSim.menMoved)CinderSim.menMoved();
 return u;
};
/* The coxswain's seamanship: his trade's, with his own training (EST: boat crews handle a craft best, SEALs well, other
   trades as men who have been shown). It sets how close he holds a point. */
const COX     ={swcc:.92,seal:.82,sbs:.8,delta:.6,ranger:.5,pj:.55,infantry:.4};
function coxSkill(sim     ,c     ){
 const u=crewOf(sim,c,'cox');if(!u)return .5;
 const p=sim.ensurePerson?sim.ensurePerson(u):null,t=p&&p.training!=null?p.training:.5;
 return clamp((COX[u.trade]??.45)*.7+t*.3,.2,.97);
}
/* The man in a role's seat who can do it, or null; for the helm, whoever of the crew can take it. */
function crewOf(sim     ,c     ,role     ){
 for(const s of c.seats)if(s.role===role&&s.id!=null){const u=sim.unitById(s.id);if(u&&!u.dead&&!u.incapacitated)return u;}
 if(role==='cox')for(const s of c.seats)if(s.id!=null&&crewRole(s.role)){const u=sim.unitById(s.id);if(u&&!u.dead&&!u.incapacitated)return u;}
 return null;
}
function able(sim     ,id     ){const u=id!=null?sim.unitById(id):null;return !!(u&&!u.dead&&!u.incapacitated);}
function say(sim     ,c     ,text     ){c.log.unshift({t:Math.round(sim.time),text});if(c.log.length>16)c.log.length=16;if(sim.log)sim.log('RIVER / '+c.callsign,text);}
P.rcSay=function(c     ,text     ){say(this,c,text);};

/* ---- orders --------------------------------------------------------------------------------------------------------- */
const gone=(c     )=>!c||c.state==='SUNK'||c.state==='GONE';
/* To a point on the water, and there it keeps station. `opts`: throttle; drift (engines off with the current, then the
   paddles within paddleAt metres or once the current no longer brings it nearer); leave (off the map's edge there, with
   whoever is aboard). */
P.rcTo=function(c     ,point     ,opts     ){
 if(gone(c)||!point||c.state==='TOWED')return false;
 opts=opts||{};
 this.rcCastOffBank(c);
 const to=nearestWater(this,c,point,25)||point;
 /* (the throttle first: the route is the soonest at it) */
 if(opts.drift)c.throttle='drift';else if(opts.throttle)c.throttle=opts.throttle;else if(c.throttle==='drift')c.throttle=c.T.engine?'slow':'paddle';
 c.task={kind:'to',at:{x:to.x,y:to.y},route:route(this,c,to),leg:0,drift:!!opts.drift,paddleAt:opts.paddleAt??150,leave:!!opts.leave,since:this.time,done:false};
 return true;
};
/* Hold off a point: the engine (or the paddles) against the current. A point on a bank: it puts in there and waits. */
P.rcHold=function(c     ,point     ,opts     ){
 if(gone(c)||c.state==='TOWED')return false;
 point=point||{x:c.x,y:c.y};
 if(!floats(this,c,point.x,point.y))return this.rcLand(c,point,opts);
 this.rcCastOffBank(c);
 if(opts&&opts.throttle)c.throttle=opts.throttle;else if(c.throttle==='drift')c.throttle=c.T.engine?'idle':'paddle';
 c.task={kind:'hold',at:{x:point.x,y:point.y},route:route(this,c,point),leg:0,since:this.time,done:false};
 return true;
};
/* A round of points, over and over (the launch's patrol). */
P.rcPatrol=function(c     ,points     ,opts     ){
 if(gone(c)||!points||!points.length)return false;
 opts=opts||{};
 this.rcCastOffBank(c);
 c.throttle=opts.throttle||'slow';
 c.task={kind:'patrol',points:points.map((p     )=>({x:p.x,y:p.y})),k:0,route:null,leg:0,since:this.time};
 c.task.route=route(this,c,c.task.points[0]);
 if(c.light&&opts.light!=null)c.light.on=!!opts.light;
 return true;
};
/* In at a landing (one of rcLandings, or any point on a bank): its bow on a bank, or alongside a deck, a quay, a ladder or
   a stair. `opts.unload`: its passengers out as soon as it is in. */
P.rcLand=function(c     ,point     ,opts     ){
 if(gone(c)||!point||c.state==='TOWED')return false;
 opts=opts||{};
 const L=point.kind&&point.wx!=null?point:landingNear(this,c,point);
 if(!L)return false;
 this.rcCastOffBank(c);
 const w=nearestWater(this,c,{x:L.wx,y:L.wy},12)||{x:L.wx,y:L.wy};
 if(opts.throttle)c.throttle=opts.throttle;else if(c.throttle==='drift'||c.throttle==='full'||c.throttle==='half')c.throttle=c.T.engine?'slow':'paddle';
 /* in to it along its way in for the last length and a half: a stair in a slot of the quay, a ladder, a gap in a bank,
    is come at head on, not cut across */
 const back=c.T.len*1.5+4,via={x:w.x-DM.cos(L.a)*back,y:w.y-DM.sin(L.a)*back};
 c.task={kind:'land',L,at:w,route:route(this,c,w,via),leg:0,since:this.time,final:false,done:false,unload:!!opts.unload};
 if(opts.unload)holdFor(this,c,'putting men ashore');
 return true;
};
/* Called on the team's radio: it comes to the men, at the landing nearest them it judges safe by what its own side
   believes (the company's picture and what its crew has seen): a known enemy within 120 m of a landing counts against it
   as 150 m more to go (EST). */
P.rcCall=function(c     ,point     ,opts     ){
 if(gone(c)||!point)return false;
 const all=this.rcLandings({x0:point.x-400,y0:point.y-400,x1:point.x+400,y1:point.y+400});
 const known=[];
 for(const r of (this.picture?this.picture(c.team):null)||[])if(r&&r.x!=null)known.push(r);
 for(const id of c.sees){const v=this.unitById(id);if(v)known.push(v);}
 let best=null,bs=Infinity;
 for(const L of all){
  if(!boatFits(c,L))continue;
  let s=Math.hypot(L.x-point.x,L.y-point.y);
  for(const k of known)if(Math.hypot(k.x-L.x,k.y-L.y)<120)s+=150;
  if(s<bs){bs=s;best=L;}
 }
 c.called={t:this.time,at:{x:point.x,y:point.y},by:opts&&opts.by!=null?(typeof opts.by==='object'?opts.by.id:opts.by):null,landing:best?best.key:null};
 say(this,c,'Called'+(best?': coming in at '+best.kind+' '+best.key+'.':': no landing near them; holding off.'));
 return best?this.rcLand(c,best,opts):this.rcHold(c,nearestWater(this,c,point,60)||{x:c.x,y:c.y},opts);
};
/* What landings a craft can use: a bank for a craft small enough to put its bow on one; a deck, quay, ladder or stair for
   any. */
function boatFits(c     ,L     ){return!(L.kind==='beach'||L.kind==='bank'||L.kind==='slipway')||c.T.len<6;}
const isDeck=(k     )=>k==='deck'||k==='quay'||k==='ladder'||k==='stair'||k==='stage'||k==='jetty';
function landingNear(sim     ,c     ,p     ){
 let best=null,bd=Infinity;
 for(const L of sim.rcLandings({x0:p.x-40,y0:p.y-40,x1:p.x+40,y1:p.y+40})){if(!boatFits(c,L))continue;const d=Math.hypot(L.x-p.x,L.y-p.y);if(d<bd){bd=d;best=L;}}
 if(best)return best;
 const w=nearestWater(sim,c,p,30);if(!w)return null;
 return{key:'pt',kind:c.T.len<6?'bank':'deck',x:p.x,y:p.y,wx:w.x,wy:w.y,a:DM.atan2(p.y-w.y,p.x-w.x)};
}
P.rcThrottle=function(c     ,th     ){if(c&&(th==='drift'||th==='paddle'||c.T.speed[th]!=null))c.throttle=th;return c?c.throttle:null;};
P.rcRoe=function(c     ,roe     ){if(c&&(roe==='hold'||roe==='return'||roe==='free'))c.roe=roe;return c?c.roe:null;};
/* (Pristan 7.10) The weapons hold, as the door guns keep theirs (rotors.ts): a craft putting men in by night keeps its guns
   and its men's rifles silent, since a burst tells the whole bank where it is and what it is doing. c.gunsHold: true
   while it holds, false once lifted, null if never ordered. Set in a Pristan battle when it is ordered to put men ashore
   or over the side (once: a hold lifted stays lifted until it is ordered again), lifted when the craft is hit or a man
   aboard sees a man firing at it, or by order (rcGuns). While it holds, nobody aboard fires but at a man firing at this
   craft; under its rules of engagement (roe: 'hold' none, 'return' only at men firing, 'free') beside it. */
function holdFor(sim     ,c     ,why     ){if(sim.scenario==='pristan'&&c.gunsHold==null)holdGuns(sim,c,why);}
function holdGuns(sim     ,c     ,why     ){c.gunsHold=true;c.gunsWhy=why;say(sim,c,'Weapons hold ('+why+').');}
function freeGuns(sim     ,c     ,why     ){c.gunsHold=false;c.gunsWhy=why;say(sim,c,'The weapons hold is off: '+why+'.');}
P.rcGuns=function(c     ,hold     ,why     ){if(!c)return null;if(hold)holdGuns(this,c,why||'ordered');else freeGuns(this,c,why||'ordered');return c.gunsHold;};
/* The searchlight on or off; `opts.at` a point to hold it on (else it finds its own, or sweeps). */
P.rcLight=function(c     ,on     ,opts     ){if(!c||!c.light||c.light.broken)return false;c.light.on=!!on;c.light.fix=on&&opts&&opts.at?{x:opts.at.x,y:opts.at.y}:null;return c.light.on;};
/* Off a bank or a deck: it backs off before it goes anywhere. */
P.rcCastOffBank=function(c     ){
 if(c.state!=='BEACHED'&&c.state!=='ALONGSIDE')return;
 const L=c.landing;
 /* alongside, her crew push her off broadside, a metre and a half clear (EST, at 0.6 m/s), before she makes way: backed
    toward the water she came in by, a long hull swung an end into the deck and stuck there */
 if(c.state==='ALONGSIDE'&&c.alongside){
  const B=c.berth;if(B){c.x=B.x;c.y=B.y;setAngle(c,B.a);c.berth=null;}
  c.fend={nx:c.alongside.nx,ny:c.alongside.ny,left:FEND.clear,until:this.time+FEND.clear/FEND.speed+2};
 }else{
  /* bow on (a bank, a beach, a slot in a quay): out astern the way she came in, to the water she came in through if that
     lies astern of her, else her length and more straight back (the water point of a stair lies inside its slot, ahead
     of her bow) */
  const k=c.T.len/2+4,astern=L&&(L.wx-c.x)*c.ca+(L.wy-c.y)*c.sa<-1;
  c.backOff=astern?{x:L.wx,y:L.wy,until:this.time+10}:{x:c.x-c.ca*k,y:c.y-c.sa*k,until:this.time+10};
 }
 c.state='AFLOAT';c.spot=null;c.alongside=null;
};

/* ---- men in, out and across ------------------------------------------------------------------------------------------- */
/* Men to get in: each goes to its side (the bow on a bank, the side alongside; a swimmer to it in the water), waits his
   turn and climbs in, in the seconds that takes. `opts.as` 'crew' for its own crew. */
P.rcEmbark=function(c     ,list     ,opts     ){
 if(gone(c))return 0;
 let n=0;
 for(const x of list||[]){const u=typeof x==='object'?x:this.unitById(x);if(!u||u.dead||u.aboardHost===c)continue;u.rcBoard={c:c.id,since:this.time,as:opts&&opts.as||'pax',until:null,to:{x:c.x,y:c.y}};n++;}
 return n;
};
/* Men out where it is in, one at a time; `opts.who` the men (default every passenger); `opts.into` 'water' for swimmers
   over the side wherever it is. */
P.rcLandMen=function(c     ,opts     ){
 if(gone(c))return 0;
 opts=opts||{};
 const want=opts.who?new Set(opts.who.map((x     )=>typeof x==='object'?x.id:x)):null;
 const ids=c.seats.filter((s     )=>s.id!=null&&(want?want.has(s.id):s.role==='pax')).map((s     )=>s.id);
 c.unload={queue:ids,into:opts.into||'land',reason:opts.reason||(opts.into==='water'?'Over the side of ':'Ashore from ')+c.callsign,out:0,next:this.time,since:this.time,doneAt:null};
 if(ids.length)holdFor(this,c,opts.into==='water'?'men over the side':'putting men ashore');
 return ids.length;
};
/* Across to a craft lying alongside or on its tow line, one man at a time over the side. */
P.rcTransfer=function(from     ,to     ,list     ){
 if(gone(from)||gone(to))return 0;
 const ids=(list||men(from).filter(id=>from.seats.some((s     )=>s.id===id&&s.role==='pax'))).map((x     )=>typeof x==='object'?x.id:x).filter((id     )=>from.seats.some((s     )=>s.id===id));
 from.transfer={to:to.id,queue:ids,next:this.time,since:this.time};
 return ids.length;
};
/* Towing: the CRRCs astern of the SOC-R on their lines, the SOC-R no faster than it can tow them. */
P.rcTow=function(c     ,boat     ){
 if(gone(c)||gone(boat)||!boat.T.tow||boat.towedBy||c===boat)return false;
 boat.state='TOWED';boat.towedBy=c.id;boat.task=null;boat.throttle='drift';c.tows.push(boat.id);
 return true;
};
P.rcCastOff=function(c     ,boat     ,opts     ){
 if(!c||!boat||boat.towedBy!==c.id)return false;
 c.tows=c.tows.filter((id     )=>id!==boat.id);boat.towedBy=null;boat.state='AFLOAT';boat.u=0;
 boat.throttle=opts&&opts.throttle||'drift';
 return true;
};

/* ---- landings ---------------------------------------------------------------------------------------------------------

   Where a craft can put men ashore: the map's own (sim.pristanPlace.landings: beaches, the slipway, ladders, stairs, the
   stage, the jetty), each with the water a craft comes in through; and, worked out from the ground, a point every 12 m
   along each bank where the bank above the water's edge can be walked, and along every deck standing over water deep
   enough to lie alongside, where a man can climb out of a boat onto it (M.reach over the water, at the edge and up each
   metre of the bank to the spot: the quay's 3.5 m wall gave a landing every 6 m that nobody could climb, and is the
   map's ladders' and stairs'). {key, kind, x, y (ashore), wx, wy (the water it comes in through), ex, ey (the edge), a
   (the heading in)}. Worked out once a map and its decks. */
/* How high a man climbs out of a boat at the water's edge to a spot ashore: the edge over the water, or the steepest
   metre between the edge and the spot (a bank is scrambled up a metre at a time) */
function climbOut(sim     ,lv     ,edge     ,spot     ){
 let g0=sim.heightAt(edge.x,edge.y),up=g0-lv;
 const n=Math.max(1,Math.round(Math.hypot(spot.x-edge.x,spot.y-edge.y)));
 for(let k=1;k<=n;k++){const g=sim.heightAt(edge.x+(spot.x-edge.x)*k/n,edge.y+(spot.y-edge.y)*k/n);if(g-g0>up)up=g-g0;g0=g;}
 return up;
}
function landingsOf(sim     ){
 const key=(sim.channels?sim.channels.length:0)+':'+(sim.pristanPlace?1:0);
 const K=sim._rcLandings;
 if(K&&K.key===key&&K.g===sim.duelGround)return K.list;
 const out=[],probe={T:{draught:.45,beam:1.2,len:4.7}};
 const dry=(x     ,y     )=>x>2&&y>2&&x<sim.map.w-2&&y<sim.map.h-2&&sim.waterDepth(x,y)<.3&&!sim.blocked(x,y,.35);
 const wetFor=(x     ,y     ,d     )=>x>1&&y>1&&x<sim.map.w-1&&y<sim.map.h-1&&sim.waterDepth(x,y)>=d;
 for(const L of (sim.pristanPlace&&sim.pristanPlace.landings)||[]){
  const w=nearestWater(sim,probe,{x:L.x,y:L.y},20);if(!w)continue;
  out.push({key:L.key,kind:L.kind||'bank',x:L.x,y:L.y,ex:L.x,ey:L.y,wx:w.x,wy:w.y,a:DM.atan2(L.y-w.y,L.x-w.x),map:true});
 }
 for(const ch of sim.channels||[])for(let s=6,i=0;s<ch.length-6;s+=12,i++){
  const p=S.riverPointAlong(ch,s),nx=-DM.sin(p.angle),ny=DM.cos(p.angle);
  for(const side of [-1,1]){
   let edge=null;
   for(let r=ch.width*.25;r<=ch.width/2+6;r+=1){const x=p.x+nx*side*r,y=p.y+ny*side*r;if(x<1||y<1||x>sim.map.w-1||y>sim.map.h-1)break;if(sim.waterDepth(x,y)<.15){edge={x,y};break;}}
   if(!edge)continue;
   let spot=null;for(let k=1;k<=5&&!spot;k++){const x=edge.x+nx*side*k,y=edge.y+ny*side*k;if(dry(x,y))spot={x,y};}
   if(!spot)continue;
   let w=null;for(let k=1;k<=20&&!w;k++){const x=edge.x-nx*side*k,y=edge.y-ny*side*k;if(wetFor(x,y,1))w={x,y};}
   if(!w)continue;
   const lv=waterLevel(sim,w.x,w.y);if(lv!=null&&!(climbOut(sim,lv,edge,spot)<=M.reach+1e-6))continue;
   out.push({key:ch.id+(side>0?'r':'l')+i,kind:'bank',x:spot.x,y:spot.y,ex:edge.x,ey:edge.y,wx:w.x,wy:w.y,a:DM.atan2(edge.y-w.y,edge.x-w.x)});
  }
 }
 const g=sim.duelGround;
 if(g&&g.tops)g.tops.forEach((t     ,ti     )=>{
  const lv=waterLevel(sim,(t.x0+t.x1)/2,t.y1+3)??waterLevel(sim,(t.x0+t.x1)/2,t.y0-3)??waterLevel(sim,t.x0-3,(t.y0+t.y1)/2)??waterLevel(sim,t.x1+3,(t.y0+t.y1)/2);
  if(lv==null||t.z<lv+.2||t.z-lv>M.reach+1e-6)return;
  [[t.x0,t.y0,t.x1,t.y0,0,-1],[t.x0,t.y1,t.x1,t.y1,0,1],[t.x0,t.y0,t.x0,t.y1,-1,0],[t.x1,t.y0,t.x1,t.y1,1,0]].forEach(([ax,ay,bx,by,nx,ny],ei)=>{
   const n=Math.floor(Math.hypot(bx-ax,by-ay)/6);
   for(let k=1;k<n;k++){
    const f=k/n,x=ax+(bx-ax)*f,y=ay+(by-ay)*f;
    if(!wetFor(x+nx*1.5,y+ny*1.5,1))continue;
    const sx=x-nx*1.1,sy=y-ny*1.1;if(sim.blocked(sx,sy,.3))continue;
    out.push({key:'deck'+ti+'.'+ei+'.'+k,kind:'deck',x:sx,y:sy,ex:x,ey:y,wx:x+nx*3,wy:y+ny*3,a:DM.atan2(-ny,-nx),top:ti});
   }
  });
 });
 sim._rcLandings={key,g:sim.duelGround,list:out};
 return out;
}
P.rcLandings=function(box     ){
 const all=landingsOf(this);
 if(!box)return all.slice();
 return all.filter((L     )=>L.x>=box.x0&&L.x<=box.x1&&L.y>=box.y0&&L.y<=box.y1);
};

/* ---- the step: the water, the coxswain, the men ----------------------------------------------------------------------- */
const CUR={x:0,y:0};
/* Its speed through the water at a throttle, as damaged and as crewed: paddled, by the paddlers it has. */
function topSpeed(sim     ,c     ,th     ){
 const T=c.T;
 if(th==='drift')return 0;
 let v;
 if(th==='paddle'||!T.engine||c.engineOut){
  if(T.speed.paddle==null)return 0;
  /* (a man firing from his seat is not paddling: paxFire) */
  let n=0;for(const s of c.seats)if(s.id!=null&&(s.paddle||s.role==='keeper'||T.oars&&s.role==='cox')&&!(s.firingUntil>sim.time)&&able(sim,s.id))n++;
  v=T.oars?(n>0?T.speed.paddle:0):T.speed.paddle*Math.cbrt(Math.min(n,M.paddlers)/M.paddlers);
 }else v=T.speed[th]??T.speed.idle??0;
 if(c.chambers){let k=1;for(const ch of c.chambers){const lost=1-ch.air;k*=1-(1-(ch.side===0?M.bowSlow:M.chamberSlow))*clamp(lost/(1-M.lostAt),0,1);}v*=k;}
 if(c.parts.hull&&c.parts.hull.hits)v*=clamp(1-c.parts.hull.hits*.004,.6,1);
 if(c.tows.length&&T.towMax)v=Math.min(v,T.towMax);
 if(c.founder)v*=1-.8*clamp((sim.time-c.founder.at)/c.founder.for,0,1);
 return v;
}
RC.topSpeed=topSpeed;
/* Where it is going now: the next point of its task, how near it must come, and whether to slow for it. */
function goal(sim     ,c     ){
 const t=c.task;if(!t)return null;
 if(c.backOff){if(sim.time<c.backOff.until&&Math.hypot(c.backOff.x-c.x,c.backOff.y-c.y)>2.5)return{x:c.backOff.x,y:c.backOff.y,arrive:2,reverse:true,back:true};c.backOff=null;}
 if(t.kind==='patrol'){
  if(t.leg>=t.route.length){t.k=(t.k+1)%t.points.length;t.route=route(sim,c,t.points[t.k]);t.leg=0;}
  const p=t.route[t.leg],q=t.route[t.leg+1]||t.points[(t.k+1)%t.points.length];
  return{x:p.x,y:p.y,arrive:straightOn(sim,c,t,q)?8:2,through:true};
 }
 const r=t.route;if(!r||!r.length)return{x:t.at.x,y:t.at.y,arrive:M.arrive};
 /* a point it has already passed (nearer the next than that point is: carried by the current, or wide of it) is passed,
    and one nearly reached is let go; but not where the way straight on to the next would cut the corner of what the
    point took it round (the end of a barge, a jetty): there it goes on to the point */
 while(t.leg<r.length-1){const a=r[t.leg],b=r[t.leg+1];if(Math.hypot(b.x-c.x,b.y-c.y)<Math.hypot(b.x-a.x,b.y-a.y)&&(Math.hypot(a.x-c.x,a.y-c.y)<2||straightOn(sim,c,t,b)))t.leg++;else break;}
 const last=t.leg>=r.length-1,p=r[Math.min(t.leg,r.length-1)];
 /* holding: the coxswain keeps it within 2 to 6 m of the point by his skill */
 return{x:p.x,y:p.y,arrive:last?(t.kind==='hold'||t.done?2+4*(1-(c.skill??.5)):M.arrive):straightOn(sim,c,t,r[t.leg+1])?6:1.5,through:!last};
}
/* Room for the hull straight on from where it is to a point (laneClear), asked again at most twice a second a leg. */
function straightOn(sim     ,c     ,t     ,q     ){
 if(!q)return true;
 const K=t._on;
 if(K&&K.leg===t.leg&&K.k===t.k&&K.q===q&&sim.time-K.at<.5)return K.ok;
 const ok=laneClear(sim,c,{x:c.x,y:c.y},q);
 t._on={leg:t.leg,k:t.k,q,at:sim.time,ok};
 return ok;
}
/* One craft, one step. */
function move(sim     ,c     ,dt     ){
 if(c.state==='SUNK'||c.state==='GONE'||c.state==='TOWED')return;
 if(c.state==='BEACHED'||c.state==='ALONGSIDE'){
  c.u=0;c.vx=0;c.vy=0;
  /* warped into her berth alongside over a second or two (putIn) */
  const B=c.berth;
  if(B){const k=clamp(dt*1.5,0,1);c.x+=(B.x-c.x)*k;c.y+=(B.y-c.y)*k;setAngle(c,c.angle+wrap(B.a-c.angle)*k);if(Math.hypot(B.x-c.x,B.y-c.y)<.05&&Math.abs(wrap(B.a-c.angle))<.01){c.x=B.x;c.y=B.y;setAngle(c,B.a);c.berth=null;}}
  return;
 }
 /* pushed off a deck broadside by her crew, before she makes way (rcCastOffBank) */
 const F=c.fend;
 if(F){
  const st=Math.min(F.left,FEND.speed*dt),x=c.x+F.nx*st,y=c.y+F.ny*st;
  if(F.left>1e-3&&sim.time<F.until&&(F.force||hullFloats(sim,c,x,y,c.angle)||!hullFloats(sim,c,c.x,c.y,c.angle))){
   c.x=x;c.y=y;c.u=0;c.vx=F.nx*FEND.speed;c.vy=F.ny*FEND.speed;F.left-=st;
   if(F.a!=null)setAngle(c,c.angle+clamp(wrap(F.a-c.angle),-FEND.turn*dt,FEND.turn*dt));
   return;
  }
  c.fend=null;
 }
 const T=c.T;
 currentAt(sim,c.x,c.y,CUR);
 /* the coxswain (or whoever of the crew can take the helm); with nobody, it goes where the river takes it */
 const cox=crewOf(sim,c,'cox');
 let th=cox?c.throttle:'drift';
 const g=cox?goal(sim,c):null;
 let hd=c.angle,ud=0;
 if(g){
  const dx=g.x-c.x,dy=g.y-c.y,d=Math.hypot(dx,dy)||1e-6,ex=dx/d,ey=dy/d;
  /* the drift: engines off, the river carrying it; the paddles within reach of the point, or when the river no longer
     brings it nearer */
  const t=c.task;
  if(th==='drift'&&t&&t.drift){
   const cv=Math.hypot(CUR.x,CUR.y),toward=cv>.05?(CUR.x*ex+CUR.y*ey)/cv:0;
   if(d<t.paddleAt||toward<.3&&sim.time-t.since>5){c.throttle=th=T.speed.paddle!=null?'paddle':'idle';t.drift=false;t.paddledAt=sim.time;say(sim,c,'Drifted '+Math.round(sim.time-t.since)+' s; '+Math.round(d)+' m to go: '+(th==='paddle'?'paddles.':'the engine.'));}
  }
  const vmax=topSpeed(sim,c,th);
  if(th==='drift'){
   /* the boat keeper keeps her bow down the current with his paddle */
   const cv=Math.hypot(CUR.x,CUR.y);hd=cv>.05?DM.atan2(CUR.y,CUR.x):c.angle;ud=0;
  }else{
   /* the line to the point, made good over the ground: the current across it cancelled first, then as much along it as
      the craft has, slowing to arrive; backing off a bank, astern */
   const ca=CUR.x*ex+CUR.y*ey,cx=CUR.x-ex*ca,cy=CUR.y-ey*ca,cross=Math.hypot(cx,cy);
   const slowTo=g.through?vmax+Math.max(0,ca):Math.sqrt(2*T.dec*.6*Math.max(0,d-g.arrive*.5)),want=Math.min(vmax+Math.max(0,ca),slowTo);
   let wx,wy;
   /* (a current stronger than it can hold the line against, across it or along it: it makes for the point and is set
      down by the river meanwhile, which is all it can do) */
   const r=cross<vmax?Math.sqrt(vmax*vmax-cross*cross):0;
   if(cross>=vmax||r+ca<.05){wx=ex*vmax;wy=ey*vmax;}
   else{const along=clamp(want-ca,-r,r);wx=ex*along-cx;wy=ey*along-cy;}
   ud=Math.hypot(wx,wy);hd=ud>.05?DM.atan2(wy,wx):c.angle;
   if(g.reverse&&Math.abs(wrap(hd-c.angle))>2&&d<15){hd=c.angle;ud=-Math.min(1.2,Math.max(.6,vmax));}
  }
  if(d<g.arrive)arrived(sim,c,g);
 }
 /* turn, no tighter than its radius at speed; at low speed it pivots on its thrust (a paddle in the drift) */
 const dth=wrap(hd-c.angle),piv=th==='drift'?.05:th==='paddle'?T.pivotPaddle||.2:T.pivot;
 const rate=(Math.abs(c.u)/T.radius+piv)*dt,a0=c.angle;
 setAngle(c,c.angle+clamp(dth,-rate,rate));
 /* the speed through the water, driven toward what is wanted, and not hard ahead while it is still turning onto it */
 const us=ud<0?ud:ud*Math.max(0,DM.cos(dth));
 c.u+=clamp(us-c.u,-T.dec*dt,T.acc*dt);
 if(th==='drift')c.u*=Math.max(0,1-.6*dt);
 const vx=c.ca*c.u+CUR.x,vy=c.sa*c.u+CUR.y,nx=c.x+vx*dt,ny=c.y+vy*dt;
 /* where the water ends: the bank it meant to put in at, or one it did not */
 if(!hullFloats(sim,c,nx,ny,c.angle)){
  const t=c.task;
  if(t&&t.kind==='land'&&!c.backOff&&Math.hypot(t.L.x-c.x,t.L.y-c.y)<T.len+12){putIn(sim,c);return;}
  if(fendOff(sim,c,a0,dt,hd))return;
  c.u*=.2;c.vx=0;c.vy=0;
  if(++c.stuck>Math.round(1.5/dt)&&t){c.stuck=0;if(t.route){const to=t.kind==='patrol'?t.points[t.k]:t.at;t.route=route(sim,c,to);t.leg=0;}
   /* backed off astern, or ahead if astern is no better */
   const bx=c.x-c.ca*5,by=c.y-c.sa*5;c.backOff=room(sim,c,bx,by)||!room(sim,c,c.x+c.ca*5,c.y+c.sa*5)?{x:bx,y:by,until:sim.time+5}:{x:c.x+c.ca*5,y:c.y+c.sa*5,until:sim.time+5};}
  return;
 }
 c.stuck=0;c.held=0;c.x=nx;c.y=ny;c.vx=vx;c.vy=vy;
 /* keep clear of the craft round it (not one it tows, is towed by, or is handing men across to) */
 for(const o of sim.riverCraft){
  if(o===c||o.state==='SUNK'||o.state==='GONE'||o.towedBy===c.id||c.towedBy===o.id||c.transfer&&c.transfer.to===o.id||o.transfer&&o.transfer.to===c.id)continue;
  const dx=c.x-o.x,dy=c.y-o.y,dd=Math.hypot(dx,dy),min=(c.T.beam+o.T.beam)/2+.4;
  if(dd<min&&dd>1e-6&&floats(sim,c,c.x+dx/dd*(min-dd)*.5,c.y+dy/dd*(min-dd)*.5)){const k=(min-dd)*.5;c.x+=dx/dd*k;c.y+=dy/dd*k;}
 }
 /* off the map's edge: gone, with whoever is in it */
 if(c.task&&c.task.leave&&(c.x<4||c.y<4||c.x>sim.map.w-4||c.y>sim.map.h-4))goneOff(sim,c);
}
function goneOff(sim     ,c     ){c.state='GONE';c.goneAt=sim.time;for(const id of men(c)){const u=sim.unitById(id);if(u)u.extractedOff=true;}say(sim,c,'Off the map'+(men(c).length?' with '+men(c).length+' aboard.':'.'));}
/* At the end of a leg: on to the next, or there. */
function arrived(sim     ,c     ,g     ){
 const t=c.task;
 if(g.back){c.backOff=null;return;}
 if(t.kind==='patrol'){t.leg++;return;}
 if(t.leg<t.route.length-1){t.leg++;return;}
 if(t.kind==='land'){
  if(t.final||isDeck(t.L.kind)){putIn(sim,c);return;}
  t.final=true;t.route=[{x:t.L.ex??t.L.x,y:t.L.ey??t.L.y}];t.leg=0;return;
 }
 if(t.kind==='to'){
  if(t.leave&&(c.x<10||c.y<10||c.x>sim.map.w-10||c.y>sim.map.h-10)){goneOff(sim,c);return;}
  if(!t.done){t.done=true;t.doneAt=sim.time;say(sim,c,'There after '+Math.round(sim.time-t.since)+' s.');}
 }else if(t.kind==='hold'&&!t.done){t.done=true;t.doneAt=sim.time;}
}
/* Its bow on the bank, or alongside: where its men will step ashore. */
function putIn(sim     ,c     ){
 const t=c.task,L=t.L,deck=isDeck(L.kind);
 c.state=deck?'ALONGSIDE':'BEACHED';c.u=0;c.vx=0;c.vy=0;
 /* (warped there by move over a second or two; with no room alongside, she lies as she came, her bow at the deck) */
 c.berth=deck?berthAt(sim,c,L):null;c.alongside=c.berth?{nx:c.berth.nx,ny:c.berth.ny}:null;
 c.landedAt=sim.time;c.landing=L;c.spot={x:L.x,y:L.y};
 t.done=true;t.doneAt=sim.time;
 say(sim,c,(deck?(c.berth?'Alongside ':'Bow on to ')+L.key:'Bow on the bank at '+L.key)+', '+Math.round(sim.time-t.since)+' s after the order.');
 if(t.unload)sim.rcLandMen(c);
}
/* Alongside: her length along the deck's edge and her side a fender off it (EST 0.3 m), her bow up into the current (she
   is held best that way), where the whole hull has room: eased out from the edge or slid along it until it has. The edge
   is the side of the deck's top that the landing faces (a deck is a flat top with square sides, duel-arenas.js), else
   where the water ends on the way in. (Turned at the way in's angle about where she stopped, a long hull lay with its side
   over the deck's edge, or swung an end into it as she cast off, and could never be got off.) Null if she has no room
   alongside. */
const FEND={fender:.3,speed:.6,clear:1.5,turn:.5,held:1,spare:.3};
function topOf(sim     ,x     ,y     ){const g=sim.duelGround;if(!g||!g.tops)return null;for(const t of g.tops)if(x>=t.x0&&x<t.x1&&y>=t.y0&&y<t.y1)return t;return null;}
function berthAt(sim     ,c     ,L     ){
 let ix=(L.ex??L.x)-L.wx,iy=(L.ey??L.y)-L.wy;
 const l=Math.hypot(ix,iy);if(l<1e-6)return null;ix/=l;iy/=l;
 let ex=L.wx,ey=L.wy;
 for(let k=0;k<80;k++){const x=ex+ix*.25,y=ey+iy*.25;if(!(sim.waterDepth(x,y)>.3))break;ex=x;ey=y;}
 const top=topOf(sim,ex+ix*.6,ey+iy*.6);
 if(top){const d=[[ex-top.x0,-1,0],[top.x1-ex,1,0],[ey-top.y0,0,-1],[top.y1-ey,0,1]].sort((p,q)=>Math.abs(p[0])-Math.abs(q[0]))[0];ix=-d[1];iy=-d[2];}
 const tx=-iy,ty=ix;
 currentAt(sim,ex-ix*4,ey-iy*4,CUR2);
 const down=CUR2.x*tx+CUR2.y*ty;
 let a=DM.atan2(ty,tx);
 if(Math.abs(down)>.05?down>0:Math.abs(wrap(a-c.angle))>Math.PI/2)a=wrap(a+Math.PI);
 const tries=[];for(const off of [0,.3,.7,1.2,2])for(const sl of [0,-1.5,1.5,-3,3,-5,5,-8,8])tries.push([off,sl]);
 tries.sort((p,q)=>(p[0]*2+Math.abs(p[1]))-(q[0]*2+Math.abs(q[1])));
 for(const [off,sl] of tries){
  const k=c.T.beam/2+FEND.fender+off,x=ex-ix*k+tx*sl,y=ey-iy*k+ty*sl;
  if(hullFloats(sim,c,x,y,a))return{x,y,a,nx:-ix,ny:-iy};
 }
 return null;
}
/* A step the helm and the river would make that puts the hull against something, and what a coxswain does instead.
   Turning, a long hull swings its ends, and beside a deck or in a gap it is the swing that touches: she goes on along her
   old heading, or turns about whichever end lies against the thing so that the other swings clear; or she makes only her
   own way through the water, held off what the current would set her onto; or, her bow against it, she turns off it
   whichever way has room (toward where she is going first) and runs along it. Found wedged where she has no room (a deck
   lowered under her, another craft pressed against her), she is pushed out to the nearest room by her crew. The turn she
   cannot make is not made. True if she moved. */
function fendOff(sim     ,c     ,a0     ,dt     ,hd     ){
 const a1=c.angle,h=c.T.len/2,u=c.u,ca0=DM.cos(a0),sa0=DM.sin(a0),ca1=c.ca,sa1=c.sa;
 const put=(x     ,y     ,a     )=>{if(!hullFloats(sim,c,x,y,a))return false;c.vx=(x-c.x)/dt;c.vy=(y-c.y)/dt;setAngle(c,a);c.x=x;c.y=y;c.stuck=0;c.held=0;return true;};
 if(a1!==a0){
  if(put(c.x+(ca0*u+CUR.x)*dt,c.y+(sa0*u+CUR.y)*dt,a0))return true;
  const sx=c.x-ca0*h,sy=c.y-sa0*h;if(put(sx+ca1*h,sy+sa1*h,a1))return true;
  const bx=c.x+ca0*h,by=c.y+sa0*h;if(put(bx-ca1*h,by-sa1*h,a1))return true;
 }
 if(Math.abs(u)>.02&&put(c.x+ca0*u*dt,c.y+sa0*u*dt,a0))return true;
 if(Math.abs(u)>.02){
  /* (going astern, the same: her stern turned off what it would back into) */
  const turn=(Math.abs(u)/c.T.radius+(c.T.pivot||.3))*dt*2,s0=Math.sign(wrap((hd??a0)-a0))||1;
  for(const s of [s0,-s0]){const a=a0+s*turn;if(put(c.x+(DM.cos(a)*u+CUR.x)*dt,c.y+(DM.sin(a)*u+CUR.y)*dt,a))return true;}
 }
 setAngle(c,a0);
 /* wedged where she has no room, or held a second in a corner every way out of which is barred (a hull's end tucked into
    the mouth of a stair's slot): her crew push her out by hand to the nearest place with room to spare, turning her as
    they go if that is what frees her */
 const held=(c.held=(c.held||0)+1)>Math.round(FEND.held/dt);
 if(held||!hullFloats(sim,c,c.x,c.y,a0)){
  for(const r of [.5,1,1.5,2.5,4])for(const da of [0,.35,-.35,.7,-.7])for(let i=0;i<8;i++){
   const g=i/8*TAU,x=c.x+DM.cos(g)*r,y=c.y+DM.sin(g)*r,a=wrap(a0+da);
   if(!hullFloats(sim,c,x,y,a,FEND.spare))continue;
   c.fend={nx:DM.cos(g),ny:DM.sin(g),left:r,until:sim.time+r/FEND.speed+1,a,force:true};c.held=0;c.u=0;
   return true;
  }
 }
 return false;
}

/* The men: where they are aboard; out, in and across, one at a time. */
function menStep(sim     ,c     ){
 for(const s of c.seats)if(s.id!=null){const u=sim.unitById(s.id);if(u){u.x=clamp(c.x,1,sim.map.w-1);u.y=clamp(c.y,1,sim.map.h-1);}}
 const R=c.rng,U=c.unload;
 if(U&&U.queue.length&&sim.time>=U.next&&(U.into==='water'||c.state==='BEACHED'||c.state==='ALONGSIDE')){
  const id=U.queue.shift(),u=sim.unitById(id);
  if(u&&c.seats.some((s     )=>s.id===id)){
   const kind=U.into==='water'?'water':landKind(c),band=M.out[kind]||M.out.bank;
   const t=(band[0]+R()*(band[1]-band[0]))*((u.wounds||[]).length||u.hp<60?M.hurt:1);
   if(kind==='water'){
    const side=U.out%2?1:-1,o=c.T.beam/2+.8,p={x:c.x-c.sa*side*o,y:c.y+c.ca*side*o};
    sim.rcLetOff(c,u,p);U.out++;intoWater(sim,u,c,'over the side');
   }else{
    const sp=c.spot||{x:c.x,y:c.y},nx=sp.x-c.x,ny=sp.y-c.y,l=Math.hypot(nx,ny)||1;
    const door={i:0,x:sp.x,y:sp.y,hx:c.x,hy:c.y,nx:nx/l,ny:ny/l,side:0};
    if(sim.stepOut)sim.stepOut(c,{seconds:t,intent:U.reason,out:()=>sim.rcLetOff(c,u,null)},door,U);
    else{sim.rcLetOff(c,u,sp);U.out++;}
   }
   RC.stats.landed++;
   U.next=sim.time+t;
   if(!U.queue.length){U.doneAt=sim.time+t;say(sim,c,U.out+(U.out===1?' man ':' men ')+(U.into==='water'?'over the side':'ashore')+' in '+(sim.time+t-U.since).toFixed(1)+' s.');}
  }
 }
 if(U&&!U.queue.length&&U.doneAt!=null&&sim.time>U.doneAt)c.unload=null;
 const X=c.transfer;
 if(X&&X.queue.length&&sim.time>=X.next){
  const to=sim.rcById(X.to);
  if(to&&!gone(to)&&Math.hypot(to.x-c.x,to.y-c.y)<(to.towedBy===c.id||c.towedBy===to.id?16:(c.T.beam+to.T.beam)/2+2.5)){
   const id=X.queue[0],u=sim.unitById(id),free=to.seats.some((s     )=>s.id==null&&(s.role==='pax'||s.role==='keeper'||s.role==='cox'));
   if(!u||!c.seats.some((s     )=>s.id===id)||!free)X.queue.shift();
   else{
    X.queue.shift();
    const was=c.seats.find((s     )=>s.id===id);was.id=null;u.aboardHost=null;u.rcSeat=null;
    const asCrew=!crewOf(sim,to,'cox')||to.kind==='crrc'&&!to.seats.some((s     )=>s.role==='keeper'&&s.id!=null);
    sim.rcSeat(to,u,asCrew?'crew':'pax');
    X.next=sim.time+M.transfer[0]+R()*(M.transfer[1]-M.transfer[0]);
    if(!X.queue.length){X.doneAt=sim.time;say(sim,c,'Men across to '+to.callsign+' in '+Math.round(sim.time-X.since)+' s.');}
   }
  }
 }
 if(X&&!X.queue.length)c.transfer=null;
}
function landKind(c     ){const L=c.landing;if(L&&(L.kind==='ladder'||L.kind==='stair'))return L.kind;return c.state==='BEACHED'?'bank':'deck';}
/* A man into the water: cold.js's swimmer if its model is on (coldEnter: he fell in, unless he went over the side on
   purpose), else left where he is. */
function intoWater(sim     ,u     ,c     ,why     ){
 if(!u)return;
 u.rcWet=sim.time;
 const CM=S.coldModel;
 if(CM&&CM.on===true&&sim.scenario==='pristan'&&typeof sim.coldEnter==='function'&&!u.dead)sim.coldEnter(u,{fell:why!=='over the side'});
}
RC.intoWater=intoWater;
/* Men going to a craft to get in (the thinkUnit seam, as boarding.js walks a man clear of a door): to its side, his turn
   at it, and in. A man in the water is hauled in once he is beside it. */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 const B=u&&u.rcBoard;
 if(!B)return baseThink.call(this,u);
 const c=this.rcById(B.c);
 if(gone(c)||u.dead||u.incapacitated||!u.alive){u.rcBoard=null;return baseThink.call(this,u);}
 if(B.until!=null){u.path=[];if(!u.swimmer)u.posture='crouch';u.intent=(u.swimmer?'Being hauled into ':'Climbing into ')+c.callsign;if(this.time>=B.until){B.until=null;if(this.rcSeat(c,u,B.as==='crew'?'crew':'pax'))RC.stats.boarded++;else u.rcBoard=null;}return;}
 B.to.x=c.x;B.to.y=c.y;
 const wet=this.waterDepth(u.x,u.y)>1.1;
 let at,ready;
 if(wet){
  /* in the water: he swims to the nearest point of its side (cold.js moves a swimmer), and is hauled in from there */
  const l=toLocal(c,{x:u.x,y:u.y,z:baseZ(c)},TL),lx=clamp(l.x,-c.T.len/2,c.T.len/2),ly=Math.sign(l.y||1)*(c.T.beam/2+.4);
  at={x:c.x+lx*c.ca-ly*c.sa,y:c.y+lx*c.sa+ly*c.ca};ready=c.state!=='TOWED'&&Math.abs(c.u)<1.5;
  const d=Math.hypot(at.x-u.x,at.y-u.y);
  if(d>2.5||!ready||this.time<(c.doorUntil||0)){if(u.swimmer&&this.coldSwimTo)this.coldSwimTo(u,at,{why:'to '+c.callsign});return baseThink.call(this,u);}
 }else{
  at=c.spot||(c.task&&c.task.kind==='land'?{x:c.task.L.x,y:c.task.L.y}:null);ready=c.state==='BEACHED'||c.state==='ALONGSIDE';
 }
 if(!at){u.path=[];u.posture='crouch';u.intent='Waiting for '+c.callsign;return;}
 const d=Math.hypot(at.x-u.x,at.y-u.y);
 if(!wet&&(d>1.3||!ready)){
  const e=u.path.length?u.path[u.path.length-1]:null;if(!e||Math.hypot(e.x-at.x,e.y-at.y)>1.5)u.path=this.pathTo(u,at);if(!u.path.length)u.path=[{x:at.x,y:at.y}];
  if(!ready&&d<3)u.path=[];
  u.posture='crouch';u.intent=ready?'To '+c.callsign:'Waiting for '+c.callsign;
  return;
 }
 if(this.time<(c.doorUntil||0)){u.path=[];if(!wet)u.posture='crouch';u.intent='Waiting his turn for '+c.callsign;return;}
 const kind=wet?'water':landKind(c),band=M.into[kind]||M.into.bank,R=c.rng;
 const t=(band[0]+R()*(band[1]-band[0]))*((u.wounds||[]).length||u.hp<60?M.hurt:1);
 c.doorUntil=this.time+t;B.until=this.time+t;u.path=[];
};

/* ---- seeing ----------------------------------------------------------------------------------------------------------- */
/* A searchlight's light at a point (lux): every lit lamp whose beam the point is in, its candela over the square of the
   range, full in the core and nothing at twice the core's half-angle. Life's posts' searchlights add theirs if Life says
   (lifeSearchlightLux). */
function beamLux(sim     ,x     ,y     ,z     ){
 /* (By their own light 7.422) the craft's lamps are among the battle's (beams.ts), and in its light at a point (luxAt) already */
 if(S.beamModel&&S.beamModel.on)return 0;
 let E=0;
 for(const c of sim.riverCraft||[]){
  const l=c.light;if(!l||!l.on||l.broken||c.state==='SUNK'||c.state==='GONE')continue;
  const Lt=c.T.light,o=toWorld(c,Lt.at),a=c.angle+l.bearing,dx=x-o.x,dy=y-o.y,dz=z-o.z,d=Math.hypot(dx,dy,dz);
  if(d<1||d>1500)continue;
  const cos=(dx*DM.cos(a)+dy*DM.sin(a))/d,ang=Math.acos(clamp(cos,-1,1)),h=Lt.half;
  if(ang>h*M.beamEdge)continue;
  E+=Lt.cd*(ang<=h?1:1-(ang-h)/(h*(M.beamEdge-1)))/(d*d);
 }
 if(sim.lifeSearchlightLux)E+=sim.lifeSearchlightLux(x,y,z)||0;
 return E;
}
P.rcBeamLux=function(x     ,y     ,z     ){return S.beamModel&&S.beamModel.on&&this.beamLuxAt?this.beamLuxAt({x,y,z:z??0}):beamLux(this,x,y,z??0);};
RC.lampAhead=.2;
/* (By their own light 7.422) a craft's searchlight, for beams.ts: laid on what it is held on or, with nothing found, on the water ahead */
if(S.beamModel&&S.beamModel.sources)S.beamModel.sources.push((sim     ,lamp     )=>{
 for(const c of sim.riverCraft||[]){
  const l=c.light;if(!l||!l.on||l.broken||c.state==='SUNK'||c.state==='GONE')continue;
  /* (it turns about its yoke; its glass is AHEAD of that) */
  const Lt=c.T.light,o=toWorld(c,Lt.at),k=S.beams.LAMPS.boat,a=c.angle+l.bearing;
  lamp('c'+c.id,c,'boat',o.x+DM.cos(a)*RC.lampAhead,o.y+DM.sin(a)*RC.lampAhead,o.z,a,DM.atan2(.8-Lt.at[2],l.far>5?l.far:160),Lt.cd/k.I0);
 }
});
/* The light on a thing and what it does for an eye (flares.js lightFactor and darkRate, the beams counted). `cache`, the
   lamps' and the sky's light on each thing already asked in this look of the crews (a Map): the same for every crew that
   looks at it; the craft's beams, which a crew turns as it looks, are added each time. */
function lightOn(sim     ,p     ,z     ,cache      ){
 const amb=sim.ambientLight?sim.ambientLight():1;
 if(amb>=.99)return{lf:1,dr:1};
 let lux=cache?cache.get(p):undefined;
 if(lux===undefined){lux=sim.luxAt?sim.luxAt(p):0;if(cache)cache.set(p,lux);}
 const E=lux+beamLux(sim,p.x,p.y,z),lit=S.lightLevel?S.lightLevel(E):amb;
 /* (As dark as it is 7.421) by the one law of sight (eyesight.ts): the bare eye's share, and a tube's (tf, tr) */
 const EY=(globalThis       ).CinderEyesight;
 if(EY&&S.nightLit&&S.nightLit()&&sim.skyShare&&sim.isDark&&sim.isDark()){
  const k=p.rcCraft!=null||p.seats&&p.T?EY.SIZE.boat:p.vehicle?EY.SIZE.hull:1,s=Math.max(1e-4,sim.skyShare()),e=EY.share(E,0,k),t=EY.tubeShare(E+(sim.irLuxOn?sim.irLuxOn(p):0),undefined,k);
  return{lf:e/s,dr:EY.quick(e),tf:t/s,tr:EY.quick(t),E,k,e};
 }
 return{lf:lit>amb?lit/amb:1,dr:amb>=.9?1:clamp(Math.pow(lit/.9,1.6),.12,1)};
}
/* the most any light could make of a look under this sky: a day's sight (by the law of sight), else 3.6 times a dark night's,
   goggles' 2.2 with it */
function mostOf(sim     ,dark     ,nv     ){
 if(dark&&S.nightLit&&S.nightLit()&&sim.skyShare)return 1/Math.max(1e-4,sim.skyShare());
 return(nv?2.2:1)*3.6;
}
const ONE=[{x:0,y:0}];
/* A man in the water (cold.js's swimmer): a man's eye takes only his head, at half the rate and three tenths of the
   range, and a combat swimmer under on a rebreather, or a man under a deck's planks, not at all (cold.js eyeWeight); a
   crew's look takes the same. (Its
   own arithmetic, which never asked, made out a SEAL a metre under the water as a man standing on it: the launch's crew
   reported him in THE BARGE.) cold.js's switch, in a Pristan battle; S.coldModel.see its figures. */
const swimmer=(sim     ,v     )=>v.swimmer&&S.coldModel&&S.coldModel.on===true&&sim.scenario==='pristan'?v.swimmer:null;
const SEE0={rate:.5,range:.3};
/* The furthest a man's eye reaches as a share of his straight look (senses.js: the centre of the eye 1, its edges less;
   an optic at his eye in the trades' missions more, mode-trades.js): what nothing he could see lies beyond. A machine's
   eyes are their own, and always asked. */
const reachOf=(v     )=>v.mech?Infinity:v.tradeOptic>1?v.tradeOptic:1;
/* A man looking at a craft: weapons.js perceive's arithmetic with the craft in place of a man. `lit` holds the light on
   the craft for this look of every eye (lightOn: the same for every man looking at it); his eye's weight is asked only if
   the light could carry the craft to him. `store`, a certainty store in place of his own (a check's). Returns the range if
   he sees it now, else 0. */
function lookAtCraft(sim     ,v     ,c     ,elapsed     ,dark     ,lit     ,store      ){
 const d=Math.hypot(c.x-v.x,c.y-v.y),T=c.T;
 const sightRange=(v.weapon==='MARKSMAN'?800:v.weapon==='SCOUT'?600:500)*(sim.visibility||1);
 const nv=dark&&(sim.gogglesOn?sim.gogglesOn(v):!!v.nightSight);
 const sp=store||v.rcSpotted,cert0=sp?sp[c.id]||0:0;
 /* (By their own light 7.422) its searchlight, so far as it shines his way: a point of light, seen from much farther than the launch
    itself (lamp-kit.ts lampSeen) */
 const LP=dark&&c.light&&c.light.on&&sim.lampSeen?sim.lampSeen(v,c):0;
 /* beyond any range the light could give it (3.6 times a dark night's), nothing to work out */
 const lowMax=dark&&!nv&&T.profile<1?T.profile*T.profile:T.profile;
 if(d>=LP&&d>sightRange*lowMax*mostOf(sim,dark,nv)+20){if(cert0>0)sp[c.id]=Math.max(0,cert0-elapsed*.8);return 0;}
 const px=c._eye||(c._eye={x:0,y:0,shotAt:-99,torch:false,vehicle:false,path:null,_speed:0,posture:'crouch',team:c.team,rcCraft:c.id});
 px.x=c.x;px.y=c.y;px.shotAt=c.shotAt;px.torch=!!(c.light&&c.light.on&&!c.light.broken);px._speed=Math.hypot(c.vx,c.vy);px.path=px._speed>.3?ONE:null;
 const zTop=baseZ(c)+T.eye*.8,L=lit?lit.L||(lit.L=lightOn(sim,px,zTop)):lightOn(sim,px,zTop);
 const low=dark&&!nv&&T.profile<1?Math.pow(T.profile,2-L.dr):T.profile,reach=sightRange*low*(nv?(L.tf!=null?L.tf:L.lf*2.2):L.lf);
 let clear=false,dr=1,eyeRate=1;
 if(d<reach*reachOf(v)||d<LP){
  const eye=sim.eyeWeight?sim.eyeWeight(v,px,d):null;eyeRate=eye?eye.rate:1;
  if(eyeRate>0){
   dr=L.dr;
   if(d<reach*(eye?eye.range:1)||d<LP){
    const g=sim.heightAt(v.x,v.y),from=sim.eyeAt(v,{x:0,y:0,z:0}),to={x:c.x,y:c.y,z:zTop};
    if(!store)LOOKS.fieldLos++;
    sim._rcLook=true;try{clear=!sim.losBlocked(from,to,null,null)&&(!sim.smokeClear||sim.smokeClear(v,px));}finally{sim._rcLook=false;}
   }
  }
 }
 const s=px._speed,wake=s>M.wakeAt?1+M.wake*clamp((s-M.wakeAt)/6,0,1):1,firing=sim.time-c.shotAt<3?M.firing:1;
 const smoky=clear&&sim.smokeSee?sim.smokeSee(v,px):1;
 const byLamp=d<LP;   // a lamp turned his way needs no making out: as quick, however far, as a thing across a street by day
 const cert=clamp(cert0+(clear?eyeRate*elapsed*(sim.observationFactor?sim.observationFactor(v):1)/(.45+(byLamp?Math.min(d,60):d)/150)*wake*firing*(dark&&!byLamp?(nv?(L.tr!=null?L.tr:Math.max(.55,dr)):dr):1)*smoky:-elapsed*.8),0,1);
 if(cert>0||cert0>0)(store||v.rcSpotted||(v.rcSpotted={}))[c.id]=cert;
 return clear&&cert>=.9?d:0;
}
/* A craft's crew looking out: the same eye from its own height, its men's goggles, its searchlight; a man in the water as
   a man's eye takes him (swimmer). `store`, a certainty store in place of the crew's own (a check's). */
const LOOKOUT     ={x:0,y:0,posture:'stand',nightSight:false};   // a crew's eye, for a point of light
function crewLook(sim     ,c     ,v     ,elapsed     ,dark     ,nv     ,obs     ,store     ,lux     ){
 const sp=store||c.spotted;
 const d=Math.hypot(v.x-c.x,v.y-c.y),isCraft=!!(v.T&&v.seats);
 const cert0=sp.get(v.id)||0,sightRange=600*(sim.visibility||1);
 const Sw=isCraft?null:swimmer(sim,v);
 if(Sw&&(Sw.under||Sw.covered)){if(cert0>0)sp.set(v.id,Math.max(0,cert0-elapsed*.8));return false;}
 const see=Sw?S.coldModel.see||SEE0:null,seeRange=see?see.range:1;
 const profile=isCraft?v.T.profile:v.posture==='prone'?.55:v.posture==='crouch'?.8:1,lowMax=dark&&!nv&&profile<1?profile*profile:profile;
 /* (By their own light 7.422) a lamp of its own, a man's or another craft's, seen for itself */
 let LP=0;if(dark&&sim.lampSeen&&(isCraft?v.light&&v.light.on:v.torch)){LOOKOUT.x=c.x;LOOKOUT.y=c.y;LOOKOUT.nightSight=!!nv;LP=sim.lampSeen(LOOKOUT,v);}
 if(d>=LP&&d>sightRange*lowMax*mostOf(sim,dark,nv)*seeRange+20){if(cert0>0)sp.set(v.id,Math.max(0,cert0-elapsed*.8));return false;}
 const gz=isCraft?baseZ(v):sim.heightAt(v.x,v.y),tz=isCraft?gz+v.T.eye*.8:gz+(v.posture==='prone'?.4:v.posture==='crouch'?.95:1.4)*(sim.bodyK?sim.bodyK(v):1);
 const L     =lightOn(sim,v,tz,lux);
 /* (By their own light 7.422) seen through the lit air of her own searchlight (beams.ts) */
 if(L.e>0&&!nv&&c.light&&c.light.on&&sim.hazeOver){const EY=(globalThis       ).CinderEyesight,o=sim.hazeOver(c,c.x,c.y,baseZ(c)+c.T.eye,v.x,v.y,tz);if(o>0){const w=EY.share(L.E,o,L.k);L.lf*=w/L.e;L.dr=EY.quick(w);}}
 const low=dark&&!nv&&profile<1?Math.pow(profile,2-L.dr):profile,range=sightRange*low*(nv?(L.tf!=null?L.tf:L.lf*2.2):L.lf)*seeRange;
 let clear=false;
 if(d<range||d<LP){
  const from={x:c.x,y:c.y,z:baseZ(c)+c.T.eye},to={x:v.x,y:v.y,z:tz};
  if(!store)LOOKS.crewLos++;
  sim._rcLook=true;try{clear=!sim.losBlocked(from,to,null,null);}finally{sim._rcLook=false;}
 }
 const consp=isCraft?(Math.hypot(v.vx,v.vy)>M.wakeAt?1+M.wake*.5:1)*(sim.time-v.shotAt<3?M.firing:1):(sim.conspicuity?sim.conspicuity(v):1);
 const cert=clamp(cert0+(clear?M.crewEye*elapsed*obs/(.45+(d<LP?Math.min(d,60):d)/150)*consp*(see?see.rate:1)*(dark&&!(d<LP)?(nv?(L.tr!=null?L.tr:Math.max(.55,L.dr)):L.dr):1):-elapsed*.8),0,1);
 if(cert>0||cert0>0)sp.set(v.id,cert);
 return clear&&cert>=.9;
}
/* Heard: where Life keeps the ears it hears the engines itself (it polls P.rcSoundSources); elsewhere an engine loud
   enough over the quiet turns a man's head to it (senses.js startle), once in a while. Spreading, and the air's
   absorption at an engine's low frequencies (EST 0.001 dB/m); the quiet EST 40 dB at night, 50 by day; heard 10 dB over
   it; a drone that goes on draws a look every 8 s or so (EST). */
const HEAR={quiet:{night:40,day:50},over:10,absorb:.001,every:8};
function heardFrom(sim     ,v     ,c     ,L1     ,d     ,dark     ){
 if(L1==null||sim.life||!sim.startle)return;
 if(L1-20*DM.log10(Math.max(1,d))-HEAR.absorb*d<(dark?HEAR.quiet.night:HEAR.quiet.day)+HEAR.over)return;
 const k=v._rcHeard||(v._rcHeard={});
 if(sim.time-(k[c.id]??-99)<HEAR.every)return;
 k[c.id]=sim.time;sim.startle(v,{x:c.x,y:c.y},'sound');
}
/* THE LOOKS' BUDGET (RC.eyesBudget, on). Every man on the field looks at every craft of the other side, and every crew at
   every man of it, four times a second: after THE BARGE's turn-out some two hundred men, and the dearest system of the
   turn (0.4-3.1 ms a step), most of it sight lines across the lower town. A look at something not in sight now comes
   round by how far off it is (EST: within 150 m every quarter second, to 300 m every half second, beyond every second),
   and counts the time since that pair's last look, so the certainty climbs (or fades) by the second as it did; anything
   in sight is looked at every quarter second as before, so it is lost from sight as soon as ever. What is given up is a
   first sighting up to a look's interval later: beyond 150 m, where it takes a crew some seconds of looking to make a
   man out at all.
   (RC.look: the looks themselves, which a check runs on its own store beside the battle's, to measure what is lost.) */
const BUDGET={near:150,mid:300,midEvery:.5,farEvery:1};
const every=(d     )=>d<BUDGET.near?0:d<BUDGET.mid?BUDGET.midEvery:BUDGET.farEvery;
const LOOKS=RC.looks={field:0,fieldLos:0,crew:0,crewLos:0,skipped:0};
/* Whether a pair beyond the near ring looks this time, and with what elapsed time (0: not this time). The looks come
   every quarter second (the system's own interval, dt), so a pair's time since its last look is a whole number of them;
   a pair within the ring looks every time and keeps no count (most of the cost, close in, is sight lines it cannot
   spare). */
function lookNow(dt     ,k     ,cert0     ,d     ){
 if(k===0)return dt;
 const P=cert0>=.9?0:every(d);
 if(P>0&&k*dt<P-1e-6)return 0;
 return k*dt<=BUDGET.farEvery+dt+1e-6?k*dt:dt;
}
const since=(now     ,dt     ,last     )=>last==null?0:Math.round((now-last)/dt);
function eyes(sim     ,dt     ){
 const L=sim.riverCraft,dark=sim.isDark?sim.isDark():false,now=sim.time,B=RC.eyesBudget!==false;
 const loud=new Map();for(const s of sim.rcSoundSources())loud.set(s.craft,s.L1);
 const lit=new Map(),lux=new Map();for(const c of L)lit.set(c,{L:null});
 /* the men on the field looking at the craft */
 for(const v of sim.units){
  if(!v.alive||v.editorRemoved||v.zombie||v.pw||v.vehicle||v.surrendered)continue;
  /* under the water on a rebreather, or under a deck's planks, he sees nothing on the water (cold.js: he does not look) */
  if(v.swimmer&&(v.swimmer.under||v.swimmer.covered)&&swimmer(sim,v)){v.rcSees=null;continue;}
  let near=null,nd=Infinity;
  for(const c of L){
   if(c.team===v.team||c.state==='GONE')continue;
   const d0=Math.hypot(c.x-v.x,c.y-v.y);
   if(loud.has(c.id))heardFrom(sim,v,c,loud.get(c.id),d0,dark);
   let el=dt;
   if(B&&d0>=BUDGET.near){const at=v._rcAt||(v._rcAt={});el=lookNow(dt,since(now,dt,at[c.id]),v.rcSpotted?v.rcSpotted[c.id]||0:0,d0);if(!el){LOOKS.skipped++;continue;}at[c.id]=now;}
   LOOKS.field++;
   const d=lookAtCraft(sim,v,c,el,dark,lit.get(c));
   if(d>0){const s=c.seenBy[v.team]||(c.seenBy[v.team]={first:sim.time,t:0,by:null,n:0});s.t=sim.time;s.by=v.id;s.x=c.x;s.y=c.y;s.n++;if(d<nd){nd=d;near=c;}}
  }
  /* kept as his own (rcSees, rcSpotted) and the craft's (seenBy), not as a contact in his memory: a remembered point on
     the water is fired on as ground, and the ground under a river is its bed (operations.js aimPointFor), so his section
     would lay its fire four metres under the boat. Who reads a side's picture reads these (P.rcSeen). */
  v.rcSees=near?near.id:null;
  /* ...and he watches what he has found: a boat on the water is a sudden thing to look at, his eyes on it until he
     has something nearer to deal with (senses.js startle; once he fires at it, his weapon holds his eyes there) */
  if(near){v.rcSeenAt=sim.time;if(sim.startle&&!(v.seen&&v.seen.length)&&(!v._stim||sim.time-v._stim.t>1||v._stim.kind==='craft'))sim.startle(v,{x:near.x,y:near.y},'craft');}
 }
 /* the crews looking out */
 for(const c of L){
  if(c.state==='SUNK'||c.state==='GONE'){c.sees=[];c.seesCraft=[];continue;}
  let nv=false,obs=0,any=false;
  for(const s of c.seats){if(s.id==null||!able(sim,s.id))continue;const u=sim.unitById(s.id);any=true;if(dark&&(sim.gogglesOn?sim.gogglesOn(u):u.nightSight))nv=true;obs=Math.max(obs,sim.observationFactor?sim.observationFactor(u):1);}
  if(!any){c.sees=[];c.seesCraft=[];continue;}
  const sees=[],craft=[],at=B?c.lookedAt||(c.lookedAt=new Map()):null;
  for(const v of sim.units){
   if(!v.alive||v.editorRemoved||v.team===c.team||v.zombie||v.pw||v.surrendered)continue;
   let el=dt;
   if(B){const d0=Math.hypot(v.x-c.x,v.y-c.y);if(d0>=BUDGET.near){el=lookNow(dt,since(now,dt,at.get(v.id)),c.spotted.get(v.id)||0,d0);if(!el){LOOKS.skipped++;continue;}at.set(v.id,now);}}
   LOOKS.crew++;
   if(crewLook(sim,c,v,el,dark,nv,obs,null,lux))sees.push(v.id);
  }
  for(const o of L)if(o!==c&&o.team!==c.team&&o.state!=='GONE'&&o.state!=='SUNK'&&crewLook(sim,c,o,dt,dark,nv,obs,null,lux))craft.push(o.id);
  c.sees=sees;c.seesCraft=craft;
  if((sees.length||craft.length)&&c.sawAt==null){c.sawAt=sim.time;say(sim,c,'The crew has '+(sees.length+craft.length)+' in sight.');}
  /* the searchlight: held on what its crew has found, else sweeping ahead and to the banks */
  const l=c.light;
  if(l&&l.on&&!l.broken){
   const tgt=l.fix||(craft.length?sim.rcById(craft[0]):sees.length?sim.unitById(sees[0]):null);
   l.far=tgt?Math.hypot(tgt.y-c.y,tgt.x-c.x):0;
   if(tgt)l.bearing=wrap(DM.atan2(tgt.y-c.y,tgt.x-c.x)-c.angle);
   else if(S.workBeam&&S.beamModel&&S.beamModel.on){
    /* worked over the water ahead and the banks (lamp-mounts.ts), by the man at the lamp */
    const s=c.seats.find((q     )=>q.role==='light'&&q.id!=null&&able(sim,q.id)),u=s?sim.unitById(s.id):null;
    const w=S.workBeam(l.work||(l.work={off:1.05*DM.sin(c.serial),way:1,at:sim.time,seen:sim.time}),sim.time,'boat',120,1.05,u&&sim.skill?sim.skill(u,'fieldcraft'):.3,S.halfSeen(sim,c.spotted,c.x,c.y,c.angle,1.15));
    l.bearing=wrap(w.off);
   }
   else{l.sweep=(l.sweep||0)+dt;l.bearing=wrap(1.05*DM.sin(l.sweep*.35+c.serial));}
  }
 }
}
RC.look={field:lookAtCraft,crew:crewLook,every,lookNow,since};
/* What a craft's crew has in sight (men and craft, how sure): for the planner and the panel. */
P.rcSighted=function(c     ){
 if(!c)return[];
 const out=[];
 for(const id of c.sees){const v=this.unitById(id);if(v)out.push({id,x:v.x,y:v.y,kind:this.contactKind?this.contactKind(v):'infantry',certainty:c.spotted.get(id)||0});}
 for(const id of c.seesCraft){const o=this.rcById(id);if(o)out.push({id,x:o.x,y:o.y,kind:'craft',craft:o.kind,certainty:c.spotted.get(id)||0});}
 return out;
};
/* The craft a man is looking at (with how sure), or, for a side (a number), the craft its men have seen in the last
   second. */
P.rcSeen=function(u     ){
 if(!this.riverCraft)return[];
 const out=[];
 if(typeof u==='number'){for(const c of this.riverCraft){const s=c.seenBy[u];if(s&&this.time-s.t<1)out.push({craft:c.id,kind:c.kind,x:s.x,y:s.y,by:s.by,first:s.first,age:this.time-s.t});}return out;}
 for(const c of this.riverCraft){const k=u&&u.rcSpotted?u.rcSpotted[c.id]||0:0;if(k>0)out.push({craft:c.id,kind:c.kind,x:c.x,y:c.y,certainty:k,sees:u.rcSees===c.id});}
 return out;
};

/* ---- the craft's guns ------------------------------------------------------------------------------------------------- */
/* The names its own parts and seats are struck under: a round out of its own gun passes them all. */
function ownMarks(c     ){
 if(c._marks)return c._marks;
 const b='rc:'+c.id+':',ids=c.T.parts.map((p     )=>b+p.name);
 for(let i=0;i<c.seats.length;i++)ids.push(b+'seat'+i);
 return c._marks=ids;
}
function round(sim     ,c     ,G     ,from     ,to     ,spread     ,owner     ){
 const R=c.rng,dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,d=Math.hypot(dx,dy,dz)||1;
 const tof=G.drag?(DM.exp(G.drag*d)-1)/(G.drag*G.speed):d/G.speed;
 const yaw=DM.atan2(dy,dx)+(R()-.5)*2*spread,pitch=DM.atan2(dz,Math.hypot(dx,dy))+(R()-.5)*2*spread+4.905*tof*tof/d;
 const p={x:from.x,y:from.y,z:from.z,px:from.x,py:from.y,pz:from.z,vx:DM.cos(yaw)*DM.cos(pitch)*G.speed,vy:DM.sin(yaw)*DM.cos(pitch)*G.speed,vz:DM.sin(pitch)*G.speed,
  team:c.team,owner,rc:c.id,kind:'bullet',energy:.5*G.mass*G.speed*G.speed,mass:G.mass,drag:G.drag,penetration:0,round:G.round,muzzle:G.speed,life:6,
  ignored:new Set(ownMarks(c)),bounces:0};
 sim.projectiles.push(p);RC.stats.rounds++;
 return p;
}
/* Each gunner serves the first of his mounts that has something to fire at (shifting to another takes him EST 4 s). */
function gunsStep(sim     ,c     ,dt     ){
 if(c.state==='SUNK'||c.state==='GONE'||!c.guns.length||c.roe==='hold')return;
 for(const st of c.seats){
  if(st.role!=='gun'||st.id==null||!able(sim,st.id))continue;
  for(const k of st.mounts||[]){const i=c.guns.findIndex((q     )=>q.key===k);if(i>=0)choose(sim,c,i);}
  let gi=-1;
  for(const k of st.mounts||[]){const i=c.guns.findIndex((q     )=>q.key===k);if(i<0)continue;if(gi<0)gi=i;if(c.guns[i].target!=null){gi=i;break;}}
  if(gi<0)continue;
  if(st.at==null)st.at=gi;
  else if(st.at!==gi&&sim.time>=(st.shiftUntil||0)){st.at=gi;st.shiftUntil=sim.time+4;}
  if(sim.time<(st.shiftUntil||0))continue;
  fireGun(sim,c,st.at,sim.unitById(st.id),dt);
 }
}
/* (Pristan 7.10) Nobody's target from the water: a townsman, armed or not, and the unarmed man in a townsman's clothes, by
   the rules the door guns keep (rotors.ts noTarget) and the missions keep on the ground. */
const noTarget=(sim     ,v     )=>sim.scenario==='pristan'&&!!(v.civilian||v.tradeCivilian);
/* Whether a man or a craft may be fired on from this craft by its rules: never a townsman (nor a boat with none but
   townsmen in it); under the weapons hold only a man firing at this craft; on 'return' only men firing, at us or once we
   are in the fight (fired in the last 5 s). Null if not; else whether he is firing, and at us. */
function rules(sim     ,c     ,v     ,isCraft     ){
 if(isCraft?men(v).every(id=>{const m=sim.unitById(id);return !m||noTarget(sim,m);}):noTarget(sim,v))return null;
 const firing=sim.time-(v.shotAt??-1e9)<3,atUs=firing&&(isCraft||v.rcSees===c.id||v.rcAim===c.id);
 if(c.gunsHold&&!atUs)return null;
 if(c.roe==='return'&&!atUs&&!(firing&&sim.time-(c.firedAt??-1e9)<5))return null;
 return{atUs,firing};
}
/* A townsman within 6 m of where a burst is to go, in Pristan: the gun holds (rotors.ts's rule for the door guns). */
function townsmanBy(sim     ,p     ){
 if(sim.scenario!=='pristan')return false;
 for(const m of sim.units)if(m.alive&&!m.editorRemoved&&(m.civilian||m.tradeCivilian)&&Math.abs(m.x-p.x)<6&&Math.abs(m.y-p.y)<6&&Math.hypot(m.x-p.x,m.y-p.y)<6)return true;
 return false;
}
/* What a mount fires at: whoever of the other side the crew sees in its arc and reach, the man firing at the craft first,
   then a gun or a launcher, then the nearest; by the craft's rules (rules). A man firing at it lifts its weapons hold. */
function choose(sim     ,c     ,gi     ){
 const g=c.T.guns[gi],G=GUNS[g.gun],Sg=c.guns[gi];
 if(sim.time<Sg.choose)return;
 Sg.choose=sim.time+.45;Sg.target=null;Sg.craft=false;
 let best     =null,score=-1e9,bestAtUs=false;
 const pick=(v     ,isCraft     )=>{
  const d=Math.hypot(v.x-c.x,v.y-c.y);if(d>G.range||d<3)return;
  if(Math.abs(wrap(DM.atan2(v.y-c.y,v.x-c.x)-c.angle-g.bearing))>g.arc)return;
  const r=rules(sim,c,v,isCraft);if(!r)return;
  const s=(r.atUs?200:0)+(r.firing?100:0)+(isCraft?60:v.weapon==='MG'||v.weapon==='AT'?50:0)-d*.25;
  if(s>score){score=s;best=v;bestAtUs=r.atUs;}
 };
 for(const id of c.sees){const v=sim.unitById(id);if(v&&v.alive)pick(v,false);}
 /* a craft is a threat while there is a man in it who can fight it: not a wreck with its crew dead */
 for(const id of c.seesCraft){const o=sim.rcById(id);if(o&&!gone(o)&&men(o).some(m=>able(sim,m)))pick(o,true);}
 if(best){Sg.target=best.id;Sg.craft=!!best.T;if(!Sg.said){Sg.said=true;say(sim,c,G.label+' firing.');}if(bestAtUs&&c.gunsHold)freeGuns(sim,c,'fired on');}
}
/* One of ours near the line from the gun to its mark, or near the mark, or a craft of ours across it: the gunner holds. */
function ownNear(sim     ,c     ,from     ,to     ){
 const dx=to.x-from.x,dy=to.y-from.y,l2=dx*dx+dy*dy;
 for(const m of sim.units){
  if(!m.alive||m.team!==c.team||m.editorRemoved)continue;
  if(Math.hypot(m.x-to.x,m.y-to.y)<6)return true;
  if(l2<1)continue;
  const t=((m.x-from.x)*dx+(m.y-from.y)*dy)/l2;if(t<=0||t>=1)continue;
  if(Math.hypot(from.x+dx*t-m.x,from.y+dy*t-m.y)<1.5)return true;
 }
 for(const o of sim.riverCraft){
  if(o===c||o.team!==c.team||gone(o)||l2<1)continue;
  const t=((o.x-from.x)*dx+(o.y-from.y)*dy)/l2;if(t<=0||t>=1)continue;
  if(Math.hypot(from.x+dx*t-o.x,from.y+dy*t-o.y)<o.T.len/2+2)return true;
 }
 return false;
}
function fireGun(sim     ,c     ,gi     ,u     ,dt     ){
 const g=c.T.guns[gi],G=GUNS[g.gun],Sg=c.guns[gi],R=c.rng;
 if(!u||Sg.ammo<=0||Sg.target==null)return;
 if(sim.time>=(Sg.until||0)&&sim.time<Sg.next)return;
 const tgt=Sg.craft?sim.rcById(Sg.target):sim.unitById(Sg.target);
 if(!tgt||(Sg.craft?gone(tgt):!tgt.alive)){Sg.target=null;return;}
 const from=toWorld(c,g.at);
 const to={x:tgt.x,y:tgt.y,z:Sg.craft?baseZ(tgt)+tgt.T.aimZ:sim.heightAt(tgt.x,tgt.y)+(tgt.posture==='prone'?.25:.9)};
 if(ownNear(sim,c,from,to)||townsmanBy(sim,to)){Sg.until=Math.min(Sg.until||0,sim.time);Sg.next=sim.time+.3;return;}
 if(sim.time>=Sg.until){Sg.until=sim.time+G.burst[0]+R()*(G.burst[1]-G.burst[0]);Sg.next=Sg.until+G.pause[0]+R()*(G.pause[1]-G.pause[0]);Sg.burstFrom=sim.time;Sg.bursts=(Sg.bursts||0)+1;}
 /* a craft led by its way; the craft's own motion and the gunner's skill in the spread */
 if(Sg.craft){const tof=Math.hypot(to.x-from.x,to.y-from.y)/G.speed;to.x+=tgt.vx*tof;to.y+=tgt.vy*tof;}
 const sk=sim.skill?sim.skill(u,'marksmanship'):.6,spread=G.spread*(1.6-sk*.8)+Math.hypot(c.vx,c.vy)*.0006+(sim.time-c.hitAt<3?.004:0);
 Sg.lay=wrap(DM.atan2(to.y-from.y,to.x-from.x)-c.angle);
 const n=Math.max(1,Math.round(G.rate*dt));
 for(let k=0;k<n&&Sg.ammo>0;k++){const p     =round(sim,c,G,from,to,spread,u.id);Sg.ammo--;Sg.fired++;if(Sg.fired%4===0)p.tracer=true;}
 c.shotAt=sim.time;c.firedAt=sim.time;u.shotAt=sim.time;
 if(sim.effects)sim.effects.push({x:from.x,y:from.y,z:from.z,type:'muzzle',life:.05,max:.05,team:c.team,scale:G.mass>.03?1.6:1.2,owner:u.id});
 if(sim.sound)sim.sound('mg',{x:from.x,y:from.y,team:c.team});
 /* heard: by the other side's men (ai-picture.js hearShot), and by Life's ears in a battle that keeps them */
 if(sim.time>=(Sg.heardAt||0)){Sg.heardAt=sim.time+.5;if(sim.hearShot)sim.hearShot(u,{});if(sim.life&&sim.soundEvent)sim.soundEvent('mg',from.x,from.y,{L1:G.L1,by:u.id});}
}

/* ---- the men aboard, firing from it ---------------------------------------------------------------------------------
   A man in the boat with his rifle fires back from where he sits: at what its crew has in sight on his side of the boat
   (not across his mates; one amidships either way, but not astern over the coxswain), by the craft's rules and its
   weapons hold (rules), never at a townsman; with his own weapon and its rounds, at his aimed pace slowed by the boat (EST
   half as long again), and wider for the boat under him: sat on a tube or a thwart with nothing to rest on (EST half again
   a standing man's error, sim.js laySolution's), the chop she rolls in (EST 6 mrad in a rubber boat or a skiff, 3 in a
   heavier hull) and her way through the water (EST 2.5 mrad more for each metre a second). A paddler who fires is not
   paddling (topSpeed). The coxswain steers, a gunner serves his gun, the lamp's man works the light. Men aboard were off
   the field and fired at nobody: a CRRC under fire took it in silence until it sank. */
const PAX     ={sit:1.5,chop:{crrc:.006,rowing:.006,socr:.003,patrol:.003},way:.0025,pace:1.5,across:.35,choose:.45,firing:2};
function paxStep(sim     ,c     ){
 if(c.state==='SUNK'||c.state==='GONE'||c.roe==='hold'||!c.sees.length&&!c.seesCraft.length)return;
 for(const st of c.seats){
  if(st.id==null||st.role==='cox'||st.role==='gun'||st.role==='light')continue;
  const u=sim.unitById(st.id);
  if(!u||u.dead||u.incapacitated||u.roe==='hold'||u.surrendered||u.pw||u.noFirearm||!u.weapon||u.weapon==='UNARMED')continue;
  paxFire(sim,c,st,u);
 }
}
function paxPick(sim     ,c     ,st     ,u     ,range     ,F     ){
 F.target=null;F.craft=false;
 const side=st.y>.3?1:st.y<-.3?-1:0;
 let best     =null,score=-1e9,atUs=false;
 const pick=(v     ,isCraft     )=>{
  const d=Math.hypot(v.x-c.x,v.y-c.y);if(d>range||d<3)return;
  const rel=wrap(DM.atan2(v.y-c.y,v.x-c.x)-c.angle);
  if(side?side*DM.sin(rel)<-PAX.across:Math.abs(rel)>2.4)return;
  const r=rules(sim,c,v,isCraft);if(!r)return;
  const s=(r.atUs?200:0)+(r.firing?100:0)+(isCraft?60:v.weapon==='MG'||v.weapon==='AT'?50:0)-d*.25;
  if(s>score){score=s;best=v;atUs=r.atUs;}
 };
 for(const id of c.sees){const v=sim.unitById(id);if(v&&v.alive)pick(v,false);}
 for(const id of c.seesCraft){const o=sim.rcById(id);if(o&&!gone(o)&&men(o).some(m=>able(sim,m)))pick(o,true);}
 if(!best)return;
 F.target=best.id;F.craft=!!best.T;
 if(atUs&&c.gunsHold)freeGuns(sim,c,'fired on');
}
function paxFire(sim     ,c     ,st     ,u     ){
 const F=st.fire||(st.fire={next:0,choose:0,target:null,craft:false,left:0});
 if(sim.time<F.next||sim.time<(u.reloadUntil||0))return;
 const spec=sim.weaponSpec?sim.weaponSpec(u):null;if(!spec||!(spec.speed>0))return;
 /* (empty: a fresh magazine; out of them, he stops asking for a while) */
 if(!(u.rounds>0)){if(sim.reloadWeapon)sim.reloadWeapon(u);F.next=sim.time+(u.rounds>0?.5:5);F.left=0;return;}
 if(F.target==null||sim.time>=F.choose){F.choose=sim.time+PAX.choose;paxPick(sim,c,st,u,Math.min(spec.range||400,600),F);}
 if(F.target==null){F.next=sim.time+.25;F.left=0;if(F.fired){F.fired=false;u.intent='Aboard '+c.callsign;}return;}
 const tgt=F.craft?sim.rcById(F.target):sim.unitById(F.target);
 if(!tgt||(F.craft?gone(tgt):!tgt.alive)){F.target=null;return;}
 const R=c.rng,from=toWorld(c,[st.x,st.y,st.z+(st.pose==='stand'?1.4:st.pose==='kneel'?.95:.65)]);
 const to={x:tgt.x,y:tgt.y,z:F.craft?baseZ(tgt)+tgt.T.aimZ:sim.heightAt(tgt.x,tgt.y)+(tgt.posture==='prone'?.4:tgt.posture==='crouch'?.9:1.2)*(sim.bodyK?sim.bodyK(tgt):1)};
 if(F.craft){const tof=Math.hypot(to.x-from.x,to.y-from.y)/spec.speed;to.x+=tgt.vx*tof;to.y+=tgt.vy*tof;}
 if(ownNear(sim,c,from,to)||townsmanBy(sim,to)){F.next=sim.time+.3;F.left=0;return;}
 /* his error: a steady man's (sim.js laySolution: 8 mrad, his fear, his tiredness, his wounds), by his weapon and his
    skill (as the craft's gunners'), sat in the boat; and the boat's */
 const sk=sim.skill?sim.skill(u,'marksmanship'):.5;
 const spread=(.008+(u.suppression||0)*.06+(u.fatigue||0)*.012+(100-(u.hp??100))*.00025)*(spec.spread||1)*PAX.sit*(1.6-sk*.8)
  +(PAX.chop[c.kind]??.004)+Math.hypot(c.vx,c.vy)*PAX.way+(sim.time-(c.hitAt??-99)<3?.004:0);
 const p     =round(sim,c,{speed:spec.speed,mass:spec.mass||.004,drag:spec.drag||0,round:spec.round||null},from,to,spread,u.id);
 p.penetration=spec.penetration||0;p.life=4;
 u.rounds--;RC.stats.paxRounds++;
 /* a burst a round at a time at its cyclic rate; an aimed shot at his pace, slowed by the boat */
 if(spec.burst>1){if(F.left<=0)F.left=spec.burst;F.left--;if(F.left>0){F.next=sim.time+(spec.interval||.08);p.tracer=F.left===1;}else F.next=sim.time+(spec.pause||1)*PAX.pace*(.85+R()*.3);}
 else F.next=sim.time+(spec.pause||spec.interval||.65)*PAX.pace*(.85+R()*.3);
 st.firingUntil=sim.time+PAX.firing;F.fired=true;
 u.shotAt=sim.time;u.intent='Firing from '+c.callsign;u.rcAim=F.craft?tgt.id:null;
 c.firedAt=sim.time;
 /* a suppressed carbine's flash is not seen (stealth.js): the craft is not shown up as firing by it */
 const quiet=!!(spec.suppressed||u.suppressor);
 if(!quiet)c.shotAt=sim.time;
 if(sim.stats)sim.stats.shots++;
 if(sim.effects)sim.effects.push({x:from.x,y:from.y,z:from.z,type:'muzzle',life:spec.muzzleFlash||.09,max:spec.muzzleFlash||.09,team:c.team,scale:spec.flashScale||1,owner:u.id});
 /* heard as the battle hears a man's shot (P.sound: Life's ears and the suppressor's quiet; ai-picture.js hearShot) */
 if(sim.sound)sim.sound(u.weapon==='MG'?'mg':'rifle',u);
 if(sim.hearShot)sim.hearShot(u,spec);
}

/* ---- the men who fire at a craft --------------------------------------------------------------------------------------- */
function groundFire(sim     ){
 for(const u of sim.units){
  if(u.rcSees==null||!u.alive||u.editorRemoved||u.pw||u.zombie||u.surrendered||u.incapacitated||u.vehicle)continue;
  if(u.cooldown>0||u.rounds<=0||sim.time<(u.reactionUntil||0)||u.roe==='hold'||u.rcHoldFire)continue;
  if(u.melee&&u.melee.with!=null||u.treating!=null||u.dragging!=null||u.cuffing||u.manual&&u.order==='hold-fire')continue;
  if(sim.life&&(u.alarm||0)<M.alarmed&&u.team!==0)continue;
  const c=sim.rcById(u.rcSees);if(gone(c)||c.team===u.team)continue;
  const role=u.weapon||u.role,range=M.groundRange[role]??M.groundRange.default,d=Math.hypot(c.x-u.x,c.y-u.y);
  if(d>range)continue;
  /* a man of the other side nearer than the craft, in sight, comes first */
  if(u.seen&&u.seen.length){const t=sim.entity(u.seen[0]);if(t&&dist(u,t)<d*.8)continue;}
  shootAt(sim,u,c,d);
 }
}
/* One shot (or his burst, which the fire modes deal out) at a craft, with the lead he judges: right by his skill, and
   now and then none at all (rotors.ts's rule for a man firing at an aircraft). */
function shootAt(sim     ,u     ,c     ,d     ){
 const spec=sim.weaponSpec?sim.weaponSpec(u):null,speed=spec&&spec.speed||800;
 const ms=sim.skill?sim.skill(u,'marksmanship'):.5;
 const tof=spec&&spec.drag?(DM.exp(spec.drag*d)-1)/(spec.drag*speed):d/speed;
 const t2=Math.floor(sim.time*2),k=hash(u.id,t2,c.serial)<.25*(1-ms)?0:1+(hash(u.id,c.serial,t2+7)-.5)*2*(.6-.5*ms);
 const aim={x:c.x+c.vx*tof*k,y:c.y+c.vy*tof*k,aimZ:baseZ(c)+c.T.aimZ,rc:c.id};
 u.angle=DM.atan2(aim.y-u.y,aim.x-u.x);u.intent='Firing at the '+c.T.label;u.rcAim=c.id;
 RC.stats.groundRounds++;
 sim.shoot(u,aim);
}

/* ---- the rounds: where they meet a craft ---------------------------------------------------------------------------- */
/* Each stretch a round flies asks what it meets: a craft near it is asked part by part in its own frame, and each part and
   man the stretch passes through is handed back as a small mark where it is struck (ballistics.js keeps what each round
   has passed, so never twice). A sight line asks too and is told nothing: the battle's own lines (operations.js sight,
   sight-lines.js's batch) and a craft's own looks (_rcLook) must say what the sight workers say, and they know no craft. */
const baseCandidates=P.collisionCandidates;
/* Whether a stretch is one a craft is asked about at all (a round's, not a line of sight's), and whether it passes near
   enough this craft to be asked about its parts: the wrapper and its quiet test (below) ask the same question here. */
function craftAsked(sim     ,a     ,b     ){
 const L=sim.riverCraft;
 if(!L||!L.length||RC.on!==true||a.z==null||b.z==null)return false;
 if(sim._rcLook===true||a===sim._sightFrom||b===sim._sightTo)return false;
 const F=sim._sightField;return !(F!=null&&F.inBatch===true);
}
const within=(p     ,x     ,y     ,z     )=>p.x>=x[0]&&p.x<=x[1]&&p.y>=y[0]&&p.y<=y[1]&&p.z>=z[0]&&p.z<=z[1];
function craftNear(c     ,a     ,b     ){
 if(c.state==='GONE')return false;
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l2=dx*dx+dy*dy+dz*dz||1;
 const R=c.T.len/2+1.5,bz=baseZ(c)+1;
 const t=clamp(((c.x-a.x)*dx+(c.y-a.y)*dy+(bz-a.z)*dz)/l2,0,1),px=a.x+dx*t-c.x,py=a.y+dy*t-c.y,pz=a.z+dz*t-bz;
 return !(px*px+py*py+pz*pz>R*R+4);
}
P.collisionCandidates=function(a     ,b     ){
 const out=baseCandidates.call(this,a,b);
 if(!craftAsked(this,a,b))return out;
 const L=this.riverCraft;
 for(let i=0;i<L.length;i++){
  const c=L[i];if(!craftNear(c,a,b))continue;
  toLocal(c,a,TA);toLocal(c,b,TB);
  /* (By their own light 7.422) a lamp's line (beams.ts) is not stopped by the box it starts in, the lamp's own or the seat of the
     man who holds it, nor by the one it ends in, the man it lights; whatever else of the craft is in its way does stop it */
  const lamp=this._lampLine===true;
  for(const p of c.T.parts){
   const st=c.parts[p.name];if(st.lost&&p.kind!=='hull'&&p.kind!=='tube')continue;
   if(lamp&&(within(TA,p.x,p.y,p.z)||within(TB,p.x,p.y,p.z)))continue;
   const s=slab(TA,TB,p.x,p.y,p.z);if(s>=0)pushMark(out,c,a,b,s,p.name,null,p.mat);
  }
  for(let k=0;k<c.seats.length;k++){
   const st=c.seats[k];if(st.id==null)continue;
   const box=seatBox(st);if(lamp&&(within(TA,box[0],box[1],box[2])||within(TB,box[0],box[1],box[2])))continue;
   const s=slab(TA,TB,box[0],box[1],box[2]);if(s>=0)pushMark(out,c,a,b,s,'seat',k,'alloy');
  }
 }
 return out;
};
/* Clear sight 7.37.21 (sim-fastpath.js plainCandidates): no craft near the stretch, or a stretch no craft is asked about,
   and nothing is added; it says so. */
P.collisionCandidates.inner=baseCandidates;
P.collisionCandidates.quiet=function(a     ,b     ){
 if(!craftAsked(this,a,b))return true;
 for(const c of this.riverCraft)if(craftNear(c,a,b))return false;
 return true;
};
function pushMark(out     ,c     ,a     ,b     ,t     ,part     ,seat     ,mat     ){
 const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t-.06;
 const o     ={id:'rc:'+c.id+':'+part+(seat!=null?seat:''),x,y,z,w:.12,d:.12,h:.12,material:mat||'alloy',hp:1e9,rcMark:true,rc:c,part,seat};
 /* its box kept on it (battlefield.js worldBox's rule), so nothing reads the ground under a mark in the water */
 o._wb={x,y,z,w:.12,d:.12,h:.12,sx:x,sy:y,sz:z,sh:.12};
 out.push(o);
}
const baseResistance=P.materialResistance;
P.materialResistance=function(o     ,p     ,hit     ){
 if(o&&o.rcMark){
  if(p.rc===o.rc.id)return 0;
  /* a man asking whether his round would carry (operations.js) is told what the part costs, and nothing is done */
  if(!(p.ignored instanceof Set))return partCost(o.rc,o.part,o.seat,p);
  return strike(this,o.rc,o.part,o.seat,p);
 }
 return baseResistance.call(this,o,p,hit);
};
function specOf(c     ,name     ){const L=c.T.parts;for(let i=0;i<L.length;i++)if(L[i].name===name)return L[i];return null;}
/* The question's answer: what the part costs a round. A man aiming at a craft is aiming at the men in it, so a man in his
   seat is no obstacle to the question; plate is, as he could not know of it. */
function partCost(c     ,part     ,seat     ,p     ){
 if(part==='seat')return 0;
 const s=specOf(c,part);return s?s.cost:0;
}
/* A round into a part: what it costs the round, and what it does. */
function strike(sim     ,c     ,part     ,seat     ,p     ){
 const E=Math.max(0,p.energy||0),heavy=(p.mass||0)>.02||p.kind==='rocket'||p.kind==='shell';
 RC.stats.hits++;c.hitsTaken++;c.hitAt=sim.time;
 if(c.gunsHold)freeGuns(sim,c,'hit');
 if(part==='seat'){
  const st=c.seats[seat],u=st&&st.id!=null?sim.unitById(st.id):null;
  /* plate round the SOC-R's crew, and its troop well's panels up to the gunwale */
  const zl=p.z-baseZ(c),plate=st&&st.armour?st.armour:c.T.wellArmour&&zl<c.T.gunwale?c.T.wellArmour:0;
  if(plate&&E<=plate)return E;
  if(u&&!u.dead){
   RC.stats.seatHits++;
   const f=(zl-st.z)/(BODY[st.pose]||.95);
   const q=plate?{...p,energy:E-plate}:p,was=u.dead?2:u.incapacitated?1:0;
   q.hitRegion=f>.85?'brain':f>.55?'chest':f>.35?'abdomen':'legs';
   if(sim.applyProjectileHit)sim.applyProjectileHit(u,q);
   if((u.dead?2:u.incapacitated?1:0)>was)say(sim,c,'A man aboard is hit'+(u.dead?' and killed.':' and down.'));
  }
  return plate+Math.max(0,E-plate)*.6;
 }
 const s=specOf(c,part),st=c.parts[part];if(!s||!st)return 0;
 st.hits++;
 if(s.armour&&E<=s.armour)return E;
 const left=s.armour?E-s.armour:E;
 if(s.kind==='tube'){
  const ch=c.chambers&&c.chambers.find((q     )=>q.name===part);
  if(ch&&!ch.lost){ch.leak+=heavy?M.leak.heavy:p.kind==='fragment'?M.leak.fragment:M.leak.rifle;if(!c.holedSaid){c.holedSaid=true;say(sim,c,'A tube is holed.');}}
 }else if(s.kind==='engine'){
  st.hp-=left*(heavy?1.6:1);
  if(st.hp<=0&&!st.lost){
   st.lost=true;
   const all=c.T.parts.filter((q     )=>q.kind==='engine').every((q     )=>c.parts[q.name].lost);
   if(all){c.engineOut=true;if(c.throttle!=='drift'&&c.throttle!=='paddle')c.throttle=c.T.speed.paddle!=null?'paddle':'drift';say(sim,c,'The engine is hit and stops.');}
   else say(sim,c,'An engine is hit; on the other.');
  }
 }else if(s.kind==='fuel'){
  st.hp-=left;if(st.hp<=0&&!st.lost){st.lost=true;say(sim,c,'The fuel is holed.');}
 }else if(s.kind==='light'){
  st.hp-=left;if(st.hp<=0&&c.light&&!c.light.broken){c.light.broken=true;c.light.on=false;st.lost=true;say(sim,c,'The searchlight is shot out.');}
 }else if(s.kind==='hull'){
  /* a hull is sunk by holes at its waterline, not by rounds through its sides above it: a burst or a heavy round holes
     it; a rifle round's hole is a leak a pump keeps up with (EST: the SOC-R and the launch have pumps, the skiff has a
     bailer) */
  const zl=p.z-baseZ(c);
  st.hp-=left*(p.blast?.5:heavy?.3:c.T.pump?.02:.3)*(zl<.3?1:.15);
  if(st.hp<=0&&!st.lost){st.lost=true;founder(sim,c);}
 }else if(s.kind==='house'||s.kind==='shield')st.hp-=left*.2;
 return s.cost+(s.armour||0);
}
/* A burst near a craft: its parts and its men inside the burst's reach (rotors.ts's rule for an airframe); a hull struck
   by the burst itself is holed as a burst holes one (EST: a rocket or a shell on a launch's side). */
function burstOnCraft(sim     ,p     ){
 const scale=p.blastScale||1,reach=1.5+2.5*scale;
 for(const c of sim.riverCraft){
  if(c.state==='GONE'||p.rc===c.id)continue;
  const l=toLocal(c,{x:p.x,y:p.y,z:p.z??baseZ(c)},TL);
  if(Math.abs(l.x)>c.T.len/2+reach||Math.abs(l.y)>c.T.beam/2+reach||l.z<-reach||l.z>4+reach)continue;
  for(const part of c.T.parts){
   const cx=clamp(l.x,part.x[0],part.x[1]),cy=clamp(l.y,part.y[0],part.y[1]),cz=clamp(l.z,part.z[0],part.z[1]),d=Math.hypot(l.x-cx,l.y-cy,l.z-cz);
   if(d>reach)continue;
   const k=1-d/reach;
   strike(sim,c,part.name,null,{x:p.x,y:p.y,z:p.z,kind:'fragment',blast:true,energy:4000*scale*k*k*(part.kind==='hull'?4:1),mass:.004,owner:p.owner??null});
  }
  for(let i=0;i<c.seats.length;i++){
   const st=c.seats[i];if(st.id==null)continue;
   const d=Math.hypot(l.x-st.x,l.y-st.y,l.z-st.z-.5);
   if(d<reach){const u=sim.unitById(st.id);if(u&&!u.dead&&sim.addWound)sim.addWound(u,d<reach*.4?'chest':'legs',(1-d/reach)*1.4*scale*(st.armour?.5:1),'blast',0,p.owner??null);}
  }
 }
}

/* ---- chambers, swamping, sinking ------------------------------------------------------------------------------------- */
/* Holed at its waterline, it takes water faster than its pump clears it: it settles over a minute or so (EST: a skiff in
   twenty seconds, the launch in a minute, the SOC-R's foam keeps it up a minute and a half), slower and lower as it
   goes; a coxswain with a bank within 80 m runs it in, and on the shallows it settles on the bottom instead of going
   under. */
const FOUNDER     ={rowing:20,crrc:30,patrol:60,socr:90};
function founder(sim     ,c     ){
 if(c.founder||c.state==='SUNK'||c.state==='GONE')return;
 c.founder={at:sim.time,for:FOUNDER[c.kind]||45};
 say(sim,c,'Holed at the waterline: she is settling.');
 if(c.state==='AFLOAT'&&crewOf(sim,c,'cox')){
  let best=null,bd=80;
  for(const L of sim.rcLandings({x0:c.x-80,y0:c.y-80,x1:c.x+80,y1:c.y+80})){if(!boatFits(c,L)&&c.T.len<6)continue;const d=Math.hypot(L.wx-c.x,L.wy-c.y);if(d<bd){bd=d;best=L;}}
  if(best){sim.rcLand(c,best,{throttle:c.T.engine&&!c.engineOut?'half':'paddle'});c.founder.beach=best.key;}
 }
}
function founderStep(sim     ,c     ){
 const F=c.founder;if(!F||c.state==='SUNK'||c.state==='GONE')return;
 const f=clamp((sim.time-F.at)/F.for,0,1);
 c.sink=Math.max(c.sink||0,f*(c.T.draught+.4));
 if(f<1)return;
 if(c.state==='BEACHED'||c.state==='ALONGSIDE'||sim.waterDepth(c.x,c.y)<c.T.draught+.7){if(!F.aground){F.aground=true;c.state=c.state==='ALONGSIDE'?'ALONGSIDE':'BEACHED';c.u=0;c.vx=0;c.vy=0;c.task=null;c.spot=c.spot||null;say(sim,c,'Settled on the bottom in the shallows.');}}
 else sinkCraft(sim,c,'holed');
}
function chambersStep(sim     ,c     ,dt     ){
 if(!c.chambers||c.state==='SUNK'||c.state==='GONE')return;
 let lost=0,port=0,stbd=0;
 for(const ch of c.chambers){
  if(!ch.lost&&ch.leak>0){ch.air=Math.max(0,ch.air-ch.leak*dt);if(ch.air<M.lostAt){ch.lost=true;say(sim,c,'A chamber is gone ('+(ch.side<0?'port':ch.side>0?'starboard':'the bow')+').');}}
  if(ch.lost){lost++;if(ch.side<0)port++;else if(ch.side>0)stbd++;}
 }
 /* it lies lower as it loses air, and lists to the side that has lost most */
 c.sink=lost*.05;c.list=(stbd-port)*.06;
 if(lost>=M.swampAt||port>=3&&stbd>=3)sinkCraft(sim,c,'swamped');
}
/* Gone under: whoever was in it is in the water. */
function sinkCraft(sim     ,c     ,why     ){
 if(c.state==='SUNK')return;
 c.state='SUNK';c.sunkAt=sim.time;c.u=0;c.vx=0;c.vy=0;c.sink=c.kind==='crrc'?.35:c.T.draught+.6;c.task=null;c.why=why;
 if(c.light)c.light.on=false;
 RC.stats.sunk++;
 const ids=men(c);
 ids.forEach((id,i)=>{
  const u=sim.unitById(id);if(!u)return;
  sim.rcLetOff(c,u,{x:c.x+DM.cos(i*2.3+c.angle)*1.6,y:c.y+DM.sin(i*2.3+c.angle)*1.6});
  intoWater(sim,u,c,why);
 });
 for(const id of c.tows){const b=sim.rcById(id);if(b){b.towedBy=null;b.state='AFLOAT';}}
 c.tows=[];
 say(sim,c,(why==='swamped'?'Swamped':'Sunk')+(ids.length?': '+ids.length+' in the water.':'.'));
}
P.rcSink=function(c     ,why     ){if(c)sinkCraft(this,c,why||'sunk');};

/* ---- towing ---------------------------------------------------------------------------------------------------------- */
/* Astern on their lines, one to each quarter (EST 9 m of line); hauled in alongside its quarter while men go across. */
function towStep(sim     ,c     ,dt     ){
 if(!c.tows.length)return;
 c.tows.forEach((id     ,i     )=>{
  const b=sim.rcById(id);if(!b||b.state!=='TOWED')return;
  const along=c.transfer&&c.transfer.to===b.id;
  const off=(i%2?1:-1)*(along?c.T.beam/2+b.T.beam/2+.3:1.4),back=along?c.T.len/4:c.T.len/2+9+b.T.len/2+Math.floor(i/2)*6;
  const tx=c.x-c.ca*back-c.sa*off,ty=c.y-c.sa*back+c.ca*off,k=clamp(dt*2.5,0,1);
  b.vx=(tx-b.x)*k/dt;b.vy=(ty-b.y)*k/dt;b.x+=(tx-b.x)*k;b.y+=(ty-b.y)*k;b.u=Math.hypot(b.vx,b.vy);
  setAngle(b,b.angle+wrap(c.angle-b.angle)*k);
 });
}

/* ---- sound ----------------------------------------------------------------------------------------------------------- */
/* What each craft gives out (5.4's levels, at 1 m): its engine by its throttle (an outboard at full about 80 dB(A) at
   15 m, 103 at 1 m; idling 75), its paddles (45) while they pull; every engine a low-frequency source. */
P.rcSoundSources=function(){
 const out=[];
 for(const c of this.riverCraft||[]){
  if(c.state==='SUNK'||c.state==='GONE')continue;
  const T=c.T,th=c.state==='TOWED'?'drift':c.throttle;
  if(T.engine&&!c.engineOut&&th!=='drift'&&th!=='paddle'&&T.sound[th]!=null)out.push({x:c.x,y:c.y,L1:T.sound[th],low:true,kind:T.engine,craft:c.id,team:c.team,throttle:th});
  else if(th==='paddle'&&T.sound.paddle!=null&&Math.abs(c.u)>.05)out.push({x:c.x,y:c.y,L1:T.sound.paddle,low:false,kind:T.oars?'oars':'paddles',craft:c.id,team:c.team,throttle:th});
 }
 return out;
};

/* ---- the engine's systems ------------------------------------------------------------------------------------------- */
const live=(sim     )=>RC.on===true&&!!sim.riverCraft&&sim.riverCraft.length>0;
if(typeof CinderEngine!=='undefined'){
 CinderEngine.system({
  name:'rc.move',reads:['riverCraft','units','channels'],writes:['riverCraft','units.position'],after:['rotors.fly','manpads.act','trades.move','rotors.rope','body.swim'],
  when:live,
  run(sim     ,dt     ){
   for(const c of sim.riverCraft){move(sim,c,dt);chambersStep(sim,c,dt);founderStep(sim,c);}
   for(const c of sim.riverCraft){towStep(sim,c,dt);if(c.state!=='GONE')menStep(sim,c);}
  }
 });
 CinderEngine.system({
  name:'rc.eyes',reads:['riverCraft','units','light'],writes:['riverCraft','units.memory'],every:.25,after:['rc.move'],
  when:live,run(sim     ,dt     ){eyes(sim,dt);}
 });
 CinderEngine.system({
  name:'rc.guns',reads:['riverCraft','units'],writes:['projectiles','riverCraft','units.aim'],after:['rc.eyes'],
  when:live,run(sim     ,dt     ){for(const c of sim.riverCraft){gunsStep(sim,c,dt);paxStep(sim,c);}}
 });
 CinderEngine.system({
  name:'rc.fire',reads:['riverCraft','units'],writes:['projectiles','units.aim'],every:.1,after:['rc.guns'],
  when:live,run(sim     ){groundFire(sim);}
 });
}

/* ---- hull charges and flooding --------------------------------------------------------------------------------------

   A hull: a K.hull record (build-kit.js: key, deck and deckZ, holds, level), or anything with a footprint {x0, y0, x1,
   y1}. What is read of it, each with a fallback from the ground: deckZ (else the highest top over the footprint); level
   (else the river beside it); depth (keel to deck, or keelZ; else its freeboard and a laden river barge's 2 m of draught,
   an empty one's 0.8); holds (the compartments along its length, else three equal ones); cargo (else whatever inside
   its footprint has ammoKg); laden (else whether it has cargo). Its waterplane is its footprint. Everything standing
   over it (its sides, coamings and wheelhouse, its cargo, whatever is on its deck) goes down with it. */
function hullState(sim     ,h     ){
 const H=sim.rcHulls||(sim.rcHulls=[]);
 const hid=h.id??h.key;
 for(const q of H)if(q.ref===h||hid!=null&&q.id===hid)return q;
 const x0=Math.min(h.x0,h.x1),x1=Math.max(h.x0,h.x1),y0=Math.min(h.y0,h.y1),y1=Math.max(h.y0,h.y1);
 const along=x1-x0>=y1-y0?'x':'y',L=along==='x'?x1-x0:y1-y0,B=along==='x'?y1-y0:x1-x0,cx=(x0+x1)/2,cy=(y0+y1)/2;
 const g=sim.duelGround,inside=(t     )=>t.x0>=x0-.01&&t.x1<=x1+.01&&t.y0>=y0-.01&&t.y1<=y1+.01;
 const tops=g&&g.tops?g.tops.filter(inside):[];
 const deck=h.deckZ??(typeof h.deck==='number'?h.deck:h.deck&&h.deck.z)??(tops.length?Math.max(...tops.map((t     )=>t.z)):sim.heightAt(cx,cy));
 const level=h.level??(along==='x'?waterLevel(sim,cx,y0-2)??waterLevel(sim,cx,y1+2):waterLevel(sim,x0-2,cy)??waterLevel(sim,x1+2,cy))??deck-1;
 const ids=(v     )=>(v||[]).map((o     )=>typeof o==='object'?o:sim.objects[o]).filter(Boolean);
 const inFoot=(o     )=>o.x>=x0&&o.x<=x1&&o.y>=y0&&o.y<=y1;
 const objects=sim.objects.filter((o     )=>o&&!o.vehicle&&inFoot(o));
 for(const o of ids(h.objects))if(!objects.includes(o))objects.push(o);
 const cargo=h.cargo?ids(h.cargo):objects.filter((o     )=>o.ammoKg>0);
 const laden=h.laden??cargo.length>0,free=deck-level;
 const depth=h.depth??(h.keelZ!=null?deck-h.keelZ:free+(laden?M.draught.laden:M.draught.empty));
 const bed=S.prototype.terrainHeightAt?S.prototype.terrainHeightAt.call(sim,cx,cy):level-4.5;
 const holds=h.holds&&h.holds.length?h.holds.map((q     )=>q.top||q):[0,1,2].map(i=>along==='x'?{x0:x0+L*i/3,x1:x0+L*(i+1)/3,y0,y1}:{x0,x1,y0:y0+L*i/3,y1:y0+L*(i+1)/3});
 const s     ={ref:h,id:hid??'hull'+(H.length+1),label:h.label||'the barge',x0,y0,x1,y1,along,L,B,cx,cy,deck,level,depth,bed,free,
  draught0:depth-free,perm:laden?M.perm.laden:M.perm.empty,
  comps:holds.map((q     )=>{const a=along==='x'?Math.min(q.x0,q.x1):Math.min(q.y0,q.y1),b=along==='x'?Math.max(q.x0,q.x1):Math.max(q.y0,q.y1);return{a,b,len:b-a,water:0,holes:[]};}),
  water:0,draught:0,list:0,listSide:0,awashAt:null,sunkAt:null,goneAt:null,chargeAt:null,objects,cargo,tops,log:[],secondaries:[]};
 s.draught=s.draught0;
 /* its reserve of buoyancy: the water it can take before its deck is at the waterline */
 s.reserve=free*L*B;
 H.push(s);
 for(const o of cargo)cargoOf(sim,o,s);
 return s;
}
P.rcHull=function(h     ){return h?hullState(this,h):null;};
/* `at` a point on (or by) the hull's side, `delay` seconds on its fuse, `kg` of plastic explosive. `opts`: by (the man
   who placed it), depth (below the waterline: EST 1 m, about as deep as a swimmer works under a hull's turn), side.
   Returns the charge. */
P.hullCharge=function(hull     ,at     ,delay     ,kg     ,opts     ){
 if(RC.on!==true||!hull||!at)return null;
 opts=opts||{};
 const s=hullState(this,hull);
 /* onto the nearer side, along it where it was put */
 let x=clamp(at.x,s.x0,s.x1),y=clamp(at.y,s.y0,s.y1),side;
 if(s.along==='x'){side=Math.abs(y-s.y0)<Math.abs(y-s.y1)?-1:1;y=side<0?s.y0:s.y1;}else{side=Math.abs(x-s.x0)<Math.abs(x-s.x1)?-1:1;x=side<0?s.x0:s.x1;}
 const C=this.hullCharges||(this.hullCharges=[]),by=opts.by!=null?(typeof opts.by==='object'?opts.by:this.unitById(opts.by)):null;
 const ch={id:'hc'+(C.length+1),hull:s.id,x,y,side:opts.side??side,depth:clamp(opts.depth??1,.2,Math.max(.25,s.draught0-.1)),kg:Math.max(.1,+kg||1),
  placedAt:this.time,fireAt:this.time+Math.max(0,+delay||0),by:by?by.id:null,team:by?by.team:opts.team??0,done:false};
 C.push(ch);RC.stats.charges++;
 if(!this.rcCargo)cargoIndex(this);
 const face=s.along==='x'?(ch.side<0?'north':'south'):(ch.side<0?'west':'east');
 hullSay(this,s,ch.kg+' kg on the '+face+' side, '+ch.depth.toFixed(1)+' m down, '+Math.round(+delay||0)+' s on the fuse.');
 return ch;
};
function hullSay(sim     ,s     ,text     ){s.log.unshift({t:Math.round(sim.time),text});if(s.log.length>24)s.log.length=24;if(sim.log)sim.log('RIVER / '+s.label,text);}
function fireCharge(sim     ,ch     ){
 ch.done=true;ch.firedAt=sim.time;
 const s=(sim.rcHulls||[]).find((q     )=>q.id===ch.hull);if(!s)return;
 const tnt=ch.kg*M.pe,k=Math.min(6,Math.pow(tnt*M.tamp/.8,1/2.2));
 if(s.chargeAt==null)s.chargeAt=sim.time;
 if(sim.blast)sim.blast({x:ch.x,y:ch.y,z:s.level+.2,owner:ch.by,team:ch.team,blastScale:k,fragments:4,kind:'demolition',hullCharge:ch.id});
 /* the hole, in the hold it is beside (half in each across a bulkhead within 1.2 m) */
 const r=M.hole*Math.cbrt(tnt),A=Math.PI*r*r,u=s.along==='x'?ch.x:ch.y,zh=s.draught0-ch.depth;
 let ci=s.comps.findIndex((q     )=>u>=q.a-.01&&u<=q.b+.01);if(ci<0)ci=0;
 const add=(i     ,f     )=>{if(i>=0&&i<s.comps.length)s.comps[i].holes.push({A:A*f,z:zh,side:ch.side,charge:ch.id});};
 const q=s.comps[ci];
 if(u-q.a<1.2&&ci>0){add(ci,.5);add(ci-1,.5);}else if(q.b-u<1.2&&ci<s.comps.length-1){add(ci,.5);add(ci+1,.5);}else add(ci,1);
 s.listSide=ch.side;
 hullSay(sim,s,'The charge goes off: a hole of about '+A.toFixed(2)+' m² '+ch.depth.toFixed(1)+' m below the waterline.');
 /* the shock through the water, at the men in it */
 const rk=M.shockKill*Math.cbrt(tnt),rh=M.shockHurt*Math.cbrt(tnt);
 for(const v of sim.units){
  if(!v.alive||v.editorRemoved||sim.waterDepth(v.x,v.y)<1.1)continue;
  const d=Math.hypot(v.x-ch.x,v.y-ch.y);if(d>rh)continue;
  if(sim.addWound)sim.addWound(v,'chest',d<rk?1.6:1.1*(1-(d-rk)/(rh-rk)),'blast',0,ch.by);
 }
 /* the crates against the plate take the charge itself, not its tamped air blast */
 cargoBlast(sim,{x:ch.x,y:ch.y,blastScale:Math.min(6,Math.pow(tnt/.8,1/2.2))});
}
/* The water coming in: through each hole as an orifice under its head (the river outside over the hole, less the water
   already inside over it); the draught by the water's weight over the waterplane (a box barge); the list as it fills;
   awash when the deck reaches the river; then the open holds over their coamings. */
function flood(sim     ,s     ,dt     ){
 if(s.goneAt!=null)return;
 for(const q of s.comps){
  if(!q.holes.length)continue;
  const area=q.len*s.B*s.perm,inside=q.water/area;
  let Q=0;
  for(const h of q.holes){const head=s.draught-Math.max(h.z,inside);if(head>0)Q+=M.cd*h.A*Math.sqrt(2*9.81*head);}
  q.water=Math.min(area*s.depth,q.water+Q*dt);
 }
 s.water=s.comps.reduce((a     ,q     )=>a+q.water,0);
 s.draught=Math.min(s.depth+.5,s.draught0+s.water/(s.L*s.B));
 s.list=s.listSide*M.list*Math.pow(clamp(s.water/Math.max(1,s.reserve),0,1),1.5);
 /* awash when its low edge is at the river: the draught, and what the list puts that edge down by */
 if(s.awashAt==null&&s.draught+s.B/2*Math.abs(Math.sin(s.list))>=s.depth){s.awashAt=sim.time;hullSay(sim,s,'Its deck is awash, '+Math.round(sim.time-s.chargeAt)+' s after the charge.');}
 if(s.awashAt!=null&&s.sunkAt==null&&sim.time-s.awashAt>=M.sinkAfter)goDown(sim,s);
}
/* Down, in one change of its deck: every top over its footprint lowered by the same drop, onto the bed; a new
   sim.duelGround (the sight workers compare it by identity), by the kit's own K.retop where there is one (which seats
   what stands there afresh, tells the grid, and tells the page by sim.deckSerial and sim.deckDirty), else here; whoever
   was on it in the water. */
function goDown(sim     ,s     ){
 s.sunkAt=sim.time;
 const newDeck=Math.min(s.deck,s.bed+s.depth),drop=s.deck-newDeck;
 s.drop=drop;s.deckNow=newDeck;s.resting=newDeck>s.level;
 const on=[];
 for(const v of sim.units)if(v.alive&&!v.editorRemoved&&v.x>=s.x0&&v.x<=s.x1&&v.y>=s.y0&&v.y<=s.y1)on.push(v);
 const g=sim.duelGround,K=S.buildKit;
 const inside=(t     )=>t.x0>=s.x0-.01&&t.x1<=s.x1+.01&&t.y0>=s.y0-.01&&t.y1<=s.y1+.01;
 if(g&&g.tops&&drop>0){
  if(K&&K.retop)K.retop(sim,g.tops.filter(inside).map((t     )=>({top:t,z:t.z-drop})));
  else{
   sim.duelGround={...g,tops:g.tops.map((t     )=>inside(t)?{...t,z:t.z-drop,sunk:s.id}:t)};
   if(S.duelGroundOn&&!Object.prototype.hasOwnProperty.call(sim,'heightAt'))S.duelGroundOn(sim);
  }
  sim.duelGroundSerial=(sim.duelGroundSerial||0)+1;
 }
 /* everything that stood over it seated on the ground as it now is, and the grid told (K.retop has done this for what
    stands on the tops it changed; this is what stands anywhere over the footprint, and costs nothing twice) */
 if(sim.seatObject)for(const o of s.objects)if(o._sc!==undefined)sim.seatObject(o);
 sim._rcLandings=null;
 if(sim.gridEdit)sim.gridEdit('sink',s.x0,s.y0,s.x1,s.y1);
 let wet=0;
 for(const v of on)if(sim.waterDepth(v.x,v.y)>1.1){intoWater(sim,v,null,'the barge went down');wet++;}
 s.goneAt=sim.time;
 (sim.rcSunk||(sim.rcSunk=[])).push({hull:s.id,t:sim.time,x0:s.x0,y0:s.y0,x1:s.x1,y1:s.y1,serial:sim.duelGroundSerial||0});
 hullSay(sim,s,'Gone down'+(s.resting?', aground with its deck still dry':' onto the bed, its deck '+(s.level-newDeck).toFixed(1)+' m under')+', '+Math.round(sim.time-s.chargeAt)+' s after the charge'+(wet?'; '+wet+' who were on it are in the water.':on.length?'; '+on.length+' on it, standing in the shallows of its deck.':'.'));
}

/* ---- the cargo ------------------------------------------------------------------------------------------------------- */
function cargoIndex(sim     ){
 const C=sim.rcCargo={list:[],byId:new Map(),live:0};
 for(const o of sim.objects)if(o&&o.ammoKg>0)cargoOf(sim,o,null);
 return C;
}
function cargoOf(sim     ,o     ,s     ){
 const C=sim.rcCargo||cargoIndex(sim);
 let k=C.byId.get(o);
 if(!k){k={o,kg:o.ammoKg,state:'ok',hull:s?s.id:null,catchAt:null,cookAt:null,wet:false};C.byId.set(o,k);C.list.push(k);}
 else if(s&&!k.hull)k.hull=s.id;
 return k;
}
function cargoRng(sim     ){return sim._rcCargoRng||(sim._rcCargoRng=stream(seedOf(sim)*131+977));}
/* A crate caught: it burns, and cooks off some minutes on. */
function catchCrate(sim     ,k     ,why     ,soon      ){
 if(k.state!=='ok'||k.wet)return;
 const R=cargoRng(sim);
 k.state='burning';k.catchAt=sim.time;k.why=why;sim.rcCargo.live++;
 k.cookAt=sim.time+(soon?.1+R()*.4:M.cook[0]+R()*(M.cook[1]-M.cook[0]));
 if(!soon&&sim.startFire){const f=sim.startFire(k.o.x,k.o.y,null,'ammunition burning');if(f){f.intensity=.4;k.fire=f.id;}}
}
/* A crate going up: part of it high order, a burst of its own; the crate gone. */
function cookOff(sim     ,k     ){
 const R=cargoRng(sim);
 k.state='gone';k.goneAt=sim.time;sim.rcCargo.live=Math.max(0,sim.rcCargo.live-1);
 const tnt=k.kg*M.filler*(M.highOrder[0]+R()*(M.highOrder[1]-M.highOrder[0])),scale=Math.min(6,Math.pow(Math.max(.05,tnt)/.8,1/2.2));
 RC.stats.cookoffs++;
 const s=k.hull?(sim.rcHulls||[]).find((q     )=>q.id===k.hull):null;
 if(s)s.secondaries.push({t:sim.time,kg:+tnt.toFixed(1)});
 if(sim.log)sim.log('RIVER',(s?s.label+': ':'')+'ammunition goes up ('+tnt.toFixed(1)+' kg).');
 k.o.hp=0;if(sim.gridEdit)sim.gridEdit('cookoff',k.o.x-k.o.w/2,k.o.y-k.o.d/2,k.o.x+k.o.w/2,k.o.y+k.o.d/2);
 if(sim.blast)sim.blast({x:k.o.x,y:k.o.y,z:sim.heightAt(k.o.x,k.o.y)+.5,owner:null,team:-1,blastScale:scale,kind:'demolition',cookoff:true});
 cargoBlast(sim,{x:k.o.x,y:k.o.y,blastScale:scale});
}
/* A burst near crates: within its reach a crate catches (likelier the nearer); close enough, it goes up with it. */
function cargoBlast(sim     ,p     ){
 const C=sim.rcCargo;if(!C||!C.list.length)return;
 const k=p.blastScale||1,reach=M.ignite+M.igniteK*k,sym=M.sympathetic*Math.cbrt(.8*Math.pow(k,2.2)),R=cargoRng(sim);
 for(const q of C.list){
  if(q.state!=='ok'||q.wet)continue;
  const d=Math.hypot(q.o.x-p.x,q.o.y-p.y);if(d>reach)continue;
  if(d<sym)catchCrate(sim,q,'set off with the burst beside it',true);
  else if(R()<.9*(1-d/reach))catchCrate(sim,q,'a burst');
 }
}
/* Each quarter second: fuses, flooding, crates catching from fires, water putting them out, crates going up. */
function hullsStep(sim     ,dt     ){
 for(const ch of sim.hullCharges||[])if(!ch.done&&sim.time>=ch.fireAt)fireCharge(sim,ch);
 for(const s of sim.rcHulls||[])if(s.comps.some((q     )=>q.holes.length))flood(sim,s,dt);
 const C=sim.rcCargo;if(!C)return;
 const R=cargoRng(sim);
 for(const k of C.list){
  if(k.state==='gone'||k.wet)continue;
  const s=k.hull?(sim.rcHulls||[]).find((q     )=>q.id===k.hull):null;
  if(s){
   let wet=false;
   const base=k.o._z0??s.deck-1;
   if(s.goneAt!=null)wet=base<s.level-.2;
   else{const u=s.along==='x'?k.o.x:k.o.y,q=s.comps.find((c     )=>u>=c.a&&u<=c.b);if(q&&q.water>0)wet=q.water/(q.len*s.B*s.perm)>base-(s.deck-s.depth)+.2;}
   if(wet){k.wet=true;if(k.state==='burning'){k.state='ok';C.live=Math.max(0,C.live-1);k.out=sim.time;}continue;}
  }
  if(k.state==='ok'&&sim.fires&&sim.fires.length)for(const f of sim.fires)if(f.intensity>.05&&Math.hypot(f.x-k.o.x,f.y-k.o.y)<M.fireReach&&R()<M.fireRate*f.intensity*dt){catchCrate(sim,k,'the fire');break;}
  if(k.state==='burning'&&sim.time>=k.cookAt)cookOff(sim,k);
 }
}
if(typeof CinderEngine!=='undefined')CinderEngine.system({
 name:'rc.hull',reads:['hullCharges','rcHulls','objects','fires','duelGround'],writes:['rcHulls','objects','duelGround','projectiles'],every:.25,after:['rc.fire','jtac.work'],
 when:(sim     )=>RC.on===true&&(!!sim.hullCharges&&sim.hullCharges.length>0||!!sim.rcCargo&&sim.rcCargo.live>0),
 run(sim     ,dt     ){hullsStep(sim,dt);}
});

/* A burst: what it does to the craft in its reach and, in a Pristan battle or once a charge is set, to the crates it
   reaches. Off, or with neither, the burst is the burst it was. */
const baseBlast=P.blast;
P.blast=function(p     ){
 const r=baseBlast.apply(this,arguments);
 if(RC.on===true&&p&&p.x!=null&&!p.cosmetic){
  if(this.riverCraft&&this.riverCraft.length)burstOnCraft(this,p);
  if(!p.cookoff&&!p.hullCharge){
   if(this.rcCargo===undefined&&this.scenario==='pristan')cargoIndex(this);
   if(this.rcCargo)cargoBlast(this,p);
  }
 }
 return r;
};

/* ---- what the panel and the debrief read ---------------------------------------------------------------------------- */
P.rcReport=function(){
 return(this.riverCraft||[]).map((c     )=>({id:c.id,callsign:c.callsign,kind:c.kind,team:c.team,state:c.state,throttle:c.throttle,x:+c.x.toFixed(1),y:+c.y.toFixed(1),
  speed:+Math.hypot(c.vx,c.vy).toFixed(2),aboard:men(c).length,hits:c.hitsTaken,engine:!c.engineOut,
  chambersLost:c.chambers?c.chambers.filter((q     )=>q.lost).length:null,sees:c.sees.length+c.seesCraft.length,
  seenBy:Object.keys(c.seenBy).map(k=>({team:+k,first:c.seenBy[k].first,last:c.seenBy[k].t})),log:c.log.slice(0,4)}));
};
P.rcHullReport=function(){
 return(this.rcHulls||[]).map((s     )=>({id:s.id,label:s.label,water:+s.water.toFixed(1),reserve:+s.reserve.toFixed(1),draught:+s.draught.toFixed(2),depth:+s.depth.toFixed(2),
  list:+(s.list*180/Math.PI).toFixed(1),chargeAt:s.chargeAt,awashAt:s.awashAt,sunkAt:s.sunkAt,toAwash:s.awashAt!=null&&s.chargeAt!=null?s.awashAt-s.chargeAt:null,
  resting:!!s.resting,secondaries:s.secondaries.length,log:s.log.slice(0,6)}));
};
})();
