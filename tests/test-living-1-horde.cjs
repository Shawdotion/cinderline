/* Living 1 (B) — the horde and its minds: the county beyond the edge, each infected's own mind, one level function, the
   siege's defects, the step that follows the load (LIVING-PLAN §3, §8.6 B).

   Shape and direction, several seeds, majorities, never golden numbers. The county's kernel is exercised on its own where
   the question is about the county (what draws more, what stops the flow), so those checks are quick and exact about
   their inputs; the battles are short and shared between the checks that read them. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype;
const tests=[];let n=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const SW=['soundLevelModel','infectedMindModel','hordeCountyModel','siegeHordeModel','adaptiveStepModel','lzInfectedModel','walkOutModel'];
function switches(v){for(const k of SW)if(S[k])S[k].on=v;}
function outbreak(mission,men,seed,tod){
 const M=S.outbreakModel.missions[mission];men=men||M.men[2];
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission,men},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:tod||M.tod,
  weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,
  compactLayout:'',landingPrep:{},factions:['coalition','federation']};
 const s=new S(seed);s.setAutoplay(true);return s;
}
function siege(seed,survivors){
 S.settings={aiProfile:'tactical',mode:'survival',scenario:'none',squads:4,mapSize:240,timeOfDay:'day',weather:'seeded',lighting:'natural',
  environment:'barren',survivors:survivors||6,waves:10,biome:'auto',country:'auto',armour:'auto',transport:'seeded',fireSupport:'none',
  obstacles:'none',drones:1,factions:['coalition','federation']};
 const s=new S(seed);s.setAutoplay(true);return s;
}
const run=(s,secs,every)=>{const end=s.time+secs;let k=0;while(s.time<end-1e-9&&!s.result){s.step(1/30);if(every&&++k%30===0)every(s);}return s;};
const ON=S.countyStates.ON,HELD=S.countyStates.HELD;

/* ---- the county's kernel: a battle set up, then its county stepped second by second on sounds of our making -------- */
/* Rows that came to the edge in `secs` seconds, with `fire(T)` the sounds of second T (battle metres). */
function countyRun(s,secs,fire){
 const C=s.county;let came=0;const t0=Math.floor(s.time)+1;const perSec=[];
 for(let T=t0;T<t0+secs;T++){
  s.time=T;
  const before=C.stats?0:0;
  const inputs=(fire(T-t0)||[]).map(e=>({x:e.x+C.ox,y:e.y+C.oy,L1:e.L1,indoor:0,kind:e.kind||'rifle'}));
  const out=s.countyStep(C,T,inputs);
  const k=out.filter(o=>o.kind==='enter').length;
  /* The first time a row asks in counts; a held row asks again every second. */
  let fresh=0;for(const o of out){if(o.kind!=='enter')continue;if(!C._asked)C._asked=new Set();if(!C._asked.has(o.id)){C._asked.add(o.id);fresh++;}}
  came+=fresh;perSec.push(fresh);
 }
 return{came,perSec};
}
const shots=(x,y,perSecond,L1,kind)=>Array.from({length:perSecond},()=>({x,y,L1,kind}));

test('Steady fire draws more of the county than suppressed fire, the night more than the day, a firefight more than a few rifles',()=>{
 switches(true);
 const res=[];
 for(const seed of [1,2,3]){
  const day=outbreak('hold',20,seed,'day'),c=day.outbreak.relay;
  const loud=countyRun(day,240,T=>T<180?shots(c.x,c.y,2,144):[]).came;
  const q=outbreak('hold',20,seed,'day');
  const quiet=countyRun(q,240,T=>T<180?shots(c.x,c.y,2,120,'suppressed'):[]).came;
  const nightS=outbreak('hold',20,seed,'night');
  const night=countyRun(nightS,240,T=>T<180?shots(c.x,c.y,2,144):[]).came;
  /* A perimeter of 120 firing round the square, against one of 40: the same rifles, more of them at once in more places. */
  /* Over a quarter of an hour of it: what is near comes either way; what is further off comes only to the bigger. */
  const big=outbreak('hold',20,seed,'day');
  const many=countyRun(big,900,T=>[...shots(c.x,c.y,6,144),...shots(c.x+40,c.y,6,144),...shots(c.x,c.y+40,6,144),...shots(c.x-40,c.y,6,144)]).came;
  const few=countyRun(outbreak('hold',20,seed,'day'),900,T=>[...shots(c.x,c.y,1,144),...shots(c.x+40,c.y,1,144)]).came;
  res.push({seed,loud,quiet,night,many,few});
 }
 console.log('  arrivals (4 min; the firefights 15 min):',JSON.stringify(res));
 assert(res.filter(r=>r.loud>r.quiet).length>=2,'suppressed fire drew as many: '+JSON.stringify(res));
 assert(res.filter(r=>r.night>r.loud).length>=2,'the night drew no more than the day: '+JSON.stringify(res));
 assert(res.filter(r=>r.many>r.few*1.1).length>=2,'the bigger firefight drew no more: '+JSON.stringify(res));
});

test('A lull stops the flow: arrivals stop growing within about ninety seconds of the last shot',()=>{
 switches(true);
 const res=[];
 for(const seed of [1,2]){
  const s=outbreak('hold',20,seed,'day'),c=s.outbreak.relay;
  const r=countyRun(s,420,T=>T<120?shots(c.x,c.y,3,144):[]);
  const late=r.perSec.slice(120+100).reduce((a,b)=>a+b,0),during=r.perSec.slice(0,120).reduce((a,b)=>a+b,0)+r.perSec.slice(120,220).reduce((a,b)=>a+b,0);
  res.push({seed,during,late});
 }
 console.log('  came during and up to 100 s after / later:',JSON.stringify(res));
 assert(res.every(r=>r.during>0),'nothing came at all: '+JSON.stringify(res));
 assert(res.every(r=>r.late<=r.during*.05),'they went on coming long after the lull: '+JSON.stringify(res));
});

/* ---- a short relay, shared: conservation, the hold, formation, causes ------------------------------------------ */
let relay=null;const RELAY=150;   // s: long enough for the waves (with the county off) to have begun
function sharedRelay(){
 if(relay)return relay;
 switches(true);
 const s=outbreak('hold',20,2);
 const R={s,bad:[],seconds:0,holdSeen:0,men:s.units.filter(u=>u.team===0&&!u.zombie&&u.alive&&!u.editorRemoved).length};
 run(s,RELAY,sim=>{
  const C=sim.county;if(!C)return;
  R.seconds++;
  /* Every infected in exactly one place: an ON row is a live unit that names it, and every live infected unit is a row ON. */
  const live=sim.infectedAll().filter(u=>u.zombie&&u.alive&&!u.editorRemoved);
  let on=0;for(let i=0;i<C.n;i++)if(C.state[i]===ON)on++;
  for(const u of live)if(u.zrow==null||C.state[u.zrow]!==ON||C.unit[u.zrow]!==u.id)R.bad.push({t:Math.round(sim.time),id:u.id,row:u.zrow});
  if(on!==live.length)R.bad.push({t:Math.round(sim.time),on,live:live.length});
  let held=0;for(let i=0;i<C.n;i++)if(C.state[i]===HELD)held++;if(held)R.holdSeen++;
 });
 return relay=R;
}

test('Every infected is in exactly one place every second; the edge hold is logged whenever there is one',()=>{
 const R=sharedRelay(),C=R.s.county;
 assert(C&&C.n>1000,'no county beyond the edge');
 assert.equal(R.bad.length,0,'rows and units disagree: '+JSON.stringify(R.bad.slice(0,5)));
 /* Each second the hold had anybody in it is in the hold's log (its last second may still be to come). */
 assert(C.holdLog.length>=R.holdSeen-1,'held seconds '+R.holdSeen+', logged '+C.holdLog.length);
 assert(C.stats.entered>0,'nothing came in from the county in '+RELAY+' s of a relay');
 console.log('  rows '+C.n+', came in '+C.stats.entered+', held peak '+C.stats.heldPeak+', seconds held '+C.stats.heldSeconds);
});

test('A horde reaching the edge has a formation history',()=>{
 const C=sharedRelay().s.county;
 const made=new Set(C.log.filter(e=>e.kind==='form'||e.kind==='split').map(e=>e.cluster));
 const entries=C.entries;
 const withCluster=entries.filter(e=>e.cluster>0);
 assert(entries.length>0,'nothing entered');
 assert(withCluster.length>=entries.length*.5,'most came in with no cluster: '+withCluster.length+' of '+entries.length);
 const orphans=withCluster.filter(e=>!made.has(e.cluster));
 assert.equal(orphans.length,0,'clusters at the edge with no history: '+JSON.stringify(orphans.slice(0,3)));
 const kinds={};for(const e of C.log)kinds[e.kind]=(kinds[e.kind]||0)+1;
 console.log('  the county\'s log: '+JSON.stringify(kinds));
});

test('No telepathy: every target was set by something the infected itself sensed, and the shared field is gone',()=>{
 const R=sharedRelay(),s=R.s,M=S.infectedMindModel;
 const allowed=/^(sound:|sight$|follow$|half-seen$|nest$|county$)/;
 for(const c of Object.keys(M.stats.causes))assert(allowed.test(c),'a target set by '+c);
 for(const u of s.infectedAll())if(u.zombie&&u.zs&&u.zs.cause)assert(allowed.test(u.zs.cause),'infected '+u.id+' going to a target set by '+u.zs.cause);
 assert(M.stats.causes['sight']>0&&Object.keys(M.stats.causes).some(c=>c.startsWith('sound:')),'nothing heard or seen: '+JSON.stringify(M.stats.causes));
 /* The field of what the horde had found out is not built, and nothing is put on its list. */
 assert.equal(s.outbreak.known.length,0,'the shared list was written to');
 /* Static: the minds read neither the list nor the field, and the men's and the people's reads are their own. */
 const mind=P.mindThinkInfected.toString()+P.mindPrey.toString()+P.mindWalk.toString();
 for(const leak of ['known','hordeGradient','outbreakField'])assert(!mind.includes(leak),'the mind reads '+leak);
 assert(!/zs\.(mode|looking|aware|target)/.test(P.quietTeamReads.toString()),'the quiet team reads what is in their heads');
 /* The people's own mind is outbreak.js's thinkCivilian (police-ai.js's waiting at staging may stand in front of it, and
    reads only how close one of them is): read it where it is written. */
 const ob=fs.readFileSync(base+'outbreak.js','utf8'),i0=ob.indexOf('P.thinkCivilian=function');
 const civ=ob.slice(i0,ob.indexOf('\nP.',i0+10));
 assert(i0>=0&&/minds\?closing/.test(civ),'a person still reads what one of them is after');
 const top=P.thinkCivilian.toString();
 if(!/minds\?closing/.test(top))assert(!/zs\.(mode|looking|aware|target)/.test(top),'a wrapper of the people\'s mind reads what is in their heads');
 console.log('  causes: '+JSON.stringify(M.stats.causes));
});

/* ---- following: a moving group gathers the dormant it passes -------------------------------------------------------- */
function gather(seed,group,tod){
 switches(true);
 const s=outbreak('lone',1,seed,tod||'day');
 for(const u of s.infectedAll())if(u.zombie){u.alive=false;u.editorRemoved=true;}
 /* Our man out of it: far off, still, and not thinking. */
 const man=s.units.find(u=>u.team===0&&!u.zombie&&u.alive);man.x=4;man.y=4;man.path=[];man.think=1e9;man.roe='hold';
 /* The way the herd will go (the open way to where it heard something), and forty-two dormant along its first sixty
    metres from fifteen on, five, eleven and seventeen metres off it either side. */
 const y=s.map.h/2,from=s.standable({x:12,y},.3),to={x:s.map.w-10,y};
 const way=[];let at={x:from.x,y:from.y};
 for(let k=0;k<400&&Math.hypot(at.x-to.x,at.y-to.y)>8;k++){const st=s.mindRoute(at,to);if(!st)break;at=st;way.push(st);}
 const along=way.filter(p=>{const d=Math.hypot(p.x-from.x,p.y-from.y);return d>15&&d<75;});
 const dormant=[];
 for(let i=0;i<42&&along.length>2;i++){
  const k=Math.min(along.length-2,Math.floor(Math.floor(i/6)*along.length/7)),a=along[k],b=along[k+1],l=Math.hypot(b.x-a.x,b.y-a.y)||1,side=[5,-5,11,-11,17,-17][i%6];
  const p=s.standable({x:a.x-(b.y-a.y)/l*side,y:a.y+(b.x-a.x)/l*side},.3);
  const z=s.spawnInfected(p,'walker','IDLE');z.zs.E=0;z.zs.Et=s.time;dormant.push(z);
 }
 const movers=[];
 for(let i=0;i<group;i++){
  const p=s.standable({x:from.x-(i%5)*1.5,y:from.y+((i/5|0)-group/10)*1.5},.3);
  const z=s.spawnInfected(p,'walker','ALERT',{E:1,target:to,cause:'county'});movers.push(z);
 }
 /* Each mover keeps going where it was going (a noise it heard), all the way. */
 const keep=()=>{for(const z of movers)if(z.alive&&z.zs){z.zs.E=1;z.zs.Et=s.time;}};
 /* How many have fallen in, every ten seconds for a minute: a herd that gathers faster has gathered more. */
 const stirred=()=>dormant.filter(z=>z.alive&&z.zs&&(z.zs.mode!=='IDLE'||z.zs.follow||z.zs.E>.05));
 let sum=0;const curve=[];
 for(let k=0;k<6;k++){run(s,10,keep);const c=stirred().length;sum+=c;curve.push(c);}
 const woke=stirred();
 const by={};for(const z of woke){const c=z.zs.cause||'?';const k=c.startsWith('sound:')?'hearing':c==='follow'?'sight':c;by[k]=(by[k]||0)+1;}
 return{n:sum,curve,by};
}
test('A moving group of fifty gathers more of the dormant it passes than a group of five; each recruit\'s cause is kept',()=>{
 const res=[];
 for(const seed of [3,4,5]){const big=gather(seed,50),small=gather(seed,5);res.push({seed,big:big.n,small:small.n,bigCurve:big.curve,smallCurve:small.curve,bigBy:big.by});}
 const night=[3,4].map(seed=>gather(seed,50,'night'));
 console.log('  dormant gathered (of 42; the sum of six counts ten seconds apart), by day: '+JSON.stringify(res)+'; at night, fifty: '+JSON.stringify(night));
 assert(res.filter(r=>r.big>r.small).length>=2,'fifty gathered no more than five: '+JSON.stringify(res));
 assert(night.some(r=>(r.by.hearing||0)>0),'at night nobody fell in by hearing the herd: '+JSON.stringify(night));
 assert(res.some(r=>r.big>0),'nobody fell in');
});

/* ---- the siege ------------------------------------------------------------------------------------------------------ */
test('No siege herd member stands up within thirty metres of a defender; the held come in as room frees',()=>{
 switches(true);
 const near=[];
 for(const seed of [1,2]){
  const s=siege(seed,12);
  const seen=new Set();
  const end=s.time+150;
  while(s.time<end&&!s.result){
   s.step(1/30);
   /* Every infected the step it came in (through the accessors: from Stage 2 the infected are not in s.units). */
   s.forInfected(u=>{
    if(u.zEntered==null||seen.has(u.id))return;seen.add(u.id);
    let d=Infinity;for(const v of s.units)if(v.team===0&&!v.zombie&&v.alive&&!v.incapacitated)d=Math.min(d,dist(u,v));
    near.push(d);
   });
  }
 }
 assert(near.length>40,'too few came: '+near.length);
 const close=near.filter(d=>d<29.5);
 /* Measured the step it came in (a man may have walked half a metre since the point was chosen). */
 assert.equal(close.length,0,close.length+' of '+near.length+' stood up within 30 m of a man');
 assert(S.siegeHordeModel.stats.nearest>=30,'one came in '+S.siegeHordeModel.stats.nearest.toFixed(1)+' m from a defender');
 console.log('  '+near.length+' came in; the nearest to a defender at the moment it came: '+S.siegeHordeModel.stats.nearest.toFixed(1)+' m');
});

test('The siege\'s waves scale with the garrison: the same per man at 6, 12 and 24',()=>{
 switches(true);
 const per=[6,12,24].map(g=>{const s=siege(1,g);return s.hordeWaveSize(5)/s.modeState.garrison;});
 assert(Math.max(...per)/Math.min(...per)<1.15,'per man: '+per.map(x=>x.toFixed(2)).join(', '));
 switches(false);
 const old=[6,24].map(g=>{const s=siege(1,g);return s.hordeWaveSize(5)/s.modeState.garrison;});
 switches(true);
 assert(old[1]<old[0]*.7,'the old curve was already per man ('+old.join(', ')+')');
});

/* ---- the step -------------------------------------------------------------------------------------------------------- */
test('Past two hundred bodies the battle steps at thirty, and back at sixty below a hundred and fifty; the evacuation at thirty',()=>{
 switches(true);
 const s=siege(3,6);
 assert.equal(s.stepSeconds,S.battleScale.step);
 const made=[];for(let i=0;i<230;i++){const u=s.newInfantry(1,'RIFLE','HORDE',{x:s.map.w-6,y:6+(i%40)*2});u.zombie='walker';u.zhp=95;u.hp=100;made.push(u);}
 run(s,11);
 assert.equal(s.stepSeconds,S.battleScale.bigStep,'230 of them and still at sixty');
 for(const u of made){u.alive=false;u.editorRemoved=true;}
 run(s,11);
 assert.equal(s.stepSeconds,S.battleScale.step,'back to a handful and still at thirty');
 const big=outbreak('evacuate',72,5);
 assert.equal(big.stepSeconds,S.battleScale.bigStep);
});

test('One that cannot get to where it is going for a barricade in the way tears at it',()=>{
 switches(true);
 const tore=[];
 for(const seed of [1,2]){
  const s=outbreak('lone',1,seed,'day');
  for(const z of s.infectedAll())if(z.zombie){z.alive=false;z.editorRemoved=true;}
  const man=s.units.find(u=>u.team===0&&!u.zombie&&u.alive);man.think=1e9;man.path=[];
  const g=s.openGround({x:s.map.w/2,y:s.map.h/2},12)||{x:s.map.w/2,y:s.map.h/2};
  man.x=g.x+3;man.y=g.y;
  /* A barricade across the way, closed at both ends by walls: the man behind it, heard, not seen. */
  const bar=s.object(g.x+1.2,g.y,.4,6,2.2,'wood',80);bar.barricade=true;
  s.object(g.x+1.2,g.y-3.6,6,.6,2.4,'brick',400);s.object(g.x+1.2,g.y+3.6,6,.6,2.4,'brick',400);
  s.rebuildSpatial();
  const z=s.spawnInfected({x:g.x-.6,y:g.y},'walker','ALERT',{E:1,target:{x:man.x,y:man.y},cause:'county'});z.x=g.x-.6;z.y=g.y;
  const hp=bar.hp;
  for(let i=0;i<30*12;i++){z.zs.E=1;z.zs.Et=s.time;s.step(1/30);}
  tore.push({seed,hp0:hp,hp:bar.hp});
 }
 console.log('  the barricade\'s hit points, before and after twelve seconds: '+JSON.stringify(tore));
 assert(tore.every(t=>t.hp<t.hp0),'it never tore at the barricade: '+JSON.stringify(tore));
});

/* ---- the seams the town hangs on outbreak.js ----------------------------------------------------------------------- */
test('A police plug-in\'s mission is set up, stepped, told and ended through its own functions, with no insertion',()=>{
 switches(true);
 const OB=S.outbreakModel,calls={setup:0,step:0,resolve:0,task:0};
 OB.missions.seamtest={title:'Seam',men:[2,4,2],tod:'night',map:240,density:0,limit:60,ground:'TOWN',side:'police',line:'A test of the seam.',
  plugin:{
   setup(sim,O,r,men,force){calls.setup++;O.lz={x:20,y:20};force.forEach((u,i)=>{u.x=sim.map.w/2+i*2;u.y=sim.map.h/2;});sim.addCivilian({x:sim.map.w/2+20,y:sim.map.h/2},null,77);},
   step(){calls.step++;},
   resolve(sim){calls.resolve++;if(sim.time>6){sim.result='DRAW';sim.endReason='the seam';}},
   task(sim,O,team){calls.task++;return null;}}};
 try{
  const s=outbreak('seamtest',2,1);
  const O=s.outbreak,men=s.units.filter(u=>u.team===0&&!u.zombie&&!u.civilian&&u.alive&&!u.editorRemoved);
  assert.equal(O.side,'police');assert.equal(O.stealth,false);
  assert(men.every(u=>u.roeOrder!=='hold'&&u.paceOrder!=='slow'&&!u.suppressor),'the police were given the quiet team\'s orders or a suppressor');
  assert(men.every(u=>Math.abs(u.y-s.map.h/2)<1),'the plug-in did not place its own');
  const civ=s.units.find(u=>u.civilian);assert.equal(civ.pid,77);
  assert(!s.county,'a county was made for a mission that asked for none');
  run(s,10);
  assert.equal(s.result,'DRAW');assert.equal(s.endReason,'the seam');
  assert(calls.setup===1&&calls.step>0&&calls.resolve>0&&calls.task>0,'calls: '+JSON.stringify(calls));
 }finally{delete OB.missions.seamtest;}
});

test('In a town the county is the register\'s infected: a turned person off the map walks in as himself',()=>{
 switches(true);
 const OB=S.outbreakModel;
 OB.missions.towntest={title:'Town',men:[2,4,2],tod:'night',map:240,density:0,limit:300,ground:'TOWN',side:'police',line:'A test of the town.',
  plugin:{county:true,setup(sim){const T=sim.townSetup({seed:7,size:'small'});T.plan.window={x:1000,y:2000,w:sim.map.w,h:sim.map.h};}}};
 try{
  const s=outbreak('towntest',2,2);
  const C=s.county,T=s.town;
  assert(C&&T&&T.reg.infected===C,'the county is not the town\'s register of the infected');
  assert.equal(C.ox,1000);assert.equal(C.oy,2000);
  /* A man who turned in the next street west, in the town's metres, gone after the noise in the middle of the window. */
  const i=S.countyAddRow(C,{x:1000-60,y:2000+s.map.h/2,kind:'runner',pid:4242,E:1,t:s.time,tx:1000+s.map.w/2,ty:2000+s.map.h/2});
  run(s,40);
  assert.equal(C.state[i],S.countyStates.ON,'he never came in');
  const u=s.unitById(C.unit[i]);
  assert(u&&u.zombie&&u.pid===4242&&u.zrow===i,'the unit is not the person he was');
  assert.equal(u.zombie,'runner');
 }finally{delete OB.missions.towntest;}
});

test('A person\'s own plan is asked after his reflexes, and followed',()=>{
 switches(true);
 const s=outbreak('rescue',8,4);
 const civ=s.units.filter(u=>u.civilian)[0];
 const home={x:civ.x+12,y:civ.y};
 let asked=0;
 P.civilianPlan=function(u,ctx){if(u!==civ)return null;asked++;assert('threat' in ctx&&'panic' in ctx);return{to:home,mode:'walk',why:'Going home'};};
 try{
  for(const z of s.infectedAll())if(z.zombie&&dist(z,civ)<40){z.alive=false;z.editorRemoved=true;}
  const from=dist(civ,home);run(s,6);
  assert(asked>0,'his plan was never asked');
  assert.equal(civ.intent,'Going home');
  assert(dist(civ,home)<from,'he did not go his own way');
 }finally{delete P.civilianPlan;}
});

/* ---- the direction rule (LIVING-PLAN §3.2, R22) ----------------------------------------------------------------- */
test('With the minds and the county on, the relay\'s infected per man per minute is not lower than with them off',()=>{
 const per=(s,men)=>s.infectedAll().filter(u=>u.zombie).length/(men*(s.time/60));
 const rate=(seed,on)=>{
  switches(on);
  const s=outbreak('hold',20,seed);
  const men=s.units.filter(u=>u.team===0&&!u.zombie&&u.alive&&!u.editorRemoved).length;
  run(s,RELAY);
  switches(true);
  return per(s,men);
 };
 const R=sharedRelay(),res=[{seed:2,off:+rate(2,false).toFixed(2),on:+per(R.s,R.men).toFixed(2)}];
 res.push({seed:3,off:+rate(3,false).toFixed(2),on:+rate(3,true).toFixed(2)});
 console.log('  infected a man a minute in '+RELAY+' s of the relay:',JSON.stringify(res));
 assert(res.every(r=>r.on>=r.off),'the living models made the relay easier: '+JSON.stringify(res));
});

(async()=>{
 for(const [name,f] of tests){const t0=Date.now();await f();console.log('PASS '+name+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');n++;}
 switches(true);
 console.log(n+' Living 1 horde checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
