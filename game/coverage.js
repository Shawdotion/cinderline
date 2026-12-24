/* GENERATED from src/coverage.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close Quarters 2, Stage 1 (SEE) — coverage: what each man has seen of a room, what his team believes of it, and where
   his eyes go next (design/CQB2.md §4.2-§4.8, §4.10's torch hook, §4.4b's building graph).

   The old drill's fault was that nobody in it knew what had NOT been seen. Rooms were called clear on a
   timer, dead space was checked once on a 1.5 m grid, and a man's eyes swept at random inside an arc. Here:

   TIERS (§4.2). The bookkeeping of a deliberate search starts when a man has a reason to search, and a search gets
   everything. Stage 1 runs the Clearing tier: a man in a clearing slot (cqc.js's u.slot.cqb, FLOW's teams through
   u.cqbt.team) or promoted by P.coverPromote. A man who leaves the slot stays Wary, with his picture, while he is
   indoors, for the picture's lifetime (120 s). What everyone SEES is unchanged: perception is perceive's, as before.

   A MAN'S EYE ON EMPTY SPACE (§4.3). Each man keeps, for each cell of each room he is in or at, three numbers:
   - cert: what his eye really took in. The battle's own spotting arithmetic (weapons.js perceive) applied to a crouched,
     still man at the cell: his eye weight there (senses.js eyeWeight: fovea, periphery, tunnel vision, aiming, night),
     his observation (which already carries the heart's eyes band: fear shortens fixations), the light (darkRate), over
     the fixation term .45 + d/150; conspicuity 0.5 (SEEN.still.crouch), and 0.22 for the low point behind something.
     So "nobody is there" is calibrated by construction: it misleads exactly where the eye would. Coverage never reads
     the truth; a hider who is there is found, or not, by perceive.
   - believed: what he thinks his eye took in. It rises at A·rate_cert + (1 − A)·rate_head, with A his availability of
     the dead-space tenet (FORCES' P.cqbAvail; 1 until FORCES is in) and rate_head the rate of a cell in his head's near
     field as if it were lit and in the fovea: a glance counts. Looked-but-failed-to-see (Mack and Rock 1998; Simons and
     Chabris 1999) comes out of this, not out of a die: a drilled man's belief follows his eye, a frightened or undrilled
     man's runs ahead of it. His "clear" reads belief.
   - low: the 0.45 m point, where the cell has low cover by it.
   Within 0.75 m of him a cell is known (he is standing in it); within 1.2 m, moving at a searching pace, by touch.
   WATCHED (now): the cell's 1.0 m point inside his watched field, a line of sight to it, and lit enough that a man
   appearing there would be spotted in about a second. The field's half-angle is 60° × (1 − the heart's eyes band): it
   narrows with fear (Easterbrook 1959 [verify]; Artwohl and Christensen), so a frightened man's sector really is narrower.

   THE TEAM'S PICTURE (§4.4). What the team believes is what is known to the man deciding (the leader): his own looking,
   a mate's in touch (within 8 m, a line to him: he reads where the muzzle points, weighted by his `sectors`
   availability), and a mate's call of "CLEAR" heard in the last 10 s. CONTAMINATION (visibility-based pursuit-evasion:
   Suzuki and Yamashita 1992; Guibas, Latombe, LaValle, Lin and Motwani 1999): an unknown cell is contaminated; a clean
   cell next to a contaminated, unwatched one turns contaminated again once it has been unwatched for a hider's walk
   across it (0.5 m at 1.5 m/s; at the crawl, 0.4 m/s, where only its low point is unwatched); every opening onto
   uncleared space that nobody holds is a source, windows too when the outside is contested; a cell watched and
   believed is clean. POCKETS are contaminated cells nobody of ours has a line to: contained if every way out of them is
   watched, open if not.

   DOMINATED AND CLEAR, as doctrine defines them (§4.5). Dominated: one of us inside, every cell we can see clean and
   watched or in the sector of a man whose weapon is up, every pocket contained. Clear: dominated; the contaminated
   danger left, by the decider's own danger weights, within his own tolerance (FORCES: .02 + .2·(1 − A_deadspace), so an
   untrained man calls the room clear with the hard corner he never thought of still unseen); every opening onto
   uncleared space held; every figure seen in it resolved (a friend; a board down; somebody controlled; the dead or down
   looked at, or touched — down is not done; an unarmed figure identified and covered). There is no look timer: a bare
   room seen whole by a trained pair is clear a second or two after the second man is through.

   THE RESPONSE-TIME FIELD (§4.6), on the contamination frontier only, with Stage 1's terms (CC6): ours, rt(c), the least
   over our men with a line to c of spotting a man appearing there (or the head's turn and a fixation), the trunk's turn
   and today's aim on a swing (HELD); his, rh(c), a hider rising (0.4 s), spotting the nearest of us he can see from
   where he is laid (on the opening we come through), and his aim off that line. A losing cell (rh < rt) is an exposure
   measure and a weight (the "missed angle", M10), never a gate.

   THE BUILDING'S PICTURE (§4.4b; CC3). A cleared room behind the team turns suspect when a way into it — a door, or a
   window when the outside is contested — has been unheld, with uncleared or suspect space beyond, for longer than a
   hider takes to come through it (a doorway at a walk; a window at traverse.js's own climbing time). "BUILDING CLEAR"
   is true when every known room is clear and none suspect.

   ATTENTION BY PICTURE (§4.7). A Clearing or Wary man's eyes go to the cell that maximises
   danger_u(c)·(1 − known_u(c))·inSector(c)·reach(c) / (t_head(c) + fix(c)), boosted where a cell is losing; his danger
   weights are FORCES' (drilled: the hard corner, behind the leaf, low behind, concealed, sees us, near an opening; naive:
   the centre, the salient). He holds a fixation until the cell is seen or 1.5 fixations pass with no gain. There is no
   ±90° clamp: he looks over his shoulder at the unknown corner because it is unknown. A cell beyond his neck's reach is
   a body look. A figure he is engaging, a startle and a fresh sighting keep their priority. The trunk stays FLOW's: SEE
   publishes u.att with a wanted muzzle bearing.

   QUERIES for FLOW (§4.8): P.coverScore, P.coverCapacity, P.searchSpot (a move only if every clean cell the mover leaves
   stays watched by someone else; with {all} a spot for every pocket, ranked, by touch where nothing sees into one),
   P.roomCover, P.coverHouse, P.coverMark (FLOW's word on a room: called clear on the leader's reading, or held and not
   cleared, so the building's picture knows it and it can turn suspect); events on the living spine (cqb:dominated, sector-clean,
   pocket, opening-unheld, losing, room-clear, suspect, reclear, building-clear) and on each team (P.coverEvents).

   SWITCHES (coverageModel, §10.1). Off: nothing here runs; every query is the contract's stub. `measure` is an exact
   instrument (the audit rows the harness and the room card read); `attention` moves eyes; `drive` lets the queries
   answer; `merge` off gives the all-knowing team picture; `believed` off makes belief the eye; `bodies` off lets men see
   through one another; `tiers` off runs every soldier indoors with a threat on the core; `graph` off keeps no building
   picture. Deterministic: no dice, CinderDMath for every transcendental, cells by index, men in units order. */
(function(){
'use strict';
const {Simulation:S,clamp,dist}=CinderSim,P=S.prototype;
const D=CinderDMath,M=S.coverageModel,K=S.coverKernel,GEO=K.GEO;
const SENSE=S.senseModel,HEART=S.heartModel,HELD=S.heldAimModel||{on:.03,off:.14};
const CV={
 cadence:.1,              // s between updates of a Clearing man's picture (the drill's own cadence, cqc.js)
 Kc:.5,Klow:.22,Kmove:1.3,// conspicuity: a crouched still man, a man lying still, a man appearing (SEEN, weapons.js)
 seen:.9,                 // certainty at which a cell is seen
 half:Math.PI/3,          // the watched field's half-angle, 60°, narrowed by the eyes band (§4.3)
 spotWatch:1,             // s: a cell is watched if a man appearing there would be spotted within this
 touch:.75,search:1.2,searchPace:.8,  // m known underfoot; m by touch at a searching pace (m/s)
 rise:.4,mount:.2,hiderAim:.65,       // s: a hider rising from a crouch [E]; our mount from low ready [E]; his rifle's aim
 losingFor:1,             // s a cell is losing before it is an event
 recontam:.7,             // what a re-contaminated cell is still worth looking at, of an unknown one [E]
 boost:3,                 // attention's boost for a losing cell [E]
 outSector:.25,           // a cell outside his sector, as a share (§4.7)
 giveUp:1.5,              // fixations without gain before he moves on
 neckReach:1.5,           // a cell beyond his neck is looked at with the body when worth this much more [E]
 openSource:.75,          // m inside an unheld opening that is contaminated
 entryHeld:2.5,           // m: the door a team came in by is held while one of it is this close [E]
 holdWatch:15,            // m within which a man watching an opening holds it
 edgeWalk:1.3,            // m a hider walks through a doorway from its far side [E]
 windowEst:2.5,           // s through a window when traverse.js cannot say [E]
 contested:{r:150,t:120}, // m and s: an enemy or an infected seen or heard this near, this lately (§4.2)
 control:1.2,             // m: a man this close to a figure has him (touch, control)
 downLook:1,downLookR:5,  // s of a look within this many metres at a man down, at him in the fovea, to read him out [E]
 coverAngle:.35,          // rad: a figure within this of a raised weapon's line is covered
 unarmedLook:1,           // s seen before a figure with nothing in his hands is taken as unarmed (Stage 2 races it)
 events:64,
 steep:1.5               // the danger prior's steepness (dangerFor) [E]
};
if(!M.see)M.see=CV;
const on=()=>S.cqb2Part('coverageModel');
const part=(p     )=>S.cqb2Part('coverageModel',p);
const TH=CV.seen;
const NF=S.cqbFeatures.length,FI     ={};S.cqbFeatures.forEach((f     ,i     )=>FI[f]=i);
const COS_FOVEA=D.cos(SENSE.fovea),COS_NEAR=D.cos(SENSE.near),COS_FAR=D.cos(SENSE.far);
const band=(bpm     ,[from,per,max]     )=>clamp(((bpm||0)-from)/per,0,max);
if(S.soldierShape)S.soldierShape.fields.push('coverTier','att');

/* ---- small helpers ------------------------------------------------------------------------------------------------ */
const cov=K.cov;
const avail=(sim     ,u     ,t     )=>sim.cqbAvail?clamp(+sim.cqbAvail(u,t)||0,0,1):1;
const weights=(sim     ,u     )=>(u&&u.id!=null&&sim.cqbWeights&&sim.cqbWeights(u))||S.cqbDrilledWeights;
const eyesBand=(sim     ,u     )=>HEART&&sim.arousalBpm?band(sim.arousalBpm(u),HEART.effects.eyes):0;
const aimOf=(u     )=>{const W=S.weaponProfiles,w=W&&u.weaponId?W[u.weaponId]:null;return w&&w.aim>0?w.aim:CV.hiderAim;};
/* his eye: the battle's one (operations.js eyeAt; lying, at his head; leaning, where he leans to) */
const eyeOf=(sim     ,u     )=>sim.eyeAt(u,{x:0,y:0,z:0});
function bodyZ(sim     ,u     ){
 const g=sim.heightAt?sim.heightAt(u.x,u.y)||0:0,k=sim.bodyK?sim.bodyK(u):1;
 return g+(u.posture==='prone'?.4:u.posture==='crouch'?.95:1.4)*k;
}
/* The rate of senses.js's eye for an angle e off the head (the hider is nobody in the battle, so his eye is worked out
   here with senses.js's own figures, as the harness's instrument does). */
function eyeRateAt(e     ,kind     ,night     ){
 if(e<=SENSE.fovea)return night?SENSE.nightCentre:1;
 if(e>=SENSE.far)return 0;
 if(e<=SENSE.near){const k=(e-SENSE.fovea)/(SENSE.near-SENSE.fovea);
  const edge=night?Math.max(SENSE.periphery[kind],SENSE.nightNear*(kind==='still'?.6:1)):SENSE.periphery[kind],top=night?SENSE.nightCentre:1;
  return top+(edge-top)*k;}
 const k=(e-SENSE.near)/(SENSE.far-SENSE.near),a=SENSE.periphery[kind],b=SENSE.edge[kind];
 return a+(b-a)*k;
}
/* Probes: the hypothetical man at a cell, as eyeWeight sees him. The caches eyeWeight's helpers keep on him (the light
   and the room, by tick) are seeded with the cell's own answers, which are the answers they would work out. */
const PROBE_STILL={x:0,y:0,posture:'crouch',shotAt:-99,path:null,_speed:0,torch:false,vehicle:false,suppressor:false,_llT:-1,_ll:1,_lxT:-1,_lxE:0,_lxF:0,_lxX:0,_lxY:0,_lxP:'crouch',_rmT:-1,_rmX:0,_rmY:0,_rm:null};
const PROBE_MOVE={x:0,y:0,posture:'crouch',shotAt:-99,path:[0],_speed:1.5,torch:false,vehicle:false,suppressor:false,_llT:-1,_ll:1,_lxT:-1,_lxE:0,_lxF:0,_lxX:0,_lxY:0,_lxP:'crouch',_rmT:-1,_rmX:0,_rmY:0,_rm:null};
function probe(sim     ,p     ,G     ,c     ){
 p.x=G.gx[c];p.y=G.gy[c];
 p._rmT=sim.tick;p._rmX=p.x;p._rmY=p.y;p._rm=G.where;
 if(G.light){p._llT=sim.tick;p._ll=G.light.level[c];p._lxT=sim.tick;p._lxX=p.x;p._lxY=p.y;p._lxE=S.luxOfLevel?S.luxOfLevel(p._ll):.05;}else{p._llT=-1;p._lxT=-1;}
 return p;
}
/* The light over a grid's cells at night (level and the acuity rate), kept half a second. */
function lightOf(sim     ,G     ){
 if(!(sim.isDark&&sim.isDark())){G.light=null;return null;}
 const L=G.light;
 if(L&&sim.time-L.t<.5)return L;
 const n=G.n,lv=L?L.level:new Float32Array(n),dr=L?L.dark:new Float32Array(n),q={x:0,y:0};
 for(let c=0;c<n;c++){if(!G.floor[c])continue;q.x=G.gx[c];q.y=G.gy[c];
  lv[c]=sim.lightLevelAt?sim.lightLevelAt(q):(sim.illuminationAt?sim.illuminationAt(q):1);
  dr[c]=sim.darkRate?sim.darkRate(q):1;}
 return G.light={t:sim.time,level:lv,dark:dr};
}

/* ---- tiers (§4.2) -------------------------------------------------------------------------------------------------- */
function teamRef(u     ){const t=u.cqbt&&u.cqbt.team;return t==null?null:t;}
function inClearing(u     ){return !!(u.slot&&u.slot.cqb)||teamRef(u)!=null||u._coverWant==='clearing';}
function wantTier(sim     ,u     ,ms     ){
 if(!u.alive||u.vehicle||u.zombie||u.pw||u.captive||u.incapacitated||u.editorRemoved)return'quiet';
 if(inClearing(u))return'clearing';
 if(u._coverWant==='wary')return'wary';
 if(!part('tiers')&&!u.civilian&&sim.indoors&&sim.indoors(u)&&u.memory&&sim.time-u.memory.time<M.pictureLife)return'clearing';
 /* Out of the slot: wary while indoors with a picture, for the picture's lifetime. */
 if(ms&&ms.tier!=='quiet'&&sim.time-ms.lastIn<M.pictureLife&&sim.indoors&&sim.indoors(u))return'wary';
 return'quiet';
}
/* Promotion from outside the drill: FLOW's hold and investigate, FORCES' occupants (Stage 2), the harness. */
P.coverPromote=function(u     ,tier     ,why     ){
 if(!u)return false;
 u._coverWant=tier==='clearing'||tier==='wary'?tier:null;
 return true;
};
function teamKeyOf(u     ){
 const t=teamRef(u);
 if(t!=null)return't'+(typeof t==='object'?(t.id??t.key):t);
 if(u.slot&&u.slot.cqb&&u.squad!=null)return's'+u.squad;
 return'u'+u.id;
}

/* ---- a man's view: the rooms he is in or at (§4.1) ------------------------------------------------------------------ */
function planned(sim     ,b     ){const p=sim.planOf?sim.planOf(b):b;return p&&p.rooms&&p.rooms.length?p:null;}
function viewOf(sim     ,u     ,ms     ,ex     ,ey     ,ez     ){
 const out=ms.view;out.length=0;
 const here=sim.roomAtCached?sim.roomAtCached(u):sim.roomAt(u);
 const reach=GEO.view||15,z12=1.2;
 if(here&&here.room&&planned(sim,here.b)){
  const b=here.b,G0=K.gridOf(sim,b,here.room);out.push({G:G0,R:G0,via:null});
  const plan=G0.plan,byId=(id     )=>plan.rooms.find((x     )=>x.id===id);
  for(const o of G0.openings){
   if(o.kind!=='door'||o.other<0)continue;
   const dx=o.x-ex,dy=o.y-ey;if(dx*dx+dy*dy>reach*reach)continue;
   const r1=byId(o.other);if(!r1)continue;
   const G1=K.gridOf(sim,b,r1);
   const px=o.x-o.nx*.3,py=o.y-o.ny*.3,pz=(sim.heightAt?sim.heightAt(px,py)||0:0)+z12;
   if(!K.lineClear(sim,G1,G0,null,ex,ey,ez,px,py,pz))continue;
   if(!out.some((v     )=>v.G===G1))out.push({G:G1,R:G0,via:null});
   for(const o2 of G1.openings){
    if(o2.kind!=='door'||o2.other<0||o2.other===here.room.id)continue;
    const ex2=o2.x-ex,ey2=o2.y-ey;if(ex2*ex2+ey2*ey2>reach*reach)continue;
    const r2=byId(o2.other);if(!r2)continue;
    const G2=K.gridOf(sim,b,r2);if(out.some((v     )=>v.G===G2))continue;
    const qx=o2.x-o2.nx*.3,qy=o2.y-o2.ny*.3,qz=(sim.heightAt?sim.heightAt(qx,qy)||0:0)+z12;
    if(!K.lineClear(sim,G2,G0,G1,ex,ey,ez,qx,qy,qz))continue;
    out.push({G:G2,R:G0,via:G1});
   }
  }
  return out;
 }
 /* Outside: the rooms whose doors and windows he can see into from where he is. The outdoor leg is the battle's own sight
    (parked cars, hedges, the next building); the indoor leg is the kernel's. */
 let NB=ms.nearB;
 if(!NB||Math.abs(NB.x-u.x)+Math.abs(NB.y-u.y)>3||NB.v!==sim.gridVersion){
  NB=ms.nearB={x:u.x,y:u.y,v:sim.gridVersion,list:(sim.buildings||[]).filter((b     )=>!b.ruined&&!b.roofless&&Math.abs(b.x-u.x)<b.w/2+reach&&Math.abs(b.y-u.y)<b.d/2+reach&&planned(sim,b))};
 }
 for(const b of NB.list){
  const plan=planned(sim,b);if(!plan)continue;
  for(const r of plan.rooms){
   let seen=false;
   for(const o of (plan.doors||[]).concat(plan.windows||[])){
    const isDoor=!!o.rooms;
    if(isDoor?!(o.rooms.includes(r.id)&&(o.exterior||o.rooms.includes(-1))):o.room!==r.id)continue;
    const dx=o.x-ex,dy=o.y-ey;if(dx*dx+dy*dy>reach*reach)continue;
    const N=K.inward(o,r),px=o.x-N.nx*.4,py=o.y-N.ny*.4,pz=(sim.heightAt?sim.heightAt(px,py)||0:0)+z12;
    if(sim.losBlocked({x:ex,y:ey,z:ez},{x:px,y:py,z:pz},null,null))continue;
    seen=true;break;
   }
   if(seen)out.push({G:K.gridOf(sim,b,r),R:null,via:null});
  }
 }
 return out;
}

/* ---- the men's pictures (§4.3) ------------------------------------------------------------------------------------- */
function manPic(ms     ,G     ){
 let p=ms.pics.get(G.key);
 if(p&&p.n===G.n)return p;
 const n=G.n;
 p={G,n,cert:new Float32Array(n),bel:new Float32Array(n),low:new Float32Array(n),vis:new Uint8Array(n),hrow:new Uint8Array(n),
  watch:new Uint8Array(n),cover:new Uint8Array(n),inView:false,t:-1,hx:NaN,hy:NaN,hz:NaN,hser:-1};
 ms.pics.set(G.key,p);
 return p;
}
const BODIES={F:new Float64Array(6*16),n:0};
function bodiesFor(sim     ,u     ,G     ,ex     ,ey     ){
 BODIES.n=0;
 if(!part('bodies'))return 0;
 const B=GEO.body;
 for(const v of sim.units){
  if(v===u||!v.alive||v.vehicle||v.editorRemoved)continue;
  if(v.x<Math.min(ex,G.bx0)-1||v.x>Math.max(ex,G.bx1)+1||v.y<Math.min(ey,G.by0)-1||v.y>Math.max(ey,G.by1)+1)continue;
  if(BODIES.n*6+6>BODIES.F.length){const F=new Float64Array(BODIES.F.length*2);F.set(BODIES.F);BODIES.F=F;}
  const g=sim.heightAt?sim.heightAt(v.x,v.y)||0:0,k=sim.bodyK?sim.bodyK(v):1,h=(v.posture==='prone'?B.prone:v.posture==='crouch'?B.crouch:B.stand)*k;
  const o=BODIES.n*6,F=BODIES.F;F[o]=v.x-B.half;F[o+1]=v.x+B.half;F[o+2]=v.y-B.half;F[o+3]=v.y+B.half;F[o+4]=g;F[o+5]=g+h;
  BODIES.n++;
 }
 return BODIES.n;
}
/* The sector a man answers for: FLOW's slot.sector {c, w}, or today's slot face and arc. A man alone owns the room. */
function sectorOf(sim     ,u     ,alone     ){
 if(alone)return null;
 const s=u.slot;if(!s)return null;
 if(s.sector&&s.sector.c!=null)return{cx:D.cos(s.sector.c),cy:D.sin(s.sector.c),cw:D.cos(clamp(s.sector.w,0,Math.PI)),c:s.sector.c,w:s.sector.w};
 if(s.face){const c=D.atan2(s.face.y-u.y,s.face.x-u.x),w=s.arc||.6;return{cx:D.cos(c),cy:D.sin(c),cw:D.cos(clamp(w,0,Math.PI)),c,w};}
 return null;
}
function updateMan(sim     ,ms     ,dt     ,night     ){
 const u=ms.u,C=sim.coverage;
 const E0=eyeOf(sim,u),ex=E0.x,ey=E0.y,ez=E0.z;
 ms.eye.x=ex;ms.eye.y=ey;ms.eye.z=ez;
 const view=viewOf(sim,u,ms,ex,ey,ez);
 for(const p of ms.pics.values())p.inView=false;
 const obs=sim.observationFactor?sim.observationFactor(u):1;
 const hx=u._hx!=null?u._hx:D.cos(u.facing??u.angle??0),hy=u._hy!=null?u._hy:D.sin(u.facing??u.angle??0);
 const eb=eyesBand(sim,u),cosW=D.cos(CV.half*(1-eb));
 const A=part('believed')?avail(sim,u,'deadspace'):1;
 /* A man alone owns every sector of the room he is in (§4.7): with his weapon up he covers whatever he has a line to. */
 const spd=u._speed||0,up=!!u.weaponUp,sec=sectorOf(sim,u,ms.alone),all=!!ms.alone;
 const H=GEO.probe,bz=bodyZ(sim,u);
 const here=sim.roomAtCached?sim.roomAtCached(u):null;
 for(const v of view){
  /* A battle may set a ceiling on the rooms looked at cell by cell (Lift after lift 7.5: an airfield's halls). Above it a
     room is left to the drill's own look, timed by its area (cqc.js), as before the coverage model: the terminal is 44,160
     half-metre cells, and one section clearing it took 1.26 s a step. No battle sets it but that one. */
  if(sim.coverHallCells&&v.G.n>sim.coverHallCells)continue;
  const G=v.G,p=manPic(ms,G);p.inView=true;
  const row=K.rowOf(sim,G,v.R,v.via,ex,ey,ez,H.hi,H.lo);
  const vis=p.vis;vis.set(row);
  const nb=bodiesFor(sim,u,G,ex,ey);
  if(nb)K.applyBodies(G,vis,ex,ey,ez,H.hi,H.lo,BODIES.F,nb);
  K.applySmoke(sim,G,vis,ex,ey,ez,H.hi,H.lo);
  /* The hider's line: from a crouched hider's eye at each cell to this man's body (§4.1's second row). */
  if(p.hser!==G.serial||Math.abs(p.hx-u.x)+Math.abs(p.hy-u.y)>.3||Math.abs(p.hz-bz)>.2){
   p.hrow.set(K.rowOf(sim,G,v.R,v.via,u.x,u.y,bz,H.hider,H.lo));p.hx=u.x;p.hy=u.y;p.hz=bz;p.hser=G.serial;}
  const L=night?lightOf(sim,G):null;
  const own=here&&here.room===G.r;
  const cert=p.cert,bel=p.bel,low=p.low,watch=p.watch,cover=p.cover,gx=G.gx,gy=G.gy,lowC=G.low;
  for(let c=0;c<G.n;c++){
   watch[c]=0;cover[c]=0;
   const vb=vis[c];
   const dx=gx[c]-ex,dy=gy[c]-ey,d=Math.sqrt(dx*dx+dy*dy)||1e-3,cs=(dx*hx+dy*hy)/d;
   /* Underfoot and within reach, at a searching pace, by touch. */
   const ux=gx[c]-u.x,uy=gy[c]-u.y,ud=ux*ux+uy*uy;
   /* ...and watched: nobody comes through the space a man stands in or is feeling his way through without his knowing. */
   if(own&&(ud<CV.touch*CV.touch||spd<CV.searchPace&&ud<CV.search*CV.search)&&G.floor[c]){cert[c]=1;bel[c]=1;low[c]=1;watch[c]=3;}
   if(!vb){
    /* A glance at a cell of his own room he cannot see still counts for a man whose belief runs ahead of his eye. */
    if(A<1&&own&&G.floor[c]&&cs>=COS_NEAR&&bel[c]<1){bel[c]=Math.min(1,Math.max(bel[c],cert[c])+dt*(1-A)*CV.Kc/(.45+d/150));}
    continue;
   }
   if(cs<COS_FAR&&!(up&&(sec||all)))continue;
   const fix=.45+d/150,dk=L?L.dark[c]:1;
   let r=0;
   if(cs>=COS_FAR){
    const E=sim.eyeWeight?sim.eyeWeight(u,probe(sim,PROBE_STILL,G,c),d):{rate:1};
    r=E.rate*obs/fix*dk;
    if(vb&1&&r>0){cert[c]=Math.min(1,cert[c]+dt*r*CV.Kc);}
    if(vb&2&&lowC[c]&&r>0){low[c]=Math.min(1,low[c]+dt*r*CV.Klow);}
    /* Watched: inside his watched field, and a man appearing there would be spotted within about a second. */
    if(cs>=cosW){
     const Em=sim.eyeWeight?sim.eyeWeight(u,probe(sim,PROBE_MOVE,G,c),d):{rate:1};
     const rm=Em.rate*obs/fix*dk*CV.Kmove;
     if(rm>0&&TH/rm<=CV.spotWatch)watch[c]|=(vb&1?1:0)|(vb&2?2:0);
    }
   }
   if(A<1){
    const rh=cs>=COS_NEAR?CV.Kc/fix:0;
    bel[c]=Math.min(1,Math.max(bel[c],cert[c])+dt*(A*r*CV.Kc+(1-A)*rh));
   }else bel[c]=cert[c];
   if(up&&vb&1&&(all||sec&&dx*sec.cx+dy*sec.cy>=sec.cw*d))cover[c]=1;
  }
  if(A>=1)for(let c=0;c<G.n;c++)if(bel[c]<cert[c])bel[c]=cert[c];
  p.t=sim.time;
 }
 /* Pictures out of view: nothing seen now; dropped after their lifetime. */
 for(const [k,p] of ms.pics){if(p.inView)continue;p.vis.fill(0);p.watch.fill(0);p.cover.fill(0);
  if(sim.time-p.t>M.pictureLife)ms.pics.delete(k);}
}
/* Promotion seeds the picture: the room he is in, as he sees it now, is known (§4.2). */
function seed(sim     ,ms     ){
 const here=sim.roomAtCached?sim.roomAtCached(ms.u):null;if(!here||!here.room)return;
 for(const p of ms.pics.values()){if(p.G.r!==here.room)continue;
  for(let c=0;c<p.n;c++)if(p.vis[c]&1){p.cert[c]=1;p.bel[c]=1;if(p.vis[c]&2)p.low[c]=1;}}
}

/* ---- danger features (§4.7: one list, SEE's; FORCES' weights read it) -------------------------------------------- */
/* Per grid and serial: what depends only on the room. Each opening's view from a pace outside it (what a hider there
   would be seen from: concealed, hard corners, the funnel), each opening's near cells, the hidden leg, the open middle. */
function featJob(sim     ,G     ){return sim.coverJobNow('feat:'+G.key+'@'+G.serial,featWork(G));}
/* Warmed as geometry jobs (S.geoJobs) when a team first works at a building: every room's features, a few a step,
   seconds before anybody asks; never late, since featJob works one out at once if its turn has not come. */
function warm(sim     ,b     ,plan     ){for(const r of plan.rooms){const G=K.gridOf(sim,b,r);sim.coverJob('feat:'+G.key+'@'+G.serial,featWork(G));}}
function featWork(G     ){
 return function(         ){
  const n=G.n,F=G.floor,gx=G.gx,gy=G.gy,gz=G.gz,plan=G.plan,b=G.b;
  const byId=(id     )=>plan.rooms.find((x     )=>x.id===id);
  const per=[];
  for(const o of G.openings){
   const ox=o.x-o.nx*1.0,oy=o.y-o.ny*1.0,oz=(this.heightAt?this.heightAt(ox,oy)||0:0)+1.65;
   const R=o.other>=0&&byId(o.other)?K.gridOf(this,b,byId(o.other)):null;
   const row=K.storeRow(this,G,R,null,ox,oy,oz,GEO.probe.hi,GEO.probe.lo);
   /* And from a pace inside it: what a man who has just come through sees, and so what a hider waiting for him would
      choose not to be in (concealed, §4.7). From outside, most of a room is hidden; from a pace in, only its corners
      along the wall he came through and what is behind things. */
   const jx=o.x+o.nx*1.0,jy=o.y+o.ny*1.0,inRow=K.storeRow(this,G,G,null,jx,jy,(this.heightAt?this.heightAt(jx,jy)||0:0)+1.65,GEO.probe.hi,GEO.probe.lo);
   const conc=new Uint8Array(n),seen=new Uint8Array(n),hc=new Float32Array(n),near=new Float32Array(n),deep=new Float32Array(n);
   const ix=o.x+o.nx*.4,iy=o.y+o.ny*.4;
   /* The hard corners: the ends of the wall the opening is in, half a metre in from both walls, unless the opening is at
      that end (the instrument's rule). */
   const r=G.r,corners=[],hw=(o.w||1.1)/2;
   if(o.axis==='v'){const x=o.nx>0?r.x0+.5:r.x1-.5;for(const y of [r.y0+.5,r.y1-.5])if(Math.abs(y-o.y)>hw+.6)corners.push([x,y]);}
   else{const y=o.ny>0?r.y0+.5:r.y1-.5;for(const x of [r.x0+.5,r.x1-.5])if(Math.abs(x-o.x)>hw+.6)corners.push([x,y]);}
   let far=0;
   for(let c=0;c<n;c++){if(!F[c])continue;
    seen[c]=row[c]&1;conc[c]=G.low[c]?(inRow[c]&2?0:1):(inRow[c]&1?0:1);
    const ddx=gx[c]-ix,ddy=gy[c]-iy,dd=Math.sqrt(ddx*ddx+ddy*ddy);deep[c]=dd;if(dd>far)far=dd;
    near[c]=dd<1.5?1-dd/1.5:0;
    for(const [qx,qy] of corners){const e=Math.hypot(gx[c]-qx,gy[c]-qy);if(e<1.25&&!seen[c]){const v=1-e/2.5;if(v>hc[c])hc[c]=v;}}
   }
   if(far>0)for(let c=0;c<n;c++)deep[c]/=far;
   per.push({conc,seen,hc,near,deep});
  }
  /* The hidden leg of an L, an alcove: hidden from the middle of the room and from a pace inside every opening. */
  const leg=new Float32Array(n),centre=new Float32Array(n);
  const mid=K.floorNear(G,(G.r.x0+G.r.x1)/2,(G.r.y0+G.r.y1)/2,Math.max(G.r.x1-G.r.x0,G.r.y1-G.r.y0));
  const eyes=[];
  if(mid>=0)eyes.push([gx[mid],gy[mid]]);
  for(const o of G.openings){const c=K.floorNear(G,o.x+o.nx*1.0,o.y+o.ny*1.0,1.2);if(c>=0)eyes.push([gx[c],gy[c]]);}
  const hid=new Uint8Array(n).fill(1);
  for(const [x,y] of eyes){const row=K.storeRow(this,G,G,null,x,y,(this.heightAt?this.heightAt(x,y)||0:0)+1.65,GEO.probe.hi,GEO.probe.lo);
   for(let c=0;c<n;c++)if(row[c]&1)hid[c]=0;}
  for(let c=0;c<n;c++)leg[c]=F[c]&&hid[c]&&eyes.length?1:0;
  /* The open middle: how far from anything that is not floor (an 8-way distance over the cells). */
  const dw=new Float32Array(n).fill(1e9),q=[];
  for(let c=0;c<n;c++){if(!F[c]){dw[c]=0;q.push(c);}
   else{const i=c%G.nx,j=(c/G.nx)|0;if(i===0||j===0||i===G.nx-1||j===G.ny-1){dw[c]=Math.min(dw[c],.5);q.push(c);}}}
  for(let h=0;h<q.length;h++){const c     =q[h],i=c%G.nx,j     =(c/G.nx)|0;
   for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ii=i+di,jj     =j+dj;if(ii<0||jj<0||ii>=G.nx||jj>=G.ny)continue;
    const k     =jj*G.nx+ii,w=dw[c]+(di&&dj?.707:.5);if(w<dw[k]){dw[k]=w;q.push(k);}}}
  for(let c=0;c<n;c++)centre[c]=F[c]?clamp((dw[c]-1)/1.5,0,1):0;
  return{per,leg,centre};
 };
}
/* A team picture's features: the static ones with the team's entry, the openings onto space not yet cleared. */
function teamFeatures(sim     ,T     ,tp     ){
 const G=tp.G,f=featJob(sim,G),n=G.n;
 const house=T.houses.get(G.bid);
 const open=G.openings.map((o     ,i     )=>i!==tp.entry&&sourceKind(sim,T,house,o,G)!==null);
 const sig=G.serial+'|'+tp.entry+'|'+open.map((x     )=>x?1:0).join('');
 if(tp.featSig===sig&&tp.feat)return tp.feat;
 const out=tp.feat&&tp.feat.length===n*NF?tp.feat:new Float32Array(n*NF);out.fill(0);
 /* (Side on 7.176) an opening the room's features were worked out without (f.per shorter than G.openings: a grid whose
    openings grew under the same serial) is passed over until they are worked out again; it had thrown, and stopped the
    battle (test-factions-43, reached once the battle's timings moved) */
 const E=tp.entry>=0?f.per[tp.entry]||null:null;
 for(let c=0;c<n;c++){
  if(!G.floor[c])continue;const o=c*NF;
  if(E){out[o+FI.hardCorner]=E.hc[c];out[o+FI.concealed]=E.conc[c];out[o+FI.seesUs]=E.seen[c];out[o+FI.deep]=E.deep[c];}
  out[o+FI.lowBehind]=G.low[c];out[o+FI.leg]=f.leg[c];out[o+FI.centre]=f.centre[c];
  let no=0,wi=0;
  G.openings.forEach((op     ,i     )=>{if(!open[i])return;const P0=f.per[i];if(!P0)return;
   if(op.kind==='window'){const v=Math.max(P0.near[c],P0.seen[c]*.5);if(v>wi)wi=v;}else if(P0.near[c]>no)no=P0.near[c];});
  out[o+FI.nearOpening]=no;out[o+FI.window]=wi;
 }
 tp.featSig=sig;tp.feat=out;
 return out;
}
/* A man's danger at each cell: FORCES' weights on the features, the dark and the salient added for him now, as a
   log-linear prior (the exponential of the weighted sum, a standard way to make a prior from features), at a steepness
   of 1.5 [E]: a place with three of the things a hider looks for is about ninety times as likely as open floor, not four
   times. An additive score spread the mass over the whole room (half of it is in the doorway's view, `seesUs`), and a
   drilled man's 2% tolerance then let a corner a man could crouch in behind a box pass for clear. */
function dangerFor(sim     ,u     ,tp     ,out     ){
 const G=tp.G,n=G.n,feat=teamFeatures(sim,tp.T,tp),W=weights(sim,u).danger||S.cqbDrilledWeights.danger;
 const w=S.cqbFeatures.map((f     )=>+W[f]||0);
 const L=G.light,dT=SENSE.darkTarget;
 const st=u._stim&&sim.time-u._stim.t<3?u._stim:(u.memory&&u.memory.source==='sound'&&sim.time-u.memory.time<5?u.memory:null);
 for(let c=0;c<n;c++){
  if(!G.floor[c]){out[c]=0;continue;}
  const o=c*NF;let v=0;
  for(let f=0;f<NF;f++)if(w[f])v+=w[f]*feat[o+f];
  if(L&&L.level[c]<dT)v+=w[FI.dark];
  if(st){const dx=G.gx[c]-st.x,dy=G.gy[c]-st.y;if(dx*dx+dy*dy<2.25)v+=w[FI.salient];}
  else if(L&&L.level[c]>.7)v+=w[FI.salient]*.5;
  out[c]=D.exp(CV.steep*v);
 }
 return out;
}

/* ---- the team's picture (§4.4-§4.6) ------------------------------------------------------------------------------ */
function teamPic(T     ,G     ,sim     ){
 let tp=T.pics.get(G.key);
 if(tp&&tp.n===G.n)return tp;
 const n=G.n;
 tp={T,G,n,known:new Float32Array(n),knownLow:new Float32Array(n),clean:new Uint8Array(n),unw:new Float32Array(n),over:new Float32Array(n),overPrev:new Float32Array(n),
  watched:new Uint8Array(n),los:new Uint8Array(n),covered:new Uint8Array(n),prev:new Uint8Array(n),danger:new Float32Array(n),
  rt:new Float32Array(n).fill(Infinity),rh:new Float32Array(n).fill(Infinity),losing:new Uint8Array(n),losingSince:new Float64Array(n).fill(-1),
  front:new Uint8Array(n),entry:-1,feat:null,featSig:null,pockets:[],pocketSig:'',openHeld:[],dominated:false,clear:false,
  dominatedAt:null,clearAt:null,crossAt:null,longestLosing:0,losingNow:0,inside:false,t:-1,seenT:-1,figs:new Map(),why:'',
  row:S.cqbMeasureRow(),createdAt:sim.time,believedGap:0};
 /* The opening the team is coming through: the one nearest the team when the picture is made. */
 let best=-1,bd=Infinity;const c0=T.centre;
 G.openings.forEach((o     ,i     )=>{const d=Math.hypot(o.x-c0.x,o.y-c0.y);if(d<bd){bd=d;best=i;}});
 tp.entry=best;
 T.pics.set(G.key,tp);
 return tp;
}
/* Whether two of ours are in touch: within 8 m, with a line between their eyes (kept half a second). */
function inTouch(sim     ,T     ,a     ,b     ){
 if(a===b)return true;
 const d=Math.hypot(a.u.x-b.u.x,a.u.y-b.u.y);if(d>M.inTouch)return false;
 const key=a.u.id<b.u.id?a.u.id+':'+b.u.id:b.u.id+':'+a.u.id;
 const k=T.touch.get(key);if(k&&sim.time-k.t<.5)return k.v;
 const v=!sim.losBlocked({x:a.eye.x,y:a.eye.y,z:a.eye.z},{x:b.eye.x,y:b.eye.y,z:b.eye.z},null,null);
 T.touch.set(key,{t:sim.time,v});
 return v;
}
function heardClear(sim     ,listener     ,speaker     ){
 const H=sim.coverage.heard.get(listener.id);if(!H)return false;
 const h=H.get(speaker.id);return!!(h&&sim.time-h<=M.callFresh);
}
/* The merge weight of mate m's looking for the man deciding (§4.4). */
function mergeW(sim     ,T     ,L     ,m     ){
 if(L===m)return 1;
 if(heardClear(sim,L.u,m.u))return 1;
 if(inTouch(sim,T,L,m))return avail(sim,L.u,'sectors');
 return 0;
}
/* What kind of source an opening is: null (not a threat: the far side clear, or nothing outside), 'room' or 'outside'. */
function sourceKind(sim     ,T     ,house     ,o     ,G     ){
 if(o.other>=0)return roomClearFor(sim,T,house,G.b,G.plan,o.other)?null:'room';
 return house&&house.outside?'outside':null;
}
/* Whether a room is clear to the team: its building's picture says so; or, where the picture has nothing on it, the team
   has called it clear by the drill it runs today (cqc.js's own mark) and the picture does not say it is suspect. */
function roomClearFor(sim     ,T     ,house     ,b     ,plan     ,rid     ){
 const st=house&&house.rooms.get(rid);
 if(st&&st.state==='clear')return true;
 if(st&&st.state==='suspect')return false;
 if(!sim.roomCleared)return false;
 const r=plan.rooms.find((x     )=>x.id===rid);
 return !!(r&&sim.roomCleared(T.side,b,r));
}
/* Held: somebody of ours watches the inside of the opening, or (the door the team came in by) one of the team is at it,
   or a man of the side outside or in the next room watches it. */
function openingHeld(sim     ,T     ,tp     ,i     ){
 const G=tp.G,o=G.openings[i];
 const c=K.floorNear(G,o.x+o.nx*.4,o.y+o.ny*.4,1.1);
 if(c>=0&&tp.watched[c]&1)return true;
 if(i===tp.entry)for(const m of T.list)if(Math.hypot(m.u.x-o.x,m.u.y-o.y)<CV.entryHeld)return true;
 return sideWatches(sim,T,o.x-o.nx*.2,o.y-o.ny*.2,T.list);
}
/* A man of the side (not of the team) watching a point: within 15 m, inside his watched field, a line to it. */
function sideWatches(sim     ,T     ,x     ,y     ,except     ){
 const team=T.side;
 for(const v of T.near){
  if(!v.alive||v.team!==team||except.some((m     )=>m.u===v))continue;
  const dx=x-v.x,dy=y-v.y,d=Math.hypot(dx,dy);if(d>CV.holdWatch||d<.3)continue;
  const hx=v._hx!=null?v._hx:D.cos(v.facing??v.angle??0),hy=v._hy!=null?v._hy:D.sin(v.facing??v.angle??0);
  if((dx*hx+dy*hy)/d<D.cos(CV.half*(1-eyesBand(sim,v))))continue;
  if(sim.losBlocked(eyeOf(sim,v),{x,y,z:(sim.heightAt?sim.heightAt(x,y)||0:0)+1.0},null,null))continue;
  return true;
 }
 return false;
}
function emit(sim     ,T     ,kind     ,data     ){
 const ev={t:sim.time,kind,team:T.key,...data};
 T.events.push(ev);if(T.events.length>CV.events)T.events.shift();
 if(part('drive')&&sim.cqbEmit)sim.cqbEmit('cqb:'+kind,{team:T.key,b:data.b??null,r:data.r??null,src:'see'},data.extra??null);
}
function updateTeamPic(sim     ,T     ,tp     ,dt     ,night     ){
 const G=tp.G,n=G.n,L=T.leaderMs,men=T.list;
 const inView=men.filter((m     )=>{const p=m.pics.get(G.key);return p&&p.inView;});
 tp.inside=men.some((m     )=>{const h=sim.roomAtCached?sim.roomAtCached(m.u):null;return h&&h.room===G.r;});
 if(tp.inside&&tp.crossAt==null)tp.crossAt=sim.time;
 const known=tp.known,knownLow=tp.knownLow,watched=tp.watched,los=tp.los,covered=tp.covered,clean=tp.clean,unw=tp.unw;
 if(inView.length){
  tp.seenT=sim.time;
  watched.fill(0);los.fill(0);covered.fill(0);
  const all=!part('merge');
  for(const m of men){
   const p=m.pics.get(G.key);if(!p)continue;
   const w=all?1:mergeW(sim,T,L,m);
   if(w>0){const src=all?p.cert:p.bel;
    for(let c=0;c<n;c++){const v=w*src[c];if(v>known[c])known[c]=v;const vl=w*(all?p.low[c]:Math.max(p.low[c],0));if(G.low[c]&&vl>knownLow[c])knownLow[c]=vl;}}
   if(!p.inView)continue;
   const trust=m!==L&&w===0&&avail(sim,L.u,'sectors')>=.5&&m.u.weaponUp&&m.u.slot&&dist(m.u,m.u.slot)<.6;
   for(let c=0;c<n;c++){
    watched[c]|=p.watch[c];los[c]|=p.vis[c];
    if(p.cover[c]){covered[c]=1;if(trust)watched[c]|=1;}
   }
  }
 }else{watched.fill(0);los.fill(0);covered.fill(0);}
 /* Contamination (§4.4): unknown is contaminated; sources; the spread at a hider's pace; watched and believed is clean. */
 const house=T.houses.get(G.bid);
 tp.prev.set(clean);tp.overPrev.set(tp.over);tp.over.fill(0);
 const prev=tp.prev,over=tp.over,overPrev=tp.overPrev,cs=M.cell||.5,walk=cs/M.hider.walk,crawl=cs/M.hider.crawl;
 for(let c=0;c<n;c++){
  if(!G.floor[c]){clean[c]=0;continue;}
  const k=G.low[c]?Math.min(known[c],Math.max(knownLow[c],0)):known[c];
  if(k<TH){clean[c]=0;unw[c]=0;continue;}
  const wfull=G.low[c]?(watched[c]&3)===3:(watched[c]&1)===1;
  if(wfull){clean[c]=1;unw[c]=0;continue;}
  if(!prev[c])continue;
  /* Next to contaminated space nobody watches: a hider walks in (or crawls, where only the low point is unwatched), half
     a metre across or diagonally the diagonal, from the moment the cell next to it turned (not from the next tick). */
  let exposed=false,orth=false,carry=0;
  for(let j=0;j<8;j++){const q=G.nb[c*8+j];if(q>=0&&!prev[q]&&!(watched[q]&1)){exposed=true;if(j===1||j===3||j===4||j===6)orth=true;if(overPrev[q]>carry)carry=overPrev[q];}}
  if(!exposed){unw[c]=0;continue;}
  if(unw[c]===0)unw[c]=carry;
  unw[c]+=dt;
  const need=((watched[c]&1)?crawl:walk)*(orth?1:Math.SQRT2);
  if(unw[c]>=need){clean[c]=0;over[c]=Math.min(unw[c]-need,dt);unw[c]=0;}
 }
 /* Openings onto uncleared space that nobody holds. */
 const held=tp.openHeld;held.length=G.openings.length;
 G.openings.forEach((o     ,i     )=>{
  /* The door the team came in by is not a threat (§4.8): they came from what they hold. Unless that space has since
     turned suspect, or one of them is still in the doorway. */
  const back=i===tp.entry&&!(o.other>=0&&house&&house.rooms.get(o.other)&&house.rooms.get(o.other).state==='suspect');
  const kind=back||i===tp.entry&&men.some((m     )=>Math.hypot(m.u.x-o.x,m.u.y-o.y)<CV.entryHeld)?null:sourceKind(sim,T,house,o,G);
  if(kind===null){held[i]=true;return;}
  const h=openingHeld(sim,T,tp,i);
  /* The event when it goes unheld, at most once in two seconds an opening (a man's eyes come and go across a door). */
  const last=tp.unheldAt||(tp.unheldAt=[]);
  if(!h&&held[i]!==false&&tp.t>=0&&!(sim.time-(last[i]??-9)<2)){last[i]=sim.time;emit(sim,T,'opening-unheld',{b:G.bid,r:G.rid,opening:i,x:o.x,y:o.y});}
  held[i]=h;
  if(h)return;
  const ix=o.x+o.nx*.2,iy=o.y+o.ny*.2,R2=CV.openSource*CV.openSource;
  for(let c=0;c<n;c++){if(!G.floor[c]||watched[c]&1)continue;const dx=G.gx[c]-ix,dy=G.gy[c]-iy;if(dx*dx+dy*dy<R2)clean[c]=0;}
 });
 /* The leader's danger, for pockets, the tolerance and the measure. */
 /* (kept half a second: it moves with his weights, the light and what startled him, not with every tick) */
 if(!(sim.time-(tp.dangerT??-9)<.5)||tp.dangerSig!==tp.featSig||tp.dangerBy!==L){dangerFor(sim,L.u,tp,tp.danger);tp.dangerT=sim.time;tp.dangerSig=tp.featSig;tp.dangerBy=L;}
 const danger=tp.danger;
 /* Pockets: contaminated cells none of us has a line to. */
 pockets(sim,T,tp);
 /* The response-time field on the frontier (§4.6). */
 if(inView.length)field(sim,T,tp,inView,night);
 else{tp.losing.fill(0);tp.losingNow=0;}
 /* Dominated and clear (§4.5). */
 let dom=tp.inside&&inView.length>0;
 /* A clean cell nothing contaminated can reach unseen stays clean unwatched: only the cells being contaminated now, or
    contaminated and in nobody's raised sector, keep a room from being dominated. */
 if(dom)for(let c=0;c<n;c++){if(!G.floor[c]||!sees(G,los,c))continue;if(clean[c]&&(watched[c]&1||unw[c]===0)||covered[c])continue;dom=false;break;}
 if(dom)for(const pk of tp.pockets)if(!pk.contained){dom=false;break;}
 let total=0,left=0;for(let c=0;c<n;c++){if(!G.floor[c])continue;total+=danger[c];if(!clean[c])left+=danger[c];}
 const tol=clamp(+weights(sim,L.u).tolerance||.02,0,1);
 const openOk=held.every(Boolean);
 const figs=figuresResolved(sim,T,tp,dt);
 let why='';
 if(!tp.inside)why='nobody in it';else if(!dom)why=tp.pockets.some((p     )=>!p.contained)?'a pocket can spread':'not all of it watched';
 else if(left>tol*total)why='contaminated danger '+(100*left/Math.max(1e-9,total)).toFixed(0)+'%';
 else if(!openOk)why='an opening unheld';else if(figs)why=figs;
 const clr=dom&&left<=tol*total&&openOk&&!figs;
 if(dom&&!tp.dominated){tp.dominatedAt=sim.time;emit(sim,T,'dominated',{b:G.bid,r:G.rid});}
 if(clr&&!tp.clear){tp.clearAt=sim.time;emit(sim,T,'room-clear',{b:G.bid,r:G.rid});
  if(house&&part('graph')){const st=house.rooms.get(G.rid);if(st){if(st.state==='suspect')emit(sim,T,'reclear',{b:G.bid,r:G.rid});st.state='clear';st.since=sim.time;st.from=null;}}}
 tp.dominated=dom;tp.clear=clr;tp.why=why;tp.leftShare=total>0?left/total:0;
 /* "My sector clear": the same predicate over one man's sector, against his own weights and tolerance. */
 for(const m of inView){const p=m.pics.get(G.key);let any=false,ok=true;
  for(let c=0;c<n;c++){if(!p.cover[c])continue;any=true;if(!clean[c]){ok=false;break;}}
  /* Once a man and a room: a sector that flickers clean and not as he turns is one event, not twenty. */
  const sc=m.sectorClean||(m.sectorClean={});
  if(any&&ok&&!sc[G.key]){sc[G.key]=true;emit(sim,T,'sector-clean',{b:G.bid,r:G.rid,man:m.u.id});}}
 /* The measure (an exact instrument: rows for the harness, the room card and the after-action strip). */
 if(part('measure')||sim.drill){
  const R=tp.row;R.t=sim.time;R.team=T.key;R.b=G.bid;R.r=G.rid;R.cells=G.nFloor;
  let un=0,co=0,wa=0,gap=0;for(let c=0;c<n;c++){if(!G.floor[c])continue;if(known[c]<TH)un++;if(!clean[c])co++;if(watched[c]&1)wa++;}
  for(const m of men){const p=m.pics.get(G.key);if(!p)continue;for(let c=0;c<n;c++)if(G.floor[c]&&p.bel[c]>=TH&&p.cert[c]<TH)gap++;}
  R.unknown=un;R.contaminated=co;R.watched=wa;R.losing=tp.losingNow;R.dominated=dom;R.clear=clr;
  const st=house&&house.rooms.get(G.rid);R.suspect=!!(st&&st.state==='suspect');R.pockets=tp.pockets.length;
  R.dominatedAt=tp.dominatedAt;R.clearAt=tp.clearAt;R.crossAt=tp.crossAt;R.longestLosing=+tp.longestLosing.toFixed(2);R.believedGap=gap;
 }
 tp.t=sim.time;
}
/* Whether any of us has a line to the point of a cell a hider would use: the low point where there is low cover by it. */
const sees=(G     ,los     ,c     )=>G.low[c]?(los[c]&2)!==0:(los[c]&1)!==0;
/* Pockets, ranked by danger and size; events when one is found or searched (inside the room only: from a doorway they
   come and go with every step). */
function pockets(sim     ,T     ,tp     ){
 const G=tp.G,n=G.n,clean=tp.clean,los=tp.los,watched=tp.watched,danger=tp.danger;
 const mark=tp.mark&&tp.mark.length===n?tp.mark:(tp.mark=new Int32Array(n));mark.fill(-1);const out=[],covered=tp.covered;
 for(let c0=0;c0<n;c0++){
  if(!G.floor[c0]||clean[c0]||sees(G,los,c0)||mark[c0]>=0)continue;
  const id=out.length,cells=[c0];mark[c0]=id;let contained=true,dz=0,sx=0,sy=0;
  for(let h=0;h<cells.length;h++){const c=cells[h];dz+=danger[c];sx+=G.gx[c];sy+=G.gy[c];
   for(let j=0;j<8;j++){const q=G.nb[c*8+j];if(q<0)continue;
    if(!clean[q]&&!sees(G,los,q)){if(mark[q]<0){mark[q]=id;cells.push(q);}continue;}
    if(!(watched[q]&1)&&!covered[q])contained=false;}}
  out.push({cells,size:cells.length,danger:dz,x:sx/cells.length,y:sy/cells.length,contained});
 }
 out.sort((a,b)=>b.danger-a.danger||b.size-a.size||a.cells[0]-b.cells[0]);
 /* A pocket is the same pocket while it shares a cell with one before: found when it shares none, searched when nothing
    of it is left in any. */
 const sig=out.map(p=>p.cells[0]).join(',');
 if(sig!==tp.pocketSig){
  if(tp.inside&&tp.t>=0){
   const was=new Uint8Array(n),now=new Uint8Array(n);for(const p of tp.pockets)for(const c of p.cells)was[c]=1;for(const p of out)for(const c of p.cells)now[c]=1;
   for(const p of out)if(p.size>=2&&!p.cells.some(c=>was[c]))emit(sim,T,'pocket',{b:G.bid,r:G.rid,state:'found',x:+p.x.toFixed(2),y:+p.y.toFixed(2),cells:p.size});
   for(const p of tp.pockets)if(p.size>=2&&!p.cells.some((c     )=>now[c]))emit(sim,T,'pocket',{b:G.bid,r:G.rid,state:'searched',x:+p.x.toFixed(2),y:+p.y.toFixed(2),cells:p.size});
  }
  tp.pocketSig=sig;
 }
 tp.pockets=out;
}
/* The response-time field (§4.6, Stage 1's terms: CC6). With `measure`, the whole room; otherwise the frontier only. */
function field(sim     ,T     ,tp     ,inView     ,night     ){
 const G=tp.G,n=G.n,clean=tp.clean,rt=tp.rt,rh=tp.rh,losing=tp.losing,front=tp.front;
 const full=part('measure');
 for(let c=0;c<n;c++){
  front[c]=0;if(!G.floor[c])continue;
  if(!clean[c]||full){front[c]=1;continue;}
  for(let j=0;j<8;j++){const q=G.nb[c*8+j];if(q>=0&&!clean[q]){front[c]=1;break;}}
 }
 const E=tp.entry>=0?G.openings[tp.entry]:null;
 const men=inView.map((m     )=>{const u=m.u,p=m.pics.get(G.key);
  return{m,u,p,obs:sim.observationFactor?sim.observationFactor(u):1,aim:aimOf(u)*(1+(u.suppression||0))*(sim.handlingFactor?sim.handlingFactor(u):1),
   tr:sim.turnRate?sim.turnRate(u):SENSE.turn.stand,fx:D.cos(u.facing??u.angle??0),fy:D.sin(u.facing??u.angle??0),
   hx:u._hx!=null?u._hx:D.cos(u.facing??0),hy:u._hy!=null?u._hy:D.sin(u.facing??0),
   consp:sim.conspicuity?sim.conspicuity(u):1,dk:night&&sim.darkRate?sim.darkRate(u):1,moving:!!(u.path&&u.path.length&&(u._speed||0)>.2),up:!!u.weaponUp};});
 const L=G.light,fov=night?SENSE.nightCentre:1;
 let now=0,crossed=0,worst=-1,wc=-1;
 for(let c=0;c<n;c++){
  rt[c]=Infinity;rh[c]=Infinity;
  if(!front[c]){losing[c]=0;tp.losingSince[c]=-1;continue;}
  const cx=G.gx[c],cy=G.gy[c],dk=L?L.dark[c]:1;
  for(const q of men){
   if(!(q.p.vis[c]&1))continue;
   const dx=cx-q.m.eye.x,dy=cy-q.m.eye.y,d=Math.sqrt(dx*dx+dy*dy)||1e-3,fix=.45+d/150;
   const Em=sim.eyeWeight?sim.eyeWeight(q.u,probe(sim,PROBE_MOVE,G,c),d):{rate:1};
   const rNow=Em.rate*q.obs*CV.Kmove*dk/fix,rF=fov*q.obs*CV.Kmove*dk/fix;
   const e=D.acos(clamp((dx*q.hx+dy*q.hy)/d,-1,1));
   const spot=Math.min(rNow>0?TH/rNow:Infinity,Math.max(0,e-SENSE.fovea)/SENSE.head+(rF>0?TH/rF:Infinity));
   const off=D.acos(clamp((dx*q.fx+dy*q.fy)/d,-1,1));
   const turn=Math.max(0,off-SENSE.arc)/Math.max(.1,q.tr);
   const swing=clamp((Math.min(off,SENSE.arc)-HELD.on)/(HELD.off-HELD.on),0,1)+(off>SENSE.arc?1:0);
   const t=spot+turn+q.aim*Math.min(1,swing)+(q.up?0:CV.mount);
   if(t<rt[c])rt[c]=t;
  }
  /* His: rise, spot the nearest of us he can see from where he is laid (the opening we come through), aim off that line. */
  const lx=E?E.x-cx:0,ly=E?E.y-cy:0,ll=Math.sqrt(lx*lx+ly*ly)||1;
  for(const q of men){
   if(!(q.p.hrow[c]&1))continue;
   const dx=q.u.x-cx,dy=q.u.y-cy,d=Math.sqrt(dx*dx+dy*dy)||1e-3,fix=.45+d/150;
   const e=E?D.acos(clamp((dx*lx+dy*ly)/(d*ll),-1,1)):0;
   const r=eyeRateAt(e,q.moving?'moving':'still',night)*q.consp*q.dk/fix;
   const spot=r>0?TH/r:Math.max(0,e-SENSE.fovea)/SENSE.head+TH*fix/Math.max(1e-6,fov*q.consp*q.dk);
   const swing=clamp((e-HELD.on)/(HELD.off-HELD.on),0,1);
   const t=CV.rise+spot+CV.hiderAim*swing;
   if(t<rh[c])rh[c]=t;
  }
  const lose=!clean[c]&&rh[c]<rt[c];
  losing[c]=lose?1:0;
  if(lose){now++;
   if(tp.losingSince[c]<0)tp.losingSince[c]=sim.time;
   const run=sim.time-tp.losingSince[c];
   if(tp.crossAt!=null&&run>tp.longestLosing)tp.longestLosing=run;
   if(run>=CV.losingFor&&run-CV.cadence<CV.losingFor){crossed++;if(run>worst){worst=run;wc=c;}}
  }else tp.losingSince[c]=-1;
 }
 tp.losingNow=now;
 /* One event a tick for the cells that have just been losing for a second: the first of them, and how many. */
 if(wc>=0)emit(sim,T,'losing',{b:G.bid,r:G.rid,x:+G.gx[wc].toFixed(2),y:+G.gy[wc].toFixed(2),since:tp.losingSince[wc],cells:crossed});
}
/* Every figure the team has seen in the room resolved (§4.5 item 4); returns why not, or ''. Stage 1's reading of each
   figure stands in for Stage 2's identification race: a drill figure read by the drill, a board down, a prisoner, the
   dead or down looked at in the fovea from close or touched, a townsman with nothing in his hands looked at for a second
   and covered. Positions are where the team last saw each figure. */
function figuresResolved(sim     ,T     ,tp     ,dt     ){
 const G=tp.G,r=G.r,figs=tp.figs;
 for(const m of T.list){
  const sp=m.u.spotted;if(!sp)continue;
  for(const id in sp){
   if(!(sp[id]>=TH))continue;
   const v=sim.entity?sim.entity(+id):sim.units[+id];
   if(!v||v.vehicle||v.team===T.side)continue;
   if(v.x>r.x0&&v.x<r.x1&&v.y>r.y0&&v.y<r.y1){let f=figs.get(v.id);if(!f)figs.set(v.id,f={id:v.id,x:v.x,y:v.y,t:sim.time,look:0,seen:0});f.x=v.x;f.y=v.y;f.t=sim.time;}
   else{const f=figs.get(v.id);if(f&&sim.time-f.t<.2)figs.delete(v.id);}
  }
 }
 let why='';
 for(const f of figs.values()){
  const v=sim.entity?sim.entity(f.id):sim.units[f.id];
  if(!v||v.editorRemoved||v.departed){figs.delete(f.id);continue;}
  /* Looks at him from close, in the fovea, with a line to him. */
  let close=false,look=false,covered=false;
  for(const m of T.list){const u=m.u,dx=f.x-u.x,dy=f.y-u.y,d=Math.hypot(dx,dy);
   if(d<CV.control)close=true;
   /* A line to him, not only to the floor of his cell: the bodies pass hides a man's own cell behind his own body (the
      merge found a man laid on a figure from 4 m, facing him, never counted as covering him). */
   const p=m.pics.get(G.key);const c=K.cellAt(G,f.x,f.y);
   const sees=p&&c>=0&&((p.vis[c]&3)||!sim.ray({x:u.x,y:u.y,z:(sim.heightAt?sim.heightAt(u.x,u.y)||0:0)+1.55},{x:f.x,y:f.y,z:(sim.heightAt?sim.heightAt(f.x,f.y)||0:0)+1.1}));
   if(!sees)continue;
   f.seen+=dt/Math.max(1,T.list.length);
   const hx=u._hx??1,hy=u._hy??0;if(d<CV.downLookR&&d>0&&(dx*hx+dy*hy)/d>=COS_FOVEA)look=true;
   /* Covered: in the raised sector of one of us with a line to him (dominated's own sense of covered), or on his muzzle. */
   if(p.cover[c])covered=true;
   if(u.weaponUp&&d>0){const fx=D.cos(u.facing??u.angle??0),fy=D.sin(u.facing??u.angle??0);if((dx*fx+dy*fy)/d>=D.cos(CV.coverAngle))covered=true;}
  }
  if(look)f.look+=dt;
  const T0=v.drillTarget;
  if(T0&&!T0.up)continue;                                      // a board down
  if(v.pw||v.surrendered||v.captive)continue;                  // a prisoner
  const down=!v.alive||v.incapacitated;
  if(down){if(close||f.look>=CV.downLook&&!(sim.time-(v.shotAt??-99)<10))continue;why=why||'a man down not yet read';continue;}
  const unarmed=T0?(T0.kind==='noshoot'&&T.list.some((m     )=>m.u.read&&m.u.read[v.id]!=null&&sim.time>=m.u.read[v.id]))
   :(v.civilian&&(!v.weapon||v.weapon==='NONE'||v.weapon==='UNARMED')&&f.seen>=CV.unarmedLook);
  if(unarmed){if(close||covered)continue;why=why||'an unarmed figure not covered';continue;}
  why=why||'an armed figure in the room';
 }
 return why;
}

/* ---- the building's picture (§4.4b) -------------------------------------------------------------------------------- */
function houseOf(sim     ,T     ,b     ){
 let H=T.houses.get(b.id);if(H&&H.b===b)return H;
 const plan=planned(sim,b);if(!plan)return null;
 H={b,bid:b.id,plan,rooms:new Map(),edges:[],outside:false,allClear:false,clearAt:null};
 for(const r of plan.rooms)H.rooms.set(r.id,{state:'unknown',since:sim.time,from:null});
 const tvTime=(o     )=>{
  /* traverse.js's own crossing time for a standard man at the sill nearest the window, and the glass smashed. */
  const R=sim._tvS;let best=null,bd=1.2;
  if(R&&R.windows)for(const s of R.windows){const d=Math.hypot(s.x-o.x,s.y-o.y);if(d<bd){bd=d;best=s;}}
  if(!best||!S.traverseTime)return CV.windowEst;
  let t=CV.windowEst;
  try{t=S.traverseTime(sim,{id:-1,hp:100,fatigue:0},best._tvk,best._tvTop,best._tvOpen,best._tvD);}catch(e){}
  if(!(t<Infinity))return Infinity;
  return t+(best._tvGlass&&S.traverseModel?S.traverseModel.glass.smash:0);
 };
 for(const d of plan.doors||[]){if(!d.rooms)continue;const a=d.rooms[0],c=d.rooms[1]==null||d.rooms[1]<0?-1:d.rooms[1];
  H.edges.push({kind:'door',a,b:c,x:d.x,y:d.y,time:CV.edgeWalk/M.hider.walk,unheld:null,held:true});}
 for(const w of plan.windows||[])H.edges.push({kind:'window',a:w.room,b:-1,x:w.x,y:w.y,time:tvTime(w),unheld:null,held:true});
 T.houses.set(b.id,H);
 warm(sim,b,plan);
 return H;
}
function contested(sim     ,T     ,b     ){
 const R=CV.contested.r,tt=CV.contested.t;
 for(const v of T.near){if(v.team!==T.side||!v.alive)continue;const m=v.memory;
  if(m&&sim.time-m.time<tt&&Math.hypot(m.x-b.x,m.y-b.y)<R)return true;}
 return false;
}
function updateHouse(sim     ,T     ,H     ){
 const b=H.b;
 const was=H.outside;H.outside=contested(sim,T,b);
 for(const e of H.edges){
  const A=H.rooms.get(e.a),B=e.b>=0?H.rooms.get(e.b):null;
  /* Which side is clear, and what is on the other. (A room FLOW holds, not cleared, is 'held': never clear, so it is a
     source for the rooms round it except the one the team came in from it, and it does not turn suspect, being open
     already.) */
  for(const [here,there] of [[A,B],[B,A]]){
   if(!here||here.state!=='clear')continue;
   const threat=there?!roomClearFor(sim,T,H,H.b,H.plan,there===A?e.a:e.b):H.outside;
   if(!threat){e.unheld=null;continue;}
   const held=edgeHeld(sim,T,H,e);
   e.held=held;
   if(held){e.unheld=null;continue;}
   if(e.unheld==null)e.unheld=sim.time;
   if(sim.time-e.unheld>=e.time){
    here.state='suspect';here.since=sim.time;here.from={kind:e.kind,x:e.x,y:e.y};
    const rid=here===A?e.a:e.b;
    emit(sim,T,'suspect',{b:H.bid,r:rid,via:e.kind,x:e.x,y:e.y});
    const tp=T.pics.get(H.bid+':0:'+rid);if(tp){tp.clear=false;}
   }
  }
 }
 let all=H.rooms.size>0;for(const st of H.rooms.values())if(st.state!=='clear'){all=false;break;}
 if(all&&!H.allClear){H.clearAt=sim.time;emit(sim,T,'building-clear',{b:H.bid});}
 H.allClear=all;
 return was;
}
function edgeHeld(sim     ,T     ,H     ,e     ){
 /* A room the team is looking at now holds its own openings as its picture says (one answer for the room and the house). */
 for(const rid of [e.a,e.b]){if(rid<0)continue;const tp=T.pics.get(H.bid+':0:'+rid);if(!tp||sim.time-tp.seenT>.5||!tp.inside)continue;
  const i=tp.G.openings.findIndex((o     )=>Math.abs(o.x-e.x)<.01&&Math.abs(o.y-e.y)<.01);if(i>=0)return tp.openHeld[i]!==false;}
 /* From the pictures next: a team man's watched cell at the opening, on either side. */
 for(const rid of [e.a,e.b]){if(rid<0)continue;const tp=T.pics.get(H.bid+':0:'+rid);if(!tp||sim.time-tp.seenT>.5)continue;
  const c=K.floorNear(tp.G,e.x,e.y,1.1);if(c>=0&&tp.watched[c]&1)return true;}
 for(const m of T.list){const u=m.u,dx=e.x-u.x,dy=e.y-u.y,d=Math.hypot(dx,dy);if(d<1)return true;}
 return sideWatches(sim,T,e.x,e.y,[]);
}

/* ---- attention by picture (§4.7) ----------------------------------------------------------------------------------- */
function chooseLook(sim     ,ms     ){
 const u=ms.u,T=ms.T;if(!T)return null;
 const hx=u._hx??1,hy=u._hy??0,fx=D.cos(u.facing??u.angle??0),fy=D.sin(u.facing??u.angle??0);
 const sec=sectorOf(sim,u,ms.alone),eb=eyesBand(sim,u),neckC=D.cos(u.posture==='prone'?SENSE.neckProne:SENSE.neck);
 const kT=T.leaderMs===ms?1:avail(sim,u,'sectors');
 let best=null,bv=0,bodyBest=null,bb=0;
 const now=sim.time,skip=ms.skip;
 /* Close Quarters 1.1 (6.4.2): "eyes to the hard corner; the muzzle leads" (`corner`). A man who knows it puts his first
    look on the corner his slot sends him to (the hard corner on his side, P.coverLead) until his own eyes have taken it
    in; then the picture leads. The picture alone rates a bare corner low beside a pocket behind furniture, and Stage 1's
    first man stood in the doorway looking straight in: his eyes and muzzle were on that corner within 1.5 s of crossing
    in 6% of drill entries (6.3.4: 59-67%). A man who does not know it looks where the danger draws him, as before. */
 let forced=null;
 const fc=u.slot&&u.slot.cqb&&u.slot.first;
 if(fc&&avail(sim,u,'corner')>=.5)for(const p of ms.pics.values()){
  if(!p.inView)continue;const G=p.G,R=G.r;
  if(fc.x<R.x0-.3||fc.x>R.x1+.3||fc.y<R.y0-.3||fc.y>R.y1+.3)continue;
  const c=K.floorNear(G,fc.x,fc.y,1);if(c<0||p.cert[c]>=TH)break;
  const dx=G.gx[c]-ms.eye.x,dy=G.gy[c]-ms.eye.y,d=Math.sqrt(dx*dx+dy*dy)||1e-3;
  forced={G,c,d,body:(dx*fx+dy*fy)/d<neckC};break;
 }
 if(!forced)for(const p of ms.pics.values()){
  if(!p.inView)continue;
  const G=p.G,tp=T.pics.get(G.key);if(!tp)continue;
  let dg=ms.dg;if(!dg||dg.length<G.n)ms.dg=dg=new Float32Array(Math.max(G.n,256));
  dangerFor(sim,u,tp,dg);
  const ex=ms.eye.x,ey=ms.eye.y;
  for(let c=0;c<G.n;c++){
   if(!(p.vis[c]&1))continue;
   const own=p.bel[c],kn=Math.max(own,kT*tp.known[c]);
   let need=1-Math.min(1,kn/TH);
   if(!tp.clean[c]&&kn>=TH)need=Math.max(need,CV.recontam*(p.cert[c]>=TH&&p.watch[c]?0:1));
   if(need<=0)continue;
   const dx=G.gx[c]-ex,dy=G.gy[c]-ey,d=Math.sqrt(dx*dx+dy*dy)||1e-3;
   if(d<CV.touch)continue;
   const inSec=sec?(dx*sec.cx+dy*sec.cy>=sec.cw*d?1:CV.outSector):1;
   const ch=(dx*hx+dy*hy)/d,th=D.acos(clamp(ch,-1,1))/SENSE.head;
   const fix=(.45+d/150)*(1-eb);
   let v=dg[c]*need*inSec/(th+fix);
   if(tp.losing[c])v*=CV.boost;
   const sk=skip.get(G.key+':'+c);if(sk!=null&&now-sk<2)v*=.1;
   const reach=(dx*fx+dy*fy)/d>=neckC;
   if(reach){if(v>bv){bv=v;best={G,c,d};}}
   else if(v>bb){bb=v;bodyBest={G,c,d};}
  }
 }
 const body=forced?forced.body:bodyBest&&bb>bv*CV.neckReach;
 const pick=forced||(body?bodyBest:best);
 if(!pick)return null;
 const G=pick.G,c=pick.c,x=G.gx[c],y=G.gy[c];
 const fix=(.45+pick.d/150)*(1-eb);
 const a=ms.att||(ms.att={kind:'cell',g:null,c:-1,x:0,y:0,pt:{x:0,y:0},since:0,fixUntil:0,body:null,muzzle:null,lead:null,value:0});
 if(a.g!==G.key||a.c!==c){a.since=now;a.fixUntil=now+CV.giveUp*fix+CV.cadence;}
 a.g=G.key;a.c=c;a.x=x;a.y=y;a.pt.x=x;a.pt.y=y;a.value=forced?1:body?bb:bv;
 a.body=body?D.atan2(y-u.y,x-u.x):null;
 /* The muzzle FLOW may take: with his eyes inside his sector by the weight A_corner·A_sectors; otherwise the sector. */
 const wM=avail(sim,u,'corner')*avail(sim,u,'sectors');
 const inS=!sec||((x-u.x)*sec.cx+(y-u.y)*sec.cy>=sec.cw*Math.hypot(x-u.x,y-u.y));
 a.muzzle=wM>=.5&&inS?D.atan2(y-u.y,x-u.x):(sec?sec.c:null);
 a.w=wM;
 return a;
}
/* A fixation ends when the cell is seen, or when it has been held 1.5 fixations with no gain; then the next. A man with
   nothing left worth a look is asked again a little later, not every tick. */
function lookNow(sim     ,ms     ){
 const a=ms.att;
 if(a){
  const G=sim.coverage.grids.get(a.g),p=G&&ms.pics.get(a.g);
  const done=!p||!p.inView||p.cert[a.c]>=TH;
  if(!done&&sim.time<a.fixUntil)return;
  if(!done&&p)ms.skip.set(a.g+':'+a.c,sim.time);
  if(ms.skip.size>64)for(const [k,t] of ms.skip)if(sim.time-t>2)ms.skip.delete(k);
 }else if(sim.time<(ms.idleUntil||0))return;
 if(!chooseLook(sim,ms)){ms.att=null;ms.idleUntil=sim.time+.3;}
}
function applyLook(sim     ,u     ,a     ){
 u._lookAt=a.pt;u._lookRel=false;u._look=null;u._lookOff=0;u._lookKind='cover';
 u._bodyLook=a.body;
}
function lookable(sim     ,u     ){
 if(sim.engagedPoint&&sim.engagedPoint(u))return false;
 const k=u._lookKind;
 if(k==='aim'||k==='startle'||k==='rear')return false;
 if(k==='threat'){const m=u.memory;if(m&&m.source==='sight'&&sim.time-m.time<2)return false;}
 return true;
}
const baseAttend=P.attend;
if(baseAttend)P.attend=function(u     ){
 baseAttend.call(this,u);
 if(!on()||!part('attention'))return;
 if(u.coverTier!=='clearing'&&u.coverTier!=='wary')return;
 const ms=this.coverage&&this.coverage.men.get(u.id);
 if(!ms||!ms.att||ms.u!==u)return;
 if(!lookable(this,u))return;
 applyLook(this,u,ms.att);
};

/* ---- the tick --------------------------------------------------------------------------------------------------- */
function tick(sim     ){
 const C=cov(sim);
 K.serials(sim);
 const dt=C.last<0?CV.cadence:Math.min(.5,sim.time-C.last);C.last=sim.time;
 const night=!!(sim.isDark&&sim.isDark());
 /* Tiers. */
 const active=[];
 for(const u of sim.units){
  let ms=C.men.get(u.id);
  if(!ms&&!inClearing(u)&&!(u._coverWant)&&part('tiers'))continue;
  if(ms&&ms.u!==u){C.men.delete(u.id);ms=null;}
  const want=wantTier(sim,u,ms);
  if(want==='quiet'){if(ms){C.men.delete(u.id);if(u.coverTier!==undefined)u.coverTier='quiet';u.att=null;}continue;}
  if(!ms){ms={u,id:u.id,tier:want,since:sim.time,lastIn:sim.time,pics:new Map(),view:[],eye:{x:0,y:0,z:0},att:null,skip:new Map(),
   nearB:null,T:null,alone:false,last:sim.time,seeded:false};C.men.set(u.id,ms);}
  if(want==='clearing')ms.lastIn=sim.time;
  ms.tier=want;u.coverTier=want;
  active.push(ms);
 }
 if(!active.length&&!C.teams.size)return;
 /* Teams: by FLOW's team, else the clearing section, else the man alone. */
 const teams=new Map();
 for(const ms of active){const k=teamKeyOf(ms.u);let L=teams.get(k);if(!L)teams.set(k,L=[]);L.push(ms);}
 for(const [k,list] of teams){
  let T=C.teams.get(k);
  if(!T){T={key:k,list:[],pics:new Map(),houses:new Map(),events:[],touch:new Map(),side:list[0].u.team,leaderMs:null,centre:{x:0,y:0},near:[],t:sim.time};C.teams.set(k,T);}
  T.list=list;T.side=list[0].u.team;T.t=sim.time;
  let cx=0,cy=0;for(const m of list){cx+=m.u.x;cy+=m.u.y;m.T=T;m.alone=list.length===1;}T.centre.x=cx/list.length;T.centre.y=cy/list.length;
  T.leaderMs=leaderOf(sim,T,list);
 }
 for(const [k,T] of C.teams)if(!teams.has(k)&&sim.time-T.t>M.pictureLife)C.teams.delete(k);
 /* The men's pictures. */
 for(const ms of active){
  const mdt=Math.min(.5,Math.max(0,sim.time-ms.last))||dt;ms.last=sim.time;
  updateMan(sim,ms,mdt,night);
  if(!ms.seeded){ms.seeded=true;if(ms.tier==='wary')seed(sim,ms);}
 }
 /* The teams' pictures and their buildings. */
 for(const [k,T] of C.teams){
  if(!teams.has(k))continue;
  T.near=nearMen(sim,T);
  const keys=new Set();
  for(const m of T.list)for(const [gk,p] of m.pics)if(p.inView||sim.time-p.t<M.pictureLife)keys.add(gk);
  for(const gk of T.pics.keys())keys.add(gk);
  const blds     =new Set();
  for(const gk of keys){const G=C.grids.get(gk);if(!G){T.pics.delete(gk);continue;}
   blds.add(G.b);
   if(part('graph'))houseOf(sim,T,G.b);
   const tp=teamPic(T,G,sim);
   if(sim.time-Math.max(tp.seenT,tp.createdAt)>M.pictureLife){T.pics.delete(gk);continue;}
   /* A room nobody of the team can see now changes only by contamination: worked half as often, with its time. */
   const live=T.list.some((m     )=>{const p=m.pics.get(gk);return p&&p.inView;});
   tp.acc=(tp.acc||0)+dt;
   if(!live&&tp.acc<.5&&tp.t>=0)continue;
   updateTeamPic(sim,T,tp,tp.acc,night);tp.acc=0;
  }
  if(part('graph'))for(const b of blds){const H=T.houses.get(b.id);if(H)updateHouse(sim,T,H);}
 }
 /* Where each man's eyes go. */
 if(part('attention'))for(const ms of active){
  const u=ms.u;
  if(!ms.T)continue;
  lookNow(sim,ms);
  /* Published for FLOW, which lays the muzzle by u.att.muzzle and u.att.w (flow-2.md §4). */
  u.att=ms.att||null;
  if(ms.att&&lookable(sim,u))applyLook(sim,u,ms.att);
 }
 C.ticks++;
}
function leaderOf(sim     ,T     ,list     ){
 const t=teamRef(list[0].u);
 if(t&&typeof t==='object'&&t.leader!=null){const id=typeof t.leader==='object'?t.leader.id:t.leader;const m=list.find((x     )=>x.u.id===id);if(m)return m;}
 const sec=sim.sectionAI&&list[0].u.squad!=null?sim.sectionAI[list[0].u.squad]:null;
 if(sec&&sec.cqc&&sec.cqc.entry)for(const id of sec.cqc.entry){const m=list.find((x     )=>x.u.id===id);if(m)return m;}
 return list[0];
}
function nearMen(sim     ,T     ){
 const out=[],c=T.centre,R=40;
 for(const v of sim.units){if(!v.alive||v.vehicle||v.zombie||v.editorRemoved)continue;if(Math.abs(v.x-c.x)>R||Math.abs(v.y-c.y)>R)continue;out.push(v);}
 return out;
}
if(S.onStepStart)S.onStepStart('coverage',function(         ){
 if(!on()||!(part('measure')||part('attention')||part('drive')))return;
 const C=this.coverage;
 if(C&&this.time<C.next)return;
 tick(this);
 this.coverage.next=this.time+CV.cadence-1e-9;
});

/* ---- calls heard (§4.4: a "CLEAR" heard merges in full) ------------------------------------------------------------ */
/* FLOW's calls tell coverage who heard a CLEAR (cqb-calls.js); until then a section shout of CLEAR is heard by the
   speaker's team within a voice's reach. */
P.coverHeard=function(listener     ,speaker     ,word     ){
 if(!on()||!listener||!speaker)return;
 if(!/CLEAR/.test(String(word||'')))return;
 const C=cov(this);let H=C.heard.get(listener.id);if(!H)C.heard.set(listener.id,H=new Map());
 H.set(speaker.id,this.time);
};
const baseShout=P.shout;
if(baseShout)P.shout=function(sec     ,u     ,text     ,priority     ){
 const r=baseShout.call(this,sec,u,text,priority);
 if(r&&u&&on()&&this.coverage&&/CLEAR/.test(String(text||''))){
  const ms=this.coverage.men.get(u.id),T=ms&&ms.T;
  if(T)for(const m of T.list)if(m.u!==u&&Math.hypot(m.u.x-u.x,m.u.y-u.y)<((S.netModel&&S.netModel.voice)||18))this.coverHeard(m.u,u,text);
 }
 return r;
};

/* ---- the torch hook (§4.10, Stage 1's default) -------------------------------------------------------------------- */
/* power.js asks: today's rule unless FLOW's slot says (slot.light): off in the stack, on at GO for a dynamic entry. */
P.torchWanted=function(u     ,night     ,today     ){
 if(!on())return today;
 const s=u&&u.slot,l=s&&s.light;
 if(l==null)return today;
 if(l===false||l==='off')return false;
 return !!(night&&(l===true||l==='on'||l==='burst'||l==='constant'));
};

/* ---- queries for FLOW (§4.8) ------------------------------------------------------------------------------------- */
/* A team as FLOW may hand it: its record ({id, men|members, leader}), an array of men, a section key, a man. */
function resolveTeam(sim     ,team     ){
 const C=sim.coverage;if(!C)return null;
 if(team==null)return null;
 if(typeof team==='string'&&C.teams.has(team))return C.teams.get(team);
 if(typeof team==='object'&&team.list&&team.pics)return team;
 let men=null;
 if(Array.isArray(team))men=team;
 else if(typeof team==='object'&&team.alive!==undefined&&team.x!=null)men=[team];
 else if(typeof team==='object')men=team.men||team.members||null;
 else if(typeof team==='string'||typeof team==='number'){const k='s'+team;if(C.teams.has(k))return C.teams.get(k);const k2='t'+team;if(C.teams.has(k2))return C.teams.get(k2);}
 if(men)for(const x of men){const u=typeof x==='object'?x:sim.units[x];const ms=u&&C.men.get(u.id);if(ms&&ms.T)return ms.T;}
 if(typeof team==='object'&&(team.id!=null||team.key!=null)){const k='t'+(team.id??team.key);if(C.teams.has(k))return C.teams.get(k);}
 return null;
}
function leadUnit(sim     ,team     ,T     ){
 if(T&&T.leaderMs)return T.leaderMs.u;
 if(Array.isArray(team))return typeof team[0]==='object'?team[0]:sim.units[team[0]];
 if(team&&typeof team==='object'){if(team.leader!=null)return typeof team.leader==='object'?team.leader:sim.units[team.leader];
  const m=team.men||team.members;if(m&&m.length)return typeof m[0]==='object'?m[0]:sim.units[m[0]];
  if(team.alive!==undefined)return team;}
 return null;
}
const answers=()=>on()&&part('drive');
/* The room's state for a team: {dominated, clear, state (the building's picture), suspect, seen, searched, losing,
   losingFor, contaminated, pockets, openings, why, dominatedAt, clearAt}. It answers callers who act on it (FLOW, DEVICES)
   only with `drive` on, so `measure` alone stays an exact instrument (the merge found FLOW calling rooms clear from it
   with drive off); instruments read P.roomCoverMeasured, which answers under `measure` too. */
const baseRoomCover=P.roomCover;
P.roomCover=function(team     ,b     ,r     ){
 if(!answers())return baseRoomCover.call(this,team,b,r);
 return P.roomCoverMeasured.call(this,team,b,r);
};
P.roomCoverMeasured=function(team     ,b     ,r     ){
 if(!on()||!(part('drive')||part('measure'))||!b||!r)return null;
 const T=resolveTeam(this,team);if(!T)return null;
 const G=this.coverage.grids.get(K.keyOf(b,r)),tp=G&&T.pics.get(G.key);
 const H=T.houses.get(b.id),st=H&&H.rooms.get(r.id);
 if(!tp)return{dominated:false,clear:false,state:st?st.state:'unknown',suspect:!!(st&&st.state==='suspect'),seen:0,searched:0,losing:0,
  contaminated:null,pockets:[],openings:[],why:'no picture'};
 const G2=tp.G;let seen=0,srch=0,con=0,dz=0,unl=0;
 for(let c=0;c<G2.n;c++){if(!G2.floor[c])continue;if(tp.known[c]>=TH){seen++;if(!G2.low[c]||tp.knownLow[c]>=TH)srch++;}if(!tp.clean[c])con++;
  /* The eyes' work still to do (D3): danger in cells one of us has a line to that none of us has yet seen. */
  dz+=tp.danger[c];const k=G2.low[c]?Math.min(tp.known[c],Math.max(tp.knownLow[c],0)):tp.known[c];if(k<TH&&sees(G2,tp.los,c))unl+=tp.danger[c];}
 const F=Math.max(1,G2.nFloor);
 let pz=0;for(const p of tp.pockets)pz+=p.danger;
 let lf=0;for(let c=0;c<G2.n;c++)if(tp.losingSince[c]>=0)lf=Math.max(lf,this.time-tp.losingSince[c]);
 return{dominated:tp.dominated,clear:tp.clear,state:st?st.state:(tp.clear?'clear':'unknown'),suspect:!!(st&&st.state==='suspect'),
  seen:seen/F,searched:srch/F,losing:tp.losingNow,losingFor:lf,contaminated:con,leftShare:tp.leftShare||0,
  unlooked:dz>0?unl/dz:0,pocketShare:dz>0?pz/dz:0,
  pockets:tp.pockets.map((p     )=>({x:p.x,y:p.y,cells:p.size,danger:p.danger,contained:p.contained})),
  openings:G2.openings.map((o     ,i     )=>({kind:o.kind,x:o.x,y:o.y,leadsTo:o.other,held:!!tp.openHeld[i],entry:i===tp.entry})),
  why:tp.why,dominatedAt:tp.dominatedAt,clearAt:tp.clearAt,crossAt:tp.crossAt,longestLosing:tp.longestLosing,serial:G2.serial};
};
/* The building's picture for a team: rooms with their states, and whether "BUILDING CLEAR" is true now. */
P.coverHouse=function(team     ,b     ){
 if(!answers()||!b)return null;
 return P.coverHouseMeasured.call(this,team,b);
};
P.coverHouseMeasured=function(team     ,b     ){
 if(!on()||!(part('drive')||part('measure'))||!b)return null;
 const T=resolveTeam(this,team),H=T&&T.houses.get(b.id);if(!H)return null;
 const rooms     ={};for(const [id,st] of H.rooms)rooms[id]={state:st.state,since:st.since,from:st.from};
 return{allClear:H.allClear,clearAt:H.clearAt,outside:H.outside,rooms,edges:H.edges.map((e     )=>({kind:e.kind,a:e.a,b:e.b,x:e.x,y:e.y,held:e.held,time:e.time}))};
};
/* FLOW's word on a room, into the building's picture (D3, §4.4b): 'clear' when the leader has called it on his own
   reading (the danger left within his tolerance) rather than on the predicate, so it can turn suspect and be cleared
   again like any other; 'held' when the team has left it held, not cleared, so the picture shows it and a hider can come
   back into it. Never 'clear' for a room FLOW has not called. */
P.coverMark=function(team     ,b     ,r     ,state     ){
 if(!answers()||!part('graph')||!b||!r||(state!=='clear'&&state!=='held'))return false;
 const T=resolveTeam(this,team);if(!T)return false;
 const H=houseOf(this,T,b),st=H&&H.rooms.get(r.id);if(!st)return false;
 if(st.state===state)return true;
 if(state==='clear'&&st.state==='suspect')emit(this,T,'reclear',{b:H.bid,r:r.id});
 st.state=state;st.since=this.time;st.from=null;
 return true;
};
/* A team's events since time t (FLOW may poll instead of listening on the spine). */
P.coverEvents=function(team     ,since     ){
 if(!on())return[];
 const T=resolveTeam(this,team);if(!T)return[];
 return T.events.filter((e     )=>e.t>(since??-Infinity));
};
/* A man's own state: tier, attention, and what his eyes are on. */
P.coverOf=function(u     ){
 if(!on()||!u||!this.coverage)return null;
 const ms=this.coverage.men.get(u.id);if(!ms||ms.u!==u)return null;
 return{tier:ms.tier,att:ms.att,team:ms.T?ms.T.key:null,leader:!!(ms.T&&ms.T.leaderMs===ms)};
};
/* The danger of a room's cells for a man (§4.7), for FLOW's and FORCES' scoring when no team picture exists yet. */
function staticDanger(sim     ,u     ,G     ,entry     ){
 const pseudo={T:{houses:new Map()},G,n:G.n,entry:entry==null?-1:entry,feat:null,featSig:null};
 const out=new Float32Array(G.n);
 return dangerFor(sim,u||{},pseudo,out);
}
function entryIndex(G     ,door     ){
 if(!door)return -1;
 let best=-1,bd=1.5;G.openings.forEach((o     ,i     )=>{const d=Math.hypot(o.x-door.x,o.y-door.y);if(d<bd){bd=d;best=i;}});return best;
}
/* Rows from a standpoint (a candidate's eye and a body there), from the grid's store. */
function candRow(sim     ,G     ,x     ,y     ,ez     ){const R=G;return K.storeRow(sim,G,R,null,x,y,ez,GEO.probe.hi,GEO.probe.lo);}
function candBody(sim     ,G     ,x     ,y     ){return K.storeRow(sim,G,G,null,x,y,(sim.heightAt?sim.heightAt(x,y)||0:0)+1.4,GEO.probe.hider,GEO.probe.lo);}
/* coverScore (§4.8): for each candidate {x, y}: the danger newly covered (in his half, if opts.half {c, w} or a side),
   exposure at the point (contaminated danger with a line to it), the time to get there, and the cost of crossing an earlier
   man's point or sector. opts: {door, taken:[{x,y,sector?}], from:{x,y}, speed, half:{c,w}}. The weights are FLOW's. */
const baseScore=P.coverScore;
P.coverScore=function(team     ,b     ,r     ,candidates     ,opts     ){
 if(!answers()||!b||!r||!candidates)return baseScore.call(this,team,b,r,candidates,opts);
 opts=opts||{};
 const G=K.gridOf(this,b,r),T=resolveTeam(this,team),u=leadUnit(this,team,T);
 const tp=T&&T.pics.get(G.key);
 const ent=entryIndex(G,opts.door);
 const dg=tp?(dangerFor(this,u||T.leaderMs.u,tp,tp.danger),tp.danger):staticDanger(this,u,G,ent);
 const n=G.n,covered=new Uint8Array(n);
 if(tp)for(let c=0;c<n;c++)if(tp.clean[c])covered[c]=1;
 for(const q of opts.taken||[]){const z=(this.heightAt?this.heightAt(q.x,q.y)||0:0)+1.65,row=candRow(this,G,q.x,q.y,z);for(let c=0;c<n;c++)if(row[c]&1)covered[c]=1;}
 let total=0;for(let c=0;c<n;c++)if(G.floor[c])total+=dg[c];
 const half=opts.half;
 const hc=half?D.cos(half.c):0,hs=half?D.sin(half.c):0,hw=half?D.cos(clamp(half.w,0,Math.PI)):0;
 const from=opts.from||null,speed=opts.speed||1.2;
 const out=[];
 for(const q of candidates){
  const z=(this.heightAt?this.heightAt(q.x,q.y)||0:0)+1.65,row=candRow(this,G,q.x,q.y,z),body=candBody(this,G,q.x,q.y);
  let gain=0,expo=0;
  for(let c=0;c<n;c++){
   if(!G.floor[c])continue;
   if(row[c]&1&&!covered[c]){
    if(half){const dx=G.gx[c]-q.x,dy=G.gy[c]-q.y,d=Math.hypot(dx,dy)||1e-3;if(dx*hc+dy*hs<hw*d)continue;}
    gain+=dg[c];}
   if(body[c]&1&&!(tp?tp.clean[c]:covered[c]))expo+=dg[c];
  }
  let cross=0;
  for(const t of opts.taken||[]){const d=Math.hypot(t.x-q.x,t.y-q.y);if(d<1.3)cross+=1-d/1.3;
   if(t.sector){const dx=q.x-t.x,dy=q.y-t.y,d2=Math.hypot(dx,dy)||1e-3;if((dx*D.cos(t.sector.c)+dy*D.sin(t.sector.c))/d2>=D.cos(t.sector.w))cross+=.5;}}
  const time=from?Math.hypot(q.x-from.x,q.y-from.y)/speed:0;
  out.push({x:q.x,y:q.y,gain:total>0?gain/total:0,exposure:total>0?expo/total:0,time,cross});
 }
 return out;
};
/* Capacity (§4.8): the candidate points that each add at least 10% of the room's danger to what is covered, greedily. */
function lattice(sim     ,G     ,door     ){
 const out=[];
 const ops=G.openings;
 for(let c=0;c<G.n;c++){
  if(!G.floor[c])continue;
  /* 0.5-1 m off the walls: a floor cell with something that is not floor within two cells but not underfoot. */
  const i=c%G.nx,j=(c/G.nx)|0;let near=false;
  for(let dj=-2;dj<=2&&!near;dj++)for(let di=-2;di<=2;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=G.nx||jj>=G.ny||!G.floor[jj*G.nx+ii]){near=true;break;}}
  if(!near)continue;
  const x=G.gx[c],y=G.gy[c];
  let bad=false;
  for(const o of ops){const dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy)||1e-3,along=Math.abs(o.axis==='v'?dy:dx),deep=dx*o.nx+dy*o.ny;
   if(along<(o.w||1.1)/2+.35&&deep<2&&deep>-.1){bad=true;break;}                 // the funnel
   if(o!==door&&deep>0&&deep/d>.8&&d<7){bad=true;break;}}                         // another opening's cone
  if(!bad)out.push({x,y,c});
 }
 return out;
}
const baseCap=P.coverCapacity;
P.coverCapacity=function(team     ,b     ,r     ,door     ){
 if(!answers()||!b||!r)return baseCap.call(this,team,b,r);
 const G=K.gridOf(this,b,r),ent=entryIndex(G,door),u=leadUnit(this,team,resolveTeam(this,team));
 const dg=staticDanger(this,u,G,ent),n=G.n;
 let total=0;for(let c=0;c<n;c++)if(G.floor[c])total+=dg[c];
 const cand=lattice(this,G,ent>=0?G.openings[ent]:null),covered=new Uint8Array(n),points=[];
 /* A hall with more places to stand than the grid keeps rows for (a hypermarket: 56 by 96 m) is answered by the
    doctrine's table, as before the coverage model: the greedy below asked a row for every place six times over, the store
    threw each out before it was asked again, and one step of the raid on the mall took a minute and a half. */
 if(cand.length>GEO.store)return baseCap.call(this,team,b,r);
 /* What the door itself sees is covered by the man in it. */
 if(ent>=0){const o=G.openings[ent],x=o.x+o.nx*.6,y=o.y+o.ny*.6,row=candRow(this,G,x,y,(this.heightAt?this.heightAt(x,y)||0:0)+1.65);for(let c=0;c<n;c++)if(row[c]&1&&Math.hypot(G.gx[c]-x,G.gy[c]-y)<2.5)covered[c]=1;}
 for(let k=0;k<6;k++){
  let best=null,bg=0;
  for(const q of cand){const row=candRow(this,G,q.x,q.y,(this.heightAt?this.heightAt(q.x,q.y)||0:0)+1.65);let g=0;for(let c=0;c<n;c++)if(row[c]&1&&!covered[c])g+=dg[c];
   if(g>bg+1e-9){bg=g;best=q;}}
  if(!best||bg<.1*total)break;
  points.push({x:best.x,y:best.y,gain:bg/total});
  const row=candRow(this,G,best.x,best.y,(this.heightAt?this.heightAt(best.x,best.y)||0:0)+1.65);for(let c=0;c<n;c++)if(row[c]&1)covered[c]=1;
 }
 return{n:points.length,points};
};
/* searchSpot (§4.8): for the most dangerous pocket, the place from which most of it is seen, its exposure, and the man for
   whom time plus exposure is least, taking only a move that leaves no clean cell unwatched that he alone watches (one man
   moves while his neighbour holds). In the dark, where sight will not clean it, the spot is inside reach of it: a search by
   touch. No exterior-door veto: an opening is a threat only if it is unheld and onto uncleared space. */
const baseSearch=P.searchSpot;
P.searchSpot=function(team     ,b     ,r     ,opts     ){
 if(!answers()||!b||!r)return baseSearch.call(this,team,b,r);
 const T=resolveTeam(this,team);if(!T)return opts&&opts.all?[]:null;
 const G=this.coverage.grids.get(K.keyOf(b,r)),tp=G&&T.pics.get(G.key);if(!tp||!tp.pockets.length)return opts&&opts.all?[]:null;
 if(opts&&opts.all)return searchSpots(this,T,G,tp,opts.exclude||null);
 const pk=tp.pockets[0],n=G.n,inP=new Uint8Array(n);for(const c of pk.cells)inP[c]=1;
 const L=G.light,dark=!!(L&&pk.cells.every((c     )=>L.dark[c]<.3));
 let spot=null,sv=-1;
 for(let c=0;c<n;c++){
  if(!G.floor[c]||inP[c])continue;
  const x=G.gx[c],y=G.gy[c];
  let v=0;
  if(dark){for(const q of pk.cells){const d=Math.hypot(G.gx[q]-x,G.gy[q]-y);if(d<CV.search)v++;}}
  else{const row=candRow(this,G,x,y,(this.heightAt?this.heightAt(x,y)||0:0)+1.65);for(const q of pk.cells)if(G.low[q]?row[q]&2:row[q]&1)v++;}
  v-=Math.hypot(x-pk.x,y-pk.y)*.05;
  if(v>sv){sv=v;spot={x,y,c};}
 }
 if(!spot||sv<=0)return null;
 const w=searcher(this,T,G,tp,spot,inP);
 return{spot:{x:spot.x,y:spot.y},man:w.man,manId:w.man?w.man.id:null,touch:dark,leaves:w.leaves,exposure:w.exposure,
  pocket:{x:pk.x,y:pk.y,cells:pk.size,danger:pk.danger,contained:pk.contained}};
};
/* The man for a search from `spot` (the pocket's cells marked in inP), and the exposure there: least time plus exposure,
   whose leaving keeps every clean cell he alone watches watched by someone else. */
function searcher(sim     ,T     ,G     ,tp     ,spot     ,inP     ){
 const n=G.n,body=candBody(sim,G,spot.x,spot.y);
 let expo=0,total=0;for(let c=0;c<n;c++){if(!G.floor[c])continue;total+=tp.danger[c];if(!tp.clean[c]&&!inP[c]&&body[c]&1)expo+=tp.danger[c];}
 let man=null,best=Infinity,leaves=0;
 for(const m of T.list){
  const p=m.pics.get(G.key);
  let lone=0;
  if(p&&T.list.length>1)for(let c=0;c<n;c++){if(!(p.watch[c]&1)||!tp.clean[c])continue;
   let other=false;for(const o of T.list){if(o===m)continue;const q=o.pics.get(G.key);if(q&&q.watch[c]&1){other=true;break;}}
   if(!other){let edge=false;for(let j=0;j<8;j++){const q=G.nb[c*8+j];if(q>=0&&!tp.clean[q]&&!inP[q]){edge=true;break;}}if(edge)lone++;}}
  const t=Math.hypot(m.u.x-spot.x,m.u.y-spot.y)/1.0+3*expo/Math.max(1e-9,total)+(lone?50+lone:0);
  if(t<best){best=t;man=m.u;leaves=lone;}
 }
 return{man,leaves,exposure:total>0?expo/total:0};
}
/* searchSpot {all} (D3; the review of the merge): a spot for every pocket, ranked as the pockets are (danger, then size),
   so a searcher goes on to the next pocket instead of standing on one already searched. For each, the place most of it is
   seen from; where nothing sees into it (in the dark, or no standpoint has a line in), the place from which most of it is
   within reach, for a search by touch at a searching pace. A place within a metre of one in `exclude` (already searched
   from) is not offered again, so the next best is. One row per standpoint serves every pocket. */
function searchSpots(sim     ,T     ,G     ,tp     ,exclude     ){
 const n=G.n,PK=tp.pockets,np=PK.length,L=G.light,R2=CV.search*CV.search;
 const which=new Int32Array(n).fill(-1);PK.forEach((pk     ,i     )=>{for(const c of pk.cells)if(which[c]<0)which[c]=i;});
 const dark=PK.map((pk     )=>!!(L&&pk.cells.every((c     )=>L.dark[c]<.3)));
 const sight=new Float64Array(np).fill(-1),touch=new Float64Array(np).fill(-1),sc=new Int32Array(np).fill(-1),tc=new Int32Array(np).fill(-1);
 for(let c=0;c<n;c++){
  if(!G.floor[c]||which[c]>=0)continue;
  const x=G.gx[c],y=G.gy[c];
  if(exclude&&exclude.some((q     )=>Math.hypot(q.x-x,q.y-y)<1))continue;
  let row=null;
  for(let i=0;i<np;i++){
   const pk=PK[i],pen=Math.hypot(x-pk.x,y-pk.y)*.05;
   let t=0;for(const q of pk.cells){const dx=G.gx[q]-x,dy=G.gy[q]-y;if(dx*dx+dy*dy<R2)t++;}
   if(t-pen>touch[i]){touch[i]=t-pen;tc[i]=c;}
   if(dark[i])continue;
   if(!row)row=candRow(sim,G,x,y,(sim.heightAt?sim.heightAt(x,y)||0:0)+1.65);
   let v=0;for(const q of pk.cells)if(G.low[q]?row[q]&2:row[q]&1)v++;
   if(v-pen>sight[i]){sight[i]=v-pen;sc[i]=c;}
  }
 }
 const out=[],inP=new Uint8Array(n);
 for(let i=0;i<np;i++){
  const byTouch=!(sight[i]>0),c=byTouch?tc[i]:sc[i];
  if(c<0||byTouch&&!(touch[i]>0))continue;
  const pk=PK[i],spot={x:G.gx[c],y:G.gy[c]};
  inP.fill(0);for(const q of pk.cells)inP[q]=1;
  const w=searcher(sim,T,G,tp,spot,inP);
  out.push({spot,man:w.man,manId:w.man?w.man.id:null,touch:byTouch,leaves:w.leaves,exposure:w.exposure,
   pocket:{x:pk.x,y:pk.y,cells:pk.size,danger:pk.danger,contained:pk.contained}});
 }
 return out;
}
/* The hard corner a man going through `door` to side s (±1 along the wall) will see first: where his muzzle leads (§4.7). */
P.coverLead=function(u     ,b     ,r     ,door     ,side     ){
 if(!answers()||!b||!r||!door)return null;
 const G=K.gridOf(this,b,r),ent=entryIndex(G,door);if(ent<0)return null;
 const f=featJob(this,G).per[ent],o=G.openings[ent];
 let best=-1,bv=0;
 for(let c=0;c<G.n;c++){if(!G.floor[c]||!f.hc[c])continue;
  const along=o.axis==='v'?G.gy[c]-o.y:G.gx[c]-o.x;if(side&&along*side<0)continue;
  if(f.hc[c]>bv){bv=f.hc[c];best=c;}}
 return best<0?null:{x:G.gx[best],y:G.gy[best]};
};
/* SEE's audit rows under coverageModel.measure (the harness's `cov`, S.cqbMeasureRow's shape). */
const baseSnap=P.cqbMeasureSnapshot;
P.cqbMeasureSnapshot=function(){
 if(!on()||!(part('measure')||this.drill)||!this.coverage)return baseSnap.call(this);
 const out=[];
 for(const T of this.coverage.teams.values())for(const tp of T.pics.values())if(this.time-tp.t<1)out.push({...tp.row});
 return out;
};

S.coverModel=CV;
S.coverInternals={tick,updateMan,updateTeamPic,teamPic,featJob,dangerFor,chooseLook,resolveTeam,houseOf,eyeRateAt,staticDanger,lattice};
})();
