/* GENERATED from src/z-store.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* z-store.js — Z's (STAGE2-PLAN.md §4.1-§4.6; D-S2-1, D-S2-16, D-S2-17): the packed store of the infected, its handles,
   its timer, and the men pushed back by the crowd.

   Stage 2 takes the infected out of this.units: each is a ROW of a packed store (z-schema.js, zrow/1), whose bodies the
   core steps (z-core.js, the twin; rust/zcrowd from Z2), and whose minds, senses and acts stay in JavaScript, run on a
   HANDLE: a permanent object per row, made on the first ask, whose hot fields are getters and setters onto the columns
   and whose cold state (zs, zb, bal, intent, and whatever another file writes onto a unit) is its own. So the code that
   decides for an infected today decides for a row unchanged; Z changes who calls it, how the body moves and how it asks
   the world, not what it decides (§4.5).

     sim.zOpen(opts) -> Z     the store, for this battle (opts.rows: how many it expects; capacity is half as much
                              again, and grows by re-layout between steps whenever rows would pass 75 % of it)
     Z.n, Z.c                 the rows on the store, and the views (replaced only at a re-layout: read Z.c afresh after
                              anything that can add rows)
     Z.add(state) -> row      a row from {x, y, kind, E, tau, target:{x,y}, strength, cause, pid, turnedAt, stage, row
                              (the county's), dice, angle, mode, mass, rad, vmax, drift}; never makes a handle
     Z.remove(row, why)       off the map (to the county at the edge): gone at the next compaction, no body left
     Z.kill(row)              dead: it keeps where it fell, and at the next compaction goes to Z.dead
     Z.handle(row)            its handle (made now if not yet); P.zEntity(id) and P.unitById(id) give it by id
     Z.rowOf(zid)             its row now (rows are in zid order: adds append and compaction is stable), or -1
     Z.drawRow(i, out)        the row's columns into out, and out.h = its handle if one has been made, else null; never
                              makes one (V's drawing, z-draw.js)
     Z.handlesMade            handles made since the store opened (drawing makes none: the page check)
     Z.dead                   [{x, y, angle, kind, pose, pid, t, zid, h, corpseKnownTeams}], in the order they were
                              compacted: what drawing and searching read of the dead
     Z.contactsOfMan(man)     the rows touching him this step (zc_contacts)
     Z.indexStale()           a row was moved outside the body step (a burst, a grapple): the squares are made again
                              before the next question
     Z.wake(row), Z.steer(h, x, y, drift)   onto the awake timer now; walk to a point (hordeSteer on a handle)
     and z-access.js's backend: zEntity, forRows, near, along, inBlast, candidates, count (S.zAccessBackend).

   A STEP (the step frame's 'zStep', after the men index, the ears and the body's clock, before anyone moves; §4.3):
   compaction once a second (stable: row order is kept, so it is the order the rows came in); the walk raster patched
   where the ground changed; the men's discs written (every man alive on the map, in the order of the roll: where he
   stands, 0.3 m, his body and his load, locomotion.js); growth between steps (E.barrier); then zc_begin, zc_step,
   zc_index16; then each man's correction (mdx, mdy) applied through blocked, as the crowding pass applies its pushes
   (operations.js crowdPass: the whole move if it is free, else either axis alone that is, else none), so a horde
   shoulders a man aside and hems him in and never pushes him into a wall (D-S2-16); then every man-row contact is a
   touch on that row, acted on at once (a dormant row bumped by a man is woken); then the rows due to think — an awake
   row when its own timer falls in the step (each think sets the next at 0.35 + 0.15·u s, u its own die: today's
   interval, a mean of 2.35 Hz, sim.js's units loop), a dormant one on the slow lane once a second, phased by its zid —
   are flagged, zc_movers counts the movers each sees, and their minds run in row order (Z.thinker, or the living
   minds, infected-mind.js mindThinkInfected, on the handle); and once a second zc_groans.

   IN A BATTLE (Z1b): an outbreak mission opens the store with its first infected (outbreak.js spawnInfected, when
   P.zWanted: this switch, the living minds and the county all on), and from then every infected of it is a row and
   none is ever in this.units: the mission's own, the county's (horde-county.js: an ON row's unit is its handle's id),
   the turned and the risen (infection.js zRaise), a nest's brood, FIRST NIGHT's. A row's think is the battle's own
   (thinkRow: P.thinkUnit and every wrapper of it, on its own dice and its own timer), its legs the units' mover's rule
   (legs), its body zbody.js's on the handle (a fall is DOWN in the core), its death bodies.js's fall and then Z.dead.
   The siege and the House keep units. With S.zStoreModel off no store opens and the battle is the First Night
   release's. The walk raster is W1's walk-raster.js when it is loaded; the stand-in below asks fixedAt's rule cell by
   cell otherwise (the same answer by its contract). */
(function(root){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const ZS=root.CinderZSchema,D=root.CinderDMath;
/* z-core.js loads after this file (index.html: the schema, the store, the twin): asked for when a store opens */
const ZC=()=>root.CinderZCore;
const {FLAG,KIND,ci,ki,pi}=ZS;
const ON=FLAG.ON,AWAKE=FLAG.AWAKE,DESIRE=FLAG.DESIRE,LOW=FLAG.LOW,DOWN=FLAG.DOWN,DUE=FLAG.DUE,LOOK=FLAG.LOOK,DEAD=FLAG.DEAD;
const ZBASE=S.Z_BASE||16777216;
const countOf=(x     )=>x>0?Math.floor(x):0;
const KINDI=Object.fromEntries(KIND.map((k     ,i     )=>[k,i]));
const Z_THINK_SALT=0x7a74;   // 'zt': the think timer's own dice, apart from every other draw a row makes

/* The Jacobi variant of the contacts (z-core.js; STAGE2-PLAN §4.4, D-S2-20): k gather-and-apply passes in place of the
   Gauss-Seidel ones, when k > 0. k is 0 until its battery says otherwise (the switch stays on, as the contract asks
   of every living switch; k 0 is the passes'). MEASURED (UPDATE-LIVING-2-Z.md §Z2; 2,000 pressing on a point): k 4
   leaves what the two passes leave (overlap p99 4.9 cm against 4.4, at most 6.6 against 6.8) at twice their cost, k 3
   6.6 and 8.3 cm at 1.7 times; nothing in Stage 2 splits the step, so the passes stay. omega: over-relaxation (EST
   1.5); ranges: the rows' gather split in so many (the same bits for any). */
Object.assign(S.zJacobiModel||(S.zJacobiModel={on:true}),{k:0,omega:1.5,ranges:1});
/* The switch is living.js's (S.zStoreModel, in S.living2Switches); its table is extended here, never replaced. */
const MODEL=Object.assign(S.zStoreModel||(S.zStoreModel={on:true}),{
 /* Z1b: an outbreak mission opens the store with its first infected (outbreak.js spawnInfected), when the living minds
    and the county are on as well (P.zWanted): the infected are rows, and none is ever in this.units. Tests and
    harnesses can still open one beside any battle (sim.zOpen). */
 opensInBattle:true,
 /* The county's hold (horde-county.js) with a store: rows wait at the edge only above this many on the map. The store
    grows by re-layout as they come, so this is a bound on memory, not a budget of cost (EST: 20 bytes short of 200 a
    row, 10 MB). */
 rowsMax:50000,
 pad:2,                    // m: what a row may move between the squares being made and a question (a burst, a grapple)
 perceiveR:2000,           // m: the bound of whom a man might see among the rows (beyond any sight in the game)
 caps:{rows:256,men:32},   // the least a store is made with
 think:{base:.35,span:.15,first:.8},   // s: today's interval (sim.js: .35 + .15 u), and the first think within .8 s
 moversR:12,               // m: the quorum's radius in daylight (infected-mind.js MIND.follow.r), times the light
 menR:.3,                  // m: a man's disc, as the crowding pass's (.7 apart is .35 each, less what slack it left)
 menMass:105,              // kg: a man when locomotion.js is not loaded (80 kg and 25 of kit, EST)
 manFloor:.05,             // the least of his walk a man keeps jammed in a crush (as the rows' table's floor, EST)
 /* EST: an infected's mass by its kind when the register gives none (an adult 70 kg; a brute heavy-set; a bloater
    swollen; a runner and a screamer slight; a crawler wasted), and its disc from its mass: the disc of a body's plan
    area, shoulders about 0.45 m by a chest about 0.28 m (an ellipse of 0.1 m², a disc of 0.18 m) with a little for
    clothes, 0.20 m at 75 kg, by the square root of the mass (a body's breadth goes as its mass to about the half).
    Fruin's 0.61 x 0.46 m ellipse is a man's comfortable space with his clothes, not his body: discs that size could
    never pack past 4.6 /m², and crowds are measured at 7 to 10 in a crush (Fruin 1993 via Still). Hex-packed discs of
    0.20 m stand at 7.2 /m². HYBRID Appendix A.2's 0.20-0.30 m is narrowed so. */
 mass:{walker:70,runner:65,brute:110,crawler:58,screamer:62,bloater:95},
 rad:{at:.2,ref:75,min:.17,max:.26},
 groanSounds:true,         // the rows' groans from zc_groans (infected-mind.js's own pass stands aside while a store is open)
 /* The living minds on handles when no thinker is given: the battle's own think (P.thinkUnit, every file's wrapper of
    it, down to infected-mind.js mindThinkInfected), as the units loop gave it to an infected unit. */
 minds:true,
 watchHeading:false,       // tests: the body phase is the one writer of heading (a checksum between its calls)
 strict:false,             // tests: every handle a Proxy that logs reads of what it has neither as a column nor as side
 forceHandles:false,       // tests: a handle for every row every step (the pure-view rule's proof: the same battle)
 layout:true,              // (One layout 7.40.2) a handle is made with the side state it comes to carry (initSide below)
 strictLog:new Map(),
 stats:{opened:0,added:0,removed:0,killed:0,held:0,compactions:0,compacted:0,handles:0,thinks:0,dormantThinks:0,touches:0,woken:0,
  pushes:0,pushesBlocked:0,rasterCells:0,rasterPatches:0,groanSquares:0,headingWrites:0}
});

/* ballistics.js's S.rocketArmModel (Z1b) is a Stage 2 model: listed here, since ballistics.js loads before living.js makes
   the list (and so @living2 turns it off with the rest). */
{const L=S.living2Switches||(S.living2Switches=[]);if(S.rocketArmModel&&!L.includes('rocketArmModel'))L.push('rocketArmModel');}

/* ---- handles ------------------------------------------------------------------------------------------------------- */
/* A row's handle. Z and r (its row now; -1 once it is compacted away) are not enumerable, so a handle can be copied or
   printed as a unit can. */
function ZHandle(           Z     ,r     ,zid     ){
 Object.defineProperty(this,'Z',{value:Z,writable:true,enumerable:false,configurable:true});
 Object.defineProperty(this,'r',{value:r,writable:true,enumerable:false,configurable:true});
 /* the store's views, kept on the handle (one load fewer in every read of a column; ZP.views hands every live handle the new ones) */
 Object.defineProperty(this,'c',{value:Z.c,writable:true,enumerable:false,configurable:true});
 this.zid=zid;
}
const HP=ZHandle.prototype;
HP.isRow=true;
HP.team=1;
/* Where it is: the columns, or the snapshot's once the row is compacted away (_s). A write that leaves it within most of
   the squares' pad of where it stood at the step's start (px, py: a stagger, a flinch) leaves the squares as they are;
   one beyond (a body thrown, a test putting it elsewhere) has them made again before the next question. Written out for each (a getter read
   by name stays a plain load where it is hot: every man's eyes ask x and y of every row in his bound). */
Object.defineProperties(HP,{
 id:{get(){return ZBASE+this.zid;},enumerable:true,configurable:true},
 x:{get(){const r=this.r;return r>=0?this.c.x[r]:this._s?this._s.x:undefined;},
  set(v){const r=this.r;if(r>=0){const c=this.c;c.x[r]=v;if(!(Math.abs(v-c.px[r])<=this.Z.pad*.8))this.Z.stale=true;}else if(this._s)this._s.x=v;},enumerable:true,configurable:true},
 y:{get(){const r=this.r;return r>=0?this.c.y[r]:this._s?this._s.y:undefined;},
  set(v){const r=this.r;if(r>=0){const c=this.c;c.y[r]=v;if(!(Math.abs(v-c.py[r])<=this.Z.pad*.8))this.Z.stale=true;}else if(this._s)this._s.y=v;},enumerable:true,configurable:true},
 /* Its facing from its heading (the body phase is the one writer of heading). A write is a wish: where it wants to face
    while it stands (the look), as a write to a man's angle is (step-frame.js). */
 angle:{get(){const r=this.r;if(r<0)return this._s?this._s.angle:0;const c=this.c;
  /* standing with a look, it faces it: the body turns it there at its next step (the heading's one writer), and a
     reader asks where it faces now, as of a unit whose angle was just set */
  if((c.flag[r]&LOOK)!==0&&c.vx[r]*c.vx[r]+c.vy[r]*c.vy[r]<.01)return D.atan2(c.ly[r],c.lx[r]);
  return D.atan2(c.hy[r],c.hx[r]);},
  set(a){const r=this.r;if(r<0){if(this._s)this._s.angle=a;return;}const c=this.c;c.lx[r]=D.cos(a);c.ly[r]=D.sin(a);c.flag[r]=c.flag[r]|LOOK;},
  enumerable:true,configurable:true},
 alive:{get(){const r=this.r;return r>=0&&(this.c.flag[r]&DEAD)===0;},
  set(v){const r=this.r;if(r<0)return;if(!v)this.Z.kill(r);else{const c=this.c;c.flag[r]=(c.flag[r]&~DEAD)|ON;}},enumerable:true,configurable:true},
 posture:{get(){if(this._post!=null)return this._post;const r=this.r;return r>=0&&(this.c.flag[r]&LOW)!==0?'prone':'stand';},
  set(p){this._post=p;const r=this.r;if(r<0)return;const c=this.c;c.flag[r]=p==='prone'?c.flag[r]|LOW:c.flag[r]&~LOW;},enumerable:true,configurable:true},
 /* its kind (a column); anything else written is kept on the handle as written (a kind of another file's, or nothing) */
 zombie:{get(){const z=this._zk;if(z!==undefined)return z;const r=this.r;return r>=0?KIND[this.c.kind[r]]:this._s?this._s.kind:'walker';},
  set(k){const i=KINDI[k];this._zk=i==null?k:undefined;const r=this.r;if(r>=0&&i!=null)this.c.kind[r]=i;},enumerable:true,configurable:true},
 pid:{get(){const r=this.r;const p=r>=0?this.c.pid[r]:this._s?this._s.pid:-1;return p>=0?p:undefined;},
  set(v){const r=this.r;if(r>=0)this.c.pid[r]=v==null?-1:v;},enumerable:true,configurable:true},
 /* where it is walking: one point, or nowhere (the old mover's path, emulated: STAGE2-PLAN §4.5) */
 path:{get(){const r=this.r;if(r<0)return[];const c=this.c;return(c.flag[r]&DESIRE)!==0?[{x:c.tx[r],y:c.ty[r]}]:[];},
  set(p){const r=this.r;if(r<0)return;const c=this.c;
   if(p&&p.length){const q=p[p.length-1];c.tx[r]=q.x;c.ty[r]=q.y;c.flag[r]=(c.flag[r]|DESIRE)&~LOOK;}else c.flag[r]=c.flag[r]&~DESIRE;},
  enumerable:true,configurable:true},
 /* its speed; a write sets the speed it is going at, along the way it is going (or facing), as a unit's was its own */
 _speed:{get(){const r=this.r;if(r<0)return 0;const c=this.c,vx=c.vx[r],vy=c.vy[r];return Math.sqrt(vx*vx+vy*vy);},
  set(v){const r=this.r;if(r<0||!(v>=0))return;const c=this.c,vx=c.vx[r],vy=c.vy[r],s=Math.sqrt(vx*vx+vy*vy);
   if(s>1e-9){c.vx[r]=vx*v/s;c.vy[r]=vy*v/s;}else{c.vx[r]=c.hx[r]*v;c.vy[r]=c.hy[r]*v;}},enumerable:false,configurable:true},
 /* how fast it was going over the ground (bodies.js keeps a unit's from a frame ago; a row's is its velocity) */
 groundSpeed:{get(){return this._speed;},set(v){},enumerable:false,configurable:true}
});
/* Strict mode (tests, the audit): reads of a property the handle has neither as a column nor as side state, logged with
   where they came from (S.zStoreModel.strictLog: name -> {n, at}). */
function strictProxy(h     ){
 return new Proxy(h,{get(t,p,rcv){
  if(typeof p==='string'&&!(p in t)){const L=MODEL.strictLog,e=L.get(p);if(e)e.n++;else L.set(p,{n:1,at:(new Error().stack||'').split('\n').slice(2,5).join(' | ')});}
  return Reflect.get(t,p,rcv);
 }});
}
/* The side state a unit infected had, for the code that reads it on a handle: what sim.js's soldier() and modes.js's
   newInfantry gave every man (an infected unit was made as one), then what outbreak.js's spawnInfected made of him.
   The kit the wrappers of newInfantry issue (a rifle's magazines, grenades, a person) is not given: nothing of the
   infected's own reads it, and a handle answers undefined, as a unit made before those files would have. */
function initSide(sim     ,h     ,st     ){
 const T=(S.zombieTypes&&S.zombieTypes[h.zombie])||{hp:95};
 h.z=0;h.weapon='RIFLE';h.role='RIFLE';h.squad='HORDE';h.squadType='ASSAULT';h.suppression=0;h.morale=1;h.fatigue=0;h.mode='advance';
 h.intent='Holding position';h.goal=null;h.seen=[];h.memory=null;h.think=0;h.kills=0;h.shotAt=-10;h.coverId=null;h.order='hold';
 h.reload=0;h.rounds=0;h.reserveRounds=0;h.magazines=[];h.spareMagazines=[];h.grenades=0;h.grenadeLoad=null;
 h.medical=0;h.charges=0;h.smokeCharges=0;h.cooldownPlan=0;h.commitUntil=0;h.dead=false;h.incapacitated=false;
 h.vitals={blood:1,bleed:0,shock:0,brain:0,chest:0,abdomen:0,arms:0,legs:0};h.wounds=[];h.reactionUntil=0;
 h.brain={mode:'ASSESS',lastRelocate:-30};
 h.roe='hold';h.stanceOrder='stand';h.cooldown=0;h.zhp=T.hp;h.zhpMax=T.hp;h.hp=100;
 const c=h.Z.c,r=h.r;
 const MIND=S.infectedMindModel;
 /* (One layout 7.40.2) its row and stage in one order whether it has them or not (and its mind's state, below) */
 const lay=MODEL.layout!==false&&!MODEL.strict;
 const zs=h.zs=S.zMindState(st&&st.mode||'IDLE',c.x[r],c.y[r]);
 if(lay){h.zrow=undefined;h.zstage=undefined;}
 if(st){
  if(st.row!=null)h.zrow=st.row;
  if(st.stage!=null)h.zstage=st.stage;
  if(st.target){zs.target={x:clamp(st.target.x,2,sim.map.w-2),y:clamp(st.target.y,2,sim.map.h-2)};zs.tS=st.strength!=null?st.strength:null;zs.tT=c.Et[r];}
  if(st.E!=null){zs.E=c.E0[r];zs.Et=c.Et[r];}
  if(st.tau!=null)zs.tau=c.tau[r];
  if(st.cause)zs.cause=st.cause;
  if(st.E>.05&&zs.target&&!st.mode&&!(MIND&&MIND.on))zs.mode='ALERT';
 }
 if(lay)declareSide(h);
}
/* (One layout 7.40.2) The side state the battle's files come to hang on a handle as the battle goes: its grove and room,
   its light, its mind's clock and dice, what a weapon's code asks of it, a shove, a wound, a fall. Each handle gained
   them in the order its own fight gave them, and so had a layout of its own to the JavaScript engine: 329 handles had
   22 at a minute into the evacuation, and a read that meets more than four layouts is looked up the slow way
   (soldier-shape.js says why for men). Declared here once, undefined until written, in one order, so a handle is made
   with the layout every other has. Reading one never written gives undefined either way, and nothing asks which fields
   a handle has, so a battle is the same to the bit. Gathered from the evacuation and the battles with the infected; a
   name missing here still works, only slower. Never a name the handle answers from its prototype (its columns): that
   is asked first. Not in strict mode, whose log is of reads of what a handle does not have. Written out as source with
   named stores, as sim.js declares the battle's: fields added by a computed name put an object in the slow table. */
const SIDE_LATER=`
 _post _zk _grove _rmT _rmX _rmY _rm _llT _ll _lxT _lxE _lxF _lxX _lxY _lxP _thinkT _dice _md weaponId burstRemaining aimTarget aimReady reloadUntil
 spotted person _zpx _zpy _zpt _lastBurstExpected lastBurstNear impactHistory lastImpulse lastHit staggerUntil zcrawl
 zlegs zb bal _khit screamAt corpseKnownTeams wasPosture body fellAt fallenAngle ammoState downAt downReason downAtPlace
 zEntered meleeAt melee _grR _grN turnedFrom stunUntil _ph _solid cqc _shade _gl _glT
`.trim().split(/\s+/);
MODEL.sideLater=SIDE_LATER;
/* A row's mind's state, as initSide and outbreak.js spawnInfectedRow make it: with the layout, made with every field the
   minds come to give it (infected-mind.js, infected-stage.js, z-percept.js), so that the state of one which heard a shot
   before it saw a man is laid out as one which saw first (329 minds had 8 layouts at a minute into the evacuation). */
S.zMindState=function(mode     ,x     ,y     ){
 if(MODEL.layout===false||MODEL.strict)return{mode,home:{x,y},until:0,target:null,lastSeen:-99,idleAt:0};
 return{mode,home:{x,y},until:0,target:null,lastSeen:-99,idleAt:0,tS:undefined,tT:undefined,E:undefined,Et:undefined,
  tau:undefined,cause:undefined,lookedAt:undefined,q:undefined,inT:undefined,inside:undefined,reachedAt:undefined,
  follow:undefined,tkey:undefined,aware:undefined,suspect:undefined,looking:undefined,seen:undefined};
};
let sideMade     =null,sideN=-1;
function declareSide(h     ){
 if(!sideMade||sideN!==SIDE_LATER.length){
  const names=[...new Set(SIDE_LATER)].filter(k=>/^[A-Za-z_$][\w$]*$/.test(k)&&!(k in HP));
  sideMade=new Function('h',names.map(k=>'if(!('+JSON.stringify(k)+' in h))h.'+k+'=undefined;').join(''));sideN=SIDE_LATER.length;
 }
 sideMade(h);
}

/* ---- the store ----------------------------------------------------------------------------------------------------- */
function ZStore(           sim     ,o     ){
 o=o||{};
 this.sim=sim;this.open=true;this.pad=MODEL.pad;this.perceiveR=MODEL.perceiveR;
 const w=+sim.map.w,h=+sim.map.h,mc=ZS.mapCaps(w,h,.5,16);
 let men=0;for(const u of sim.units)if(u.alive&&!u.zombie)men++;
 const caps=Object.assign({rows:Math.max(MODEL.caps.rows,Math.ceil((o.rows||0)*1.5)),men:Math.max(MODEL.caps.men,Math.ceil(men*1.5)),
  ras:mc.ras,sq:mc.sq,grn:mc.grn},o.caps||{});
 this.E=S.cores.get('zcrowd',{caps,sim});
 this.c=this.E.views();
 this.H=[];this.hz=new Map();this.nextZid=0;this.dead=[];this.deadById=new Map();this.gone=new Map();this.deathT=new Map();this.pend=new Map();
 this.deadPending=0;this.stale=true;this.handlesMade=0;this.men=[];this.menAt=-1;this.menIdx=null;this.touched=new Map();
 this.thinker=o.thinker||null;this.stepNo=0;this.wd=null;this.compactSec=-1;this.groanSec=-1;this.due=[];this.dueBuf=[];
 this.rasMark=sim.gridMark?sim.gridMark():null;this.rasVersion=sim.gridVersion;
 this.lastGroans=[];
 MODEL.stats.opened++;
}
const ZP=ZStore.prototype;
Object.assign(ZP,S.zAccessBackend);
Object.defineProperty(ZP,'n',{get(){return countOf(this.c.ctrl[ci.n]);}});
Object.defineProperty(ZP,'cap',{get(){return this.E.L.caps.rows;}});
/* Views made again (a re-layout, a hand-over between twin and core). */
ZP.views=function(){
 const v=this.E.views();
 if(v!==this.c){this.c=v;const H=this.H;for(let i=0;i<H.length;i++){const h=H[i];if(h)h.c=v;}}
 return v;
};
/* Room for need rows, by re-layout (only ever between phases; whoever holds Z.c reads it again). */
ZP.reserve=function(need     ){if(need>this.E.L.caps.rows){this.E.ensure({rows:need});this.views();}};
ZP.rowOf=function(zid     ){
 const c=this.c,z=c.zid;let lo=0,hi=countOf(c.ctrl[ci.n])-1;
 while(lo<=hi){const m=(lo+hi)>>1,v=z[m];if(v===zid)return m;if(v<zid)lo=m+1;else hi=m-1;}
 return -1;
};
ZP.handle=function(r     ){
 let h=this.H[r];if(h)return h;
 const zid=this.c.zid[r];
 h=new (ZHandle       )(this,r,zid);this.handlesMade++;MODEL.stats.handles++;
 const st=this.pend.get(zid);if(st)this.pend.delete(zid);
 initSide(this.sim,h,st||null);
 if(MODEL.strict)h=strictProxy(h);
 this.H[r]=h;this.hz.set(zid,h);
 return h;
};
/* A dead row's handle after compaction: the one it had (frozen), or one made from its record. */
ZP.retired=function(d     ){
 if(d.h)return d.h;
 const h=new (ZHandle       )(this,-1,d.zid);this.handlesMade++;MODEL.stats.handles++;
 h._s={x:d.x,y:d.y,angle:d.angle,kind:d.kind,pid:d.pid!=null?d.pid:-1};h.hp=0;h.dead=true;
 this.hz.set(d.zid,h);
 return d.h=h;
};
ZP.add=function(st     ){
 st=st||{};
 const sim=this.sim;
 let n=countOf(this.c.ctrl[ci.n]);
 if(n+1>this.E.L.caps.rows)this.reserve(n+1);
 const c=this.c,i=n,zid=this.nextZid++;
 const kind=st.kind&&KINDI[st.kind]!=null?st.kind:'walker',ki_=KINDI[kind];
 const T=(S.zombieTypes&&S.zombieTypes[kind])||{speed:.85};
 const dice=typeof st.dice==='function'?st.dice:null;
 const die=(k     )=>dice?dice():D.livingDice(c.ctrl[ci.seed]|0,zid+0x5a00,k);
 /* A placement, as standable is a man's: a row put down in a cell of the raster that is blocked (a point clear of a
    wall by a man's reckoning but within a body's 0.25 m of it) stands at the nearest free cell's middle instead, so
    nobody starts inside a wall it could never step out of. */
 let x=+st.x,y=+st.y;
 {const rgw=countOf(c.ctrl[ci.rgw]),rgh=countOf(c.ctrl[ci.rgh]),rc=c.ctrl[ci.rcell];
  const cell=(X     ,Y     )=>{const cx=Math.floor(X/rc),cy=Math.floor(Y/rc);return cx>=0&&cy>=0&&cx<rgw&&cy<rgh?cy*rgw+cx:-1;};
  const k=cell(x,y);
  if(k<0||c.blk[k]!==0){
   let best=null,bd=Infinity;const cx0=Math.floor(x/rc),cy0=Math.floor(y/rc);
   for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const cx=cx0+dx,cy=cy0+dy;if(cx<0||cy<0||cx>=rgw||cy>=rgh||c.blk[cy*rgw+cx]!==0)continue;
    const X=(cx+.5)*rc,Y=(cy+.5)*rc,d=(X-x)*(X-x)+(Y-y)*(Y-y);if(d<bd){bd=d;best={x:X,y:Y};}}
   if(best){x=best.x;y=best.y;}
  }}
 const a=st.angle!=null?st.angle:die(1)*Math.PI*2;
 const t=sim.time;
 const MIND=S.infectedMindModel,calm=MIND&&MIND.calm||[45,90];
 c.x[i]=x;c.y[i]=y;c.px[i]=x;c.py[i]=y;c.vx[i]=0;c.vy[i]=0;
 c.hx[i]=D.cos(a);c.hy[i]=D.sin(a);c.lx[i]=c.hx[i];c.ly[i]=c.hy[i];
 const tg=st.target;
 c.tx[i]=tg?tg.x:x;c.ty[i]=tg?tg.y:y;
 const E=st.E!=null?+st.E:0;
 c.E0[i]=E;c.Et[i]=t;c.tau[i]=st.tau!=null?+st.tau:(calm[0]+calm[1])/2/D.ln(20);
 c.think[i]=t+die(2)*MODEL.think.first;
 c.turnedAt[i]=st.turnedAt!=null?+st.turnedAt:t;
 const mass=st.mass!=null?+st.mass:(MODEL.mass[kind]||70);
 c.mass[i]=mass;
 const R=MODEL.rad;c.rad[i]=st.rad!=null?+st.rad:clamp(R.at*Math.sqrt(mass/R.ref),R.min,R.max);
 c.vmax[i]=st.vmax!=null?+st.vmax:(T.prone?.45:1.7)*(T.speed||.85);
 c.partner[i]=-1;c.pid[i]=st.pid!=null?st.pid:-1;c.zid[i]=zid;c.kind[i]=ki_;
 const mode=st.mode==='HUNT'?2:st.mode==='ALERT'?1:(MIND&&MIND.on?3:0);
 c.mode[i]=mode;c.cnt[i]=0;c.mn[i]=0;c.mhx[i]=0;c.mhy[i]=0;c.mE[i]=0;c.mEsrc[i]=0;
 c.drift[i]=st.drift!=null?+st.drift:1;c.mvr[i]=MODEL.moversR;c.sqo[i]=0;
 c.flag[i]=ON|(tg?DESIRE:0)|(T.prone?LOW:0)|(mode===1||mode===2||E>=.05?AWAKE:0);
 c.ctrl[ci.n]=n+1;
 this.H[i]=null;
 if(st.kind||st.row!=null||st.stage!=null||tg||st.E!=null||st.tau!=null||st.cause||st.mode)this.pend.set(zid,st);
 MODEL.stats.added++;
 return i;
};
ZP.kill=function(r     ){
 const c=this.c;if((c.flag[r]&DEAD)!==0)return;
 /* the posture it was in when it went down (bodies.js keeps a unit's a frame behind; the wound model lays it prone just
    after this), for how it falls */
 const h=this.H[r];if(h&&h.wasPosture==null)h.wasPosture=h.posture;
 c.flag[r]=(c.flag[r]|DEAD)&~(ON|DUE);
 this.deathT.set(c.zid[r],this.sim.time);this.deadPending++;MODEL.stats.killed++;
};
ZP.remove=function(r     ,why     ){
 const c=this.c;if((c.flag[r]&DEAD)!==0)return;
 c.flag[r]=(c.flag[r]|DEAD)&~(ON|DUE);
 this.gone.set(c.zid[r],why||'removed');this.deadPending++;MODEL.stats.removed++;
};
ZP.wake=function(r     ){
 const c=this.c;if((c.flag[r]&ON)===0)return;
 if((c.flag[r]&AWAKE)===0){c.flag[r]=c.flag[r]|AWAKE;MODEL.stats.woken++;}
 if(c.think[r]>this.sim.time)c.think[r]=this.sim.time;
};
/* hordeSteer on a handle: the point it walks to and how much it wanders on the way; the core does the walking, the
   drift and the shouldering through (zombies.js keeps the old way for units). */
ZP.steer=function(h     ,tx     ,ty     ,drift     ){
 const r=h.r;if(r<0)return;
 const c=this.c,w=this.sim.map.w,hh=this.sim.map.h;
 c.tx[r]=clamp(tx,1,w-1);c.ty[r]=clamp(ty,1,hh-1);c.drift[r]=drift==null?1:drift;
 c.flag[r]=(c.flag[r]|DESIRE)&~LOOK;
};
ZP.indexStale=function(){this.stale=true;};
/* On the ground or not (zbody.js's balance: falling, down, getting up): the body phase lets the fallen meet only the
   fallen, so the standing step over and round them, and it gives a body on the ground no legs. */
ZP.setDown=function(h     ,on     ){
 const r=h.r;if(r<0)return;const c=this.c,f=c.flag[r];
 c.flag[r]=on?f|DOWN:f&~DOWN;
};
/* The store's digest (FNV-1a over its state, zrow's; the same from the twin and the core). */
ZP.digest=function(){return this.E.digest();};
/* A checksum of the first n rows' headings by their zid (tests: nobody but the body phase writes a row's heading; a row
   added between steps is given its first by the host, as its place is). */
ZP.headingSum=function(n     ){
 const c=this.c;n=Math.min(n,countOf(c.ctrl[ci.n]));const u=new Uint32Array(c.hx.buffer,c.hx.byteOffset,n),w=new Uint32Array(c.hy.buffer,c.hy.byteOffset,n);
 let h=0x811c9dc5;for(let i=0;i<n;i++){h=Math.imul(h^c.zid[i],0x01000193);h=Math.imul(h^u[i],0x01000193);h=Math.imul(h^w[i],0x01000193);}
 return h>>>0;
};
ZP.reindex=function(){this.E.index16();this.views();this.stale=false;};
ZP.drawRow=function(i     ,out     ){
 const c=this.c;
 out.i=i;out.x=c.x[i];out.y=c.y[i];out.px=c.px[i];out.py=c.py[i];out.vx=c.vx[i];out.vy=c.vy[i];out.hx=c.hx[i];out.hy=c.hy[i];
 out.flag=c.flag[i];out.kind=c.kind[i];out.mode=c.mode[i];out.zid=c.zid[i];out.partner=c.partner[i];out.rad=c.rad[i];out.pid=c.pid[i];
 out.cnt=c.cnt[i];out.h=this.H[i]||null;
 return out;
};
/* The rows touching a man this step (a unit, or his id). */
ZP.contactsOfMan=function(m     ){
 const id=m&&typeof m==='object'?m.id:m;
 if(this.menIdxAt!==this.menAt){this.menIdx=new Map();this.men.forEach((u     ,j     )=>this.menIdx.set(u.id,j));this.menIdxAt=this.menAt;}
 const j=this.menIdx.get(id),out       =[];if(j==null)return out;
 const c=this.c,nct=countOf(c.ctrl[ci.nct]);
 for(let q=0;q<nct;q++)if(c.cman[q]===j)out.push(c.crow[q]);
 return out;
};

/* ---- between steps: compaction (stable), the dead ------------------------------------------------------------------- */
ZP.compact=function(){
 if(!this.deadPending)return 0;
 const c=this.c,n=countOf(c.ctrl[ci.n]),L=this.E.L;
 const cols=[];for(const k of L.cols){const s=L.sections[k.sec];if(s.name==='rows'||s.name==='rowsx')cols.push(c[k.name]);}
 let w=0,gone=0;
 for(let i=0;i<n;i++){
  if((c.flag[i]&DEAD)!==0){this.retire(i);gone++;continue;}
  if(w!==i){for(let q=0;q<cols.length;q++)cols[q][w]=cols[q][i];const h=this.H[i];this.H[w]=h||null;if(h)h.r=w;}
  w++;
 }
 for(let i=w;i<n;i++)this.H[i]=null;
 this.H.length=w;
 c.ctrl[ci.n]=w;this.deadPending=0;this.stale=true;
 MODEL.stats.compactions++;MODEL.stats.compacted+=gone;
 return gone;
};
ZP.retire=function(i     ){
 const c=this.c,zid=c.zid[i],h=this.H[i]||null;
 const snap={x:c.x[i],y:c.y[i],angle:D.atan2(c.hy[i],c.hx[i]),kind:KIND[c.kind[i]],pid:c.pid[i]};
 /* its handle, if it had one, goes on as a frozen record of where it was (a strict Proxy forwards the writes) */
 if(h){h._s=snap;h.r=-1;}
 this.pend.delete(zid);
 const why=this.gone.get(zid);
 if(why!=null){this.gone.delete(zid);this.hz.delete(zid);return;}
 const d={x:snap.x,y:snap.y,angle:snap.angle,kind:snap.kind,pose:(h&&h.body&&h.body.pose)||((c.flag[i]&LOW)!==0?'prone':'fallen'),
  pid:snap.pid>=0?snap.pid:null,t:this.deathT.has(zid)?this.deathT.get(zid):this.sim.time,zid,h,corpseKnownTeams:h?h.corpseKnownTeams||null:null};
 this.deathT.delete(zid);
 this.dead.push(d);this.deadById.set(zid,d);
};

/* ---- the walk raster: W1's (walk-raster.js), bound into the store, when it has one; else the stand-in -------------
   W1's contract (walk-raster.js; W's request z-3): a cell is blocked when its centre is within 0.25 m of a structure
   standing whose base is below 1.8 m (fixedAt's test, nothing crushed, a wall marked climbable not a wall while the field
   has any, as for a man on foot); the raster covers the map, and the core treats anything beyond it as a wall (there is
   no 2 m margin: the county's rows come in at the edge). With walk-raster.js the store hands it its section
   (P.walkRasterBind(Z.c.blk), again whenever the views are made afresh) and has it catch up with the grid before each
   step (P.walkRaster(), which patches the bound view in place). Until W1 lands, the stand-in below is the same rule asked
   of the cover cell by cell, and patched from the record of edits. */
function walkBlocked(sim     ,x     ,y     ){
 if(!(x>=0&&y>=0&&x<sim.map.w&&y<sim.map.h))return true;
 const cells=sim.cells,pad=sim.GRID_PAD,gw=sim.gridW,gh=sim.gridH,r=.25,climb=sim.climbables>0;
 if(!cells)return sim.blocked?sim.blocked(x,y,r):false;
 for(let a=Math.floor((x-r)/6);a<=Math.floor((x+r)/6);a++)for(let b=Math.floor((y-r)/6);b<=Math.floor((y+r)/6);b++){
  const gx=a+pad,gy=b+pad,list=gx>=0&&gy>=0&&gx<gw&&gy<gh?cells[gy*gw+gx]:null;
  if(list)for(let i=0;i<list.length;i++){const o=list[i];if(o.hp>0&&(o.z||0)<1.8&&o.carries===undefined&&!(climb&&o.climb)&&(o.yaw?CinderSim.boxNear(o,x,y,r):Math.abs(x-o.x)<o.w/2+r&&Math.abs(y-o.y)<o.d/2+r))return true;}
 }
 return false;
}
/* W1's raster, if walk-raster.js is loaded (the gate's stub answers null) */
function realRaster(sim     ){const W=sim.walkRaster?sim.walkRaster():null;return W&&W.view?W:null;}
function rasterBox(v     ,sim     ,x0     ,y0     ,x1     ,y1     ){
 const rgw=countOf(v.ctrl[ci.rgw]),rgh=countOf(v.ctrl[ci.rgh]),rc=v.ctrl[ci.rcell];
 const cx0=Math.max(0,Math.floor(x0/rc)),cx1=Math.min(rgw-1,Math.floor(x1/rc)),cy0=Math.max(0,Math.floor(y0/rc)),cy1=Math.min(rgh-1,Math.floor(y1/rc));
 let n=0;
 for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){v.blk[cy*rgw+cx]=walkBlocked(sim,(cx+.5)*rc,(cy+.5)*rc)?1:0;n++;}
 MODEL.stats.rasterCells+=n;
 return n;
}
function fillRaster(v     ,sim     ){
 const rgw=countOf(v.ctrl[ci.rgw]),rgh=countOf(v.ctrl[ci.rgh]),rc=v.ctrl[ci.rcell];
 const W=realRaster(sim);
 if(W&&W.gw===rgw&&W.gh===rgh&&W.cell===rc&&sim.walkRasterBind){sim.walkRasterBind(v.blk);return'walk-raster';}
 if(sim.rebuildSpatial&&!sim.cells)sim.rebuildSpatial();
 rasterBox(v,sim,0,0,v.ctrl[ci.w],v.ctrl[ci.h]);
 return'stand-in';
}
/* Before a step: W1's raster caught up with the grid in the store's own section (bound again if the views were made
   afresh); or the stand-in patched where the ground changed since (P.gridEditsSince's boxes, widened by a body and a
   cell), or laid whole when the record cannot say. */
ZP.patchRaster=function(){
 const sim=this.sim,W=realRaster(sim);
 if(W){if(W.view!==this.c.blk&&sim.walkRasterBind)sim.walkRasterBind(this.c.blk);return;}
 if(sim.gridVersion===this.rasVersion)return;
 const boxes=this.rasMark!=null&&sim.gridEditsSince?sim.gridEditsSince(this.rasMark):null;
 const mark=sim.gridMark?sim.gridMark():null;
 if(!boxes)rasterBox(this.c,sim,0,0,sim.map.w,sim.map.h);
 else for(const b of boxes)rasterBox(this.c,sim,b.x0-.75,b.y0-.75,b.x1+.75,b.y1+.75);
 MODEL.stats.rasterPatches++;
 this.rasMark=mark;this.rasVersion=sim.gridVersion;
};

/* ---- one step -------------------------------------------------------------------------------------------------------- */
const MEN=[];
function onMap(u     ){return u.alive&&!u.zombie&&!u.editorRemoved&&!u.lifted&&!u.mounted&&u.aboardHost==null&&!u.inAir;}
ZP.step=function(dt     ){
 const sim=this.sim,E=this.E,t=sim.time;
 /* once a second, between steps: the dead and the gone leave the rows */
 if(MODEL.watchHeading&&this._hsum!=null&&this.headingSum(this._hn)!==this._hsum)MODEL.stats.headingWrites++;
 const sec=Math.floor(t);
 if(sec!==this.compactSec){this.compactSec=sec;this.compact();}
 /* the men's discs, in the order of the roll */
 const men=this.men;men.length=0;
 for(const u of sim.units)if(onMap(u))men.push(u);
 const m=men.length;
 if(m>E.L.caps.men)E.ensure({men:m});
 E.barrier();
 let c=this.views();
 this.patchRaster();
 for(let j=0;j<m;j++){
  const u=men[j];
  c.mx[j]=u.x;c.my[j]=u.y;c.mr[j]=MODEL.menR;c.mm[j]=sim.locoMass?sim.locoMass(u):MODEL.menMass;c.mid[j]=u.id;
 }
 c.ctrl[ci.m]=m;this.menAt=sim.tick;
 c.ctrl[ci.t]=t;
 /* the body */
 E.begin(dt);E.step();E.index16();
 c=this.views();this.stale=false;this.stepNo++;
 /* each man's walk in the crowd round him: Weidmann's relation (1993, via Seyfried et al.; S.livingParams.weidmann),
    the speed a body can keep where the bodies round it stand so thick, for him as for them (zombies.js's
    movementFactor reads it while it is this step's) */
 {const Wd=this.wd||(this.wd=LP('weidmann')||{gamma:1.913,jam:5.4}),cell=c.param[pi.cell],one=1/(9*cell*cell)+1e-9;
  for(let j=0;j<m;j++){const u=men[j],rho=c.mrho[j];
   let f=1;if(rho>one){f=1-D.exp(-Wd.gamma*(1/rho-1/Wd.jam));if(f<MODEL.manFloor)f=MODEL.manFloor;else if(f>1)f=1;}
   u._zcrowd=f;u._zcrowdS=this.stepNo;}}
 if(MODEL.watchHeading){this._hn=countOf(c.ctrl[ci.n]);this._hsum=this.headingSum(this._hn);}
 /* each man's correction, through blocked (crowdPass's own rule) */
 for(let j=0;j<m;j++){
  const dx=c.mdx[j],dy=c.mdy[j];if(dx===0&&dy===0)continue;
  const u=men[j];MODEL.stats.pushes++;
  if(!sim.blocked(u.x+dx,u.y+dy,.23)){u.x+=dx;u.y+=dy;}
  else if(dx!==0&&!sim.blocked(u.x+dx,u.y,.23))u.x+=dx;
  else if(dy!==0&&!sim.blocked(u.x,u.y+dy,.23))u.y+=dy;
  else MODEL.stats.pushesBlocked++;
 }
 /* every contact a touch on its row, at once: a dormant row a man walks into is woken */
 const nct=countOf(c.ctrl[ci.nct]);
 for(let q=0;q<nct;q++){
  const r=c.crow[q],u=men[c.cman[q]];MODEL.stats.touches++;
  this.touched.set(c.zid[r],{man:u.id,t});
  if((c.flag[r]&AWAKE)===0)this.wake(r);
  if(sim.zTouched)sim.zTouched(r,u,q);
 }
 /* the rows due to think: the awake on their own timer, the dormant on the slow lane by their zid */
 this.thinkDue(dt);
 /* once a second, the moving ones' squares */
 if(sec!==this.groanSec){this.groanSec=sec;this.groans();}
 if(MODEL.forceHandles){const n=countOf(this.c.ctrl[ci.n]);for(let i=0;i<n;i++)this.handle(i);}
};
ZP.thinkDue=function(dt     ){
 const sim=this.sim,t=sim.time,tEnd=t+dt;
 let c=this.c;
 const n0=countOf(c.ctrl[ci.n]);
 const K=sim.bodyEvery?sim.bodyEvery('slow',dt):Math.max(1,Math.round(1/dt));
 const stepNo=sim.bodyStepNo?sim.bodyStepNo():sim.tick+1;
 const due=this.dueBuf;due.length=0;
 for(let i=0;i<n0;i++){
  const f=c.flag[i];
  if((f&ON)===0||(f&DEAD)!==0)continue;
  if((f&AWAKE)!==0){if(c.think[i]<=tEnd)due.push(i);}
  else if((stepNo+c.zid[i])%K===0)due.push(i);
 }
 if(!due.length)return 0;
 const light=sim.infectedLight&&sim.levelAtCached;
 for(let k=0;k<due.length;k++){
  const i=due[k];c.flag[i]=c.flag[i]|DUE;
  c.mvr[i]=MODEL.moversR*(light?sim.infectedLight(this.handle(i)):1);
 }
 c=this.views();
 /* each roused row's excitation now, for the movers' mean (E0 e^-(t-Et)/tau, the minds' own) */
 for(let i=0;i<n0;i++){
  const md=c.mode[i];
  if(md!==1&&md!==2){c.mEsrc[i]=0;continue;}
  const tau=c.tau[i]>0?c.tau[i]:60;
  c.mEsrc[i]=c.E0[i]>0?c.E0[i]*D.exp(-(t-c.Et[i])/tau):0;
 }
 this.E.movers();
 const seed=countOf(Math.abs(c.ctrl[ci.seed]))^Z_THINK_SALT;
 const TH=MODEL.think,MIND=S.infectedMindModel;
 for(let k=0;k<due.length;k++){
  const i=due[k];c=this.c;
  const f=c.flag[i];if((f&ON)===0||(f&DEAD)!==0)continue;
  const dormant=(f&AWAKE)===0;
  const h=this.handle(i);
  MODEL.stats.thinks++;if(dormant)MODEL.stats.dormantThinks++;
  if(this.thinker)this.thinker.call(sim,h,dt,dormant,i);
  else if(MODEL.minds)this.thinkRow(h);
  c=this.c;
  const r=h.r;if(r<0)continue;
  c.flag[r]=c.flag[r]&~DUE;
  /* from the end of this step, as the units loop counted its timer down from the step it thought in */
  if((c.flag[r]&AWAKE)!==0)c.think[r]=tEnd+TH.base+TH.span*D.livingDice(seed,c.zid[r],stepNo);
 }
 c=this.c;
 for(let k=0;k<due.length;k++){const i=due[k];if(i<countOf(c.ctrl[ci.n]))c.flag[i]=c.flag[i]&~DUE;}
 return due.length;
};
/* A row's think: what the units loop gave an infected unit when its timer ran out (sim.js step): its own dice for
   anything it draws (sim.diceOf: by its id, its own stream), and the battle's think, every file's wrapper of it (the
   body's gate, zbody.js; the outbreak's, outbreak.js; down to infected-mind.js mindThinkInfected); then its legs for
   what the think left it, and its lane. Its tiring is the units' mover's (sim.js effortStep: on while it walks, off
   while it stands), kept over the time since it last thought instead of step by step: the same rule, sampled where it
   is read. */
ZP.thinkRow=function(h     ){
 const sim=this.sim,t=sim.time;
 const was=h._thinkT,el=was!=null?t-was:0;h._thinkT=t;
 if(el>0&&sim.effortStep)sim.effortStep(h,el,h._speed>.1);
 const d0=sim._dice;sim._dice=sim.diceOf(h);
 try{
  /* Held by a man (melee.js): what melee's own loop over the units did for a held infected unit (melee.js updateMelee:
     every 0.8 s it tries to break free, and it goes nowhere while held), asked at its think since a row is not in that
     loop; its breath comes back as the loop gave it back, by the time since it last thought. */
  const m=h.melee;
  if(m&&sim.breakGrapple){
   if(m.grappledBy!=null){if(t>=(m.nextAt||0)){m.nextAt=t+.8;sim.breakGrapple(h);}}
   else if(el>0&&!(sim.inMelee&&sim.inMelee(h)))m.stamina=clamp(m.stamina+el*.055,0,1);
  }
  sim.thinkUnit(h);
  if(m&&m.grappledBy!=null){h.path=[];h.intent='Held: fighting to get free';}
 }finally{sim._dice=d0;}
 if(h.r<0)return;
 this.legs(h);
 this.syncMind(h);
};
/* Its top speed, by the units' mover's rule (sim.js moveMan: crawling or on its feet, tired, badly hurt, and the
   battle's movementFactor: its kind, its legs, the ground under it), read when it thinks: whatever changes it (a hit, a
   leg giving, a fall, the ground) is read again within half a second, and a fall stops it at once (DOWN). The crowd's
   own slowing is the body phase's (Weidmann, by the density round it). */
ZP.legs=function(h     ){
 const r=h.r;if(r<0)return;
 const sim=this.sim,mf=sim.movementFactor?sim.movementFactor(h):1;
 const v=(h.posture==='prone'?.45:1.7)*(1-(h.fatigue||0)*.35)*((h.hp||0)<40?.65:1)*mf;
 this.c.vmax[r]=v>0?v:0;
};
/* After a living mind has thought on a handle: its mode, its excitation and whether it is on the awake timer. It stays
   on it while it is roused, while it is making out something it half sees, while its body is not on its feet, and
   while it holds or is held: only one with nothing going on goes back to the slow lane. */
ZP.syncMind=function(h     ){
 const r=h.r;if(r<0)return;
 const c=this.c,zs=h.zs;if(!zs)return;
 c.mode[r]=zs.mode==='HUNT'?2:zs.mode==='ALERT'?1:3;
 if(zs.E!=null){c.E0[r]=zs.E;c.Et[r]=zs.Et!=null?zs.Et:this.sim.time;}
 if(zs.tau!=null)c.tau[r]=zs.tau;
 const m=h.melee,b=h.bal;
 const busy=zs.mode!=='IDLE'||(zs.aware||0)>0||b&&b.mode!=='up'||m&&(m.grappledBy!=null||m.grappling!=null)||(h.staggerUntil||0)>this.sim.time;
 let f=busy?c.flag[r]|AWAKE:c.flag[r]&~AWAKE;
 /* held by a man, or holding one: pinned in the body phase (the crowd does not shove a grapple apart) */
 f=m&&m.grappledBy!=null?f|FLAG.HELD:f&~FLAG.HELD;
 f=m&&m.grappling!=null?f|FLAG.HOLDING:f&~FLAG.HOLDING;
 c.flag[r]=f;
};
ZP.groans=function(){
 this.E.groans();
 const c=this.views(),k=countOf(c.ctrl[ci.ngq]),out=this.lastGroans;out.length=0;
 for(let g=0;g<k;g++)out.push({n:c.gn[g],x:c.gsx[g]/c.gn[g],y:c.gsy[g]/c.gn[g]});
 MODEL.stats.groanSquares+=k;
 const sim=this.sim,MIND=S.infectedMindModel;
 if(MODEL.groanSounds&&sim.soundEvent&&MIND&&MIND.on&&S.soundLevelModel&&S.soundLevelModel.on){
  const G=S.livingParam?S.livingParam('groan'):75;
  for(const s of out){if(MIND.stats)MIND.stats.groans++;sim.soundEvent('groan',s.x,s.y,{L1:G+10*D.log10(s.n),indoor:false});}
 }
 return out;
};

ZP.crowdFactor=function(u     ){return u&&u._zcrowdS===this.stepNo?u._zcrowd:1;};

/* ---- the engine's fill and tables (z-core.js's spec calls these when the store makes its engine) -------------------- */
const LP=(n     )=>{try{return S.livingParam?S.livingParam(n):null;}catch(e){return null;}};
function fill(v     ,sim     ,L     ){
 const J=S.zJacobiModel;
 ZC().params(v,{amax:LP('zAccel')||4.9,jacobi:J&&J.on?J.k|0:0,omega:J&&J.omega||1.5,jsplit:J&&J.ranges||1});
 ZC().mapCtrl(v,+sim.map.w,+sim.map.h,.5);
 v.ctrl[ci.seed]=(sim.diceSeed!=null?sim.diceSeed:sim.seed||0)|0;
 v.ctrl[ci.n]=0;v.ctrl[ci.m]=0;
 fillRaster(v,sim);
}
function tables(v     ,sim     ,L     ){
 const Wd=LP('weidmann');
 ZC().tables(v,{gamma:Wd&&Wd.gamma||1.913,jam:LP('zJam')||9});
}
root.CinderZStore={fill,tables,walkBlocked,ZHandle,ZStore};

/* ---- the battle's side ----------------------------------------------------------------------------------------------- */
/* The step frame's 'zStep' (step-frame.js declares its place: after the men index, the ears and the body's clock) is
   registered when the first store opens, so a battle that never opens one runs exactly the frame it ran before. */
let hooked=false;
P.zOpen=function(o     ){
 if(this.Z&&this.Z.open)return this.Z;
 if(!hooked&&S.onStepStart){hooked=true;S.onStepStart('zStep',function(           dt     ){const Z=this.Z;if(Z&&Z.open)Z.step(dt);});}
 return this.Z=new (ZStore       )(this,o||{});
};
P.zClose=function(){if(this.Z)this.Z.open=false;this.Z=undefined;};
/* Does this battle keep its infected as rows? An outbreak mission's, with the store's switch on and the living minds and
   the county with it (the minds are the rows' only think; the county's hold is what the store replaces). The siege and
   the House keep theirs as units. Asked when the first infected is made (outbreak.js spawnInfected). */
P.zWanted=function(){
 if(this.Z&&this.Z.open)return true;
 const on=(k     )=>!!(S[k]&&S[k].on);
 return!!(MODEL.opensInBattle&&on('zStoreModel')&&on('infectedMindModel')&&on('hordeCountyModel')&&this.outbreak&&root.CinderZCore);
};
P.zHandle=function(row     ){return this.Z?this.Z.handle(row):undefined;};

/* The card (the inspect panel, K's: P.zCard(id) gives the lines). */
P.zCard=function(id     ){
 const h=this.unitById(id);if(!h||!h.isRow)return null;
 const r=h.r,Z=this.Z;
 if(r<0)return[h.zombie+', dead'];
 const c=Z.c,f=c.flag[r],md=['idle','alert','hunting','dormant'][c.mode[r]]||'?';
 const v=Math.sqrt(c.vx[r]*c.vx[r]+c.vy[r]*c.vy[r]);
 return[h.zombie+' ('+md+(f&DOWN?', down':'')+(f&LOW?', crawling':'')+')',
  'moving '+v.toFixed(1)+' m/s'+(f&DESIRE?' toward '+Math.round(c.tx[r])+', '+Math.round(c.ty[r]):''),
  c.cnt[r]?'pressed by '+c.cnt[r]+' bodies':''].filter(Boolean);
};
/* Melee's seams (D-S2-12): reserved; melee wraps them after M8. */
P.zStrike=function(h     ,part     ,J     ,tool     ,by     ){};
P.zHold=function(h     ){return null;};
/* The one function the infected's act calls to reach for a man (D-S2-12; HYBRID Appendix A.4): a reach or grab attempt,
   never a bite in itself. Melee wraps it (melee.md, after M8). Its body in Stage 2 is today's exchange. */
P.zReach=function(h     ,man     ,ev     ){if(this.meleeAttack)return this.meleeAttack(h,man);};
/* Can a row see a point (Tier 1's promotion, K's town-lod.js): within its kind's sight by the light there, and a clear
   line at eye height; by its eyes, as long dead as it is (Z3, infected-stage.js: a point is not standing still, so the
   factor at a thing that moves). */
S.infectedSees=function(h     ,x     ,y     ){
 const Z=h&&h.Z;if(!Z||h.r<0)return false;
 const sim=Z.sim,T=(S.zombieTypes&&S.zombieTypes[h.zombie])||{sense:22};
 const dx=x-h.x,dy=y-h.y,d=Math.sqrt(dx*dx+dy*dy);
 const light=sim.infectedLight?sim.infectedLight({x,y}):1;
 if(d>T.sense*(S.infectedEye?S.infectedEye(light,T.sense):light)*(S.infectedSight?S.infectedSight(h,false,sim.time):1))return false;
 return!(sim.ray&&sim.ray({x:h.x,y:h.y,z:1.6},{x,y,z:1.2}));
};
})(typeof globalThis!=='undefined'?globalThis:this);
