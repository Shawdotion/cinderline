const assert=require('node:assert/strict');require('../game/sim.js');require('../game/tactics.js');require('../game/operations.js');require('../game/wounds.js');require('../game/ballistics.js');require('../game/vehicles.js');require('../game/medical.js');const {Simulation:S}=CinderSim;let n=0;function test(name,fn){fn();console.log('PASS '+name);n++;}
function clean(){const s=new S(741);s.objects=[];s.vehicles.forEach(v=>{v.hp=0;v.alive=false;});s.rebuildSpatial();for(const u of s.units){u.x=110;u.y=80;u.dead=true;u.alive=false;}const u=s.units[0];u.x=15;u.y=15;u.dead=false;u.alive=true;return{s,u};}
function hit(s,u,region,energy){s.applyProjectileHit(u,{x:u.x,y:u.y,z:1.2,hitRegion:region,energy,owner:999});}
test('Projectile energy derives from ammunition mass and speed',()=>{const s=new S(741);assert.equal(s.weaponSpec({weapon:'RIFLE'}).energy,.5*.004*900*900);});
test('A vital rifle wound immediately removes combat capability',()=>{const {s,u}=clean();hit(s,u,'chest',1620);assert(!u.alive);assert(u.incapacitated);assert(!u.dead);});
test('A severe head hit can kill without an HP grind',()=>{const {s,u}=clean();hit(s,u,'brain',1620);assert(u.dead);assert.equal(s.casualtyStats.killed,1);});
test('Leg wounds impair movement and arm wounds preserve leg function',()=>{const a=clean(),b=clean();hit(a.s,a.u,'legs',1000);hit(b.s,b.u,'arms',1000);assert(a.s.movementFactor(a.u)<b.s.movementFactor(b.u));assert(b.u.vitals.arms>0);});
test('Lower residual energy produces less severe tissue injury',()=>{const a=clean(),b=clean();hit(a.s,a.u,'chest',200);hit(b.s,b.u,'chest',1620);assert(a.u.vitals.chest<b.u.vitals.chest);assert(a.u.alive);});
/* "Major" now means a vessel rather than a region. Bleeding severity comes from what the
   round actually cut, so this names the artery instead of assuming every chest wound is one —
   a capillary graze does not kill anybody and should not be asked to. */
test('Untreated major bleeding progresses to death',()=>{const {s,u}=clean();hit(s,u,'chest',1620);
 const w=u.wounds.at(-1);w.vessel='arterial';
 w.bleed=CinderSim.Simulation.medicalModel.bleed.rate.arterial*w.severity;s.refreshBleeding(u);
 for(let i=0;i<200;i++){u.vitals.blood-=u.vitals.bleed;s.refreshBleeding(u);s.evaluateVitals(u);}
 assert(u.dead);});
test('A capillary wound of the same size does not',()=>{const {s,u}=clean();hit(s,u,'chest',1620);
 const w=u.wounds.at(-1);w.vessel='capillary';
 w.bleed=CinderSim.Simulation.medicalModel.bleed.rate.capillary*w.severity;s.refreshBleeding(u);
 for(let i=0;i<200;i++){u.vitals.blood-=u.vitals.bleed;s.refreshBleeding(u);s.evaluateVitals(u);}
 assert(!u.dead,'a capillary bleed killed him: blood '+u.vitals.blood.toFixed(2));});
test('Medics reduce bleeding without restoring blood, tissue or mobility',()=>{const s=new S(741),m=s.units.find(u=>u.weapon==='MEDIC'),p=s.units.find(u=>u.team===m.team&&u!==m);for(const v of s.units)if(v.team!==m.team)v.alive=false;s.vehicles.forEach(v=>{v.alive=false;v.hp=0;});m.x=8;m.y=8;p.x=8.7;p.y=8;s.addWound(p,'legs',.5,'projectile',1200);const blood=p.vitals.blood,legs=p.vitals.legs,bleed=p.vitals.bleed;/* Care now takes the time it takes: a tourniquet on a leg is eighteen seconds of work, not
   the five-second kneel this test was written against. */
 for(let i=0;i<90;i++){s.time=i*.5;s.thinkUnit(m);}
 assert(p.vitals.bleed<bleed,'the medic did not reduce the bleeding');
 assert.equal(p.wounds[0].careTier,'tourniquet','a leg wound gets a tourniquet');assert.equal(p.vitals.blood,blood);assert.equal(p.vitals.legs,legs);assert(m.medical<6);});
test('Standing and prone anatomy use distinct hit volumes',()=>{const {s,u}=clean();const standing=s.bodyVolumes(u);u.posture='prone';const prone=s.bodyVolumes(u);assert(standing.find(b=>b.region==='brain').z>1.4);assert(prone.every(b=>b.z+b.h<.6));assert(prone.find(b=>b.region==='brain').x!==prone.find(b=>b.region==='abdomen').x);});
function round(s,x,y,z,vx,energy=1620){s.projectiles.push({x,y,z,px:x,py:y,pz:z,vx,vy:0,vz:0,energy,owner:999,team:1,kind:'bullet',life:2,ignored:new Set(),bounces:0});}
test('Fast rounds cannot skip a second solid after wood penetration',()=>{const {s,u}=clean();u.x=30;s.object(10,15,.1,2,3,'wood',100);s.object(12,15,.5,2,3,'concrete',100);s.rebuildSpatial();round(s,5,15,1.2,900);s.updateProjectiles(1/60);assert.equal(s.stats.penetrations,1);assert.equal(s.projectiles.length,0);assert.equal(u.wounds.length,0);});
test('Continuous flight detects a body behind a penetrated object',()=>{const {s,u}=clean();u.angle=0;s.object(10,15,.1,2,3,'wood',100);s.rebuildSpatial();round(s,5,15,1.2,900);s.updateProjectiles(1/60);assert.equal(s.stats.penetrations,1);assert(u.wounds.length>0);assert(u.wounds[0].energy<1620);});
test('Fragments are simulated projectiles and concrete stops them',()=>{const {s,u}=clean();s.blast({x:5,y:5,z:.5,owner:999,team:1});assert.equal(s.projectiles.filter(p=>p.kind==='fragment').length,28);s.projectiles=[];s.object(10,15,.5,2,3,'concrete',100);s.rebuildSpatial();round(s,5,15,1.2,250,120);s.projectiles[0].kind='fragment';for(let i=0;i<5;i++)s.updateProjectiles(1/60);assert.equal(u.wounds.length,0);});
test('Incapacitated troops do not count as sector occupants',()=>{const {s,u}=clean();u.x=s.sectors[0].x;u.y=s.sectors[0].y;hit(s,u,'chest',1620);for(let i=0;i<1000;i++)s.resolveObjectives(1/60);assert.equal(s.sectors[0].owner,-1);});
test('Combat remains deterministic with wound progression',()=>{const a=new S(17),b=new S(17);for(const s of [a,b]){s.setAutoplay(true);for(let i=0;i<1800&&!s.result;i++)s.step(1/60);}assert.deepEqual(a.casualtyStats,b.casualtyStats);assert.deepEqual(a.units,b.units);});
test('Three autonomous operations finish with finite wound state',()=>{for(const seed of [17,741,888]){const s=new S(seed);s.setAutoplay(true);for(let i=0;i<21602&&!s.result;i++)s.step(1/60);assert(s.result);for(const u of s.units){assert(Number.isFinite(u.vitals.blood));assert(u.vitals.blood>=0);assert(!u.dead||!u.alive);}console.log(JSON.stringify({seed,result:s.result,time:Math.round(s.time),shots:s.stats.shots,casualties:s.casualtyStats,score:s.sectorScore.map(Math.round)}));}});
console.log(n+' wound and ballistics checks passed.');
