const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft','ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements','lab-controller'])require('../game/'+f+'.js');
const S=CinderSim.Simulation;S.settings={squads:3,mapSize:120};const sim=new S(741),lab=new CinderSoldierLab(sim),sounds=[];sim.onSound=(type,event)=>sounds.push({type,...event});
function advance(seconds){for(let i=0;i<Math.ceil(seconds*60);i++)lab.step(1/60);}
assert.equal(sim.units.length,1);assert.equal(sim.vehicles.length,0);
lab.fire();advance(2);assert.equal(sim.stats.shots,1);assert.equal(lab.shooter.rounds,29);assert(sounds.some(s=>s.soundKey==='m4a1_556'));assert(sounds.some(s=>s.type==='impact'));
advance(2);assert.equal(sim.stats.shots,1,'single shot does not become automatic');
for(const [pose,z] of [['stand',1.6],['crouch',1.1],['prone',.5]]){lab.stance(pose);assert.equal(lab.muzzle().z,z);lab.fire();const count=sim.stats.shots;for(let i=0;i<180&&sim.stats.shots===count;i++)lab.step(1/60);assert.equal(sim.stats.shots,count+1);assert.equal(sim.effects.find(e=>e.type==='muzzle').z,z);}
lab.equip('m249');lab.continuous=true;advance(6);assert(sim.stats.shots>5);assert(sounds.some(s=>s.soundKey==='m249_556'));
lab.frozen=true;const frozen=JSON.stringify({time:sim.time,shots:sim.stats.shots,effects:sim.effects,ammo:lab.shooter.rounds});advance(2);assert.equal(JSON.stringify({time:sim.time,shots:sim.stats.shots,effects:sim.effects,ammo:lab.shooter.rounds}),frozen);
lab.frozen=false;lab.continuous=false;lab.reload();assert(lab.status().reload>0);assert(sounds.some(s=>s.type==='reload'));const before=sim.stats.shots;lab.fire();advance(1);assert.equal(sim.stats.shots,before);advance(9);assert.equal(sim.stats.shots,before+1);
lab.holdLight=true;advance(.1);assert(sim.effects.some(e=>e.labHeld));lab.holdLight=false;advance(.1);assert(!sim.effects.some(e=>e.labHeld));
lab.reset();assert.equal(lab.shooter.rounds,200);assert.equal(sim.stats.shots,0);assert.equal(lab.continuous,false);assert.equal(sim.projectiles.length,0);assert.equal(lab.traces.length,0);
for(const id of ['m4a1','m249','m240b','m110','m9']){assert(lab.equip(id));lab.fire();advance(3);assert(sounds.some(e=>e.soundKey===S.weaponProfiles[id].sound));}
console.log('PASS lone actor, real shots and audio events, postures and muzzle heights, automatic cadence, freeze, reload, light inspection, reset, all five weapons');
