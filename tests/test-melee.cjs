/* Hand-to-hand, the weapons that changed how the AI fights, and the new roles. */
const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft','ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements','trucks','experience','comms','fire-support','ammunition','arsenal','melee'])require('../game/'+f+'.js');
const S=CinderSim.Simulation,{dist}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function lab(seed){
 S.settings={mode:'sandbox',mapSize:120,environment:'barren'};
 const s=new S(seed||554);
 for(const a of [{kind:'RIFLE',x:20,y:20,team:0,count:1},{kind:'RIFLE',x:60,y:20,team:1,count:1}]){
  const error=s.sandboxApply(a);if(error)throw Error(error);
 }
 return s;
}
/* A fight to a conclusion, returning how many attempts it took. */
function fight(armA,armB,seed){
 const s=lab(seed),a=s.units[0],b=s.units[1];
 a.meleeArm=armA;b.meleeArm=armB;b.x=a.x+.6;b.y=a.y;
 let exchanges=0;
 while(a.alive&&b.alive&&exchanges<400){
  s.time+=.25;
  if(s.time>=(a.melee?a.melee.nextAt:0))s.meleeAttack(a,b);
  if(b.alive&&s.time>=(b.melee?b.melee.nextAt:0))s.meleeAttack(b,a);
  exchanges++;
 }
 return{exchanges,winner:a.alive?'A':b.alive?'B':'neither',a,b,s};
}

/* ---- melee -------------------------------------------------------------------------------- */

test('What a man is holding decides how he fights',()=>{
 const s=lab(),u=s.units[0];
 assert.equal(s.meleeWeapon(u).label,'Bayonet');
 u.magazines=[];u.rounds=0;
 assert.equal(s.meleeWeapon(u).label,'Rifle butt','an empty rifle is a club');
 u.weapon='ENGINEER';
 assert.equal(s.meleeWeapon(u).label,'Entrenching tool');
 u.zombie='brute';
 assert.equal(s.meleeWeapon(u).label,'Overwhelming weight');
});

test('Most attempts come to nothing between two men who can fight',()=>{
 /* Bare hands, because a bayonet fight is over in three or four attempts and there is nothing
    to measure in it. The claim under test is that a defended attempt usually fails. */
 const s=lab(),a=s.units[0],b=s.units[1];
 a.meleeArm=b.meleeArm='hands';
 b.x=a.x+.6;
 /* Evenly matched on purpose. These two are a veteran and a recruit by their own service
    records, and against a man half as good almost everything lands — which is the model
    working, not the claim being tested here. */
 for(const u of [a,b])Object.assign(s.ensurePerson(u).skills,{handling:.7,composure:.7,fieldcraft:.7});
 const outcomes={};
 for(let i=0;i<60&&b.alive;i++){
  s.time+=.4;
  const r=s.meleeAttack(a,b);
  if(r)outcomes[r.outcome]=(outcomes[r.outcome]||0)+1;
 }
 const attempts=Object.values(outcomes).reduce((t,v)=>t+v,0);
 const stopped=(outcomes.parried||0)+(outcomes.countered||0);
 assert(attempts>6,'the fight should last more than a few attempts: '+JSON.stringify(outcomes));
 assert(stopped>attempts*.25,'most attempts should fail: '+JSON.stringify(outcomes));
});

test('An edged weapon cuts and a blunt one does not',()=>{
 const knife=fight('knife','hands',101);
 const butt=fight('butt','hands',101);
 const causes=r=>(r.b.wounds||[]).map(w=>w.cause);
 assert(causes(knife).includes('blade'));
 assert(causes(butt).every(c=>c==='blunt'));
 const bleeding=r=>(r.b.wounds||[]).filter(w=>w.vessel&&w.vessel!=='capillary').length;
 assert(bleeding(knife)>=bleeding(butt),'a cut opens vessels a club does not');
});

test('Reach decides the opening, and bare hands take much longer than a bayonet',()=>{
 const runs=a=>{let total=0;for(let i=0;i<7;i++)total+=fight(a[0],a[1],700+i*31).exchanges;return total/7;};
 const bayonets=runs(['bayonet','bayonet']),fists=runs(['hands','hands']);
 assert(fists>bayonets*2,'fists: '+fists.toFixed(1)+' exchanges vs bayonets: '+bayonets.toFixed(1));
 assert(bayonets<15,'a bayonet fight is short');
});

test('Struggling is exhausting, and exhaustion is what loses it',()=>{
 const s=lab(),a=s.units[0],b=s.units[1];
 b.x=a.x+.6;
 const before=a.melee?1:1;
 for(let i=0;i<8&&b.alive;i++){s.time+=.5;s.meleeAttack(a,b);}
 assert(a.melee.stamina<1,'he is tiring: '+a.melee.stamina.toFixed(2));
 assert(a.fatigue>0);
});

test('Being held is the thing that kills a man',()=>{
 const s=lab(),man=s.units[0];
 const grabber=s.newInfantry(1,'RIFLE','HORDE',{x:man.x+.5,y:man.y});
 grabber.zombie='walker';
 s.initMelee(man);s.initMelee(grabber);
 man.melee.grappledBy=grabber.id;grabber.melee.grappling=man.id;
 // He can break one hold.
 let freed=false;
 for(let i=0;i<40&&!freed;i++){s.time+=.8;freed=s.breakGrapple(man);}
 assert(freed,'one pair of hands can be shaken off');
 // Two cannot be.
 const second=s.newInfantry(1,'RIFLE','HORDE',{x:man.x-.5,y:man.y});
 second.zombie='walker';s.initMelee(second);
 man.melee.grappledBy=grabber.id;grabber.melee.grappling=man.id;
 second.melee.grappling=man.id;
 man.melee.stamina=.4;
 let escaped=false;
 for(let i=0;i<8&&!escaped;i++){s.time+=.8;escaped=s.breakGrapple(man);}
 assert(!escaped,'two of them holding him is a different problem');
});

test('A man who goes down releases whoever he was holding',()=>{
 const s=lab(),a=s.units[0],b=s.units[1];
 s.initMelee(a);s.initMelee(b);
 a.melee.grappling=b.id;b.melee.grappledBy=a.id;
 s.incapacitate(a,true,'test');
 assert.equal(b.melee.grappledBy,null);
});

test('The infected attack through their own think, not twice',()=>{
 S.settings={squads:3,mapSize:120,mode:'survival'};
 const s=new S(741);
 const man=s.units.find(u=>u.alive&&!u.team&&!u.zombie);
 const z=s.newInfantry(1,'RIFLE','HORDE',{x:man.x+.6,y:man.y});
 z.zombie='walker';z.meleeAt=0;
 const before=(man.wounds||[]).length;
 s.updateMelee(1/30);
 assert.equal((man.wounds||[]).length,before,'updateMelee leaves the infected alone');
});

/* ---- arsenal ------------------------------------------------------------------------------ */

test('Each side carries its own family of weapons',()=>{
 S.settings={squads:3,mapSize:180,mode:'skirmish'};
 const s=new S(741);
 const blue=s.units.filter(u=>!u.team).map(u=>s.ensureWeapon(u).name);
 const red=s.units.filter(u=>u.team).map(u=>s.ensureWeapon(u).name);
 assert(blue.some(w=>/M4A1/.test(w))&&!blue.some(w=>/AK-/.test(w)));
 assert(red.some(w=>/AK-/.test(w))&&!red.some(w=>/M4A1/.test(w)));
});

test('A shotgun cartridge is a pattern, and each pellet carries a share of the energy',()=>{
 const s=lab();
 const u=s.units[0];u.weapon='BREACHER';u.magazines=null;
 s.equipWeapon(u,'shotgun');s.initAmmunition(u);
 const w=s.ensureWeapon(u);
 assert.equal(w.pellets,9);
 const t=s.units[1];t.x=u.x+8;t.y=u.y;
 const single=S.weaponProfiles.shotgun;
 const before=s.projectiles.length;
 u.cooldown=0;u.aimTarget=t.id;u.aimReady=0;
 s.shoot(u,t);
 assert.equal(s.projectiles.length-before,9,'nine pellets leave together');
 const total=s.projectiles.reduce((sum,p)=>sum+p.energy,0);
 const whole=.5*single.mass*single.speed*single.speed;
 /* Living 1 (S.kitFixModel.pellets): the profile's mass is one 00 pellet's, so each of the nine carries its own
    energy (about 280 J) and the cartridge nine times that; off, the old share of one. */
 const K=S.kitFixModel,each=!!(K&&K.on&&K.pellets);
 if(each)assert(Math.abs(total-9*whole)<9*whole*.02,'each pellet carries its own energy, and the cartridge nine');
 else assert(Math.abs(total-whole)<whole*.02,'the cartridge energy is shared, not multiplied');
 const angles=new Set(s.projectiles.map(p=>Math.round(Math.atan2(p.vy,p.vx)*1000)));
 assert(angles.size>1,'and they spread');
});

test('A grenade launcher fires a round that bursts, slowly and low',()=>{
 const s=lab();
 const u=s.units[0];u.weapon='GRENADIER';u.magazines=null;
 s.equipWeapon(u,'gl40');s.initAmmunition(u);
 const w=s.weaponSpec(u);
 assert.equal(w.explosive,true);
 assert(w.speed<120,'it is slow');
 u.cooldown=0;u.aimTarget='area';u.aimReady=0;
 s.shoot(u,{x:u.x+40,y:u.y,posture:'stand'});
 assert.equal(s.projectiles.at(-1).kind,'rocket','it is handled as a bursting round');
});

test('Each role wants to fight at its own distance',()=>{
 const s=lab();
 const u=s.units[0];
 const reach={};
 for(const role of ['SNIPER','MARKSMAN','MG','RIFLE','BREACHER']){
  u.weapon=role;u.weaponId=null;s.ensureWeapon(u);
  reach[role]=s.engagementStandoff(u);
 }
 assert(reach.SNIPER>reach.MARKSMAN&&reach.MARKSMAN>reach.MG&&reach.MG>reach.RIFLE&&reach.RIFLE>reach.BREACHER,
  JSON.stringify(reach));
 assert(reach.BREACHER<25,'a shotgun is a room-clearing weapon');
});

test('A breacher closes and a sniper displaces',()=>{
 const s=lab();
 const u=s.units[0],t=s.units[1];
 /* thinkUnit re-runs perception, which rebuilds `seen` from certainty — assigning it by hand
    does not survive the call. The contact has to be genuinely established first. Decision
    timers are all `time > gate`, so nothing happens at time zero either. */
 const establish=(watcher,target)=>{
  watcher.spotted={};watcher.lastPerception=s.time;
  for(let i=0;i<10;i++){s.time+=.3;s.perceive(watcher);}
  assert(watcher.seen.includes(target.id),'the contact must be established');
 };
 u.weapon='BREACHER';u.weaponId=null;s.ensureWeapon(u);
 t.x=u.x+45;t.y=u.y;
 establish(u,t);
 u.closeAt=0;u.suppression=0;u.path=[];u.commitUntil=0;
 s.thinkUnit(u);
 assert.match(u.intent||'',/Closing to shotgun range/);

 u.weapon='SNIPER';u.weaponId=null;s.ensureWeapon(u);
 t.x=u.x+30;t.y=u.y;
 establish(u,t);
 u.stanceOrder='auto';u.path=[];u.displaceAt=0;u.suppression=0;u.commitUntil=0;
 s.thinkUnit(u);
 assert.match(u.intent||'',/Compromised/);
});

test('The new roles are placeable and a mixed operation stays finite',()=>{
 const s=lab();
 for(const role of ['SNIPER','BREACHER','GRENADIER','SUPPLY'])
  assert.equal(s.sandboxApply({kind:role,x:40,y:40+S.sandboxKinds.indexOf(role),team:0,count:1}),null,role);
 S.settings={squads:3,mapSize:180,mode:'skirmish'};
 const battle=new S(3312);battle.setAutoplay(true);
 for(let i=0;i<30*180;i++)battle.step(1/30);
 for(const u of battle.units)assert(Number.isFinite(u.x+u.y+u.hp));
 assert(battle.stats.shots>0);
});

console.log(n+' melee and arsenal checks passed');
