/* Crew conduct, bodies, the storm, brass, loadouts, the reins and the AI.

   What these check is shape and direction rather than golden numbers: that a vehicle whose
   driver has been killed keeps rolling, that a dead man in a seat has to be got out of it
   before anybody else can use it, that a bullet moves a body by centimetres and the man's own
   run moves it by metres, that thunder arrives after the flash by the distance over the speed
   of sound, that asking the weather a question does not move the battle's dice, that a varied
   loadout is a different load and not a bigger one, that a section handed to its own commander
   fights and one taken back stops, and that armour keeps away from the thing that kills armour. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,{dist,clamp}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

function field(seed,extra){
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',
  environment:'barren',fires:'off',squads:3,scenario:'none',compactLayout:'',mapSize:180,
  armour:'full',fireSupport:'none',...extra};
 return new S(seed);
}
function run(s,seconds){for(let i=0;i<seconds*30;i++)s.step(1/30);}

/* A single vehicle on ground with a long clear run ahead of it, and nothing else happening. */
function bench(seed,cls,extra){
 const s=field(seed,extra);
 run(s,1);
 for(const u of s.units){u.alive=false;u.dead=true;}
 for(const v of s.vehicles)v.editorRemoved=true;
 /* Nothing else happening: with everybody gone the battle would be decided, and the aftermath's relief
    sections walk up and put grenades on the bench (Field Kit 3.1: they take cover further out, in reach). */
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 let spot=null;
 /* (Verges 7.147.8) level across the vehicle's width all the way, where the map has such a run (not astride a road's
    edge and its ditch: the wider ditches moved the first clear spot from a lane's middle to its edge, and the Mule ran
    along the verge); else, as before, the first clear one */
 for(const level of [.2,Infinity])
 for(let x=20;x<s.map.w-40&&!spot;x+=3)for(let y=14;y<s.map.h-14&&!spot;y+=3){
  let ok=true;
  for(let d=0;d<32&&ok;d+=2)if(s.blocked(x+d,y,2.6,true)||Math.abs(s.heightAt(x+d,y+2)-s.heightAt(x+d,y-2))>level)ok=false;
  if(ok)spot={x,y};
 }
 assert(spot,'no clear ground to test a vehicle on');
 const v=s.makeVehicle(0,cls,{x:spot.x,y:spot.y,angle:0},cls+'-bench');
 v.editorRemoved=false;
 return{s,v};
}
/* Get it moving, then take the driver out of it at speed. */
function killDriver(s,v,seconds=4){
 for(let i=0;i<seconds*30;i++){s.step(1/30);v.path=[{x:v.x+30,y:v.y}];}
 const speed=s.vehicleSpeed(v);
 const index=v.crew.findIndex(c=>c.station==='Driver');
 s.injureCrew(v,index,2,'round through the vision block',null);
 return speed;
}

/* ---- crew conduct ------------------------------------------------------------------------- */

test('A vehicle whose driver is killed at speed keeps rolling',()=>{
 /* Tracked and wheeled, because the two stop completely differently: final drives take a
    tracked vehicle in a couple of seconds and a wheeled one runs on. */
 const tracked=bench(4242,'carrier'),wheeled=bench(4242,'utility');
 const ta=killDriver(tracked.s,tracked.v),wa=killDriver(wheeled.s,wheeled.v);
 assert(ta>1&&wa>1,'the benches never got moving: '+ta.toFixed(2)+' / '+wa.toFixed(2));
 assert(tracked.v.derelict&&wheeled.v.derelict,'nobody noticed the driver had stopped driving');
 const from={x:tracked.v.x,y:tracked.v.y},wfrom={x:wheeled.v.x,y:wheeled.v.y};
 run(tracked.s,12);run(wheeled.s,12);
 const rolled=dist(tracked.v,from),wrolled=dist(wheeled.v,wfrom);
 assert(rolled>.4,'a fifteen-tonne carrier at '+ta.toFixed(1)+' m/s stopped dead: '+rolled.toFixed(2)+' m');
 assert(wrolled>rolled,'a wheeled vehicle stopped no further than a tracked one ('+
  wrolled.toFixed(1)+' vs '+rolled.toFixed(1)+' m)');
 assert(wrolled<60,'a driverless vehicle crossed the map: '+wrolled.toFixed(1)+' m');
});

test('Nobody is steering, so it does not travel in a straight line',()=>{
 const {s,v}=bench(4242,'utility');
 killDriver(s,v);
 const heading=v.angle;
 run(s,8);
 assert(Math.abs(v.angle-heading)>.01,'a vehicle with nobody at the wheel held its course exactly');
 assert(Math.abs(v.angle-heading)<1.2,'a driverless vehicle turned like a driven one');
});

test('All three ways of losing a driver happen, and none of them is the only one',()=>{
 /* (the chassis 7.27) on its body a vehicle's gearbox says whether the feet coming off can stall it: an automatic's
    converter cannot (its engine idles against the held output), a hand-worked clutch can (crew.js releaseControls). With
    the chassis on, the Mule (an automatic) coasts or runs on, and the stall is looked for where it can happen, in the
    Saker's 1944 crash box. */
 const CH=!!(S.chassisModel&&S.chassisModel.on);
 const seen={},count=(cls)=>{for(let seed=1;seed<=24;seed++){
  const {s,v}=bench(seed*97,cls);
  killDriver(s,v);
  const mode=v.derelict?v.derelict.mode:'none';
  seen[mode]=(seen[mode]||0)+1;
 }};
 count('utility');
 if(CH){assert(!seen.stalled,'an automatic stalled: '+JSON.stringify(seen));count('saker');}
 for(const mode of ['coasting','runaway','stalled'])
  assert(seen[mode]>0,'no vehicle in twenty-four operations ever came out as '+mode+': '+JSON.stringify(seen));
 assert(seen.coasting>seen.runaway,'a runaway is not supposed to be the usual case');
});

test('A body in the seat has to be got out of it before anybody else can use it',()=>{
 const {s,v}=bench(4242,'carrier');
 const index=v.crew.findIndex(c=>c.station==='Driver');
 const dead=v.crew[index];
 s.injureCrew(v,index,2,'test',null);
 assert.equal(dead.condition,'Dead');
 assert(dead.seatFreeAt>s.time,'the seat was free the instant he died');
 /* Nobody takes it while he is in it, however long the swap timer says. */
 run(s,Math.max(0,dead.seatFreeAt-s.time)-1);
 assert(!s.vehicleDriven(v),'somebody drove off with a dead man in the driver\'s seat');
 const note=s.vehicleCrewNote(v);
 assert(/out of the driver's seat/.test(note),'the vehicle does not say what it is waiting for: '+note);
 /* And afterwards somebody does. */
 run(s,90);
 assert(s.vehicleDriven(v),'the seat was never filled: '+s.vehicleCrewNote(v));
 assert(s.vehicleMobility(v)>0,'the vehicle has a driver and still cannot move');
});

test('A tank that loses its loader puts a spare in the seat',()=>{
 const {s,v}=bench(4242,'tank');
 /* Four stations and four men; take the loader and give the vehicle a fifth man to find. */
 const loader=v.crew.find(c=>c.station==='Loader');
 const slow=s.loadFactor(v);
 v.crew.push({id:v.id+':crew:spare',name:'Spare Crewman',role:'Loader',station:'Spare',
  injury:0,condition:'Able',stunUntil:0,dismounted:false,cause:null,stress:0});
 s.injureCrew(v,v.crew.indexOf(loader),2,'test',null);
 run(s,120);
 const now=s.stationCrew(v,'Loader');
 assert(now&&s.crewAble(now),'the loader\'s seat stayed empty with a spare man sitting there');
 assert(s.loadFactor(v)<=slow*1.2,'the gun is still loading at the commander\'s rate');
});

test('A driverless vehicle runs into things, and the people in it are thrown forward',()=>{
 /* Aim one at a wall rather than waiting for chance to find one. */
 const {s,v}=bench(4242,'utility');
 killDriver(s,v);
 if(v.derelict)v.derelict.speed=Math.max(v.derelict.speed,4);
 const before=v.structure;
 const hurt=()=>v.crew.filter(c=>c.condition!=='Able').length;
 const was=hurt();
 /* Put a wall in front of it and let it arrive. */
 const ahead={x:v.x+Math.cos(v.angle)*9,y:v.y+Math.sin(v.angle)*9};
 const wall=s.object(ahead.x,ahead.y,4,4,2.4,'brick',900);
 s.rebuildSpatial();
 run(s,10);
 assert(v.structure<before,'it drove through a brick wall without noticing');
 assert(hurt()>=was,'nobody inside was even shaken by the collision');
 void wall;
});

test('Half the crew down and the rest get out',()=>{
 const {s,v}=bench(4242,'carrier');
 for(const station of ['Gunner','Commander']){
  const c=v.crew.find(x=>x.station===station);
  s.injureCrew(v,v.crew.indexOf(c),2,'test',null);
  c.stress=1;
 }
 for(const c of v.crew)c.stress=1;
 run(s,40);
 assert(v.knockedOut||v.bailedOut,'two of three crew hit and the last man stayed in it');
});

/* ---- bodies ------------------------------------------------------------------------------- */

/* One man, alone, so that what is measured is the fall and not the battle.

   `transport:'none'` as well as `armour:'none'`: a utility vehicle is not armour and is not
   turned off by turning armour off, which is the whole point of the setting — so a bench that
   wants an empty field has to ask for one. */
function lone(seed){
 const s=field(seed,{armour:'none',transport:'none'});
 run(s,1);
 for(const u of s.units)if(u.id>0){u.alive=false;u.dead=true;}
 const u=s.units[0];
 Object.assign(u,{manual:true,posture:'stand',suppression:0,x:30,y:40,path:[]});
 return{s,u};
}
const ROUND=(region,mass,speed,energy)=>({vx:speed,vy:0,vz:0,mass,energy,hitRegion:region,
 owner:1,x:0,y:0,z:1.6,ignored:new Set()});

test('A bullet moves a body by centimetres and his own run moves it by metres',()=>{
 /* The heaviest single small-arms event in the game, against a man standing still. */
 const still=lone(5150);
 still.s.applyProjectileHit(still.u,ROUND('brain',.042,890,16600));
 const body=still.u.body;
 assert(body,'a man shot through the head did not go down');
 assert(body.fromRound>.05&&body.fromRound<.5,
  'a .50 moved the body '+body.fromRound.toFixed(2)+' m, which is neither centimetres nor honest');

 /* The same round, against a man who was running. */
 const moving=lone(5150);
 moving.u.goal={x:70,y:40};moving.u.path=[{x:70,y:40}];
 for(let i=0;i<60;i++){moving.s.step(1/30);if(!moving.u.path.length)moving.u.path=[{x:70,y:40}];}
 assert(moving.u.groundSpeed>1,'the bench never got him moving');
 moving.s.applyProjectileHit(moving.u,ROUND('brain',.042,890,16600));
 const running=moving.u.body;
 assert(running.travel>running.fromRound*1.5,
  'his own momentum ('+(running.travel-running.fromRound).toFixed(2)+' m) should dominate the '+
  'round\'s ('+running.fromRound.toFixed(2)+' m)');
 assert(running.travel>body.travel,'being hit at a run moved him no further than standing still');
});

test('How a man goes down depends on what stopped working',()=>{
 const brain=lone(611);
 brain.s.applyProjectileHit(brain.u,ROUND('brain',.0095,830,3300));
 assert.equal(brain.u.body.mode,'dropped','a round through the brain did not drop him');
 assert.equal(brain.u.body.braced,false,'a man whose brain was hit put his hands out');

 const prone=lone(612);
 prone.u.posture='prone';prone.u.wasPosture='prone';
 prone.s.addWound(prone.u,'chest',1.6,'test',3300,1);
 assert.equal(prone.u.body.mode,'slumped','a man already on the ground had a long way to fall');
 assert(prone.u.body.travel<.35,'a prone man was carried '+prone.u.body.travel.toFixed(2)+' m');
});

test('A hit that does not put a man down still moves him, and only just',()=>{
 const {s,u}=lone(613);
 const from={x:u.x,y:u.y};
 s.applyProjectileHit(u,ROUND('arms',.004,900,300));
 assert(u.alive,'a graze to the arm killed him');
 assert(u.flinchUntil>s.time,'he was hit and did not react at all');
 const moved=dist(u,from);
 assert(moved>0&&moved<.6,'a graze displaced him '+moved.toFixed(2)+' m');
});

test('The fall takes time, ends, and leaves the body where it stopped',()=>{
 /* A man this round puts down: whether one round does is a roll of the wound model's, and which seed's man it does
    it to moved when the dice became each man's own (Minds 5.2). The fall is what is tested, not the roll. */
 let s,u;
 for(const seed of [614,615,616,617,618,619]){({s,u}=lone(seed));s.applyProjectileHit(u,ROUND('chest',.0095,830,3300));if(u.body)break;}
 const b=u.body;
 assert(b.fall<1,'the collapse was over in the frame it started');
 run(s,3);
 assert(b.settled&&b.fall===1,'the body never settled');
 const where={x:u.x,y:u.y};
 run(s,20);
 assert(dist(u,where)<.05,'a settled body kept moving');
 assert(/momentum|down|flat/i.test(s.collapseNote(u)||''),'no readable note: '+s.collapseNote(u));
});

test('Blood in the air is thrown, lands, and is not a fountain',()=>{
 const {s,u}=lone(615);
 u.armour=null;          // the blood is the point: a man with no plate in the way (Factions 4.3)
 s.applyProjectileHit(u,ROUND('chest',.0095,830,3300));
 const drops=s.effects.filter(e=>e.type==='blood');
 assert(drops.length>0&&drops.length<=8,'droplets: '+drops.length);
 assert(drops.every(d=>Number.isFinite(d.x+d.y+d.z+d.vx+d.vy+d.vz)),'a droplet left the number line');
 run(s,2);
 assert(!s.effects.some(e=>e.type==='blood'&&!e.landed&&e.z>2),'droplets hanging in the air');
});

test('Men shot from one direction do not all lie the same way',()=>{
 /* The defect this catches: the body was laid along the direction the round was going, so a
    section shot from one firing line lay pointing the same way, like a row of compass needles.
    Twenty men, every one hit by a round travelling due east. */
 const s=field(4242,{armour:'none'});
 run(s,1);
 const men=s.units.filter(u=>u.team===0).slice(0,20);
 men.forEach((u,i)=>{
  Object.assign(u,{x:20+(i%5)*3,y:20+Math.floor(i/5)*3,posture:'stand',wasPosture:'stand',
   groundSpeed:0,alive:true,dead:false,incapacitated:false,body:null,manual:true,armour:null});   // how they lie, not what stopped it
  s.applyProjectileHit(u,{vx:830,vy:0,vz:0,mass:.0095,energy:3300,
   hitRegion:i%4?'chest':'brain',owner:1,x:u.x,y:u.y,z:1.4,ignored:new Set()});
 });
 const bodies=men.filter(u=>u.body);
 assert(bodies.length>12,'only '+bodies.length+' of twenty went down');
 const heading=b=>((b.lie%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
 const angles=bodies.map(u=>heading(u.body));
 /* Spread across the compass rather than clustered on the bearing of the incoming round. */
 const quadrants=new Set(angles.map(a=>Math.floor(a/(Math.PI/2))));
 assert(quadrants.size>=3,'every body lies in '+quadrants.size+' quadrant(s) of the compass');
 /* And they are not all in the same attitude either. */
 const attitudes=new Set(bodies.map(u=>u.body.settle));
 assert(attitudes.size>=2,'every one of them landed '+[...attitudes][0]+' down');
 /* Each has its own limbs, so no two are drawn the same even within one attitude. */
 const limbs=new Set(bodies.map(u=>JSON.stringify(u.body.limbs)));
 assert.equal(limbs.size,bodies.length,'two bodies have identical limbs');
});

test('A whole battle produces bodies and none of them breaks anything',()=>{
 /* (On the rail 7.37.19: the battle's eye now looks through the men's sights, so every battle runs differently; a battle where fewer than four go down in 150 s is passed over for the next, since what this asks is of the bodies, not of how many) */
 let s,down=[];
 for(const seed of [881,884,883]){s=field(seed);s.setAutoplay(true);run(s,150);down=s.units.filter(u=>u.body);if(down.length>3)break;}
 assert(down.length>3,'nobody went down in 150 s of fighting');
 assert(down.every(u=>Number.isFinite(u.x+u.y)),'a body left the number line');
 assert(down.every(u=>u.body.settled||s.time-u.body.born<2.1),'a fall never finished');
 const modes=new Set(down.map(u=>u.body.mode));
 assert(modes.size>1,'every casualty in the battle fell the same way');
});

/* ---- the storm ------------------------------------------------------------------------------ */

test('A storm is a sequence of events, and the thunder arrives after the flash',()=>{
 const s=field(7331,{weather:'STORM',fires:'normal'});
 assert.equal(s.weather,'STORM');
 assert(s.visibility<=.5,'a thunderstorm did not reduce visibility');
 assert(s.wind.speed>=9,'a storm with a still wind: '+s.wind.speed.toFixed(1));
 const heard=[];
 s.onSound=(type,p)=>{if(type==='thunder')heard.push({at:s.time,p});};
 run(s,240);
 assert(s.strikes.length>0,'four minutes of thunderstorm and no lightning');
 for(const strike of s.strikes){
  const delay=strike.thunderAt-strike.at;
  assert(Math.abs(delay-strike.distance/343)<1e-6,
   'thunder did not travel at the speed of sound');
  assert(strike.flash>0&&strike.flash<=1,'a flash outside the unit interval');
 }
 assert(heard.length>0,'nobody heard any of it');
});

test('Asking the weather a question does not move the battle',()=>{
 /* The same operation, with the storm's own stream drawn from a hundred times in the middle of
    it. If the weather were rolling on the combat sequence this would come out differently. */
 const a=field(4242);a.setAutoplay(true);run(a,60);
 const b=field(4242);b.setAutoplay(true);
 run(b,30);
 /* The crew stream is one stream per vehicle and is part of the combat sequence (crew.js): what a
    driverless vehicle does is a fact about the battle. What must hold is that drawing from one
    vehicle's stream moves nothing else — so it is drawn from a vehicle that is not in the battle. */
 const probe={id:'probe'};
 for(let i=0;i<100;i++){b.stormRandom();b.bodyRandom();b.casingRandom();b.crewRandom(probe);}
 run(b,30);
 assert.equal(a.stats.shots,b.stats.shots,'the presentation streams moved the battle');
 assert.equal(a.casualtyStats.killed,b.casualtyStats.killed,'the presentation streams changed the casualties');
});

test('Lightning can set something alight, and hardly ever does',()=>{
 /* The mechanism rather than the weather: a strike put next to a timber building two hundred
    times, counting how many of them take. Running actual storms to find out costs half an hour
    of simulated time per fire and tells you the same thing with worse resolution. */
 const s=field(4242,{weather:'STORM',fires:'normal'});
 const timber=s.objects.filter(o=>o.hp>0&&o.material==='wood'&&!o.burning);
 const brick=s.objects.filter(o=>o.hp>0&&o.material==='brick'&&!o.burning);
 assert(timber.length||brick.length,'nothing on this map could burn at all');
 const rate=(list,tries)=>{
  let lit=0;
  for(let i=0;i<tries;i++){
   const o=list[i%list.length];
   o.burning=null;
   s.fires=[];
   s.stormGroundStrike({x:o.x,y:o.y,at:s.time,distance:0,onMap:true});
   if((s.fires||[]).some(f=>f.source==='struck by lightning'))lit++;
  }
  return lit/tries;
 };
 const wood=timber.length?rate(timber,200):null;
 const masonry=brick.length?rate(brick,200):null;
 if(wood!==null){
  assert(wood>0,'two hundred strikes on timber started nothing at all');
  assert(wood<.6,'lightning set fire to '+Math.round(wood*100)+'% of the timber it hit');
 }
 if(wood!==null&&masonry!==null)
  assert(masonry<=wood,'masonry caught more readily than timber');
 /* And the strike itself frightens the men near it without hurting them. */
 const s2=field(4242,{weather:'STORM'});
 run(s2,1);
 const u=s2.units.find(x=>x.alive);
 u.suppression=0;
 const wounds=(u.wounds||[]).length;
 s2.stormGroundStrike({x:u.x,y:u.y,at:s2.time,distance:0,onMap:true});
 assert(u.suppression>0,'a strike beside him did not make him duck');
 assert.equal((u.wounds||[]).length,wounds,'lightning wounded somebody');
});

/* ---- brass --------------------------------------------------------------------------------- */

test('Every round fired leaves a case, and the heap is bounded',()=>{
 const s=field(4242);
 s.setAutoplay(true);
 run(s,120);
 assert(s.casings.length>20,'a two-minute firefight left '+s.casings.length+' cases');
 assert(s.casings.length<=S.casingModel.max,'the heap grew without limit');
 assert(s.casings.every(c=>Number.isFinite(c.x+c.y+c.z)),'a case left the number line');
 run(s,20);
 assert(s.casings.filter(c=>c.rest).length>0,'nothing ever landed');
 assert(s.casings.every(c=>!c.rest||c.bounced<=1),'brass is bouncing like a ball');
});

test('A coaxial gun keeps its cases and a mount fires real rounds',()=>{
 const s=field(4242);
 s.setAutoplay(true);
 /* The defect this catches: a mount had no `hp`, so the core firing solution's condition term
    came out NaN and one round in nine left the muzzle with a velocity of NaN. */
 let mountShots=0,bad=0;
 const shoot=s.shoot.bind(s);
 s.shoot=(u,t)=>{
  const before=s.projectiles.length;
  const r=shoot(u,t);
  if(u&&u.mountShooter){
   mountShots++;
   for(let i=before;i<s.projectiles.length;i++)
    if(!Number.isFinite(s.projectiles[i].vx+s.projectiles[i].vy+s.projectiles[i].vz))bad++;
  }
  return r;
 };
 run(s,150);
 assert(mountShots>0,'no mount fired at all');
 assert.equal(bad,0,bad+' of '+mountShots+' mount rounds were launched with no velocity');
 const v=s.vehicles.find(x=>(x.mounts||[]).some(m=>m.kind==='coax'));
 if(v)assert(s.ejectCase(v.mounts.find(m=>m.kind==='coax'),{caliber:'7.62×51 mm',magazine:100})===null,
  'a coaxial gun threw its cases out of the turret');
});

/* ---- loadouts ------------------------------------------------------------------------------- */

test('A varied loadout is a different load, not a bigger one',()=>{
 const mixes=[],rings={};
 for(let seed=1;seed<=14;seed++){
  const s=field(seed*131+7,{vehicleLoadout:'varied'});
  for(const v of s.vehicles){
   const cls=s.vehicleClass(v);
   if(cls.key==='tank'&&v.ammo)mixes.push({...v.ammo,total:v.reserveRounds});
   const ring=(v.mounts||[]).find(m=>m.kind==='pintle');
   if(ring&&!cls.guns.length)rings[ring.mountGun]=(rings[ring.mountGun]||0)+1;
  }
 }
 assert(mixes.length>4,'no tanks were fielded to look at');
 const nominal=Object.values(S.weaponProfiles.culverin120.natures).reduce((a,x)=>a+x.rounds,0);
 for(const m of mixes)assert(m.total<=nominal,
  'a tank came out carrying '+m.total+' rounds; the racks hold '+nominal);
 const shares=mixes.map(m=>m.ap/m.total);
 assert(Math.max(...shares)-Math.min(...shares)>.15,
  'every tank came out with the same mix');
 assert(Object.keys(rings).length>1,'a ring mount was always the same gun: '+JSON.stringify(rings));
});

test('Doctrinal and chosen loads are exactly what they say',()=>{
 const doctrine=field(999,{vehicleLoadout:'doctrine'});
 const tank=doctrine.vehicles.find(v=>v.vehicleClass==='tank');
 assert.deepEqual(tank.ammo,{ap:24,he:18},'the doctrinal load is not the class load');
 assert(/APFSDS/.test(doctrine.loadoutNote(tank)),'no readable note: '+doctrine.loadoutNote(tank));

 S.vehicleLoadouts={tank:{natures:{ap:6,he:30}},utility:{ring:'mk19'}};
 const chosen=field(999,{vehicleLoadout:'custom'});
 const mine=chosen.vehicles.find(v=>v.vehicleClass==='tank');
 assert.deepEqual(mine.ammo,{ap:6,he:30},'the chosen load was not carried');
 assert(/little to give the infantry|short of armour-piercing/.test(chosen.loadoutNote(mine)),
  'a lopsided load was not reported as one: '+chosen.loadoutNote(mine));
 S.vehicleLoadouts={};
});

test('An authored scene is not re-rolled behind the player',()=>{
 const a=field(4242,{mode:'sandbox'});
 const b=field(4242,{mode:'sandbox'});
 assert.equal(a.loadoutMode(),'doctrine','a sandbox drew a random load');
 assert.equal(b.loadoutMode(),'doctrine');
});

/* ---- the reins ------------------------------------------------------------------------------- */

test('By default the player commands and nothing moves without him',()=>{
 const s=field(2025,{armour:'carriers'});
 assert.equal(s.reinsOf(s.squads.find(q=>!q.team).key,0),'player');
 const start=new Map(s.units.filter(u=>!u.team).map(u=>[u.id,{x:u.x,y:u.y}]));
 run(s,40);
 /* Not zero. Casualty care and a man's own stress move people whoever is holding the reins:
    a medic crosses to somebody who is bleeding and a frightened man gets behind a wall, and
    neither of those is the planner advancing a section. What must not happen is the SECTION
    moving. Only men who were there at the start are asked: a vehicle knocked out during the run
    puts its crew on the ground as a section of their own, and they have no start to measure from. */
 /* Towards the enemy, that is: a section waiting for orders gets down into cover spread out where it is
    (Field Kit 3.1, the harbour), which moves men sideways and back, and is not an advance. */
 const ahead=Math.sign(s.bases[1]-s.bases[0])||1;
 const advanced=s.units.filter(u=>!u.team&&u.alive&&start.has(u.id)&&
  (u.x-start.get(u.id).x)*ahead>10).length;
 /* The section is what must not move; a man or three into a fire position is a man's own (and an army that spreads
    its harbour wider, as the Coalition does since Factions 4.3, spreads it forward as well as back). */
 for(const q of s.squads.filter(q=>!q.team)){
  const men=s.units.filter(u=>u.squad===q.key&&u.alive&&start.has(u.id));if(!men.length)continue;
  const moved=men.reduce((a,u)=>a+(u.x-start.get(u.id).x)*ahead,0)/men.length;
  assert(moved<6,q.key+' advanced '+moved.toFixed(1)+' m without being told to');
 }
 assert(advanced<=4,advanced+' men advanced without being told to');
});

test('A section handed to its own commander fights, and one taken back stops',()=>{
 /* Six battles, judged together (Cores 5.4): a frightened man in cover moves on his own whoever holds his section,
    and in one battle of a few dozen men how many happen to is a handful either way — over eighteen seeds an average of
    three or four under the player against fifteen or sixteen under the AI, in 5.3 and 5.4 alike, with this seed's
    count on the line in 5.4. What is tested is that the planner stops moving them. Three battles were not enough to
    say it with: with bodies under the men (Move 6.1) the first three came out at 23 held against 38, on the line, while
    over nine seeds the share still moving under the player was the same with the body as without it (47 of 136
    against 46 of 137); six put the question to more men than the dice of three. */
 let fighting=0,held=0;
 for(const seed of [2025,2026,2027,2028,2029,2030]){
 const s=field(seed,{armour:'carriers'});
 /* Measured as the same question asked twice of the same battle: how many men moved a section's
    worth of ground in forty-five seconds while their own commanders had them, and how many did
    while the player had them and said nothing. Comparing the two is the honest test — a
    handful of men will always be moving for reasons that are nothing to do with the planner,
    because a medic goes to a casualty whoever is in charge. */
 /* Men moved BY THE PLANNER, which is the thing the reins govern. A medic crossing to somebody
    who is bleeding and a man carrying a casualty back are moving for reasons that have nothing
    to do with who is holding the section, and counting them made the measurement useless: on
    one run the player-held phase produced the same number of movers as the AI-held one, all of
    them stretcher work. Men who were not there when the sample started — a bailed-out crew
    becomes a section of its own — are not part of the question either. */
 const carrying=u=>u.treating!=null||u.dragging!=null||u.carried||u.mounted;
 const sample=seconds=>{
  const from=new Map(s.units.filter(u=>!u.team&&!carrying(u)).map(u=>[u.id,{x:u.x,y:u.y}]));
  run(s,seconds);
  return s.units.filter(u=>!u.team&&u.alive&&!carrying(u)&&from.has(u.id)&&
   dist(u,from.get(u.id))>8).length;
 };
 s.setAllReins('auto');
 run(s,15);
 fighting+=sample(45);
 s.setAllReins('player');
 held+=sample(45);
 }
 assert(fighting>6,'the company was handed over and only '+fighting+' men did anything in six battles');
 /* Not zero under the player. A frightened man gets behind a wall on his own initiative —
    people.js has done that since long before the reins existed and it is not the planner
    advancing a section. What must be true is that the planner stops moving them. */
 assert(held<fighting&&held<=Math.max(9,fighting*.6),
  'taking the reins back changed little: '+held+' men still moving against '+fighting+
  ' while the AI had them, over six battles');
});

test('An order to a section on auto is obeyed and then handed back',()=>{
 const s=field(2025,{armour:'carriers'});
 s.setAllReins('auto');
 run(s,15);
 const u=s.units.find(v=>!v.team&&v.alive);
 s.groupOrder([u.id],'move',{x:u.x+10,y:u.y});
 assert(!s.aiControls(u),'his commander took him back the instant the order was given');
 assert(u.manualUntil>s.time,'the order put no hold on the section at all');
 /* Watched until his commander has him back rather than looked at once at the end: the section
    is fighting, and a man looked at a minute and a half later may simply be dead, which says
    nothing about who is holding him. */
 let back=false;
 for(let i=0;i<(S.reinsModel.maxHold+10)*30&&!back;i++){s.step(1/30);back=s.aiControls(u);}
 assert(back||s.sectionReins(u)!=='auto',
  'the order held the section for good; it was supposed to be handed back');
});

test('Holding orders are held until the player says otherwise',()=>{
 const s=field(2025,{armour:'carriers'});
 s.setAllReins('auto');
 run(s,10);
 const u=s.units.find(v=>!v.team&&v.alive);
 s.groupOrder([u.id],'hold',null);
 assert(u.manualUntil-s.time>=S.reinsModel.maxHold-1,
  'a man told to hold was picked up again in '+(u.manualUntil-s.time).toFixed(0)+' s');
});

/* ---- the AI --------------------------------------------------------------------------------- */

test('Armour opens the range on an anti-tank team',()=>{
 const s=field(771);
 s.setAutoplay(true);
 run(s,1);
 for(const u of s.units)u.alive=false;
 const v=s.vehicles.find(x=>x.vehicleClass==='tank'&&x.team===0);
 for(const o of s.vehicles)if(o!==v)o.editorRemoved=true;
 /* Ground the tank can actually be driven off — a clear line through a spot does not mean a
    route out of it — with a man forty metres away that it can see. */
 let spot=null;
 for(let x=44;x<s.map.w-44&&!spot;x+=2)for(let y=16;y<s.map.h-16&&!spot;y+=2){
  if(s.blocked(x,y,2.6,true)||s.blocked(x+40,y,.4))continue;
  v.x=x;v.y=y;
  if(!s.pathTo(v,{x:x-30,y},true).length)continue;
  if(!s.ray({x,y,z:2},{x:x+40,y,z:1.4}))spot={x,y};
 }
 assert(spot,'no ground on this map to bench a tank on');
 v.x=spot.x;v.y=spot.y;v.path=[];
 const at=s.units.find(u=>u.team===1);
 Object.assign(at,{alive:true,dead:false,incapacitated:false,weapon:'AT',x:spot.x+40,y:spot.y,
  seen:[],suppression:0,manual:true,path:[],hp:100});
 s.ensureWeapon(at);
 const before=dist(v,at);
 /* The furthest it got, not where it finished: once it has broken contact the threat is no
    longer known and the ordinary plan takes the vehicle wherever the battle is, which is the
    correct behaviour and would otherwise read as the standoff having failed. */
 let furthest=before;
 for(let i=0;i<30*40;i++){s.step(1/30);at.path=[];furthest=Math.max(furthest,dist(v,at));}
 /* Since 2.1 a tank's machine guns hit what they are aimed at — their rounds used to strike the
    tank's own hull first — so a tank can end the threat before it has finished backing off.
    Either answer is the tank doing something about the man; sitting still is not.
    Raise 7.124: and the man himself turns as a body. On this seed he turns back to face the tank and comes up to a
    crouch to fire at 2.8 s, and the tank's machine gun puts him down with its first burst at 3.1 s, before it has
    needed to move; his wound says whose round it was. */
 const byTank=(at.wounds||[]).some(w=>String(w.by||'').split(':')[0]===v.id);
 const handled=!at.alive&&(furthest>before+3||byTank);
 assert(furthest>before+15||handled,'a tank stayed at '+furthest.toFixed(0)+
  ' m from an anti-tank team it could see, having started at '+before.toFixed(0));
});

test('A crew does something about a rocket that is already in the air',()=>{
 const s=field(3120);
 s.setAutoplay(true);
 let smoke=0;
 const log=s.log.bind(s);
 s.log=(title,body)=>{if(/SMOKE/.test(title))smoke++;return log(title,body);};
 run(s,240);
 assert(smoke>0,'not one vehicle fired smoke in five minutes of anti-tank fire');
});

test('The opposing commander changes his mind about the battle, and says why',()=>{
 const s=field(3120);
 s.setAutoplay(true);
 const changes=[];
 const log=s.log.bind(s);
 s.log=(title,body)=>{if(/^STANCE/.test(title))changes.push(title);return log(title,body);};
 run(s,180);
 assert(changes.length>0,'the stance never changed on either side in five minutes');
 const want=s.commanderStance(1);
 assert(want&&want.why&&S.stances[want.key],'the commander produced no readable decision');
});

/* Wheeled transport is drawn per operation from its own hash of the seed, so an operation that
   fields a vehicle with seats has to be looked for. Looked for once.

   Not on barren ground. An operation with no buildings on it is one long field of fire, so
   every section is in contact from the first minute and nobody in this simulation gets into a
   vehicle while anything is being shot at — which is correct behaviour and makes barren ground
   the one map on which this can never be observed. */
let seatedSeed=null;
const carried=seed=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',
  fires:'off',squads:3,mapSize:180,armour:'full',fireSupport:'none'};
 return new S(seed);
};
function withSeats(){
 if(seatedSeed===null)
  for(let seed=1;seed<200&&seatedSeed===null;seed++){
   const candidate=carried(seed*37+3);
   if(candidate.vehicles.some(v=>(candidate.vehicleClass(v).seats||0)>0))seatedSeed=seed*37+3;
  }
 assert(seatedSeed!==null,'no operation fielded a vehicle with seats');
 return carried(seatedSeed);
}

test('A section with a long way to go gets in the vehicle, and out of it before it arrives',()=>{
 /* Set the situation up rather than waiting for a generated battle to produce it: a section,
    an empty vehicle beside it, a long way to go and nothing in contact. Those are the stated
    preconditions and this is what they are supposed to produce. */
 const s=withSeats();
 s.setAutoplay(true);
 run(s,2);
 const v=s.vehicles.find(x=>(s.vehicleClass(x).seats||0)>0&&x.team===0);
 assert(v,'no friendly vehicle with seats');
 s.debus(v.id,'clearing the bench');
 /* Everybody hostile a long way off, so nothing is in contact anywhere. Moved rather than
    killed: a side with nobody left on it ends the operation, and an operation that has ended
    does not step, so killing them stops the very thing being measured. */
 /* The corner furthest from the vehicle. A fixed corner was sixty metres from it on this map,
    and a section that can see the enemy at sixty metres rightly gets out of a thin-skinned
    vehicle rather than riding in it. */
 const far={x:v.x<s.map.w/2?s.map.w-6:6,y:v.y<s.map.h/2?s.map.h-6:6};
 for(const u of s.units)if(u.team===1){
  u.x=clamp(far.x,2,s.map.w-2);u.y=clamp(far.y,2,s.map.h-2);
  u.seen=[];u.path=[];u.roe='hold';u.manual=true;
 }
 /* And their armour, and whatever was already in the air. Since boarding takes the seconds it
    takes and passengers share what happens to the vehicle, a tank shell or a rocket fired in the
    first two seconds arrives while the section is getting in — which is a fight, not the bench. */
 for(const x of s.vehicles)if(x.team===1)x.editorRemoved=true;
 s.projectiles=[];s.incoming=[];s.aircraft=[];
 const squad=s.squads.find(q=>!q.team&&s.units.some(u=>u.alive&&u.squad===q.key));
 const men=s.units.filter(u=>u.alive&&u.squad===squad.key);
 assert(men.length>1,'the section is too small to be worth carrying');
 /* Put the section beside the vehicle, and the objective a long way from both. */
 men.forEach((u,i)=>{u.x=v.x+(i%3)*1.4-1.4;u.y=v.y+Math.floor(i/3)*1.4+3;
  u.seen=[];u.suppression=0;u.manual=false;u.manualUntil=0;});
 /* Ninety metres away and inside the map, whichever side of it the vehicle happens to be on. */
 const away=v.x<s.map.w/2?1:-1;
 const goal={x:clamp(v.x+90*away,8,s.map.w-8),y:clamp(v.y,8,s.map.h-8)};
 assert(dist(goal,v)>S.embarkModel.rideAt,'the bench did not put the objective far enough away');
 /* The section is given somewhere a long way off to go, the way its company commander would, and
    nothing is reported anywhere near it. */
 s.giveSectionTask(squad.key,S._newTask('MOVE',goal,{by:'company',reason:'bench'}));
 for(let i=0;i<3;i++)s.step(1/30);
 for(const u of s.units)if(u.team===1){u.x=clamp(far.x,2,s.map.w-2);u.y=clamp(far.y,2,s.map.h-2);u.seen=[];}
 s.companyNode(0).reports=[];for(const node of Object.values(s.commandNet.squads))node.reports=[];
 for(const u of s.units)if(u.team===0){u.memory=null;u.seen=[];}
 s._rideAt=0;
 s.stepTransportAI();
 /* Which section it picks is its own business — every section on that side is a candidate and
    the planner has given them all objectives — so what is asserted is that one of them was told
    to get in, not which. */
 assert(v.riding,'nobody was told to get into the vehicle');
 /* Getting in is walking to it and climbing aboard, not teleporting: the men were told to
    embus and arrive over the next few seconds. */
 assert(s.units.some(u=>u.mountTarget===v.id),'no man was sent to the vehicle');
 for(let i=0;i<30*12;i++){s.step(1/30);for(const u of s.units)if(u.team===1){u.seen=[];u.path=[];}}
 const aboard=(v.occupants||[]).filter(o=>!o.dismounted).length;
 assert(aboard>0,'a section with a long way to go and a vehicle beside it walked');

 /* And out again, short of the objective. */
 v.x=goal.x-10;v.y=goal.y;
 v.riding={squad:squad.key,goal};
 s._rideAt=0;
 s.stepTransportAI();
 /* Out through its doors, a man at a time (Boarding 2.9): ordered out at once, and out within a few
    seconds, not on the same frame. */
 assert(v.egress&&v.egress.queue.length>0||(v.occupants||[]).filter(o=>!o.dismounted).length===0,
  'it arrived on the objective and nobody was told to get out');
 for(let i=0;i<30*8;i++){s.step(1/30);for(const u of s.units)if(u.team===1){u.seen=[];u.path=[];}}
 assert.equal((v.occupants||[]).filter(o=>!o.dismounted).length,0,
  'it arrived on the objective with the section still in it');
});

test('A parked vehicle does not tip its section out on the first second',()=>{
 /* The defect this catches: an empty route read as "we have arrived", so every operation began
    by debussing the men the vehicle started with. */
 const s=withSeats();
 s.setAutoplay(true);
 const v=s.vehicles.find(x=>(s.vehicleClass(x).seats||0)>0);
 const aboard=(v.occupants||[]).filter(o=>!o.dismounted).length;
 run(s,2);
 assert.equal((v.occupants||[]).filter(o=>!o.dismounted).length,aboard,
  'the section was tipped out of a parked vehicle');
});

/* ---- the vehicles being usable at all ---------------------------------------------------------- */

test('A vehicle is parked somewhere it can be driven out of',()=>{
 /* The defect this catches: spawn points were arithmetic — a baseline, an offset, a clamp —
    and nothing asked whether the point was inside a building. About a third of every vehicle
    fielded started wedged in a wall or in a pocket with no route out, and since the movement
    integrator did not test for obstructions either, such a vehicle never went anywhere. That
    is what "the Mule cannot be used" was. */
 let wedged=0,stranded=0,total=0;
 for(let seed=1;seed<=8;seed++){
  const s=field(seed*97+11,{transport:'full'});
  s.step(1/30);                       // the re-seat pass runs once the whole map exists
  for(const v of s.vehicles){
   const r=v.navRadius||1.6;
   total++;
   if(s.blocked(v.x,v.y,r,true))wedged++;
   else if(!s.pathTo(v,{x:s.map.w/2,y:s.map.h/2},true).length)stranded++;
  }
 }
 assert(total>40,'no vehicles to check');
 assert.equal(wedged,0,wedged+' of '+total+' vehicles started inside a building');
 assert.equal(stranded,0,stranded+' of '+total+' vehicles had no route off their own start line');
});

test('Wheeled transport is something you can ask for',()=>{
 const none=field(4242,{transport:'none'});
 assert(!none.vehicles.some(v=>(none.vehicleClass(v).seats||0)>0),
  'transport was set to none and a vehicle with seats turned up anyway');
 const full=field(4242,{transport:'full'});
 const mine=full.vehicles.filter(v=>!v.team).map(v=>full.vehicleClass(v).key);
 assert(mine.filter(k=>k==='utility').length>=2,'full transport fielded '+
  mine.filter(k=>k==='utility').length+' Mules');
 assert(mine.includes('guntruck')&&mine.includes('recce'),'full transport is missing something: '+mine);
 /* And the seats are EMPTY, because a vehicle waiting at a start line full of four men nobody
    asked for is a vehicle the player can never put his own section into. */
 const mule=full.vehicles.find(v=>!v.team&&full.vehicleClass(v).key==='utility');
 full.step(1/30);
 assert.equal((mule.occupants||[]).filter(o=>!o.dismounted).length,0,'the Mule came out full');
});

test('A section gets in a vehicle, is carried, and is tipped out at the far end',()=>{
 const s=field(4242,{transport:'full'});
 s.step(1/30);
 /* Nothing shooting: what is being measured is the riding. */
 const quiet=()=>{for(const u of s.units)if(u.team===1){
  u.x=s.map.w-5;u.y=5;u.seen=[];u.path=[];u.roe='hold';u.manual=true;}};
 quiet();
 const mule=s.vehicles.find(v=>!v.team&&s.vehicleClass(v).key==='utility');
 assert(mule,'no Mule was fielded');
 /* Every other vehicle off the bench, ours included: since boarding takes the seconds it takes,
    the Mule is on the road later, and a friendly carrier's cannon firing at the far corner put a
    round through it and two of the men in it. That is a real way to lose a section and not what
    this measures. */
 for(const v of s.vehicles)if(v!==mule)v.editorRemoved=true;
 const men=s.units.filter(u=>u.alive&&!u.team).slice(0,4);
 men.forEach((u,i)=>{u.x=mule.x+(i%2)*1.4-.7;u.y=mule.y+2.6+Math.floor(i/2)*1.2;});
 const names=men.map(u=>u.person?.name).filter(Boolean);
 const order=s.mountUp(men.map(u=>u.id),mule.id);
 assert(!order.error,order.error);
 let t=0;
 while(t<900&&(mule.occupants||[]).filter(o=>!o.dismounted).length<men.length){s.step(1/30);quiet();t++;}
 const aboard=(mule.occupants||[]).filter(o=>!o.dismounted);
 assert.equal(aboard.length,men.length,'only '+aboard.length+' of '+men.length+' got in');
 /* The man who gets in is the man who was standing there. */
 if(names.length)assert(aboard.some(o=>names.includes(o.name)),'somebody else got in');

 const from={x:mule.x,y:mule.y};
 const toward=mule.x>s.map.w/2?-1:1;
 /* Nobody of its own side in its way either. The rest of the side goes where its orders take it, and since a man walks a
    gentle descent at his own pace (High ground 7.76: Tobler's), a man of the other section going to cover in the ditch
    on the Mule's way got there as it did: it stopped short of him on the ditch's bank, which it could not climb from a
    standstill. A real way to be held up, and not what this measures. */
 const clear=()=>{for(const u of s.units)if(u.alive&&!u.team&&!men.includes(u)){
  u.x=s.map.w-5;u.y=s.map.h-5;u.path=[];u.manual=true;}};
 s.groupOrder([mule.id],'move',{x:mule.x+toward*60,y:mule.y});
 for(let i=0;i<600;i++){s.step(1/30);quiet();clear();}
 const travelled=dist(mule,from);
 assert(travelled>25,'the vehicle carried them '+travelled.toFixed(1)+' m in twenty seconds');
 assert.equal((mule.occupants||[]).filter(o=>!o.dismounted).length,men.length,
  'somebody fell out on the way');
 const out=s.debus(mule.id,'Debussing');
 assert.equal(out.men,men.length,'only '+out.men+' got out again');
});

test("A player order is not reversed by the vehicle's own crew",()=>{
 /* A vehicle that has lost its commander stops manoeuvring on its own — but the player IS its
    commander, and having his order quietly reversed eight seconds later by a rule about vision
    blocks is not a simulation of anything. */
 const s=field(4242,{transport:'full'});
 s.step(1/30);
 /* Nothing shooting at it: an unarmoured vehicle driven into a live firefight is destroyed in
    about three seconds, which measures the battle rather than the order. */
 const quiet=()=>{for(const u of s.units)if(u.team===1){
  u.x=s.map.w-5;u.y=5;u.seen=[];u.path=[];u.roe='hold';u.manual=true;}};
 quiet();
 for(const v of s.vehicles)if(v.team===1)v.editorRemoved=true;
 const mule=s.vehicles.find(v=>!v.team&&s.vehicleClass(v).key==='utility');
 const commander=mule.crew.find(c=>c.station==='Commander');
 if(commander)s.injureCrew(mule,mule.crew.indexOf(commander),2,'test',null);
 assert(!s.crewAble(s.stationCrew(mule,'Commander')),'the bench did not remove the commander');
 const from={x:mule.x,y:mule.y};
 const toward=mule.x>s.map.w/2?-1:1;
 /* Nobody of its own side in its way either, as in the ride above: the other section's men going to cover round it
    and in the ditch on its way had it wait for them (on 7.75 it got 16.0 m, a man 1.7 m off it at 4.5 s; since 7.76,
    on the ditch's bank, 11.9 m), which measures where they walk rather than the order. */
 const aboard=u=>(mule.occupants||[]).some(o=>o.id===u.id)||mule.crew.some(c=>c.id===u.id);
 const clear=()=>{for(const u of s.units)if(u.alive&&!u.team&&!aboard(u)){
  u.x=s.map.w-5;u.y=s.map.h-5;u.path=[];u.manual=true;}};
 s.groupOrder([mule.id],'move',{x:mule.x+toward*45,y:mule.y});
 for(let i=0;i<450;i++){s.step(1/30);quiet();clear();}
 assert(dist(mule,from)>12,'the player ordered it 45 m and it moved '+dist(mule,from).toFixed(1)+' m');
});

/* ---- everything at once ---------------------------------------------------------------------- */

test('A storm, a full fleet, the AI in charge and nothing comes apart',()=>{
 const s=field(5150,{weather:'STORM',fires:'normal',vehicleLoadout:'varied'});
 s.setAllReins('auto');
 s.setAutoplay(true);
 run(s,200);
 for(const u of s.units)assert(Number.isFinite(u.x+u.y),'a man left the number line');
 for(const v of s.vehicles){
  assert(Number.isFinite(v.x+v.y+v.angle),'a vehicle left the number line');
  assert(v.derelict===null||v.derelict===undefined||Number.isFinite(v.derelict.speed),
   'a derelict vehicle has no speed');
  for(const c of v.crew||[])
   assert(['Able','Wounded','Unconscious','Dead'].includes(c.condition),
    'a crewman is in state '+c.condition);
 }
 for(const c of s.casings)assert(Number.isFinite(c.x+c.y+c.z),'a case left the number line');
 for(const b of s.strikes)assert(Number.isFinite(b.x+b.y+b.distance),'a strike left the number line');
 assert(s.stats.shots>0,'nothing happened at all');
});

console.log(n+' crew, body, storm, brass, loadout, reins and AI checks passed');
