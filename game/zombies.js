/* GENERATED from src/zombies.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Horde behaviour and pressure for survival mode.

   Replaces per-zombie A* with a shared flow field. The old approach could not work at any
   scale and did not work at all at range: pathTo gives up after 12 000 expanded nodes, so a
   zombie spawning more than about 160 m from its target received an empty path, stood still
   forever, and — because a wave only ends when every zombie is dead — permanently stalled the
   wave counter. A single stuck walker was enough to end the game's difficulty curve at wave 1.

   One multi-source Dijkstra over a coarse grid replaces all of it: every zombie always has a
   downhill direction, the cost is paid once per rebuild rather than once per zombie, and the
   same field is what makes them appear to cooperate — they converge from every open approach
   instead of queueing along one route.

   The numbers here are difficulty tuning, not claims about anything.

   LIVING 1 (B; LIVING-PLAN §8.3 B, precinct.md §4.1) — the siege's defects, behind S.siegeHordeModel:
   - A wave comes in at the edge of the map on its bearing, and nowhere else: the old ring of 52-86 m round the
     headquarters was clamped to the map, so a bearing towards the near edge put the wave a few metres from the men,
     and a blocked point was drawn again anywhere on the map (in one battle of the 24, 156 of 1,136 stood up within
     10 m of a man). Now the point slides along the edge until it is open and 30 m from any defender; when there is
     no such point the wave waits at the edge. What the live cap will not take is held, not dropped.
   - A wave is the base curve (a garrison of six) times garrison/6: the ground that hears a garrison grows with its
     guns. It was .5 + .5 g/8, which made the siege lighter per man the more men there were (11.2 infected a man a
     minute at 6, 5.4 at 24).
   - The horde's field is seeded from what the horde has perceived (a survivor one of them has seen, where it saw
     him, for eight seconds; gunfire it heard; the stronghold), not from where every survivor is.
   - They see by the light at the man, as the outbreak's do (at night half as far as by day, more in a lit place).
   - A screamer screams where it is; it does not tell the horde where the man is.
   - A wounded one is slowed by its own share of hit points (the hp it was compared with was a 0-100 projection
     against the type's whole, so a brute was slowed by any graze).
   - Cover is torn at from arm's reach, not from seven metres off; and a hunter that cannot get at the man it is
     after because a barricade, a door or a piece of furniture is in the way tears at that (holdout.js's barricades). */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseThink=P.thinkUnit,baseMove=P.movementFactor,baseSound=P.sound,
      baseStep=P.step,baseDirector=P.survivalDirector,
      baseHit=P.applyProjectileHit,baseDamage=P.damage;
const SIEGE={on:true,
 perceived:8,              // seconds a survivor seen by one of them keeps seeding the field, where it was seen
 clear:30,                 // metres from any defender a wave member may come in
 inset:3,                  // metres inside the map edge it comes in at
 slide:4,                  // metres a step along the edge looking for an open point
 armReach:1.2,             // metres from the edge of a piece of cover it can tear at
 stuck:{secs:1.5,moved:.3},// a hunter that has gone no further than this in this long is blocked
 night:.5,                 // the least of its daylight sight it keeps in the dark (the outbreak's OB.sight.night)
 stats:{entries:0,nearest:Infinity,held:0,waited:0,tears:0}
};
S.siegeHordeModel=SIEGE;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('siegeHordeModel'))L.push('siegeHordeModel');}
const siegeOn=()=>SIEGE.on===true;
/* Stage 2 (Z4; STAGE2-PLAN §4.9, LIVING-PLAN §14 D13) — SIEGE HERDS. The wave director gives way to the countryside
   round the outpost: county rows (horde-county.js), 30 a square kilometre out to 3 km (base §2.4; a STARTING CONDITION,
   FICTION), dormant where they stand. They hear the garrison's own noise through the one level function, walk to it
   and gather the dormant they pass by the county's rules (its 100 m cells: a herd takes in what lies within one of
   its own), and come in at the edge on their bearing, never within 30 m of a defender (the siege's rule, kept). There
   is no wave and no trickle and no multiplier: what comes is what heard. A garrison that fires more, and more at
   once, is louder, heard further, by more; a quiet one is found later; a grenade or a machine gun reaches the far
   county; at night the countryside is quieter and the same shot carries further.
   THE STARTING CONDITION (labelled): the outpost has been found. For `past.ago` seconds before the battle opens
   (EST) the garrison has fired as a garrison in contact does (each man a round every `1/past.rate` seconds, EST, from
   the stronghold), and the county has been stepped through that time by its own rules: what reached the wire then
   was put down then (gone), what reaches it in the last `past.wire` seconds stands at the wire as the battle opens,
   and the rest is where that fire has left it: walking in, gathering others, or settled again closer. So the siege
   opens in the middle of its fight, and how big it is follows from the garrison, the light and the ground.
   The watches keep the old waves' clock (the relief comes when the tenth would have come, and the hold after it):
   the stipend each watch, as before. With the switch off, the waves, as at the First Night release. */
const HERD=Object.assign(S.siegeHerdModel||(S.siegeHerdModel={on:true}),{
 density:30,              // infected a km² in the countryside (base §2.4; STARTING CONDITION, FICTION)
 radius:3000,             // m from the middle of the map
 cell:100,                // m: the county's cells for the countryside
 past:{ago:600,rate:.5,wire:20},  // STARTING CONDITION, EST: s of contact before the battle; reports a man a second; s at the wire
 /* The countryside's own quiet, dB (EST: rural ambient, about 45 by day and 35 at night, against the town's 55 and 40 of
    sound-level.js; the US EPA's 1974 "Levels Document" puts rural day-night levels near 35-45 dB): what the county hears
    over (horde-county.js reads it for the siege's countryside). */
 background:{day:45,dusk:40,night:35},
 stats:{rows:0,pastDown:0,atWire:0,watches:0}
});
const herdsOn=(sim     )=>HERD.on===true&&!!(sim.county&&sim.county.mode==='siege');
/* How far it sees a man in the light he is standing in: the time of day's figure where nothing lights him, more where
   something does (senses.js levelAtCached; the outbreak reads the same, infected-mind.js).
   (By their own light 7.422) Its eyes were a man's, and by night they see by the one law of sight, as his do (eyesight.ts seen): of the
   22 m from which a walker notices a man by day, 21 by a full moon, 16 by starlight, 11 on an overcast night, and in a cellar
   nothing until he shows a light. The old floor gave it half of its day on every night, the darkest and the brightest. */
const EYES=(globalThis       ).CinderEyesight,WALKER=22;
const byLaw=()=>!!(EYES&&S.nightLit&&S.nightLit());
/* and as its own kind sees: m as above is a walker's; one that notices a man from `by` metres by day loses more of it to the dark the further that is */
S.infectedEye=(m     ,by     )=>m>0&&m<1&&byLaw()?m/(m+(1-m)*by/WALKER):m;
P.infectedLight=function(v     ){
 if(byLaw()&&this.luxOn)return EYES.seen(this.showLux?this.showLux(v,this.luxOn(v)):this.luxOn(v),WALKER);
 const floor=S.outbreakModel&&S.outbreakModel.sight?S.outbreakModel.sight.night:SIEGE.night;
 if(this.levelAtCached)return clamp(this.levelAtCached(v)*1.1,floor,1);
 return this.ambientLight?clamp(this.ambientLight()*1.1,floor,1):1;
};

const CELL=2;                    // flow-field resolution, metres
const ORTHO=10,DIAG=14;          // integer edge costs (Dial's buckets need small integers)
const BUCKETS=16;                // must exceed the largest edge cost
const SURVIVOR_SEED=0;           // a living survivor is the strongest attractor
const HQ_SEED=70*ORTHO;          // the headquarters pulls when no survivor is nearer
const NOISE_LIFE=9;              // seconds a gunshot keeps drawing the horde

/* hp and speed are relative to a rifleman. `breach` is damage per bite against cover, which
   is what stops the horde being held indefinitely by a doorway. */
const TYPES     ={
 walker  :{hp:95 ,speed:.85,sense:22,dmg:.12,rate:1.15,region:'arms'  ,breach:7 ,weight:44,color:'#618657',mark:2},
 runner  :{hp:62 ,speed:1.8,sense:34,dmg:.10,rate:.60,region:'chest' ,breach:4 ,weight:22,color:'#b27637',mark:2},
 brute   :{hp:280,speed:.62,sense:16,dmg:.30,rate:1.50,region:'chest' ,breach:34,weight:10,color:'#905582',mark:3.4},
 crawler :{hp:70 ,speed:.50,sense:14,dmg:.16,rate:1.00,region:'legs'  ,breach:3 ,weight:9,prone:true,color:'#6d7f4a',mark:1.5},
 screamer:{hp:80 ,speed:1.05,sense:46,dmg:.07,rate:1.30,region:'arms' ,breach:3 ,weight:9,scream:true,color:'#c9d14e',mark:2.4},
 bloater :{hp:150,speed:.55,sense:18,dmg:.14,rate:1.40,region:'abdomen',breach:12,weight:6,burst:true,color:'#8d6a3f',mark:2.8}
};
S.zombieTypes=TYPES;

/* Type mix shifts with the wave: early waves are almost all walkers, later ones bring the
   specialists that punish a static firing line. */
function rollType(sim     ,wave     ){
 const pool     =[];
 for(const [name,t] of (Object.entries(TYPES)       )){
  let w=t.weight;
  if(name==='walker')w*=Math.max(.35,1.6-wave*.12);
  else w*=clamp((wave-(name==='runner'?1:name==='screamer'?3:name==='crawler'?2:4))*.45,0,3.2);
  if(w>0)pool.push([name,w]);
 }
 let total     =0;for(const p of pool)total+=p[1];
 let r=sim.random()*total;
 for(const [name,w] of pool){r-=w;if(r<=0)return name;}
 return 'walker';
}

/* ------------------------------------------------------------------ flow field */
P.hordeState=function(){
 let H=this._horde;
 const fw=Math.max(1,Math.ceil(this.map.w/CELL)),fh=Math.max(1,Math.ceil(this.map.h/CELL));
 if(!H||H.fw!==fw||H.fh!==fh){
  const n=fw*fh;
  H=this._horde={fw,fh,n,
   cost:new Int32Array(n),pass:new Uint8Array(n),
   passVersion:-1,nextField:-1,noise:[],
   // Dial's buckets: one reusable array per distance class.
   buckets:Array.from({length:BUCKETS},()=>[])};
 }
 return H;
};
P.hordePassability=function(){
 const H=this.hordeState();
 if(H.passVersion===this.gridVersion)return H;
 H.passVersion=this.gridVersion;
 const pass=H.pass,fw=H.fw,cell=(gx     ,gy     )=>{pass[gy*fw+gx]=this.blocked(gx*CELL+(CELL>>1),gy*CELL+(CELL>>1),.45)?0:1;};
 /* Living 1 (operations.js regionalCells): only the cells something has changed under since the last time, exactly. */
 if(this.regionalCells&&this.regionalCells(H,CELL,.45,cell,pass))return H;
 for(let gy=0;gy<H.fh;gy++)for(let gx=0;gx<fw;gx++)cell(gx,gy);
 return H;
};
/* Multi-source Dijkstra. Seeds carry a starting cost, which is how priority is expressed:
   survivors at 0, the headquarters at a constant offset, gunfire somewhere between. */
P.hordeRebuildField=function(){
 const H=this.hordePassability(),fw=H.fw,fh=H.fh,cost=H.cost,pass=H.pass,buckets=H.buckets;
 const INF=0x7fffffff;
 cost.fill(INF);
 for(let i=0;i<BUCKETS;i++)buckets[i].length=0;
 const seed=(x     ,y     ,c     )=>{
  const gx=Math.floor(x/CELL),gy=Math.floor(y/CELL);
  if(gx<0||gy<0||gx>=fw||gy>=fh)return;
  const i=gy*fw+gx;
  if(!pass[i]||c>=cost[i])return;
  cost[i]=c;buckets[c%BUCKETS].push(i);
 };
 let sources=0;
 if(siegeOn()){
  /* What the horde has perceived: each survivor one of them has seen, where it saw him, while it is fresh. */
  const seen=H.seen;
  if(seen)for(const [id,s] of seen){if(s.until<=this.time){seen.delete(id);continue;}seed(s.x,s.y,SURVIVOR_SEED);sources++;}
 }else{
 for(const u of this.units)if(u.alive&&!u.zombie&&u.team===0){seed(u.x,u.y,SURVIVOR_SEED);sources++;}
 for(const v of this.vehicles||[])if(v.hp>0&&v.team===0){seed(v.x,v.y,SURVIVOR_SEED+8*ORTHO);sources++;}
 }
 const hq=this.hqs&&this.hqs[0];
 if(hq&&hq.hp>0&&hq.lure!==false){
  // Seed the ring around the building, since its own cells are impassable.
  for(let a=0;a<12;a++){const th=a/12*Math.PI*2;seed(hq.x+CinderDMath.cos(th)*4.2,hq.y+CinderDMath.sin(th)*4.2,HQ_SEED);}
  sources++;
 }
 for(const nz of H.noise)if(nz.until>this.time)seed(nz.x,nz.y,nz.seed);
 H.sources=sources;
 if(!sources)return H;

 let current=0,scanned=0;
 while(scanned<=BUCKETS){
  const bucket=buckets[current];
  if(!bucket.length){current=(current+1)%BUCKETS;scanned++;continue;}
  scanned=0;
  // Drain this distance class; new entries may land in it only via zero-cost edges (none).
  while(bucket.length){
   const i=bucket.pop(),c=cost[i];
   if(c%BUCKETS!==current)continue;             // stale entry from an improved relaxation
   const gx=i%fw,gy=(i-gx)/fw;
   for(let d=0;d<8;d++){
    const dx=d===0?1:d===1?-1:d===2?0:d===3?0:d===4?1:d===5?1:d===6?-1:-1;
    const dy=d===0?0:d===1?0:d===2?1:d===3?-1:d===4?1:d===5?-1:d===6?1:-1;
    const nx=gx+dx,ny=gy+dy;
    if(nx<0||ny<0||nx>=fw||ny>=fh)continue;
    const j=ny*fw+nx;
    if(!pass[j])continue;
    // No cutting a corner that both orthogonal neighbours block.
    if(dx&&dy&&!pass[gy*fw+nx]&&!pass[ny*fw+gx])continue;
    const nc=c+(dx&&dy?DIAG:ORTHO);
    if(nc<cost[j]){cost[j]=nc;buckets[nc%BUCKETS].push(j);}
   }
  }
  current=(current+1)%BUCKETS;scanned++;
 }
 return H;
};
/* Lowest-cost neighbouring cell, or null at a local minimum (walled in, or no route). */
P.hordeGradient=function(x     ,y     ){
 const H=this._horde;if(!H)return null;
 const fw=H.fw,fh=H.fh,cost=H.cost,pass=H.pass;
 const gx=Math.floor(x/CELL),gy=Math.floor(y/CELL);
 if(gx<0||gy<0||gx>=fw||gy>=fh)return null;
 let best=-1,bestCost=cost[gy*fw+gx];
 for(let d=0;d<8;d++){
  const dx=d===0?1:d===1?-1:d===2?0:d===3?0:d===4?1:d===5?1:d===6?-1:-1;
  const dy=d===0?0:d===1?0:d===2?1:d===3?-1:d===4?1:d===5?-1:d===6?1:-1;
  const nx=gx+dx,ny=gy+dy;
  if(nx<0||ny<0||nx>=fw||ny>=fh)continue;
  const j=ny*fw+nx;
  if(!pass[j])continue;
  if(cost[j]<bestCost){bestCost=cost[j];best=j;}
 }
 if(best<0)return null;
 const bx=best%fw,by=(best-bx)/fw;
 return{x:bx*CELL+(CELL>>1),y:by*CELL+(CELL>>1),cost:bestCost};
};

/* ------------------------------------------------------------------ noise */
/* Gunfire is the horde's best sense. Firing from a fixed position is what draws them onto it,
   which is the whole point: a static firing line should not be a safe one. */
P.hordeNoise=function(x     ,y     ,strength     ){
 const H=this.hordeState();
 for(const nz of H.noise){
  if(Math.abs(nz.x-x)<7&&Math.abs(nz.y-y)<7){
   nz.until=this.time+NOISE_LIFE;
   nz.seed=Math.min(nz.seed,Math.round(NOISE_SEED_FOR(strength)));
   return;}
 }
 if(H.noise.length>48)H.noise.shift();
 H.noise.push({x,y,until:this.time+NOISE_LIFE,seed:Math.round(NOISE_SEED_FOR(strength))});
};
function NOISE_SEED_FOR(strength     ){return clamp(46-strength*30,4,46)*ORTHO;}

P.sound=function(type     ,p     ){
 baseSound.call(this,type,p);
 if(this.mode!=='survival')return;
 const strength=(type==='blast'?1:type==='rocket'?.9:type==='mg'?.75:type==='rifle'?.6:type==='reload'?.12:.25)*
  (p&&p.suppressor&&(type==='rifle'||type==='mg')?.35:1);   // a suppressed report does not carry (stealth.js)
 if(strength>.2)this.hordeNoise(p.x,p.y,strength);
 /* Living 1: the street's county (the House; horde-county.js) hears it as a level, through the one function. */
 if(this.county&&this.soundEvent&&S.soundLevelModel&&S.soundLevelModel.on&&p){const s=this.soundSourceLevel(type,p);if(s)this.soundEvent(s.kind,p.x,p.y,s);}
};


/* ------------------------------------------------------------------ damage

   The human wound model is wrong for these in every way that matters: it kills through blood
   loss and shock, incapacitates on pain, and clears the victim's path on every hit. Applied to
   a zombie that meant one rifle round anywhere on the body reliably stopped it, and any hit at
   all staggered it to a halt — so a firing line could hold an unlimited number of them at
   range. Structural damage only, no shock, no bleeding, and the head is worth far more than
   the body. `hp` is kept as a 0-100 projection so the renderer and movement code still work. */
P.zombieHealth=function(u     ){
 const t=TYPES[u.zombie]||TYPES.walker;
 if(u.zhp===undefined){u.zhp=t.hp;u.zhpMax=t.hp;}
 return t;
};
P.applyProjectileHit=function(u     ,p     ){
 if(!u.zombie)return baseHit.call(this,u,p);
 if(u.dead)return;
 const t=this.zombieHealth(u);
 const region=this.hitRegion?this.hitRegion(u,p):'chest',energy=Math.max(0,p.energy);
 const mult=({brain:8,chest:1,abdomen:.75,arms:.35,legs:.5}       )[region]||1;
 u.lastHit={region,energy:Math.round(energy),severity:+(energy/1200).toFixed(2),time:this.time};
 this.stats.zombieHits=(this.stats.zombieHits||0)+1;
 /* The brain is what moves them: a round that reaches it puts one down, whatever it is, if it has the energy to
    go through bone (The infected 5.3). Eight times a body hit was nearly that for a rifle, and not for a pistol
    against a brute, which took three rounds through the head to stop. */
 if(region==='brain'&&energy>=HEAD.skull){
  u.zhp=0;u.hp=1;this.stats.zombieHeadKills=(this.stats.zombieHeadKills||0)+1;
  this.incapacitate(u,true,'head destroyed');return;
 }
 const dmg=energy/1000*26*mult;
 u.zhp-=dmg;
 /* Legs shot through do not hold it up. A walker whose legs have taken enough comes on on its belly. */
 if(region==='legs'&&!t.prone&&!u.zcrawl){
  u.zlegs=(u.zlegs||0)+dmg;
  if(u.zlegs>=t.hp*HEAD.legs){u.zcrawl=true;u.posture='prone';u.path=[];}
 }
 u.hp=Math.max(1,Math.round(100*clamp(u.zhp/t.hp,0,1)));
 // A solid hit checks the advance for a moment. It does not stop it.
 if(mult>=1&&this.random()<.3)u.staggerUntil=this.time+.3;
 if(u.zhp<=0)this.incapacitate(u,true,'put down');
};

/* ---- the head (The infected 5.3) -------------------------------------------------------------------

   They stop when the brain does; everywhere else a round only does damage, and it takes two or three rifle
   rounds in the body to put a walker down and six or seven in a brute. A man who knows that, and who can hold
   steady enough at the range to hit something the size of a head, aims at the head — and who does is not a flag on
   the man. Before each shot at one of them he weighs the rounds it would take him at the head (one, if it hits,
   and how often he hits a box twenty-three centimetres across from where he is, with the hands he has now) against
   the rounds it would take him at the body (enough hits to finish it, and how often he hits that). A steady shot
   close in goes for the head; a frightened man, a tired one, one on the move, or anybody at a long range keeps to
   the body, where his rounds at least land. Nothing is drawn for it: it is the same spread his next round will be
   drawn from (sim.js `shoot`), worked out in advance. */
const HEAD={
 w:.23,h:.29,             // the brain's box, standing (wounds.js `bodyVolumes`)
 bodyW:.36,bodyH:.87,     // chest and abdomen together, standing
 bodyMult:.9,             // a body hit, chest and abdomen taken together
 skull:150,               // joules a round needs to reach the brain through bone: any service round does
 legs:.45                 // share of a type's hit points in leg wounds that puts it on its belly
};
S.headModel=HEAD;
const ZCRAWL=.55;           // a walker on its belly, as a share of its pace (a born crawler is .5 of a man's)
/* The half-width, in radians each way, of where the next round could go: sim.js's `shoot` spread, not drawn. */
P.expectedSpread=function(u     ,target     ){
 const spec=this.weaponSpec?this.weaponSpec(u):null;
 const crossing=target&&!target.vehicle&&target.path&&target.path.length?(target.pace==='sprint'?.014:target.pace==='run'?.009:.004):0;
 const base=this.baseSpread?this.baseSpread(u,target,crossing)
  :.008+u.suppression*.06+u.fatigue*.012+(u.path.length?(this.movingSpread?this.movingSpread(u):.025):0)+(100-u.hp)*.00025+crossing;
 return base*(spec&&spec.spread||(u.weapon==='MG'?1.5:1))*(u.posture==='prone'?.55:u.posture==='crouch'?.75:1)*(u.braced?.7:1);
};
/* The share of rounds aimed at the middle of a box w wide and h high that land in it from d metres, the error
   spread evenly over ±s radians each way — as sim.js draws it. */
const shareIn=(w     ,h     ,s     ,d     )=>{const e=2*s*d;return Math.min(1,w/Math.max(e,1e-6))*Math.min(1,h/Math.max(e,1e-6));};
S.shareIn=shareIn;// (Frame of mind 7.313) the same share for a man weighing his own round (frame-of-mind.ts)
P.headShotBetter=function(u     ,target     ){
 if(!target||!target.zombie||target.dead||u.zombie||u.vehicle||u.mountShooter)return false;
 const spec=this.weaponSpec?this.weaponSpec(u):null,energy=spec&&spec.energy||0;
 /* (zbody.ts S.skullModel) with the head as structures, the band of the head his round ends one in (headStopZone), and
    the share of the rounds in it that do; none, and the head is not worth it to him */
 const z=this.zSkullOn&&this.zSkullOn()&&this.headStopZone?this.headStopZone(target.posture==='prone'?'prone':target.posture==='crouch'?'crouch':'stand',energy,spec):undefined;
 if(z===null||z===undefined&&energy<HEAD.skull)return false;
 const t=this.zombieHealth(target),d=Math.max(1,dist(u,target)),s=this.expectedSpread(u,target);
 const f=target.posture==='prone'?.5:target.posture==='crouch'?.7:1;
 const pHead=z?shareIn(z.w,z.hi-z.lo,s,d)*z.share:shareIn(HEAD.w,HEAD.h*f,s,d),pBody=shareIn(HEAD.bodyW,HEAD.bodyH*f,s,d);
 const hits=Math.max(1,Math.ceil(Math.max(0,target.zhp??t.hp)/(energy/1000*26*HEAD.bodyMult)));
 return pHead>0&&1/pHead<hits/Math.max(pBody,1e-6);
};
const baseAim=P.aimPointFor;
if(baseAim)P.aimPointFor=function(u     ,target     ){
 if(!this.headShotBetter(u,target))return baseAim.call(this,u,target);
 const was=u.aimFor;u.aimFor='head';
 this.stats.zombieHeadAims=(this.stats.zombieHeadAims||0)+1;
 try{return baseAim.call(this,u,target);}finally{u.aimFor=was;}
};
P.damage=function(u     ,n     ,owner     ){
 if(!u.zombie)return baseDamage.call(this,u,n,owner);
 if(u.dead)return;
 const t=this.zombieHealth(u);
 u.zhp-=n*1.1;                                   // blast trauma still tears them apart
 u.hp=Math.max(1,Math.round(100*clamp(u.zhp/t.hp,0,1)));
 if(u.zhp<=0)this.incapacitate(u,true,'blast');
};

/* ------------------------------------------------------------------ behaviour */
P.movementFactor=function(u     ){
 if(u.zombie){const t=TYPES[u.zombie]||TYPES.walker;
  // Wounded limbs slow a zombie but never stop it.
  /* Living 1: by its own share of hit points (u.hp is that share out of a hundred); it was compared with the type's
     whole, so a brute (280) was slowed by any graze and a runner (62) hardly ever. */
  const hurt=siegeOn()?u.hp<35:u.hp<t.hp*.35;
  /* Stage 2: the muscle it has left, by the days since it turned (infected-stage.js; 1 with the switch off) */
  const mus=S.zStageModel&&S.zStageModel.on===true&&S.infectedMuscle?S.infectedMuscle(u,this.time):1;
  return baseMove.call(this,u)*t.speed*(hurt?.8:1)*(u.zcrawl?ZCRAWL:1)*mus;}
 /* Stage 2: a man among the rows of the store walks as the crowd round him lets him (z-store.js, Weidmann's relation
    on the density zc_begin counted round him this step); with no store, as before. */
 const f=baseMove.call(this,u),Z=this.Z;
 return Z&&Z.open?f*Z.crowdFactor(u):f;
};

/* Coarse bucket index of nearby zombies, rebuilt each step. Used for spreading out: a horde
   that stacks into a single file is a queue, not a horde. */
P.hordeCrowd=function(){
 const H=this.hordeState(),size=4;
 const w=Math.ceil(this.map.w/size)+1;
 const crowd=H.crowd||(H.crowd=new Map());
 crowd.clear();
 for(const u of this.infectedAll()){
  if(!u.alive||!u.zombie)continue;
  const k=(Math.floor(u.y/size)*w+Math.floor(u.x/size));
  let list=crowd.get(k);if(!list)crowd.set(k,list=[]);
  list.push(u);
 }
 H.crowdW=w;H.crowdSize=size;
 return H;
};
P.hordeSeparation=function(u     ){
 const H=this._horde;if(!H||!H.crowd)return null;
 const size=H.crowdSize,w=H.crowdW;
 const cx=Math.floor(u.x/size),cy=Math.floor(u.y/size);
 let sx=0,sy=0,n=0;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
  const list=H.crowd.get((cy+dy)*w+(cx+dx));
  if(!list)continue;
  for(let i=0;i<list.length;i++){
   const v=list[i];if(v===u)continue;
   const ex=u.x-v.x,ey=u.y-v.y,d2=ex*ex+ey*ey;
   if(d2>0&&d2<2.9){const d=Math.sqrt(d2);sx+=ex/d;sy+=ey/d;n++;}
  }
 }
 if(!n)return null;
 return{x:sx/n,y:sy/n};
};

P.thinkUnit=function(u     ){
 if(!u.zombie)return baseThink.call(this,u);
 if(!u.alive)return;
 if(siegeOn())return this.hordeThink(u);
 const t=this.zombieHealth(u);
 u.suppression=0;                                  // the dead do not get pinned
 if(this.time<(u.staggerUntil||0)){u.path=[];return;}
 u.posture=t.prone||u.zcrawl?'prone':'stand';
 u.seen=[];

 // Sight: nearest survivor within this type's sense radius and line of sight.
 let prey=null,preyDist=Infinity;
 for(const v of this.units){
  if(!v.alive||v.zombie||v.team!==0)continue;
  const d=dist(u,v);
  if(d>t.sense||d>=preyDist)continue;
  if(!this.sight(u,v))continue;
  prey=v;preyDist=d;
 }
 // A screamer that sees prey drags the whole horde onto it.
 if(prey&&t.scream&&this.time>(u.screamAt||0)){
  u.screamAt=this.time+6;
  this.hordeNoise(prey.x,prey.y,1);
  // Was emitting a rifle report, which is both wrong and misleading to the player.
  this.sound('scream',{x:u.x,y:u.y,indoor:this.indoors(u),voice:'zombie'});
 }

 /* (The line 7.31) One sent somewhere and still roused (zs.target before zs.until, sent by the line, or by the county the line
    on its way: zs.sent) walks there while it sees nobody, as the outbreak's mind has it walk (infected-mind.js); it stood
    where it was put before, because this mind only knew the headquarters. Only the line's: the siege's own come in to its
    field as they always have. */
 const zs=u.zs;
 if(!prey&&zs&&zs.sent&&zs.target&&(zs.until||0)>this.time&&dist(u,zs.target)>3){u.intent='Walking on';this.hordeSteer(u,zs.target.x,zs.target.y);return;}
 const hq=this.hqs&&this.hqs[0];
 const target=prey||(hq&&hq.hp>0&&hq.lure!==false?hq:null);
 if(!target)return;
 const reach=target.fixture?4.2:1.5;
 const range=dist(u,target);

 if(range<reach){
  u.path=[];
  u.intent=target.fixture?'Tearing at the headquarters':'Attacking survivor';
  if(this.time>(u.meleeAt||0)){
   u.meleeAt=this.time+t.rate;
   if(target.fixture)target.hp-=t.breach*(target.fixture==='hq'?.45:1);
   /* With the hand-to-hand model loaded an attack is an EXCHANGE — the man can fend it off,
      and the infected can get hold of him — rather than a guaranteed wound. Without it, the
      original always-lands attack stands. */
   else if(this.meleeAttack){if(this.zReach)this.zReach(u,target);else this.meleeAttack(u,target);}
   else this.addWound(target,this.random()<.45?t.region:'arms',t.dmg,'melee',0,u.id);
  }
  return;
 }

 // Close and visible: run it down directly, no field lookup needed.
 if(prey&&preyDist<t.sense){
  u.intent='Hunting survivor';
  /* Straight for him at the last. */
  this.hordeSteer(u,prey.x,prey.y,clamp((preyDist-4)/12,0,1));
  return;
 }

 // Otherwise follow the shared field downhill.
 const step=this.hordeGradient(u.x,u.y);
 if(step){
  u.intent='Drawn toward the living';
  this.hordeSteer(u,step.x,step.y);
  return;
 }
 // No downhill neighbour: walled in. Tear down whatever is in the way.
 this.hordeBreach(u,t);
};

/* ---- Living 1: the horde with its own eyes (S.siegeHordeModel) ------------------------------------------------- */
/* The man nearest of those it can see, by its type's sight in the light he is standing in: {v, d} or null. Looked for
   in the men index's squares near it, not over every unit on the field. */
P.hordeSees=function(u     ,t     ){
 let prey=null,preyDist=Infinity;
 const stageOn=!!(S.zStageModel&&S.zStageModel.on===true&&S.infectedSight);
 const look=(v     )=>{
  if(!v||!v.alive||v.zombie||v.team!==0||v.editorRemoved||v.lifted)return;
  const dx=v.x-u.x,dy=v.y-u.y;if(Math.abs(dx)>t.sense||Math.abs(dy)>t.sense)return;
  const d=Math.hypot(dx,dy);
  /* Stage 2: and by its eyes, as long dead as it is (infected-stage.js; 1 with the switch off or its turning unknown) */
  if(d>t.sense*S.infectedEye(this.infectedLight(v),t.sense)*(stageOn?S.infectedSight(u,!((v._speed||0)>.3||v.path&&v.path.length),this.time):1)||d>=preyDist)return;
  if(!this.sight(u,v))return;
  prey=v;preyDist=d;
 };
 if(this.menNear){const near=this.menNear(u.x,u.y,t.sense,this._hordeNear||(this._hordeNear=[]));for(let i=0;i<near.length;i++)look(this.unitById(near[i]));}
 else for(const v of this.units)look(v);
 return prey?{v:prey,d:preyDist}:null;
};
/* At it, or after it: the bite (or the stronghold's walls) within reach, else straight at him at the last; and if he
   cannot be got at for a barricade or a door in the way, at that. True if it did either. The reach for a man goes
   through P.zReach (z-store.js; STAGE2-PLAN D-S2-12, HYBRID A.4), the one function melee wraps; its body in Stage 2 is
   the same exchange (meleeAttack), so the battle is the same. */
P.hordeAct=function(u     ,t     ,target     ,range     ){
 const reach=target.fixture?4.2:1.5;
 if(range<reach){
  u.path=[];
  u.intent=target.fixture?'Tearing at the headquarters':'Attacking survivor';
  if(this.time>(u.meleeAt||0)){
   u.meleeAt=this.time+t.rate;
   if(target.fixture)target.hp-=t.breach*(target.fixture==='hq'?.45:1);
   else if(this.meleeAttack){if(this.zReach)this.zReach(u,target);else this.meleeAttack(u,target);}
   else this.addWound(target,this.random()<.45?t.region:'arms',t.dmg,'melee',0,u.id);
  }
  return true;
 }
 if(!target.fixture&&this.hordeTear(u,t,target))return true;
 return false;
};
/* A hunter that has stopped getting closer, with something it can break between it and the man within its reach,
   tears at it. What it can break is what a body can: a barricade, a door or a board, furniture, glass. */
const TEARABLE=new Set(['wood','glass','barricade','furniture','cloth','plaster']);
P.hordeTear=function(u     ,t     ,target     ){
 const S_=SIEGE.stuck,now=this.time;
 if(u._zpt==null||Math.hypot(u.x-u._zpx,u.y-u._zpy)>S_.moved){u._zpx=u.x;u._zpy=u.y;u._zpt=now;return false;}
 if(now-u._zpt<S_.secs||!this.ray)return false;
 const dx=target.x-u.x,dy=target.y-u.y,l=Math.hypot(dx,dy)||1,k=Math.min(l,SIEGE.armReach+.6);
 const hit=this.ray({x:u.x,y:u.y,z:.7},{x:u.x+dx/l*k,y:u.y+dy/l*k,z:.7});
 const o=hit&&hit.o;
 if(!o||!(o.hp>0)||o.fixture==='hq'||!(o.barricade||TEARABLE.has(o.material)))return false;
 u.path=[];u.angle=CinderDMath.atan2(dy,dx);u.intent='Tearing at what is in the way';
 if(now>(u.meleeAt||0)){
  u.meleeAt=now+t.rate;
  o.hp-=t.breach;SIEGE.stats.tears++;
  if(o.hp<=0){if(this.requestGridRebuild)this.requestGridRebuild();else this.rebuildSpatial();}
 }
 return true;
};
P.hordeThink=function(u     ){
 const t=this.zombieHealth(u);
 u.suppression=0;
 if(this.time<(u.staggerUntil||0)){u.path=[];return;}
 u.posture=t.prone||u.zcrawl?'prone':'stand';
 u.seen=[];
 const seen=this.hordeSees(u,t),prey=seen&&seen.v,preyDist=seen?seen.d:Infinity;
 if(prey){
  /* What it saw, the horde's field knows from now: where he was, for a few seconds. */
  const H=this.hordeState(),m=H.seen||(H.seen=new Map());
  m.set(prey.id,{x:prey.x,y:prey.y,until:this.time+SIEGE.perceived});
  /* A screamer screams where it is: the field is drawn to the scream, not to the man it saw. */
  if(t.scream&&this.time>(u.screamAt||0)){
   u.screamAt=this.time+6;
   this.hordeNoise(u.x,u.y,1);
   this.sound('scream',{x:u.x,y:u.y,indoor:this.indoors(u),voice:'zombie'});
  }
 }
 /* (The line 7.31) One sent somewhere and still roused (zs.target before zs.until, sent by the line, or by the county the line
    on its way: zs.sent) walks there while it sees nobody, as the outbreak's mind has it walk (infected-mind.js); it stood
    where it was put before, because this mind only knew the headquarters. Only the line's: the siege's own come in to its
    field as they always have. */
 const zs=u.zs;
 if(!prey&&zs&&zs.sent&&zs.target&&(zs.until||0)>this.time&&dist(u,zs.target)>3){u.intent='Walking on';this.hordeSteer(u,zs.target.x,zs.target.y);return;}
 const hq=this.hqs&&this.hqs[0];
 const target=prey||(hq&&hq.hp>0&&hq.lure!==false?hq:null);
 if(!target)return;
 const range=prey?preyDist:dist(u,target);
 if(this.hordeAct(u,t,target,range))return;
 if(prey){
  u.intent='Hunting survivor';
  this.hordeSteer(u,prey.x,prey.y,clamp((preyDist-4)/12,0,1));
  return;
 }
 const step=this.hordeGradient(u.x,u.y);
 if(step){u.intent='Drawn toward the living';this.hordeSteer(u,step.x,step.y);return;}
 this.hordeBreach(u,t);
};

/* Set a short waypoint so the existing mover handles speed, terrain and collision. */
P.hordeSteer=function(u     ,tx     ,ty     ,drift=1){
 /* Stage 2 (z-store.js): a row of the store walks to the point itself, wandering by `drift` and shouldering through the
    others in the body core (z-core.js); the old waypoint, separation and drift below are for units. */
 if(u.isRow){u.Z.steer(u,tx,ty,drift);return;}
 const sep=this.hordeSeparation(u);
 let dx=tx-u.x,dy=ty-u.y;
 const len=Math.hypot(dx,dy)||1;
 dx/=len;dy/=len;
 /* Each drifts its own way off the line of the field, and wanders a little as it goes: a horde comes
    across the width of a street, not in single file down the middle of it following the one downhill
    route. From a hash of the zombie and the moment, not the battle's dice. */
 if(drift>0){
  const k=(((Math.imul((u.id|0)+1,2654435761)>>>0)/4294967296-.5)*.9+CinderDMath.sin(this.time*.45+(u.id|0)*1.7)*.3)*drift;
  const px=-dy,py=dx;dx+=px*k;dy+=py*k;
 }
 if(sep){dx+=sep.x*.55;dy+=sep.y*.55;}
 const n=Math.hypot(dx,dy)||1;
 const reach=Math.min(len,2.4);
 u.path=[{x:clamp(u.x+dx/n*reach,1,this.map.w-1),y:clamp(u.y+dy/n*reach,1,this.map.h-1)}];
};

/* Cover that blocks the horde is cover the horde removes. This is what stops a single doorway
   holding a wave forever. */
P.hordeBreach=function(u     ,t     ){
 let best=null,bestD=Infinity;
 if(siegeOn()){
  /* Living 1: what it can reach, measured to the edge of the thing, not to its middle seven metres off. */
  for(const o of this.objects){
   if(o.hp<=0||o.fixture==='hq')continue;
   const ex=Math.max(0,Math.abs(u.x-o.x)-(o.w||0)/2),ey=Math.max(0,Math.abs(u.y-o.y)-(o.d||0)/2),d=Math.hypot(ex,ey);
   if(d<=SIEGE.armReach&&d<bestD){best=o;bestD=d;}
  }
 }else
 for(const o of this.objects){
  if(o.hp<=0||o.fixture==='hq')continue;
  const d=dist(u,o);
  if(d<7&&d<bestD){best=o;bestD=d;}
 }
 if(!best){u.intent='Milling';u.path=[];return;}
 u.intent='Tearing at cover';
 u.path=[];
 if(this.time>(u.meleeAt||0)){
  u.meleeAt=this.time+t.rate;
  best.hp-=t.breach;
  if(best.hp<=0)this.rebuildSpatial();
 }
};

/* ------------------------------------------------------------------ pressure */
P.spawnWave=function(){
 const m=this.modeState;
 m.wave++;m.waveActive=true;
 const count=this.hordeWaveSize(m.wave);
 this.hordeSpawn(count,m.wave);
 this.log('WAVE '+m.wave,count+' infected converging from every approach.');
};
/* Wave size scales with the garrison as well as with the wave.

   The mode asks how many survivors you start with, so the pressure has to answer. A fixed
   curve tuned for eight people is an instant loss for three and a walkover for twenty, which
   turns the setting into a cliff rather than a choice. Pegged to eight, so the existing feel
   is unchanged at the old default, and the curve still grows faster than linearly because a
   defended position gets stronger over time and something has to outpace it. */
P.hordeWaveSize=function(wave     ){
 const garrison=Math.max(1,this.modeState?.garrison||8);
 const scale=.5+.5*(garrison/8);
 /* Lower than the curve this replaced. That one was tuned against a survivor position that
    could buy fresh rifle sections between waves; this one is not reinforced at all, so the
    same pressure was a guaranteed loss somewhere around wave six however well anybody played. */
 /* And the growth lower again (Drills 2.9): that curve was fitted while two in three of the horde stood
    stuck somewhere on the map — no downhill route out of a courtyard — and never arrived. Now every one
    of them comes, from every side, and heard coming; the same numbers overran the position by wave five.
    The opening wave is left where it was — it must still outnumber the survivors twice over to be a
    problem at all — and what comes after it grows more slowly. */
 /* Living 1 (precinct.md §4.1): the curve as it stood for a garrison of six, times garrison/6 — the ground that hears
    a garrison grows with its guns. At six it is the wave it was; at 24 it is twice what .5+.5g/8 gave. */
 if(siegeOn())return Math.max(6,Math.round((12+(wave*wave*1.0+wave*4.5)*HORDE_GROWTH)*(.5+.5*6/8)*garrison/6));
 return Math.max(6,Math.round((12+(wave*wave*1.0+wave*4.5)*HORDE_GROWTH)*scale));
};
/* And up again (Infected 5.3): the men now go for the head when they can hit it, and put the infected down with two
   rounds each where they needed three. At the old growth a party of six went the whole ten waves on most seeds; at
   1.0 it falls in the middle waves as it did, and a good run still gets out the far end. Difficulty, not a claim. */
const HORDE_GROWTH=1;
P.hordeSpawn=function(count     ,wave     ){
 const live=this.infectedAll().filter((u     )=>u.zombie&&u.alive).length;
 const cap=this.hordeCap||(this.hordeCap=380);
 const room=Math.max(0,cap-live);
 const n=Math.min(count,room);
 // Queue rather than materialise: creating 300 soldiers in one step costs tens of
 // milliseconds and shows up as a visible hitch exactly when a wave lands.
 this.hordeQueue=(this.hordeQueue||0)+n;
 this.hordeQueueWave=wave;
 /* Living 1: what the cap will not take now is held at the edge and comes in as room frees, not dropped. */
 if(siegeOn()&&count>n){this.hordeHeld=(this.hordeHeld||0)+count-n;SIEGE.stats.held=Math.max(SIEGE.stats.held,this.hordeHeld);}
 return n;
};
P.hordeDrain=function(){
 if(siegeOn())return this.hordeDrainEdge();
 const pending=this.hordeQueue||0;
 if(!pending)return;
 const batch=Math.min(pending,25);
 this.hordeQueue=pending-batch;
 const wave=this.hordeQueueWave||1;
 for(let i=0;i<batch;i++){
  let p=this.hordeEntry(wave);
  for(let tries=0;this.blocked(p.x,p.y)&&tries<24;tries++)
   p={x:4+this.random()*(this.map.w-8),y:4+this.random()*(this.map.h-8)};
  const kind=rollType(this,wave);
  const t=TYPES[kind];
  const u=this.newInfantry(1,'RIFLE','HORDE',p);
  u.zombie=kind;u.roe='hold';u.stanceOrder='stand';u.cooldown=0;
  u.zhp=t.hp;u.zhpMax=t.hp;u.hp=100;
  u.posture=t.prone?'prone':'stand';
 }
};


/* Each wave picks one or two bearings and arrives along them. Sprinkling arrivals evenly
   around the border feeds them to the defence a few at a time, which is exactly how a wave of
   three hundred gets processed by thirty rifles without ever becoming a crisis. */
P.hordeEntry=function(wave     ){
 if(this.hordeApproachWave!==wave){
  this.hordeApproachWave=wave;
  this.hordeApproach=[this.random()*Math.PI*2];
  if(wave>=4)this.hordeApproach.push(this.random()*Math.PI*2);
  if(wave>=8)this.hordeApproach.push(this.random()*Math.PI*2);
 }
 const bearings=this.hordeApproach;
 const th=bearings[Math.floor(this.random()*bearings.length)]+(this.random()-.5)*.7;
 /* Emerge from the surrounding district, not from the map border. Spawning at the edge put
    most of the horde on a hundred-metre walk, so a wave of three hundred delivered a trickle
    to the defences and the count on the map never became pressure at the wall. */
 const hq=this.hqs&&this.hqs[0];
 const cx=hq?hq.x:this.map.w/2,cy=hq?hq.y:this.map.h/2;
 if(siegeOn())return this.hordeEdgePoint(th,cx,cy);
 const reach=52+this.random()*34;
 return{x:clamp(cx+CinderDMath.cos(th)*reach,3,this.map.w-3),
        y:clamp(cy+CinderDMath.sin(th)*reach,3,this.map.h-3)};
};
/* Living 1: where the bearing th from (cx, cy) leaves the map, a few metres in; along the edge from there, both ways in
   turn, to the first point that is open ground and SIEGE.clear from every defender on his feet. Null if there is none:
   the wave waits at the edge. */
P.hordeEdgePoint=function(th     ,cx     ,cy     ){
 const W=this.map.w,H=this.map.h,i=SIEGE.inset,x0=i,y0=i,x1=W-i,y1=H-i,pw=x1-x0,ph=y1-y0,per=2*(pw+ph);
 const dx=CinderDMath.cos(th),dy=CinderDMath.sin(th);
 let s=Infinity;
 if(dx>1e-9)s=Math.min(s,(x1-cx)/dx);else if(dx<-1e-9)s=Math.min(s,(x0-cx)/dx);
 if(dy>1e-9)s=Math.min(s,(y1-cy)/dy);else if(dy<-1e-9)s=Math.min(s,(y0-cy)/dy);
 if(!(s>=0&&s<1e9))s=0;
 const ex=clamp(cx+dx*s,x0,x1),ey=clamp(cy+dy*s,y0,y1);
 /* The point's place round the edge: the top left to the right, down the right, the bottom back, up the left. */
 const along=Math.abs(ey-y0)<1e-6?ex-x0:Math.abs(ex-x1)<1e-6?pw+(ey-y0):Math.abs(ey-y1)<1e-6?pw+ph+(x1-ex):2*pw+ph+(y1-ey);
 const at=(a     )=>{a=((a%per)+per)%per;
  if(a<pw)return{x:x0+a,y:y0};a-=pw;
  if(a<ph)return{x:x1,y:y0+a};a-=ph;
  if(a<pw)return{x:x1-a,y:y1};a-=pw;
  return{x:x0,y:y1-a};};
 const men=[];for(const v of this.units)if(v.team===0&&!v.zombie&&v.alive&&!v.editorRemoved&&!v.incapacitated)men.push(v);
 const clear=SIEGE.clear,c2=clear*clear;
 for(let k=0;k*SIEGE.slide<=per/2;k++){
  for(const sign of k?[1,-1]:[1]){
   const p=at(along+sign*k*SIEGE.slide);
   if(this.blocked(p.x,p.y,.4))continue;
   let ok=true,near=Infinity;
   for(const v of men){const ddx=v.x-p.x,ddy=v.y-p.y,d2=ddx*ddx+ddy*ddy;if(d2<c2){ok=false;break;}if(d2<near)near=d2;}
   if(!ok)continue;
   SIEGE.stats.entries++;SIEGE.stats.nearest=Math.min(SIEGE.stats.nearest,Math.sqrt(near));
   return p;
  }
 }
 SIEGE.stats.waited++;
 return null;
};
/* The queue, drained at the edge (Living 1): the held come off the edge into the queue as the cap has room; a wave
   member with nowhere open to come in waits there. */
P.hordeDrainEdge=function(){
 const cap=this.hordeCap||(this.hordeCap=380);
 if(this.hordeHeld>0){
  let live=0;for(const u of this.infectedAll())if(u.zombie&&u.alive)live++;
  const room=Math.max(0,cap-live-(this.hordeQueue||0)),k=Math.min(room,this.hordeHeld);
  if(k>0){this.hordeHeld-=k;this.hordeQueue=(this.hordeQueue||0)+k;}
 }
 const pending=this.hordeQueue||0;
 if(!pending)return;
 const batch=Math.min(pending,25);
 const wave=this.hordeQueueWave||1;
 let made=0;
 for(let i=0;i<batch;i++){
  const p=this.hordeEntry(wave);
  if(!p)break;
  const kind=rollType(this,wave);
  const t=TYPES[kind];
  const u=this.newInfantry(1,'RIFLE','HORDE',p);
  u.zombie=kind;u.roe='hold';u.stanceOrder='stand';u.cooldown=0;
  u.zhp=t.hp;u.zhpMax=t.hp;u.hp=100;
  u.posture=t.prone?'prone':'stand';
  u.zEntered=this.time;
  made++;
 }
 this.hordeQueue=pending-made;
};

/* Waves no longer wait politely for the previous one to be cleared. They overlap, and a thin
   trickle keeps arriving between them, so there is never a window with nothing on the map. */
P.survivalDirector=function(m     ){
 if(this.aftermath)return;
 if(!this.hordeTuning)this.hordeTuning={trickleAt:0,startedAt:this.time};
 for(const u of this.infectedAll())if(u.zombie&&!u.alive&&!u.rewarded){
  u.rewarded=true;
  const t=TYPES[u.zombie]||TYPES.walker;
  /* Deliberately small. Paying a bounty proportional to the horde makes the horde fund the
     defence that stops it: at the old rate a wave of 350 paid for more riflemen than it could
     kill, so every increase in pressure made the player stronger. Income is now mostly the
     per-wave stipend, which does not scale with how much is on the map. */
  m.credits[0]+=1+Math.round(t.hp/90);
  m.kills++;
  /* Bloaters go off when killed — here, in the siege, unless infection.js has them going off everywhere (Living 1). */
  if(t.burst&&!(this.infectionOwns&&this.infectionOwns('burst')))this.blast({x:u.x,y:u.y,z:.4,owner:u.id,team:1});
 }
 const live=this.infectedAll().filter((u     )=>u.zombie&&u.alive).length;
 m.waveActive=live>0;

 /* Once the last wave is out, the player wins by holding for a while rather than by tracking
    down every straggler. Requiring the map to be empty turned the finish into a long, dull
    sweep that the defenders had no reason to leave the headquarters for. */
 if(m.wave>=m.maxWaves){
  if(!m.holdUntil)m.holdUntil=this.time+120;
  if(this.time>=m.holdUntil||live===0){
   this.result='VICTORY';
   this.endReason='Held through '+m.maxWaves+' waves of infected';
   return;
  }
 }
 const herds=herdsOn(this);
 if(m.wave<m.maxWaves&&this.time>=m.nextWave){
  // Each wave is given less warning than the last.
  m.nextWave=this.time+Math.max(26,64-m.wave*4);
  const before=m.wave;
  /* Stage 2 (Z4): with the herds, a watch passes; nothing is sent */
  if(herds){m.wave++;HERD.stats.watches++;const C=this.county,R=this.countyReport?this.countyReport():null;
   this.log('WATCH '+m.wave,R?R.coming+' of them on the move out there, '+R.held+' at the wire.':'The watch changes.');}
  else this.spawnWave();
  if(before>0)m.credits[0]+=55+before*14;                        // survival stipend, not a clear bonus
 }
 // Between waves, a steady dribble of walkers finds its own way in.
 // The trickle stops once the last wave is out, or the field never empties and the player
 // can never actually win.
 const tuning=this.hordeTuning;
 if(!herds&&m.wave>0&&m.wave<m.maxWaves&&this.time>=tuning.trickleAt){
  tuning.trickleAt=this.time+Math.max(5,20-m.wave*1.2);
  this.hordeSpawn(Math.min(4,1+Math.floor(m.wave/3)),m.wave);
 }
};

/* ------------------------------------------------------------------ step */
P.step=function(dt     ){
 if(this.mode==='survival'){
  const H=this.hordeState();
  if(this.time>=H.nextField){
   // Rebuild rate scales with map area so a large map does not pay it every frame.
   H.nextField=this.time+clamp(H.n/26000,.28,1.1);
   H.noise=H.noise.filter((nz     )=>nz.until>this.time);
   this.hordeRebuildField();
  }
  this.hordeCrowd();
  this.hordeDrain();
 }
 baseStep.call(this,dt);
};

})();
