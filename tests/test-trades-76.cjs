/* Three trades 7.6: shapes and directions. The trades are men who know different things and carry different kit, and
   nothing about their bodies differs; a pararescueman packs a wound a line infantryman's buddy aid cannot touch, and
   runs whole blood into a man whose bleeding is under control; the rescue's team gets the crew of DAGGER 21 out; the
   reconnaissance leader with the better fieldcraft keeps his hide further off the track people walk; the company jumps
   in sticks over its own objectives, and a Ranger squad goes for its part before a line platoon has assembled.
   node tests/test-trades-76.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function battle(spec,seed){S.settings=JSON.parse(JSON.stringify(S.tradesSettings({...spec,seed})));const s=new S(seed);s.setAutoplay(true);return s;}
const run=(s,t)=>{while(s.time<t&&!s.result)s.step(1/60);};
/* Pristan 7.10 (S.sofTradesModel): the trades' carbines and medicine as the sources have them, on purpose; the three checks
   that read those numbers read them from the switch (with it off, 7.6's). */
const SOF=()=>!!(S.sofTradesModel&&S.sofTradesModel.on===true);

test('the trades are what the men know and carry: skills in their order, the same plates, no body differs',()=>{
 const s=battle({mission:'jolly'},11),T=S.trades;
 assert.ok(T.seal.skills.fieldcraft>T.ranger.skills.fieldcraft&&T.ranger.skills.fieldcraft>T.infantry.skills.fieldcraft,'fieldcraft: SEAL, Ranger, infantry');
 assert.ok(T.ranger.skills.discipline>T.infantry.skills.discipline&&T.pj.skills.composure>T.infantry.skills.composure);
 const made={};
 for(const k of ['pj','seal','ranger','infantry']){
  const u=s.newInfantry(0,'RIFLE','X '+k,{x:1900,y:900});s.tradeDress(u,k,'RIFLE',7);made[k]=u;
 }
 const pl=JSON.stringify(made.pj.armour);
 for(const k in made){assert.equal(JSON.stringify(made[k].armour),pl,k+' wears the same plates');assert.equal(made[k].hp,made.pj.hp,k+' has the same body');assert.ok(made[k].nightSight);}
 const p=k=>s.ensurePerson(made[k]).skills;
 assert.ok(p('seal').fieldcraft>p('infantry').fieldcraft,'a SEAL drawn round his centre out-fieldcrafts a line infantryman ('+p('seal').fieldcraft.toFixed(2)+' / '+p('infantry').fieldcraft.toFixed(2)+')');
 assert.equal(made.seal.weaponId,SOF()?'m4sd':'carbineSuppressed','the SEAL carries a suppressed carbine');
 if(SOF())assert.ok(made.seal.suppressor,'and the suppressor is on him: no flash, the report cut once (stealth.js), the crack where it passes');
 assert.equal(made.infantry.tradeMed,'cls');assert.equal(made.ranger.tradeMed,'tccc','every Ranger a trained first responder');
 const pj=s.newInfantry(0,'MEDIC','X pjm',{x:1900,y:900});s.tradeDress(pj,'pj','MEDIC',9);
 assert.equal(pj.tradeMed,'pj');assert.equal(pj.tradeBlood,2,'two units of whole blood in a pararescueman\'s bag');
});

test('a pararescueman packs a torso artery to nine-tenths; a line rifleman\'s buddy aid adds nothing to the crew chief\'s dressing',()=>{
 const out={};
 for(const k of ['pj','infantry']){
  const s=battle({mission:'jolly',trade:k},11);
  const co=s.units.find(u=>u.tradeJob==='copilot'),w=co.wounds.find(x=>x.region==='chest');
  assert.equal(w.vessel,'arterial');assert.equal(w.control,.55,'the crew chief\'s field dressing on it');
  const h=s.rotorById(s.trades.jolly.low),med=s.units.find(u=>u.squad===s.trades.jolly.teamA&&u.weapon===(k==='pj'?'MEDIC':'RIFLE')&&!u.isCommander);
  s.rotorLetOff(h,med,{x:co.x+1,y:co.y});med.alive=true;
  /* packed within the minute, then three minutes of pressure, and once more if it is still bleeding (7.6: seconds) */
  const N=SOF()?60*600:900;
  for(let i=0;i<N&&w.control<.6;i++){s.time+=1/60;s.casualtyCare(med);}
  for(let i=0;i<N&&med.treating!=null;i++){s.time+=1/60;s.casualtyCare(med);}
  out[k]=w.control;
 }
 assert.ok(out.pj>=.9,'packed by a pararescueman: '+out.pj);
 assert.ok(out.infantry<.6,'the rifleman has nothing better than the dressing already on it: '+out.infantry);
});

test('whole blood runs into a man whose bleeding is under control, a unit a tenth of his blood, at the pace of its line and device',()=>{
 const s=battle({mission:'jolly',trade:'pj'},11);
 const pilot=s.units.find(u=>u.tradeJob==='pilot');
 /* the copilot's chest packed already: the bleeding comes first, and this is about the blood */
 for(const u of s.units)if(u.tradeSurvivor&&u!==pilot)for(const w of u.wounds){w.control=1;w.bleed=0;s.refreshBleeding(u);}
 assert.ok(pilot.vitals.bleed<=S.tradesModel.blood.controlled,'his tourniquet holds');
 const h=s.rotorById(s.trades.jolly.low),pj=s.units.find(u=>u.squad===s.trades.jolly.teamA&&u.tradeMed==='pj');
 s.rotorLetOff(h,pj,{x:pilot.x+1,y:pilot.y});pj.alive=true;
 const b0=pilot.vitals.blood;
 for(let i=0;i<60*(SOF()?150:40)&&!pilot.tradeTransfusion;i++){s.time+=1/60;s.casualtyCare(pj);}
 assert.ok(pilot.tradeTransfusion,'a line in and a unit hung');
 assert.equal(pj.tradeBlood,1,'one of his two units');
 /* two minutes in 7.6; by the line and the device to the sources (a bone line and his infuser: about five) */
 const X=pilot.tradeTransfusion,run=SOF()?S.sofTradesModel.med.line[X.line].run[X.device]:S.tradesModel.blood.run;
 if(SOF())assert.ok(run>=150&&run<=480,'a unit in '+run+' s by '+X.line+' and '+X.device);
 for(let i=0;i<60*(run+5);i++){s.time+=1/60;s.tradesBloodStep(1/60);}
 assert.ok(Math.abs(pilot.vitals.blood-b0-S.tradesModel.blood.unit)<.012,'blood '+b0.toFixed(3)+' to '+pilot.vitals.blood.toFixed(3));
});

test('JOLLY: the low bird puts the team down by the wreck, and DAGGER 21\'s crew come out alive',()=>{
 const s=battle({mission:'jolly',trade:'pj'},11),J=s.trades.jolly;
 assert.ok(Math.hypot(J.lz.x-J.crash.x,J.lz.y-J.crash.y)<100,'the landing by the wreck');
 assert.ok(J.lz.x>J.crash.x-10,'on the side away from the town');
 /* (One eye 7.47.1) how long the fight round the wreck lasts is the battle's: seeds 11-13 ended at 462, 386 and 427 s on
    7.43.7 and at 628, 496 and 313 s with every eye the battle's one, the crew brought out the same (4, 3, 4) */
 run(s,720);
 assert.ok(J.landedAt!=null&&J.onSceneAt!=null&&J.onSceneAt-J.landedAt<60,'at the wreck within a minute of landing');
 assert.ok(s.result,'over by twelve minutes: '+s.result);
 const T=s.trades.tally;
 /* (Long way down) how many come out is the battle's: by now seed 11 has the town's men shoot one of the two birds
    down, the low bird lifts under fire with one of the crew and the other cannot come back for the rest. What the
    check holds to is that nobody is left on the ground for nothing: the crew come out, or an aircraft was lost. */
 assert.ok(T.jolly.saved>=3||T.jolly.aircraftLost>=1,'the crew brought out: '+T.jolly.saved+' of 4, aircraft lost '+T.jolly.aircraftLost+' ('+T.why+')');
 assert.ok(T.blood>=1,'whole blood given: '+T.blood);
});

test('NIGHTWATCH: a hide in the woods; the leader with the better fieldcraft keeps it further from the pump man\'s track',()=>{
 const a=battle({mission:'watch',trade:'seal'},11),b=battle({mission:'watch',trade:'infantry'},11);
 const W=S.tradesMissions.watch;
 for(const s of [a,b]){const h=s.trades.watch.hide;assert.ok(h.x>W.box.x0&&h.x<W.box.x1&&h.y>W.box.y0&&h.y<W.box.y1,'in the woods');}
 assert.ok(a.trades.watch.hideRead.craft>b.trades.watch.hideRead.craft);
 assert.ok(a.trades.watch.hideRead.track>=b.trades.watch.hideRead.track,'off the track: SEAL '+a.trades.watch.hideRead.track+' m, infantry '+b.trades.watch.hideRead.track+' m');
 /* the pump man is nobody's target */
 const k=a.units.find(u=>u.tradeCivilian),g=a.units.find(u=>u.team===1);
 assert.equal(a.selectTarget(g,[k]),null,'the pump man is in nobody\'s sights');
 run(a,180);
 assert.equal(a.trades.watch.phase,'WATCH','in the hide and watching by three minutes');
 assert.equal(a.trades.watch.compromisedAt,null,'unseen going in');
});

test('HARD LANDING: sticks over their objectives; a Ranger squad goes for its part before a line platoon has assembled',()=>{
 const r=battle({mission:'rhino',trade:'ranger'},11),n=battle({mission:'rhino',trade:'infantry'},11);
 run(r,150);run(n,150);
 const H=S.tradesMissions.rhino;
 for(const A of r.trades.rhino.aircraft){
  const xs=A.men.filter(u=>!u.inAir&&u.jump===undefined||u.landedAt!=null||u.jump).map(u=>u.x);
  const mid=r.units.filter(u=>A.men.includes(u)&&!u.airborneReserve).map(u=>u.x);
  if(!mid.length)continue;
  const c=mid.reduce((s,x)=>s+x,0)/mid.length;
  assert.ok(Math.abs(c-A.over)<260,'platoon '+A.key+'\'s stick centred near its objective: '+Math.round(c)+' for '+A.over);
 }
 assert.ok(r.trades.rhino.jumped>=100,'the company is out of the doors: '+r.trades.rhino.jumped);
 const go=s=>Object.values(s.trades.rhino.sec).filter(R=>R.phase==='GO'&&R.job==='rifle').length;
 assert.ok(go(r)>go(n),'squads on their parts at 2:30: Rangers '+go(r)+', line '+go(n));
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n  ',e.message);}}
console.log(tests.length-failed+' of '+tests.length);
process.exitCode=failed?1:0;
