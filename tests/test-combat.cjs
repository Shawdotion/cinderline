/* Emergent-combat invariants.

   These exist because the failures they guard against were all invisible: the simulation ran,
   every existing test passed, and the fighting was quietly degenerate. A squad contact radius
   left behind by a sight-range change disabled the entire plan layer for every unit in every
   scenario, and nothing noticed. Assertions here are deliberately loose bands, not golden
   values - they should survive tuning and fail on collapse. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
/* The whole simulation stack the game runs, in the order the game loads it: these are claims about
   the battles the game actually produces, so they are measured on the real command model rather
   than on a partial stack of the older layers. */
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require('../game/'+f);}
const S=globalThis.CinderSim.Simulation,dist=globalThis.CinderSim.dist;
let n=0;function test(name,fn){fn();console.log('PASS '+name);n++;}

/* Run a battle under AI command on both sides and report what the fighting looked like. */
function battle(mapSize,seconds,seed){
 S.settings={mode:'battle',mapSize,environment:'winter'};
 const sim=new S(seed);sim.setAutoplay(true);
 const shots=[],plans={};
 const real=S.prototype.shoot;
 S.prototype.shoot=function(u,t){const b=this.stats.shots,r=real.call(this,u,t);
  if(this.stats.shots>b)shots.push({d:dist(u,t),weapon:u.weaponId});return r;};
 let closest=Infinity,exposed=0,watched=0;
 try{
  for(let i=0;i<seconds*30;i++){sim.step(1/30);
   if(i%90===0)for(const u of sim.units){if(!u.alive||u.path.length||!sim.soldierThreat)continue;const t=sim.soldierThreat(u);if(!t)continue;watched++;if(!sim.protectedAt(u,t,u.posture))exposed++;}
   if(i%30===0)for(const u of sim.units){if(!u.alive)continue;
    plans[u.plan||'(none)']=(plans[u.plan||'(none)']||0)+1;
    for(const v of sim.units)if(v.alive&&v.team!==u.team){const d=dist(u,v);if(d<closest)closest=d;}}}
 }finally{S.prototype.shoot=real;}
 const d=shots.map(s=>s.d).sort((a,b)=>a-b);
 const q=p=>d.length?d[Math.min(d.length-1,Math.floor(d.length*p))]:0;
 const total=Object.values(plans).reduce((a,b)=>a+b,0)||1;
 return{sim,shots,plans,closest,exposed,watched,count:d.length,
  p5:q(.05),median:q(.5),p95:q(.95),spread:q(.95)-q(.05),
  share:k=>(plans[k]||0)/total};
}

test('A squad reacts to contacts it can engage, not only ones on top of it',()=>{
 // The horizon must cover the distance units actually fight at. When it did not, no squad
 // ever registered a contact and SUPPRESS, FLANK, ASSAULT and ANTI-ARMOR became unreachable.
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(404);
 const squad=s.units.filter(u=>u.squad===s.units[0].squad);
 const horizon=s.squadContactHorizon(squad);
 assert(horizon>=120,'contact horizon collapsed to '+horizon+' m');
 const reach=Math.max(...squad.map(u=>s.weaponSpec(u).range));
 assert(horizon>=reach*.9,'a squad should notice contacts inside its own weapon reach');});

test('Engagement standoff is set by the weapon, not by one number for everyone',()=>{
 S.settings={mode:'battle',mapSize:240,environment:'winter'};
 const s=new S(404);
 const of=id=>{const u=s.units.find(x=>x.alive)||s.units[0];
  const saved={weapon:u.weapon,weaponId:u.weaponId};
  u.weapon=id==='m240b'?'MG':id==='m110'?'MARKSMAN':id==='launcher'?'AT':'RIFLE';
  u.weaponId=id;const v=s.engagementStandoff(u);Object.assign(u,saved);return v;};
 const mg=of('m240b'),marksman=of('m110'),rifle=of('m4a1'),at=of('launcher');
 assert(marksman>mg,'a marksman should hold further out than a machine gunner');
 assert(mg>rifle,'a machine gunner should hold further out than a carbine');
 assert(rifle>at,'a rocket team has to get closer than a rifleman');
 assert(at>=25,'nobody fights from zero metres by preference');});

test('Contact produces a real mix of plans, not one posture',()=>{
 const r=battle(180,140,404);
 assert(r.count>40,'too little shooting to judge: '+r.count+' shots');
 // Any single plan owning nearly all unit-time means the plan layer has collapsed.
 const dominant=Math.max(...Object.values(r.plans))/Object.values(r.plans).reduce((a,b)=>a+b,0);
 assert(dominant<.8,'one plan holds '+(100*dominant).toFixed(0)+'% of unit-time');
 const manoeuvre=r.share('ASSAULT')+r.share('FLANK')+r.share('SUPPRESS');
 assert(manoeuvre>.15,'contact barely changes behaviour: manoeuvre share '+(100*manoeuvre).toFixed(0)+'%');});

test('Fighting spans a band of distances rather than one shell',()=>{
 // The failure this guards is a narrow spike at whatever range line of sight first opened.
 const r=battle(180,140,404);
 assert(r.spread>45,'engagement distances span only '+r.spread.toFixed(0)+' m');
});

test('A firefight is not a firing squad, and men under fire use the ground',()=>{
 /* This replaced "the two sides close, in most battles". Whether two companies close with each
    other is the outcome of the fight, and a battle in which neither side can get across open
    ground under fire and both stay in cover exchanging fire at a hundred metres is a correct
    battle, not a failure. What must not happen is the degenerate fight: every man shot in the
    open because nobody takes cover, or every round a casualty. Loose bands, across four seeds. */
 let shots=0,down=0,exposed=0,watched=0;
 for(const seed of [404,77,1234,88]){
  const r=battle(180,140,seed),sim=r.sim;
  shots+=sim.stats.shots;
  down+=sim.units.filter(u=>!u.zombie&&(u.dead||u.incapacitated)).length;
  exposed+=r.exposed;watched+=r.watched;
 }
 console.log('  '+shots+' rounds, '+down+' men down: '+(shots/Math.max(1,down)).toFixed(0)+' rounds per casualty; '+
  (100*exposed/Math.max(1,watched)).toFixed(0)+'% of stationary men under a known threat exposed to it');
 assert(shots/Math.max(1,down)>=10,'a casualty every '+(shots/Math.max(1,down)).toFixed(1)+' rounds is a firing squad, not a firefight');
 assert(exposed/Math.max(1,watched)<.55,'most stationary men under fire had nothing between them and it');
});

test('A close map is a close fight',()=>{
 /* Whether anybody closes is up to them; how far apart the fighting is on a small map is not. */
 const small=battle(120,140,404),wide=battle(240,140,404);
 console.log('  median engagement '+small.median.toFixed(0)+' m on a 120 m map, '+wide.median.toFixed(0)+' m on a 240 m map');
 assert(small.count>20,'too little shooting on the small map to judge');
 assert(small.median<wide.median,'the fighting on a 120 m map was no closer than on a 240 m map');
 assert(small.p5<90,'even the closest fighting on a 120 m map starts at '+small.p5.toFixed(0)+' m');});

test('Long maps produce genuinely long shots',()=>{
 /* A share of the fire past 250 m, where this asked the median past 150 m (decided 2026-12-06, 7.310): on the quick fire
    plan, now the battle's own, close fire comes faster than far (Fitts' law, fire-pace.js), so a median over rounds
    measures how fast the near fighting fires as much as how far the long reaches (seed 404: the median 135 m, 45% of the
    fire past 250 m; on the classic plan 326 m and 58%). */
 const r=battle(480,200,404),far=r.shots.filter(s=>s.d>250).length/Math.max(1,r.shots.length);
 assert(far>.2,'only '+(100*far).toFixed(0)+'% of the fire past 250 m on a 480 m map');
 assert(r.shots.some(s=>s.d>250),'nothing engaged past 250 m with 480 m of ground');});

test('Drag bleeds velocity and energy downrange',()=>{
 S.settings={mode:'sandbox',mapSize:900,environment:'barren'};
 const s=new S(7);
 const w=S.weaponProfiles.m4a1,E0=.5*w.mass*w.speed*w.speed;
 assert(w.drag>0,'the carbine has no drag coefficient');
 s.projectiles=[{x:5,y:50,z:40,px:5,py:50,pz:40,vx:w.speed,vy:0,vz:0,team:0,owner:99,kind:'bullet',
  energy:E0,mass:w.mass,drag:w.drag,life:9,ignored:new Set(),bodyIgnored:new Set(),bounces:0}];
 let sample=null;
 for(let i=0;i<6000&&s.projectiles.length;i++){s.updateProjectiles(1/240);
  const p=s.projectiles[0];if(p&&!sample&&p.x-5>=300)sample={v:Math.hypot(p.vx,p.vy,p.vz),e:p.energy};}
 assert(sample,'the round never reached 300 m');
 assert(sample.v<w.speed*.8,'no meaningful velocity loss by 300 m: '+sample.v.toFixed(0)+' m/s');
 assert(sample.v>w.speed*.4,'velocity loss is implausibly severe: '+sample.v.toFixed(0)+' m/s');
 assert(sample.e<E0*.65,'energy did not follow velocity: '+sample.e.toFixed(0)+' J of '+E0.toFixed(0));});

test('The firing solution allows for the flight actually taking longer',()=>{
 // Aiming with d/muzzleVelocity under-predicts time of flight once drag is modelled, and
 // every long shot lands low. Elevation must therefore rise faster than the no-drag case.
 S.settings={mode:'sandbox',mapSize:900,environment:'barren'};
 const s=new S(3);
 const w=S.weaponProfiles.m4a1;
 const tofDrag=(Math.exp(w.drag*400)-1)/(w.drag*w.speed),tofNone=400/w.speed;
 assert(tofDrag>tofNone*1.1,'drag should stretch a 400 m flight appreciably');
 assert(tofDrag<tofNone*2,'time of flight has run away: '+tofDrag.toFixed(2)+' s');});

test('A long battle stays finite and bounded',()=>{
 const r=battle(240,200,11);
 for(const u of r.sim.units){
  assert(Number.isFinite(u.x)&&Number.isFinite(u.y)&&Number.isFinite(u.hp),'unit state went non-finite');
  assert(u.x>=-5&&u.x<=r.sim.map.w+5&&u.y>=-5&&u.y<=r.sim.map.h+5,'a unit left the map');}
 for(const p of r.sim.projectiles)assert(Number.isFinite(p.x+p.y+p.z+p.energy),'projectile state went non-finite');});

console.log(n+' combat checks passed');
