/* Wheels and tracks 7.344: the hulls fight from what their crews can see and hit, and carry the sections. One battle
   (the random skirmish's draw for seed 23: a tank, a carrier, two Mules, a Jackal and a Merlin a side), a few seconds.
   - a man in a seat is still with his side: a tank's crewman and a rifleman riding in a Mule count, a dead man does not
   - a hull's eyes reach as far as its best point's glass: a tank's gunner's sight, the Merlin's further (its class's
     optics), a Mule's no further than its men's eyes
   - a crew plans by what it can see and hit: a tank further than a Mule, and a hull is seen further off than a man
   - the lift is a battle system on the engine (transport.lifts)
   - a lift is asked for when riding beats walking, and not when the vehicle is too far off for it to
   - a Mule with a manned ring gun and rounds takes a fighting job; one with no rounds stands by for lifts
   - a company counts its own armed hulls in its odds, and not the enemy's
   node tests/test-wheelstracks-7344.cjs */
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const GAME=process.env.TREE?path.resolve(process.env.TREE):path.join(__dirname,'..','game');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(path.join(GAME,f));
}
require(path.join(GAME,'random-start.js'));
const S=CinderSim.Simulation,R=globalThis.CinderRandomSkirmish;
/* (Through the glass 7.345) the crews' binoculars are that edition's test; here the eyes are as 7.344 left them */
if(S.attachModel&&S.attachModel.binoculars)S.attachModel.binoculars.on=false;
const d=R.roll(23);
S.settings={aiProfile:'tactical',timeOfDay:d.timeOfDay,weather:'CLEAR',lighting:'natural',environment:'barren',biome:'auto',fires:'off',
 mode:d.mode,scenario:d.scenario,compactLayout:d.compactLayout,squads:d.squads,mapSize:d.mapSize,armour:d.armour,transport:d.transport,
 obstacles:d.obstacles,fireSupport:d.fireSupport,vehicleLoadout:d.vehicleLoadout,airborneHeld:0,factions:[d.factionBlue,d.factionRed],drones:d.drones,draw:d.draw};
if(d.squadsBlue!=='')S.settings.squadsBlue=+d.squadsBlue;
if(d.squadsRed!=='')S.settings.squadsRed=+d.squadsRed;
const sim=new S(23);sim.setAutoplay&&sim.setAutoplay(true);
const hull=(team,cls,n)=>sim.vehicles.filter(v=>v.team===team&&v.vehicleClass===cls)[n||0];
const tank=hull(0,'tank'),mule=hull(0,'utility'),mule2=hull(0,'utility',1),merlin=hull(0,'recce');
for(const v of [tank,mule,mule2,merlin])assert(v,'the draw has no '+(v&&v.vehicleClass)+' for blue: the test needs a tank, two Mules and a Merlin');
for(let i=0;i<15;i++)sim.step(1/30);
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};

test('a man in a seat is still with his side',()=>{
 const crewman=sim.units.find(u=>u.crewOf===tank.id);
 assert(crewman&&!crewman.alive,'the tank has no seated crewman');
 assert(sim.withSide(crewman),'the tank\'s crewman was counted out of his side');
 const rider=sim.seatSoldier(mule,{role:'RIFLE',seat:3});
 assert(rider&&!rider.alive&&rider.mounted===mule.id,'no rifleman seated');
 assert(sim.withSide(rider),'a rifleman riding in the Mule was counted out of his side');
 rider.dead=true;
 assert(!sim.withSide(rider),'a dead man in a seat was counted with his side');
});

test('a hull\'s eyes reach as far as its best point\'s glass',()=>{
 const t=sim.hullEyeReach(tank),m=sim.hullEyeReach(mule),r=sim.hullEyeReach(merlin);
 assert(t>4,'the tank\'s best point is not its gunner\'s sight: '+t.toFixed(2));
 assert(r>t*1.3,'the Merlin\'s optics do not reach further than the tank\'s sight: '+r.toFixed(2)+' against '+t.toFixed(2));
 assert(m<=1.01,'a Mule saw further than its men\'s eyes: '+m.toFixed(2));
});

test('a crew plans by what it can see and hit',()=>{
 const t=sim.vehicleReach(tank),m=sim.vehicleReach(mule);
 assert(t>1000,'the tank reckons its reach at '+Math.round(t)+' m');
 assert(m>250&&m<600,'the Mule reckons its reach at '+Math.round(m)+' m');
 assert(sim.gunReach(mule,tank)>sim.gunReach(mule,{x:0,y:0}),'a hull is not seen further off than a man');
 const [lo,hi]=sim.vehicleRanges(tank,{type:'OVERWATCH'});
 assert(hi>=t-1&&lo<hi,'the tank\'s fire positions are not out to its reach: '+lo+'..'+hi);
});

test('the lift is a battle system on the engine',()=>{
 assert(CinderEngine.order().includes('transport.lifts'),'transport.lifts is not on the engine');
});

test('a lift is asked for when riding beats walking',()=>{
 const near={x:mule.x+40,y:mule.y+45},far={x:mule.x+700,y:mule.y+500};
 assert(sim.liftWorth(mule,near,300),'a Mule 60 m off was not worth asking for a 300 m move');
 assert(!sim.liftWorth(mule,far,300),'a Mule 860 m off was worth asking for a 300 m move');
 assert(!sim.liftWorth(mule,near,20),'a Mule was asked for a 20 m move');
});

test('a Mule with a manned ring gun and rounds fights; one with none stands by',()=>{
 assert.equal(sim.vehicleRole(mule),'OVERWATCH','an armed Mule');
 for(const m of sim.ensureMounts(mule2)){m.rounds=0;m.reserveRounds=0;}
 assert.equal(sim.vehicleRole(mule2),'STANDBY','a Mule with no rounds');
});

test('a company counts its own armed hulls in its odds, and not the enemy\'s',()=>{
 const o={x:500,y:500};
 const blue=sim.supportingArmour(0,o);
 assert(blue>=3,'blue counts '+blue+' of its armed hulls');
 for(const v of sim.vehicles)if(v.team===0)v.knockedOut=true;
 assert.equal(sim.supportingArmour(0,o),0,'blue counted a knocked-out hull or one of red\'s');
});

console.log(n+' passed');
