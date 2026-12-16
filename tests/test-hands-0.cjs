/* hands-0, the integrator's gate (melee.md §15.1, §15.12; MELEE-M1A-REVISED.md). Few checks, seconds:
   - the melee switches: four tables, on, in S.livingSwitches; every contract stub loads and is where index.html says;
   - body.js's Plan is a minimum-jerk quintic: it starts where it is told and comes to rest at its end;
   - seam 1: a placed blow (P.woundWith) names the vessel, the site, the side and the bone, draws nothing from the
     battle's stream for them, and leaves its mechanism on the wound; the context is gone after the call;
   - seam 2: a part the grapple names (u.bitePart) is the part bitten, read once and cleared.
   That the tree is 6.3.4 to the bit with the switches off, and with them on, is proofall's (the gate's proof).
   node tests/test-hands-0.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
const order=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const tests=[];const test=(name,f)=>tests.push([name,f]);

test('The switches and the contracts: four tables on, listed, every stub loaded in its place',()=>{
 /* (the list as it stands at Harness 6.8: M1's four, then each edition's, in load order) */
 assert.deepEqual(S.meleeSwitches,['menBalanceModel','meleeModel','meleeSoundModel','meleePoseModel','meleeHandsModel','meleeFairModel','meleeArcGroundModel',
  'raiseReleaseModel','meleeLetComeModel','meleeSteelModel','meleeRoomModel','meleeBreathModel','harnessModel','harnessPiecesModel','harnessDamageModel',
  'harnessFitModel','meleeCompFixModel','visorModel','harnessRiseModel','wrestleModel','plateTouchModel','fleshModel','zFight','duelFairModel','holdModel','holdWayOutModel','householdModel']);
 for(const k of S.meleeSwitches){assert(S.livingSwitches.includes(k),k+' in livingSwitches');assert.equal(S[k].on,true,k+' on');}
 for(const k of ['bodyIntent','bodyImpulse','manBalance','manImpulse','meleeDerive','meleePairs','meleeEngage','meleeSceneOf',
  'woundWith','grip','gripsOn','stripGrip','releaseGrips','weaponGrab','heldWeaponOf','meleeSound','goQuiet','meleeEvent',
  'meleeScenes','duelYardSetup'])assert.equal(typeof P[k],'function','P.'+k);
 for(const k of ['Plan','bodyChannels','cqcJoints','meleeObjects','meleeObjectFields','holsters','meleeRungs','meleeNarrate','bitePartRegion'])assert(S[k],'S.'+k);
 const at=f=>{const i=order.indexOf(f);assert(i>=0,f+' in index.html');return i;};
 assert(at('men-balance.js')>at('locomotion.js')&&at('men-balance.js')>at('explosions.js'));
 for(const f of ['melee-arms.js','melee-contact.js','grapple.js','melee-sound.js','melee-mind.js','melee-log.js','duel-yard.js'])
  assert(at(f)>at('bring-in.js')&&at(f)>at('z-store.js')&&at(f)>at('melee.js')&&at(f)<at('mission-firstnight.js')&&at(f)<at('step-frame.js'),f);
 for(const f of ['melee-figure.js','melee-pose.js'])assert(at(f)>at('portraits.js')&&at(f)>at('z-draw.js'),f);
 assert(at('melee-pose.js')>at('melee-figure.js'));
});

test('The Plan: minimum jerk, from where it is told to rest at its end',()=>{
 const p=new S.Plan(.2,0,0,1.4,.3),a=p.at(0),m=p.at(.15),e=p.at(.3),late=p.at(1);
 assert(Math.abs(a.x-.2)<1e-12&&Math.abs(a.v)<1e-12);
 assert(Math.abs(m.x-.8)<1e-12,'symmetric: half way at half time');
 assert(Math.abs(m.v-1.875*1.2/.3)<1e-9,'the peak speed of a minimum-jerk reach, 15/8 of the mean');
 assert(Math.abs(e.x-1.4)<1e-12&&Math.abs(e.v)<1e-9&&Math.abs(e.a)<1e-6&&late.x===1.4&&late.v===0);
 const q=new S.Plan(0,3,-20,1,.4),q0=q.at(0);
 assert(Math.abs(q0.v-3)<1e-12&&Math.abs(q0.a+20)<1e-9,'it starts from a moving joint');
 assert(S.bodyChannels.register('test-thrust',{tauMax:60,inertia:.4}).tauMax===60&&S.bodyChannels.get('test-thrust'));
});

function lab(seed){
 S.settings={mode:'survival',mapSize:180,environment:'winter'};
 const s=new S(seed);s.setAutoplay(true);s.modeState.nextWave=1e9;s.hordeTuning={trickleAt:1e9,startedAt:0};
 for(const u of s.units)if(!u.zombie){u.think=1e9;u.roe='hold';u.roeOrder='hold';u.path=[];}
 s.step(1/30);return s;
}

test('Seam 1: a placed blow names its vessel, site, side and bone, and draws nothing from the battle\'s stream for them',()=>{
 const s=lab(3),men=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie);
 const rnd=s.random;let draws=0;s.random=function(){draws++;return rnd.apply(this,arguments);};
 const u=men[0],k=u.wounds.length;
 s.woundWith(u,{site:'forearm',side:'L',bone:true,vessel:'arterial',mech:'cut',part:'lEl',depth:.02,force:900,energy:60,obj:'machete'},'arms',.4,'melee',60,null);
 const w=u.wounds[k];
 assert(w,'a wound');assert.equal(w.vessel,'arterial');assert.equal(w.site,'forearm');assert.equal(w.side,'L');
 assert.equal(w.mech,'cut');assert.equal(w.obj,'machete');assert.equal(w.depth,.02);
 assert(s.injuryOf(u).bones.some(b=>b.site==='forearm'&&b.side==='L'),'the forearm broken where the blow said');
 assert.equal(draws,0,'no draw from the battle\'s stream');
 assert.equal(s._woundCtx,null,'the context is cleared');
 const v=men[1],k2=v.wounds.length;
 s.woundWith(v,{site:'upper arm',side:'R',bone:false,vessel:'venous',mech:'blunt'},'arms',.6,'melee',300,null);
 assert.equal(v.wounds[k2].vessel,'venous');assert(!s.injuryOf(v).bones.length,'no break when the blow said none');
 s.random=rnd;
});

test('Seam 2: the part the grapple names is the part bitten, read once',()=>{
 const s=lab(23),z=s.newInfantry(1,'RIFLE','HORDE',{x:5,y:5});
 z.zombie='walker';const T=S.zombieTypes.walker;z.zhp=T.hp;z.zhpMax=T.hp;z.hp=100;z.think=1e9;
 const u=s.units.find(x=>x.team===0&&x.alive&&!x.zombie);
 for(const [part,region] of [['neck','brain'],['hand','arms'],['upper','arms'],['face','brain']]){
  u.bitePart=part;s.addWound(u,region,.005,'blade',0,z.id);
  assert.equal(u.lastBite&&u.lastBite.part,part,part);assert.equal(u.bitePart,null,'cleared');
  if(u.dead||!u.alive){u.dead=false;u.alive=true;u.incapacitated=false;}
 }
 const seen=new Set();for(let i=0;i<30;i++){s.addWound(u,'arms',.001,'blade',0,z.id);seen.add(u.lastBite.part);if(!u.alive){u.dead=false;u.alive=true;u.incapacitated=false;}}
 assert(seen.size>=2,'without a hint, still drawn from the table ('+[...seen]+')');
});

for(const [name,f] of tests){const t0=Date.now();f();n++;console.log('ok '+name+' ('+(Date.now()-t0)+' ms)');}
console.log(n+' passed');
