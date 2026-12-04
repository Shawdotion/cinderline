const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical'])require('../game/'+f+'.js');
const S=CinderSim.Simulation,{dist}=CinderSim,W=S.weaponProfiles,C=S.vehicleClasses;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function lab(seed=554,size=180){S.settings={mode:'sandbox',mapSize:size,environment:'barren'};return new S(seed);}
function place(s,kind,x,y,team,rotation=0){s.sandboxApply({kind,x,y,team,rotation});return s.vehicles.at(-1);}
/* A single round of a named nature, delivered onto a hull from a chosen bearing and height.
   `bearing` is where the firer is, so the round travels towards the vehicle from there. */
function strike(s,v,gun,nature,bearing,z,axis='y'){
 const w=W[gun],a=w.natures[nature];
 const p={x:v.x,y:v.y,z,vx:-Math.cos(bearing)*a.speed,vy:-Math.sin(bearing)*a.speed,vz:0,
  kind:a.explosive?'rocket':'bullet',round:a.round,penetration:a.penetration,muzzle:a.speed,
  mass:a.mass,energy:.5*a.mass*a.speed*a.speed,blastScale:a.blastScale||1,
  owner:1,team:1,ignored:new Set(),bounces:0,life:4};
 return s.vehicleImpact(v,p,{t:0,axis});
}

test('Every vehicle class is armed and crewed for its armament',()=>{
 /* This used to pin the class list to exactly two, which meant adding a vehicle broke a test
    about cannon. What the suite should assert is that whatever classes exist are coherent. */
 for(const [key,c] of Object.entries(C)){
  assert.equal(c.key,key,key+' does not know its own key');
  assert(c.name&&c.role,key+' has no name or role');
  assert(c.w>0&&c.d>0&&c.h>0&&c.mass>0,key+' has no dimensions');
  assert(c.stations&&c.stations.length,key+' has nobody in it');
  assert(c.armor&&c.armor.front>0,key+' has no plate');
  // A gun a class carries must exist, and so must a gun on any of its mounts.
  for(const g of c.guns||[])assert(W[g],key+' carries a gun that does not exist: '+g);
  for(const m of c.mounts||[]){
   assert(W[m.gun],key+' has a mount carrying '+m.gun+', which does not exist');
   assert(['coax','pintle'].includes(m.kind),key+' has a mount of kind '+m.kind);
   assert(c.stations.includes(m.station),
    key+"'s "+m.kind+' is worked by a '+m.station+', which it does not carry');
  }
  // A class with no main armament must have something else to shoot with.
  if(!(c.guns||[]).length)assert((c.mounts||[]).length,key+' is completely unarmed');
 }
 assert(C.carrier&&C.tank,'the two original classes are gone');
 assert.equal(C.carrier.name,'Kestrel');assert.equal(C.tank.name,'Basilisk');
 assert.deepEqual(C.carrier.guns,['falconet30']);assert.deepEqual(C.tank.guns,['culverin120']);
 // A gun loaded one round at a time needs a loader; a belt-fed autocannon does not.
 assert.equal(C.tank.stations.includes('Loader'),true);
 assert.equal(C.carrier.stations.includes('Loader'),false);
 const s=lab(),k=place(s,'armor',40,40,0),t=place(s,'tank',60,40,0);
 assert.equal(k.weaponId,'falconet30');assert.equal(t.weaponId,'culverin120');
 assert.equal(t.crew.length,4);assert.equal(k.crew.length,3);
 assert.equal(t.w>k.w&&t.d>k.d,true,'the tank is the bigger hull');
});

test('Each gun carries two natures with distinct ballistics and stowage',()=>{
 for(const gun of ['falconet30','culverin120']){
  const w=W[gun];
  assert.equal(Object.keys(w.natures).length,2,gun);
  const ap=w.natures.ap,he=w.natures.he;
  assert(ap.speed>he.speed,gun+': the dart is the faster round');
  assert(he.mass>ap.mass,gun+': the shell is the heavier round');
  assert(ap.penetration>he.penetration*5,gun+': the dart is the armour round');
  assert.equal(!!he.explosive,true);assert.equal(!!ap.explosive,false);
  assert(ap.rounds>0&&he.rounds>0);
 }
 // Published figures for the tank gun.
 assert.equal(W.culverin120.natures.ap.speed,1750);
 assert.equal(Math.round(.5*W.culverin120.natures.ap.mass*1750*1750/1e6),7,'about 7 MJ at the muzzle');
});

test('Kinetic penetration follows live velocity; a bursting shell does not',()=>{
 const s=lab(),ap=W.culverin120.natures.ap;
 const muzzle={round:'apfsds',penetration:ap.penetration,muzzle:ap.speed,mass:ap.mass,
  energy:.5*ap.mass*ap.speed*ap.speed};
 assert.equal(Math.round(s.vehiclePenetration(muzzle)*1000),650);
 // The same rod arriving 150 m/s slower has measurably less behind it.
 const slower=Object.assign({},muzzle,{energy:.5*ap.mass*1600*1600});
 const far=s.vehiclePenetration(slower);
 assert(far<ap.penetration&&far>ap.penetration*.8,'penetration decays with range: '+Math.round(far*1000)+' mm');
 const he=W.culverin120.natures.he;
 assert.equal(s.vehiclePenetration({round:'he',penetration:he.penetration,mass:he.mass,energy:1}),he.penetration);
});

test('A tank front stops a shoulder-launched warhead; its side does not',()=>{
 const s=lab();
 const heat=S.armorModel.heat;
 assert.equal(s.vehiclePerforationChance(heat/C.tank.armor.front),0,'300 mm does not open 600 mm');
 assert.equal(s.vehiclePerforationChance(heat/C.tank.armor.turret),0,'nor the mantlet');
 assert(s.vehiclePerforationChance(heat/C.tank.armor.side)>.9,'the side is another matter');
 assert(s.vehiclePerforationChance(heat/C.carrier.armor.front)>.9,'a carrier has no such luxury');
});

test('A 30 mm dart cannot open a tank glacis but wrecks a carrier',()=>{
 /* A fresh vehicle per round: once a hull is knocked out the model stops resolving hits on
    it, so reusing one target would quietly turn the rest of the sample into no-ops. */
 let glacis=0,fittings=0;
 for(let i=0;i<200;i++){
  const s=lab(600+i),t=place(s,'tank',60,40,1);
  const r=strike(s,t,'falconet30','ap',Math.PI,1.4,'x');
  if(r.outcome!=='perforated')continue;
  if(Math.abs(r.plate-C.tank.armor.front)<1e-9)glacis++;else fittings++;
 }
 assert.equal(glacis,0,'200 darts into the glacis, none through it');
 assert(fittings>0,'sights and running gear are still vulnerable');
 let through=0;
 for(let i=0;i<200;i++){
  const s=lab(900+i),k=place(s,'armor',40,40,0);
  if(strike(s,k,'falconet30','ap',Math.PI/2,1.2).outcome==='perforated')through++;
 }
 assert(through>180,'the same dart goes straight through a carrier: '+through+'/200');
});

test('The tank gun defeats every plate on the battlefield',()=>{
 const s=lab();
 for(const [cls,face] of [['tank','front'],['tank','side'],['carrier','front'],['carrier','side']]){
  const t=place(lab(9),cls==='tank'?'tank':'armor',60,40,1);
  const r=strike(s,t,'culverin120','ap',face==='front'?Math.PI:Math.PI/2,1.4,face==='front'?'x':'y');
  assert.equal(r.outcome,'perforated',cls+' '+face+' should not stop 650 mm');
 }
});

test('Gunners choose the nature by what they are shooting at',()=>{
 const s=lab(),v=place(s,'tank',40,40,0);
 const armor=place(s,'armor',70,40,1);
 const man=s.newInfantry(1,'RIFLE','RED TEST',{x:100,y:40});
 assert.equal(W.culverin120.natures[s.selectNature(v,armor)].round,'apfsds');
 assert.equal(W.culverin120.natures[s.selectNature(v,man)].explosive,true);
});

test('A gun will not engage armour it cannot hurt, and will engage armour it can',()=>{
 const s=lab();
 const kestrel=place(s,'armor',40,40,0),basilisk=place(s,'tank',70,40,1);
 assert.equal(s.canDefeat(basilisk,kestrel),true,'the tank can hurt the carrier');
 assert.equal(s.canDefeat(kestrel,basilisk),true,'and a 30 mm dart can reach a carrier-grade side plate');
 // Nothing on an infantry rifle threatens a hull.
 const rifleman=s.newInfantry(0,'RIFLE','BLUE TEST',{x:50,y:50});
 assert.equal(s.canDefeat(rifleman,basilisk),false);
 assert.equal(s.canDefeat(rifleman,kestrel),false);
});

test('The turret traverses at a finite rate and the gun waits for it',()=>{
 const s=lab(),v=place(s,'tank',40,40,0);
 const target=s.newInfantry(1,'RIFLE','RED TEST',{x:40,y:80});   // 90 degrees off the hull
 v.turretAngle=0;v.seen=[target.id];v.gunTarget=target.id;v.rounds=1;
 const before=s.stats.shots;
 v.cooldown=-1;s.shoot(v,target);
 assert.equal(s.stats.shots,before,'the gun does not fire across the turret');
 assert.match(v.intent,/Traversing/);
 // 90 degrees at the tank's traverse rate is a little over two seconds.
 let t=0;for(;t<400&&!s.turretOnTarget(v,target);t++)s.slewTurret(v,1/30);
 const seconds=t/30;
 assert(seconds>1.5&&seconds<4,'90 degrees took '+seconds.toFixed(2)+' s');
 // A wrecked turret drive makes that far worse.
 const w=place(s,'tank',60,40,0);w.turretAngle=0;
 s.damageVehicleSystem(w,'turretDrive',1);
 assert(s.vehicleTraverse(w)<s.vehicleTraverse(v)*.25,'a dead drive is a hand crank');
});

test('Rate of fire is set by the loading cycle, and a lost loader slows it',()=>{
 const s=lab(),v=place(s,'tank',40,40,0);
 assert.equal(s.loadFactor(v),1,'a fit loader is the reference');
 s.injureCrew(v,v.crew.findIndex(c=>c.station==='Loader'),1.2,'test');
 assert(s.loadFactor(v)>2,'the commander loading is much slower');
 // The carrier has no loader station at all and is not penalised for it.
 const k=place(s,'armor',60,40,0);
 assert(s.loadFactor(k)<1.3);
});

test('A tank in the open engages infantry with high explosive and kills them',()=>{
 const s=lab(4),v=place(s,'tank',30,60,0);
 v.nextPlan=1e9;
 s.sandboxApply({kind:'RIFLE',x:110,y:60,team:1,count:5,behavior:'hold'});
 const times=[],natures=new Set();
 const shoot=s.shoot.bind(s);
 s.shoot=function(u,t){const b=this.stats.shots;shoot(u,t);
  if(u===v&&this.stats.shots>b){times.push(this.time);natures.add(u.nature);}};
 for(let i=0;i<3600;i++)s.step(1/30);
 assert(times.length>=2,'the tank fired '+times.length+' rounds');
 assert.deepEqual([...natures],['he'],'at infantry, with high explosive');
 assert.equal(s.units.filter(u=>u.alive&&u.team===1).length,0,'and cleared them');
 assert.equal(v.ammo.ap,W.culverin120.natures.ap.rounds,'without spending a single dart');
 /* Cadence is the loading cycle plus re-laying the gun, which for this gun and a fit loader
    is on the order of eight seconds — a handful of rounds a minute, not a machine gun. */
 const gap=times[1]-times[0];
 assert(gap>4&&gap<14,'rounds came '+gap.toFixed(1)+' s apart');
});

test('Armour engages armour, and the outcome depends on which plate was facing',()=>{
 function duel(aKind,bKind,seed,facing){
  const s=lab(seed);
  const a=place(s,aKind,40,60,0,0),b=place(s,bKind,140,60,1,facing);
  a.nextPlan=1e9;b.nextPlan=1e9;
  for(let i=0;i<5400&&!(a.knockedOut||b.knockedOut);i++)s.step(1/30);
  return{a,b,s};
 }
 // A carrier that picks a fight with a tank frontally loses it.
 const one=duel('armor','tank',13,180);
 assert.equal(one.a.knockedOut,true,'the carrier is knocked out');
 assert.equal(one.b.knockedOut,false,'the tank is not');
 // The tank opens a carrier.
 const two=duel('tank','armor',12,180);
 assert.equal(two.b.knockedOut,true);
 assert.equal(two.a.knockedOut,false);
});

test('Shell size drives the burst: a 120 mm shell is not a 30 mm one',()=>{
 function burst(gun){
  const s=lab(21);
  const nature=W[gun].natures.he;
  const crowd=[];
  for(let d=2;d<=14;d+=3)crowd.push(s.newInfantry(1,'RIFLE','RED TEST',{x:60+d,y:60}));
  s.blast({x:60,y:60,z:.4,blastScale:nature.blastScale,owner:0,team:0,kind:'rocket'});
  return crowd.filter(u=>u.wounds.length).length;
 }
 const small=burst('falconet30'),big=burst('culverin120');
 assert(big>small,'the tank shell reaches further: '+big+' hurt versus '+small);
 assert.equal(W.culverin120.natures.he.blastScale>W.falconet30.natures.he.blastScale*5,true);
});

test('Two vehicles can see each other',()=>{
 // The line-of-sight ray used to terminate on the target's own hull, so no vehicle ever
 // observed another and armour never engaged armour at all.
 const s=lab(),a=place(s,'tank',40,60,0),b=place(s,'tank',120,60,1);
 assert.equal(s.sight(a,b),true);
 assert.equal(s.sight(b,a),true);
 const wall=s.object(80,60,2,14,4,'concrete',900);s.rebuildSpatial();
 assert.equal(s.sight(a,b),false,'and a wall between them still blocks');
 void wall;
});

test('Guns publish a sound and the audio layer has a preset for each',()=>{
 for(const gun of ['falconet30','culverin120']){
  assert.equal(typeof W[gun].sound,'string');
  assert.equal(W[gun].cannon,true,'so the routing knows it is a gun, not a rifle');
 }
 assert.equal(W.falconet30.sound,'falconet_30');
 assert.equal(W.culverin120.sound,'culverin_120');
});

test('A full operation with both classes stays finite',()=>{
 S.settings={mode:'skirmish',mapSize:120,squads:4};
 const s=new S(1207);s.setAutoplay(true);
 let vehicleShots=0;
 const shoot=s.shoot.bind(s);
 s.shoot=function(u,t){const b=this.stats.shots;shoot(u,t);if(u.vehicle&&this.stats.shots>b)vehicleShots++;};
 for(let i=0;i<9000&&!s.result;i++)s.step(1/30);
 assert(vehicleShots>0,'vehicles fired');
 for(const v of s.vehicles){
  assert(Number.isFinite(v.x+v.y+v.hp+v.turretAngle),'finite vehicle state');
  assert(s.vehicleAmmo(v)>=0);
  for(const k in v.ammo)assert(v.ammo[k]>=0,k+' went negative');
 }
 console.log(JSON.stringify({seed:1207,seconds:Math.round(s.time),vehicleShots,
  vehicles:s.vehicles.map(v=>v.vehicleClass+':'+s.vehicleStatus(v))}));
});

console.log(n+' cannon and vehicle-class checks passed');
