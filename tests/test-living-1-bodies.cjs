/* Living 1, area A — the infected's bodies, infection, barricades and the shared fixes (LIVING-PLAN §8.6, A).
   zbody.js, infection.js, holdout.js; bodies.js, blast-throw.js, arsenal.js, body-armour.js, grenades.js, modes.js,
   fielded.js, ragdoll.js.

   Shape and direction, several bodies or seeds, never golden numbers:
   - no infected is ever down alive by the human model, in a siege or a town, and none carries a human wound;
   - no infected is startled flat by a blast (with the switch off, some are: the check bites);
   - a femur broken under a walking walker puts it down within a stride, and it then crawls or gets up;
   - a rifle round through the chest that misses the spine never knocks a walker over;
   - a 00 charge at 3 m into walking walkers staggers some of them, a rifle round none;
   - a TASER cycle with both probes in: down, then up again only when the cycle is over;
   - a put-down infected falls (more than 0.4 s), on its own stream: the men's pose stream is not drawn from;
   - one 00 pellet carries more than 200 J;
   - soft armour rated IIIA stops a 9 mm and a .44-class round, and no 5.56 at any speed a rifle gives it;
   - bites on a vest panel never break the skin; bites on bare forearms mostly do;
   - the turn clock: median about 20 minutes, the band 5-75; an exposed man turns where he is, and a fielded man who
     turned is written back dead, turned; a man killed while exposed gets up;
   - bloaters burst where they die, in the town and in the House;
   - no petrol bomb thrown from the new minimum burns its thrower (from the old minimum, it does);
   - the siege's pool falls by exactly what is drawn from it, not by the shots;
   - barricades: a group bars a door with the furniture in the house; a hunter blocked by one tears at it; a barred
     doorway keeps a walker out longer than an open one;
   - the drawn bodies (ragdoll.js): an infected's hit reaction has no shock and moves the struck joint most; a fall
     with noBrace has no braced arms and no catching steps.
   About 90 s. node tests/test-living-1-bodies.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
require(base+'ragdoll.js');
const S=CinderSim.Simulation,P=S.prototype,ZB=S.zbodyModel,IN=S.infectionModel,HO=S.holdoutModel,KIT=S.kitFixModel;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const F=['coalition','federation'];
function outbreak(mission,men){const M=S.outbreakModel.missions[mission];men=men||M.men[2];
 return{mode:'skirmish',scenario:'outbreak',outbreak:{mission,men},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:M.tod,weather:'CLEAR',
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',landingPrep:{},factions:F};}
const hub=n=>({aiProfile:'tactical',mode:'survival',scenario:'none',squads:4,mapSize:240,timeOfDay:'day',weather:'seeded',lighting:'natural',
 environment:'barren',survivors:n,waves:10,biome:'auto',country:'auto',armour:'auto',transport:'seeded',fireSupport:'none',obstacles:'none',drones:1,factions:F});
function make(settings,seed){S.settings=JSON.parse(JSON.stringify(settings));const s=new S(seed);s.setAutoplay(true);return s;}
function steps(s,secs,each){for(let i=0;i<Math.round(secs*30)&&!s.result;i++){s.step(1/30);if(each)each(s,i);}return s;}
/* A quiet siege map: the men stand where they are and do nothing, no wave comes. */
function lab(seed){
 const s=make({mode:'survival',mapSize:180,environment:'winter'},seed||3);
 s.modeState.nextWave=1e9;s.hordeTuning={trickleAt:1e9,startedAt:0};
 for(const u of s.units)if(!u.zombie){u.think=1e9;u.roe='hold';u.roeOrder='hold';u.path=[];}
 s.step(1/30);return s;
}
const man=s=>s.units.find(u=>u.team===0&&u.alive&&!u.zombie);
/* Open ground: a row with nothing in it for `len` metres, away from the men. */
function openRow(s,len){
 const men=s.units.filter(u=>!u.zombie&&u.alive);
 for(let y=10;y<s.map.h-10;y+=3)for(let x=8;x+len<s.map.w-8;x+=4){
  let ok=true;for(let k=0;k<=len&&ok;k+=.5)if(s.blocked(x+k,y,.8)||s.blocked(x+k,y+1.2,.8)||s.blocked(x+k,y-1.2,.8))ok=false;
  if(ok&&men.every(m=>Math.hypot(m.x-x-len/2,m.y-y)>len/2+25))return{x,y};
 }
 throw new Error('no open row');
}
function walker(s,x,y,kind){
 const u=s.newInfantry(1,'RIFLE','HORDE',{x,y});
 u.zombie=kind||'walker';u.roe='hold';u.stanceOrder='stand';u.cooldown=0;
 const T=S.zombieTypes[u.zombie];u.zhp=T.hp;u.zhpMax=T.hp;u.hp=100;u.posture=T.prone?'prone':'stand';
 u.think=1e9;u.angle=0;return u;
}
/* Walkers walking east on open ground, a few metres apart, up to speed: each where it has eight metres clear ahead. */
function walkers(s,count,kind){
 const men=s.units.filter(u=>!u.zombie&&u.alive),out=[];
 for(let y=8;y<s.map.h-8&&out.length<count;y+=3.4)for(let x=6;x<s.map.w-16&&out.length<count;x+=2.6){
  let ok=men.every(m=>Math.hypot(m.x-x,m.y-y)>30);
  for(let k=0;k<=8&&ok;k+=.5)if(s.blocked(x+k,y,.7))ok=false;
  if(!ok||out.some(u=>Math.abs(u.y-y)<1&&Math.abs(u.x-x)<2.5))continue;
  const u=walker(s,x,y,kind);u.path=[{x:Math.min(s.map.w-3,x+40),y}];out.push(u);
 }
 assert.equal(out.length,count,'room for the walkers');
 steps(s,1);
 return out;
}
/* A round into him from the front (it travels west), at height z, `lat` metres to his left of the centre line. */
function shot(s,u,{z,lat,E,mass,v,sphere,from}){
 const a=u.angle||0,lx=-Math.sin(a),ly=Math.cos(a),fx=Math.cos(a),fy=Math.sin(a);
 return{x:u.x+lx*lat+fx*.1,y:u.y+ly*lat+fy*.1,z,vx:-fx*v,vy:-fy*v,vz:0,energy:E,mass,owner:from!=null?from:man(s).id,team:0,kind:'round',life:1,
  ignored:new Set(),bodyIgnored:new Set(),bounces:0,...(sphere?{sphere:true}:{})};
}
const rifle=(s,u,z,lat)=>shot(s,u,{z,lat,E:.5*.004*880*880,mass:.004,v:880});

test('No infected is ever down alive, nor carries a human wound, in a siege or in a town',()=>{
 /* (The siege runs three minutes: men who let a lone walker come before they fire hit fewer of them in the first two.)
    Living 1b: men who give ground (withdraw.js) came to hands in neither of the first two battles, so the blows are
    looked for where they are certain as well: the House, hand-to-hand by design (mode-house.js). */
 /* These battles were chosen for their blows and blasts; Kit 6.7.3 (kit.js) makes each of them another battle (a grenade
    is armed before it goes, a spade comes off a pack), so this check runs with the kit off. */
 const K=S.kitModel,kw=K&&K.on;if(K)K.on=false;
 try{
 for(const [set,seed,secs] of [[hub(12),2,180],[outbreak('hold'),1,120],[{squads:3,mapSize:120,mode:'survival',scenario:'house'},741,60]]){
  const s=make(set,seed);let downAlive=0,wounded=0,samples=0;
  steps(s,secs,(s,i)=>{if(i%15)return;for(const u of s.infectedAll())if(u.zombie){samples++;if(!u.dead&&u.incapacitated)downAlive++;if(u.wounds&&u.wounds.length)wounded++;}});
  assert.equal(downAlive,0,set.mode+': infected down alive');
  assert.equal(wounded,0,set.mode+': an infected with a human wound');
  assert(samples>200&&ZB.stats.hits>20,'the infected were fought ('+ZB.stats.hits+' hits)');
 }
 /* Square 7.69: in these three battles the blasts were one grenade (on 7.68 one throw, two blasts); with the battle's
    physics changed it may not be thrown, so a blast is set off among walkers here as well, and it must reach their
    bodies as a wound turned into the body, not a human wound. */
 {const s=lab(5),row=openRow(s,40),c={x:row.x+20,y:row.y};
  for(let k=0;k<6;k++){const a=k/6*Math.PI*2;walker(s,c.x+Math.cos(a)*1.5,c.y+Math.sin(a)*1.5);}
  s.blast({x:c.x,y:c.y,z:.3,blastScale:1,owner:man(s).id,team:0});}
 assert(ZB.stats.leaks>0,'blades, blows and blasts were turned into the body ('+ZB.stats.leaks+')');
 }finally{if(K)K.on=kw;}
});

test('No infected is startled flat by a blast; with the switch off, some are',()=>{
 const run=on=>{
  ZB.on=on;
  try{
   const s=lab(5),row=openRow(s,40),c={x:row.x+20,y:row.y};
   const zs=[];for(let k=0;k<16;k++){const a=k/16*Math.PI*2,r=3+k*.75;zs.push(walker(s,c.x+Math.cos(a)*r,c.y+Math.sin(a)*r));}
   s.blast({x:c.x,y:c.y,z:.3,blastScale:.5,owner:man(s).id,team:0});
   return zs.filter(u=>u.alive&&!u.thrown&&u.downUntil>s.time).length;
  }finally{ZB.on=true;}
 };
 assert.equal(run(true),0,'an infected threw itself flat');
 assert(run(false)>0,'with the bodies off the startle is there to be removed');
});

test('A femur broken under a walking walker puts it down within a stride; then it crawls or gets up',()=>{
 const s=lab(7),zs=walkers(s,60);
 const hitAt=s.time;
 for(const u of zs){u.angle=0;s.applyProjectileHit(u,rifle(s,u,.6,u.id%2?.105:-.105));}
 const broke=zs.filter(u=>u.alive&&u.zb&&(u.zb.legs.l.broken||u.zb.legs.r.broken));
 const whole=zs.filter(u=>u.alive&&u.zb&&!u.zb.legs.l.broken&&!u.zb.legs.r.broken);
 assert(broke.length>=4,'a fifth of thigh hits meet the bone ('+broke.length+' of 60)');
 const fellAt=new Map();
 steps(s,30,()=>{for(const u of zs)if(!fellAt.has(u)&&u.bal&&u.bal.mode==='falling')fellAt.set(u,s.time);});
 for(const u of broke){assert(fellAt.has(u),'a walker with a broken femur stayed up');assert(fellAt.get(u)-hitAt<=.8,'it went down within a stride ('+(fellAt.get(u)-hitAt).toFixed(2)+' s)');
  assert(['crawl','rising','up'].includes(u.bal.mode),'after it fell it '+u.bal.mode);}
 assert(broke.some(u=>u.bal.mode==='up'),'one on a broken leg and two arms gets up again');
 assert(!s.result&&s.time-hitAt>29,'the quiet siege ran its thirty seconds ('+(s.result||'')+')');
 for(const u of whole)assert(!fellAt.has(u)||u.zb.legs.l.cap<ZB.buckle||u.zb.legs.r.cap<ZB.buckle,'a leg with its bone whole and its tissue standing gave way');
});

test('A rifle round through the chest that misses the spine never knocks a walker over',()=>{
 const s=lab(9),zs=walkers(s,40);
 for(const u of zs){u.angle=0;s.applyProjectileHit(u,rifle(s,u,1.2,u.id%2?.11:-.11));}
 let changed=0;steps(s,3,()=>{for(const u of zs)if(u.bal&&u.bal.mode!=='up')changed++;});
 assert(zs.every(u=>u.zb&&u.zb.lastPart.part==='trunk'),'all in the trunk');
 assert.equal(changed,0,'a rifle round in the chest staggered or felled a walker');
 assert(zs.every(u=>u.alive),'and none of them died of it');
});

test('A 00 charge at 3 m into walking walkers staggers some of them; a rifle round staggers none',()=>{
 const count=(kind)=>{
  const s=lab(11),zs=walkers(s,60);let staggered=0;const seen=new Set();
  for(const u of zs){
   u.angle=0;
   if(kind==='shotgun')for(let k=0;k<9;k++)s.applyProjectileHit(u,shot(s,u,{z:1.05+(k%3)*.12,lat:(k%2?1:-1)*(.06+(k%4)*.03),E:280,mass:.0035,v:400,sphere:true}));
   else s.applyProjectileHit(u,rifle(s,u,1.2,u.id%2?.11:-.11));
  }
  steps(s,1.5,()=>{for(const u of zs)if(!seen.has(u)&&u.bal&&u.bal.mode==='stagger'){seen.add(u);staggered++;}});
  return staggered;
 };
 const sg=count('shotgun'),rf=count('rifle');
 assert.equal(rf,0,'a rifle round staggered a walker');
 assert(sg>=4&&sg<=50,'buckshot at 3 m staggers a walker caught between steps, not every one ('+sg+' of 60)');
});

test('A TASER cycle with both probes in: it goes down, and gets up only when the cycle is over',()=>{
 const s=lab(13),[u]=walkers(s,1);
 assert.equal(s.taserCycle(u,1),false,'one probe is no circuit');
 const at=s.time;assert.equal(s.taserCycle(u,2),true);
 const modes=[];let up=null,rising=null;
 steps(s,15,()=>{const m=u.bal.mode;if(modes[modes.length-1]!==m)modes.push(m);if(m==='rising'&&rising==null)rising=s.time;if(m==='up'&&modes.includes('rising')&&up==null)up=s.time;});
 assert.deepEqual(modes.slice(0,4),['falling','down','rising','up'],'falls, lies, gets up: '+modes.join(' > '));
 assert(rising-at>=5-1e-6,'it started up before the cycle was over ('+(rising-at).toFixed(2)+' s)');
});

test('A put-down infected falls for more than 0.4 s, on its own stream: the men\'s pose stream is untouched',()=>{
 const s=lab(17),zs=walkers(s,12);
 let men=0,theirs=0;const bR=P.bodyRandom,zR=P.zBodyRandom;
 P.bodyRandom=function(){men++;return bR.call(this);};P.zBodyRandom=function(){theirs++;return zR.call(this);};
 try{for(const u of zs)s.applyProjectileHit(u,rifle(s,u,1.72,0));steps(s,2);}finally{P.bodyRandom=bR;P.zBodyRandom=zR;}
 for(const u of zs){assert(u.dead,'a head shot kills');assert(u.body,'and it falls');assert(u.body.duration>.4,'for '+u.body.duration+' s');assert.equal(u.body.mode,'dropped');assert.equal(u.body.braced,false);}
 assert.equal(men,0,'the men\'s pose stream was drawn from for an infected\'s fall');
 assert(theirs>0,'their own stream was');
});

test('One 00 pellet carries more than 200 J',()=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',fires:'off',squads:3,scenario:'none',compactLayout:'',mapSize:140,armour:'none',fireSupport:'none',district:'classic',factions:['baseline','baseline']};
 const s=new S(7);s.step(1/30);
 const u=s.units.find(x=>x.team===0&&x.alive&&!x.vehicle);u.weapon='BREACHER';u.weaponId=null;u.magazines=null;s.equipWeapon(u,'shotgun');s.initAmmunition?.(u);
 const t=s.units.find(x=>x.team===1&&x.alive&&!x.vehicle);
 for(const v of s.units)if(v!==u&&v!==t){v.x=s.map.w-5;v.y=5;}
 u.x=8;u.y=s.map.h-8;t.x=20;t.y=s.map.h-8;s.rebuildSpatial();
 /* Fire through the whole chain until a cartridge leaves the muzzle (kits/probe-shotgun2.cjs). The clock is moved by hand,
    not stepped, so his weapon is put up by hand as the rest of him is (Raise 7.124: no shot until it is up). */
 const fire=()=>{for(let i=0;i<400;i++){u.angle=0;u.facing=0;u.head=0;u.path=[];u.reactionUntil=0;u.switchUntil=0;u.cooldown=0;u.rounds=Math.max(u.rounds,7);u.suppression=0;u.raise=1;
  const n0=s.projectiles.length,b=s.stats.shots;s.shoot(u,t);if(s.stats.shots>b)return s.projectiles.slice(n0);s.time+=1/30;}return[];};
 const p=fire();
 assert.equal(p.length,9,'nine pellets');
 for(const q of p)assert(q.energy>200,'a pellet of '+q.energy.toFixed(0)+' J');
 KIT.on=false;try{const q=fire();assert(q.length===9&&q[0].energy<50,'with the fix off it is the old share ('+(q[0]&&q[0].energy.toFixed(0))+' J)');}finally{KIT.on=true;}
});

test('Soft armour rated IIIA stops a 9 mm and a .44-class round, and no 5.56 at any speed a rifle gives it',()=>{
 const s=lab(19),u=man(s),from=s.units.find(v=>v!==u&&!v.zombie).id;
 u.armour={soft:{limit:1483,cover:1}};
 const fire=(mass,v)=>{const a0=u.armourStops||0,d0=u.armourDefeated||0;const p=shot(s,u,{z:1.2,lat:.1,E:.5*mass*v*v,mass,v,from});s.applyProjectileHit(u,p);
  if(u.dead||!u.alive){u.dead=false;u.alive=true;u.incapacitated=false;}
  return(u.armourStops||0)>a0?'stopped':(u.armourDefeated||0)>d0?'through':'?';};
 assert.equal(fire(.008,375),'stopped','9 mm');
 assert.equal(fire(.0156,436),'stopped','.44 magnum');
 for(const v of [880,700,560])assert.equal(fire(.004,v),'through','5.56 at '+v+' m/s');
 KIT.on=false;try{assert.equal(fire(.004,560),'stopped','with the gate off, a slow 5.56 under the rating was stopped (the defect)');}finally{KIT.on=true;}
});

test('Bites on a vest panel never break the skin; bites on bare forearms mostly do',()=>{
 const s=lab(23),z=walker(s,5,5);
 const soldiers=s.units.filter(u=>u.team===0&&!u.zombie).slice(0,4);
 let vest=0,vestBroke=0;
 for(const u of soldiers){u.armour={soft:{limit:520,cover:1}};for(let i=0;i<60;i++){s.addWound(u,'chest',.01,'blade',0,z.id);if(u.lastBite&&u.lastBite.part==='trunk'){vest++;if(u.lastBite.broke)vestBroke++;}}}
 assert(vest>=200,'bites on the trunk ('+vest+')');assert.equal(vestBroke,0,'the panel let teeth through');
 const o=make(outbreak('rescue'),2);steps(o,1);
 const civ=o.units.filter(u=>u.civilian&&u.alive);assert(civ.length>=4,'people in the house');
 const z2=o.infectedAll().find(u=>u.zombie&&u.alive);
 let fore=0,foreBroke=0;
 for(const u of civ)for(let i=0;i<40;i++){o.addWound(u,'arms',.005,'blade',0,z2.id);if(u.lastBite&&u.lastBite.part==='forearm'){fore++;if(u.lastBite.broke)foreBroke++;}}
 assert(fore>=30,'bites on the forearm ('+fore+')');
 assert(foreBroke/fore>.75,'bare forearms broke '+foreBroke+' of '+fore);
 assert(civ.some(u=>u.exposure),'and the bitten are exposed');
});

test('The turn: the clock, a man turning where he stands, a fielded man written back as turned, the dead getting up',()=>{
 /* The clock, drawn for 400 people. */
 const c=lab(29);const clocks=[];
 for(let i=0;i<400;i++){const f={id:10000+i,alive:true};c.exposeBite(f,'forearm',null);clocks.push(f.exposure.clock);}
 c._exposed=[];
 clocks.sort((a,b)=>a-b);
 const q=k=>clocks[Math.floor(k*clocks.length)]/60;
 assert(q(.5)>15&&q(.5)<26,'median '+q(.5).toFixed(1)+' min');
 assert(q(.05)>2.5&&q(.05)<8,'5th percentile '+q(.05).toFixed(1)+' min');
 assert(q(.95)>50&&q(.95)<110,'95th percentile '+q(.95).toFixed(1)+' min');
 /* A fielded man turns where he stands. */
 const men=Array.from({length:4},(_,i)=>({id:'probe:'+i,name:'Probe '+(i+1),role:'RIFLE'}));
 const s=make({mode:'survival',scenario:'none',survivors:4,waves:10,fielded:{label:'The siege',men,team:0,only:true},timeOfDay:'day',weather:'seeded',mapSize:240,squads:4,factions:F},3);
 s.modeState.nextWave=1e9;s.hordeTuning={trickleAt:1e9,startedAt:0};
 const u=s.units.find(v=>v.fieldedKey&&v.alive);const at={x:u.x,y:u.y};
 s.exposeBite(u,'hand',null);u.exposure.turnAt=s.time+1;
 for(let i=0;i<90&&!u.turned;i++){s.step(1/30);at.x=u.x;at.y=u.y;}
 assert(u.turned&&u.dead,'he turned');
 const z=s.infectedAll().find(v=>v.zombie&&v.turnedFrom===u.id);
 assert(z&&z.alive&&Math.hypot(z.x-at.x,z.y-at.y)<3,'one of them stands where he stood');
 const rec=s.fieldedOutcome().find(r=>r.key===u.fieldedKey);
 assert.equal(rec.state,'DEAD');assert.equal(rec.cause,'turned');
 /* Another, killed while exposed, gets up (on a quiet siege, where nothing else ends the battle first). */
 const r=lab(33),v=man(r);
 r.exposeBite(v,'forearm',null);r.incapacitate(v,true,'test');
 assert(v.zRiseAt>r.time+30&&v.zRiseAt<r.time+111,'he gets up in 35-110 s');
 steps(r,(v.zRiseAt-r.time)+1);
 assert(!r.result,'the quiet siege ran on');
 assert(v.risen,'the dead got up');
 assert(r.infectedAll().some(w=>w.zombie&&w.alive&&w.turnedFrom===v.id),'as one of them');
 /* Off, outbreak.js's rule stands: nothing of this. */
 IN.on=false;try{const o=lab(31),w=man(o);o.exposeBite(w,'hand',null);w.exposure.turnAt=o.time+.5;steps(o,1);assert(!w.turned,'with the switch off nobody turns');}finally{IN.on=true;}
});

test('Bloaters burst where they die, in the town and in the House',()=>{
 for(const set of [outbreak('hold'),{squads:3,mapSize:120,mode:'survival',scenario:'house'}]){
  const s=make(set,4);steps(s,1);
  const m=man(s)||s.units.find(u=>!u.zombie);
  const p={x:m.x+9,y:m.y};let q=p;for(let k=0;k<30&&s.blocked(q.x,q.y,.5);k++)q={x:p.x+k*.7,y:p.y+(k%3)};
  const b=s.zRaise(q,'bloater','ALERT');b.think=1e9;
  const blasts=[];const bl=P.blast;P.blast=function(x){blasts.push(x);return bl.apply(this,arguments);};
  const n0=IN.stats.burst;
  try{s.applyProjectileHit(b,rifle(s,b,1.72,0));steps(s,.2);}finally{P.blast=bl;}
  assert(b.dead,'it was put down');
  assert.equal(IN.stats.burst-n0,1,set.mode+'/'+(set.scenario||set.outbreak.mission)+': it burst');
  /* Stage 2 (Z3, request i-z6): with S.bloaterBurstModel on it ruptures (infection.js zRupture: a record, no blast); off, 6.1's blast */
  const R=s._zRuptures||[];
  if(S.bloaterBurstModel&&S.bloaterBurstModel.on)assert(R.some(r=>Math.hypot(r.x-b.x,r.y-b.y)<1.5)&&!blasts.some(x=>x.owner===b.id),'it ruptured where it fell, and nothing went off');
  else assert(blasts.some(x=>Math.hypot(x.x-b.x,x.y-b.y)<1.5&&x.owner===b.id),'where it fell');
 }
});

test('No petrol bomb thrown from the new minimum burns its thrower; from the old one it did',()=>{
 const H=S.grenadeHandling,FI=S.fireModel.fire;
 const reach=FI.heatRange+.9+2.6;
 assert(H.minOpen.MOLOTOV>=reach+2-1e-9,'the minimum ('+H.minOpen.MOLOTOV+' m) is inside the fire\'s reach and two');
 const burned=d=>{
  const s=lab(37),u=man(s),row=openRow(s,40);u.x=row.x;u.y=row.y;u.path=[];
  const f=s.startFire(row.x+d,row.y,null,'test');assert(f,'a fire');f.intensity=1;f.fuel=1e4;
  steps(s,15,()=>{u.x=row.x;u.y=row.y;u.path=[];});
  return(u.wounds||[]).some(w=>w.burn);
 };
 assert.equal(burned(H.minOpen.MOLOTOV),false,'burned at the new minimum');
 assert.equal(burned(6),true,'at the old 6 m the pool reached him');
 KIT.on=false;try{assert.equal(S.grenadeHandling.minOpen.MOLOTOV,6);}finally{KIT.on=true;}
});

test('The siege\'s pool falls by exactly what is drawn from it into magazines, not by the shots',()=>{
 /* (Hands 6.4: with the contact engine on, men take some of them by hand and fire fewer rounds again; this check is of
    the pool, so it is asked of with the engine off, in the scene it was written for.) */
 const MM=S.meleeModel,mw=MM&&MM.on;if(MM)MM.on=false;
 const s=make(hub(6),2);
 let drawn=0,delivered=0;const rs=P.resupplyAt,dl=P.deliver;
 P.resupplyAt=function(u,pt){const a=this.modeState.ammo[u.team];const r=rs.apply(this,arguments);drawn+=a-this.modeState.ammo[u.team];return r;};
 P.deliver=function(team,key){if(key==='ammo'&&team===0)delivered++;return dl.apply(this,arguments);};
 const start=s.modeState.ammo[0],shots0=s.stats.shots;
 try{steps(s,240);}finally{P.resupplyAt=rs;P.deliver=dl;if(MM)MM.on=mw;}
 const shots=s.stats.shots-shots0;
 /* (Men who wait for the head shot fire fewer rounds than men who did not: the time decision, fire-modes.js; and fewer
    again when they know what their rounds will do, Living 1b F. What this check needs is enough shots that a pool
    falling by the shot would show it.) */
 assert(shots>30,'they fought ('+shots+' shots)');   // (On the rail 7.37.19: fewer, surer rounds; 30 shows a pool falling by the shot as well)
 assert.equal(s.modeState.ammo[0],start-drawn+300*delivered,'pool '+start+' -> '+s.modeState.ammo[0]+', drawn '+drawn+', delivered '+delivered);
});

/* The house: a building with an exterior door and furniture to move. */
function houseFor(s){
 const cands=[];
 for(const b of s.buildings||[]){
  if(b.ruined||b.roofless||!b.doors)continue;
  const ext=b.doors.filter(d=>d.exterior);if(!ext.length||ext.length>2)continue;
  const furn=s.objects.filter(o=>o.building===b.id&&o.furniture&&o.hp>0&&o.w*o.d*o.h*(o.material==='steel'?150:35)<150);
  if(furn.length<3)continue;
  cands.push(b);
 }
 return cands;
}
test('A group bars a door with the furniture in the house, and the noise of it carries',()=>{
 const s=make(outbreak('rescue'),1);steps(s,1);
 for(const z of s.infectedAll())if(z.zombie){z.alive=false;z.dead=true;z.editorRemoved=true;}
 const b=houseFor(s)[0];assert(b,'a house with doors and furniture');
 const men=s.units.filter(u=>u.team===0&&u.alive&&!u.civilian&&!u.zombie).slice(0,3);
 const room=b.rooms.find(r=>r.kind!=='corridor')||b.rooms[0];
 men.forEach((u,i)=>{const p=s.floorIn?s.floorIn(room,{x:room.cx+i*.4,y:room.cy}):{x:room.cx,y:room.cy};u.x=p.x;u.y=p.y;u.path=[];});
 const H=s.holdoutStart({id:'g1',members:men.map(u=>u.id)},b.id,{method:'doctrine'});
 assert(H&&H.doors.length>=1,'the holdout has its doors');
 const p0=HO.stats.placed;
 /* With the one level function (sound-level.js) the drag goes to the hearers, not into the people's startle list. */
 const heard=[];if(S.soundHearers)S.soundHearers.add('test-drag',function(ev){if(ev.kind==='drag'&&this===s)heard.push(ev);});
 steps(s,180,()=>{for(const u of s.units)if(u.team===0&&!men.includes(u)&&!u.zombie){u.path=[];}});
 if(S.soundHearers)S.soundHearers.add('test-drag');
 assert(HO.stats.placed-p0>=1,'nothing was carried to a door in three minutes');
 const st=s.holdoutState({holdout:H.id});
 const door=st.openings.find(o=>o.kind==='door'&&o.barred);
 assert(door&&door.hp>0,'a door is barred: '+JSON.stringify(st.openings.filter(o=>o.kind==='door')));
 assert(H.log.some(e=>e.kind==='barred'),'and the group knows');
 if(S.soundLevelModel&&S.soundLevelModel.on&&s.soundEvent)
  assert(heard.length&&heard.some(e=>s.soundReach(e.single,s.soundBAt(e.x,e.y))>0),'the dragging was a sound the infected could hear: '+heard.length);
 else assert(s.outbreak.noise.some(e=>e.kind==='drag'),'the dragging was a sound the infected could hear');
});

/* One walker, a man standing three metres inside a door, the walker four metres outside it: the time it takes to be in
   the room, with the door open or barred with two pieces. */
function intrusion(seed,bar,bi){
 /* The barricade's own mechanics, as Stage 1 laid them: with O2's full holdout (S.holdoutFullModel) a group of nobody
    starts no holdout and a group chooses its own building, so this scene runs with it off. */
 const HFm=S.holdoutFullModel,HFwas=HFm&&HFm.on;if(HFm)HFm.on=false;
 try{
 const s=make(outbreak('rescue'),seed);steps(s,1);
 for(const z of s.infectedAll())if(z.zombie){z.alive=false;z.dead=true;z.editorRemoved=true;}
 const b=houseFor(s)[bi%houseFor(s).length],d=b.doors.find(x=>x.exterior);
 const n=d.axis==='v'?{x:1,y:0}:{x:0,y:1},inside=b.rooms.some(r=>d.x+n.x*.8>r.x0&&d.x+n.x*.8<r.x1&&d.y+n.y*.8>r.y0&&d.y+n.y*.8<r.y1)?n:{x:-n.x,y:-n.y};
 const prey=s.units.find(u=>u.team===0&&u.alive&&!u.civilian&&!u.zombie);
 for(const u of s.units)if(u.team===0&&!u.zombie){u.think=1e9;u.roe='hold';u.roeOrder='hold';u.path=[];}
 const pp={x:d.x+inside.x*3,y:d.y+inside.y*3};prey.x=pp.x;prey.y=pp.y;
 if(bar){
  const H=s.holdoutStart({id:'g',members:[]},b.id,{method:'doctrine'});
  const door=H.doors.find(o=>o.x===d.x&&o.y===d.y);
  const pcs=s.objects.filter(o=>o.building===b.id&&o.furniture&&o.hp>0&&o.w*o.d*o.h*(o.material==='steel'?150:35)<150).slice(0,2);
  for(const o of pcs)s.holdoutPlace(H,b,door,o,false);
  s.rebuildSpatial();
 }
 const z=s.spawnInfected({x:d.x-inside.x*4,y:d.y-inside.y*4},'walker','ALERT');
 const inRoom=()=>b.rooms.some(r=>z.x>r.x0+.2&&z.x<r.x1-.2&&z.y>r.y0+.2&&z.y<r.y1-.2);
 let t=null,tore=0;
 steps(s,60,()=>{prey.x=pp.x;prey.y=pp.y;prey.path=[];if(z.zs){z.zs.mode='HUNT';z.zs.lastSeen=s.time;z.zs.target={x:pp.x,y:pp.y};}
  if(z.intent==='Tearing at a barricade')tore++;if(t==null&&z.alive&&inRoom())t=s.time;});
 return{t:t==null?Infinity:t,tore,alive:z.alive};
 }finally{if(HFm)HFm.on=HFwas;}
}
test('A hunter blocked by a barricade tears at it, and a barred doorway keeps it out longer than an open one',()=>{
 let pairs=0,longer=0,tore=0;
 for(let k=0;k<4&&pairs<2;k++){
  const open=intrusion(1,false,k);
  if(!isFinite(open.t))continue;
  const barred=intrusion(1,true,k);
  pairs++;if(barred.t>open.t+5)longer++;if(barred.tore>0)tore++;
 }
 assert(pairs>=1,'no doorway a walker walked through when open');
 assert.equal(longer,pairs,'a barred door did not hold it longer');
 assert.equal(tore,pairs,'it did not tear at the barricade in its way');
 assert(HO.stats.tears>0);
});

test('The drawn bodies: an infected\'s hit reaction has no shock and moves the struck joint most; a fall with noBrace does not brace',()=>{
 const RD=CinderRagdoll,J=RD.J,pose=new Float32Array(RD.JOINTS*3);
 RD.zombiePose(pose,{x:0,y:0,g:0,facing:0,type:'walker',seed:7,time:0});
 /* The same body with and without a round's momentum into the head: what the round did is the difference. */
 const r=new RD.Reaction(pose,{infected:true,joint:J.head,impulse:1.6,dir:{x:-1,y:0,z:0},facing:0,seed:3});
 const r0=new RD.Reaction(pose,{infected:true,joint:J.head,impulse:0,dir:{x:-1,y:0,z:0},facing:0,seed:3});
 assert.equal(r.shock,0);assert.equal(r.hand,null);assert.equal(r.reflex,null);
 for(const x of [r,r0]){x.target(pose);x.step(.06);}
 const a=r.pose(),b=r0.pose();
 const moved=j=>Math.hypot(a[j*3]-b[j*3],a[j*3+1]-b[j*3+1],a[j*3+2]-b[j*3+2]);
 assert(moved(J.head)>moved(J.chest)*2&&moved(J.head)>.005,'the head snaps ('+moved(J.head).toFixed(3)+' m) and the trunk barely moves ('+moved(J.chest).toFixed(3)+' m)');
 const man=new RD.Reaction(pose,{region:'chest',severity:.6,facing:0,seed:3});assert(man.shock>0,'a man still has his');
 const fall=new RD.Ragdoll(pose,{mode:'crumpled',duration:.85,facing:0,noBrace:true,alive:1,seed:5});
 assert.equal(fall.brace,false);assert.equal(fall.catchSteps,0);
 const limp=new Float32Array(RD.JOINTS*3);RD.zombiePose(limp,{x:0,y:0,g:0,facing:0,type:'walker',seed:7,time:0,limp:{lArm:true}});
 assert(limp[J.lHa*3+2]<pose[J.lHa*3+2]+.02,'a broken arm hangs');
});

test('Switches: listed, on by default, and off they leave a siege as it was',()=>{
 for(const k of ['zbodyModel','infectionModel','holdoutModel','kitFixModel']){assert(S.livingSwitches.includes(k),k);assert.equal(S[k].on,true);}
 const digest=s=>s.units.map(u=>[u.id,u.x.toFixed(6),u.y.toFixed(6),u.hp,u.alive,u.posture].join(',')).join(';')+'|'+s.objects.map(o=>o.hp).join(',');
 /* Ninety seconds, so the first wave has come in: in the first forty the only difference these switches made was the
    engineers' hasty cover, which the 6.2 review stands aside against the infected (S.infectedDrillsModel). */
 const run=()=>{const s=make({mode:'survival',mapSize:180,environment:'winter'},4);steps(s,90);return digest(s);};
 const off=()=>{for(const k of ['zbodyModel','infectionModel','holdoutModel','kitFixModel'])S[k].on=false;};
 const on=()=>{for(const k of ['zbodyModel','infectionModel','holdoutModel','kitFixModel'])S[k].on=true;};
 off();let a,b;try{a=run();b=run();}finally{on();}
 assert.equal(a,b,'the same battle twice with the switches off');
 const c=run();assert.notEqual(c,a,'and the switches change it');
});

(async()=>{
 const t0=Date.now();
 for(const [name,f] of tests){const a=Date.now();await f();console.log('PASS '+name+'  ('+((Date.now()-a)/1000).toFixed(1)+' s)');n++;}
 console.log(n+' Living 1 bodies checks passed in '+((Date.now()-t0)/1000).toFixed(0)+' s');
})().catch(e=>{console.error(e);process.exit(1);});
