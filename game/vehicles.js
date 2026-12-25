/* GENERATED from src/vehicles.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Vehicle classes 1.2 — five fictional vehicles, built to real proportions.

   Everything that used to be one hardcoded 4.6 m box with an MG now comes from a class: hull
   size, plate thickness, crew stations, armament, road speed, turret traverse rate and how
   wide a gap it needs to drive through.

   Naming. Guns here are named for the historical pieces they echo, and those were named for
   birds of prey — a falconet was a light gun, a culverin a long heavy one. The light carrier
   that has carried the falconet since 0.4 is the Kestrel. The tank is the Basilisk, after the
   16th-century bronze siege gun of that name. The wheeled utility vehicle is the Mule, the
   wheeled gun truck the Jackal and the reconnaissance vehicle the Merlin.

   None of these is a real vehicle and none is claiming to be. The dimensions, masses and plate
   values sit in the band real vehicles of that type occupy, because a model whose numbers are
   in the wrong decade behaves wrongly for reasons that are hard to see.

   SECONDARY ARMAMENT. Every fighting vehicle here now carries a machine gun as well as its main
   gun — see `mounts.js`. A tank with only a 120 mm has a four-second loading cycle and a gunner
   who prefers armour, so five riflemen at thirty metres were something it either ignored or
   spent main-gun ammunition on one round at a time. A coaxial gun is the answer real crews use
   and it changes what infantry can do to armour in the open. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const step=P.step,shoot=P.shoot;
// Seconds a gunner keeps tracking a contact after losing sight of it.
const HOLD=5;
/* (To scale 7.153) THE MULE'S CAB, measured once, here, for everything that uses it: its seats (below, and aboard.ts), its
   doors (doors.ts), its men's eyes (vision.ts, from their seats), the way a man gets in (doorway.ts) and its look
   (gl-vehicles.ts). In the hull's axes from its datum (m; x forward, z up): its floor under its men's feet; their hips sat
   on its seats; its roof's underside and its skin; the beltline under its windows; its doors' sill and the head of their
   opening, and the foot and head of the door leaves; the length of the hull the roof covers (its back wall to the
   windscreen's head). EST, to a HMMWV's: the roof's top 1.88 m over the ground (the class's box is 1.9 m), a seated man of
   1.78 m in his helmet 9 cm under it, the doorway 1.16 m high. The Mule had been drawn under a roof at 1.57 m with doorways
   0.88 m high, its seats on a floor 0.45 m up: a seated man's helmet went 6 cm through his roof. (Room aboard) Its seats'
   backs recline 0.26 rad (15 degrees, a military seat's: EST), and a man sat in one has his pack on his lap (stow). */
const MULE_CAB={floor:.5,hip:.86,roof:1.82,skin:.06,belt:1.25,sill:.62,top:1.78,leaf:[.62,1.8],x:[-.95,1.0],recline:.26,reclineFront:.2,stow:'lap'};
/* (Room aboard) ITS CARGO DECK behind the cab, measured once as its cab is: the length and breadth of it and its top (m, the
   hull's axes). Its two riders sit on its edges (seatAt below: their hips 0.1 m over it), its gun's spare belt boxes are
   lashed on it (stow.ts) and its look draws it (gl-vehicles.ts). The battle had no deck: what rode on a Mule rested on its
   roof line, 1.4 m up, a quarter of a metre over the deck drawn under it. */
/* (Side on 7.176) sit: a man's hips over the deck he sits on its edge, his round bottom (kit.ts S.trunkOf: the standard man's
   seat 0.127 m under his hips) 1 cm into the mat as before, where the old figure's 0.11 had them 0.1 over it */
const MULE_DECK={x:[-2.42,-.98],y:[-1.0,1.0],z:1.15,sit:.117};
/* (Room aboard) ITS SHAPE AS A LOOSE THING MEETS IT (things.ts: a load that slides, a box that comes loose), boxes in the
   hull's axes [x0, x1, y0, y1, z0, z1, surface, part]: the cab to its roof's top, the bonnet, the deck and its tailgate's
   lip. A thing had met the class's whole box, so one on the deck lay inside the hull and was pushed out onto its roof. */
const MULE_BODY=[[-.95,1.12,-1.03,1.03,.45,MULE_CAB.roof+MULE_CAB.skin,'steel','cab'],[1.12,2.45,-.95,.95,.55,1.1,'steel','bonnet'],
 [-2.45,-.95,-1.04,1.04,.45,MULE_DECK.z,'steel','deck'],[-2.45,-2.39,-1.0,1.0,MULE_DECK.z,1.17,'steel','tailgate']];

const CLASSES     ={
 /* Light tracked carrier, roughly M113-sized, now with the autocannon it should always have
    had. Aluminium-era protection: proof against small arms from any angle, proof against
    nothing else. */
 carrier:{
  key:'carrier',name:'Kestrel',role:'Tracked armoured carrier',
  /* (As dark as it is 7.421) what its gunner's sight sees by in the dark: heat (vision.ts nightEye). Every fighting vehicle with a
     turret gun has a thermal channel in it, as such vehicles have had since the 1980s; a ring gunner has his own eyes. */
  night:'heat',
  w:4.6,d:2.6,h:2.05,mass:14.5,
  navRadius:1.6,speed:2.6,
  guns:['falconet30'],
  /* A coaxial 7.62 beside the 30 mm, and the commander's cupola gun on top of it. The cupola
     gunner is standing up out of his hatch: he covers the angles the turret has not reached,
     and he is the most exposed man on the battlefield while he does it. */
  mounts:[
   {kind:'coax',gun:'m240b',station:'Gunner',label:'Coaxial 7.62',x:1.1,y:.35,z:1.75},
   {kind:'pintle',gun:'m240b',station:'Commander',label:"Commander's cupola gun",x:-.2,y:-.6,z:2.35}
  ],
  stations:['Commander','Gunner','Driver'],
  armor:{front:.048,side:.024,rear:.017,top:.011,turret:.030,running:.018,exposed:.008},
  traverse:1.45,          // rad/s: a light powered turret comes round quickly
  muzzleZ:2.2,turretZ:1.62,turretW:2.5,turretD:1.8,turretH:.45,barrel:2.3,barrelWidth:3,
  hullColor:'#89927a',turretColor:'#a0a38a',trackColor:'#303c38',label:'▰ KESTREL'
 },
 /* Main battle tank. Hull dimensions and mass in the Leopard 2 / M1 band; the gun overhangs
    the hull by about two metres and is drawn, but only the hull collides. */
 tank:{
  key:'tank',name:'Basilisk',role:'Main battle tank',night:'heat',
  /* (Real sides 7.239) its driver on the hull's middle line under the gun, as an M1's (boarding.js hatchOf) */
  hatchAt:{Driver:{turret:0,x:.36,y:0}},
  /* (Head out 7.277) its bustle's stowage rack, as the drawing draws it (gl-world.ts): from x[0] to x[1] behind the turret's
     middle, y either side, z over the turret's foot (m). Turned round, it comes over the driver's hatch at his head's
     height: gunlay.ts THE TRAVERSE INTERLOCK */
  rack:{x:[-2.62,-2.12],y:1.12,z:[.2,.62]},
  w:7.6,d:3.6,h:2.45,mass:62,
  navRadius:1.85,speed:2.2,
  guns:['culverin120'],
  /* Coax beside the main gun, and the loader's gun on the roof. A tank's coax is what it kills
     infantry with; the 120 mm is for the things that can kill it back. */
  mounts:[
   {kind:'coax',gun:'m240b',station:'Gunner',label:'Coaxial 7.62',x:2.0,y:.4,z:2.0},
   {kind:'pintle',gun:'m240b',station:'Loader',label:"Loader's roof gun",x:-.4,y:-.9,z:2.75}
  ],
  stations:['Commander','Gunner','Loader','Driver'],
  /* Frontal protection is composite-era: a shoulder-fired HEAT warhead does not get through
     the glacis or the mantlet, which is the entire point of a tank and the entire reason to
     flank one. The sides and rear are ordinary steel and are not proof against anything. */
  armor:{front:.60,side:.11,rear:.05,top:.045,turret:.70,running:.035,exposed:.02},
  traverse:.63,           // rad/s ≈ 36°/s, a hydraulic main-gun turret
  muzzleZ:2.45,turretZ:1.95,turretW:4.2,turretD:2.9,turretH:.72,barrel:5.6,barrelWidth:5,
  hullColor:'#6f7a66',turretColor:'#7d8672',trackColor:'#2a332f',label:'◤ BASILISK'
 },

 /* Wheeled utility vehicle in the HMMWV band. This is not an armoured vehicle and the model is
    emphatic about that: the body is sheet steel and glass, it stops nothing, and everything
    inside it is a person rather than a crew station behind a plate. A rifle round goes through
    one side and out the other, and what it does on the way is decided by who was sitting in the
    seats it passed through. See `occupants.js`.

    It exists because everything in this simulation arrived either on foot or in a tracked box.
    A vehicle that is fast on a road, useless off it, carries four men and a gun, and dies to
    anything at all is a completely different set of decisions. */
 utility:{
  key:'utility',name:'Mule',role:'Wheeled utility vehicle',
  w:4.9,d:2.2,h:1.9,mass:2.6,
  navRadius:1.35,speed:4.4,           // fast on a road and it is the whole reason to use one
  wheeled:true,offRoad:.55,           // and it loses nearly half of that off one
  guns:[],                            // no main armament: the gun IS the ring mount
  mounts:[{kind:'pintle',gun:'m2hb',station:'Gunner',label:'Ring-mount .50',x:-.1,y:0,z:2.2}],
  stations:['Driver','Commander','Gunner'],
  /* (Aboard 7.37.16) its two in front sit in the cab where its seats are (gl-vehicles.js: the glasshouse from 0.95 m
     behind its middle to 1.0 m ahead), on its seats (To scale 7.153: its cab, MULE_CAB), so their heads are under its
     roof; they sat under its windscreen */
  /* (Real sides 7.239) the driver on the left, as an HMMWV's (boarding.js driveSide); he had sat on the right */
  crewAt:{Driver:[.45,-.5],Commander:[.45,.5]},cab:MULE_CAB,cabFloor:MULE_CAB.floor,deck:MULE_DECK,thingBody:MULE_BODY,
  /* (Room aboard) where its driver's rifle rides while he drives: upright in the rack on the tunnel's side by his seat (its butt
     on the floor, then its muzzle: m, the hull's axes), as such vehicles carry their crews' rifles between the front seats */
  rack:{Driver:[.62,-.21,MULE_CAB.floor+.06,.56,-.21,MULE_CAB.floor+.9]},
  /* Seats. The four men who are not the gunner are passengers, not crew stations, and they are
     hit as people. */
  seats:4,
  /* (Mount up 7.150) WHERE ITS PASSENGERS SIT, [x, y, hips, facing, feet] in the hull's axes (x forward, y right, z up, m;
     facing rad from its nose toward its right): two on the back seat of its cab behind the front pair, facing forward,
     their feet on its floor (its cab's), in by the rear doors; two on its cargo deck behind the cab, sat on its edge at 1.15
     m facing out over their own side with their legs over it, as men ride a flat bed. They had sat facing each other across
     the cab's back, and the deck's two under the deck's own floor. (No clipping 7.155: the deck's riders' hips 0.1 m over
     its top, 1.15 m, where a sitting man's are; they were 0.05 m over it, sunk in it.) */
  /* (No clipping 7.155: the deck's riders sat at its edge, 0.1 m in from it, their legs down clear of the mudguards outside;
     0.66 m out, their shins hung through the mudguards) */
  /* (No clipping 7.155: the back seat's two 0.52 m out, clear of the gunner who stands between them on his platform and of
     their doors' trim; at 0.45 their shoulders were in his legs) */
  seatAt:[[-.55,-.52,MULE_CAB.hip,0,MULE_CAB.floor,MULE_CAB.recline,'lap'],[-.55,.52,MULE_CAB.hip,0,MULE_CAB.floor,MULE_CAB.recline,'lap'],[-1.75,-.92,MULE_DECK.z+MULE_DECK.sit,-Math.PI/2,.86,0,null],[-1.75,.92,MULE_DECK.z+MULE_DECK.sit,Math.PI/2,.86,0,null]],
  /* "Armour" in the sense that there is metal in the way. A 7.62 ball round beats every face of
     this vehicle at any sane range, which is what `occupants.js` is for. */
  armor:{front:.006,side:.004,rear:.004,top:.003,turret:.005,running:.003,exposed:.002},
  traverse:2.6,
  /* (To scale 7.153) its ring on its roof (MULE_CAB: it was at 1.55 m, on the roof it was drawn under) */
  muzzleZ:2.2,turretZ:MULE_CAB.roof+MULE_CAB.skin,turretW:1.1,turretD:1.1,turretH:.3,barrel:1.4,barrelWidth:2,
  hullColor:'#8d8a6f',turretColor:'#9a976f',trackColor:'#39382f',label:'▭ MULE'
 },

 /* Gun truck. The same wheelbase with the doors taken off, a heavier weapon on the ring and
    more of them: an open vehicle that trades every scrap of protection for the ability to put
    an automatic grenade launcher wherever it is needed in ninety seconds. */
 guntruck:{
  key:'guntruck',name:'Jackal',role:'Wheeled weapons carrier',
  w:5.1,d:2.3,h:1.8,mass:3.1,
  navRadius:1.4,speed:4.1,wheeled:true,offRoad:.62,
  guns:[],
  mounts:[
   {kind:'pintle',gun:'mk19',station:'Gunner',label:'Ring-mount grenade launcher',x:-.1,y:0,z:2.15},
   /* (Aboard 7.37.13) the commander's gun on its post on the scuttle before his seat, where he can hold it sitting
      (seat: placed from his seat outward, gunlay.ts THE GUNNER AT HIS GUN): its grips 0.3 m before his chest, its pivot
      the gun's own length ahead of them (whichever gun the loadout puts there), its bore at his chest; it comes round
      from 70 degrees to his left to 25 to his right, as far as his arms take its grips (EST). It stood behind his seat at
      the hull's left side, and swung through the cab. */
   {kind:'pintle',gun:'m240b',station:'Commander',label:"Commander's gun",x:1.37,y:-.5,z:1.48,arc:[-1.22,.44],seat:true}
  ],
  /* (Aboard 7.37.13) the two in front sit where their seats are drawn (gl-vehicles.js), the driver on the right: (Real
     sides 7.239) a British Supacat's, driven from the right, its commander on the left behind his gun */
  crewAt:{Driver:[.75,.5],Commander:[.75,-.5]},drive:1,
  stations:['Driver','Commander','Gunner'],
  seats:2,
  // Open-topped. There is no roof and the model says so.
  armor:{front:.004,side:.003,rear:.003,top:0,turret:.004,running:.002,exposed:.001},
  traverse:2.6,
  muzzleZ:2.15,turretZ:1.5,turretW:1.2,turretD:1.2,turretH:.28,barrel:1.1,barrelWidth:3,
  hullColor:'#7f7c64',turretColor:'#8b8867',trackColor:'#35342c',label:'▭ JACKAL'
 },

 /* Reconnaissance vehicle: tracked, small, a 30 mm and a coax, and proof against nothing but
    small arms. It sees further than anything else on the field and it is not supposed to be
    caught doing it. */
 recce:{
  key:'recce',name:'Merlin',role:'Tracked reconnaissance vehicle',night:'heat',
  w:4.3,d:2.4,h:1.95,mass:9.8,
  navRadius:1.5,speed:3.2,
  guns:['falconet30'],
  mounts:[{kind:'coax',gun:'m240b',station:'Gunner',label:'Coaxial 7.62',x:1.0,y:.3,z:1.7}],
  stations:['Commander','Gunner','Driver'],
  armor:{front:.030,side:.016,rear:.012,top:.008,turret:.020,running:.012,exposed:.006},
  traverse:1.7,
  /* Optics are what it is for: it acquires at half again the range of anything else here. */
  sight:1.5,
  muzzleZ:2.0,turretZ:1.5,turretW:2.1,turretD:1.6,turretH:.4,barrel:2.1,barrelWidth:3,
  hullColor:'#7e8a72',turretColor:'#8f9a80',trackColor:'#2e3833',label:'◣ MERLIN'
 }
};
S.vehicleClasses=CLASSES;
P.vehicleClass=function(v     ){return CLASSES[v?.vehicleClass]||CLASSES.carrier;};

/* (One layout for vehicles 7.40.3) The fields the battle's files come to hang on a vehicle as it fights (its drive and
   its chassis, its turret and its lay, its sight picture, its site and its watch, its weapon's state, its seats), declared
   when it is made, undefined until written, so that every vehicle keeps one layout to the JavaScript engine (soldier-shape.js
   says why for men). Each vehicle had gained them in the order its own fight gave them, and the classes' own in their own
   order: the 6 vehicles of a woodland skirmish had 6 layouts, and every line that reads men, vehicles and the infected
   alike (a man's look runs over all three) met more than four and went the slow way. Gathered from nine battles with
   vehicles; a name missing here still works, only slower. `speedCap` is left out: a tow that ends deletes it. */
const VSHAPE=S.vehicleShape=S.vehicleShape||{on:true,later:[]};
VSHAPE.later.push(...`
 _bkSk _bkSkT riderOff traffic civilian _tHint lamps rear pedalAt lampTill evac flatOut weaponId reserveRounds burstRemaining aimReady reloadUntil ammo nature loadout droneEW _cc _track reportAt watchAt watch
 threatAt nextPlan home job siteWhy siteWhyAt siteLog task siteKey siteSince upSince blindSince siteLook siteAt siteNote
 hideAt _siteRoute faceTo fireHold intent _wb _dice lastPerception gunTarget _grove _ch pitch roll chq chw chk cht chd
 _driven _dv speedNow speedSigned reversing blockedBy waitSince pushing _3pt _faceStill _facing ctl abandonAt turretSlew
 turretOff gunEl rack spares repairWanted repairOrdered _orbit spotted aimTarget reverseUntil _pivoting _pivOn _menWait
 memory lastSeenEnemyAt gunTargetAt _gun _layOn _layAt lastBearing lastBearingAt coverSince _turn _pstall _floorT
 mountFiredAt _menJ aimPoint _aimAskAt repathAt braced _aimZ shotAt _aimX _aimY burstShot lastShotAt lastShotPos _mfShot
 gunKick _recoil _seating _occupantOwner ringGun mountOverride seatsEmptied droneCage killers standingOff _crewSeed
 askedWay makingWayUntil _cJ
 floatZ _mineLast landedAt beach smokeAt swim ddScreen label upUntil _dodge dodgeAt blindWithdrawAt _3ptNo _short
 resumeTo resumeSet _esc casevac fireReason withdrawAt
 _bad _hold _mire _run _lip _cliffAt _clearOf _shuf _shufN _faceDone mired
 derelict knockReason egress doors _seatRes
 rigged parked spotLamp lampSet
`.trim().split(/\s+/));
/* (the last two lines, Lie of the land 7.61: the drive's own record of being held, vehicle-drive.js trackPush, holdAt,
   stuckFor and the cliff and shuffle rules; and a hull knocked out and left (crew.js, armor.js, boarding.js, trucks.js).
   No battle the list was gathered from had come to either; on the lie's ground, in the armoured battle of
   test-vehicles-7403, a hull stalls at a ditch and another is knocked out, and each took a layout of its own; and,
   Long way down 7.358, a vehicle dropped on its platform waiting for its crew to de-rig it, empty on purpose as a
   vehicle on a park is: paratroopers.ts) */
let vMade     =null,vN=-1;
function declareVehicle(v     ){
 if(!vMade||vN!==VSHAPE.later.length){
  const names=[...new Set(VSHAPE.later)].filter(k=>/^[A-Za-z_$][\w$]*$/.test(k       )&&k!=='speedCap');
  vMade=new Function('v',names.map(k=>'if(!('+JSON.stringify(k)+' in v))v.'+k+'=undefined;').join(''));vN=VSHAPE.later.length;
 }
 vMade(v);
}
/* One construction path for every vehicle in the game, so an operation, a sandbox placement
   and a production order all produce the same thing. */
P.makeVehicle=function(team     ,classKey     ,p     ,id     ){
 const c=CLASSES[classKey]||CLASSES.carrier;
 const v={
  id:id||(c.key+'-'+team+'-'+this.tick),vehicle:true,vehicleClass:c.key,
  x:p.x,y:p.y,w:c.w,d:c.d,h:c.h,z:0,material:'steel',
  navRadius:c.navRadius,muzzleZ:c.muzzleZ,stations:[...c.stations],
  hp:500,maxHp:500,path:[],angle:p.angle||0,turretAngle:p.angle||0,
  team,alive:true,cooldown:2,rounds:0,weapon:'CANNON',
  suppression:0,fatigue:0,posture:'stand',seen:[],kills:0,
  /* A vehicle with no main armament is still a vehicle. Without this the weapon layer handed
     the utility classes a cannon they do not have and the turret code tried to lay it. */
  unarmed:!c.guns||!c.guns.length,
  wheeled:!!c.wheeled,seats:c.seats||0
 };
 if(VSHAPE.on!==false)declareVehicle(v);
 /* (In the hull 7.286) a machine made a civilian's (p.civilian: the traffic's, the ride's, the race's) is one from its
    making, so its crew are made as a civilian's and not as its side's army's men (factions.js ensurePerson) */
 if(p.civilian)(v       ).civilian=true;
 this.vehicles.push(v);
 if(c.guns&&c.guns.length)this.ensureWeapon?.(v);
 this.ensureVehicle?.(v);
 this.ensureMounts?.(v);
 this.ensureOccupants?.(v);
 return v;
};

/* ---- turret ------------------------------------------------------------------------------

   A gun this size does not snap onto a bearing. The turret comes round at a finite rate, that
   rate is what the turret drive does for a living, and the gun does not fire until the sight
   is on the target. It is also what makes flanking a tank worth doing: get behind it faster
   than it can traverse and you are shooting at 50 mm instead of 600. */
P.vehicleTraverse=function(v     ){
 const c=this.vehicleClass(v);
 return c.traverse*clamp(.15+(v.systems?.turretDrive??1)*.85,0,1);
};
P.slewTurret=function(v     ,dt     ){
 if(v.turretAngle===undefined)v.turretAngle=v.angle||0;
 const target=this.vehicleTarget?this.vehicleTarget(v):null;
 /* With no target the turret STAYS WHERE IT IS, on the last bearing anything was seen. An
    earlier version walked it back to the hull's heading, and since the hull's heading swings
    every time the driver follows a corner, the turret spent the whole battle chasing its own
    chassis: the gun was off target 16 degrees on average and the tank fired three rounds in
    five minutes. A crew that has lost a contact keeps the gun where the contact was. */
 if(target)v.lastBearing=CinderDMath.atan2(target.y-v.y,target.x-v.x),v.lastBearingAt=this.time;
 const stale=this.time-(v.lastBearingAt??-99)>15;
 /* Nothing to shoot, and the commander has said where to look (ai-vehicles.js, Combined Arms 3.0):
    onto a contact somebody has reported, as soon as the last one is a few seconds gone, or back and
    forth across the arc the job gives it once the last contact is stale. A turret that sat on the
    hull's heading waiting for something to walk in front of it was looking at nothing in particular. */
 const cue=!target&&v.watch&&this.time<v.watch.until?v.watch:null;
 const lost=this.time-(v.lastBearingAt??-99)>4;
 const sweep=cue&&cue.sweep?CinderDMath.sin(this.time*.42+(String(v.id).length*1.7))*cue.sweep:0;
 const want=target?v.lastBearing:cue&&(cue.cue?lost:stale||v.lastBearing===undefined)?cue.a+sweep:(stale||v.lastBearing===undefined?(v.angle||0):v.lastBearing);
 let delta=CinderDMath.atan2(CinderDMath.sin(want-v.turretAngle),CinderDMath.cos(want-v.turretAngle));
 const rate=this.vehicleTraverse(v)*dt;
 v.turretSlew=Math.min(Math.abs(delta),rate)/Math.max(dt,1e-6);
 if(Math.abs(delta)<=rate)v.turretAngle=want;
 else v.turretAngle+=Math.sign(delta)*rate;
 v.turretOff=Math.abs(CinderDMath.atan2(CinderDMath.sin(want-v.turretAngle),CinderDMath.cos(want-v.turretAngle)));
};
P.turretOnTarget=function(v     ,target     ){
 if(!target)return false;
 const want=CinderDMath.atan2(target.y-v.y,target.x-v.x);
 return Math.abs(CinderDMath.atan2(CinderDMath.sin(want-(v.turretAngle??v.angle)),CinderDMath.cos(want-(v.turretAngle??v.angle))))<.035;
};

/* ---- target selection ---------------------------------------------------------------------

   Armour first, because armour is the thing that can kill you back, and only if this gun can
   actually do something about it. A 30 mm dart will not open a tank's glacis, and the model
   says so, so the carrier keeps shooting at the infantry it can reach instead. */
P.canDefeat=function(shooter     ,target     ){
 if(!target||!target.vehicle)return true;
 if(!this.vehiclePerforationChance)return shooter.weapon==='AT';
 const w=this.ensureWeapon?.(shooter);
 const natures     =w&&w.natures?Object.values(w.natures):[{penetration:w?.penetration||0}];
 const plate=(target.armor||this.vehicleClass(target).armor).side;
 let best=0;
 for(const n of natures){
  const pen=n.penetration||0;
  best=Math.max(best,this.vehiclePerforationChance(pen/plate));
 }
 if(shooter.weapon==='AT')best=Math.max(best,this.vehiclePerforationChance(.3/plate));
 return best>.05;
};
/* A gunner stays on the target he is engaging. Re-picking the nearest contact every time
   perception refreshed reset the sight picture once a second, and a gun that needs 2.4 s to
   lay never finished laying — the tank spent entire battles reporting "acquiring sight
   picture" and never fired a round. Armour still trumps a held infantry target. */
P.vehicleTarget=function(v     ){
 /* A vehicle whose only armament is a ring mount has no main gun to lay. Asking it to pick a
    target made the drivers of the wheeled classes try to shoot with a weapon they do not carry,
    which threw in the weapon layer the first time one was fielded. Its mounts do the shooting,
    and they choose their own targets in mounts.js. */
 if(!(this.vehicleClass(v).guns||[]).length){v.gunTarget=null;return null;}
 const seen=v.seen||[];
 /* Armour it can get through from where it is (Combined Arms 3.0): a tank's front is not a target for a
    thirty-millimetre, and a gunner who knows it shoots the infantry instead. */
 const beats=(t     )=>this.canDefeatFrom?this.canDefeatFrom(v,t):this.canDefeat(v,t);
 const armorUp=seen.some((id     )=>{const t=this.entity(id);return t&&t.alive&&t.vehicle&&beats(t);});
 const held=v.gunTarget!=null?this.entity(v.gunTarget):null;
 if(held&&held.alive&&!held.editorRemoved){
  if(seen.includes(held.id))v.gunTargetAt=this.time;
  /* A gunner does not forget a man who stepped behind a wall. Holding the target for a few
     seconds past the last sighting is what lets a sight picture survive at all: a vehicle has
     line of sight to something about six per cent of the time, contacts flicker in and out on
     every perception refresh, and a gun that restarted its lay each time never finished it.
     The gun still will not fire at what it cannot see — the firing check tests the line
     separately — it simply keeps tracking. */
  const fresh=this.time-(v.gunTargetAt??-99)<HOLD;
  if(fresh&&(!held.vehicle||beats(held))&&(held.vehicle||!armorUp))return held;
 }
 if(!seen.length){v.gunTarget=null;return null;}
 let best=null,score=-Infinity;
 for(const id of seen){
  const t=this.entity(id);
  if(!t||!t.alive||t.editorRemoved)continue;
  if(t.vehicle&&!beats(t))continue;
  const s=(t.vehicle?1000:0)-dist(v,t);
  if(s>score){score=s;best=t;}
 }
 v.gunTarget=best?best.id:null;v.gunTargetAt=this.time;
 return best;
};
/* Which nature the gunner calls for. A dart against armour, a bursting shell against
   everything else — firing sabot at infantry is how a tank runs out of sabot. */
P.selectNature=function(u     ,target     ){
 const w=this.ensureWeapon?.(u);
 if(!w||!w.natures)return null;
 const wantArmor=!!(target&&target.vehicle);
 const keys=Object.keys(w.natures);
 const pick=keys.find(k=>w.natures[k].round==='apfsds')||keys[0];
 const burst=keys.find(k=>w.natures[k].explosive)||keys[0];
 return wantArmor?pick:burst;
};

/* ---- crew loading -------------------------------------------------------------------------

   A separate loader is the difference between nine rounds a minute and four. A tank that has
   lost its loader is still a tank; it is just slower, because the commander has to stop
   commanding and heave a 20 kg round into the breech. */
P.loadFactor=function(u     ){
 if(!u||!u.vehicle)return 1;
 this.ensureVehicle?.(u);
 const loader=this.stationCrew?.(u,'Loader');
 if(loader)return this.crewAble(loader)?(loader.condition==='Wounded'?1.55:1):2.4;
 const commander=this.stationCrew?.(u,'Commander');
 return this.crewAble?.(commander)?1.15:1.7;
};

/* ---- hooks -------------------------------------------------------------------------------- */

/* Road speed is per class, and the integrators that move vehicles have 2 m/s baked in, so the
   distance they covered is corrected here alongside the damage model's mobility factor. */
const classSpeed=P.vehicleSpeedFactor=function(v     ){return this.vehicleClass(v).speed/2;};

P.step=function(dt     ){
 if(this.result)return;
 const before=(this.vehicles||[]).filter((v     )=>!v.editorRemoved).map((v     )=>({v,x:v.x,y:v.y}));
 step.call(this,dt);
 for(const s of before){
  if(s.v.hp<=0)continue;
  /* vehicle-drive.js drives at the class's own speed and tests that step; stretching it again
     here is what used to put fast hulls into walls. */
  if(s.v._driven){s.v._driven=false;this.slewTurret(s.v,dt);continue;}
  /* (the chassis 7.26) a body moves at the step's end by its own laws, and whatever moved it here placed it: obeyed, not
     stretched by the class's speed (that was the old integrators' 2 m/s) */
  if(s.v._ch&&S.chassisModel&&S.chassisModel.on){this.slewTurret(s.v,dt);continue;}
  const k=classSpeed.call(this,s.v);
  if(k!==1){s.v.x=s.x+(s.v.x-s.x)*k;s.v.y=s.y+(s.v.y-s.y)*k;}
  this.slewTurret(s.v,dt);
 }
};

P.shoot=function(u     ,target     ){
 if(u&&u.vehicle&&target&&this.ensureWeapon){
  const w=this.ensureWeapon(u);
  if(w.natures){
   // Calling for a nature only counts when there is a round to change to.
   const wanted=this.selectNature(u,target);
   if(wanted&&wanted!==u.nature&&(u.rounds<=0||u.ammo?.[wanted]>0))u.nature=wanted;
  }
  if(w.natures&&u.rounds>0&&!this.turretOnTarget(u,target)){
   u.intent='Traversing onto '+(target.vehicle?'armor':'target');
   return;
  }
 }
 return shoot.call(this,u,target);
};
})();
