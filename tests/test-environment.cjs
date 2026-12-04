const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment'])require('../game/'+f+'.js');
const S=CinderSim.Simulation;
function make(settings){S.settings={squads:3,mapSize:120,...settings};return new S(741);}
const day=make({timeOfDay:'day',weather:'CLEAR'});
const night=make({timeOfDay:'night',weather:'RAIN',lighting:'cinematic'});
assert.equal(day.visibility,1);assert.equal(night.visibility,.28*.72);
assert.deepEqual(day.objects,night.objects);assert.equal(day.seed,night.seed);
assert.equal(make({timeOfDay:'invalid',weather:'invalid',lighting:'invalid'}).timeOfDay,'day');
for(const timeOfDay of Object.keys(S.environmentOptions.timeOfDay))for(const weather of Object.keys(S.environmentOptions.weather)){
 const s=make({timeOfDay,weather});assert.equal(s.weather,weather);assert(s.visibility>0&&s.visibility<=1);
}
assert.equal(make({}).weather,make({}).weather);
// The existing perception model must actually consume the visibility multiplier.
const scout=night.units[0],target=night.units.find(u=>u.team!==scout.team);
for(const u of night.units)if(u!==scout&&u!==target)u.alive=false;
night.vehicles=[];night.zones=[];night.sight=()=>true;
Object.assign(scout,{x:10,y:10,weapon:'RIFLE',spotted:{},lastPerception:0});
Object.assign(target,{x:210,y:10,posture:'stand',alive:true});night.time=1;
night.perceive(scout);assert.equal(scout.seen.length,0);
night.visibility=1;scout.spotted[target.id]=1;scout.lastPerception=0;
night.perceive(scout);assert(scout.seen.includes(target.id));
const calls=[],info={};
const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}};}},{get(o,k){return o[k]||((...args)=>{assert(args.filter(a=>typeof a==='number').every(Number.isFinite));calls.push(k);});}});
const context={CinderSim,sim:night,ctx,W:1280,H:720,scale:()=>5,project:(x,y,z)=>({x:x*5,y:y*5-z*5}),sync(){},effects(){calls.push('effects');},document:{querySelector(s){return s==='#operationInfo'?info:{closest:()=>({insertAdjacentHTML(){}})};}}};
vm.createContext(context);vm.runInContext(fs.readFileSync(GAME+'/environment-ui.js','utf8'),context);
night.effects=[{x:30,y:30,z:2,type:'muzzle',life:.05,max:.09},{x:40,y:40,z:2,type:'blast',life:.4,max:1.2}];
night.projectiles=[{px:20,py:20,pz:2,x:30,y:30,z:2}];
const seed=night.seed;
for(const weather of Object.keys(S.environmentOptions.weather)){night.weather=weather;context.effects();}
assert.equal(night.seed,seed);assert(calls.indexOf('fillRect')<calls.indexOf('effects'));assert.equal(calls.filter(x=>x==='restore').length,4);
context.sync();assert(info.textContent.includes('NIGHT'));
console.log('PASS environment combinations, seed stability, visibility, lighting and precipitation rendering');
