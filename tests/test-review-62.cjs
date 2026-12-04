/* The 6.2 review — what the review of First Night 6.2 found, each put right as a mechanism behind its own switch
   (UPDATE-REVIEW-62.md).

   Shape and direction, never golden numbers:
   - the walk to a far place (town-lod.js S.planWalkModel): a plan's route of 200-350 m across a standard window is found,
     no more than a little longer than the unlimited search's; with no way, a man does not ask again at every think;
   - one of them at somebody else (fire-modes.js S.zVictimModel): never held for, never turned from for one merely
     walking at him; too far for a sound shot, he goes to them; off, he holds or turns;
   - knocked down in hand to hand is the body's fall (zbody.js S.zKnockdownModel): its balance goes, not only its posture;
   - no fire at a place where nothing was seen, against things that take no cover (fire-modes.js S.zAreaFireModel);
   - an officer turns only to a figure he is cleared for (fire-modes.js S.policeRedirectModel);
   - held by one of them, in any battle, a man fires from retention (police-know.js S.heldHandsModel);
   - a bite to the neck or the face is not a brain injury (infection.js S.biteWoundModel);
   - the House's own starting condition (mode-house.js S.houseStartModel): nothing in his sight, none beside him;
   - the lift is the pilot's, the call the leader's (outbreak.js S.pilotLiftModel);
   - from an aircraft on the ground the door gun's line runs as far as a miss carries (outbreak.js S.doorGunCarryModel);
   - the board asks for help (dispatch.js S.boardAidModel);
   - 6.1's gunfight drills stand aside against the infected, and a put-down is said as who it was (S.infectedDrillsModel);
   - the siege's pool falls by the rounds that leave it, and War Economy's is its own (S.kitFixModel.pool);
   - a person's frame counts are capped in his store as in his row (know.js);
   - the drawing keeps no battle alive after it (gl-world.js, read as source: it does not run headless);
   - the switches are living switches, on by default.
   About ten seconds. node tests/test-review-62.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
function withSwitch(sw,on,f){const was=sw.on;sw.on=on;try{return f();}finally{sw.on=was;}}
const NEW=['planWalkModel','zVictimModel','zAreaFireModel','policeRedirectModel','zKnockdownModel','heldHandsModel','biteWoundModel',
 'houseStartModel','pilotLiftModel','boardAidModel','infectedDrillsModel','doorGunCarryModel'];

test('The switches are living switches, on by default',()=>{
 for(const k of NEW){assert(S.livingSwitches.includes(k),k+' is listed');assert(S[k]&&S[k].on===true,k+' is on');}
});

/* ---- a rescue map with a clear lane (test-living-1b-int.cjs's) ---- */
function lane(seed,stage){
 const M=S.outbreakModel.missions.rescue;
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'rescue',men:8,stage:stage||'early'},squads:3,mapSize:M.map,timeOfDay:'day',weather:'CLEAR',
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',landingPrep:{},factions:['coalition','federation']};
 const s=new S(seed);
 let L=null;
 for(let k=0;k<600&&!L;k++){
  const x=20+((k*37)%Math.max(1,s.map.w-140)),y=20+((k*53)%Math.max(1,s.map.h-40));
  let ok=true;const h0=s.heightAt(x,y)||0;for(let d=0;d<=40&&ok;d+=1)if(s.blocked(x+d,y,.6)||Math.abs((s.heightAt(x+d,y)||0)-h0)>.2)ok=false;
  if(ok&&!s.ray({x,y,z:(s.heightAt(x,y)||0)+1.5},{x:x+40,y,z:(s.heightAt(x+40,y)||0)+1.5}))L={x,y};
 }
 assert(L,'a clear lane on the map');
 const men=s.units.filter(u=>u.team===0&&!u.civilian&&!u.zombie&&u.alive&&!u.editorRemoved);
 for(const u of [...s.units.filter(u=>!u.zombie),...s.infectedAll()])if((u.zombie||u.team===0)&&Math.hypot(u.x-L.x-50,u.y-L.y)<160){u.x=L.x>s.map.w/2?3:s.map.w-3;u.y=L.y>s.map.h/2?3:s.map.h-3;u.path=[];}
 return{s,men,L};
}
function put(u,x,y){u.x=x;u.y=y;u.path=[];u.posture='stand';u.angle=0;}
function walker(s,x,y,kind){const z=s.spawnInfected({x,y},kind||'walker','IDLE');z.x=x;z.y=y;z.posture='stand';z.path=[];return z;}
function coming(z,u,speed){z._speed=speed;z._travel=Math.atan2(u.y-z.y,u.x-z.x);}
/* The infected's lists are kept a step at a time: with no step between, made afresh for the ones just put down. */
function fresh(s){s.tick=(s.tick||0)+1;if(s._horde){s._horde.crowd=null;s._horde.crowdSize=0;}}

/* ---- one of them at somebody else ---- */
test('One of them on his mate is not held for, nor turned from; off, it is',()=>{
 const {s,men,L}=lane(3);const [u,mate]=men;
 put(u,L.x,L.y);put(mate,L.x+5,L.y);mate.posture='prone';
 const z=walker(s,L.x+5.6,L.y);z.posture='prone';               // lying on him, as one does on a man it has down
 s.initMelee?.(z);s.initMelee?.(mate);z.melee.grappling=mate.id;mate.melee.grappledBy=z.id;
 const w2=walker(s,L.x+18,L.y+1);coming(w2,u,.8);                  // another, walking at him
 u.seen=[z.id,w2.id];
 s.time+=.01;const on=s.zFirePlan(u,z);
 assert.equal(on.hold,false,'not held');assert(!on.redirect,'not turned away to the walker');assert.equal(on.victim,mate.id,'the plan knows whom it is at');
 s.time+=.01;const off=withSwitch(S.zVictimModel,false,()=>s.zFirePlan(u,z));
 assert(off.hold||off.redirect,'off: held for it, or turned to the walker (the review\'s fault)');
});
test('Too far for a sound shot at one on the people, he goes to them, and does not fire meanwhile',()=>{
 const {s,men,L}=lane(4);const [u,mate]=men;
 /* 95 m off, on open ground (the line between need not be clear: he goes round). */
 const far=s.standable({x:L.x+95<s.map.w-5?L.x+95:L.x-95,y:L.y},.6);
 put(u,L.x,L.y);put(mate,far.x,far.y);
 const z=walker(s,far.x+.6,far.y);s.initMelee?.(z);s.initMelee?.(mate);z.melee.grappling=mate.id;mate.melee.grappledBy=z.id;
 u.seen=[z.id];u.cooldown=0;u.rounds=Math.max(u.rounds,10);
 s.time+=.01;const plan=s.zFirePlan(u,z);
 assert(plan.close&&plan.hold,'not a sound shot from 95 m: he goes');
 const shots=s.stats.shots;s.time+=.01;u._zfp=null;s.shoot(u,z);
 assert.equal(s.stats.shots,shots,'no round fired at 95 m into a struggle');
 assert(u.errand&&u.errand.victim===mate.id&&u.path.length,'on his way to them');
 assert(Math.hypot(u.errand.at.x-mate.x,u.errand.at.y-mate.y)<Math.hypot(u.x-mate.x,u.y-mate.y)-60,'toward them');
});

/* ---- knocked down in hand to hand ---- */
test('Knocked down in hand to hand, one of them falls as a body; off, only its posture goes',()=>{
 /* 6.1's exchange (melee.js meleeAttack): from Hands 6.4 the contact engine (S.meleeModel) fights men against the
    infected, so this check of the old exchange's knock-down runs with it off (melee.md §15.8) */
 /* ...and with Kit 6.7.3 off (kit.js): an engineer's spade comes off his pack as an act over time, and this calls the
    exchange six hundred times in one instant */
 const tryKnock=on=>withSwitch(S.kitModel||{on:false},false,()=>withSwitch(S.meleeModel||{on:false},false,()=>withSwitch(S.zKnockdownModel,on,()=>{
  const {s,men,L}=lane(5);const u=men[0];put(u,L.x,L.y);
  for(let k=0;k<600;k++){
   const z=walker(s,L.x+.8,L.y);s.initMelee?.(z);s.initMelee?.(u);u.melee.nextAt=0;
   const r=s.meleeAttack(u,z);
   if(r&&r.outcome==='knocked down')return z;
   z.alive=false;z.editorRemoved=true;
  }
  return null;
 })));
 const zOn=tryKnock(true);assert(zOn,'a knock-down happened');
 assert.equal(zOn.bal.mode,'falling','its balance went');assert.equal(zOn.posture,'prone');assert.equal(zOn.melee.down,false,'not melee.js\'s flag as well');
 const zOff=tryKnock(false);assert(zOff,'a knock-down happened (off)');
 assert(!zOff.bal||zOff.bal.mode==='up','off: its balance stays up');assert.equal(zOff.posture,'prone');
});

/* ---- area fire ---- */
test('No round at a place where nothing of theirs was seen; at a mass seen there with the time out, fire; off, fire',()=>{
 const {s,men,L}=lane(6);const u=men[0];put(u,L.x,L.y);u.cooldown=0;u.rounds=Math.max(u.rounds,20);
 const place={x:L.x+30,y:L.y,id:'area:'+u.squad+':1:1'};
 assert(s.infectedFoe(),'a battle against the infected');
 /* Three seconds of pulls at it (he lays his aim first, then fires). */
 const pulls=t=>{const n=s.stats.shots;for(let k=0;k<30;k++){s.time+=.1;u.cooldown=0;u._zfp=null;s.shoot(u,t);}return s.stats.shots-n;};
 assert.equal(pulls(place),0,'held: nothing seen there');
 assert(/Holding fire at the place/.test(u.intent||''),'and says so');
 u.burstRemaining=0;assert(withSwitch(S.zAreaFireModel,false,()=>pulls(place))>0,'off: he fires at the place');
 /* A mass at the place, seen a moment ago, and coming fast: the time is out. */
 const zs=[0,1,2,3,4].map(i=>{const z=walker(s,L.x+8+(i%3)*.8,L.y+(i-2)*.7,'runner');coming(z,u,3.2);return z;});
 const mass={x:L.x+8.8,y:L.y,id:'area:'+u.squad+':2:2'};
 fresh(s);u.burstRemaining=0;u.seen=zs.map(z=>z.id);u.rounds=30;u.reloadUntil=0;u.aimTarget=null;
 const seenKeep=()=>{u.seen=zs.map(z=>z.id);for(const z of zs)coming(z,u,3.2);};
 const n=s.stats.shots;for(let k=0;k<30;k++){s.time+=.1;u.cooldown=0;u._zfp=null;seenKeep();s.shoot(u,mass);}
 assert(s.stats.shots>n,'a mass seen there, closing: he fires into it');
});

/* ---- an officer's turn ---- */
test('An officer is not turned onto a figure he is not cleared for; off, he is',()=>{
 const {s,men,L}=lane(7);const u=men[0];put(u,L.x,L.y);u.police={read:{},role:'PATROL'};u.cooldown=0;u.rounds=Math.max(u.rounds,10);
 const z1=walker(s,L.x+6,L.y),z2=walker(s,L.x+4,L.y+3);u.seen=[z1.id,z2.id];
 const plan0=s.zFirePlan,deadly0=s.policeDeadly;
 s.zFirePlan=function(v,t){return t===z1?{mode:'single',aim:'head',hold:false,why:'running',redirect:z2}:{mode:'single',aim:'head',hold:false,why:'running'};};
 s.policeDeadly=(v,f)=>f===z1?'self-defence':null;
 try{
  const R=S.policeRedirectModel.stats,ZS=S.zFireModel.stats;
  let k=R.kept,r=ZS.redirected||0;s.shoot(u,z1);
  assert.equal(R.kept,k+1,'kept on the figure he is cleared for');assert.equal(ZS.redirected||0,r,'not turned');
  u.cooldown=0;u.burstRemaining=0;r=ZS.redirected||0;withSwitch(S.policeRedirectModel,false,()=>s.shoot(u,z1));
  assert.equal(ZS.redirected,r+1,'off: turned onto the other');
 }finally{s.zFirePlan=plan0;s.policeDeadly=deadly0;}
});

/* ---- held hands ---- */
function siege(seed,n){S.settings={mode:'survival',mapSize:180,environment:'winter',survivors:n||6};const s=new S(seed);s.setAutoplay(true);return s;}
test('Held by one of them in a siege, a man fires from retention; off, as if his hands were free',()=>{
 const s=siege(2);const u=s.units.find(v=>v.team===0&&!v.zombie&&v.alive);
 const z=walker(s,u.x+.7,u.y);s.initMelee?.(u);s.initMelee?.(z);
 assert(!s._policeBattle,'no police here');
 const free=s.baseSpread(u,z,0);
 u.melee.grappledBy=z.id;z.melee.grappling=u.id;
 const held=s.baseSpread(u,z,0),off=withSwitch(S.heldHandsModel,false,()=>s.baseSpread(u,z,0));
 assert(Math.abs(held-free-S.policeKnowModel.held)<1e-9,'his hands are pushed about');
 assert(Math.abs(off-free)<1e-9,'off: unchanged');
 s.time+=.01;u.seen=[z.id];const plan=s.zFirePlan(u,z);
 assert(!(plan.ph>=S.zFireModel.good),'the head shot at arm\'s length is no longer sure when he is held');
});

/* ---- the bite ---- */
test('A bite that breaks the skin of the neck bleeds and puts nothing into the brain; off, it is a brain injury',()=>{
 const bite=on=>withSwitch(S.biteWoundModel,on,()=>{
  const {s,men,L}=lane(8);const u=men[0];put(u,L.x,L.y);const z=walker(s,L.x+.7,L.y);
  s.inRand=()=>.6;                                  // the neck, and the skin breaks (bare: 0.9)
  s.addWound(u,'brain',.8,'blade',0,z.id);
  return u;
 });
 const u=bite(true);
 assert.equal(u.vitals.brain,0,'nothing into the brain');
 const w=u.wounds.find(x=>x.bite);assert(w&&w.part==='neck'&&w.site==='neck','a wound of the neck');
 assert(Math.abs(w.severity-.8/1.35)<1e-9,'the skull\'s x1.35 taken off');
 assert(u.vitals.shock>0,'its pain');assert(u.exposure,'and he is exposed');
 const o=bite(false);assert(o.vitals.brain>=.8-1e-9,'off: a brain injury');
});

/* ---- the House ---- */
test('The House starts with nothing in his sight and none beside him; off, one is on almost every seed',()=>{
 const look=(seed,on)=>withSwitch(S.houseStartModel,on,()=>{
  S.settings={squads:3,mapSize:120,mode:'survival',scenario:'house'};const s=new S(seed);if(s._houseFirst)s.houseStartPlace();const man=s.units[0];
  let seen=0,near=Infinity;
  for(const z of s.infectedAll()){if(!z.zombie)continue;const d=Math.hypot(z.x-man.x,z.y-man.y);near=Math.min(near,d);
   const T=S.zombieTypes[z.zombie];if(d<T.sense*s.infectedLight(man)&&s.sight(z,man))seen++;}
  return{seen,near,n:s.infectedAll().filter(z=>z.zombie).length};
 });
 let offSeen=0;
 for(let seed=1;seed<=6;seed++){
  const a=look(seed,true);assert.equal(a.seen,0,'seed '+seed+': none in his sight');assert(a.near>=S.houseStartModel.near,'seed '+seed+': none beside him');
  assert.equal(a.n,S.houseRules.initial+S.houseRules.outside,'the house as full as it was');
  if(look(seed,false).seen)offSeen++;
 }
 assert(offSeen>=4,'off: one in his sight on most seeds ('+offSeen+' of 6)');
});

/* ---- the pilot ---- */
test('The pilot holds while his gunner keeps them off and people are coming; at the doors, or outrun, he goes',()=>{
 const {s,men,L}=lane(9);const O=s.outbreak;
 O.lz={x:L.x+50,y:L.y};
 const h=s.callHelicopter(null,{delay:0,wait:120});h.state='DOWN';h.downAt=s.time;h.z=0;h.x=O.lz.x;h.y=O.lz.y;h.lz={x:O.lz.x,y:O.lz.y};
 const p=s.units[O.civilians[0]];put(p,O.lz.x-40,O.lz.y);p.civ.met=true;p.alive=true;   // one of the people, on the way
 const z=walker(s,O.lz.x+6,O.lz.y);
 h.hotSince=s.time-6;h.gunFiredAt=s.time;                                    // 6.1's rule: lift (7 m for 5 s)
 assert.equal(s.pilotReads(h).go,false,'he holds');
 const old=withSwitch(S.pilotLiftModel,false,()=>h.hotSince!=null&&s.time-h.hotSince>S.outbreakModel.heli.hotFor);assert(old,'(6.1 would have gone)');
 z.x=O.lz.x+2;assert.equal(s.pilotReads(h).go,true,'one at the doors: he goes');
 z.x=O.lz.x+5;const z2=walker(s,O.lz.x+5.5,O.lz.y+.5,'runner');
 const toLz=(v,sp)=>{v._speed=sp;v._travel=Math.atan2(O.lz.y-v.y,O.lz.x-v.x);};
 z._speed=0;z2._speed=0;
 assert.equal(s.pilotReads(h).go,false,'two near it, going nowhere: he holds');
 toLz(z,.7);toLz(z2,3);
 assert.equal(s.pilotReads(h).go,false,'two closing, his gunner on them: he holds');
 h.gunHeldAt=s.time+.01;
 assert.equal(s.pilotReads(h).go,true,'two closing and no line for the gunner: he goes');
 z2.alive=false;z2.editorRemoved=true;h.gunHeldAt=null;
 p.x=O.lz.x-150;                                                            // nobody on the way
 assert.equal(s.pilotReads(h).go,true,'nobody coming: 6.1\'s rule');
});
test('From an aircraft on the ground, the door gunner does not fire at one with the people 50 m beyond it; off, he does',()=>{
 const fire=on=>withSwitch(S.doorGunCarryModel,on,()=>{
  const {s,men,L}=lane(12);const O=s.outbreak;
  s.forInfected(u=>{u.alive=false;u.editorRemoved=true;});for(const u of s.units)if(!u.zombie&&u.team===0){u.alive=false;u.editorRemoved=true;}
  /* A spot with nothing at all between the door and the walker, down to the ground (the gunner's own check). */
  let lz=null;
  for(let k=0;k<4000&&!lz;k++){const x=15+((k*37)%Math.max(1,s.map.w-30)),y=15+((k*53)%Math.max(1,s.map.h-30));
   const g=(a)=>s.heightAt(a,y)||0;if(x+64<s.map.w&&!s.blocked(x,y,.6)&&!s.blocked(x+10,y,.6)&&!s.blocked(x+60,y,.6)&&Math.abs(g(x)-g(x+10))<.08&&Math.abs(g(x)-g(x+60))<.12&&!s.ray({x,y},{x:x+10,y}))lz={x,y};}
  assert(lz,'a clear spot');void L;O.lz=lz;
  const h=s.callHelicopter(null,{delay:0,wait:120});h.state='DOWN';h.downAt=s.time;h.z=0;h.x=lz.x;h.y=lz.y;h.lz={x:lz.x,y:lz.y};
  walker(s,lz.x+10,lz.y);
  const p=s.units[O.civilians[0]];put(p,lz.x+60,lz.y);p.alive=true;p.editorRemoved=false;void men;
  h.gunAt=0;const n=s.projectiles.length;s.heliGunner(h);return s.projectiles.length-n;
 });
 assert.equal(fire(true),0,'held: one of the people is on the line, 50 m past the mark');
 assert(fire(false)>0,'off: the 40 m line missed him, and the burst went');
});
test('The leader calls the aircraft when the slowest of his party can be at the site while it waits',()=>{
 const {s,men,L}=lane(10);const O=s.outbreak;O.lz={x:L.x,y:L.y};
 for(const u of s.units)if(u.team===0&&!u.zombie)put(u,L.x+40,L.y);
 const near=s.partyReach(O.lz),wait=s.heliInbound(O.lz,60)+120;
 assert(near<wait,'40 m off: within it ('+near.toFixed(0)+' s of '+wait.toFixed(0)+')');
 for(const u of s.units)if(u.team===0&&!u.zombie&&!u.civilian)put(u,L.x+250,L.y);
 assert(s.partyReach(O.lz)>wait,'250 m off: not yet');
});

/* ---- FIRST NIGHT: the walk and the board ---- */
let night=null;
/* Built with Tier 1 off (K2, request i-k2): these checks take men of the town on the map as their subjects, and twenty
   seconds in, nobody of the battle has seen the window's streets yet, so with it on they are walkers, not units. */
function standard(){if(night)return night;const T1=S.tier1Model,was=T1&&T1.on;if(T1)T1.on=false;
 try{S.settings=S.firstNightSettings('standard');night=new S(1);night.setAutoplay(true);for(let i=0;i<30*20;i++)night.step(1/30);}
 finally{if(T1)T1.on=was;}
 return night;}
test('A plan\'s walk of 200 m and more across a standard window is found, a good way, not the best one',()=>{
 const s=standard();
 const men=s.units.filter(u=>u.alive&&!u.editorRemoved&&u.pid!=null&&u.civ&&!u.zombie);
 assert(men.length,'people on the map');
 let tried=0,found=0,oldFound=0,longer=0;
 for(const u of men.slice(0,8)){
  const goal=s.standable({x:u.x<s.map.w/2?s.map.w-4:4,y:u.y<s.map.h/2?s.map.h-4:4},.3);   // the far corner
  if(Math.hypot(goal.x-u.x,goal.y-u.y)<200)continue;
  tried++;
  /* asked as his walk asks it (planWalk): once, then once more with room to go round. (Lie of the land 7.61: on this
     window the first ask, leaning toward the goal, runs out of cells on 5 of the 8 walks to the south-west corner, which
     the second finds, 1-2 % longer than the best; to 7.60 the first found them all.) */
  let r=s.planRoute(u,goal);if(!r.length)r=s.planRoute(u,goal,S.planWalkModel.wide);if(r.length)found++;
  /* (Ways 7.8: the battle's own pathTo walks a long way by the fields' plan, ways.js routeOf, and finds these; the old
     search's budget asked as it was, the ways not read) */
  {const W=S.waysModel,was=W&&W.read;if(W)W.read=false;try{if(s.pathTo(u,goal,false,{keep:true}).length)oldFound++;}finally{if(W)W.read=was;}}
  const best=s.pathTo(u,goal,false,{budget:250000});
  const len=p=>{let L=0,q={x:u.x,y:u.y};for(const c of p){L+=Math.hypot(c.x-q.x,c.y-q.y);q=c;}return L;};
  if(r.length&&best.length)longer=Math.max(longer,len(r)/len(best));
 }
 assert(tried>=2,'walks of 200 m and more to try');
 assert.equal(found,tried,'every one found');
 assert(oldFound<tried,'the battle\'s own budget missed some ('+oldFound+' of '+tried+')');
 assert(longer<1.12,'a good way: at most a little longer than the best ('+longer.toFixed(3)+')');
});
test('With no way, he does not ask again at every think',()=>{
 const s=standard();
 const u=s.units.find(v=>v.alive&&!v.editorRemoved&&v.pid!=null&&v.civ&&!v.zombie);
 const c=u.civ,base=s.pathTo;let n=0;
 s.pathTo=function(){n++;return[];};
 try{
  const goal={x:u.x+80,y:u.y,inside:true};c.goal=null;
  for(let k=0;k<30;k++)s.planWalk(u,c,goal);
  assert.equal(n,2,'one search and one with more room, not thirty');
  const t0=s.time;s.time=t0+1.5;s.planWalk(u,c,goal);assert.equal(n,2,'not again a second later');
  s.time=t0+7;s.planWalk(u,c,goal);assert.equal(n,4,'again after he has looked about him');
  const edge={x:s.map.w-1.5,y:u.y,edge:true};c.goal=null;n=0;
  for(let k=0;k<10;k++)s.planWalk(u,c,edge);
  assert(n<=7,'to the edge: the goal and a few pieces of the edge near it, once ('+n+')');
  s.time=t0;
 }finally{s.pathTo=base;}
});
test('A person\'s frame count in his store is capped as his row\'s, and comes back to the row unwrapped',()=>{
 const s=standard(),T=s.town,P=T.reg.persons,NF=S.townFrames.length,f=S.townFrameCode.sick;
 let pid=-1;for(let i=0;i<T.reg.count;i++)if(P.tier[i]===0&&P.state[i]<=1&&T.stores[i]){pid=i;break;}
 assert(pid>=0,'a person on the map with a store');
 const t=T.clock.t;for(let k=0;k<90;k++)S.townLearn(T,pid,{kind:'infected',cell:-1,n:1,frame:f,conf:1,channel:'eye',from:-1,alarm:.9},t+k*.01);
 assert(T.stores[pid].frame[f]<=250,'capped');
 S.knowDemote(T,pid,t+1);assert.equal(P.frame[pid*NF+f],250,'the row has 250, not a wrapped 14');
});
test('The board asks the county for help when calls of violence hold across town; off, it does not',()=>{
 const ask=on=>withSwitch(S.boardAidModel,on,()=>{
  S.settings=S.firstNightSettings('small');const s=new S(2);s.setAutoplay(true);s.step(1/30);
  const D=s.dispatchState(),T=s.town.police;T.mutualTown=null;
  const W=s.town.plan.window;
  for(let i=0;i<3;i++)D.board.push({id:'t'+i,calls:['t'+i],pid:null,words:'someone is attacking people',kind:null,priority:1,
   place:{x:W.x-300-i*250,y:W.y-200},at:s.time,units:[],state:'PENDING',dup:0,inWindow:false});
  D.aidCheckAt=0;s.boardAidCheck(s.town.clock.at0+s.time);
  return{s,T,D};
 });
 const {T,D}=ask(true);
 assert(T.mutualTown,'mutual aid for the town asked for');
 const rows=T.units.filter(r=>r.townAid);assert(rows.length>=3,'the county\'s units');
 for(const b of D.board.filter(x=>String(x.id)[0]==='t'))assert(b.units.length,'each call holding has a unit');
 assert(!T.mutual,'not the district\'s own request');
 assert(!ask(false).T.mutualTown,'off: nobody asked');
});

/* ---- the pool ---- */
test('The siege\'s pool falls by the rounds that go into the magazines; a magazine change does not touch it; War Economy keeps its own',()=>{
 const s=siege(3);const u=s.units.find(v=>v.team===0&&!v.zombie&&v.alive&&v.magazines&&v.magazines.length);const hq=s.hqs[0];
 const size=s.magazineSize(u),M=s.modeState;
 u.magazines=[{rounds:7,size},{rounds:0,size}];u.rounds=3;M.ammo[0]=1000;
 const held=()=>u.magazines.reduce((a,m)=>a+m.rounds,0);
 const h0=held(),p0=M.ammo[0];
 assert(s.resupplyAt(u,hq),'resupplied');
 assert.equal(p0-M.ammo[0],held()-h0,'the pool fell by exactly what went into his pouch');
 assert(u.magazines[0].rounds===size,'the part-used magazine topped up, and paid for');
 const p1=M.ammo[0];s.reloadWeapon(u);assert.equal(M.ammo[0],p1,'a magazine change does not touch the pool');
 /* War Economy: as 6.1 (a magazine's rounds at a change). */
 S.settings={mode:'economy',mapSize:180,environment:'winter'};const e=new S(4);
 const v=e.units.find(x=>x.team===0&&!x.zombie&&x.alive&&x.magazines&&x.magazines.length);
 v.rounds=0;const before=e.modeState.ammo[v.team];e.reloadWeapon(v);
 assert(e.modeState.ammo[v.team]<before,'War Economy\'s pool is charged at a change, as before');
});
test('Over a siege with resupply, the pool falls by the rounds that leave it',()=>{
 /* The claim is the pool's accounting, so the sieges run until one has somebody resupply: with Z4's herds (no waves;
    S.siegeHerdModel) the countryside comes as it hears the garrison, and in about one siege in three nobody has
    emptied his one magazine by four minutes (seeds 5-10 measured at M5). The claim is the pool's, so it runs in the scene
    it was written for, the contact engine off (melee.md §15.8): from Hands 6.4's review a man checks his fire when a
    friend held by one of them is inside where his round could go and goes to him by hand, and in six sieges nobody had
    gone back for more by four minutes (seed 7's man had just emptied his magazine). */
 let calls=0,out=0,fell=0;
 withSwitch(S.meleeModel||{on:false},false,()=>{
 for(const seed of [5,6,7]){
  const s=siege(seed);
  for(const u of s.units)if(u.team===0&&!u.zombie&&u.magazines&&u.magazines.length>1)u.magazines.length=1;   // short, so they go back for more
  const base=s.resupplyAt;
  s.resupplyAt=function(u,p){const a=u.magazines.reduce((x,m)=>x+m.rounds,0),q=this.modeState.ammo[u.team];const r=base.call(this,u,p);
   out+=u.magazines.reduce((x,m)=>x+m.rounds,0)-a;fell+=q-this.modeState.ammo[u.team];if(r)calls++;return r;};
  for(let i=0;i<30*240&&!s.result;i++)s.step(1/30);
  if(calls>=1)break;
 }
 });
 assert(calls>=1,'somebody resupplied ('+calls+')');
 assert.equal(fell,out,'the pool fell by the rounds that went into the magazines');
});

/* ---- 6.1's gunfight drills against the infected ---- */
test('6.1\'s gunfight drills stand aside against the infected; the put-down is said as who it was, or not at all',()=>{
 const {s,men,L}=lane(11);const u=men[0];put(u,L.x,L.y);
 /* The pinned man's drill. */
 const sec={key:u.squad};u.pinned=true;u.suppression=.9;
 assert.equal(s.coverPinned(sec),null,'no "fire onto the gun that has him pinned"');
 /* The stay-down under a burst. */
 u.lastBurstNear=s.time;u.path=[];u.intent='x';s.thinkUnit(u);
 assert(!/shellfire/.test(u.intent||''),'not "down under the shellfire"');
 /* The put-down's line. */
 const lines=[];const log0=s.log;s.log=function(k,t){lines.push(String(k)+' '+String(t||''));return log0.apply(this,arguments);};
 try{
  const z=walker(s,L.x+20,L.y);z.turnedFrom=men[1].id;s.incapacitate(z,true,'brain destroyed');
  const z2=walker(s,L.x+22,L.y);s.incapacitate(z2,true,'brain destroyed');
 }finally{s.log=log0;}
 assert(!lines.some(l=>/^KIA \//.test(l)),'no "KIA /" for one of them');
 assert(lines.some(l=>/one of them now, was put down/.test(l)),'the one who was one of ours, said as him');
 assert.equal(lines.filter(l=>/put down/.test(l)).length,1,'the one nobody knew, not at all');
 /* The siege's posture. */
 const q=siege(6);const P0=q.forcePosture?q.forcePosture.slice():null;let said=0;const lg=q.log;q.log=function(k){if(/POSTURE/.test(k))said++;return lg.apply(this,arguments);};
 try{for(let i=0;i<30*40;i++)q.step(1/30);}finally{q.log=lg;}
 assert.equal(said,0,'no command posture read off a horde');void P0;
 /* Off: the pinned drill runs again (it may find nobody to cover; it is asked). */
 const was=S.infectedDrillsModel.on;S.infectedDrillsModel.on=false;
 try{const lines2=[];const l0=s.log;s.log=function(k){lines2.push(String(k));return l0.apply(this,arguments);};const z3=walker(s,L.x+24,L.y);s.incapacitate(z3,true,'brain destroyed');s.log=l0;
  assert(lines2.some(l=>/^KIA \//.test(l)),'off: "KIA /" as before');}
 finally{S.infectedDrillsModel.on=was;}
});

/* ---- the drawing ---- */
test('The drawing keeps the infected\'s falls and reactions weakly, and drops them with the scene',()=>{
 const src=fs.readFileSync(base+'gl-world.js','utf8');
 assert(/let ZSTATE=new WeakMap\(\),ZREACT=new WeakMap\(\);/.test(src),'weak');
 assert(/let REACTIONS=new WeakMap\(\)/.test(src),'a man\'s reactions too');
 assert(/function resetScene\(\)\{[^}]*ZSTATE=new WeakMap\(\);ZREACT=new WeakMap\(\);REACTIONS=new WeakMap\(\);/.test(src),'dropped with the scene');
});

let failed=0;
for(const [name,f] of tests){
 const t0=Date.now();
 try{f();console.log('PASS '+name+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}
 catch(e){failed++;console.log('FAIL  '+name);console.log('      '+String(e&&e.stack||e).split('\n').slice(0,4).join('\n      '));}
}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exitCode=failed?1:0;
