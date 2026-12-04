const assert=require('node:assert/strict');require('../game/sim.js');require('../game/tactics.js');require('../game/operations.js');require('../game/vehicles.js');require('../game/medical.js');const {Simulation:S,segmentBox}=CinderSim;
let total=0;function test(name,fn){fn();console.log('PASS '+name);total++;}const signature=s=>JSON.stringify({objects:s.objects,units:s.units.map(u=>[u.x,u.y,u.weapon,u.squad]),sectors:s.sectors,doctrines:s.doctrines});
test('Same seed produces the same environment and composition',()=>assert.equal(signature(new S(741)),signature(new S(741))));
test('Different seeds produce distinct maps and forces',()=>{const ss=[17,741,888,1501].map(n=>new S(n));assert.equal(new Set(ss.map(signature)).size,4);assert(new Set(ss.map(s=>s.squads.map(q=>q.type).join())).size>1);});
test('District is over five times larger with multiple functional buildings',()=>{const s=new S(17);assert(s.map.w*s.map.h>5*50*40);assert(s.buildings.length>=8);assert(s.objects.length>90);assert.equal(s.sectors.length,3);
 /* Pinning the fleet to four meant adding a vehicle class broke a test about map generation.
    What matters is that both sides get the same fleet and that every vehicle is a real one. */
 const byTeam=[0,1].map(t=>s.vehicles.filter(v=>v.team===t).map(v=>v.vehicleClass).sort());
 assert(byTeam[0].length>=2,'a side was fielded without armour');
 assert.deepEqual(byTeam[0],byTeam[1],'the two sides were given different fleets');
 for(const v of s.vehicles)assert(S.vehicleClasses[v.vehicleClass],'unknown class '+v.vehicleClass);
 /* At the full armour setting a side gets tracked armour. Wheeled transport is drawn per
    operation rather than issued to all of them, so requiring it here would be the same mistake
    as pinning the fleet to two classes: an assertion about one seed's draw. What must hold is
    that the two sides get the SAME draw. Armament comes from the weapon layer, which this
    minimal module set deliberately does not load; test-cannon.cjs covers that. */
 for(const team of [0,1]){
  const mine=s.vehicles.filter(v=>v.team===team).map(v=>v.vehicleClass);
  assert(mine.includes('carrier')&&mine.includes('tank'),'a side has no tracked armour');
 }
 /* A district operation has its own transport. It used to be a draw — under half of them had
    a utility vehicle — and that is backwards for the one mode the campaign actually fights:
    a company holding a district arrives in its own transport. What is drawn now is how much
    MORE than one there is, so the seats are in every operation and the second Mule, the gun
    truck and the reconnaissance vehicle are not. */
 let withTransport=0,fleetSizes=new Set();
 for(let seed=1;seed<=40;seed++){
  const t=new S(seed);
  const wheeled=t.vehicles.filter(v=>v.team===0&&(S.vehicleClasses[v.vehicleClass].seats||0)>0);
  if(wheeled.length)withTransport++;
  fleetSizes.add(wheeled.length);
 }
 assert.equal(withTransport,40,
  'wheeled transport appeared in only '+withTransport+' of 40 district operations');
 assert(fleetSizes.size>1,
  'every district operation fielded the same amount of transport, so nothing is drawn at all');
});
test('Force selector changes the number of real squads and actors',()=>{S.settings={squads:6};const s=new S(21);assert.equal(s.squads.length,12);assert(s.units.length>=72&&s.units.length<=96);S.settings={squads:4};});
test('Both deployment fronts can reach every sector on three maps',()=>{for(const seed of [17,741,888]){const s=new S(seed);for(const base of s.bases)for(const p of s.sectors)assert(s.pathTo({x:base,y:44},p).length>0,`Seed ${seed}, base ${base}, sector ${p.name}`);}});
test('Spatially accelerated ray matches exhaustive geometry collision',()=>{const s=new S(741);for(let i=0;i<25;i++){const a={x:3+i*3.8,y:5+i%6*12,z:1.3},b={x:110-i*2,y:80-i%7*10,z:1.3};let t=Infinity;for(const o of s.solids()){const h=segmentBox(a,b,o);if(h)t=Math.min(t,h.t);}assert.equal(s.ray(a,b)?.t??Infinity,t);}});
test('Destroying a wall invalidates navigation protection',()=>{const s=new S(17),o=s.objects.find(o=>o.h===.95);assert(s.blocked(o.x,o.y,.2));o.hp=0;s.rebuildSpatial();assert(!s.blocked(o.x,o.y,.2));});
test('Smoke blocks vision but is not a physical wall',()=>{const s=new S(17),a={x:7,y:8},b={x:7,y:20};assert(s.sight(a,b));s.smokes.push({x:7,y:14,r:3,life:18});assert(!s.sight(a,b));assert(!s.blocked(7,14));});
test('Rubble and mud change movement speed',()=>{const s=new S(17),u=s.units[0];s.zones=[];const speed=s.movementFactor(u);s.zones=[{x:u.x,y:u.y,r:3,type:'rubble'}];assert(s.movementFactor(u)<speed*.7);});
test('Woodland reduces detection range without adding ballistic protection',()=>{const s=new S(17),u=s.units[0],v=s.units.find(v=>v.team===1);u.x=7;u.y=4;u.role='RIFLE';v.x=7;v.y=32;s.visibility=1;s.zones=[];s.perceive(u);assert(u.seen.includes(v.id));s.zones.push({x:v.x,y:v.y,r:3,type:'grove'});s.perceive(u);assert(!u.seen.includes(v.id));assert.equal(s.ray({...u,z:1.5},{...v,z:1.5}),null);});
test('Medics treat living wounded teammates and consume supplies',()=>{const s=new S(741),m=s.units.find(u=>u.weapon==='MEDIC'),p=s.units.find(u=>u.team===m.team&&u!==m);s.setAutoplay(true);s.planSquads();p.x=m.x+.6;p.y=m.y;p.hp=30;s.thinkUnit(m);assert(p.hp>30);assert(m.medical<45);assert(s.metrics.healed>0);});
test('Score requires physical uncontested presence, then holding ownership',()=>{const s=new S(17),p=s.sectors[0],u=s.units[0];for(const v of s.units){v.x=v.team?113:6;v.y=4;}u.x=p.x;u.y=p.y;for(let i=0;i<800;i++)s.resolveObjectives(1/60);assert.equal(p.owner,0);assert(s.sectorScore[0]>0);assert.equal(s.sectorScore[1],0);});
test('Weapon roles have meaningful range, rate and mobility differences',()=>{const s=new S(17);assert(s.weaponSpec({weapon:'MARKSMAN'}).range>s.weaponSpec({weapon:'RIFLE'}).range);assert(s.weaponSpec({weapon:'MG'}).interval<s.weaponSpec({weapon:'RIFLE'}).interval);assert(s.weaponSpec({weapon:'SCOUT'}).move>s.weaponSpec({weapon:'MG'}).move);});
test('Shared plans do not react to unknown hostile transforms',()=>{const a=new S(741),b=new S(741);for(const u of b.units)if(u.team){u.x=60;u.y=44;}a.planSquads();b.planSquads();for(const s of a.squads.filter(s=>!s.team))assert.deepEqual(a.plans[s.key],b.plans[s.key]);});
test('Seed replay reproduces autonomous combat, not only initial placement',()=>{const a=new S(17),b=new S(17);for(const s of [a,b]){s.setAutoplay(true);for(let i=0;i<1800;i++)s.step(1/60);}assert.deepEqual(a.units,b.units);assert.deepEqual(a.stats,b.stats);});
test('Three complete operations finish with varied outcomes and finite state',()=>{const summaries=[];for(const seed of [17,741,888]){const s=new S(seed);s.setAutoplay(true);const st=performance.now();for(let i=0;i<21602&&!s.result;i++)s.step(1/60);assert(s.result);assert(s.stats.shots>0);for(const u of s.units){assert(Number.isFinite(u.x));assert(Number.isFinite(u.hp));assert(u.x>=0&&u.x<=120);assert(u.y>=0&&u.y<=88);}const row={seed,result:s.result,seconds:Math.round(s.time),score:s.sectorScore.map(Math.round),shots:s.stats.shots,healed:s.metrics.healed,breaches:s.metrics.breaches,smoke:s.metrics.smokes,cpuMs:Math.round(performance.now()-st)};summaries.push(row);console.log(JSON.stringify(row));}assert(new Set(summaries.map(r=>r.score.join(','))).size>1);});
console.log(total+' operations checks passed.');
