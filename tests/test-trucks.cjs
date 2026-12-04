/* Soft-skin transports: components rather than hull points, and a truck you can actually see
   and actually destroy. */
const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft','ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements','trucks'])require('../game/'+f+'.js');
const S=CinderSim.Simulation,{dist}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function make(options){S.settings=Object.assign({squads:3,mapSize:120,mode:'economy'},options||{});return new S(741);}
function clear(s){s.objects=[];s.buildings=[];s.zones=[];s.relief=[];s.vehicles=[];s.rebuildSpatial();for(const u of s.units){u.alive=false;u.dead=true;}s.result=null;}
function truck(s,key){key=key||'rifles';s.deliver(0,key);const t=s.transports[s.transports.length-1];t.path=[];t.state='UNLOADING';t.angle=0;t.x=40;t.y=40;return t;}
/* A round arriving at a point on the body, with the energy a real cartridge carries. */
function round(s,t,local,energy,kind){
 const c=s.truckClass(t),a=t.angle||0;
 const x=t.x+Math.cos(a)*local.forward*c.w-Math.sin(a)*(local.side||0)*c.d;
 const y=t.y+Math.sin(a)*local.forward*c.w+Math.cos(a)*(local.side||0)*c.d;
 // p.z is a world height; the body positions above are relative to the ground under the truck.
 return s.truckImpact(t,{x,y,z:local.height+s.heightAt(t.x,t.y),energy,kind:kind||'bullet',owner:0},{axis:'y'});
}

test('A delivered transport has components, not a hull bar',()=>{
 const s=make(),t=truck(s);
 assert(t.systems&&t.tyres.length>=6);
 assert.equal(t.alive,true);
 assert.equal(s.truckClass(t).key,'truck');
 s.deliver(0,'tank');
 assert.equal(s.truckClass(s.transports[s.transports.length-1]).key,'lowloader');
});

test('Sheet steel does not stop a rifle round; the engine block does',()=>{
 const s=make(),t=truck(s);
 const g=s.heightAt(t.x,t.y);
 const body=s.materialResistance(t,{x:t.x-2,y:t.y,z:g+1.4},{axis:'y'});
 const block=s.materialResistance(t,{x:t.x+t.w*.48,y:t.y,z:g+1.0},{axis:'y'});
 assert(body<1800,'a 5.56 round at 1800 J must get through the body: '+body);
 assert(block>6000,'the powerpack must stop small arms: '+block);
});

test('A tyre costs speed, not the vehicle',()=>{
 const s=make(),t=truck(s);
 const full=s.truckSpeed(t);
 const o=round(s,t,{forward:.34,side:.4,height:.4},1800);
 assert.equal(o.region,'tyre');
 assert.equal(t.tyres.filter(v=>v<=.2).length,1);
 assert(s.truckSpeed(t)<full&&s.truckSpeed(t)>0);
 assert(t.hp>0);
});

test('An engine hit strands the truck without destroying it',()=>{
 const s=make(),t=truck(s);
 for(let i=0;i<6;i++)round(s,t,{forward:.48,side:0,height:1.1},9000);
 assert.equal(s.truckSpeed(t),0);
 assert(t.hp<=0||t.systems.engine<=.05);
});

test('A driver hit halts the vehicle and somebody else takes the wheel',()=>{
 const s=make(),t=truck(s);
 t.roles=['RIFLE','RIFLE'];
 for(let i=0;i<12&&t.driver.able;i++)round(s,t,{forward:.3,side:0,height:1.9},1800);
 assert.equal(t.driver.able,false);
 assert.equal(s.truckSpeed(t),0);
 s.time+=7;s.updateTrucks(1/30);
 assert.equal(t.driver.able,true);
});

test('Fuel does not always light, and when it does the fire is what kills the truck',()=>{
 const s=make(),t=truck(s);
 let lit=0;
 for(let i=0;i<40;i++){const u=truck(s);round(s,u,{forward:-.15,side:.45,height:1.0},1800,'fragment');if(u.fire>0)lit++;}
 assert(lit>0&&lit<40,'ignition must be a chance, not a certainty: '+lit+'/40');
 const burning=s.transports.find(x=>x.fire>0);
 for(let i=0;i<60*40&&!burning.burnedOut;i++){s.time+=1/30;s.updateTrucks(1/30);}
 assert.equal(burning.burnedOut,true);
 assert.equal(burning.hp,0);
 assert.equal(burning.state,'DESTROYED');
});

test('Integrity only ever falls, so blast damage is never recomputed away',()=>{
 const s=make(),t=truck(s);
 t.hp=40;
 s.truckIntegrity(t);
 assert.equal(t.hp,40);
 round(s,t,{forward:-.4,side:0,height:1.4},1800);
 assert(t.hp<=40);
});

test('Troops in the back get out the moment the truck is hit',()=>{
 const s=make(),t=truck(s);
 t.roles=['RIFLE','RIFLE','RIFLE'];t.state='ARRIVING';t.path=[{x:50,y:40}];
 round(s,t,{forward:-.4,side:0,height:1.4},9000);
 assert.equal(t.state,'UNLOADING');
 assert.equal(t.path.length,0);
});

test('Infantry can see an enemy transport and shoot at it',()=>{
 const s=make();clear(s);
 const t=truck(s);t.team=1;t.x=30;t.y=30;
 const u=s.newInfantry(0,'RIFLE','TEST',{x:18,y:30});
 u.alive=true;u.dead=false;u.roe='free';
 for(let i=0;i<20;i++){s.time+=.4;s.perceive(u);}
 assert(u.seen.includes(t.id),'transport must become a contact');
 assert.equal(s.entity(t.id),t);
 const shots=s.stats.shots;
 u.cooldown=0;u.rounds=30;u.aimReady=0;u.aimTarget=t.id;
 s.shoot(u,t);
 assert(s.stats.shots>shots,'a visible truck must be engaged');
});

test('A wreck is not a contact but still blocks',()=>{
 const s=make();clear(s);
 const t=truck(s);t.team=1;t.x=30;t.y=30;t.hp=0;t.alive=false;
 const u=s.newInfantry(0,'RIFLE','TEST',{x:18,y:30});u.alive=true;u.dead=false;
 for(let i=0;i<20;i++){s.time+=.4;s.perceive(u);}
 assert.equal(u.seen.includes(t.id),false);
 assert(s.solids().includes(t),'a burnt-out truck stays on the field as cover');
});

test('Convoy delivery, damage and burn-out stay deterministic',()=>{
 const run=()=>{const s=make();const t=truck(s);
  for(let i=0;i<10;i++)round(s,t,{forward:-.15,side:.45,height:1.0},1800,'fragment');
  for(let i=0;i<600;i++){s.time+=1/30;s.updateTrucks(1/30);}
  return [t.hp,t.fire.toFixed(4),!!t.burnedOut,t.systems.engine.toFixed(4)].join('|');};
 assert.equal(run(),run());
});

test('A full economy operation with convoys stays finite',()=>{
 const s=make({mode:'economy'});
 for(let i=0;i<30*120;i++)s.step(1/30);
 assert(s.transports.every(t=>Number.isFinite(t.x+t.y+t.hp)));
 assert(s.units.every(u=>Number.isFinite(u.x+u.y+u.hp)));
});

console.log(n+' truck checks passed');
