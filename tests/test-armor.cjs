const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical'])require('../game/'+f+'.js');
const S=CinderSim.Simulation,{dist}=CinderSim;let n=0;
function test(name,f){f();console.log('PASS '+name);n++;}
function lab(seed=554){S.settings={mode:'sandbox',mapSize:120,environment:'barren'};return new S(seed);}
function carrier(s,x=40,y=40,team=0,rotation=0){s.sandboxApply({kind:'armor',x,y,team,rotation});return s.vehicles.at(-1);}
/* One round, delivered from a chosen bearing at a chosen height on the hull. `bearing` is the
   direction the FIRER is in, so the round travels towards the vehicle from there. */
function strike(s,v,kind,bearing,z,axis='y'){
 const speed=kind==='rocket'?110:880;
 const p={x:v.x,y:v.y,z,vx:-Math.cos(bearing)*speed,vy:-Math.sin(bearing)*speed,vz:0,kind,
  owner:1,team:1,ignored:new Set(),bounces:0,life:4,
  energy:kind==='rocket'?300:1548,mass:kind==='rocket'?1:.004};
 return s.vehicleImpact(v,p,{t:0,axis});
}

test('A carrier starts intact, with three manned stations and full capability',()=>{
 const s=lab(),v=carrier(s);
 assert.equal(s.vehicleStatus(v),'OPERATIONAL');
 assert.equal(v.hp,v.maxHp);
 assert.equal(S.armorModel.systems.every(k=>v.systems[k]===1),true);
 assert.deepEqual(v.crew.map(c=>c.station),['Commander','Gunner','Driver']);
 assert.equal(v.crew.every(c=>c.condition==='Able'&&c.name),true);
 assert.equal(s.vehicleMobility(v),1);assert.equal(s.vehicleFirepower(v),1);
});

test('Published penetration and perforation chance match the resolved outcomes',()=>{
 const s=lab();
 // 5.56 and 7.62 at muzzle energy, in metres of RHA.
 assert.equal(Math.round(s.vehiclePenetration({mass:.004,energy:1548})*1000),6);
 assert.equal(Math.round(s.vehiclePenetration({mass:.0095,energy:3351})*1000),9);
 assert.equal(s.vehiclePenetration({kind:'rocket'}),S.armorModel.heat);
 assert.equal(s.vehiclePerforationChance(1),.5);
 assert.equal(s.vehiclePerforationChance(S.armorModel.chance.penetrationFloor),0);
 assert(s.vehiclePerforationChance(1.3)>.9);
});

test('Rifle fire does not get through hull armour but can wreck exposed fittings',()=>{
 const s=lab(),v=carrier(s);
 let hull=0,exposed=0;
 for(let i=0;i<2000;i++){
  const r=strike(s,v,'bullet',Math.PI/2,.8+s.random()*.7);
  assert.equal(r.outcome!=='perforated',true,'a rifle round perforated the hull side');
  hull++;
 }
 const t=lab(9),w=carrier(t);
 for(let i=0;i<400;i++)if(strike(t,w,'bullet',Math.PI/2,1.7).location==='optics')exposed++;
 assert(hull===2000&&exposed>0);
 assert(w.systems.optics<1,'sights are exposed enough for small arms to matter');
});

test('Obliquity thickens the plate and deflects glancing rounds',()=>{
 const s=lab(),v=carrier(s);
 const square=strike(s,v,'bullet',Math.PI/2,1);
 assert.equal(Math.round(square.effective*1e4),Math.round(square.plate*1e4));
 let deflected=0,thicker=0;
 for(let i=0;i<300;i++){
  // A bearing 20 degrees off the side normal: mostly along the plate rather than into it.
  const r=strike(s,v,'bullet',Math.PI/2+1.22,1);
  if(r.effective>r.plate*1.5)thicker++;
  if(r.outcome==='ricochet')deflected++;
 }
 assert(thicker>250,'glancing rounds see more armour');
 assert(deflected>0,'glancing rounds sometimes deflect');
});

test('A shaped charge perforates and puts what is behind the plate out of action',()=>{
 const s=lab(),v=carrier(s);
 let perforated=0,consequences=0;
 for(let i=0;i<200;i++){
  const t=lab(200+i),w=carrier(t);
  const r=strike(t,w,'rocket',Math.PI/2,.4+t.random()*1.6);
  if(r.outcome==='perforated')perforated++;
  if(r.effects.length)consequences++;
 }
 assert(perforated>180,'HEAT beats 24 mm of side armour nearly every time');
 assert(consequences>150,'a perforation is not a free hit');
 const r=strike(s,v,'rocket',Math.PI/2,1.2);
 assert.equal(r.face,'side');assert(r.ratio>10);
});

test('A thrown track immobilises the vehicle without disarming it',()=>{
 const s=lab(),v=carrier(s);
 s.damageVehicleSystem(v,'tracksLeft',1);
 s.updateVehicleState(v,0);
 assert.equal(s.vehicleMobility(v),0);
 assert.equal(s.vehicleFirepower(v),1);
 assert.equal(s.vehicleStatus(v),'MOBILITY KILL');
 assert(v.hp>0&&v.hp<v.maxHp,'a mobility kill is not a destroyed vehicle');
});

test('A damaged track slows the vehicle; a broken one stops it',()=>{
 function run(damage){
  const s=lab(7),v=carrier(s,20,40);
  if(damage)s.damageVehicleSystem(v,'tracksLeft',damage);
  const from={x:v.x,y:v.y};
  v.path=[{x:v.x+30,y:v.y}];v.nextPlan=1e9;
  for(let i=0;i<120;i++){s.step(1/30);v.path=[{x:from.x+30,y:from.y}];}
  return dist(v,from);
 }
 const full=run(0),half=run(.5),broken=run(1);
 assert(full>2,'an undamaged carrier moves');
 assert(half<full*.85&&half>0,'a damaged track costs speed: '+half.toFixed(2)+' of '+full.toFixed(2));
 assert.equal(Math.round(broken*1000),0,'a thrown track stops it outright');
});

test('A wrecked armament is a firepower kill and the vehicle breaks contact',()=>{
 const s=lab(),v=carrier(s,20,40);
 const target=s.newInfantry(1,'RIFLE','RED TEST',{x:30,y:40});
 s.damageVehicleSystem(v,'mainGun',1);
 s.updateVehicleState(v,0);
 assert.equal(s.vehicleFirepower(v),0);
 assert.equal(s.vehicleCanFire(v),false);
 assert.equal(s.vehicleStatus(v),'FIREPOWER KILL');
 const before=s.stats.shots;
 v.cooldown=-1;s.shoot(v,target);
 assert.equal(s.stats.shots,before,'a destroyed armament does not fire');
 assert.match(v.intent,/Armament out of action/);
 s.vehicleOrders(v);
 assert.match(v.intent,/withdrawing/);
});

test('Losing the driver stops the vehicle until somebody climbs across',()=>{
 const s=lab(),v=carrier(s);
 s.injureCrew(v,2,1.2,'test');
 assert.equal(v.crew[2].condition,'Dead');
 assert.equal(s.vehicleMobility(v),0,'nobody is driving');
 assert.equal(s.vehicleFirepower(v)>0,true,'the gun still works');
 assert(v.crewSwapAt>s.time);
 s.time=v.crewSwapAt;s.updateVehicleState(v,1/30);
 assert.equal(s.crewAble(s.stationCrew(v,'Driver')),true,'a surviving crewman took the seat');
 assert(s.vehicleMobility(v)>0);
});

test('Crew injury runs able to wounded to unconscious to killed, and stunned crew come round',()=>{
 const s=lab(),v=carrier(s);
 s.injureCrew(v,1,.25,'spall');assert.equal(v.crew[1].condition,'Wounded');
 s.injureCrew(v,1,.4,'spall');assert.equal(v.crew[1].condition,'Unconscious');
 s.injureCrew(v,1,.5,'spall');assert.equal(v.crew[1].condition,'Dead');
 s.injureCrew(v,1,5,'spall');assert.equal(v.crew[1].condition,'Dead','the dead do not get worse');
 s.stunCrew(v,0,'concussion');
 assert.equal(v.crew[0].condition,'Unconscious');
 assert(v.crew[0].injury<S.armorModel.crew.wounded,'a concussion is not a wound');
 s.time=v.crew[0].stunUntil+1;
 for(let i=0;i<4000&&v.crew[0].condition==='Unconscious';i++)s.updateVehicleState(v,1/30);
 assert.equal(v.crew[0].condition,'Able','concussion wears off');
});

test('An ammunition detonation destroys the vehicle and kills the crew inside it',()=>{
 const s=lab(),v=carrier(s);
 s.destroyVehicle(v,'ammunition detonation');
 assert.equal(v.destroyed,true);
 assert.equal(v.hp,0);
 assert.equal(s.vehicleStatus(v),'DESTROYED');
 assert.equal(v.crew.every(c=>c.condition==='Dead'),true);
 let detonations=0;
 for(let i=0;i<300;i++){
  const t=lab(4000+i),w=carrier(t);
  for(let k=0;k<6&&!w.destroyed;k++){strike(t,w,'rocket',Math.PI/2,1);t.step(1/30);}
  if(w.destroyed)detonations++;
 }
 assert(detonations>20&&detonations<280,'catastrophic kills happen, but are not the only ending');
});

test('Fire forces the crew out and the survivors appear as dismounted infantry',()=>{
 const s=lab(),v=carrier(s);
 const before=s.units.length;
 s.startVehicleFire(v,'ruptured fuel cell');
 for(let i=0;i<1200&&!v.bailedOut;i++)s.step(1/30);
 assert.equal(v.bailedOut,true,'a burning vehicle is abandoned');
 assert.equal(v.knockedOut,true);
 assert(s.units.length>before,'the crew got out and are on the ground');
 const crewman=s.units.at(-1);
 assert.equal(crewman.team,v.team);
 assert.equal(crewman.person.role!==undefined,true,'dismounts keep their identity');
});

test('A knocked-out hull stays on the field as cover',()=>{
 const s=lab(),v=carrier(s,40,40);
 const west=s.newInfantry(0,'RIFLE','BLUE TEST',{x:30,y:40});
 const east=s.newInfantry(1,'RIFLE','RED TEST',{x:50,y:40});
 assert.equal(s.sight(west,east),false,'an intact hull already blocks the line');
 s.knockOutVehicle(v,'test');
 assert.equal(v.hp,0);
 const wreck=s.objects.find(o=>o.wreck);
 assert(wreck&&wreck.material==='steel','the hull is still there');
 assert.equal(s.sight(west,east),false,'and it still blocks the line');
});

test('Hull points are a readout: they track condition and never recover on their own',()=>{
 const s=lab(),v=carrier(s);
 const start=v.hp;
 s.damageVehicleSystem(v,'optics',.6);s.updateVehicleState(v,0);
 const after=v.hp;
 assert(after<start);
 for(let i=0;i<300;i++)s.step(1/30);
 assert(v.hp<=after,'nothing repairs itself');
 assert.equal(v.hp,Math.max(1,Math.round(v.maxHp*s.vehicleIntegrity(v))));
});

test('Resolution is deterministic for a given seed',()=>{
 function run(){
  const s=lab(31),v=carrier(s);
  for(let i=0;i<4;i++){strike(s,v,'rocket',Math.PI/2,.5+i*.45);for(let k=0;k<30;k++)s.step(1/30);}
  return JSON.stringify(s.vehicleReport(v));
 }
 assert.equal(run(),run());
});

test('A full operation with armour stays finite',()=>{
 S.settings={mode:'skirmish',mapSize:120,squads:4};
 const s=new S(888);
 s.setAutoplay(true);
 for(let i=0;i<5400;i++)s.step(1/30);
 for(const v of s.vehicles){
  assert(Number.isFinite(v.hp)&&v.hp>=0&&v.hp<=v.maxHp,'hull points stay in range');
  assert(Number.isFinite(v.structure)&&v.structure>=0&&v.structure<=1);
  for(const k of S.armorModel.systems)assert(v.systems[k]>=0&&v.systems[k]<=1,k+' out of range');
  for(const c of v.crew)assert(['Able','Wounded','Unconscious','Dead'].includes(c.condition));
  assert.equal(v.hp>0,!v.knockedOut&&!v.destroyed);
 }
 console.log(JSON.stringify({seed:888,seconds:Math.round(s.time),vehicles:s.vehicles.map(v=>s.vehicleStatus(v)),
  crew:s.vehicles.map(v=>v.crew.map(c=>c.condition).join('/')),shots:s.stats.shots}));
});

console.log(n+' vehicle damage checks passed');
