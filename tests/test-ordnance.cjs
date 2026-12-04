/* Ordnance: how fast things in the air are going, and what a burst does to a body.

   These checks are about SHAPE rather than about particular numbers. A fragment must lose most
   of its energy in the first few tens of metres; a rocket must be faster at a hundred metres
   than at the muzzle; a mortar bomb must give more warning than a gun shell; a man beside a
   heavy shell must be knocked down and a man beside a grenade must not be thrown across the
   street. Each of those is a statement the model is allowed to be wrong about by a factor; it
   is not allowed to be wrong about the direction. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,file] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(file==='portraits.js')break;
 require('../game/'+file);
}
const S=CinderSim.Simulation,{dist,clamp}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

function field(seed=741,opt){
 S.settings={mode:'skirmish',environment:'barren',mapSize:140,squads:2,fires:'off',...(opt||{})};
 const s=new S(seed);
 for(const u of s.units){u.x=400+u.team*700;u.y=400;}  // everybody off the area under test, the two sides apart (a crowd of both is a bayonet fight)
 s.objects=[];s.vehicles=[];s.tank=null;
 /* Flat, empty ground. These checks are about ballistics and blast, and a hill between the
    shooter and the target is a correct answer to a different question. */
 s.heightAt=()=>0;
 s.groundHit=()=>null;
 s.rebuildSpatial();
 return s;
}
/* One man, standing, at a stated distance from a burst. */
function subject(s,x,y,posture='stand'){
 const u=s.units[0];
 u.x=x;u.y=y;u.z=0;u.posture=posture;u.alive=true;u.dead=false;u.incapacitated=false;
 return u;
}

/* ---- fragmentation ------------------------------------------------------------------------- */

test('A burst throws fragments at fragment velocities, not at pistol velocities',()=>{
 const s=field();
 s.blast({x:60,y:60,z:.4,blastScale:1,owner:null,team:1});
 const fragments=s.projectiles.filter(p=>p.kind==='fragment');
 assert(fragments.length>=6,'no fragments at all');
 const speeds=fragments.map(p=>Math.hypot(p.vx,p.vy,p.vz));
 const slowest=Math.min(...speeds),fastest=Math.max(...speeds);
 assert(slowest>900,'a casing fragment left at '+Math.round(slowest)+' m/s');
 assert(fastest<2600,'a casing fragment left at '+Math.round(fastest)+' m/s');
 assert(fragments.every(p=>p.drag>0),'a fragment with no drag flies for ever at full energy');
 assert(fragments.every(p=>p.mass>0));
});

test('Air, not a life counter, decides how far a fragment is dangerous',()=>{
 const s=field();
 // One fragment, flown flat, sampled for energy as it goes.
 const p={x:10,y:60,z:1,px:10,py:60,pz:1,vx:1600,vy:0,vz:0,
  energy:.5*.003*1600*1600,mass:.003,drag:S.fragmentModel.drag[0],
  owner:null,team:1,kind:'fragment',life:2,ignored:new Set(),bodyIgnored:new Set(),bounces:0};
 s.projectiles=[p];
 const start=p.energy;
 const sample={};
 for(let i=0;i<120&&s.projectiles.length;i++){
  s.updateProjectiles(1/60);
  const live=s.projectiles[0];
  if(!live)break;
  const travelled=Math.round(live.x-10);
  if(travelled>=10&&sample[10]===undefined)sample[10]=live.energy;
  if(travelled>=30&&sample[30]===undefined)sample[30]=live.energy;
  if(travelled>=60&&sample[60]===undefined)sample[60]=live.energy;
 }
 assert(sample[10]<start*.55,'a fragment still had half its energy at 10 m');
 assert(sample[30]===undefined||sample[30]<start*.12,'a fragment was still dangerous at 30 m');
 assert(sample[60]===undefined||sample[60]<start*.02,'a fragment was still dangerous at 60 m');
});

/* ---- rocket motors -------------------------------------------------------------------------- */

test('A rocket leaves on the booster and accelerates on the sustainer',()=>{
 const s=field();
 const u=subject(s,20,60);
 u.weapon='AT';
 s.equipWeapon(u,'rpg7');
 u.rounds=1;u.cooldown=0;u.aimTarget=null;u.reloadUntil=0;u.path=[];u.roe='free';
 u.suppression=0;u.reactionUntil=0;u.seen=[];
 /* Inside the range this man trusts himself at: marksmanship.js will not let him take a shot
    he does not believe in, which is correct and is not what this test is about. */
 const person=s.ensurePerson(u);
 if(person&&person.skills)for(const k in person.skills)person.skills[k]=.9;
 const target={x:120,y:60,posture:'stand',id:'area'};
 /* He takes nearly two seconds to get the sight picture on a launcher, which is the point of
    the weapon; the loop runs long enough for him to take it. */
 for(let i=0;i<60*6&&!s.projectiles.length;i++){s.shoot(u,target);s.time+=1/60;}
 const rocket=s.projectiles.find(p=>p.kind==='rocket');
 assert(rocket,'the launcher did not fire');
 const muzzle=Math.hypot(rocket.vx,rocket.vy,rocket.vz);
 assert(muzzle<200,'an RPG left the tube at '+Math.round(muzzle)+' m/s');
 assert(rocket.motor,'the rocket has no sustainer');
 // The motor burns in simulated time, so the clock has to run with the integrator.
 for(let i=0;i<60;i++){s.time+=1/60;s.updateProjectiles(1/60);}
 const live=s.projectiles.find(p=>p.kind==='rocket');
 if(live){
  const speed=Math.hypot(live.vx,live.vy,live.vz);
  assert(speed>muzzle*1.5,'the sustainer did nothing: '+Math.round(muzzle)+' → '+Math.round(speed));
  assert(speed<360,'the sustainer overran its own figure: '+Math.round(speed));
 }
});

/* ---- shells ---------------------------------------------------------------------------------- */

test('A shell has a descent, and is drawn only once it is low enough to see',()=>{
 const s=field(741,{fireSupport:'guns'});
 const mission={id:1,team:0,kind:'gun',aim:{x:70,y:60},observer:0};
 s.support[0].missions.push(mission);
 const tof=s.scheduleShell(mission,{x:70,y:60},2.4);
 const shell=s.incoming[s.incoming.length-1];
 assert(shell.descent,'the round has no trajectory');
 assert(shell.descent.speed>200,'a gun shell arriving at '+shell.descent.speed+' m/s');
 // High up: nothing to draw. Close in: a position above the impact point.
 assert.equal(s.shellPosition(shell,s.time),null,'a shell four kilometres up was being drawn');
 const at=s.shellPosition(shell,shell.at-.2);
 assert(at&&at.z>0,'the round is not above the ground on the way in');
 assert(dist(at,{x:shell.x,y:shell.y})>0,'the round falls vertically out of nowhere');
 assert.equal(s.shellPosition(shell,shell.at+1),null,'a landed round is still in the air');
 assert(tof>0);
});

test('A mortar bomb gives warning and a gun shell gives almost none',()=>{
 const s=field(741,{fireSupport:'full'});
 const warning=kind=>{
  const mission={id:1,team:0,kind,aim:{x:70,y:60},observer:0};
  s.support[0].missions=[mission];
  s.scheduleShell(mission,{x:70,y:60},1);
  const shell=s.incoming[s.incoming.length-1];
  return shell.at-shell.whistleAt;
 };
 const mortar=warning('mortar'),gun=warning('gun');
 assert(mortar>1.2,'a mortar bomb announced itself '+mortar.toFixed(2)+' s out');
 assert(gun<mortar,'a fast shell gave as much warning as a slow bomb');
 assert(gun<1,'a near-sonic shell gave '+gun.toFixed(2)+' s of warning');
});

/* (7.10's kinematic pass, with In hot's flown pass switched off: the flown pass is test-inhot-712's) */
test('An aircraft releases short and its stores fall',()=>{const M=S.airAttackModel,was=M&&M.on;if(M)M.on=false;try{
 const s=field(741,{fireSupport:'air'});
 s.units[0].radio=true;s.units[0].radioBattery=1;
 const mission={id:2,team:0,kind:'air',aim:{x:90,y:60},observer:0,dangerClose:true};
 s.support[0].missions.push(mission);
 s.launchAircraft(mission);
 const plane=s.aircraft[0];
 assert(plane.z>50,'the aircraft is flying at ground level');
 assert(plane.releaseAt>250,'the aircraft releases on top of the target: '+Math.round(plane.releaseAt));
 let released=0;
 for(let i=0;i<60*40&&!released;i++){s.step(1/60);released=s.descending.length;}
 assert(released>0,'nothing was released');
 const store=s.descending[0];
 assert(store.z>20,'a released store started at ground level');
 assert(Math.hypot(store.vx,store.vy)>80,'a released store has no forward velocity');
}finally{if(M)M.on=was;}});

/* ---- blast on a body -------------------------------------------------------------------------- */

test('The blast correlations put overpressure and impulse in the published band',()=>{
 const s=field();
 const at=(scale,range)=>s.blastEffectOn({x:range,y:0,posture:'stand'},
  {x:0,y:0,z:.4,blastScale:scale},false);
 // A kilogram of high explosive at three metres is of the order of half an atmosphere.
 const one=at(1,3);
 assert(one.overpressure>25&&one.overpressure<220,
  'one charge at 3 m gave '+Math.round(one.overpressure)+' kPa');
 // ...and it falls away fast.
 assert(at(1,12).overpressure<one.overpressure*.25);
 // A bigger charge is bigger at the same range.
 assert(at(4,3).overpressure>at(1,3).overpressure*3);
});

test('A man near a burst goes flat; a man beside a heavy shell is put down; nobody flies',()=>{
 const s=field();
 const put=(scale,range,posture)=>{
  const u=subject(s,60+range,60,posture||'stand');
  u.downUntil=0;u.stunUntil=0;u.thrown=null;u.wounds=[];u.vitals&&(u.vitals.blood=1);
  const from={x:u.x,y:u.y};
  s.blast({x:60,y:60,z:.4,blastScale:scale,owner:null,team:1});
  for(let i=0;i<240;i++)s.stepThrownBodies(1/60);
  /* On the ground: flat by his own choice, or laid out by what the burst did to him — a grenade's fragments reach a
     man standing three metres off (Shores 5.9, explosions.js), and a man they have put down is not then told to lie down. */
  return{moved:Math.hypot(u.x-from.x,u.y-from.y),down:!!u.downUntil||!!u.incapacitated||!!u.dead,u};
 };
 // A grenade at three metres: down, not moved.
 const grenade=put(.35,3);
 assert(grenade.down,'a grenade at 3 m did not put anybody on the ground');
 /* Not thrown: a man the fragments hit staggers a step as he goes down (ragdoll.js), which is not flying. */
 const hit=(grenade.u.wounds||[]).length>0;
 assert(grenade.moved<(hit?1.2:.5),'a grenade threw a man '+grenade.moved.toFixed(1)+' m');
 // A heavy shell close in: moved, but metres rather than tens of metres.
 const shell=put(4,3);
 assert(shell.moved>.1,'a heavy shell at 3 m did not move anybody at all');
 assert(shell.moved<6,'a shell threw a man '+shell.moved.toFixed(1)+' m, which is a film');
 // And a long way out, nothing.
 const far=put(1,40);
 assert(!far.down&&far.moved<.05,'a mortar bomb reached out 40 m to knock somebody over');
});

test('Being prone is worth something, and cover is worth more',()=>{
 const s=field();
 const open=s.blastEffectOn({x:64,y:60,posture:'stand'},{x:60,y:60,z:.4,blastScale:2.4},false);
 const flat=s.blastEffectOn({x:64,y:60,posture:'prone'},{x:60,y:60,z:.4,blastScale:2.4},false);
 const behind=s.blastEffectOn({x:64,y:60,posture:'stand'},{x:60,y:60,z:.4,blastScale:2.4},true);
 assert(flat.velocity<open.velocity*.6,'going flat did nothing to the blast wind');
 assert(behind.overpressure<open.overpressure*.4,'cover did nothing to the overpressure');
});

test('Overpressure deafens long before it injures, and a closer burst stuns',()=>{
 /* The wave, not the casing: a man standing four metres from a bomb is as likely as not to be cut down by its fragments
    now (Shores 5.9, explosions.js), and a dead man's hearing proves nothing. The fragments are left out here. */
 const EX=S.explosionModel,most=EX&&EX.most;if(EX)EX.most=0;
 try{
 const s=field();
 /* Four metres from a light bomb is about the pressure at which eardrums go, and a long way
    below the pressure that damages a lung. Hearing is the injury almost everybody near a burst
    actually gets, and it is the one that was not modelled at all. */
 const u=subject(s,64,60);
 u.deafUntil=0;u.stunUntil=0;
 s.blast({x:60,y:60,z:.4,blastScale:1,owner:null,team:1});
 assert(u.deafUntil>s.time,'a bomb at four metres left his hearing alone');
 const closer=subject(s,62.5,60);
 closer.stunUntil=0;closer.dead=false;closer.alive=true;
 s.blast({x:60,y:60,z:.4,blastScale:1,owner:null,team:1});
 assert(closer.stunUntil>s.time||closer.dead,'a bomb at two and a half metres did not ring his bell');
 // A deafened man loses what he knows by ear, not what he can see.
 u.memory={x:1,y:1,time:s.time,source:'sound'};
 s.thinkUnit(u);
 assert(!u.memory||u.memory.source!=='sound','a deafened man is still hearing things');
 }finally{if(EX)EX.most=most;}
});

test('A man who is down does not move and does not shoot',()=>{
 const s=field();
 const u=subject(s,62,60);
 s.blast({x:60,y:60,z:.4,blastScale:2.4,owner:null,team:1});
 if(u.dead){console.log('   (he was killed outright, which is also an answer)');}
 else{
  assert(u.downUntil>s.time);
  assert.equal(s.movementFactor(u),0,'a man on his back is still walking');
  const before=s.stats.shots;
  s.shoot(u,{x:90,y:60,posture:'stand',id:'area'});
  assert.equal(s.stats.shots,before,'a man on his back is still shooting');
 }
});

test('A burst does not hold the simulation open or produce impossible state',()=>{
 const s=field();
 for(let i=0;i<40;i++)
  s.blast({x:40+i,y:60,z:.4,blastScale:1+(i%3),owner:null,team:1});
 for(let i=0;i<60*30;i++)s.step(1/60);
 assert(s.thrown.length===0,'somebody is still in the air half a minute later');
 for(const u of s.units){
  assert(Number.isFinite(u.x)&&Number.isFinite(u.y),'a soldier has left the number line');
  assert(!(u.z>0)||u.thrown,'a soldier is hovering');
 }
 assert(s.projectiles.length<400,'fragments are accumulating: '+s.projectiles.length);
});

console.log(n+' ordnance and blast checks passed');
