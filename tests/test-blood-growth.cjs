const assert=require('node:assert/strict');for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','engine','ground-marks','step-frame'])require('../game/'+f+'.js');const S=CinderSim.Simulation;let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
/* A ground mark is driven by how fast the man is bleeding, and that now depends on which
   vessel the round opened rather than on the region alone. These tests are about the marks,
   so they state the vessel instead of inheriting whatever the roll happened to give. */
function bleedAs(s,w,vessel){
 w.vessel=vessel;
 w.bleed=CinderSim.Simulation.medicalModel.bleed.rate[vessel]*Math.max(.15,w.severity);
 w.control=0;s.refreshBleeding(s.units.find(u=>u.wounds&&u.wounds.includes(w)));
}function make(){S.settings={mode:'battle',mapSize:180,environment:'winter'};const s=new S(404);s.units=[s.units[0]];const u=s.units[0];u.id=0;u.think=Infinity;u.path=[];s.vehicles.forEach(v=>{v.hp=0;v.alive=false;});s.resolveObjectives=()=>{};return{s,u};}
test('Falling does not create an instant pool',()=>{const {s,u}=make();s.incapacitate(u,false,'test');assert(!(s.decals||[]).some(d=>d.kind==='pool'));});
test('Visible bleeding starts small and grows over elapsed time',()=>{const {s,u}=make();s.addWound(u,'legs',.4,'projectile',900);u.wounds[0].groundFraction=.4;bleedAs(s,u.wounds[0],'venous');for(let i=0;i<10;i++)s.step(.1);const p=s.decals?.find(d=>d.kind==='pool');assert(p);const start=p.r;assert(start<.05);for(let i=0;i<100;i++)s.step(.1);assert(p.r>start&&p.r<=.32);});
test('Serious injuries may produce no visible ground blood',()=>{const {s,u}=make();s.addWound(u,'chest',.8,'projectile',1600);u.wounds[0].groundFraction=0;s.decals=[];for(let i=0;i<50;i++)s.step(.1);assert.equal(s.decals.length,0);assert(u.vitals.chest>0);});
test('Controlled bleeding stops new pooling',()=>{const {s,u}=make();s.addWound(u,'legs',.4,'projectile',900);u.wounds[0].groundFraction=.4;bleedAs(s,u.wounds[0],'venous');for(let i=0;i<20;i++)s.step(.1);const p=s.decals.find(d=>d.kind==='pool'),size=p.r;
 /* Bleeding is derived from the wounds now, so zeroing the readout would simply be
    recomputed on the next step. Controlling it means controlling the wound. */
 s.applyCare(u,'aidPost',u.wounds[0]);
 assert.equal(u.vitals.bleed,0);
 for(let i=0;i<20;i++)s.step(.1);assert.equal(p.r,size);});
test('Decal generation is seeded without consuming combat randomness',()=>{const {s,u}=make(),{s:b}=make();const seed=s.seed;for(let i=0;i<10;i++)s.addDecal(u.x,u.y,.02,'drip');assert.equal(s.seed,seed);for(let i=0;i<10;i++)b.addDecal(u.x,u.y,.02,'drip');assert.deepEqual(s.decals,b.decals);});
test('Pool sizes stay within body-scale bounds',()=>{const {s,u}=make();for(let i=0;i<100;i++)s.depositBlood(u,.01);assert(s.decals.every(d=>d.r<=.32));assert.equal(s.decals.length,1);});
test('Walking wounded leave separated small drips, not overlapping pools',()=>{const {s,u}=make();u.path=[{x:u.x+10,y:u.y}];s.depositBlood(u,.001);assert.equal((s.decals||[]).length,0);u.x+=.5;s.depositBlood(u,.001);assert.equal(s.decals.length,1);assert.equal(s.decals[0].kind,'drip');assert(s.decals[0].r<=.045);});
test('Postmortem seepage has a finite budget',()=>{const {s,u}=make();s.addWound(u,'chest',1.5,'projectile',2000);u.wounds[0].groundFraction=.4;bleedAs(s,u.wounds[0],'venous');s.decals=[];for(let i=0;i<600;i++)s.step(.1);assert(u.dead);assert((u.groundBlood?.total||0)<=.025*.4+.0001);assert(u.postmortemSeep<.001);});
console.log(n+' restrained blood checks passed');
