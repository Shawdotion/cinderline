/* Fire: ignition, fuel, spread, heat, smoke and going out again. */
const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox',
 'weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft',
 'ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements','trucks','experience','comms','fire-support','ammunition','arsenal',
 'melee','fire'])require('../game/'+f+'.js');
const S=CinderSim.Simulation,{dist}=CinderSim,F=S.fireModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

/* A bare field with whatever buildings the test asks for, and no battle going on around it. */
function lab(seed=311,weather='CLEAR'){
 S.settings={mode:'sandbox',mapSize:120,environment:'barren',fires:'normal'};
 const s=new S(seed);
 s.weather=weather;
 s.fires=[];
 return s;
}
function shed(s,x,y,material='wood',hp=400){
 const o=s.object(x,y,3,3,2.4,material,hp);
 s.rebuildSpatial();
 return o;
}
function run(s,seconds,stop){for(let i=0;i<seconds*30;i++){s.step(1/30);if(stop&&stop())break;}return s;}

test('The materials are ordered: timber catches, masonry rarely, snow never',()=>{
 const M=F.material;
 assert(M.wood.ignite>M.brick.ignite*3,'timber must be in a different class from masonry');
 assert(M.brick.ignite>M.concrete.ignite);
 assert.equal(M.snow.ignite,0);
 assert.equal(M.snow.fuel,0);
 assert(M.wood.fuel>M.concrete.fuel,'there is more to burn in a timber building');
});

test('A shell starts a fire sometimes, and what it hit is what decides it',()=>{
 function rate(material,trials){
  let lit=0;
  for(let i=0;i<trials;i++){
   const s=lab(400+i*7);
   const o=shed(s,60,40,material);
   s.blast({x:o.x,y:o.y,z:1.2,blastScale:2.2,owner:null,team:1});
   if(s.fires.length)lit++;
  }
  return lit/trials;
 }
 const wood=rate('wood',60),brick=rate('brick',60),concrete=rate('concrete',60);
 assert(wood>brick*1.8,'timber ('+(wood*100).toFixed(0)+'%) is not markedly more flammable than brick ('+(brick*100).toFixed(0)+'%)');
 assert(brick>=concrete,'brick should not be harder to light than concrete');
 assert(wood<.75,'a shell should not set a building alight almost every time: '+(wood*100).toFixed(0)+'%');
 assert(brick<.2,'masonry catching '+(brick*100).toFixed(0)+'% of the time is not rare');
});

test('Nothing catches from a grenade, and nothing catches in the open',()=>{
 const s=lab();
 shed(s,60,40,'wood');
 s.blast({x:60,y:40,z:.4,blastScale:.4,owner:null,team:1});
 assert.equal(s.fires.length,0,'a grenade started a building fire');
 const open=lab();
 for(let i=0;i<40;i++)open.blast({x:20+i,y:70,z:.4,blastScale:3,owner:null,team:1});
 assert.equal(open.fires.length,0,'bare ground caught fire');
});

test('A fire takes hold, burns its fuel and goes out',()=>{
 const s=lab();
 const o=shed(s,60,40,'wood',9000);          // strong enough to survive long enough to burn
 const fire=s.startFire(o.x,o.y,o,'test');
 assert(fire,'the fire did not start');
 assert(fire.intensity<.2,'a fire does not begin at full intensity');
 run(s,45);
 const peak=fire.intensity;
 assert(peak>.6,'it never took hold: '+peak.toFixed(2));
 assert(fire.fuel<F.material.wood.fuel*1.3,'it is not consuming anything');
 run(s,600,()=>!s.fires.length);
 assert.equal(s.fires.length,0,'the fire burned for ever');
 assert(s.events.some(e=>e.title==='FIRE OUT'),'nothing reported it going out');
});

test('Fire brings the building down',()=>{
 const s=lab();
 const o=shed(s,60,40,'wood',600);
 s.startFire(o.x,o.y,o,'test');
 run(s,200,()=>o.hp<=0);
 assert(o.hp<=0,'a building burned for three minutes and was structurally unaffected');
});

test('It spreads downwind, and far less readily upwind',()=>{
 /* Measured as how long it takes rather than whether it ever happens: given enough minutes a
    fire with any spread chance at all eventually crosses six metres, so a yes/no test over a
    long window reports "yes" both ways and proves nothing. */
 function timeToSpread(windX,seed){
  const s=lab(seed);
  s.wind={x:windX,y:0,speed:Math.abs(windX),dir:windX>0?0:Math.PI,gust:1};
  const source=shed(s,50,40,'wood',9000);
  const target=shed(s,56,40,'wood',9000);       // six metres east
  const f=s.startFire(source.x,source.y,source,'test');
  f.intensity=.9;                               // already burning hard
  run(s,300,()=>!!target.burning);
  return target.burning?s.time:Infinity;
 }
 const down=[],up=[];
 for(let i=0;i<10;i++){down.push(timeToSpread(6,70+i*13));up.push(timeToSpread(-6,70+i*13));}
 const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
 const caught=a=>a.filter(Number.isFinite).length;
 assert(caught(down)>caught(up)||median(down)<median(up),
  'the wind made no difference: downwind '+caught(down)+'/10 median '+median(down).toFixed(0)+
  's, upwind '+caught(up)+'/10 median '+median(up).toFixed(0)+'s');
 assert(caught(down)>=4,'a timber building six metres downwind of a fire caught only '+caught(down)+' times in 10');
 assert(caught(up)<10,'the wind is doing nothing at all: every upwind building caught');
});

test('Nothing out of range catches, and there is a ceiling on how much can burn at once',()=>{
 const s=lab();
 const source=shed(s,50,40,'wood',9000);
 const far=shed(s,50+F.fire.spreadRange+6,40,'wood',9000);
 const f=s.startFire(source.x,source.y,source,'test');
 f.intensity=1;
 run(s,180);
 assert(!far.burning,'a fire reached across '+(F.fire.spreadRange+6)+' m of open ground');
 assert(s.fires.length<=F.fire.max);
});

test('Standing in a fire burns you, and a casualty who cannot crawl out burns worse',()=>{
 const s=lab();
 s.sandboxApply({kind:'RIFLE',x:40,y:40,team:0,count:5,behavior:'hold'});
 assert(s.units.length>=2,'the lab produced no soldiers to burn');
 const standing=s.units[0],downed=s.units[1];
 const o=shed(s,40,40,'wood',9000);
 const f=s.startFire(o.x,o.y,o,'test');
 f.intensity=1;
 standing.x=41;standing.y=40;
 downed.x=41;downed.y=40;downed.incapacitated=true;downed.alive=false;
 run(s,20);
 assert(downed.wounds.some(w=>w.cause==='burns'),'a casualty lying in a fire was not burned');
 const burn=u=>u.wounds.filter(w=>w.cause==='burns').reduce((t,w)=>t+w.severity,0);
 assert(burn(downed)>burn(standing),'a man who cannot move out of a fire should come off worse');
});

test('Smoke from a fire blocks the view through it',()=>{
 const s=lab();
 const o=shed(s,60,40,'wood',9000);
 const f=s.startFire(o.x,o.y,o,'test');
 f.intensity=1;f.r=3;
 const a={x:48,y:40,z:1},b={x:72,y:40,z:1};
 assert.equal(s.fireBlocksSight(a,b),true,'sight passed straight through a burning building');
 assert.equal(s.fireBlocksSight({x:48,y:20,z:1},{x:72,y:20,z:1}),false,'smoke blocked a line nowhere near it');
});

test('Rain works against it and the setting can switch it off',()=>{
 function lit(weather,setting,trials){
  let count=0;
  for(let i=0;i<trials;i++){
   const s=lab(900+i*11,weather);
   S.settings.fires=setting;
   const o=shed(s,60,40,'wood');
   s.blast({x:o.x,y:o.y,z:1.2,blastScale:2.4,owner:null,team:1});
   if(s.fires.length)count++;
  }
  S.settings.fires='normal';
  return count/trials;
 }
 assert(lit('RAIN','normal',50)<lit('CLEAR','normal',50),'rain did not make it harder to start a fire');
 assert.equal(lit('CLEAR','off',40),0,'fires were switched off and something still caught');
});

test('A long operation with fires in it stays finite and stays bounded',()=>{
 S.settings={squads:4,mode:'skirmish',fires:'frequent'};
 const s=new S(8123);s.setAutoplay(true);
 for(let i=0;i<30*400&&!s.result;i++){
  s.step(1/30);
  assert(s.fires.length<=F.fire.max,'the fire list ran away: '+s.fires.length);
 }
 for(const f of s.fires)assert(Number.isFinite(f.x+f.y+f.intensity+f.fuel),'a fire went non-finite');
 for(const u of s.units)assert(Number.isFinite(u.x+u.y),'a unit went non-finite near a fire');
});

console.log(n+' fire checks passed');
