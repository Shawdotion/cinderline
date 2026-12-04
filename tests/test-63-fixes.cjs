/* 6.3.1 — the fixes after the first nights played (UPDATE-NEIGHBOURHOOD-63.md §6.3.1):
   - THE CAR (police-cars.js, police-ai.js; S.carFixModel): on the standard town's seed 1 the first car came in from the
     side edge with no route (the ground search's budget ran out), drove straight at the scene into a hedge and parked
     in it, and its officer stood beside it all night. Now it comes by the roads and parks on one, clear, short of the
     scene; given a call across the district he gets back in, drives and gets out there; with his car out of it he walks
     and, far off, asks for another unit;
   - THE FIELD TOOLS (sandbox.js P.adminSpawn): each tool adds the right kind, by the game's own way, between steps only;
     the police ones only where there is a department; take off takes off;
   - INSPECT FROM A CARD (sandbox.js P.personOnMap): a man, his id, a person of the town on the map, one who is not, a
     man in the depot, an officer riding in his car.
   About a minute. node tests/test-63-fixes.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,CF=S.carFixModel;
const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const run=(s,t)=>{const h=s.stepSeconds||1/30;while(s.time<t&&!s.result)s.step(h);};
let night=null;
function firstNight(){if(night)return night;S.settings=S.firstNightSettings('standard');night=new S(1);night.setAutoplay(true);run(night,200);return night;}

test('The switch is a living switch, on by default; the patrol car has seats and front doors',()=>{
 assert(S.livingSwitches.includes('carFixModel'));assert.equal(CF.on,true);
 assert(S.vehicleClasses.patrolcar.seats>=2,'seats');
 assert(S.boardingModel.kinds.patrolcar&&S.boardingModel.kinds.patrolcar.doors.length===2,'its doors');
});

test('Seed 1, the switch off: the case as it was played: the first car stops 150 m short, in a hedge',()=>{
 /* as it was played: before the car was a body on the ground (the chassis 7.27) and its roads were graded, and before
    the ground's small shape was laid from its causes (Lie of the land 7.61: the chance ditch lines it was played on) */
 const CH=S.chassisModel,RB=S.roadBeds,LI=S.lieModel,was=[CH&&CH.on,RB&&RB.on,LI&&LI.on];
 CF.on=false;if(CH)CH.on=false;if(RB)RB.on=false;if(LI)LI.on=false;
 try{
  S.settings=S.firstNightSettings('standard');const s=new S(1);s.setAutoplay(true);run(s,130);
  const car=s.vehicles.find(v=>v.police&&v.id==='car 2-SAM-1');
  assert(car&&car.police.parked,'parked');
  const sc=car.police.scene;
  assert(Math.hypot(car.x-sc.x,car.y-sc.y)>100,'far short of its scene');
  assert(!s.carFits(car,car,car.angle),'its hull in the hedge');
 }finally{CF.on=true;if(CH)CH.on=was[0];if(RB)RB.on=was[1];if(LI)LI.on=was[2];}
});

test('Seed 1: the first car comes by the roads and parks on one, clear, short of its scene; its officer is not left standing',()=>{
 const s=firstNight();
 const car=s.vehicles.find(v=>v.police&&v.id==='car 2-SAM-1');
 assert(car,'the first car');
 assert(car.police.parked,'parked by 200 s');
 const sc=car.police.scene,d=Math.hypot(car.x-sc.x,car.y-sc.y);
 assert(d<40,'parked short of the scene, not across the district ('+Math.round(d)+' m; it parked 150 m off in a hedge)');
 assert(s.roadPointNear(car).d<3,'on a road');
 assert(s.carFits(car,car,car.angle),'its hull clear of hedges, walls and other cars');
 assert(CF.stats.roadRoutes>=1,'routed by the roads');
 for(const u of s.officers()){
  const e=u.errand&&u.errand.at;
  if(e&&Math.hypot(e.x-u.x,e.y-u.y)>6)assert(u.path&&u.path.length,'officer '+u.id+' has a way to his errand ('+u.intent+')');
 }
});

test('A call across the district: he gets back into his car, it drives by the roads, and he gets out at the call',()=>{
 /* 6.3.2: asked on the night it was written for, with the townspeople's guns (civ-arms.js) off. With them on, on this
    seed's night this officer has armed residents round him at 200 s: he deals with each (commands, then up to him and
    a word), the people he has gathered stand round his car, and the car is held where it is: no drive in 90 s. */
 const CAM=S.civArmsModel,cw=CAM&&CAM.on;if(CAM)CAM.on=false;
 try{
 S.settings=S.firstNightSettings('standard');const s=new S(1);s.setAutoplay(true);run(s,200);
 const u=s.officers().find(o=>o.police.car==='car 2-SAM-1'),car=s.carOf(u);
 const b=s.boardCall({id:'t-far',pid:null,answeredAt:0,content:{words:"someone's breaking into my house",priority:1,violent:true,place:s.mapToTown({x:320,y:240})}});
 const old=s.sceneOf(u);if(old){if(old.contact===u.id)old.contact=null;if(old.cover===u.id)old.cover=null;}
 u.police.scene=null;
 const sc=s.policeScene(b,[u]);
 const before={rides:CF.stats.rides,mounts:CF.stats.mounts};
 let rode=false;const h=s.stepSeconds||1/30,end=s.time+90;
 while(s.time<end){s.step(h);if(s.embarked(u))rode=true;if(rode&&u.alive&&Math.hypot(u.x-sc.place.x,u.y-sc.place.y)<40)break;}
 assert(CF.stats.mounts>before.mounts,'he went back to his car');
 assert(rode,'he got in (embark.js seat)');
 assert(CF.stats.rides>before.rides,'the car drove');
 assert(u.alive&&!u.mounted,'he got out');
 assert(Math.hypot(car.x-sc.place.x,car.y-sc.place.y)<45,'the car parked by the call');
 assert(Math.hypot(u.x-sc.place.x,u.y-sc.place.y)<40,'he is at the call');
 }finally{if(CAM)CAM.on=cw;}
});

test('The player\'s car: "get in" walks him to it, a move order drives it there, and they get out; empty, it does not go',()=>{
 const s=firstNight();
 const u=s.officers().find(o=>o.police.car==='car 2-SAM-1'),car=s.carOf(u);
 assert(s.groupOrder([car.id],'move',{x:45,y:200}).error,'nobody in it: it does not go');
 const r=s.mountUp([u.id],car.id);
 assert(!r.error,'get in: '+r.error);
 assert(!car.lift||car.lift.phase==='loading','nobody brings the car to him: he walks to it');
 const h=s.stepSeconds||1/30;let end=s.time+40;
 while(s.time<end&&!s.embarked(u))s.step(h);
 assert(s.embarked(u),'he is in');
 const o=s.groupOrder([car.id],'move',{x:45,y:200});
 assert(!o.error,'the order: '+o.error);
 end=s.time+60;while(s.time<end&&!(u.alive&&!u.mounted))s.step(h);
 assert(u.alive&&!u.mounted,'out at the end of the drive');
 assert(Math.hypot(car.x-45,car.y-200)<35,'the car went where it was sent');
 u.manual=false;u.manualUntil=0;
});

test('His car out of it: he walks, and far off he asks for another unit',()=>{
 /* 6.3.3: the scene it was written for, with the night's newer models off (police-cars.js S.enRouteModel, town-lod.js
    S.walkStuckModel, town-register.js S.oneNameModel, traverse.js S.traverseModel). With them the night is another one:
    twenty seconds after the call this officer is still "Talking to the man with the gun", 2 m from where he stood (the
    officer on his way deals first with an armed man in his way). With all four off, it is 6.3.2's scene. */
 /* (the chassis 7.27) And the night as it was before the cars were bodies and the roads graded: on bodies, the two drives
    of the tests above end at other times (the player's car is there 34 s after its order, not 67), and this officer is
    with one armed man after another all night. So with the chassis on, the night is built again with it and the road
    beds off, the two tests above run on it as they ran on v7.26, and the call is made there: v7.26's own scene. */
 const CHm=[S.chassisModel,S.roadBeds].filter(Boolean),chw=CHm.map(m=>m.on),kept=night;
 if(chw.some(Boolean)){
  for(const m of CHm)m.on=false;night=null;
  for(const [n,f] of tests)if(/^A call across the district|^The player's car/.test(n))f();
 }
 const NEW=['enRouteModel','walkStuckModel','oneNameModel','traverseModel'].filter(k=>S[k]),nw=NEW.map(k=>S[k].on);
 for(const k of NEW)S[k].on=false;
 try{
 const s=firstNight();
 const u=s.officers().find(o=>o.police.car==='car 3-LINCOLN-12')||s.officers()[1],car=s.carOf(u);
 car.police.noDriveUntil=s.time+600;
 const was=CF.foot;CF.foot=50;
 try{
  const b=s.boardCall({id:'t-far2',pid:null,answeredAt:0,content:{words:'a man screaming in the street',priority:1,violent:true,place:s.mapToTown({x:40,y:60})}});
  const old=s.sceneOf(u);if(old){if(old.contact===u.id)old.contact=null;if(old.cover===u.id)old.cover=null;}
  u.police.scene=null;s.policeScene(b,[u]);
  const asked=CF.stats.asked,at={x:u.x,y:u.y};
  run(s,s.time+20);
  assert(!s.embarked(u)&&!u.mountTarget,'he does not wait for a car that cannot go');
  assert(CF.stats.asked>asked,'he asked for another unit');
  /* (Raise 7.124) 5 m, not 8: he sets off and meets the man with the gun on the way, stopping to cover him; with a trunk
     that swings onto his route as a body does he is a little slower away (7.0 m to the meeting, 9.6 m on 7.72) */
  assert(Math.hypot(u.x-at.x,u.y-at.y)>5||u.path&&u.path.length,'he is on his way on foot');
 }finally{CF.foot=was;}
 }finally{NEW.forEach((k,i)=>{S[k].on=nw[i];});if(chw.some(Boolean)){CHm.forEach((m,i)=>{m.on=chw[i];});night=kept;}}
});

test('Field tools: each tool adds the right kind, between steps only; take off takes off',()=>{
 const s=firstNight();
 const live=()=>s.infectedAll().filter(z=>z.alive&&z.zombie).length;
 s.inStep=true;assert(s.adminSpawn({kind:'walker',x:100,y:100}).error,'not inside a step');s.inStep=false;
 const p={x:189,y:200};
 let n=live(),r=s.adminSpawn({kind:'walker',...p});
 assert(r.ok&&live()===n+1,'a walker');assert.equal(s.entity(r.made[0]).zombie,'walker');
 n=live();r=s.adminSpawn({kind:'pack',type:'runner',count:5,x:189,y:120});
 assert(r.ok&&live()>=n+4,'a pack of runners: '+(live()-n));assert(r.made.every(id=>s.entity(id).zombie==='runner'));
 r=s.adminSpawn({kind:'bloater',x:117,y:100});assert.equal(s.entity(r.made[0]).zombie,'bloater');
 const cars=s.vehicles.length,offs=s.officers().length;
 r=s.adminSpawn({kind:'officer',x:117,y:200,car:true});
 assert(r.ok,'an officer: '+r.error);
 const o=s.entity(r.made[0]);assert(o.police&&o.police.role==='PATROL'&&s.officers().length===offs+1,'a police officer');
 assert(s.vehicles.length===cars+1&&s.carOf(o)&&s.carOf(o).police,'with his car');
 r=s.adminSpawn({kind:'sergeant',x:261,y:200});assert.equal(s.entity(r.made[0]).police.role,'SERGEANT');
 r=s.adminSpawn({kind:'soldier',x:261,y:120,team:0});
 const g=s.entity(r.made[0]);assert(r.ok&&!g.police&&g.kitArmy==='coalition'&&g.weaponId==='m4a1','a soldier with an army\'s kit, not the department\'s ('+g.weaponId+')');
 const civ=s.outbreak.civilians.length;r=s.adminSpawn({kind:'civilian',x:45,y:120});
 assert(r.ok&&s.outbreak.civilians.length===civ+1&&s.entity(r.made[0]).civ,'a townsperson');
 const log=(s.adminLog||[]).length;assert(s.adminSpawn({kind:'gunshot',x:189,y:150}).ok&&s.adminSpawn({kind:'scream',x:189,y:150}).ok&&s.adminLog.length===log+2,'noises');
 const w=s.adminSpawn({kind:'walker',x:333,y:60}).made[0];n=live();
 assert(s.adminRemove({x:333,y:60}).ok&&live()===n-1&&!s.entity(w).alive,'take off');
 run(s,s.time+5);
 assert(s.adminUsed,'the battle says it had them');
});

test('Field tools elsewhere: the police ones only where there is a department',()=>{
 S.settings={squads:3,mapSize:120,mode:'survival',scenario:'house'};
 const s=new S(2);s.setAutoplay(true);
 assert(/police battles/.test(s.adminCan('officer')),'no officers without a department');
 assert(s.adminSpawn({kind:'officer',x:60,y:60}).error);
 let x=60,y=60;for(let i=0;i<40&&s.blocked(x,y,.4);i++){x=20+(i*13)%80;y=20+(i*29)%80;}
 const n=s.units.filter(u=>u.zombie&&u.alive).length,r=s.adminSpawn({kind:'walker',x,y});
 assert(r.ok&&s.units.filter(u=>u.zombie&&u.alive).length===n+1,'a walker in a siege');
 run(s,3);
});

test('INSPECT from a card finds him: a man, his id, a townsperson on the map, one who is not, a depot man, an officer in his car',()=>{
 const s=firstNight();
 const u=s.officers()[0];
 assert.equal(s.personOnMap(u).unit,u);assert.equal(s.personOnMap(u.id).unit,u);
 const c=s.outbreak.civilians.map(id=>s.unitById(id)).find(v=>v&&v.alive&&!v.editorRemoved&&v.pid!=null);
 if(c)assert.equal(s.personOnMap({pid:c.pid}).unit,c,'a person of the town on the map');
 assert(/town/.test(s.personOnMap({pid:-12345}).why),'one who is not: says so');
 assert(/depot/.test(s.personOnMap({campaignId:'nobody-here'}).why),'a man in the depot: says so');
 const car=s.carOf(u);
 if(car&&s.takeSeat(car,u)){const r=s.personOnMap(u);assert.equal(r.unit,car,'riding: his car');s.debus(car.id,'test');}
});

(async()=>{
 let n=0;for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' 6.3.1 checks passed '+JSON.stringify(CF.stats));
})().catch(e=>{console.error(e);process.exit(1);});
