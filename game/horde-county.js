/* GENERATED from src/horde-county.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (B) — the county: the infected beyond the edge of the map, as rows that hear, walk, gather others and come
   in by the roads (LIVING-PLAN §3.5-3.7; precinct.md §2.4, §4).

   The town's missions counted their infected by the map's area and their waves by the wave's number: a section and a
   battalion met the same town, and the bigger the party the thinner the town per man (the relay 15 a man, the nests 6,
   the evacuation 17, against 39-74 in the siege; difficulty notes §6). There is no multiplier here. Beyond the edge
   lies more of the same town, and what comes in is what heard the fight, walked to it, and picked up others on the
   way. A bigger party fires more, and more often at once, and carries launchers: louder, so heard further, by more.

   THE ROWS. Each infected off the map is a row (typed arrays, about 60 bytes): where it is, its excitation and its
   own time constant, a target and how strongly and when it was set, its type, its walking speed, whether it is
   following, the cluster it walks with, its person id (the town's), its own dice count, and its state:
     OFF   beyond the edge;          HELD  at the edge, waiting to come in;
     ON    a unit on the map;        GONE  put down.
   Every infected of the battle is a row: those the mission places on the map and every one that comes in later are
   ON rows with their unit's id, so each is in exactly one place every second (the tests sum them).

   ONCE A SECOND (the step's end; Tier 2's 1 Hz exchange, LIVING-PLAN §2.7, kept on one thread: what is applied at
   second T was worked out from the battle up to T - 1):
   - what the battle heard is handed over (every sound, through sound-level.js), summed by 100 m cell;
   - each row hears it by the one level function (B from the ground between); over the background and the margin, its
     excitation rises by how far, and its target is the sound's place with an error of a tenth of the range;
   - a drawn row walks toward its target at its own speed (walkers 1.2-1.6 m/s, runners 2.6-3.6; brutes, bloaters and
     crawlers slower), by the streets (1.3 metres walked for every metre straight, EST), its excitation falling away
     (roused to dormant in 45-90 s, FICTION): a lull of a minute and a half stops the flow and they settle where they
     are, closer;
   - a dormant row in a cell that movers pass through falls in with them by the quorum (n^k/(n^k+Q^k) a second, Q 3,
     k 2.5, EST) and walks where they walk: hordes gather the dormant as they cross the county;
   - movers in one cell going to one target cell are a cluster; clusters form, take in joiners, merge, and split
     where two sources pull them apart, and the county's log keeps it, so a horde reaching the edge has a history;
   - a row that reaches the edge comes in at the nearest road mouth within 80 m (else where it is), as a unit with its
     excitation, target, type and person id (outbreak.js spawnInfected's state). Above the live budget it is HELD:
     a live row at the edge, hearing, settling, following, wandering off again if its target moves; never a frozen
     count. Every second the hold is not empty is logged, and its peak is kept.

   THE STARTING CONDITION (labelled as such: LIVING-PLAN §2.9, §14 D14). The army's town "lost for a week" has
   400 infected a square kilometre beyond the edge times the mission's own density (FICTION: about 40 % of a town of
   1,000-1,500 a square kilometre, precinct.md §2.4, §4), dormant, out to 2.5 km from the middle of the map (EST: a
   town of 25,000). The House's
   street has 500 a square kilometre from the next street (100 m out) to 500 m. Those are the week's: how far the outbreak
   has gone is the player's choice of STARTING CONDITION (Living 1b, outbreak.js S.outbreakStageModel), and it scales both
   by the share of the town turned (early, the second day, an eighth of them and no bloaters; overrun, three weeks, 1.9
   times). Where a town is attached (town.js),
   the rows are the register's infected (town.reg.infected) and the town's own turning adds them (S.countyAddRow);
   nothing here is drawn for it.

   S.hordeCountyModel.on is the switch (S.livingSwitches). With it on, the town missions have no waves. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;

const KINDS=['walker','runner','brute','crawler','screamer','bloater'];
const OFF=0,HELD=1,ON=2,GONE=3;
const COUNTY     ={
 on:true,
 radius:{outbreak:2500,house:500},       // m from the middle of the map (a town of 25,000: about 19 km2)
 inner:{outbreak:0,house:100},           // m beyond the edge where the county starts
 density:{outbreak:400,house:500},       // infected a km² (STARTING CONDITION, FICTION), the outbreak's times M.density
 cell:{big:100,small:20},                // m: the county's cells (a small map, small cells)
 detour:1.3,                             // street metres a straight metre (EST)
 speed:{walker:[1.2,1.6],runner:[2.6,3.6],brute:[1,1.3],crawler:[.35,.55],screamer:[1.2,1.6],bloater:[.8,1.1]},
 calm:[45,90],dormant:.05,                // s from roused to dormant, each its own (FICTION; as infected-mind.js)
 hear:{base:.3,per:25},
 err:{share:.1,max:60},
 follow:{Q:3,k:2.5,E:.3,pass:.9},
 arrive:5,                               // m: at its target
 budget:{outbreak:900,house:120,town:900},// live infected on the map; above it the rows are held (cost, not difficulty)
 mouth:80,                               // m along the edge to a road's mouth
 clearOfMen:6,                           // m: nothing comes in on top of a man
 inset:3,                                // m inside the edge it comes in at
 logCap:60000,                           // entries kept in each of the county's logs (formation; the edge)
 stats:{rows:0,woken:0,entered:0,heldPeak:0,heldSeconds:0,joins:0,deaths:0,clusters:0,seconds:0}
};
S.hordeCountyModel=COUNTY;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('hordeCountyModel'))L.push('hordeCountyModel');}
const on=()=>COUNTY.on===true;
const param=(n     ,d     )=>{try{return S.livingParam?S.livingParam(n):d;}catch(e){return d;}};

/* ---- the rows (pure data: typed arrays and plain records, no reference into the battle) -------------------------- */
const COLS     ={x:Float64Array,y:Float64Array,E:Float32Array,Et:Float64Array,tau:Float32Array,tx:Float64Array,ty:Float64Array,
 tS:Float32Array,tT:Float64Array,kind:Uint8Array,state:Uint8Array,follow:Uint8Array,arrived:Uint8Array,cluster:Int32Array,
 pid:Int32Array,dn:Uint32Array,unit:Int32Array,speed:Float32Array,ta:Float64Array};
S.countyNew=function(spec     ){
 spec=spec||{};
 const C     ={kind:'county',mode:spec.mode||'outbreak',seed:spec.seed|0,ox:spec.ox||0,oy:spec.oy||0,W:spec.W||0,H:spec.H||0,
  n:0,cap:0,nextCluster:1,alias:{},log:[],entries:[],holdLog:[],inbox:[],pending:[],lastSec:null,mouths:spec.mouths||[],
  budget:spec.budget||COUNTY.budget[spec.mode]||900,cell:spec.cell||COUNTY.cell.big,
  stats:{woken:0,entered:0,heldPeak:0,heldSeconds:0,joins:0,deaths:0,recruits:0,wokenBySound:0,rowsAtStart:0}};
 for(const k in COLS)C[k]=new COLS[k](0);
 return C;
};
function grow(C     ,need     ){
 if(C.cap>=need)return;
 const cap=Math.max(64,need,C.cap*2);
 for(const k in COLS){const a=new COLS[k](cap);a.set(C[k].subarray(0,C.n));C[k]=a;}
 C.cap=cap;
}
/* The row's own dice: the county's seed, its id, its own count. */
const rdice=(C     ,i     )=>{C.dn[i]++;return S.livingDice?S.livingDice(C.seed,i+0x2c0f,C.dn[i]):.5;};
/* A row, in the county's (town) metres: {x, y, kind, E, tx, ty, pid, state, unit, tau, speed, cluster}. Returns its id. */
S.countyAddRow=function(C     ,r     ){
 const i=C.n;grow(C,i+1);C.n++;
 C.x[i]=r.x;C.y[i]=r.y;C.kind[i]=Math.max(0,KINDS.indexOf(r.kind||'walker'));
 C.E[i]=r.E||0;C.Et[i]=r.t||0;C.dn[i]=0;
 C.tau[i]=r.tau||(COUNTY.calm[0]+rdice(C,i)*(COUNTY.calm[1]-COUNTY.calm[0]))/CinderDMath.ln(1/COUNTY.dormant);
 const sp=COUNTY.speed[KINDS[C.kind[i]]]||COUNTY.speed.walker;
 C.speed[i]=r.speed||sp[0]+rdice(C,i)*(sp[1]-sp[0]);
 C.tx[i]=r.tx??NaN;C.ty[i]=r.ty??NaN;C.tS[i]=0;C.tT[i]=-1e9;
 C.state[i]=r.state??OFF;C.follow[i]=0;C.arrived[i]=0;C.cluster[i]=r.cluster||0;
 C.pid[i]=r.pid??-1;C.unit[i]=r.unit??-1;
 /* Stage 2 (Z3): when it turned, battle seconds (infected-stage.js), NaN if nobody knows */
 C.ta[i]=r.turnedAt!=null?+r.turnedAt:NaN;
 COUNTY.stats.rows++;
 return i;
};
const eAt=(C     ,i     ,t     )=>C.E[i]>0?C.E[i]*CinderDMath.exp(-(t-C.Et[i])/(C.tau[i]||60)):0;
function excite(C     ,i     ,t     ,e     ){const now=eAt(C,i,t);C.E[i]=Math.max(now,Math.min(1,e));C.Et[i]=t;}
function clog(C     ,e     ){if(C.log.length<COUNTY.logCap)C.log.push(e);}
/* Union-find over clusters: a merged cluster answers as the one it joined. */
function root(C     ,c     ){let k=c;while(C.alias[k])k=C.alias[k];if(k!==c)C.alias[c]=k;return k;}

/* ---- the county for this battle ------------------------------------------------------------------------------------ */
/* Made when the battle is set up (below) or asked for by a plug-in: an empty county over this battle's window. Where a
   town is attached its rows are the register's infected (town.reg.infected), in town metres. */
P.countyEnsure=function(mode     ){
 if(this.county)return this.county;
 const T=this.town,pl=T&&T.plan,win=pl&&pl.window;
 const ox=win?win.x:0,oy=win?win.y:0;
 const small=Math.min(this.map.w,this.map.h)<200;
 const C=S.countyNew({mode:mode||(T?'town':'outbreak'),seed:((this.operationSeed||this.seed||1)^0xc0417)>>>0,ox,oy,W:this.map.w,H:this.map.h,
  cell:small?COUNTY.cell.small:COUNTY.cell.big,mouths:this.countyMouths()});
 let K=C;
 if(T){
  T.reg=T.reg||{};
  if(T.reg.infected&&T.reg.infected.kind==='county'){
   /* The town's own rows, over this window: what was a unit of another battle is a row where it was. */
   K=T.reg.infected;K.ox=ox;K.oy=oy;K.W=this.map.w;K.H=this.map.h;K.mouths=C.mouths;K.cell=C.cell;K.inbox=[];K.pending=[];K.lastSec=null;
   for(let i=0;i<K.n;i++)if(K.state[i]===ON||K.state[i]===HELD){K.state[i]=OFF;K.unit[i]=-1;}
  }else T.reg.infected=C;
 }
 this.county=K;
 /* The infected already on the map are rows, ON, from the start. */
 for(const u of this.infectedAll())if(u.zombie&&u.alive&&!u.editorRemoved&&u.zrow==null)u.zrow=S.countyAddRow(K,{x:u.x+ox,y:u.y+oy,kind:u.zombie,state:ON,unit:u.id,t:this.time,E:0,pid:u.pid});
 return K;
};
/* Where the roads leave the map: a road's end within 8 m of the edge (district-gen.js roads). Battle metres. */
P.countyMouths=function(){
 const W=this.map.w,H=this.map.h,out=[];
 for(const r of this.roads||[]){
  const pts=r.points||r.pts||[];if(!pts.length)continue;
  for(const p of [pts[0],pts[pts.length-1]]){
   const x=Array.isArray(p)?p[0]:p.x,y=Array.isArray(p)?p[1]:p.y;
   if(!(x>-1e9&&y>-1e9))continue;
   if(Math.min(x,y,W-x,H-y)<8)out.push({x:clamp(x,COUNTY.inset,W-COUNTY.inset),y:clamp(y,COUNTY.inset,H-COUNTY.inset)});
  }
 }
 return out;
};
/* The STARTING CONDITION: dormant rows over the county's cells beyond the window (see the head of this file). */
P.countySeed=function(C     ,density     ,radius     ,inner     ,noBloat     ){
 const W=C.W,H=C.H,c=C.cell,cx=W/2,cy=H/2,lam=density*c*c/1e6;
 const i0=Math.floor((cx-radius)/c),i1=Math.ceil((cx+radius)/c),j0=Math.floor((cy-radius)/c),j1=Math.ceil((cy+radius)/c);
 const OB=S.outbreakModel,night=(this.timeOfDay||(S.settings&&S.settings.timeOfDay))==='night';
 let k=0,seedCell=0;
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
  const x0=i*c,y0=j*c,x1=x0+c,y1=y0+c;
  seedCell++;
  /* Not the window: what is on the map is the mission's. */
  if(x1>-inner&&x0<W+inner&&y1>-inner&&y0<H+inner)continue;
  if(Math.hypot(x0+c/2-cx,y0+c/2-cy)>radius)continue;
  const d=()=>S.livingDice(C.seed,seedCell*7919+0x5eed,k++);
  let n=Math.floor(lam);if(d()<lam-n)n++;
  for(let m=0;m<n;m++){
   /* The type from the outbreak's mix (the army's town: a STARTING CONDITION; a town's register gives bodies). */
   let kind='walker';
   if(OB&&OB.mix){let x=d(),acc=0;for(const [kk,w] of Object.entries     (OB.mix)){acc+=w*(kk==='runner'&&night?1.5:1);if(x<=acc){kind=kk;break;}}}
   /* Early in the outbreak (Living 1b, outbreak.js's stage) nobody has been dead long enough to bloat. */
   if(noBloat&&kind==='bloater')kind='walker';
   /* Stage 2 (Z3): as long dead as the STARTING CONDITION has the county, on its own dice (infected-stage.js) */
   const age=this.zStartAge?this.zStartAge():null;if(age!=null)kind=S.zStageKind(kind,age);
   S.countyAddRow(C,{x:x0+d()*c+C.ox,y:y0+d()*c+C.oy,kind,t:this.time,turnedAt:age!=null?this.time-age:null});
  }
 }
 C.stats.rowsAtStart=C.n;
 clog(C,{t:this.time,kind:'start',n:C.n,what:'STARTING CONDITION: '+density+' a km2 beyond the edge, to '+radius+' m'+(C.stage?' (the outbreak '+C.stage+')':'')});
 return C;
};
/* Living 1b: how far the outbreak has gone (outbreak.js S.outbreakStageModel) makes the county: the turned share of the
   town beyond the edge, as a multiple of the week's (the densities above are the week's), and no bloaters early. Null
   with the stage's switch off: the week's county, as it was. */
function stageOf(sim     ){
 const O=sim.outbreak;
 if(O)return O.stageScale||null;
 if(sim.scenario==='house'&&S.outbreakStageKey){const k=S.outbreakStageKey(S.settings,'house');return k?S.outbreakStageScale(k):null;}
 return null;
}

/* ---- set-up: the outbreak's town, and the House's street ----------------------------------------------------------- */
const setup=P.setup;
P.setup=function(){
 setup.call(this);
 if(!on())return;
 const O=this.outbreak;
 if(O){
  const M=O.M,plugin=M&&M.plugin;
  /* A plug-in's mission says whether it has a county (a town's window brings its own, from the register). */
  const want=plugin&&plugin.county!==undefined?plugin.county:M&&M.county!==undefined?M.county:(M&&M.density>0);
  if(!want)return;
  const C=this.countyEnsure(this.town?'town':'outbreak');
  const SC=stageOf(this);if(SC)C.stage=SC.key;
  if(!this.town)this.countySeed(C,COUNTY.density.outbreak*(M.density||1)*(SC?SC.turned:1),COUNTY.radius.outbreak,COUNTY.inner.outbreak,!!(SC&&!SC.stage.bloat));
  C.budget=COUNTY.budget[this.town?'town':'outbreak'];
  /* Stage 2: with the infected as rows of the store (z-store.js) the hold is for memory, not cost: they come in as they
     come, and wait at the edge only above the store's bound (STAGE2-PLAN §4.6). */
  if(this.zWanted&&this.zWanted()&&S.zStoreModel&&S.zStoreModel.rowsMax)C.budget=S.zStoreModel.rowsMax;
  return;
 }
 if(this.scenario==='house'){
  const C=this.countyEnsure('house');
  C.budget=COUNTY.budget.house;
  const SC=stageOf(this);if(SC)C.stage=SC.key;
  this.countySeed(C,COUNTY.density.house*(SC?SC.turned:1),COUNTY.radius.house,COUNTY.inner.house,!!(SC&&!SC.stage.bloat));
  return;
 }
 /* Stage 2 (Z4): the siege's countryside (zombies.js S.siegeHerdModel) */
 if(this.mode==='survival'&&S.siegeHerdModel&&S.siegeHerdModel.on===true)this.siegeHerdsSetup();
};
/* The siege's countryside: rows over it, and the fight before the battle opened (zombies.js, its head). */
P.siegeHerdsSetup=function(){
 const H=S.siegeHerdModel;
 const C=this.countyEnsure('siege');
 C.cell=H.cell;C.budget=this.hordeCap||(this.hordeCap=380);
 this.countySeed(C,H.density,H.radius,0,false);
 H.stats.rows+=C.n;
 /* the past: the garrison firing as it does, from the stronghold, heard by the county second by second */
 const hq=this.hqs&&this.hqs[0]||{x:this.map.w/2,y:this.map.h/2};
 let g=0;for(const u of this.units)if(u.team===0&&u.alive&&!u.zombie)g++;
 const s=this.soundSourceLevel?this.soundSourceLevel('rifle',{x:hq.x,y:hq.y,indoor:false}):null;
 const L=(s?s.L1:144)+10*CinderDMath.log10(Math.max(1,g*H.past.rate));
 const t0=this.time,src=[{x:hq.x+C.ox,y:hq.y+C.oy,L1:L,indoor:0,kind:'rifle'}];
 let down=0;
 try{
  for(let k=H.past.ago;k>=1;k--){
   this.time=t0-k;
   const out=this.countyStep(C,Math.floor(this.time),src.map(e=>Object.assign({},e)));
   /* what reached the wire before the last seconds was met and put down then */
   if(k>H.past.wire)for(const o of out)if(o.kind==='enter'&&C.state[o.id]===HELD){C.state[o.id]=GONE;down++;}
  }
 }finally{this.time=t0;}
 let wire=0;for(let i=0;i<C.n;i++)if(C.state[i]===HELD)wire++;
 H.stats.pastDown+=down;H.stats.atWire+=wire;
 clog(C,{t:t0,kind:'start',n:C.n,what:'STARTING CONDITION: the countryside, '+H.density+' a km2 to '+H.radius+' m; found '+H.past.ago+' s ago: '+down+' put down before, '+wire+' at the wire'});
 return C;
};
/* The countryside is quieter than the town: the siege's county hears over its own background (zombies.js
   S.siegeHerdModel.background), by the battle's light; everywhere else, sound-level.js's. */
const background=P.soundBackground;
if(background)P.soundBackground=function(){
 const C=this.county,H=S.siegeHerdModel;
 if(C&&C.mode==='siege'&&H&&H.on===true&&H.background){
  const tod=this.timeOfDay||(S.settings&&S.settings.timeOfDay)||'day';
  const v=H.background[tod];if(v!=null)return v;
 }
 return background.apply(this,arguments);   // (the wheat 7.30.2: the place goes on to sound-level.js, which reads it)
};
/* What the county is doing now: {beyond, coming, held, entered}. */
P.countyReport=function(){
 const C=this.county;if(!C)return null;
 let off=0,moving=0,held=0;const t=this.time;
 for(let i=0;i<C.n;i++){const s=C.state[i];if(s===OFF){off++;if(!C.arrived[i]&&eAt(C,i,t)>=COUNTY.dormant&&C.tx[i]===C.tx[i])moving++;}else if(s===HELD)held++;}
 return{beyond:off,coming:moving,held,entered:C.stats.entered};
};

/* Every infected that comes onto the map later (a nest's brood, the dead getting up, a plug-in's) is a row, ON. */
const spawnInfected=P.spawnInfected;
if(spawnInfected)P.spawnInfected=function(p     ,kind     ,mode     ,state     ){
 const u=spawnInfected.call(this,p,kind,mode,state);
 const C=this.county;
 if(C&&on()&&u.zrow==null)u.zrow=S.countyAddRow(C,{x:u.x+C.ox,y:u.y+C.oy,kind:u.zombie,state:ON,unit:u.id,t:this.time,pid:u.pid});
 return u;
};
const houseSpawn=P.houseSpawn;
if(houseSpawn)P.houseSpawn=function(p     ,index     ){
 const u=houseSpawn.call(this,p,index);
 const C=this.county;
 if(C&&on()&&u&&u.zrow==null)u.zrow=S.countyAddRow(C,{x:u.x+C.ox,y:u.y+C.oy,kind:u.zombie,state:ON,unit:u.id,t:this.time});
 return u;
};

/* What the battle heard: every sound, for the second's exchange. */
if(S.soundHearers)S.soundHearers.add('county',function(           ev     ){
 const C=this.county;if(!C||!on())return;
 if(C.inbox.length<20000)C.inbox.push({x:ev.x+C.ox,y:ev.y+C.oy,L1:ev.single!=null?ev.single:ev.L1,indoor:ev.indoor?1:0,kind:ev.kind});
});

/* ---- the second's exchange -------------------------------------------------------------------------------------- */
if(S.onStepEnd)S.onStepEnd('hordeCounty',function(         ){
 const C=this.county;if(!C||!on()||this.result)return;
 const T=Math.floor(this.time+1e-9);
 if(C.lastSec===T)return;
 if(C.lastSec==null){C.lastSec=T;return;}
 C.lastSec=T;COUNTY.stats.seconds++;
 /* a. what was worked out at the last second, applied now */
 const out=C.pending;C.pending=[];
 this.countyApply(C,out);
 /* b, c. what the battle did since, to the rows, for the next */
 const inputs=C.inbox;C.inbox=[];
 C.pending=this.countyStep(C,T,inputs);
});

/* The live infected on the map. */
P.countyLive=function(){let n=0;for(const u of this.infectedAll())if(u.zombie&&u.alive&&!u.editorRemoved)n++;return n;};
/* Where a row at the edge comes in: the nearest road mouth along the edge within COUNTY.mouth, else where it is; open
   ground, and not on top of a man (along the edge from there, a few metres at a time). Battle metres, or null. */
P.countyEntryPoint=function(bx     ,by     ){
 const W=this.map.w,H=this.map.h,i=COUNTY.inset;
 let p={x:clamp(bx,i,W-i),y:clamp(by,i,H-i)};
 const C=this.county;
 let best=null,bd=COUNTY.mouth;
 for(const m of C&&C.mouths||[]){const d=Math.hypot(m.x-p.x,m.y-p.y);if(d<bd){bd=d;best=m;}}
 if(best)p={x:best.x,y:best.y};
 const men=[];for(const v of this.units)if(v.team===0&&!v.zombie&&v.alive&&!v.editorRemoved)men.push(v);
 const clear=C&&C.mode==='siege'&&S.siegeHordeModel?S.siegeHordeModel.clear:COUNTY.clearOfMen,cl2=clear*clear;
 const horizontal=Math.min(p.y,H-p.y)<Math.min(p.x,W-p.x);
 for(let k=0;k<=10;k++)for(const s of k?[1,-1]:[1]){
  const q=horizontal?{x:clamp(p.x+s*k*4,i,W-i),y:p.y}:{x:p.x,y:clamp(p.y+s*k*4,i,H-i)};
  if(this.blocked(q.x,q.y,.4))continue;
  let ok=true;for(const v of men){const dx=v.x-q.x,dy=v.y-q.y;if(dx*dx+dy*dy<cl2){ok=false;break;}}
  if(ok)return this.standable?this.standable(q,.3):q;
 }
 return null;
};
/* Apply the second's outputs: rows at the edge come in, as far as the budget lets them. */
P.countyApply=function(C     ,out     ){
 let live=this.countyLive();
 for(const o of out){
  if(o.kind!=='enter')continue;
  const i=o.id;if(C.state[i]!==HELD)continue;
  if(live>=C.budget)continue;
  const p=this.countyEntryPoint(C.x[i]-C.ox,C.y[i]-C.oy);
  if(!p)continue;
  const u=this.countySpawn(C,i,p);
  if(!u)continue;
  live++;C.state[i]=ON;C.unit[i]=u.id;C.stats.entered++;COUNTY.stats.entered++;
  if(C.entries.length<COUNTY.logCap)C.entries.push({t:this.time,row:i,cluster:C.cluster[i]?root(C,C.cluster[i]):0,x:Math.round(p.x),y:Math.round(p.y)});
 }
};
/* A row as a unit at p (battle metres), carrying its state. */
P.countySpawn=function(C     ,i     ,p     ){
 const kind=KINDS[C.kind[i]]||'walker',t=this.time,E=eAt(C,i,t);
 let target=null;
 const tx=C.tx[i]-C.ox,ty=C.ty[i]-C.oy;
 if(tx===tx&&ty===ty)target={x:clamp(tx,2,this.map.w-2),y:clamp(ty,2,this.map.h-2)};
 const dice=()=>rdice(C,i);
 let u;
 /* (The line 7.31) A county the line made (C.line) brings them in by the same maker as the outbreak's. */
 if(this.spawnInfected&&(this.outbreak||C.line)){
  const ta=C.ta[i];
  u=this.spawnInfected(p,kind,E>COUNTY.dormant?'ALERT':'IDLE',{E,target,tau:C.tau[i],pid:C.pid[i]>=0?C.pid[i]:null,row:i,cause:'county',dice,turnedAt:ta===ta?ta:null});
  if(C.line&&!this.outbreak&&u&&u.zs)u.zs.sent=true;
 }else{
  const TY=S.zombieTypes[kind]||S.zombieTypes.walker;
  u=this.newInfantry(1,'RIFLE','HORDE',p);
  u.zombie=kind;u.roe='hold';u.stanceOrder='stand';u.cooldown=0;u.rounds=0;
  u.zhp=TY.hp;u.zhpMax=TY.hp;u.hp=100;u.posture=TY.prone?'prone':'stand';u.zrow=i;
  u.angle=dice()*Math.PI*2;
  if(C.ta[i]===C.ta[i])u.turnedAt=C.ta[i];
 }
 u.zEntered=t;
 return u;
};

/* The rows, one second on (to battle second T), from the sounds of the second before. Returns the outputs. */
P.countyStep=function(C     ,T     ,inputs     ){
 const out=[],t=this.time,W=C.W,H=C.H,ox=C.ox,oy=C.oy,n=C.n,c=C.cell;
 const thr=(this.soundThreshold?this.soundThreshold():60);
 /* The rows on the map: where their units are, and which have been put down. */
 for(let i=0;i<n;i++){
  if(C.state[i]!==ON)continue;
  const u=this.unitById(C.unit[i]);
  if(!u||!u.alive||u.editorRemoved||!u.zombie){C.state[i]=GONE;C.stats.deaths++;COUNTY.stats.deaths++;continue;}
  C.x[i]=u.x+ox;C.y[i]=u.y+oy;
 }
 /* Hearing: the second's sounds summed by cell, each a source. */
 const src=new Map();
 for(const s of inputs){
  const k=Math.floor((s.x)/c)*100003+Math.floor((s.y)/c)+(s.kind==='groan'?7e9:0);
  let a=src.get(k);if(!a)src.set(k,a={e:0,x:0,y:0,shell:0,kind:s.kind});
  const e=Math.pow(10,s.L1/10);a.e+=e;a.x+=s.x*e;a.y+=s.y*e;if(s.indoor)a.shell+=e;
 }
 const sources=[];
 const shellLoss=(param('shellLoss',{windowsOpen:10}).windowsOpen||10);
 for(const a of src.values()){
  const L1=10*CinderDMath.log10(a.e)-(a.shell/a.e>.5?shellLoss:0);
  const sx=a.x/a.e,sy=a.y/a.e,reach=this.soundReach?this.soundReach(L1,0,thr):0;
  if(reach>0)sources.push({x:sx,y:sy,L1,reach,kind:a.kind,B:this.soundBAt(sx-ox,sy-oy)});
 }
 if(sources.length)for(let i=0;i<n;i++){
  const st=C.state[i];if(st!==OFF&&st!==HELD)continue;
  const x=C.x[i],y=C.y[i];
  let best=0,bs=null,br=0;
  for(const s of sources){
   const dx=x-s.x,dy=y-s.y,r2=dx*dx+dy*dy;if(r2>s.reach*s.reach)continue;
   const r=Math.sqrt(r2),B=(s.B+this.soundBAt((x+s.x)/2-ox,(y+s.y)/2-oy)+this.soundBAt(x-ox,y-oy))/3;
   const ex=S.receivedLevel(s.L1,r,B)-thr;
   if(ex>best){best=ex;bs=s;br=r;}
  }
  if(!bs)continue;
  const was=eAt(C,i,t);
  excite(C,i,t,COUNTY.hear.base+best/COUNTY.hear.per);
  const cur=C.tx[i]===C.tx[i]?C.tS[i]*CinderDMath.exp(-(t-C.tT[i])/(C.tau[i]||60)):-Infinity;
  if(C.tx[i]!==C.tx[i]||C.arrived[i]||best>=cur-3||C.follow[i]){
   const err=Math.min(COUNTY.err.max,br*COUNTY.err.share);
   C.tx[i]=bs.x+(rdice(C,i)-.5)*2*err;C.ty[i]=bs.y+(rdice(C,i)-.5)*2*err;C.tS[i]=best;C.tT[i]=t;C.arrived[i]=0;C.follow[i]=0;
  }
  if(was<COUNTY.dormant){C.stats.woken++;C.stats.wokenBySound++;COUNTY.stats.woken++;}
 }
 /* Walking, and coming to the edge. */
 const inWin=(x     ,y     )=>x>=ox&&x<=ox+W&&y>=oy&&y<=oy+H;
 for(let i=0;i<n;i++){
  const st=C.state[i];if(st!==OFF&&st!==HELD)continue;
  if(C.arrived[i]||C.tx[i]!==C.tx[i])continue;
  const E=eAt(C,i,t);if(E<COUNTY.dormant){if(C.follow[i])C.follow[i]=0;continue;}
  const x=C.x[i],y=C.y[i],dx=C.tx[i]-x,dy=C.ty[i]-y,d=Math.hypot(dx,dy);
  /* Its target is in the window: at the edge, it wants in. */
  if(st===HELD){if(inWin(C.tx[i],C.ty[i]))out.push({kind:'enter',id:i});else C.state[i]=OFF;if(C.state[i]===HELD)continue;}
  if(d<COUNTY.arrive){C.arrived[i]=1;continue;}
  const step=Math.min(d,C.speed[i]/COUNTY.detour);
  let nx=x+dx/d*step,ny=y+dy/d*step;
  if(inWin(nx,ny)&&!inWin(x,y)){
   /* Where the straight line meets the window's edge. */
   let s0=0,s1=1;
   for(let k=0;k<30;k++){const m=(s0+s1)/2;if(inWin(x+(nx-x)*m,y+(ny-y)*m))s1=m;else s0=m;}
   nx=x+(nx-x)*s1;ny=y+(ny-y)*s1;
   C.x[i]=nx;C.y[i]=ny;C.state[i]=HELD;out.push({kind:'enter',id:i});
   continue;
  }
  C.x[i]=nx;C.y[i]=ny;
 }
 /* Following, and the clusters: the movers of each cell. */
 const cells=new Map();
 for(let i=0;i<n;i++){
  if(C.state[i]!==OFF||C.arrived[i]||C.tx[i]!==C.tx[i]||eAt(C,i,t)<COUNTY.dormant)continue;
  const k=Math.floor(C.x[i]/c)*100003+Math.floor(C.y[i]/c);
  let m=cells.get(k);if(!m)cells.set(k,m={n:0,lead:-1,leadS:-Infinity,ids:[]});
  m.n++;m.ids.push(i);
  /* Whom a joiner walks with: the mover here going furthest on what it heard (not one that joined). */
  const s=C.follow[i]?-1:C.tS[i];if(s>m.leadS){m.leadS=s;m.lead=i;}
 }
 if(cells.size){
  const F=COUNTY.follow;
  for(let i=0;i<n;i++){
   /* Only the dormant fall in; one already stirred goes where it was going. */
   if(C.state[i]!==OFF||eAt(C,i,t)>=COUNTY.dormant)continue;
   const m=cells.get(Math.floor(C.x[i]/c)*100003+Math.floor(C.y[i]/c));if(!m)continue;
   const p=Math.pow(m.n,F.k)/(Math.pow(m.n,F.k)+Math.pow(F.Q,F.k));
   if(rdice(C,i)>=p)continue;
   const L=m.lead;
   /* Roused as the one it walks with is, a little less: the herd runs down as its leaders do. */
   excite(C,i,t,Math.min(F.E,F.pass*eAt(C,L,t)));C.follow[i]=1;C.arrived[i]=0;
   C.tx[i]=C.tx[L];C.ty[i]=C.ty[L];C.tS[i]=0;C.tT[i]=t;
   C.cluster[i]=C.cluster[L];
   C.stats.joins++;C.stats.recruits++;COUNTY.stats.joins++;
  }
  /* Clusters: the movers of a cell going one way (an eighth of the compass) are one. They form; take in joiners; merge,
     for good, where two meet going the same way; and split where one cluster's members go two ways a quarter turn or
     more apart, three or more each way (the smaller part takes a new id). The log is the horde's history. */
  const groups=new Map();
  for(const [k,m] of cells)for(const i of m.ids){
   const sec=((Math.round(CinderDMath.atan2(C.ty[i]-C.y[i],C.tx[i]-C.x[i])/(Math.PI/4))%8)+8)%8;
   const g=k*8+sec;
   let G=groups.get(g);if(!G)groups.set(g,G={sec,ids:[]});G.ids.push(i);
  }
  const ways=new Map();
  for(const G of groups.values()){
   const count=new Map();for(const i of G.ids)if(C.cluster[i]){const r=root(C,C.cluster[i]);count.set(r,(count.get(r)||0)+1);}
   let r;
   if(!count.size){r=C.nextCluster++;COUNTY.stats.clusters++;clog(C,{t,kind:'form',cluster:r,n:G.ids.length,x:Math.round(C.x[G.ids[0]]),y:Math.round(C.y[G.ids[0]])});}
   else{
    const list=[...count].sort((x,y)=>y[1]-x[1]||x[0]-y[0]);r=list[0][0];
    for(const [o] of list.slice(1)){C.alias[o]=r;clog(C,{t,kind:'merge',cluster:r,other:o});}
   }
   let joined=0;for(const i of G.ids){if(!C.cluster[i])joined++;C.cluster[i]=r;}
   if(joined&&count.size)clog(C,{t,kind:'join',cluster:r,n:joined});
   let w=ways.get(r);if(!w)ways.set(r,w=new Map());
   const part=w.get(G.sec)||{n:0,ids:[]};part.n+=G.ids.length;part.ids.push(...G.ids);w.set(G.sec,part);
  }
  for(const [r,w] of ways){
   if(w.size<2)continue;
   const parts=[...w].sort((x,y)=>y[1].n-x[1].n||x[0]-y[0]),main=parts[0];
   for(const [sec,part] of parts.slice(1)){
    const apart=Math.min((sec-main[0]+8)%8,(main[0]-sec+8)%8);
    if(apart<2||part.n<3||main[1].n<3)continue;
    const s=C.nextCluster++;COUNTY.stats.clusters++;
    clog(C,{t,kind:'split',cluster:s,from:r,n:part.n});
    for(const j of part.ids)C.cluster[j]=s;
   }
  }
 }
 /* The hold: logged every second it is not empty. */
 let held=0;for(let i=0;i<n;i++)if(C.state[i]===HELD)held++;
 if(held){C.holdLog.push({t:T,n:held});if(C.holdLog.length>20000)C.holdLog.shift();C.stats.heldSeconds++;COUNTY.stats.heldSeconds++;
  if(held>C.stats.heldPeak)C.stats.heldPeak=held;if(held>COUNTY.stats.heldPeak)COUNTY.stats.heldPeak=held;}
 return out;
};

/* ---- for the others (LIVING-PLAN Appendix B) ---------------------------------------------------------------------- */
/* The rows as they stand: the county itself (pure data, town metres; state OFF 0, HELD 1, ON 2, GONE 3). */
P.countyRows=function(){return this.county||null;};
S.countyStates={OFF,HELD,ON,GONE};S.countyKinds=KINDS;
/* A row brought onto the map now (a plug-in's own reason), if the budget allows. True if it came in. */
P.countyEnter=function(id     ){
 const C=this.county;if(!C||C.state[id]===ON||C.state[id]===GONE)return false;
 C.state[id]=HELD;const before=C.stats.entered;this.countyApply(C,[{kind:'enter',id}]);return C.stats.entered>before;
};
/* A unit taken off the map at the edge: a row there, OFF, with its state. (With the store, an ON row's unit is its
   handle's id, S.Z_BASE + its zid, which unitById finds; one taken off is removed from the store, no body left.) */
P.countyLeave=function(u     ){
 const C=this.county;if(!C||!u||!u.zombie||u.zrow==null)return false;
 const i=u.zrow,zs=u.zs||{};
 C.state[i]=OFF;C.unit[i]=-1;C.x[i]=u.x+C.ox;C.y[i]=u.y+C.oy;
 {const ta=u.isRow?(u.r>=0?u.c.turnedAt[u.r]:NaN):u.turnedAt;C.ta[i]=ta!=null?ta:NaN;}
 C.E[i]=this.mindExcitation?this.mindExcitation(u):(zs.mode==='IDLE'?0:.3);C.Et[i]=this.time;
 if(zs.target){C.tx[i]=zs.target.x+C.ox;C.ty[i]=zs.target.y+C.oy;}
 if(u.isRow&&u.r>=0)u.Z.remove(u.r,'county');
 else u.alive=false;
 u.editorRemoved=true;u.leftMap=true;
 clog(C,{t:this.time,kind:'leave',row:i});
 return true;
};

/* ---- the House: the trickle is the street, when the street is there ----------------------------------------------- */
const director=P.survivalDirector;
P.survivalDirector=function(m     ){
 if(this.scenario==='house'&&this.county&&on()){
  /* Pressure is what the street heard (above); the bounties and the kill count as before. */
  for(const u of this.infectedAll())if(u.zombie&&!u.alive&&!u.rewarded){u.rewarded=true;m.kills++;}
  return;
 }
 return director.call(this,m);
};

/* ---- for the interface ------------------------------------------------------------------------------------------- */
const report=P.outbreakReport;
if(report)P.outbreakReport=function(){
 const r=report.call(this);const C=this.county;
 if(r&&C){let off=0,moving=0,held=0;const t=this.time;
  for(let i=0;i<C.n;i++){const s=C.state[i];if(s===OFF){off++;if(!C.arrived[i]&&eAt(C,i,t)>=COUNTY.dormant&&C.tx[i]===C.tx[i])moving++;}else if(s===HELD)held++;}
  r.county={beyond:off,coming:moving,held,entered:C.stats.entered,heldPeak:C.stats.heldPeak};}
 return r;
};
})();
