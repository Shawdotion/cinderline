/* GENERATED from src/seaborne.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Shores 5.9 — how a landing is made: the doctrines.

   The beach game had one way to land: a company of six sections in three waves of plywood boats, fifty seconds apart,
   onto a beach a fleet had shelled for the quarter of a minute the boats took to run in. Watched, it was a massacre,
   and it was meant to be one — it was Omaha's Dog Green. But it was not how landings were planned, at Omaha or
   anywhere, and it was the only landing there was.

   What the planners of every landing knew, and wrote down: the beach is won in the minutes either side of the first
   ramp. The defence must be kept down from the moment the bombardment lifts until the men are at the top of the beach;
   the first wave must be heavy enough, and broad enough, that the guns cannot be on all of it; the waves after it must
   come before the defence has recovered, and come where the beach has opened; and something heavier than a rifle must
   be ashore with the first men. How that was done changed with what there was to do it with:

     1944 · NEPTUNE          (Normandy) Bombers before dawn, a fleet's guns, rocket ships drenching the beach in the
                             last minutes; swimming tanks launched offshore to land ahead of the infantry, and more
                             tanks put straight onto the sand from their lighters; the assault companies in boat
                             sections, the engineers' gap teams behind them to blow lanes through the obstacles before
                             the tide covered them; destroyers inshore all morning. Waves every few minutes.
     1944 · THE STORM LANDING  (Tarawa to Okinawa) Days of bombardment; carrier aircraft strafing the beach as the first
                             wave touched; the first waves in armoured amphibious tractors that crossed the reef and drove
                             up to the log wall with their guns going, amphibious tanks with them; the later waves in
                             boats that grounded on the reef if the tide was wrong.
     1960s · VERTICAL ENVELOPMENT  (Suez, and the doctrine every navy wrote after it) Helicopters putting a company down
                             behind the beach at the hour the tracked amphibians swim the rest ashore: the defence turned
                             to face the sea finds its exits taken from behind.
     PRESENT · FROM OVER THE HORIZON  Armoured amphibious vehicles from ships out of sight of the shore, hovercraft
                             putting tanks onto the dry sand, tilt-rotors landing men inland, attack aircraft and precision
                             weapons on everything that has been found, drones over all of it, line charges blowing lanes
                             through the mines.
     THE VIR, NOW · UNDER THE DRONES  What the river crossings of the drone war taught: anything big that comes to the
                             shore is seen and killed. Small fast boats, many of them, spread along the whole front at
                             once and in the dark, each going back for more; jammers; no ships close in; and the sky over
                             the beach full of drones on both sides.
     NEXT · THE UNCREWED FIRST WAVE  Uncrewed boats in first — decoys that draw the fire and show where it comes from,
                             breachers that fire line charges up the beach — with a swarm of loitering munitions over
                             the shore striking whatever fires, and the men behind them in fast craft.

   Each has a defence of its time that it was built against, and either can be put against the other:

     HOLD THEM AT THE WATER   (the Atlantic Wall; Betio) everything forward — obstacles, mines, wire, strongpoints at
                              the ways off the beach, guns firing along it — and a small reserve.
     LET THEM LAND            (Peleliu, Iwo Jima, Okinawa) outposts at the water and the main positions on the high
                              ground behind, holding their fire until the beach is full, the guns registered on it.
     SCREEN AND STRIKE        (the panzer reserve; the Cold War's mobile defence) a thin screen at the beach and a
                              strong reserve with armour inland, to counter-attack wherever the landing comes.
     THE TRANSPARENT BEACH    (now) few men, spread out, anti-tank teams for the vehicles, drones overhead and the guns
                              registered and adjusted by them.
     THE MACHINE COAST        (next) sentry guns at the top of the beach, drones in hives behind it, a handful of men.

   A landing is heavier now in men as well: an assault company and a company following it onto each stretch by default
   (LANDING WEIGHT: the assault company alone, as it was; or the battalion's third company behind them), and a defence
   sized to its doctrine — more of them than the first beach had, and fewer than the landing. And what landed in 1944
   carried what 1944 carried: the period doctrines put both sides in their period's kit.

   Times are compressed as the beach is: a battalion's landing table, waves every few minutes over two hours, is a
   company's over ten minutes here, in the same order and the same proportions. Figures are from the landing tables,
   the after-action reports and the doctrines, scaled; plausible, not measured. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const BEACH=S.beachModel;if(!BEACH)return;

/* ---- the craft -------------------------------------------------------------------------------------------- */

/* Speed (m/s), length and beam (m), what it draws loaded (m), seconds for the ramp, seconds between men off it (or
   vehicles: vehicleOut), its strength, how fast it backs off. `beaches`: it runs its bow up onto the sand (a fast boat
   on a steep beach) or over it (a hovercraft, to the dry sand above the water). */
const CRAFT     ={
 lcvp:{key:'lcvp',label:'LCVP',name:'assault boat',speed:4.6,length:10.8,beam:3.3,h:2.4,draft:.95,ramp:2.2,out:[.95,1.55],hp:560,back:3.2,seats:36},
 lca:{key:'lca',label:'LCA',name:'armoured assault boat',speed:3.8,length:12.6,beam:3.1,h:2.3,draft:.85,ramp:2.6,out:[.9,1.4],hp:1100,back:3,seats:36},
 lct:{key:'lct',label:'LCT',name:'tank landing craft',speed:3.4,length:30,beam:8.8,h:3,draft:1.15,ramp:5,out:[1,1.5],vehicleOut:9,hp:3200,back:2.6,vehicles:4},
 lcac:{key:'lcac',label:'LCAC',name:'hovercraft',speed:17,length:26,beam:14,h:4,draft:0,ramp:6,out:[.7,1.1],vehicleOut:12,hp:1500,back:9,vehicles:1,beaches:'over'},
 rhib:{key:'rhib',label:'boat',name:'fast boat',speed:11,length:9,beam:3,h:1.5,draft:.55,ramp:.6,out:[.35,.7],hp:240,back:7,beaches:'bow'},
 usv:{key:'usv',label:'USV',name:'uncrewed boat',speed:14,length:7.5,beam:2.6,h:1.6,draft:.5,ramp:1,out:[.5,.5],hp:320,back:9,beaches:'bow',uncrewed:true}
};
S.landingCraftKinds=CRAFT;

/* ---- the doctrines --------------------------------------------------------------------------------------- */

/* A serial is one line of the landing table: when it is to touch down (`at`, seconds from H-hour — a landing table is
   written in touchdown times, H-5, H-hour, H+1, and each wave leaves the line of departure when its run will put it on
   the beach then: the timetable below), in what (`craft`, or `swim` for vehicles that swim, or `heli`), carrying what
   (`sections`: a share of the assault company, the follow-on company or the engineers; `vehicles`: a vehicle class and
   how many to a stretch), and from how far out it starts its run (`from`, metres off the map's sea edge). The waves
   come close behind one another, as the tables had them — a wave every few minutes for the first hours, compressed
   here as the beach is — so that the defence is never given the time between them to recover. */
const DOCTRINES     ={
 neptune:{key:'neptune',label:'1944 · Neptune',short:'1944 · after the bombardment',era:'1944',like:'Normandy, 6 June 1944',
  defence:'edge',drones:0,coasts:{wall:3,bluffs:4,marsh:2,town:1,cove:1,atoll:.2},seas:['moderate','moderate','rough','calm'],
  line:'Bombers, a fleet\'s guns and rocket ships on the beach; swimming tanks and tanks off their lighters ahead of the infantry; the assault companies in boat sections; the gap teams blowing lanes through the obstacles before the tide covers them.',
  serials:[
   {at:-25,swim:'saker',dd:true,vehicles:3,from:-110,note:'swimming tanks'},
   {at:-8,craft:'lct',vehicles:2,cargo:'saker',from:-150,note:'tanks onto the sand'},
   {at:0,craft:'lcvp',sections:{assault:.67},from:-170,note:'the assault sections'},
   {at:12,craft:'lcvp',sections:{engineer:2},from:-170,note:'the gap assault teams',gap:true},
   {at:50,craft:'lcvp',sections:{assault:1},from:-170,note:'the rest of the assault company'},
   {at:110,craft:'lcvp',sections:{followon:.5},from:-170,note:'the follow-on company'},
   {at:160,craft:'lcvp',sections:{followon:1},from:-170,note:'the rest of the follow-on company'},
   {at:230,craft:'lcvp',sections:{third:1},from:-170,note:'the third company'}
  ],
  fires:{bombard:1,bombers:22,rockets:120,strafe:0,gunCraft:2,precision:0,smoke:'flanks',destroyers:true},
  limit:1800},
 pacific:{key:'pacific',label:'1944 · The storm landing',short:'1944 · amphibious tractors',era:'1944',like:'Tarawa, Saipan, Iwo Jima',
  defence:'edge',drones:0,coasts:{atoll:6,cove:1.5,wall:1,bluffs:.5},seas:['calm','moderate','calm'],
  line:'Days of bombardment; carrier aircraft strafing the beach as the first wave touches; the first waves in armoured amphibious tractors that cross the reef and drive up to the wall with their guns going, amphibious tanks with them; the later waves in boats, grounding on the reef if the tide is wrong.',
  serials:[
   {at:-8,swim:'snapper',vehicles:2,from:-260,note:'amphibious tanks'},
   {at:0,swim:'terrapin',sections:{assault:.67},from:-260,note:'the first waves in amphibious tractors'},
   {at:35,swim:'terrapin',sections:{assault:1},from:-260,note:'the next wave in tractors'},
   {at:110,craft:'lcvp',sections:{followon:.5},from:-240,note:'the follow-on company in boats'},
   {at:160,craft:'lcvp',sections:{followon:1},from:-240,note:'the rest of the follow-on company'},
   {at:230,craft:'lcvp',sections:{third:1},from:-240,note:'the third company'}
  ],
  fires:{bombard:1.3,bombers:0,rockets:80,strafe:5,gunCraft:2,precision:0,smoke:null,destroyers:true},
  limit:1800},
 envelopment:{key:'envelopment',label:'1960s · Vertical envelopment',short:'1960s · helicopters behind the beach',era:'cold',like:'Suez 1956 and the doctrine after it',
  defence:'mobile',drones:0,coasts:{wall:2,marsh:2,town:2,cove:1,bluffs:1,atoll:.5},seas:['calm','moderate'],
  line:'Helicopters put a third of the company down behind the beach at H-hour to take the exits from behind, while tracked amphibians swim the rest ashore under naval gunfire and jets.',
  serials:[
   {at:-5,heli:true,sections:{assault:.34},note:'the heliborne sections, behind the beach'},
   {at:0,swim:'caiman',sections:{assault:1},from:-280,note:'the assault sections in amphibious carriers'},
   {at:100,craft:'lcvp',sections:{followon:.5},from:-240,note:'the follow-on company'},
   {at:150,craft:'lcvp',sections:{followon:1},from:-240,note:'the rest of it'},
   {at:210,heli:true,sections:{third:1},note:'the third company, by air'}
  ],
  fires:{bombard:1.2,bombers:0,rockets:0,strafe:3,gunCraft:1,precision:0,smoke:'flanks',destroyers:true},
  limit:1800},
 horizon:{key:'horizon',label:'Present · From over the horizon',short:'present · armour, hovercraft and aircraft',era:'present',like:'the ship-to-objective doctrines of today',
  defence:'sensor',drones:2,droneSide:[1.6,1],coasts:{town:2,wall:2,marsh:1,cove:1,bluffs:1,atoll:1},seas:['calm','moderate'],
  line:'Armoured amphibious vehicles from over the horizon, firing as they come; hovercraft putting tanks onto the dry sand; tilt-rotors landing men inland; precision strikes on everything found; drones over all of it; line charges blowing lanes through the mines.',
  serials:[
   {at:0,swim:'otter',sections:{assault:.5},from:-320,note:'the assault sections in amphibious combat vehicles',lineCharge:1},
   {at:5,heli:true,sections:{assault:.17},note:'a tilt-rotor lift behind the beach'},
   {at:15,craft:'lcac',vehicles:1,cargo:'tank',from:-600,note:'a tank by hovercraft'},
   {at:45,swim:'otter',sections:{assault:1},from:-320,note:'the rest of the assault company'},
   {at:110,craft:'lcac',sections:{followon:.5},from:-600,note:'the follow-on company by hovercraft'},
   {at:160,craft:'lcac',sections:{followon:1},from:-600,note:'the rest of it'},
   {at:220,heli:true,sections:{third:1},note:'the third company, by air'}
  ],
  fires:{bombard:.6,bombers:0,rockets:0,strafe:0,gunCraft:0,precision:1,smoke:'vehicles',destroyers:true},
  limit:1800},
 vir:{key:'vir',label:'The Vir, now · Under the drones',short:'now · small boats, spread out, under drones',era:'now',like:'the river crossings of the drone war',
  defence:'sensor',drones:3,droneSide:[1.2,1.2],ew:true,coasts:{marsh:3,wall:2,town:1.5,cove:1,bluffs:1,atoll:.3},seas:['calm','calm','moderate'],
  line:'Small fast boats, many of them, spread along the whole front at once, each going back for more; jammers on the boats; no ships close inshore; the sky full of drones on both sides.',
  serials:[
   {at:0,craft:'rhib',sections:{assault:1},from:-260,note:'every boat at once, along the whole front',spread:true},
   {at:85,craft:'rhib',sections:{followon:.5},from:-260,note:'the boats back for the follow-on company',spread:true},
   {at:160,craft:'rhib',sections:{followon:1},from:-260,note:'and again',spread:true},
   {at:240,craft:'rhib',sections:{third:1},from:-260,note:'the third company',spread:true}
  ],
  fires:{bombard:0,bombers:0,rockets:0,strafe:0,gunCraft:0,precision:.6,smoke:null,destroyers:false},
  limit:1800},
 next:{key:'next',label:'Next · The uncrewed first wave',short:'next · machines first',era:'next',like:'what the navies are building now',
  defence:'autonomous',drones:3,droneSide:[2,1],ew:true,coasts:{town:2,wall:2,bluffs:1,marsh:1,cove:1,atoll:1},seas:['calm','moderate'],
  line:'Uncrewed boats in first — decoys to draw the fire and show where it comes from, breachers firing line charges up the beach — a swarm of loitering munitions striking whatever fires, and the men behind them in fast craft.',
  serials:[
   {at:-25,craft:'usv',role:'decoy',boats:4,from:-320,note:'decoy boats'},
   {at:-15,craft:'usv',role:'breach',boats:2,from:-320,note:'breaching boats with line charges'},
   {at:0,craft:'rhib',sections:{assault:.67},from:-300,note:'the assault teams in fast craft',spread:true},
   {at:45,craft:'rhib',sections:{assault:1},from:-300,note:'the rest of the assault company',spread:true},
   {at:110,craft:'rhib',sections:{followon:.5},from:-300,note:'the follow-on company',spread:true},
   {at:160,craft:'rhib',sections:{followon:1},from:-300,note:'the rest of it',spread:true},
   {at:230,craft:'rhib',sections:{third:1},from:-300,note:'the third company',spread:true}
  ],
  fires:{bombard:0,bombers:0,rockets:0,strafe:0,gunCraft:0,precision:1.6,loiter:1,smoke:null,destroyers:false},
  limit:1800}
};
S.landingDoctrines=DOCTRINES;
S.landingDoctrineOrder=['neptune','pacific','envelopment','horizon','vir','next'];

/* The defences. `line` is how many sections hold the line on a stretch for an assault company of `c` sections;
   `reserve` the sections behind; what they put first; and what they have besides men. */
const DEFENCES     ={
 edge:{key:'edge',label:'Hold them at the water',like:'the Atlantic Wall; Betio',
  line:(c     )=>Math.max(3,Math.round(c*.75)),reserve:2,order:['exit','line','depth','village'],registered:true,
  note:'Everything forward: obstacles, mines and wire, a strongpoint at every way off the beach, guns firing along it, and a small reserve.'},
 depth:{key:'depth',label:'Let them land',like:'Peleliu, Iwo Jima, Okinawa',
  line:(c     )=>Math.max(3,Math.round(c*.8)),reserve:2,order:['exit','depth','depth','line','village'],registered:true,discipline:true,
  note:'Outposts at the water; the main positions on the high ground behind it, holding their fire until the beach is full, the guns registered on it.'},
 mobile:{key:'mobile',label:'Screen and strike',like:'the panzer reserves; the Cold War\'s mobile defence',
  line:(c     )=>Math.max(2,Math.round(c*.45)),reserve:4,armour:2,order:['exit','line','village'],registered:true,early:true,
  note:'A thin screen at the beach and a strong reserve with armour inland, to counter-attack wherever the landing comes.'},
 sensor:{key:'sensor',label:'The transparent beach',like:'the defences of today',
  line:(c     )=>Math.max(3,Math.round(c*.6)),reserve:2,order:['depth','exit','line','village'],registered:true,dispersed:true,antiTank:2,droneDefence:1.3,
  note:'Few men, spread out, anti-tank teams for the vehicles, drones overhead and the guns registered and adjusted by them.'},
 autonomous:{key:'autonomous',label:'The machine coast',like:'the next defences',
  line:(c     )=>Math.max(2,Math.round(c*.4)),reserve:2,order:['depth','exit','village'],registered:true,sentries:4,droneDefence:1.5,
  note:'Sentry guns at the top of the beach, drones in hives behind it, and a handful of men.'}
};
S.landingDefences=DEFENCES;
S.landingDefenceOrder=['edge','depth','mobile','sensor','autonomous'];
/* How heavy: the assault company alone, a company following it, or the battalion's third behind both. */
const WEIGHTS     ={assault:{followon:0,third:0,label:'The assault company'},followon:{followon:1,third:0,label:'A company following it'},
 battalion:{followon:1,third:1,label:'The battalion behind it'}};
S.landingWeights=WEIGHTS;
/* The sea: how a swimming tank fares, and how hard the run in is. A chance per ten seconds a swimming tank's screen
   gives way and it goes down (the 741st's launch into a rough sea off Omaha lost twenty-seven of twenty-nine). `pitch`:
   how far, in radians, a hull afloat rolls and pitches a gun off its aim between rounds (amphibians.js). */
/* (Open water) and the sea itself: the state is a sea running in onto the beach, the battle's own waves (waves.ts): raised
   by the wind out at sea and running in short and steep, broad in direction as a wind sea is (Mitsuyasu's s EST 8 to 12,
   JONSWAP's gamma 3.3), its significant height in WMO's band for the state (EST: calm a smooth sea's 0.4 m, moderate 1.1 m, rough 2 m,
   Omaha's morning of three to six feet), from a little off the beach's square (EST 0.15 rad) */
const SEAS     ={calm:{swamp:.003,pitch:.018,label:'calm',swell:{Hs:.4,Tp:4.5,dir:.15,s:12,gamma:3.3}},moderate:{swamp:.025,pitch:.04,label:'a moderate sea',swell:{Hs:1.1,Tp:5.5,dir:.15,s:10,gamma:3.3}},
 rough:{swamp:.09,pitch:.075,label:'a rough sea',swell:{Hs:2,Tp:6.5,dir:.15,s:8,gamma:3.3}}};
S.landingSeas=SEAS;

/* ---- what this battle is -------------------------------------------------------------------------------- */

/* Which doctrine: the one asked for, or — `random` — one drawn from the battle's seed (and then a coast drawn to suit it:
   shores.js reads this first). Nothing asked for is the first beach's own way (landing.js). */
S.doctrineKey=function(set     ,seed     ){
 const k=set&&set.landingDoctrine;
 if(k==='random'){const r=rngOf(((seed||1)^0xd0c7)>>>0),o=S.landingDoctrineOrder;return o[Math.floor(r()*o.length)%o.length];}
 return k&&DOCTRINES[k]?k:null;
};
P.landingDoctrine=function(){
 if(this._doctrine!==undefined)return this._doctrine;
 const set=S.settings||{},camp=set.campaign||{};
 const k=set.scenario==='landing'&&!camp.kind?S.doctrineKey(set,(this.operationSeed||this.seed||1)>>>0):null;
 return this._doctrine=k&&DOCTRINES[k]?DOCTRINES[k]:null;
};
P.landingDefence=function(){
 const D=this.landingDoctrine();if(!D)return null;
 const k=(S.settings||{}).landingDefence;
 return DEFENCES[k&&k!=='period'?k:D.defence]||DEFENCES.edge;
};
P.landingWeight=function(){
 const D=this.landingDoctrine();if(!D)return WEIGHTS.assault;
 return WEIGHTS[(S.settings||{}).landingWeight]||WEIGHTS.followon;
};
/* The doctrine's own stream: what it decides at the start, not one draw of the battle's. */
function rngOf(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const between=(r     ,a     )=>a[0]+(a[1]-a[0])*r();

/* ---- the men: how many land, how many hold ---------------------------------------------------------------- */

/* Raised before the defence is put on its positions and before anybody gets into a craft: the follow-on companies of
   the landing (their sections marked for their serials) and the defence to its doctrine. */
P.raiseLandingForces=function(){
 const D=this.landingDoctrine();if(!D||this._raised)return;
 this._raised=true;
 const n=this.beachSectors||1,Wt=this.landingWeight(),DF=this.landingDefence();
 const blue=this.squads.filter((q     )=>q.team===0);
 const c=Math.max(3,Math.round(blue.length/n));
 /* Who each section is: the assault company's first, then the engineers the doctrine brings, then the follow-on. */
 blue.forEach((q     ,i     )=>{q.landingRole='assault';q.landingSector=Math.min(n-1,Math.floor(i/c));});
 const raise=(count     ,role     ,type      )=>{
  if(!count)return;
  for(let k=0;k<n;k++){
   const made=this.addSections(0,count,{x:20,y:(k+.5)*(this.beachSectorH||BEACH.h)},{type,prefix:role==='engineer'?'SAPPER':role==='third'?'THIRD':'FOLLOW'});
   for(const m of made){m.squad.landingRole=role;m.squad.landingSector=k;for(const u of m.men){u.medical=45;u.charges=2;u.smokeCharges=1;}}
  }
 };
 const eng=D.serials.reduce((s     ,x     )=>s+(x.sections&&x.sections.engineer||0),0);
 raise(eng,'engineer','PIONEER');
 if(Wt.followon)raise(c,'followon');
 if(Wt.third)raise(c,'third');
 /* The defence: the line its doctrine holds on each stretch, and the reserve behind it (stepReserve brings it). */
 const red=this.squads.filter((q     )=>q.team===1);
 const want=DF.line(c)*n;
 if(red.length<want){
  const made=this.addSections(1,want-red.length,{x:this.map.w-30,y:this.map.h/2},{prefix:'RED',spread:this.map.h*.4});
  for(const m of made)for(const u of m.men){u.medical=45;u.charges=2;}
 }
 /* Anti-tank teams: a defence built against vehicles has more launchers in its sections. */
 if(DF.antiTank){
  const W=S.weaponProfiles,keys=this.squads.filter((q     )=>q.team===1).map((q     )=>q.key);
  for(const key of keys){
   let k=0;
   for(const u of this.units.filter((v     )=>v.squad===key&&v.weapon==='RIFLE')){if(k++>=DF.antiTank-1)break;u.weapon='AT';u.role='AT';u.weaponId=null;this.ensureWeapon?.(u);this.initAmmunition?.(u);}
  }
 }
 this.resetCommandNet?.();
};
/* Raised as the defence is put on its positions: before anybody is assigned anywhere. And a defence that has had weeks
   on its ground is dug in: every man not inside concrete or a house has a hole where he stands (explosions.js is what a
   hole is worth under a bombardment). */
const baseDeploy=P.deployBeachDefence;
P.deployBeachDefence=function(into     ){
 const D=this.landingDoctrine&&this.landingDoctrine();
 if(!into&&D)this.raiseLandingForces();
 const r=baseDeploy.apply(this,arguments);
 if(!into&&D){
  const inside=(u     )=>(this.buildings||[]).some((b     )=>Math.abs(u.x-b.x)<b.w/2+.4&&Math.abs(u.y-b.y)<b.d/2+.4);
  const holes=(this.relief||[]).filter((f     )=>f.micro==='pit');
  for(const u of this.units){
   if(u.team!==1||!u.alive||u.droneCrew||u.machine||inside(u))continue;
   if(holes.some((f     )=>Math.hypot(f.x-u.x,f.y-u.y)<.6))continue;
   const h={x:u.x,y:u.y,r:1.1,h:-.95,micro:'pit'};this.relief.push(h);holes.push(h);
  }
  /* ...and each of the holes its men will fight from is a position its section is told to hold. */
  for(const p of this.landing.posts||[]){
   const men=this.units.filter((u     )=>u.squad===p.key&&u.alive&&!u.manual);
   if(!p.positions&&men.length&&!/village|hamlet|square|airstrip|plateau|heights/i.test(p.name||''))p.positions=men.map((u     )=>({x:u.x,y:u.y}));
  }
  this._reliefIdx=null;this._reliefMax=null;
 }
 return r;
};
/* The reserve: its doctrine's size, with armour if it has it, and coming early if it is built to strike. */
P.landingReserveSize=function(){
 const DF=this.landingDefence();return DF?DF.reserve:BEACH.reserve.sections;
};

/* ---- the landing table ---------------------------------------------------------------------------------- */

/* Each serial becomes a wave; when it leaves is the timetable's (below), once its craft are known. The first beach's waves
   are the first beach's (landing.js). */
const baseWaves=P.landingWaves;
P.landingWaves=function(){
 const D=this.landingDoctrine();
 if(!D)return baseWaves.call(this);
 const Wt=this.landingWeight();
 const live=D.serials.filter((s     )=>!s.sections||Object.keys(s.sections).some(k=>k==='assault'||k==='engineer'||(k==='followon'&&Wt.followon)||(k==='third'&&Wt.third)));
 return live.map((s     ,i     )=>({at:Math.max(0,HOUR+s.at),touch:HOUR+s.at,craft:0,i,launched:false,serial:s,note:s.note}));
};

/* ---- the timetable ------------------------------------------------------------------------------------------- */

/* Each wave leaves the line of departure when its run will put it on the beach at its time: a tractor swimming at two
   metres a second leaves long before a boat at five, a hovercraft last of all. The battle opens HOUR seconds before
   H-hour, with the fleet's fire on the beach; a wave with further to come than that is already on its way in when it
   opens, as far in as it would be by then — and a swimming tank that has been afloat all that while has had all that
   while to be swamped. Late (a held wave, a craft stopped short) and the table is not kept; the fire plan is timed by
   the table and does not wait (Tarawa: the bombardment lifted at the hour, with the tractors still far out). */
const HOUR=50;
S.landingHour=HOUR;
/* How long each kind of run takes: a craft to where it grounds; a swimming vehicle to where its bow takes the bottom and
   then crawling to the water's edge; a helicopter to behind the beach, slowing to land. */
P.craftRun=function(c     ){return Math.max(0,(this.craftStop(c)-c.x)/c.spec.speed);};
P.swimRun=function(v     ){
 const cls=S.vehicleClasses&&S.vehicleClasses[v.cls];if(!cls)return 0;
 const edge=this.shoreLine(v.y),bow=cls.w*.35,sw=cls.swim||2;
 let x=v.from;
 while(x<edge&&this.seaDepth(x+bow,v.y)>=(cls.draft||1))x+=.5;
 v.grounds=x;
 return (x-v.from)/sw+Math.max(0,edge-x)/Math.min(sw,cls.speed||2.4);
};
const heliLz=(sim     ,l     )=>sim.beachCover((l.sector+.5)*(sim.beachSectorH||BEACH.h))+80;
/* (The conversion 7.196) How much further out to sea than a helicopter's run a lift of the doctrine's kind sets out from,
   so that it comes in at its cruise and has the room to slow from it (rotors.ts rotorRunIn: a tilt-rotor's 5 km from
   120 m/s against the 1.3 km a helicopter's run has always been); and the speed it covers the far end of its run at, by
   which a late start brings it in (m/s: the tilt-rotor's cruise, or the lifts' own 42). */
P.heliFarther=function(){
 const k=this.landingLiftKind?this.landingLiftKind():undefined,r=k&&this.rotorRunIn?this.rotorRunIn(k):0;
 return r>0?Math.max(0,r-1300):0;
};
P.heliInSpeed=function(H     ){
 const k=this.landingLiftKind?this.landingLiftKind():undefined,R=(globalThis       ).CinderRotors;
 return k&&this.heliFarther()>0&&R&&R.TYPES[k]?R.TYPES[k].cruise:(H?H.speed:42);
};
P.heliRun=function(l     ,x0     ){
 /* (One rotor) an aircraft of parts, flown ahead on its own from where landing-fires.js will send it: 900 m further out to
    sea, so that it comes in slowing for its spot. (One fleet 7.194) The aircraft that will fly it (a tilt-rotor today);
    the 7.107 point's own reckoning, for S.oneRotorModel off, is gone with that point. */
 if(!this.rotorSendTime)return 15;
 const y=(l.sector+.5)*(this.beachSectorH||BEACH.h);
 return this.rotorSendTime(0,{x:heliLz(this,l),y},{kind:this.landingLiftKind?this.landingLiftKind():undefined,from:{x:x0-900-this.heliFarther(),y},within:30,task:'insert'});
};
P.scheduleLanding=function(){
 const Lg=this.landing,H=S.landingFiresModel&&S.landingFiresModel.heli,sea=SEAS[Lg.sea]||SEAS.moderate;
 const r=rngOf(((this.operationSeed||1)^0x7ab1e)>>>0);
 for(const w of Lg.waves){
  const T=HOUR+w.serial.at,parts=[];
  for(const c of Lg.craft)if(c.wave===w.i)parts.push({run:this.craftRun(c),go:(a     )=>{c.x=Math.min(c.x+c.spec.speed*a,this.craftStop(c)-c.spec.speed*2);}});
  for(const v of Lg.vehicleSerials||[])if(v.wave===w.i){
   const cls=S.vehicleClasses[v.cls];
   parts.push({run:this.swimRun(v),go:(a     )=>{
    v.from=Math.min(v.from+(cls.swim||2)*a,v.grounds-2);
    /* Afloat all the time before the battle opened: a swimming tank's screen against that much sea. */
    if(v.dd&&r()>Math.pow(1-sea.swamp,a/10))v.sunkBefore=true;
   }});
  }
  for(const l of Lg.heliLifts||[])if(l.wave===w.i){l.x0=-300;parts.push({run:this.heliRun(l,-300),go:(a     )=>{l.x0=Math.min(-300+this.heliInSpeed(H)*a,heliLz(this,l)-160);}});}
  w.touch=T;
  if(!parts.length){w.at=Math.max(0,T);continue;}
  const runs=parts.map(p=>p.run).sort((a,b)=>a-b);
  let go=T-runs[Math.floor(runs.length/2)];
  if(go<0){for(const p of parts)p.go(-go);go=0;}
  w.at=go;
 }
 /* H-hour for the fire plan: when the first men are to touch down. */
 const troops=Lg.waves.filter((w     )=>w.serial.sections);
 Lg.touchdown=Math.min(...(troops.length?troops:Lg.waves).map((w     )=>w.touch));
 Lg.hour=HOUR;
};

/* Into the craft. Each wave's serial says what goes and in what; a section to a boat, a section to a tracked or wheeled
   amphibian, a vehicle or two to a lighter or a hovercraft. Lanes: each stretch's craft lanes in turn — the whole front
   for the doctrines that spread out. */
const baseEmbark=P.embarkCompany;
P.embarkCompany=function(){
 const D=this.landingDoctrine();
 if(!D)return baseEmbark.call(this);
 const Lg=this.landing,F=this.beachFeatures,n=this.beachSectors||1,SH=this.beachSectorH||BEACH.h;
 const r=rngOf(((this.operationSeed||1)^0x5ea0)>>>0);
 Lg.sea=D.seas[Math.floor(r()*D.seas.length)];
 /* (Open water) the sea the landing goes in is the battle's sea: its state's swell on the water body, before its waves
    are made */
 {const sb=(this.waterBodies||[]).find((b     )=>b.kind==='sea'),sw=SEAS[Lg.sea]&&SEAS[Lg.sea].swell;if(sb&&sw&&!sb.waves)sb.swell=[{...sw}];}
 const pool     ={};
 for(const q of this.squads){
  if(q.team!==0||q.droneCrew)continue;
  const men=this.units.filter((u     )=>u.squad===q.key&&u.alive&&!u.editorRemoved&&!u.vehicle);
  if(!men.length)continue;
  const key=(q.landingRole||'assault')+':'+(q.landingSector||0);
  (pool[key]??=[]).push({q,men});
 }
 /* A serial's share is of the role's sections on that stretch: a half is half of them, one is all that are left. */
 const total     ={};for(const k in pool)total[k]=pool[k].length;
 const take=(role     ,k     ,share     )=>{
  const key=role+':'+k,list=pool[key]||[];
  const want=share>=1?list.length:Math.max(1,Math.round((total[key]||0)*share));
  return list.splice(0,Math.min(list.length,want));
 };
 const used=Array.from({length:n},()=>0);
 const laneY=(k     ,spread     )=>{
  const L=F.craftLanes[k],i=used[k]++;
  if(spread){const m=Math.max(4,L.length);return k*SH+SH*(.12+.76*((i*.618)%1));}
  return L[i%L.length]+(i>=L.length?(i%2?5:-5):0);
 };
 let serial=0;
 Lg.vehicleSerials=[];Lg.heliLifts=[];Lg.usvs=[];
 for(const w of Lg.waves){
  const s=w.serial;
  for(let k=0;k<n;k++){
   /* Vehicles: swimming, or in a lighter or hovercraft (amphibians.js makes them). */
   if(s.vehicles&&!s.sections){
    const count=s.vehicles;
    if(s.swim){const y0=laneY(k,false);for(let j=0;j<count;j++)Lg.vehicleSerials.push({wave:w.i,cls:s.swim,dd:!!s.dd,y:y0+(j-(count-1)/2)*9,from:s.from,sector:k});continue;}
    /* A tank lighter takes what it takes (two here), a hovercraft one. */
    const K=CRAFT[s.craft],per=K.vehicles||1;
    for(let left=count;left>0;left-=per){const c=this.newCraft(w,K,laneY(k,false),k,{cargoClass:s.cargo,from:s.from,serial:++serial});c.cargo=Array(Math.min(per,left)).fill(s.cargo);}
    continue;
   }
   if(s.craft==='usv'){for(let j=0;j<(s.boats||2);j++){const c=this.newCraft(w,CRAFT.usv,laneY(k,true),k,{from:s.from,serial:++serial,role:s.role});Lg.usvs.push(c);}continue;}
   if(!s.sections)continue;
   for(const [role,share] of Object.entries(s.sections)){
    const got=take(role,k,share);
    for(const sec of got){
     if(s.heli){const lift={wave:w.i,q:sec.q,men:sec.men.map((u     )=>u.id),sector:k};Lg.heliLifts.push(lift);for(const u of sec.men)this.boardHeli(u,lift);Lg.embarked+=sec.men.length;continue;}
     if(s.swim){
      /* The first carrier of each stretch in a serial that carries one has the line charge. */
      const lc=s.lineCharge&&!(Lg.lineChargeSector??={})[k]?(Lg.lineChargeSector[k]=1):0;
      const serial={wave:w.i,cls:s.swim,y:laneY(k,!!s.spread),from:s.from,sector:k,men:sec.men.map((u     )=>u.id),squad:sec.q.key,lineCharge:lc};
      Lg.vehicleSerials.push(serial);
      for(const u of sec.men)this.boardHeli(u,serial);Lg.embarked+=sec.men.length;continue;}
     const c=this.newCraft(w,CRAFT[s.craft]||CRAFT.lcvp,laneY(k,!!s.spread),k,{from:s.from,serial:++serial,squad:sec.q.key,gap:!!s.gap});
     for(const u of sec.men)this.boardCraft(u,c);
     Lg.embarked+=sec.men.length;
     if(s.gap)sec.q.gapTeam=true;
    }
   }
  }
 }
 /* Anybody the table did not take goes with the last boat wave of his stretch. */
 for(const key in pool)for(const sec of pool[key]){
  const k=+key.split(':')[1],c=Lg.craft.filter((c     )=>c.beachSector===k&&c.spec&&!c.spec.uncrewed&&!c.cargoClass).pop();
  if(c){for(const u of sec.men)this.boardCraft(u,c);Lg.embarked+=sec.men.length;}
 }
 this.scheduleLanding();
};
/* One craft of a kind, in a wave, in a lane. */
P.newCraft=function(w     ,K     ,y     ,sector     ,o     ){
 const Lg=this.landing;
 const from=o.from||-240;
 const c={id:'lc-'+(Lg.craft.length+1),team:0,x:from-(Lg.craft.filter((c     )=>c.wave===w.i).length%3)*4,y:clamp(y,8,(this.beachH||BEACH.h)-8),z:0,w:K.length,d:K.beam,h:K.h,material:'steel',hp:K.hp,maxHp:K.hp,
  transport:true,landingCraft:true,angle:0,navRadius:1.6,roles:[],cargoVehicle:null,cargoKey:null,key:'landing',
  state:'WAITING',wave:w.i,men:[],path:[],departed:false,unloadAt:Infinity,entry:{x:from,y},drop:{x:0,y},squad:o.squad||null,
  rampAt:null,nextOut:null,beachSector:sector,spec:K,from,kind:K.key,cargoClass:o.cargoClass||null,cargo:o.cargoClass?[]:null,
  role:o.role||null,gap:!!o.gap};
 Lg.craft.push(c);(this.transports??=[]).push(c);
 return c;
};
/* Into a helicopter or a swimming vehicle: aboard, out of the fight, until the thing carrying him puts him down — and
   aboard something, as a man in a boat is: embark.js keeps a man "embarked" (in his chain of command, counted in his
   section and his side) only while he has a host, and a man with none was dropped from both every step, so a section
   waiting for its helicopters was "no one left standing" on its card. */
P.boardHeli=function(u     ,host     ){
 if(this.putAboard)this.putAboard(u,null);else Object.assign(u,{alive:false,mounted:true,editorRemoved:true});
 u.aboardHost=host||{ship:true};u.embarkedUnit=true;u.intent='Waiting to go in';
};

/* ---- the run in ------------------------------------------------------------------------------------------- */

/* Where a craft grounds on a generated coast: where the water under its bow is no deeper than it draws — on the bar,
   if there is one, with the runnel behind it; at the reef's edge, if the tide is low; short of the first obstacles the
   coxswain can see standing out of the water. A boat built to beach runs its bow up onto the sand; a hovercraft goes
   up the beach onto the dry sand above the water. */
const baseStop=P.craftStop;
P.craftStop=function(c     ){
 const K=c.spec;
 if(!K)return baseStop.call(this,c);
 const tide=this.tideVersion||0;
 /* (Boats away: a boat of the battle plans it in from where she is, so again when she has moved along the beach) */
 if(c.stopX!=null&&c.stopAt===tide&&(!c.hull||Math.abs((c.stopY??1e9)-c.y)<2))return c.stopX;
 const half=K.length/2;
 const groundAt=(y     )=>{
  if(K.beaches==='over')return Math.min(this.beachCover(y)-14,this.shoreSand(y)-12)-half;
  if(K.beaches==='bow')return this.shoreLine(y)+1.2-half;
  let stop=this.shoreLine(y)-1-half;
  if(this.shore&&this.shore.rows){
   /* (Boats away: a boat of the battle by what her bow draws as she is laden, landing.js craftBowDraught) */
   const dr=c.hull&&this.craftBowDraught?this.craftBowDraught(c):K.draft;
   for(let x=(c.from||-240);x<stop;x+=.5){if(this.seaDepth(x+half,y)<=dr){stop=x;break;}}
  }else stop=baseStop.call(this,{...c,y});
  return stop;
 };
 let y=c.hull?c.y:c.steerY??c.y,stop=groundAt(y);
 /* Obstacles standing out of the water in its lane. The gates and stakes stood in rows with gaps between them, and a
    coxswain who could see them steered for a gap — a few metres either way — rather than drop his ramp in front of
    them in deep water (they did; and where there was no gap near, they did that too). The search is made once for each
    state of the tide; what is under the water he cannot see (craftObstacles). */
 const F=this.beachFeatures;
 if(F&&F.foreshore&&K.beaches!=='over'){
  const lvl=this.shore.level+.15;
  const blocking=(yy     ,to     )=>F.foreshore.filter((o     )=>o.hp>0&&Math.abs(o.y-yy)<=K.beam/2+1.4&&o.x+half>=c.x&&o.x-half-2<to&&
   (this.heightAt?this.heightAt(o.x,o.y):0)+o.h>lvl);
  if(c.gapAt!==tide&&c.state==='RUN_IN'||c.gapAt==null){
   c.gapAt=tide;
   if(blocking(y,stop).length){
    const top=(this.beachH||BEACH.h)-8;
    search:for(let k=1;k<=10;k++)for(const sg of [1,-1]){
     const yy=c.y+sg*k*1.5;if(yy<8||yy>top)continue;
     const s2=groundAt(yy);
     if(!blocking(yy,s2).length){c.steerY=yy;y=yy;stop=s2;if(c.x<-40)c.y=yy;break search;}
    }
   }
  }
  for(const o of blocking(y,stop))stop=Math.max(c.x,Math.min(stop,o.x-half-2.5));
 }
 c.stopX=stop;c.stopAt=tide;c.stopY=c.y;
 return stop;
};
/* (the tracks 7.28) What the coxswain sees in his lane as he runs in: vehicles standing or moving on the sand and in the
   surf, a craft already grounded, and men on foot. The stop above is the ground's and the tide's, worked out once for
   each state of the tide; a hull that has come ashore since is not in it, and a hovercraft running in at 17 m/s went on
   up the beach over an Otter that had stood there forty seconds (soak S9, S10). Now, every step of the run in, the lane
   ahead of his bow (his beam and the other's half width and a margin) is looked along: the nearest thing in it sets his
   stop short of it by the margin, and if that would leave him far out in the water he looks a few metres either way for
   a clear lane, as he does for a gap in the obstacles. Held short of something, he brings her down to it at the rate she
   stops (COX.brake, EST: a boat put astern, a hovercraft's propellers reversed in pitch), not from full speed in a step;
   run onto the beach with nothing in the way, a boat built to beach still drives her bow up onto the sand at speed. */
const COX=S.coxswainModel={on:true,margin:3,brake:.6,look:140};
function laneThing(sim     ,c     ,y     ,K     ){
 const half=K.length/2,bow=c.x+half,lane=K.beam/2;
 let near=null,nx=Infinity;
 let kind=null;
 const meet=(x     ,yo     ,hw     ,hd     ,what     ,k     )=>{
  if(Math.abs(yo-y)>lane+hd+1||x-hw<bow-1||x-hw-bow>COX.look)return;
  if(x-hw<nx){nx=x-hw;near=what;kind=k;}
 };
 if(sim.hulls)for(const o of sim.hulls()){
  if(o.editorRemoved||o.departed||o.landingCraft||o.craftOf)continue;
  const a=o.angle||0,L=(o.w||4)/2,B=(o.d||2)/2,cx=Math.abs(CinderDMath.cos(a)),sx=Math.abs(CinderDMath.sin(a));
  meet(o.x,o.y,L*cx+B*sx,L*sx+B*cx,o,'hull');
 }
 for(const o of sim.landing&&sim.landing.craft||[]){
  if(o===c||!o.spec||o.state==='GONE'||o.state==='SUNK'||o.state==='WAITING')continue;
  meet(o.x,o.y,o.spec.length/2,o.spec.beam/2,o,'craft');
 }
 for(const u of sim.units){
  if(!u.alive||u.mounted||u.editorRemoved||u.embarkedUnit)continue;
  meet(u.x,u.y,.4,.4,u,'man');
 }
 return near?{o:near,x:nx,kind}:null;
}
const stopGround=P.craftStop;
P.craftStop=function(c     ){
 const stop=stopGround.call(this,c);
 const K=c.spec;
 if(!COX.on||!K||c.state!=='RUN_IN'||!(S.chassisModel&&S.chassisModel.on))return stop;
 let y=c.steerY??c.y,T     =laneThing(this,c,y,K);
 const half=K.length/2,want=(t     )=>t?t.x-COX.margin-half:Infinity;
 /* held short in deep water (her draught's worth and more under her bow): a clear lane a few metres either way */
 if(T&&want(T)<stop-6&&(c._laneAt==null||this.time-c._laneAt>3)){
  c._laneAt=this.time;
  const top=(this.beachH||200)-8;
  search:for(let k=1;k<=12;k++)for(const sg of [1,-1]){
   const yy=y+sg*k*2;if(yy<8||yy>top)continue;
   const T2=laneThing(this,c,yy,K);
   if(!T2||want(T2)>=stop){c.steerY=yy;y=yy;T=T2;c.stopAt=null;break search;}
  }
 }
 const held=Math.max(c.x,Math.min(stop,want(T)));
 /* (held short of men in the surf she waits for them to go on, her ramp up: they are no ground to drop it on) */
 c._held=held<stop-.01?T.kind:null;c._heldBy=c._held?T.o:null;
 return held;
};
/* Her speed in the run in: full, unless she is held short of something, when she comes down to it at COX.brake. */
P.craftSpeed=function(c     ,stop     ,K     ){
 if(!COX.on||!c._held)return K.speed;
 return Math.min(K.speed,Math.sqrt(2*COX.brake*Math.max(0,stop-c.x))+.05);
};
/* Obstacles under the water: the coxswain cannot see them. A craft running over one may be holed on it, and a stake or a
   ramp with a mine on its head goes off under the hull. Holed, it is stopped where it is and the men go off it there, in
   deeper water. */
P.craftObstacles=function(c     ){
 const F=this.beachFeatures,K=c.spec;
 if(!F||!F.foreshore||!K||K.beaches==='over'||c.state!=='RUN_IN')return;
 const bow=c.x+K.length/2;
 for(const o of F.foreshore){
  if(o.hp<=0||o.struck||Math.abs(o.y-c.y)>K.beam/2+.4)continue;
  if(bow<o.x-.5||bow>o.x+1.5)continue;
  const top=(this.heightAt?this.heightAt(o.x,o.y):0)+o.h;
  if(top>this.shore.level+.15)continue;
  if(this.random()>(o.mined?.7:.45))continue;
  o.struck=true;
  if(o.mined){
   o.hp=0;c.hp-=K.hp*(K.key==='lct'?.45:.95);
   this.blast?.({x:c.x+K.length*.35,y:c.y,z:(this.heightAt?.(c.x,c.y)||0)+.6,blastScale:1.1,owner:null,team:1});
   this.log('LANDING','A '+K.name+' has run onto a mined obstacle under the water'+(c.hp<=0?' and is going down.':'.'));
  }else{
   c.hp-=K.hp*.35;c.stopX=c.x;c.stopAt=this.tideVersion||0;c.stopY=c.y;
   this.log('LANDING','A '+K.name+' has been holed on an obstacle under the water: the ramp goes down where it is.');
  }
  return;
 }
};

/* ---- the step ------------------------------------------------------------------------------------------- */

const baseStepLanding=P.stepLanding;
P.stepLanding=function(dt     ){
 const Lg=this.landing,D=this.landingDoctrine();
 if(D){for(const c of Lg.craft)if(c.state==='RUN_IN'){
  /* Steering for the gap it chose: across, as it runs in. */
  /* (Boats away: a boat of the battle is steered there by her coxswain's helm, landing.js conRunIn) */
  if(!c.hull&&c.steerY!=null&&Math.abs(c.steerY-c.y)>.05)c.y+=Math.sign(c.steerY-c.y)*Math.min(Math.abs(c.steerY-c.y),1.4*dt);
  this.craftObstacles(c);
 }}
 baseStepLanding.call(this,dt);
 if(!D)return;
 this.stepUsvs?.(dt);
 this.stepHelis?.(dt);
 this.stepFirePlan?.();
 this.stepCounterBattery?.();
 this.stepGapTeams?.();
 this.stepDefenceDoctrine?.();
};

/* ---- before the run in: the plan, the fire plan, the log ---------------------------------------------------- */

const baseBrief=P.briefLanding;
P.briefLanding=function(){
 baseBrief.call(this);
 const D=this.landingDoctrine();if(!D)return;
 const Lg=this.landing,DF=this.landingDefence(),Wt=this.landingWeight();
 Lg.doctrine=D.key;Lg.defence=DF.key;
 if(Lg.touchdown==null)Lg.touchdown=HOUR;
 /* The battle opens fifty seconds before the first boats touch: the defence has been under the fleet's guns for half an
    hour already and is where men under a bombardment are, at the bottom of its holes and inside its concrete. It comes
    up to its parapets when the fire lifts — or when it sees men coming — and the race between that and the boats is the
    whole of the first minute. */
 if(D.fires.bombard||D.fires.bombers||D.fires.rockets){
  for(const u of this.units)if(u.team===1&&u.alive&&!u.droneCrew&&!u.machine){u.posture='prone';u.suppression=Math.max(u.suppression,.95);u.pinned=true;}
 }
 this.operationLimit=Math.max(this.operationLimit||0,D.limit||BEACH.limit);
 /* The bombardment runs the length of the run in, at its doctrine's weight. */
 Lg.bombard.weight=D.fires.bombard;
 /* Before the lift the ships are firing from well out at ground they cannot see for the smoke and dust of their own
    shells: area fire, fifteen-odd metres off what it is aimed at, not the eight of a destroyer close in. */
 Lg.bombard.spreadMul=1.8;
 if(!D.fires.bombard){Lg.bombard.done=true;Lg.bombard.skipped=true;}
 this.planFires?.();
 /* The sections in the swimming vehicles and helicopters have their orders like any other, given when they land. */
 const c=this.coastReport?this.coastReport():null;
 this.log('LANDING',D.label+' ('+D.like+') against '+DF.label.toLowerCase()+': '+Lg.embarked+' men'+
  (Lg.vehicleSerials.length?', '+Lg.vehicleSerials.filter((v     )=>!v.men).length+' armoured vehicles':'')+
  ((Lg.craft.filter((c     )=>c.cargoClass).length)?', tanks by '+Lg.craft.filter((c     )=>c.cargoClass).map((c     )=>c.spec.name)[0]:'')+
  (Lg.heliLifts.length?', '+Lg.heliLifts.length+' sections by air':'')+'. '+Wt.label+'. The sea is '+SEAS[Lg.sea].label+
  (c?'; '+c.label.toLowerCase()+', the tide '+c.tide+(c.rising?' and rising':' and falling'):'')+'.');
};

/* The bombardment at its doctrine's weight: the first beach's rate times the weight (landing.js stepBombardment). */
const baseBombard=P.stepBombardment;
P.stepBombardment=function(){
 const Lg=this.landing,bb=Lg&&Lg.bombard;
 if(!bb||bb.done||bb.weight==null)return baseBombard.call(this);
 /* By the table: the fleet's fire comes off the beach just before H-hour, whether the first wave is there or not. */
 if(bb.liftAt==null&&Lg.touchdown!=null&&this.time>=Lg.touchdown-3)bb.liftAt=this.time+BEACH.bombard.lift;
 const before=bb.nextAt,n=(this.incoming||[]).length;
 baseBombard.call(this);
 if(bb.nextAt!==before&&bb.weight>0)bb.nextAt=this.time+(bb.nextAt-this.time)/bb.weight;
 /* Its shell, spread as area fire: a ship several kilometres out, firing at a grid through the smoke and dust of its own
    shells, puts its rounds tens of metres round what it aims at (a circular normal, the doctrine's spread its deviation). */
 if(bb.spreadMul&&(this.incoming||[]).length>n){
  const s=this.incoming[this.incoming.length-1],a=this.random()*Math.PI*2;
  const e=Math.sqrt(-2*CinderDMath.ln(Math.max(1e-9,this.random())))*bb.spreadMul*10;
  s.x=clamp(s.x+CinderDMath.cos(a)*e,this.beachCover(s.y)+3,this.map.w-2);s.y=clamp(s.y+CinderDMath.sin(a)*e,2,this.map.h-2);
 }
};

/* ---- the weapons of the period -------------------------------------------------------------------------- */

/* What the men carry, by era: 1944's rifles, machine guns and rocket launchers on both sides; the Cold War's; today's
   (the armies' own kit, factions.js); and the next one's. The names are the real weapons these stand for. */
const W=S.weaponProfiles;
Object.assign(W,{
 garand:{name:'M1 rifle',caliber:'.30-06',mass:.0098,drag:.0009,speed:853,range:550,cyclic:null,magazine:8,reserve:88,reload:2.2,spread:1.05,aim:.85,burst:1,pause:.75,move:.97,sound:'m110_762',era:'1944'},
 kar98:{name:'Kar 98k rifle',caliber:'7.92×57 mm',mass:.0128,drag:.00085,speed:760,range:550,cyclic:null,magazine:5,reserve:60,reload:3.4,spread:1,aim:1.05,burst:1,pause:1.55,move:.96,sound:'m110_762',era:'1944'},
 bar:{name:'Browning automatic rifle',caliber:'.30-06',mass:.0098,drag:.0009,speed:853,range:600,cyclic:500,magazine:20,reserve:220,reload:3.6,spread:1.3,aim:.95,burst:5,pause:2.1,move:.82,sound:'m240b_762',era:'1944'},
 mg42:{name:'MG 42 machine gun',caliber:'7.92×57 mm',mass:.0128,drag:.00085,speed:740,range:900,cyclic:1200,magazine:50,reserve:950,reload:6.5,spread:1.5,aim:1.05,burst:9,pause:2.6,move:.68,sound:'m240b_762',era:'1944'},
 thompson:{name:'Thompson submachine gun',caliber:'.45 ACP',mass:.015,drag:.0034,speed:285,range:110,cyclic:700,magazine:30,reserve:150,reload:2.8,spread:1.7,aim:.35,burst:4,pause:.95,move:1.05,sound:'m9_9mm',era:'1944'},
 bazooka:{name:'M1A1 bazooka',caliber:'2.36 in rocket',mass:1.6,drag:.0006,speed:83,range:200,cyclic:null,magazine:1,reserve:5,reload:6.5,spread:1.5,aim:2,burst:1,pause:5,move:.88,sound:'launcher_placeholder',penetration:.1,explosive:true,blastScale:.55,round:'heat',era:'1944'},
 schreck:{name:'Panzerschreck',caliber:'88 mm rocket',mass:3.3,drag:.0006,speed:110,range:180,cyclic:null,magazine:1,reserve:5,reload:7,spread:1.5,aim:2,burst:1,pause:5,move:.85,sound:'launcher_placeholder',penetration:.16,explosive:true,blastScale:.7,round:'heat',era:'1944'},
 m14:{name:'M14 rifle',caliber:'7.62×51 mm',mass:.0095,drag:.00092,speed:850,range:600,cyclic:700,magazine:20,reserve:140,reload:3,spread:1.1,aim:.8,burst:1,pause:.7,move:.97,sound:'m110_762',era:'cold'},
 akm:{name:'AKM rifle',caliber:'7.62×39 mm',mass:.008,drag:.0019,speed:715,range:400,cyclic:600,magazine:30,reserve:180,reload:3.2,spread:1.4,aim:.72,burst:1,pause:.72,move:1,sound:'m240b_762',era:'cold'},
 m60:{name:'M60 machine gun',caliber:'7.62×51 mm',mass:.0095,drag:.00092,speed:853,range:900,cyclic:550,magazine:100,reserve:500,reload:8,spread:1.35,aim:1.1,burst:6,pause:3.6,move:.72,sound:'m240b_762',era:'cold'}
});
const ERAS     ={
 '1944':{label:'1944',kit:{0:{RIFLE:'garand',SCOUT:'garand',MEDIC:'garand',ENGINEER:'garand',SUPPLY:'garand',MARKSMAN:'garand',MG:'bar',AT:'bazooka',BREACHER:'thompson',GRENADIER:'garand',SNIPER:'garand'},
  1:{RIFLE:'kar98',SCOUT:'kar98',MEDIC:'kar98',ENGINEER:'kar98',SUPPLY:'kar98',MARKSMAN:'kar98',MG:'mg42',AT:'schreck',BREACHER:'kar98',GRENADIER:'kar98',SNIPER:'kar98'}},
  armour:{helmet:{wear:.97,limit:320,cover:.5}},nvg:0},
 cold:{label:'the Cold War',kit:{0:{RIFLE:'m14',SCOUT:'m14',MEDIC:'m14',ENGINEER:'m14',SUPPLY:'m14',MARKSMAN:'m14',MG:'m60',AT:'rpg7',BREACHER:'shotgun',GRENADIER:'m14',SNIPER:'m14'},
  1:{RIFLE:'akm',SCOUT:'akm',MEDIC:'akm',ENGINEER:'akm',SUPPLY:'akm',MARKSMAN:'svd',MG:'pkm',AT:'rpg7',BREACHER:'akm',GRENADIER:'akm',SNIPER:'svd'}},
  armour:{helmet:{wear:.95,limit:450,cover:.5},soft:{wear:.45,limit:380,cover:.6}},nvg:.05}
};
S.landingEras=ERAS;
P.landingEra=function(){const D=this.landingDoctrine&&this.landingDoctrine();return D&&ERAS[D.era]?ERAS[D.era]:null;};
const baseOptions=P.weaponOptions;
/* His list is kept with the list and weapon it was made from, and made again only when either is another
   (Engine 6.0): it was built afresh on every one of the few hundred asks a step (factions.js). */
const ERA_LIST=new WeakMap();
P.weaponOptions=function(u     ){
 const list=baseOptions.call(this,u);
 if(!u||u.vehicle||u.mountShooter||u.zombie||u.team==null||u.droneCrew)return list;
 const E=this.landingEra();if(!E)return list;
 const want=E.kit[u.team?1:0][u.weapon];
 if(!want||!W[want])return list;
 let e=ERA_LIST.get(u);
 if(!e||e.list!==list||e.want!==want)ERA_LIST.set(u,e={list,want,out:[want].concat(list.filter((x     )=>x!==want))});
 return e.out;
};
const baseIssue=P.issueKit;
if(baseIssue)P.issueKit=function(u     ){
 const was=!!(u&&u.kitIssued);
 baseIssue.call(this,u);
 if(was||!u||u.vehicle||u.zombie)return;
 const E=this.landingEra();if(!E)return;
 /* No plates in 1944 or for most of the Cold War: a steel helmet, and later a fragmentation vest for some. */
 const r=rngOf(((this.operationSeed||1)^(u.id*2654435761))>>>0),A=E.armour,arm     ={};
 if(A.helmet&&r()<A.helmet.wear)arm.helmet={limit:A.helmet.limit,cover:A.helmet.cover};
 if(A.soft&&r()<A.soft.wear)arm.soft={limit:A.soft.limit,cover:A.soft.cover};
 u.armour=arm.helmet||arm.soft?arm:null;
 u.headgear=arm.helmet?'helmet':u.headgear;
 u.nightSight=r()<E.nvg;
};

/* ---- the drones the period had ------------------------------------------------------------------------------ */

/* None in 1944 or 1960; today's on both sides; the drone war's sky full; the next one's. Each side's share by its
   doctrine (the landing's) and the defence's. */
const baseDroneSetup=P.setup;
P.setup=function(){
 baseDroneSetup.call(this);
 const D=this.landingDoctrine&&this.compactLayout==='beach'?this.landingDoctrine():null;
 if(!D||!this.drones)return;
 const want=D.drones||0;
 if(this.drones.level!==want&&this.droneSetLevel){
  const was=S.settings.drones;
  this.droneSetLevel(want);
  S.settings.drones=was;
  if(want&&this.raiseDroneCrews&&!(this.droneCrews&&this.droneCrews.length))this.raiseDroneCrews();
 }
};
const baseAllowance=P.droneAllowance;
P.droneAllowance=function(team     ){
 const a=baseAllowance.call(this,team);
 const D=this.landingDoctrine&&this.landing?this.landingDoctrine():null;
 if(!D||!D.droneSide)return a;
 const DF=this.landingDefence();
 return a*(team===0?D.droneSide[0]:D.droneSide[1]*(DF&&DF.droneDefence||1));
};

/* For the interface. */
P.doctrineReport=function(){
 const D=this.landingDoctrine&&this.landingDoctrine();if(!D||!this.landing)return null;
 const Lg=this.landing,DF=this.landingDefence();
 /* The next wave due on the beach, by the table. */
 const next=Lg.waves.filter((w     )=>w.touch>this.time&&!w.held).sort((a     ,b     )=>a.touch-b.touch)[0];
 return{doctrine:D.label,like:D.like,defence:DF.label,sea:SEAS[Lg.sea]?SEAS[Lg.sea].label:null,weight:this.landingWeight().label,
  next:next?{in:Math.max(0,Math.round(next.touch-this.time)),what:next.note}:null,touchdown:Math.round(Lg.touchdown||0),hour:Lg.hour||HOUR,
  vehicles:(this.vehicles||[]).filter((v     )=>v.team===0&&v.landingVehicle&&v.hp>0&&!v.knockedOut).length,
  lost:(this.vehicles||[]).filter((v     )=>v.team===0&&v.landingVehicle&&(v.hp<=0||v.knockedOut||v.sunk)).length,
  helis:(Lg.helis||[]).filter((h     )=>h.state!=='GONE'&&h.state!=='DOWN').length,fires:Lg.fireLog||[]};
};
})();
