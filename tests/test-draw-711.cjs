/* The draw 7.11: what one side of a battle can have of its own (`settings.sides[team]`).

   What these check: that a side which says nothing is fought exactly as before; that a side's own supporting arms, sky,
   armour, wheels and length of service are its own and not the other's, in the direction they say (two batteries are
   twice the missions and half the wait; a swarm is more crews and more up at once than saturated; long service trains
   men better than a levy's weeks); and that a side's gunships come in from behind its own line, and the other side's
   sky stays empty of them; all of it from the settings the battle was built with, though the page's settings are
   swapped back before a man is made or the first step is taken (battle-link.ts builds a battle so). Shape and
   direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const BASE={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',biome:'auto',fires:'off',mode:'skirmish',
 scenario:'none',compactLayout:'',squads:4,mapSize:180,armour:'carriers',transport:'utility',obstacles:'none',fireSupport:'full',vehicleLoadout:'varied',
 airborneHeld:0,factions:['coalition','federation'],drones:2};
const build=(extra,seed=77)=>{S.settings=JSON.parse(JSON.stringify({...BASE,...extra}));return new S(seed);};
const men=(s,t)=>s.units.filter(u=>u.team===t&&!u.vehicle&&!u.droneCrew&&!u.editorRemoved);
const shape=s=>JSON.stringify({sup:s.support.map(x=>[x.available,x.between||null]),dr:[s.droneAllowance(0),s.droneAllowance(1)],crews:[s.crewsOf(0).length,s.crewsOf(1).length],
 veh:s.vehicles.map(v=>v.id),tr:[0,1].map(t=>men(s,t).map(u=>s.ensurePerson(u).training.toFixed(4)).join())});

test('A side that says nothing is fought as before',()=>{
 assert.equal(shape(build({})),shape(build({sides:[{},{}]})));
});

test('Each side its own arms, sky, armour, wheels and service, in the direction they say',()=>{
 const s=build({sides:[{fireSupport:'full',batteries:2,drones:4,armour:'full',service:[72,150]},{fireSupport:'mortars',drones:0,armour:'none',transport:'none',service:[1,4]}]});
 const sat=build({drones:3});S.settings={...BASE};
 const A=S.supportAssets;
 assert.equal(s.support[0].available.gun,A.gun.missions*2);assert.equal(s.support[0].between.gun,A.gun.between/2);
 assert.deepEqual(Object.keys(s.support[1].available),['mortar']);assert.equal(s.support[1].between,undefined);
 assert.equal(s.droneLevel(0),4);assert.equal(s.droneLevel(1),0);assert.equal(s.droneAllowance(1),0);
 assert(s.droneAllowance(0)>sat.droneAllowance(0),'a swarm keeps more up than saturated');
 assert(s.crewsOf(0).length>sat.crewsOf(0).length&&s.crewsOf(1).length===0,'crews '+s.crewsOf(0).length+' / '+s.crewsOf(1).length);
 assert(s.vehicles.some(v=>v.team===0&&/basilisk/.test(v.id))&&!s.vehicles.some(v=>v.team===1),'vehicles '+s.vehicles.map(v=>v.id));
 const tr=t=>men(s,t).reduce((a,u)=>a+s.ensurePerson(u).training,0)/men(s,t).length;
 assert(tr(0)>.75&&tr(1)<.4,'training '+tr(0).toFixed(2)+' against '+tr(1).toFixed(2));
});

test('A side\'s gunships come in from behind its own line; the other side has none',()=>{
 const s=build({mapSize:120,squads:3,drones:0,sides:[{},{gunships:2}]});
 S.settings={...BASE,mapSize:120,squads:3,drones:0};
 for(let i=0;i<60;i++)s.step(1/30);
 const air=s.rotors||[],left=s.bases[1]<s.map.w/2;
 assert.equal(air.length,2);assert(air.every(h=>h.team===1&&h.type.role==='gunship'),air.map(h=>h.team+' '+h.kind).join());
 assert(air.every(h=>left?h.x<0:h.x>s.map.w),'behind its own edge: '+air.map(h=>Math.round(h.x)).join()+' on a field '+s.map.w+' m wide');
 assert(air.every(h=>h.state==='ENROUTE'&&h.then==='orbit'),air.map(h=>h.state).join());
});

console.log(n+' draw checks passed');
