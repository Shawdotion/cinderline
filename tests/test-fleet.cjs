/* Fleet, occupants, stance, formations and command.

   What these check is shape and direction, not golden numbers: that a coaxial gun fires at the
   infantry the main gun is ignoring, that a round through a thin-skinned vehicle hurts whoever
   was sitting where it went, that no stance is strictly better than another, that a group given
   one destination does not go to one point, and that reserving a fire mission stops the staff
   spending it. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,{dist}=CinderSim;
const C=S.vehicleClasses,W=S.weaponProfiles;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

function field(seed=4242,extra){
 const s=new S(seed);
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'clear',lighting:'natural',
  environment:'barren',fires:'off',squads:2,scenario:'none',compactLayout:'',mapSize:180,
  armour:'full',fireSupport:'full',...extra};
 const sim=new S(seed);
 for(let i=0;i<30;i++)sim.step(1/30);
 return sim;
}
/* A vehicle on ground that is actually clear, with the generated battle pushed out of the way so
   the thing under test is the only thing happening. */
function bench(seed,kind){
 const s=field(seed);
 for(const u of s.units)if(u.team===1){u.alive=false;u.dead=true;}
 for(const v of s.vehicles)v.editorRemoved=true;
 let spot=null;
 for(let x=16;x<s.map.w-20&&!spot;x+=4)for(let y=16;y<s.map.h-16&&!spot;y+=4){
  if(s.blocked(x,y,3)||s.blocked(x+13,y,1))continue;
  if(s.ray({x,y,z:2},{x:x+13,y,z:1.4}))continue;
  spot={x,y};
 }
 assert(spot,'no clear ground on the map to test on');
 const v=s.makeVehicle(0,kind,{x:spot.x,y:spot.y,angle:0});
 v.editorRemoved=false;
 return{s,v,spot};
}

/* ---- names ------------------------------------------------------------------------------------ */

test('One name pool, large enough that a company has no duplicates',()=>{
 const N=globalThis.CinderNames;
 assert(N,'the shared name pool is not loaded');
 assert(N.FIRST.length>=200&&N.LAST.length>=200,
  'the pool is '+N.FIRST.length+'x'+N.LAST.length+', which is the size that caused collisions');
 assert(new Set(N.FIRST).size===N.FIRST.length,'duplicate given names in the pool');
 assert(new Set(N.LAST).size===N.LAST.length,'duplicate surnames in the pool');
 // Sixty-four men, sixty-four names, on any seed.
 const CC=globalThis.CinderCampaign;
 for(const seed of [1,2,3,17,99]){
  const c=CC.newCampaign({seed,strength:64});
  const names=c.roster.map(m=>m.name);
  assert.equal(new Set(names).size,names.length,'seed '+seed+' produced a duplicate name');
 }
 /* And the same pool everywhere: a clerk in the headquarters and a rifleman in a section are
    drawn from one list, not two that overlap by half. */
 const s=field();
 const person=s.makePerson('x:1');
 const [given,family]=person.name.split(' ');
 assert(N.FIRST.includes(given),given+' is not in the shared pool');
 assert(N.LAST.includes(family.replace(/^.*?(?= )/,'')||family)||
        N.LAST.some(l=>person.name.endsWith(l)),family+' is not in the shared pool');
});

/* ---- secondary armament -------------------------------------------------------------------------- */

test('Every fighting vehicle carries a machine gun as well as its main gun',()=>{
 for(const key of ['carrier','tank','recce']){
  const c=C[key];
  assert((c.mounts||[]).length,key+' has no secondary armament');
  assert(c.mounts.some(m=>m.kind==='coax'),key+' has no coaxial gun');
 }
 // And the mount carries the gun the class specified, not the one its role would pick.
 const {s,v}=bench(4242,'tank');
 const mounts=s.mountStatus(v);
 assert.equal(mounts.length,2);
 assert(mounts.every(m=>/M240B/.test(m.gun)),'a mount was issued the wrong gun: '+
  mounts.map(m=>m.gun).join(', '));
 assert.equal(mounts[0].kind,'coax');
 assert.equal(mounts[1].kind,'pintle');
 assert(mounts[1].exposed,'a pintle gunner is not exposed');
 assert(!mounts[0].exposed,'a coaxial gun is exposed');
});

test('A coaxial gun fires at the infantry the main gun will not spend a shell on',()=>{
 const {s,v,spot}=bench(4242,'tank');
 const coax=v.mounts[0];
 const targets=[];
 for(let i=0;i<6;i++)targets.push(s.newInfantry(1,'RIFLE','TARGETS',{x:spot.x+12+i*.8,y:spot.y+(i-3)*.9}));
 assert(s.sight(v,targets[0]),'the test bench has no line of sight');
 const start=coax.rounds;
 let fired=0,last=coax.rounds;
 for(let i=0;i<25*30;i++){
  // Keep the targets up so the test measures the gun rather than how fast it kills.
  for(const t of targets){t.hp=100;t.alive=true;t.dead=false;t.incapacitated=false;}
  s.step(1/30);
  if(coax.rounds<last)fired+=last-coax.rounds;
  last=coax.rounds;
 }
 assert(fired>0,'the coaxial gun never fired: '+coax.intent);
 /* The whole point: it is doing this while the main gun is not. A 120 mm firing at riflemen is
    the behaviour the coax exists to replace. */
 assert(v.rounds<=1,'the main gun emptied itself into infantry');
});

test('A gun firing from inside its own hull is not obstructed by it',()=>{
 /* A coaxial gun sits well inside the hull collision box and two obstruction checks cast a ray
    from the shooter with nothing ignored, so both reported the muzzle obstructed and the coax
    aimed perfectly and never fired. A ray that starts inside a solid is not blocked by it. */
 const {s,v}=bench(4242,'tank');
 const inside={x:v.x,y:v.y,z:1.8};
 const outside={x:v.x+40,y:v.y,z:1.4};
 const hit=s.ray(inside,outside);
 assert(!hit||hit.o!==v,'a ray starting inside the hull was blocked by that hull');
});

test('A pintle gunner is dropped by fire long before he is hit, and replaced when he is',()=>{
 const {s,v}=bench(4242,'carrier');
 const pintle=v.mounts.find(m=>m.kind==='pintle');
 pintle.suppression=.9;
 s.step(1/30);
 assert(s.time<pintle.downUntil,'a man standing in a hatch under fire did not get down');
 // And when the man at that station is hit, the gun is silent while somebody climbs up.
 pintle.downUntil=0;pintle.suppression=0;
 const at=s.crewIndex(v,pintle.station);
 s.injureCrew(v,at,1.2,'test',null);
 assert.equal(s.mountCrewed(v,pintle),false,'the gun kept firing with a dead man on it');
});

/* ---- the wheeled classes and their occupants -------------------------------------------------------- */

test('A wheeled utility vehicle carries people, not crew stations',()=>{
 const {s,v}=bench(777,'utility');
 const seats=s.occupantStatus(v);
 assert.equal(seats.length,C.utility.seats);
 assert(seats.every(o=>o.name&&o.station),'a passenger has no name');
 assert(seats.some(o=>o.side==='left')&&seats.some(o=>o.side==='right'),
  'every passenger is on the same side, so the geometry of a hit means nothing');
 // It is not armour and the model says so.
 assert(C.utility.armor.front<.01,'the utility vehicle is armoured');
 assert(!(C.utility.guns||[]).length,'the utility vehicle has a main gun');
 assert((C.utility.mounts||[]).length,'the utility vehicle is unarmed');
});

test('A round through the body of a vehicle hurts whoever was sitting where it went',()=>{
 const {s,v}=bench(777,'utility');
 const before=s.occupantStatus(v).filter(o=>o.condition==='Able').length;
 let per=0,seat=0;
 for(let i=0;i<14;i++){
  v.knockedOut=false;v.destroyed=false;
  const p={x:v.x-3,y:v.y-3,z:1.2,px:v.x-4,py:v.y-4,pz:1.2,vx:120,vy:120,vz:0,
   mass:.0095,energy:3100,kind:'kinetic',owner:'test',ignored:new Set()};
  const rec=s.vehicleImpact(v,p,{axis:'y',travel:1});
  if(rec.outcome==='perforated')per++;
  if(String(rec.location).startsWith('seat:'))seat++;
 }
 assert(per>6,'7.62 was stopped by 4 mm of sheet steel '+(14-per)+' times out of 14');
 assert(seat>0,'not one round went into a seat');
 const after=s.occupantStatus(v).filter(o=>o.condition==='Able').length;
 assert(after<before,'fourteen rifle rounds through the body and nobody inside was touched');
 // And the cause names what happened, not a generic hit.
 assert(v.crew.some(c=>/through the body of the vehicle/.test(c.cause||'')),
  'the casualty cause does not say what happened');
});

test('A round that beat thin steel easily carries on into the man behind',()=>{
 /* The measure is penetrative capacity LEFT OVER, not the overmatch ratio: the armour model
    gives 7.62 about 8.8 mm of RHA against a 4 mm side, which is a ratio of only 1.6 even though
    the plate has taken almost nothing out of the round. */
 function carries(mass,energy,shots){
  const {s,v}=bench(777,'utility');
  let carried=0,spare=0,seen=0;
  for(let i=0;i<shots;i++){
   v.knockedOut=false;v.destroyed=false;
   for(const o of v.occupants){o.condition='Able';o.injury=0;}
   const p={x:v.x-3,y:v.y-3,z:1.2,px:v.x-4,py:v.y-4,pz:1.2,vx:120,vy:120,vz:0,
    mass,energy,kind:'kinetic',owner:'test',ignored:new Set()};
   const rec=s.vehicleImpact(v,p,{axis:'y',travel:1});
   if(rec.spare!=null){spare+=rec.spare;seen++;}
   if((rec.effects||[]).some(e=>/carried through/.test(e)))carried++;
  }
  return{carried,spare:seen?spare/seen:0};
 }
 const rifle=carries(.0095,3100,30);
 const fifty=carries(.042,16600,30);
 assert(fifty.spare>rifle.spare,'a .50 has no more left over than a rifle round');
 assert(fifty.carried>rifle.carried,
  '.50 carried through '+fifty.carried+' times and 7.62 '+rifle.carried+': the heavy round '+
  'should go through the far side more often');
 assert(fifty.carried>3,'a .50 through a sheet-steel vehicle never reached a second man');
});

test('Thin steel does not spall, because there is no armour to spall off',()=>{
 const {s,v}=bench(777,'utility');
 for(let i=0;i<20;i++){
  v.knockedOut=false;v.destroyed=false;
  const p={x:v.x-3,y:v.y-3,z:1.2,px:v.x-4,py:v.y-4,pz:1.2,vx:120,vy:120,vz:0,
   mass:.004,energy:1550,kind:'kinetic',owner:'test',ignored:new Set()};
  s.vehicleImpact(v,p,{axis:'y',travel:1});
 }
 assert(!v.hits.some(h=>(h.effects||[]).some(e=>/spall/i.test(e))),
  'a 4 mm sheet sprayed the compartment with spall');
});

test('Men get into a vehicle and out of it, and are the same men either way',()=>{
 const s=field(9001);
 /* Nobody shooting at them (Combined Arms 3.0): the enemy's gun truck is in a fire position within
    seconds now, and its door gun hit one of the two men as he stepped out at the start line. This is
    about who gets in and out, not about getting out under fire. */
 for(const u of s.units)if(u.team===1){u.alive=false;u.editorRemoved=true;}
 for(const v of s.vehicles)if(v.team===1)v.editorRemoved=true;
 const mule=s.vehicles.find(v=>s.vehicleClass(v).key==='utility'&&v.team===0);
 assert(mule,'no wheeled vehicle was fielded in a generated operation');
 /* Since 1.9 a transport vehicle is fielded with its seats EMPTY — a vehicle at a start line
    is waiting to be loaded, and one that spawns full of four men nobody asked for is a vehicle
    the player can never put his own section into. So the seats are filled here first, which is
    also the more honest test of the thing this is about: the man who gets in is the man who
    gets out. */
 s.ensureOccupants(mule);
 if(!s.occupantStatus(mule).filter(o=>!o.dismounted).length){
  mule.seatsEmptied=false;mule.occupants=null;mule._occupantOwner=null;
  s.ensureOccupants(mule);
 }
 const out=s.dismountOccupants(mule,'Test');
 assert.equal(out.length,C.utility.seats,'not everybody got out');
 assert(out.every(u=>u.person&&u.person.name),'a man who got out has no identity');
 /* Through the doors, one at a time (Boarding 2.9): not all of them on the frame they were told. */
 s.step(1/30);
 assert(s.occupantStatus(mule).filter(o=>!o.dismounted).length>0,'a vehicle emptied itself on one frame');
 for(let i=0;i<180;i++)s.step(1/30);
 assert.equal(s.occupantStatus(mule).filter(o=>!o.dismounted).length,0);

 // And back in: the man who gets in is the man who gets out.
 const ids=out.slice(0,2).map(u=>u.id);
 const names=ids.map(id=>s.entity(id).person.name).sort();
 const r=s.mountUp(ids,mule.id);
 assert(!r.error,r.error);
 for(const id of ids){const u=s.entity(id);u.x=mule.x;u.y=mule.y;}
 /* Getting in takes the seconds it takes — kit, a door, a seat — rather than one frame; and a door
    takes one man at a time (Boarding 2.9). Put down inside the hull as they are here, they have to
    come round it to a door first. */
 for(let i=0;i<360;i++)s.step(1/30);
 const aboard=s.occupantStatus(mule).filter(o=>!o.dismounted).map(o=>o.name).sort();
 assert.deepEqual(aboard,names,'the men who got in are not the men who were ordered in');
 assert(ids.every(id=>!s.entity(id)?.alive),'a man is both aboard and on the ground');
});

/* ---- stance -------------------------------------------------------------------------------------- */

test('No stance is better than another at everything',()=>{
 /* The same rule the command styles are held to. A stance that dominates on every axis is not a
    posture, it is a difficulty setting, and the player would only ever pick one. */
 const levers=['push','fire','spacing','breakAt','cover','recover','supportUse'];
 const list=Object.values(S.stances).filter(s=>s.key!=='balanced'&&!s.procedure);
 for(const a of list)for(const b of list){
  if(a===b)continue;
  const better=levers.filter(k=>(a[k]??1)>(b[k]??1)).length;
  const worse=levers.filter(k=>(a[k]??1)<(b[k]??1)).length;
  assert(better===0||worse>0,a.label+' beats '+b.label+' on every lever it differs on');
 }
 // And every stance says what it does, in words, because the player has to choose between them.
 for(const s of Object.values(S.stances)){
  assert(s.label&&s.note&&s.detail,s.key+' has no description');
  assert(s.detail.length>60,s.key+' describes itself in '+s.detail.length+' characters');
 }
});

test('Holding the line stops the company advancing, and it can be taken back',()=>{
 const s=field(4242);
 const men=s.units.filter(u=>u.team===0&&u.alive);
 assert(men.length>4);
 assert.equal(s.setStance(0,'hold'),null);
 assert.equal(s.stanceOf(0).key,'hold');
 const startX=men.map(u=>u.x);
 for(let i=0;i<40*30;i++)s.step(1/30);
 const forward=men.filter((u,i)=>u.alive&&u.x-startX[i]>14).length;
 assert(forward<=1,forward+' men advanced a long way while holding the line');
 // And it is a posture, not a state: putting it back restores ordinary behaviour.
 assert.equal(s.setStance(0,'balanced'),null);
 assert.equal(s.stanceOf(0).key,'balanced');
 assert(typeof s.setStance(0,'nonsense')==='string','an unknown stance was accepted');
});

test('The stance levers actually reach the code they describe',()=>{
 /* A lever the documentation describes and the code ignores is worse than no lever. Two are
    checked by what they do — how far apart men travel, and what cover they choose — and every
    lever is checked to be read by the command model at all. */
 const spreadUnder=stance=>{
  const s=field(4242);
  s.setStance(0,stance);
  const key=s.squads.find(q=>q.team===0).key;
  const men=s.sectionMembers(key);
  const c={x:men.reduce((a,u)=>a+u.x,0)/men.length,y:men.reduce((a,u)=>a+u.y,0)/men.length};
  s.giveSectionTask(key,S._newTask('MOVE',s.standable({x:s.map.w/2,y:c.y}),{by:'player',bound:'never'}));
  for(let i=0;i<30*3;i++)s.step(1/30);
  const slots=men.filter(u=>u.alive&&u.slot).map(u=>u.slot);
  let far=0;for(const a of slots)for(const b of slots)far=Math.max(far,dist(a,b));
  return far;
 };
 const loose=spreadUnder('dispersed'),tight=spreadUnder('concentrate');
 assert(loose>tight,'dispersed men travelled no wider apart ('+loose.toFixed(1)+' m) than concentrated ones ('+tight.toFixed(1)+' m)');

 /* (the chassis 7.27) the ground as this was written: with its eight made roads graded (S.roadBeds), 96 of seed 4242's 329
    hollows and hummocks lie in their embankments, and the 14 men's cover is the same under either stance there; on seeds
    4244 and 4246 the lever still splits them with the beds on (design-work/chassis/main/coverlever.cjs) */
 const RB=S.roadBeds,rbWas=RB&&RB.on;if(RB)RB.on=false;
 let s;try{s=field(4242);}finally{if(RB)RB.on=rbWas;}
 const men=s.units.filter(x=>x.team===0&&x.alive).slice(0,14);
 let differed=0,tried=0;
 for(const m of men){
  const threat={x:m.x+26,y:m.y,time:s.time,id:'t'},goal={x:m.x+8,y:m.y+3};
  s.setStance(0,'hold');const a=s.findCover(m,threat,goal,{radius:14,fire:true,allowExposed:true});
  s.setStance(0,'aggressive');const b=s.findCover(m,threat,goal,{radius:14,fire:true,allowExposed:true});
  if(!a&&!b)continue;tried++;
  if(!a||!b||Math.hypot(a.x-b.x,a.y-b.y)>.5)differed++;
 }
 assert(tried>2,'no cover was found anywhere, so the check proves nothing');
 assert(differed>0,'holding and aggressive stances chose identical cover every time, so the cover lever is not connected');

 const source=['ai-company.js','ai-section.js','ai-soldier.js'].map(f=>fs.readFileSync(base+f,'utf8')).join('\n')
  .replace(/const STANCES=\{[\s\S]*?\n\};/,'');
 for(const lever of Object.keys(S.stances.balanced)){
  if(['key','label','short','note','detail'].includes(lever))continue;
  assert(new RegExp('\\.'+lever+'\\b').test(source),'the '+lever+' lever is described and read by nothing');
 }
});

test('The withdrawal counts what is actually available to carry people',()=>{
 const s=field(9001);
 const m=s.withdrawalMeans(0);
 assert(m.walking>0);
 assert(m.vehicles.every(v=>v.seats>=0),'a vehicle with no seats is listed as transport');
 const note=s.withdrawalNote(m);
 assert(/on their feet/.test(note),note);
 /* The first version of this said "everybody rides" whenever nobody needed carrying, which is
    the opposite of true. With no stretcher cases, everybody walks. */
 if(!m.stretcher)assert(/Everybody walks/.test(note),'with nobody to carry it still claims a ride: '+note);
 // Make one man a stretcher case with no seats free and the note must say he goes by hand.
 const casualty=s.units.find(u=>u.team===0&&u.alive);
 casualty.incapacitated=true;
 for(const v of s.vehicles)v.editorRemoved=true;
 const hard=s.withdrawalMeans(0);
 assert.equal(hard.stretcher,1);
 assert(hard.liftShortfall>0);
 assert(/by hand/.test(s.withdrawalNote(hard)),s.withdrawalNote(hard));
});

/* ---- formations ------------------------------------------------------------------------------------ */

test('A formation gives every man his own place in a shape',()=>{
 const s=field(4242);
 const ids=s.units.filter(u=>u.team===0&&u.alive).slice(0,8).map(u=>u.id);
 assert.equal(s.formationOrder(ids,'line',{x:s.map.w*.6,y:s.map.h*.5}),null);
 const slots=ids.map(id=>s.entity(id).formationSlot);
 assert(slots.every(Boolean),'a man in a formation has no slot');
 // Every slot is distinct, and they are spread across a frontage rather than stacked.
 for(let i=0;i<slots.length;i++)for(let j=i+1;j<slots.length;j++)
  assert(Math.hypot(slots[i].x-slots[j].x,slots[i].y-slots[j].y)>1.5,
   'two men were given the same place to stand');
 const across=slots.map(sl=>sl.across);
 assert(Math.max(...across)-Math.min(...across)>12,'the line has no frontage');
 /* A column is deep and a line is wide, which is the whole difference between them. */
 s.formationOrder(ids,'column',{x:s.map.w*.6,y:s.map.h*.5});
 const col=ids.map(id=>s.entity(id).formationSlot);
 const along=col.map(sl=>sl.along);
 assert(Math.max(...along)-Math.min(...along)>12,'the column has no depth');
 assert(Math.max(...col.map(sl=>Math.abs(sl.across)))<2,'the column is not a file');
});

test('Slots are stable, so a formation does not reshuffle itself every time it stops',()=>{
 const s=field(4242);
 const ids=s.units.filter(u=>u.team===0&&u.alive).slice(0,6).map(u=>u.id);
 const at={x:s.map.w*.55,y:s.map.h*.5};
 s.formationOrder(ids,'line',at);
 const first=ids.map(id=>s.entity(id).formationSlot.slot);
 s.formationOrder(ids,'line',at);
 const again=ids.map(id=>s.entity(id).formationSlot.slot);
 assert.deepEqual(again,first,'the same men in the same shape swapped places');
});

test('Raking is searching fire into a frontage, and it stops the moment there is a target',()=>{
 const s=field(4242);
 const ids=s.units.filter(u=>u.team===0&&u.alive).slice(0,6).map(u=>u.id);
 for(const id of ids){const u=s.entity(id);u.seen=[];u.memory=null;u.rounds=200;u.reserveRounds=600;}
 assert.equal(s.formationOrder(ids,'rake',{x:s.map.w*.6,y:s.map.h*.5}),null);
 assert.equal(ids.filter(id=>s.entity(id).rakeUntil>s.time).length,ids.length);
 const before=s.stats.shots;
 for(let i=0;i<30*30;i++){
  for(const id of ids){const u=s.entity(id);u.seen=[];u.suppression=0;}
  s.step(1/30);
 }
 assert(s.stats.shots>before,'a rake put no rounds down at all');
 assert((s.stats.rakeRounds||0)>0,'no rounds were attributed to searching fire');
 /* Each man searches his OWN sector. A line that all fires at the same point is not raking. */
 const aims=ids.map(id=>s.entity(id)).filter(u=>u.goal);
 assert(new Set(aims.map(u=>Math.round(u.formationSlot.across))).size>2,
  'every man in the rake is on the same bearing');
 /* Contact stops it: searching fire is what you do INSTEAD of aimed fire, never as well as.
    Pick a man who is not busy with a casualty — somebody dragging a wounded man out is not
    raking either, and for a different and correct reason. */
 const one=ids.map(id=>s.entity(id))
  .find(u=>u&&u.alive&&u.treating==null&&u.dragging==null&&u.rakeUntil>s.time);
 assert(one,'every man in the rake is busy with something else');
 const enemy=s.units.find(u=>u.team===1);
 assert(enemy,'no enemy to see');
 one.seen=[enemy.id];
 one.intent='';
 s.stepRake(1/30);
 assert(/aimed fire/.test(one.intent),'a man with a target in sight kept raking: '+one.intent);
});

/* ---- command -------------------------------------------------------------------------------------- */

test('A group given one destination does not all go to one point',()=>{
 /* A whole section given a place goes there as a section: each man gets his own position in the
    wedge or the line, not the point that was clicked. */
 const s=field(4242);
 const key=s.squads.find(q=>q.team===0).key;
 const men=s.sectionMembers(key);
 const at={x:s.map.w*.5,y:s.map.h*.5};
 const r=s.groupOrder(men.map(u=>u.id),'move',at);
 assert(!r.error,r.error);
 assert(r.sections.includes(key),'the order did not reach the section as a task');
 for(let i=0;i<30*2;i++)s.step(1/30);
 const slots=men.filter(u=>u.alive).map(u=>u.slot).filter(Boolean);
 assert.equal(slots.length,men.filter(u=>u.alive).length,'somebody was not given a place');
 for(let i=0;i<slots.length;i++)for(let j=i+1;j<slots.length;j++)
  assert(Math.hypot(slots[i].x-slots[j].x,slots[i].y-slots[j].y)>1.5,'two men were sent to the same square metre');
 const c={x:slots.reduce((a,p)=>a+p.x,0)/slots.length,y:slots.reduce((a,p)=>a+p.y,0)/slots.length};
 const spread=Math.max(...slots.map(p=>dist(p,c)));
 assert(spread>2&&spread<30,'the group moves '+spread.toFixed(1)+' m across');
 /* And a handful of men picked out of a section are still ordered as men. */
 const few=s.sectionMembers(s.squads.filter(q=>q.team===0)[1].key).slice(0,2);
 const r2=s.groupOrder(few.map(u=>u.id),'move',{x:at.x,y:at.y+10});
 assert(!r2.sections.length,'two men were treated as their whole section');
 assert(few.every(u=>u.goal&&u.manual),'the two men were not given their own orders');
});

test('Every order says what it does, and the interface reads that rather than its own copy',()=>{
 for(const [key,o] of Object.entries(S.orderCatalog)){
  assert.equal(o.key,key);
  assert(o.label&&o.short,key+' has no label');
  assert(o.hint&&o.hint.length>30,key+' explains itself in '+(o.hint||'').length+' characters');
  assert(o.says,key+' has nothing to say when it is given');
 }
 const s=field();
 assert(s.orderHint('flank').length>30);
 assert.equal(s.orderHint('nonsense'),'');
});

test('A click is read from what is under it',()=>{
 const s=field(9001);
 const ids=s.units.filter(u=>u.team===0&&u.alive).slice(0,4).map(u=>u.id);
 const enemy=s.units.find(u=>u.team===1&&u.alive);
 /* An enemy nobody on our side has seen is not under the cursor as far as the men know. */
 const unseen=s.readClick(ids,{x:enemy.x,y:enemy.y}).kind;
 assert(['move','rush'].includes(unseen),'a click on an enemy nobody has seen was read as '+unseen);
 /* Once he is on the company's picture, clicking him is an order to deal with him. */
 const co=s.companyNode(0);
 co.reports.push({id:enemy.id,x:enemy.x,y:enemy.y,time:s.time,source:'sight',kind:'infantry',confidence:.9});
 const known=s.readClick(ids,{x:enemy.x,y:enemy.y});
 assert(['suppress','assault'].includes(known.kind),'a reported enemy under the cursor was read as '+known.kind);
 const mule=s.vehicles.find(v=>s.vehicleClass(v).key==='utility'&&v.team===0);
 s.dismountOccupants(mule,'making room');
 assert.equal(s.readClick(ids,{x:mule.x,y:mule.y}).kind,'mount');
 const open=s.readClick(ids,{x:s.map.w*.5,y:s.map.h*.5});
 assert(['move','rush'].includes(open.kind),open.kind);
 assert(open.why,'the reading does not say why');
 const tank=s.vehicles.find(v=>s.vehicleClass(v).key==='tank'&&v.team===0);
 if(tank)assert.notEqual(s.readClick(ids,{x:tank.x,y:tank.y}).kind,'mount');
});

test('A covered route is preferred over a shorter exposed one, within reason',()=>{
 const s=field(4242);
 const u=s.units.find(x=>x.team===0&&x.alive);
 const goal={x:Math.min(s.map.w-6,u.x+50),y:u.y};
 const direct=s.pathTo(u,goal);
 /* A threat sitting on the direct line must make the route longer, and a threat behind the man
    must not change it at all. */
 const onLine={x:(u.x+goal.x)/2,y:u.y-1,time:s.time};
 const behind={x:u.x-60,y:u.y,time:s.time};
 const covered=s.coveredRoute(u,goal,onLine);
 const ignored=s.coveredRoute(u,goal,behind);
 assert(covered.length>0,'no route at all');
 assert(covered.length<=direct.length*3,'the detour is absurd');
 assert.equal(s.routeExposure(u,goal,null),0,'exposure with no threat is not zero');
 assert(s.routeExposure(u,goal,onLine)>=0&&s.routeExposure(u,goal,onLine)<=1);
 assert(ignored.length>0);
});

test('A group moving toward a known threat bounds instead of all standing up at once',()=>{
 /* Told to move toward an enemy the section knows about, it goes by fire teams: one down and
    watching while the other moves, then the other way round. */
 const s=field(4242);
 const key=s.squads.find(q=>q.team===0).key;
 const men=s.sectionMembers(key);
 const c={x:men.reduce((a,u)=>a+u.x,0)/men.length,y:men.reduce((a,u)=>a+u.y,0)/men.length};
 const threat={x:c.x-60,y:c.y,time:s.time,id:'t',source:'sight',kind:'infantry',confidence:.9};
 s.commandNet.squads[key].reports.push({...threat});
 for(const u of men)u.memory={...threat};
 s.giveSectionTask(key,S._newTask('MOVE',s.standable({x:c.x-40,y:c.y}),{by:'player',bound:'always'}));
 let sawBound=false,both=false;
 for(let i=0;i<30*14;i++){
  s.step(1/30);
  const sec=s.sectionAI[key];
  if(sec.drill==='BOUND')sawBound=true;
  const live=men.filter(u=>u.alive&&u.slot);
  const moving=live.filter(u=>u.slot.posture==='move').length,down=live.filter(u=>u.slot.posture!=='move').length;
  if(moving&&down)both=true;
 }
 assert(sawBound,'the section walked at a known enemy in one lump');
 assert(both,'nobody was ever down covering while the others moved');
});

test('A reserved fire mission cannot be spent by the staff',()=>{
 const s=field(4242,{fireSupport:'full'});
 s.autoplay=true;
 const before=s.supportState(0);
 assert(before.length,'no support allocated to test with');
 assert(before.every(a=>!a.reserved),'something was reserved before anybody asked');
 assert.equal(s.reserveAllSupport(0,true),null);
 assert(s.supportState(0).every(a=>a.reserved),'reserving everything reserved nothing');

 /* Give the director exactly the picture it spends on, then run it. With everything held it
    must spend nothing; with everything released it must be able to. */
 function feed(){
  for(const p of s.commandNet.platoons)if(p.team===0)
   p.reports=Array.from({length:6},(_,i)=>({id:'r'+i,x:s.map.w*.6+i*2,y:s.map.h*.5+i,
    time:s.time,source:i,confidence:.9}));
 }
 const left=()=>s.supportState(0).reduce((a,x)=>a+x.left,0);
 const started=left();
 for(let i=0;i<40;i++){feed();s.supportDirector();}
 assert.equal(left(),started,'the staff spent '+(started-left())+' reserved missions');

 s.reserveAllSupport(0,false);
 assert(s.supportState(0).every(a=>!a.reserved),'releasing did not release');
 // The enemy's director is untouched by any of this.
 assert(s.supportState(1).every(a=>!a.reserved),'reserving our guns reserved theirs too');
 // And a single asset can be held on its own.
 assert.equal(s.reserveSupport(0,'air',true),null);
 assert.equal(s.supportReserved(0,'air'),true);
 assert.equal(s.supportReserved(0,'mortar'),false);
 assert(typeof s.reserveSupport(0,'nonsense',true)==='string','an unknown asset was accepted');
});

/* ---- campaign fortune -------------------------------------------------------------------------------- */

test('Campaigns are raised with wildly different resources, and say so',()=>{
 const CC=globalThis.CinderCampaign;
 const seen={};
 const credits=[],drafts=[];
 for(let seed=1;seed<=240;seed++){
  const c=CC.newCampaign({seed,strength:64,vehicles:2});
  assert(c.fortune,'a campaign was raised with no fortune');
  seen[c.fortune.key]=(seen[c.fortune.key]||0)+1;
  credits.push(c.stores.credit);
  drafts.push(c.draft);
 }
 // Every band is reachable.
 for(const band of CC.fortuneBands)
  assert(seen[band.key]>0,'the '+band.label+' band never came up in 240 campaigns');
 // And the ends are far apart: this is the point of the whole file.
 credits.sort((a,b)=>a-b);drafts.sort((a,b)=>a-b);
 assert(credits.at(-1)>credits[0]*5,'the richest campaign is only '+
  (credits.at(-1)/Math.max(1,credits[0])).toFixed(1)+'x the poorest');
 assert(drafts.at(-1)>drafts[0]*3,'the deepest depot is barely deeper than the shallowest');

 // The player is told, in words, before he plans anything.
 const c=CC.newCampaign({seed:6,strength:64});
 const s=CC.fortuneSummary(c);
 assert(s&&s.label&&s.detail&&s.lines.length>=5,'the brief does not state the conditions');
 for(const [label,value] of s.lines)assert(label&&value,'an empty line on the brief');
 // The support package it hands the battle must be one the support layer actually defines.
 for(const seed of [1,2,3,4,5,6,7,8]){
  const cc=CC.newCampaign({seed,strength:64});
  const key=CC.operationSettings(cc).fireSupport;
  assert(S.supportPackages[key],'fortune asked for a support package that does not exist: '+key);
 }
 /* And a save from before fortune existed becomes an ordinary war rather than a broken one.
    Round-tripped through the real save and load path, with a stub for the browser storage the
    campaign writes to, so this exercises the actual hook rather than a hand-called one. */
 const store={};
 globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},
  removeItem:k=>{delete store[k];}};
 try{
  const legacy=CC.newCampaign({seed:11,strength:40});
  delete legacy.fortune;delete legacy.fortuneApplied;
  assert(CC.save(legacy),'the campaign would not save');
  const back=CC.load();
  assert(back,'the campaign would not load');
  assert(back.fortune,'a legacy campaign did not get a fortune on load');
  assert.equal(back.fortune.key,'ordinary');
  assert.equal(back.fortune.pipe,1,'a legacy campaign was silently made harder or easier');
 }finally{delete globalThis.localStorage;}
});

test('Contradictory conditions are never drawn together',()=>{
 const CC=globalThis.CinderCampaign;
 for(let seed=1;seed<=400;seed++){
  const keys=CC.newCampaign({seed,strength:40}).fortune.quirks.map(q=>q.key);
  assert(!(keys.includes('roads')&&keys.includes('railhead')),
   'seed '+seed+' has both a track for a road and a good railhead');
  assert(!(keys.includes('replacements')&&keys.includes('veterans')),
   'seed '+seed+' has both an empty depot and an experienced draft');
  assert(keys.length<=2,'seed '+seed+' has '+keys.length+' special conditions');
 }
});

/* ---- it all runs together ------------------------------------------------------------------------- */

test('An operation with every vehicle class, a stance and a formation stays coherent',()=>{
 const s=field(4242,{armour:'full'});
 s.setStance(0,'aggressive');
 const ids=s.units.filter(u=>u.team===0&&u.alive).slice(0,8).map(u=>u.id);
 s.formationOrder(ids,'wedge',{x:s.map.w*.6,y:s.map.h*.5});
 for(let i=0;i<120*30&&!s.result;i++)s.step(1/30);
 assert(s.time>0);
 for(const v of s.vehicles){
  assert(Number.isFinite(v.x)&&Number.isFinite(v.y),'a vehicle left the number line');
  for(const m of v.mounts||[]){
   assert(Number.isFinite(m.x)&&Number.isFinite(m.y),'a mount left the number line');
   assert(m.rounds>=0,'a mount has negative ammunition');
  }
  for(const o of v.occupants||[])
   assert(['Able','Wounded','Unconscious','Dead'].includes(o.condition),
    'an occupant is in state '+o.condition);
 }
 for(const u of s.units)assert(Number.isFinite(u.x)&&Number.isFinite(u.y),'a man left the number line');
 assert(s.stanceOf(0).key==='aggressive','the stance was lost during the battle');
});

console.log(n+' fleet, occupant, stance, formation and command checks passed');
