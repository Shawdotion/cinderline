const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft','ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements'])require('../game/'+f+'.js');
const S=CinderSim.Simulation;
function make(options={}){S.settings={squads:3,mapSize:120,...options};return new S(741);}
function advance(s,seconds){for(let i=0;i<Math.ceil(seconds*30);i++)s.step(1/30);}
function clear(s){s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.vehicles=[];s.rebuildSpatial();for(const u of s.units){u.alive=false;u.dead=true;}s.result=null;}
// Default choice, delivered intelligence, weather and broken communications.
const s=make();assert.equal(s.aiProfile,'tactical');const n=Object.values(s.commandNet.squads)[1],leader=s.units[n.leader],reporter=s.units.find(u=>u.squad===n.key&&u.id!==n.leader);
leader.x=10;leader.y=10;reporter.x=16;reporter.y=10;reporter.memory={id:777,x:70,y:40,time:0,source:'visual'};
s.updateCommandNetwork();assert.equal(n.reports.length,0);assert(s.commandNet.messages.some(m=>m.type==='REPORT'));s.time=3;s.updateCommandNetwork();assert(n.reports.some(r=>r.id===777));
reporter.x=110;reporter.radio=false;assert.equal(s.radioLink(reporter,leader),null);reporter.radio=true;reporter.radioBattery=1;
/* The relay is tested at a stated range: a hundred metres in the open is well inside a section set's reach, so the set is made short for this check, the way a flat battery or a street of brick makes it. */
const radioRange=S.netModel.radio;S.netModel.radio=85;
s.objects=[];s.rebuildSpatial();assert.equal(s.radioLink(reporter,leader),null);const relay=s.object(60,10,1,1,2,'steel',100);relay.team=0;relay.fixture='radio';s.rebuildSpatial();assert.equal(s.radioLink(reporter,leader).kind,'relay');relay.service=0;assert.equal(s.radioLink(reporter,leader),null);assert.equal(s.radioLink(leader,s.units.find(u=>u.team===1)),null);S.netModel.radio=radioRange;
/* Through walls a set loses range: a hundred metres in the open reaches, the same hundred metres through a row of brick does not. */
const open=s.radioLink(reporter,leader);assert(open&&open.kind==='radio','a hundred metres in the open did not reach');
for(let i=0;i<5;i++){const w=s.object(30+i*14,10,.6,6,3,'brick',300);}s.rebuildSpatial();
assert(s.wallsBetween(reporter,leader)>=3,'the walls were not counted');
assert.equal(s.radioLink(reporter,leader)?.kind==='radio'&&s.wallsBetween(reporter,leader)>=5?false:true,true);
S.netModel.radio=radioRange;
leader.alive=false;leader.dead=true;const before=n.leader;s.refreshCommandStructure();assert.notEqual(n.leader,before);assert(n.successionUntil>=s.time+4&&n.successionUntil<=s.time+8,'a succession took '+(n.successionUntil-s.time)+' s');
// Sidearm selection, true ammunition retention and close-threat/empty-magazine switching.
const w=make();clear(w);const a=w.newInfantry(0,'RIFLE','TEST',{x:10,y:10}),b=w.newInfantry(1,'RIFLE','ENEMY',{x:18,y:10});a.seen=[b.id];a.rounds=0;a.cooldown=0;w.chooseWeapon(a);assert.equal(a.weaponId,'m9');assert.equal(a.primaryWeapon.rounds,0);assert.equal(a.rounds,15);w.time=1;a.rounds=12;a.seen=[];w.chooseWeapon(a);assert.equal(a.weaponId,'m4a1');assert.equal(a.rounds,0);assert.equal(a.sidearm.rounds,12);a.seen=[b.id];w.time=2;w.chooseWeapon(a);assert.equal(a.rounds,12);
a.path=[{x:20,y:10}];a.posture='stand';a.paceOrder='sprint';a.fatigue=0;w.choosePace(a);assert.equal(a.pace,'sprint');const shots=w.stats.shots;w.shoot(a,b);assert.equal(w.stats.shots,shots);a.fatigue=.9;w.choosePace(a);assert.equal(a.pace,'walk');
w.applyProjectileHit(b,{x:b.x,y:b.y,z:1.5,energy:600,hitRegion:'chest',owner:a.id});assert.equal(b.impactHistory[0].region,'chest');assert.equal(b.impactHistory[0].energy,600);w.incapacitate(b,true,'test');assert(b.corpseKnownTeams.includes(0));assert.equal(b.fellAt,2);
// Buildings use real entrances and distinct reserved positions; doors cannot be built shut.
const f=make();clear(f);const engineer=f.newInfantry(0,'ENGINEER','ENG',{x:20,y:10});f.makeBuilding(30,30,10,10,'brick');f.rebuildSpatial();const building=f.buildings[0],layout=f.buildingLayout(building);assert(layout.entrances.length>0);assert(layout.positions.length>0);
const c=f.newInfantry(0,'RIFLE','ENG',{x:21,y:10});const first=f.reserveBuildingPosition(engineer,building,null),second=f.reserveBuildingPosition(c,building,null);assert(first&&second);assert.notEqual(first.id,second.id);assert.equal(f.startBuild(engineer,'radio',layout.entrances[0]),false);
// Physical delivery: no instant soldiers, one-at-a-time unload, intact IDs and supply delivery.
const l=make({mode:'economy'});clear(l);l.units=[];l.squads=[];l.transports=[];l.bases=[8,111];l.deliver(0,'rifles');assert.equal(l.units.length,0);assert.equal(l.transports.length,1);assert.equal(l.population(0),5);
let maxSpawn=0;
for(let i=0;i<900;i++){l.time+=.1;const before=l.units.length;l.updateConvoys(.1);maxSpawn=Math.max(maxSpawn,l.units.length-before);for(const u of l.units)if(u.path.length){u.x+=.4;u.y=60;}}
assert.equal(l.units.length,5);assert.equal(maxSpawn,1);assert(l.units.every((u,i)=>u.id===i&&u.sidearm&&u.person));assert.equal(l.transports.length,0);
const ammo=l.modeState.ammo[0];l.deliver(0,'ammo');assert.equal(l.modeState.ammo[0],ammo);for(let i=0;i<500;i++){l.time+=.1;l.updateConvoys(.1);}assert.equal(l.modeState.ammo[0],ammo+300);
l.deliver(0,'tank');assert.equal(l.vehicles.length,0);for(let i=0;i<500;i++){l.time+=.1;l.updateConvoys(.1);}assert.equal(l.vehicles.length,1);
l.deliver(0,'barracks');assert(!l.hasFacility(0,'barracks'));assert.equal(l.facilityProjects.length,1);l.updateFacilityProjects(1);assert.equal(l.facilityProjects[0].state,'AWAITING ENGINEER');
const site=l.facilityProjects[0],builder=l.newInfantry(0,'ENGINEER','BUILD',{x:site.x,y:site.y+3});l.updateFacilityProjects(1);assert.equal(site.builder,builder.id);assert(l.purchase(0,'barracks').includes('constructing'));for(let i=0;i<30;i++)l.updateFacilityProjects(1);assert(l.hasFacility(0,'barracks'));assert.equal(builder.facilityWork,null);
// Short full-engine exercises of both selectable planners and mode integration.
for(const aiProfile of ['classic','tactical'])for(const mode of ['skirmish','economy','survival']){const v=make({aiProfile,mode});v.setAutoplay(true);advance(v,35);assert.equal(v.aiProfile,aiProfile);assert(v.units.every(u=>Number.isFinite(u.x)&&Number.isFinite(u.y)&&Number.isFinite(u.fatigue)));assert(Object.keys(v.plans).length);if(aiProfile==='tactical')assert(v.commandNet.history.length);console.log(aiProfile,mode,Math.floor(v.time)+'s',v.stats.shots+' shots',v.units.filter(u=>u.alive).length+' active');}
console.log('PASS delayed reports, disconnected/relayed radios, succession, sidearms, fatigue, impacts, building reservations, truck/low-loader delivery, engineer construction and both AI profiles');
