/* Minds 5.2 — each man his own dice, a gunner who looks round like a man, and thinking that takes time.

   Shape and direction, not golden numbers: that a battle still replays the same from the same seed; that what a
   man draws comes from dice of his own and moves nobody else's; that a hatch gunner looks round two or three times
   a second, not thirty; that working something out takes longer for a man who is worse at it, frightened, under
   fire or worn out; that a section with no route to carry on along goes firm while its leader reads the ground,
   and then goes; that a company's plan goes out when its commander has made it, not when he started, and that the
   plan made before the battle goes out at once; and that a leader who reads ground well takes a way across it the
   enemy sees less of. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function battle(mode,seed,squads=4,mapSize=180,extra){
 S.settings={mode,squads,mapSize,environment:'winter',...(extra||{})};
 const sim=new S(seed);if(sim.setAutoplay)sim.setAutoplay(true);return sim;
}
function run(sim,secs){const end=sim.time+secs;while(sim.time<end&&!sim.result)sim.step(1/30);}

/* ---- the dice ------------------------------------------------------------------------------------------- */

test('A battle still replays the same from the same seed',()=>{
 const a=battle('skirmish',404,4,180,{armour:'full',transport:'full'}),b=battle('skirmish',404,4,180,{armour:'full',transport:'full'});
 run(a,45);run(b,45);
 assert.equal(a.seed,b.seed,'the battle\'s own dice');
 assert.equal(a.stats.shots,b.stats.shots);
 assert.deepEqual(a.units.map(u=>[u.x,u.y,u.hp]),b.units.map(u=>[u.x,u.y,u.hp]));
});

test('What a man draws comes from his own dice, and moves neither the battle\'s nor anybody else\'s',()=>{
 const sim=battle('battle',7);
 const [u,v]=sim.units.filter(x=>!x.vehicle);
 const battleBefore=sim.seed,vBefore=sim.diceOf(v).s;
 const fresh=new S(7);const expected=(()=>{fresh._dice=fresh.diceOf(fresh.units.find(x=>x.id===u.id));const r=[fresh.random(),fresh.random(),fresh.random()];fresh._dice=null;return r;})();
 sim._dice=sim.diceOf(u);
 const got=[sim.random(),sim.random(),sim.random()];
 sim._dice=null;
 assert.deepEqual(got,expected,'the same man draws the same numbers whatever else has happened');
 assert.equal(sim.seed,battleBefore,'the battle\'s dice did not move');
 assert.equal(sim.diceOf(v).s,vBefore,'another man\'s dice did not move');
 assert.notEqual(sim.diceOf(u).s,sim.diceOf(v).s,'two men do not share dice');
 /* In a battle most of what is drawn is drawn by somebody. */
 const orig=P.random;let mine=0,all=0;
 P.random=function(){all++;if(this._dice)mine++;return orig.call(this);};
 try{run(sim,40);}finally{P.random=orig;}
 assert(mine/all>.6,'only '+Math.round(100*mine/all)+'% of the draws were a man\'s own');
});

/* ---- the gunner in the hatch -------------------------------------------------------------------------- */

test('A gunner in a hatch looks round two or three times a second, the rate a man does',()=>{
 /* (the chassis 7.27) on the ground as this was written: with the made roads graded (S.roadBeds) the lines of sight near
    them change, and on seed 404 the tank's gunner is kept down from 5 s to 25 s, looking round once in that time
    (design-work/chassis/main/looks.cjs); a man up in his hatch is what is tested */
 const RB=S.roadBeds,rbWas=RB&&RB.on;if(RB)RB.on=false;
 const orig=P.perceive,looks=new Map();let sim;
 try{
  sim=battle('skirmish',404,6,240,{armour:'full',transport:'full'});
  P.perceive=function(u){if(typeof u.id==='string'&&u.id.includes(':mount:'))looks.set(u.id,(looks.get(u.id)||0)+1);return orig.call(this,u);};
  run(sim,30);
 }finally{P.perceive=orig;if(RB)RB.on=rbWas;}
 const exposed=sim.vehicles.flatMap(v=>v.mounts||[]).filter(m=>m.exposed&&looks.has(m.id));
 assert(exposed.length,'no hatch gunner looked at anything');
 for(const m of exposed){const r=looks.get(m.id)/30;assert(r>1.5&&r<3.5,m.id+' looked round '+r.toFixed(1)+' times a second');}
});

/* ---- thinking ---------------------------------------------------------------------------------------------- */

test('Working something out takes longer for a man who is worse at it, frightened, under fire or worn out',()=>{
 const sim=battle('battle',11);
 const u=sim.units.find(x=>!x.vehicle);
 const p=sim.ensurePerson(u);
 const calm=()=>{p.skills.fieldcraft=.5;p.stress=0;u.suppression=0;u.fatigue=0;};
 calm();const mid=sim.thinkingTime(u,'route',150);
 p.skills.fieldcraft=.9;const good=sim.thinkingTime(u,'route',150);
 p.skills.fieldcraft=.1;const poor=sim.thinkingTime(u,'route',150);
 calm();p.stress=.9;const scared=sim.thinkingTime(u,'route',150);
 calm();u.suppression=1;const shot=sim.thinkingTime(u,'route',150);
 calm();u.fatigue=1;const tired=sim.thinkingTime(u,'route',150);
 calm();const longer=sim.thinkingTime(u,'route',400);
 assert(good<mid&&mid<poor,'skill: '+[good,mid,poor].map(x=>x.toFixed(2)).join(' < '));
 assert(scared>mid&&shot>mid&&tired>mid,'state: '+[scared,shot,tired].map(x=>x.toFixed(2)).join(', ')+' against '+mid.toFixed(2));
 assert(longer>mid,'a longer move takes longer to read');
 assert(mid>3&&mid<8,'a 150 m route takes an ordinary man '+mid.toFixed(2)+' s');
});

test('A section with no route to carry on along goes firm while its leader reads the ground, and then goes',()=>{
 const sim=battle('battle',404,8,240);
 const seenFirm=new Map();let firmSlots=0,firmChecked=0;
 for(let i=0;i<30*150&&!sim.result;i++){
  sim.step(1/30);
  for(const k in sim.sectionAI){const sec=sim.sectionAI[k],r=sec.reading;
   if(r&&r.halted){if(!seenFirm.has(r))seenFirm.set(r,{sec,until:r.due});
    if(i%15===0){const men=sim.units.filter(u=>u.alive&&u.squad===k&&u.slot);for(const u of men){firmChecked++;if(u.slot.posture==='fire'&&dist(u,u.slot)<1)firmSlots++;}}}}
 }
 assert(seenFirm.size>3,'only '+seenFirm.size+' halts to read the ground in two and a half minutes');
 assert(firmSlots/Math.max(1,firmChecked)>.8,'men were not firm where they stood while their leader read: '+firmSlots+' of '+firmChecked);
 /* Every halt ended: the reading came, and the section had its route. */
 for(const [r,h] of seenFirm)assert(sim.time>h.until+1?h.sec.reading!==r:true,'a section was still halted on a reading that was due');
});

test('A company\'s plan goes out when its commander has made it; the plan made before the battle goes out at once',()=>{
 const sim=battle('battle',91,6,240);
 /* The first plan: at once. */
 run(sim,1/30);
 const co=sim.companyNode(0);
 assert(co.issued&&Object.keys(co.issued).length,'the opening plan did not go out at once');
 /* A later one waits for its thinking. */
 let watched=null;
 for(let i=0;i<30*120&&!watched;i++){sim.step(1/30);if(co.thinking&&co.thinking.due>sim.time+.2)watched={th:co.thinking,issued:JSON.stringify(Object.keys(co.issued).map(k=>co.issued[k].id))};}
 assert(watched,'the commander never had a plan in hand');
 assert(watched.th.due-watched.th.from>.5,'the plan took no time to make');
 while(sim.time<watched.th.due-1/30)sim.step(1/30);
 assert.equal(co.thinking,watched.th,'the plan was dropped or replaced before it was finished');
 run(sim,.2);
 assert.notEqual(co.thinking,watched.th,'the plan was still in hand after it was due');
});

test('A leader who reads ground well takes a way across it the enemy sees less of',()=>{
 const sim=battle('battle',404,8,240);
 run(sim,90);
 const team=[0,1].find(t=>sim.groundActive&&sim.groundActive(t));
 assert(team!==undefined,'neither side knew of anybody after a minute and a half');
 const ours=sim.units.filter(u=>u.alive&&u.team===team&&!u.vehicle);
 /* Both readers on the same, fully worked-out ground: the field's per-step budget of sight lines would otherwise
    leave the second route of a step partly estimated. */
 const G=S.groundModel,budget=G.budget;G.budget=1e9;
 let poorSeen=0,goodSeen=0,pairs=0;
 try{
 for(let i=0;i<ours.length&&pairs<12;i+=3){
  const from={x:ours[i].x,y:ours[i].y},to={x:sim.map.w-from.x,y:sim.map.h*.5+(from.y-sim.map.h*.5)*.3};
  sim._groundWeight=S.groundModel.weight*S.mindsModel.exposure.worst;const a=sim.groundPath(team,from,to);
  sim._groundWeight=S.groundModel.weight*S.mindsModel.exposure.best;const b=sim.groundPath(team,from,to);
  sim._groundWeight=undefined;
  if(!a||!b)continue;
  poorSeen+=a.exposure;goodSeen+=b.exposure;pairs++;
 }
 }finally{G.budget=budget;}
 assert(pairs>=4,'too few routes to compare');
 assert(goodSeen<=poorSeen,'the good reader\'s routes were seen more: '+goodSeen.toFixed(0)+' against '+poorSeen.toFixed(0));
 console.log('  exposure along '+pairs+' routes: the poor reader '+poorSeen.toFixed(0)+', the good reader '+goodSeen.toFixed(0));
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Minds 5.2 checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
