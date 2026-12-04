/* The Foundry 7.0.20 — shape and direction, in seconds.
   - the Foundry is an army of frames, and a frame bleeds nothing
   - what reaches a frame: ball stopped square on, .338 and plasma through, a hard core between
   - luck, not a rule: a 7.62 into an elbow stops the arm far more often than it parts it
   - the lineage: a 7.62 through the skull ends an S3 and only blinds an S5
   - a Hound walks on three legs, and is out of the fight without its turret
   - nothing in it is afraid: a near miss leaves no suppression, and no man is taken prisoner by it
   - the years change both armies
   - a battle without the Foundry has none of it
   node tests/test-foundry-720.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const SET={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',mode:'skirmish',mapSize:240,squads:4,
 armour:'none',transport:'none',fireSupport:'none',fires:'off',drones:0};
function battle(factions,extra,seed){S.settings={...SET,factions,...(extra||{})};const s=new S(seed||3);s.setAutoplay(true);return s;}
const tests=[];const test=(n,f)=>tests.push([n,f]);

/* A body on a stand: the range's own way of making one, so each trial is a fresh frame of the series asked for. */
const s=battle(['coalition','machines'],{foundryYear:'four'});
s.incapacitate=function(u,dead,reason){if(u.dead)return;if(dead){u.dead=true;u.incapacitated=false;}else u.incapacitated=true;u.alive=false;u.why=reason;};
const stand=s.units.find(u=>u.mech&&u.form==='frame');
function fresh(series,form){
 const u=stand;u.dead=false;u.alive=true;u.incapacitated=false;u.why=null;u.series=series;u.form=form;u.mb=null;u.angle=0;
 if(form==='frame'&&s.postureNow)s.postureNow(u,'stand');
 s.mechBody(u);s.mechProject(u);return u;
}
const ROUND={'5.56':[1700,.004],'7.62':[3300,.0095],'.338':[6800,.0162],'plasma':[9000,.003125,{plasma:true}],'7.62 AP':[3300,.0095,{ap:true}],'.50':[16600,.042]};
function fire(u,round,part,extra,trial){
 const [E,m,fl]=ROUND[round],v=Math.sqrt(2*E/m),g=s.heightAt(u.x,u.y)||0;
 u.mb.n=(trial||0)*97;                                  // each trial at its own place in the frame's dice
 const p={x:u.x+.05,y:u.y,z:g+1.2,vx:-v,vy:0,vz:0,energy:E,mass:m,kind:'bullet',owner:-1,team:0,mechPart:part,hitRegion:'chest',...(fl||{}),...(extra||{})};
 s.applyProjectileHit(u,p);return p;
}
const share=(n,f)=>{let k=0;for(let i=0;i<n;i++)if(f(i))k++;return k/n;};

test('The Foundry is an army of frames, and a frame bleeds nothing',()=>{
 const red=s.units.filter(u=>u.team===1&&!u.vehicle);
 assert(red.length&&red.every(u=>u.mech&&[3,5,7].includes(u.series)),'a man in the Foundry\'s ranks');
 const u=fresh(5,'frame'),before=JSON.stringify(u.vitals);
 const p=fire(u,'7.62','torso',{mechFace:'front'},1);
 assert.equal(JSON.stringify(u.vitals),before,'a round on a frame reached the wound model');
 assert(!u.wounds||!u.wounds.length,'a frame with a wound');
 assert(p.stoppedBy==='frame'||u.mb.through===1,'the round did nothing at all');
});
test('What reaches a frame: ball stopped square on, .338 and plasma through, a hard core between',()=>{
 const stopped=r=>share(40,i=>{const u=fresh(5,'frame');return fire(u,r,'torso',null,i).stoppedBy==='frame';});
 const ball=stopped('7.62'),ap=stopped('7.62 AP'),big=stopped('.338'),bolt=stopped('plasma');
 assert(stopped('5.56')>.8&&ball>.8,'rifle ball gets through an S5\'s chest: '+ball);
 assert(big===0&&bolt===0,'.338 or plasma stopped by the chest');
 assert(ap<ball,'armour-piercing no better than ball: '+ap+' v '+ball);
});
test('Luck, not a rule: a 7.62 into an elbow stops the arm far more often than it parts it',()=>{
 let parted=0,stopped=0;const N=200;
 for(let i=0;i<N;i++){const u=fresh(5,'frame');fire(u,'7.62','elbow',{mechKey:'ra'},i);
  if(u.mb.lost.length)parted++;else if(s.mechArms(u)<2)stopped++;}
 assert(parted>0&&parted/N<.25,'parted '+parted+' of '+N+': luck should be rare, and possible');
 assert(stopped/N>.5,'the joint went on working after a 7.62 through it: '+stopped+' of '+N);
});
test('The lineage: a 7.62 through the skull ends an S3 and only blinds an S5',()=>{
 const a=fresh(3,'frame');fire(a,'7.62','skull',{hitRegion:'brain'},1);
 assert(a.dead,'an S3 survived a round through its processor');
 const b=fresh(5,'frame');fire(b,'7.62','skull',{hitRegion:'brain'},1);
 assert(!b.dead&&s.mechSight(b)<.5,'an S5 died, or still sees, after a round through its sensor head');
});
test('A Hound walks on three legs, and is out of the fight without its turret',()=>{
 const u=fresh(7,'hound');
 fire(u,'.50','hip',{mechKey:'fl',hitRegion:'legs'},1);
 assert.equal(s.mechLegs(u),3,'a .50 at the hip did not take the leg');
 assert(s.injuryMobility(u)==='walk'&&u.alive,'a Hound on three legs cannot walk');
 const v=fresh(7,'hound');fire(v,'.50','turret',null,2);
 assert(v.mb.turret.lost&&v.incapacitated,'a Hound fights on without its turret');
});
test('Nothing in it is afraid: a near miss leaves no suppression, and no man is taken prisoner by it',()=>{
 const b=battle(['coalition','machines'],{foundryYear:'four'},7);
 for(let i=0;i<30*40&&!b.result;i++){
  b.step(1/30);
  for(const u of b.units)if(u.mech&&u.alive)assert.equal(u.suppression||0,0,'a frame suppressed at '+b.time.toFixed(1)+' s');
 }
 const man=b.units.find(u=>u.team===0&&!u.vehicle);
 assert.equal(b.takePrisoner(man,1,'surrendered'),null,'the Foundry took a prisoner');
});
test('The years change both armies',()=>{
 const one=S.foundryEraFrom({factions:['coalition','machines'],foundryYear:'one'});
 const nine=S.foundryEraFrom({factions:['coalition','machines'],foundryYear:'nine'});
 assert(one.mix[3]>.8&&nine.mix[3]===0,'the treaty frames do not give way to the works\' own');
 assert(nine.hounds>one.hounds&&nine.ownGuns>one.ownGuns,'year nine is no further on than year one');
 assert(one.men[0].ap==='none'&&nine.men[0].ap==='all','the men learn nothing in nine years');
 assert.equal(nine.men[1].ap,'none','the Foundry was issued the men\'s ammunition');
});
test('A battle without the Foundry has none of it',()=>{
 const b=battle(['coalition','federation'],{foundryYear:'nine'});
 for(let i=0;i<30*5;i++)b.step(1/30);
 assert(!b._hasMechs&&b.units.every(u=>!u.mech&&!u.mb),'a frame in a battle of men');
 const E=S.foundryEra(b);
 assert(E.men[0].ap==='none'&&E.men[1].ap==='none','men issued anti-frame kit with no frames on the field');
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
