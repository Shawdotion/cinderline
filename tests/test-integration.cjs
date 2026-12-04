const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
// Use the production script order, not a hand-selected subset of wrappers.
for(const [,file] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(file==='portraits.js')break;
 require('../game/'+file);
}
const S=CinderSim.Simulation,C=globalThis.CinderCampaign;
let count=0;
function test(name,fn){fn();console.log('PASS '+name);count++;}
function make(settings={}){S.settings={mode:'sandbox',environment:'barren',mapSize:120,squads:4,...settings};return new S(741);}
function run(s,seconds){for(let i=0;i<seconds*30&&!s.result;i++)s.step(1/30);}
test('Fortress uses exact garrison and wave settings and can build defenses',()=>{
 const s=make({mode:'fortress',garrison:9,waves:3});
 assert.equal(s.units.filter(u=>u.alive&&u.team===0).length,9);
 assert.equal(s.siege.rules.waves,3);assert.equal(s.vehicles.length,0);
 assert(s.units.some(u=>u.weapon==='ENGINEER'));assert(s.supplies[0]>0);
 s.siege.nextAt=0;run(s,3);assert.equal(s.siege.wave,1);assert(s.units.some(u=>u.team===1));
});
/* A perimeter is held a section to a sector. The raid is sent in from a bearing the garrison does
   not know; the sector it comes at turns to face it from the garrison's own reports, and nobody
   walks round the ring to get there. */
test('Fortress sections keep their sectors and the threatened one faces the raid',()=>{
 const s=make({mode:'fortress',garrison:12,waves:2});s.setAutoplay(true);
 s.siege.nextAt=5;run(s,4);
 /* ...for as long as the ring is the ring it was. A garrison that loses a section in the raid has a smaller ring
    to hold, and re-divides it (since Theatre 5.0's wounds, a section on this seed is shot down inside ten seconds
    of the raid reaching it); from then on it is the new ring that is kept. Only sections still on their feet. */
 const standing=k=>s.units.some(u=>u.squad===k&&u.alive&&!u.incapacitated&&!u.editorRemoved);
 const held=()=>Object.fromEntries(['ALPHA','BRAVO','CHARLIE'].filter(standing).map(k=>[k,s.sectionAI[k]?.task?.objectiveId]));
 const ringOf=()=>s.fortressPositions().map(p=>p.id).join(' ');
 let before=held(),ring=ringOf();
 assert(Object.keys(before).length===3&&Object.values(before).every(Boolean),'a section has no sector: '+JSON.stringify(before));
 let main=null;
 for(let i=0;i<70&&!s.result;i++){
  run(s,1);
  if(ringOf()!==ring){ring=ringOf();before=null;}
  const now=held();
  if(!before){const ids=new Set(ring.split(' '));if(Object.values(now).every(id=>ids.has(id)))before=now;}
  else for(const k in now)if(k in before)assert.equal(now[k],before[k],'sections changed sectors when the raid came in: '+k);
  /* The sector the garrison's own reports put the raid against, and the section holding it. */
  const threatened=s.fortressPositions().find(p=>p.weight>1);
  if(threatened)main=Object.values(s.sectionAI).map(q=>q.task).find(t=>t&&t.objectiveId===threatened.id)||main;
 }
 assert(main,'the garrison never worked out where the raid was coming from');
 const k=s.keep,look=Math.atan2(main.face.y-main.at.y,main.face.x-main.at.x),gap=Math.abs(Math.atan2(Math.sin(look-s.siege.bearing),Math.cos(look-s.siege.bearing)));
 assert(gap<1.1,'the threatened sector faces '+(gap*57).toFixed(0)+' degrees off the raid');
});
/* Trench is its own mode now (mode-trench.js): two dug systems fought for by the length, not a
   wave-defence. The garrison setting is in men and is filled by whole sections; the barrage is the
   real shell model landing on the lengths it was laid on. */
test('Trench is garrisoned by whole sections and its barrage lands where it was laid',()=>{
 const s=make({mode:'trench',garrison:14});
 const blue=s.units.filter(u=>!u.team);
 assert.equal(blue.length,14,'fourteen men is two sections of seven');
 assert.equal(new Set(blue.map(u=>u.squad)).size,2);
 assert(!s.siege,'trench is not a siege any more');assert.equal(s.vehicles.length,0);
 const L=s.trench.lengths.find(x=>x.team===0&&x.line===0);
 s.startBarrage(1,[L],12);
 const before=s.trench.events.length;run(s,8);
 const near=s.trench.events.slice(before).filter(e=>e.team===1&&Math.abs(e.y-L.y)<12&&e.x>L.x0-12&&e.x<L.x1+12);
 assert(near.length>=2,'only '+near.length+' shells landed on the length under the barrage');
});
test('Survival honors starting soldiers and prohibits replacement troops',()=>{
 const s=make({mode:'survival',survivors:5,waves:4});
 assert.equal(s.units.filter(u=>u.team===0).length,5);assert.equal(s.modeState.maxWaves,4);
 s.modeState.credits[0]=9999;assert.match(s.purchase(0,'rifles'),/No reinforcements/);
 assert.equal(s.purchase(0,'ammo'),null);
 const full=make({mode:'survival',squads:3,survivors:24,compactLayout:'farmhouse'});
 assert.equal(full.units.filter(u=>!u.team).length,24);
 assert(full.hqs[0].x<full.map.w&&full.hqs[0].y<full.map.h);
});
test('Opposing sandbox tanks acquire and fire on each other',()=>{
 const s=make();s.sandboxApply({kind:'tank',x:35,y:40,team:0});s.sandboxApply({kind:'tank',x:65,y:40,team:1,rotation:180});
 run(s,30);assert(s.stats.shots>0,'tanks never fired');assert(s.vehicles.some(v=>v.rounds+Object.values(v.ammo).reduce((n,a)=>n+a,0)<42));
});
test('Empty armor cannot conjure ammunition and draws down a delivered cache',()=>{
 const s=make();s.sandboxApply({kind:'tank',x:35,y:40,team:0});const v=s.vehicles[0];
 const w=s.ensureWeapon(v);for(const k in v.ammo)v.ammo[k]=0;v.rounds=0;v.reserveRounds=0;v.path=[];v.seen=[];
 s.rearmArmor(5);assert.equal(v.reserveRounds,0);
 s.dropCache(0,v,100);s.rearmArmor(5);assert.equal(v.reserveRounds,1);assert.equal(s.ammoCaches[0].rounds,75);
 assert(Object.values(w.natures).every(n=>n.rounds>0));
});
test('Campaign cannot field nonexistent vehicles or captured soldiers',()=>{
 const c=C.newCampaign({seed:14,strength:16,vehicles:0});c.roster[0].state='CAPTURED';
 const s=make({...C.operationSettings(c),campaignState:c});
 assert.equal(s.vehicles.filter(v=>!v.team).length,0);
 assert.equal(s.campaign.fielded.length,15);assert(!s.campaign.fielded.some(e=>e.id===c.roster[0].id));
 assert.equal(s.units.filter(u=>u.dead).length,0,'unfilled roster slots are not casualties');
 /* The support package a campaign hands its operation now follows that campaign's theatre
    fortune — a forsaken formation genuinely has no guns — so assert the FLOW rather than a
    particular asset: whatever package the campaign asked for is the one the battle got. */
 const want=C.operationSettings(c).fireSupport;
 const pack=S.supportPackages[want];
 assert(pack,'the campaign asked for a support package that does not exist: '+want);
 assert.deepEqual(Object.keys(s.support[0].available).sort(),[...pack].sort(),
  'the battle was given a different allocation from the one the campaign asked for');
 for(const kind of pack)assert(s.support[0].available[kind]>0,kind+' was allocated nothing');
 const unit=s.units[s.campaign.fielded[0].unit];unit.prisoner=true;unit.alive=false;
 assert.equal(s.campaignOutcome().soldiers[0].state,'CAPTURED');
});
test('Wounded soldiers miss subsequent operations; captured soldiers remain unavailable',()=>{
 const c=C.newCampaign({seed:22,strength:40});const id=c.roster[0].id;
 /* The rule, not the war: with their intelligence blind they cannot send a night raid into the
    harbour, which would otherwise kill whoever it finds there — including the man we are
    watching recover — whenever the random stream happened to point it at him. */
 C.opforOf(c).intel=0;
 C.applyOutcome(c,{result:'DRAW',soldiers:[{id,state:'WOUNDED',severity:'light'},{id:c.roster[1].id,state:'CAPTURED'}]});
 assert.equal(c.roster[0].state,'WOUNDED');assert.equal(c.roster[1].state,'CAPTURED');
 // A light casualty now misses two operations, not one: recovery figures were lengthened when
 // the campaign was made harsher. What is asserted is the rule, not the number of the day.
 C.applyOutcome(c,{result:'DRAW',soldiers:[]});assert.equal(c.roster[0].state,'WOUNDED');
 for(let i=0;i<C.RULES.recovery.light;i++)C.applyOutcome(c,{result:'DRAW',soldiers:[]});
 assert.equal(c.roster[0].state,'FIT');assert.equal(c.roster[1].state,'CAPTURED');
});
test('Kills count final deaths once, including later deaths from wounds',()=>{
 const s=make();s.sandboxApply({kind:'RIFLE',x:30,y:30,team:0});s.sandboxApply({kind:'RIFLE',x:40,y:30,team:1});
 const [a,b]=s.units;s.addWound(b,'legs',.1,'bullet',100,a.id);assert.equal(a.kills||0,0);
 s.incapacitate(b,true,'blood loss');assert.equal(a.kills,1);s.incapacitate(b,true,'again');assert.equal(a.kills,1);
});
test('Support death attribution preserves air and artillery categories',()=>{
 const s=make();s.sandboxApply({kind:'RIFLE',x:40,y:30,team:1});const u=s.units[0];
 s.damageSource={team:0,kind:'air',owner:null};s.addWound(u,'brain',2,'blast',5000,null);s.damageSource=null;
 assert(u.dead);assert.equal(s.battleLedger.support.air,1);
});
test('Cornered soldiers can surrender without joining the enemy order of battle',()=>{
 const s=make();s.sandboxApply({kind:'RIFLE',x:40,y:30,team:1});s.sandboxApply({kind:'RIFLE',x:44,y:30,team:0});s.sandboxApply({kind:'RIFLE',x:40,y:34,team:0});
 s.aftermath={winner:0,loser:1};const u=s.units[0];s.ensurePerson(u).traits.composure=.3;
 s.resolveCornered();assert(u.prisoner);assert.equal(u.team,1);assert.equal(u.custody,0);assert(!u.alive);
});
test('A siege result enters aftermath once and cannot spawn further waves',()=>{
 const s=make({mode:'fortress',garrison:6,waves:1});s.result='VICTORY';s.endReason='Test objective held';s.beginAftermath();
 const wave=s.siege.wave;run(s,10);assert.equal(s.siege.wave,wave);assert(s.aftermath);assert.equal(s.decided.result,'VICTORY');
 run(s,460);assert(s.aftermath.done,'aftermath never finished');assert.equal(s.result,'VICTORY');
});
test('Aftermath rendering draws evacuation state without mutating the simulation',()=>{
 const vm=require('node:vm'),s=make({mode:'fortress',garrison:6});s.result='VICTORY';s.beginAftermath();s.launchCasevacHelicopter();
 const before=JSON.stringify(s.aftermath),draws=[];let depth=0;
 const context={sim:s,appendTacticalEntries:()=>{},project:(x,y,z=0)=>({x,y:y-z}),scale:()=>2,visible:()=>true,
  ring:()=>draws.push('lz'),label:()=>{},plane:()=>{},box:()=>draws.push('airframe'),line:()=>{},
  ctx:{save:()=>depth++,restore:()=>depth--,fillText:()=>draws.push('label')}};
 vm.createContext(context);vm.runInContext(fs.readFileSync(GAME+'/aftermath-fx.js','utf8'),context);
 const entries=[];context.appendTacticalEntries(entries);entries.forEach(e=>e.draw());
 assert(draws.includes('airframe'));assert(draws.includes('lz'));assert.equal(depth,0);assert.equal(JSON.stringify(s.aftermath),before);
});
console.log(count+' integration checks passed');
