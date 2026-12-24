/* GENERATED from src/cqb-door.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close Quarters 2 — the door (FLOW, Stage 1; design/CQB2.md §5.3-§5.7, §5.11).

   cqc.js keeps the section's phases (pick, stack, prep, entry, clear); with cqbFlowModel's `team` and `chain` on, the
   entry and the clear are run from here, by the men's own cues instead of a clock:

   THE CHAIN (`chain`, §5.6). Each man after the first goes on a race between cues (§7.3; FORCES' latencies when its file
   is in, a stated fallback until then): the trained cue, the man ahead moving, felt by touch within 0.6 m (0.15 s) or
   seen (0.25 s, more in the dark); the calm untrained cue, the man ahead through and unhurt; the frightened untrained cue,
   "go with him", clinging (affiliation, s·(1 − A_stack)); and the leader's "GO!" when the chain has stood still for 4 s
   (logged as a stall, with who stopped and why: the backstop, never a hidden fix). Calm untrained men leave the first man
   alone; frightened ones bunch in the door. Following, his speed is capped by the gap to the man ahead, v ≤ (s − 0.36)/T,
   T 1.06 s for people walking in single file (Seyfried et al. 2005 [S]), down to 0.4 s for a drilled stack (`heels`) [E]
   and 0.5 s for the frightened who cling [E] (locomotion.js reads u._vCap; set every step here, cleared outside a chain).

   SIDES (§5.4). No. k reads which way the man ahead went, by sight (or touch in the dark), once he is 0.4 m past the line
   or from his velocity before that, and goes the other way if it is open; his tendency to follow instead is 1 − A_opposite
   (and affiliation under fear), chosen by a hash of the man and the door, not a die. A man who went the "wrong" way is
   answered by the man behind him: his point is read again with the sides as they were taken.

   THE THRESHOLD (`threshold`, §5.6, §7.3). The doorway decision is FORCES' (P.cqbDecide), or Hick-Hyman over what is newly
   in view, T(n) = 0.25 + b·log2(n + 1), b = .02 + .18(1 − a) [E, by analogy]; the share of it spent stopped in the doorway
   is 1 − A_funnel, so a drilled man decides on the move and an untrained one stops to take the room in. With the drift
   near zero he is frozen, until a cue: "MOVE!" heard from the man held behind him, a round past him, a hit.

   HOW MANY (`size`, §5.3). Planned from the room (cqb-team.js); if the leader could not see the room from the door, No. 1
   or No. 2 calls "SHORT ROOM!" from his point: Nos. 3 and 4 who hear it before the door hold outside (one on the door
   from its side, one to the rear); one who does not, and comes in, finds no point and stops a metre inside, off the door's
   line, never in the funnel.

   THE ROOM (§4.5, §5.11). Clear is SEE's predicate when its file is in (P.roomCover), and the dead space its search
   (P.searchSpot); until then 6.3.4's look and dead-space check with Stage 1's corrections (cqc.js: no ±90° clamp, the
   street no veto). Down is not done: a man on the floor who has not been controlled holds the room open, and the man whose
   sector matters least goes to him and checks him by touch (1.5 s [E]); melee owns what happens if he grabs (§5.16).

   THE AIM THAT NEVER FINISHES (`aim`, §5.6, CC1). The study's largest stall was men aiming and never firing under the
   label "Acquiring sight picture". The recorder was read before anything was changed (design-work/cqb2/flow1/aimdiag.cjs
   over the Stage 0 "before" logs, 54 battles of assault, town, outbreak and the six minutes; seconds of the label in runs
   of 2 s or more): the target out of his sight 122 s (most of it fire laid on a reported point that moved, or a man gone
   behind the frame), no target at all 103 s and an aim long finished 97 s (both a label nobody cleared: he was not aiming
   at anything), one long aim on one man in sight 40 s, and switching between two men 32 s. So, by cause:
   1. SWITCHING. The aim he would throw away by changing target is set against the new one's: he keeps a nearly settled
      sight picture on a man as dangerous as the other, and changes at once to a man who is laid on him. Nobody is dulled:
      a man who would fire sooner by changing changes.
   2. OUT OF SIGHT. A man whose target has gone behind the frame, and whose weapon is still on the place he went, stays
      laid on it ("Covering where he went"), so when the man comes out there again the sight picture is still held (the
      HELD rule in weapons.js) and he fires on the swing, not on a fresh aim. Up to 12 s [E] (vigilance and the laid line
      by angle are Stage 2's, reaction.js).
   3. THE LABEL. "Acquiring sight picture" is cleared when nothing is being aimed at, so the recorder and the inspector see
      what he is really doing.

   HALTS (§7.10). P.cqbHaltSpot(u, at): a man told to halt in a doorway kneels beside it, not in it.

   Switches: S.cqbFlowModel (cqb-contract.js), its parts `chain`, `threshold`, `size`, `sectors`, `aim`. Off, 6.3.4 to the
   bit. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
/* FLOW's figures (S.cqbFlowParams), kept apart from the switch table, whose fields are the parts. */
const FP=S.cqbFlowParams||(S.cqbFlowParams={});
const part=(p     )=>S.cqb2Part('cqbFlowModel',p);
Object.assign(FP,{
 chain:{touch:.6,touchRT:.15,sightRT:.25,darkRT:.2,tauInf:.1,tau1:.6,through:.9,unhurt:.5,nSeen:3,cling:.2,command:.3,
  s0:.36,T:1.06,Tdrill:.4,Tcling:.5,capRange:3,backstop:4,moved:.3,held:1.5,moveEvery:3,eps:.02},
 threshold:{t0:.25,b0:.02,b1:.18,freeze:.1,inside:.3,reveal:.4},
 short:{lag:1.2,inside:1,off:.6},
 wedge:{margin:.25,per:.3,min:.3},
 down:{reach:1.1,check:1.5,giveUp:8},
 aimLay:{hold:12,on:.14}
});
const ACQ='Acquiring sight picture';
const wrapA=(a     )=>CinderDMath.atan2(CinderDMath.sin(a),CinderDMath.cos(a));
const log2=(x     )=>CinderDMath.log10(x)*3.321928094887362;      // 1/log10(2): CinderDMath has no log2
function hash(a     ,b     ,c     ){let h=(a|0)*374761393+(b|0)*668265263+(c|0)*2147483647;h=(h^(h>>>13))*1274126177;h^=h>>>16;return(h>>>0)/4294967296;}
const speedOf=(u     )=>Math.hypot(u._vx||0,u._vy||0)||(u._speed||0);

/* FORCES' numbers, read through the contract, with the stated fallbacks until its file is in. */
P.cqbStressOf=function(u     ){const s=this.cqbStress?this.cqbStress(u):0;return clamp(typeof s==='number'?s:(s&&s.s)||0,0,1);};
/* The practised decision time for a tenet (§7.3): FORCES' P.cqbTau (τ(a), shortened by familiarity with the mate), or
   τ = τ∞ + (τ1 − τ∞)(1 − A) [E] until its file is in. Callers divide by the cue's weight where the race asks it. */
P.cqbLat=function(u     ,key     ,mate     ){
 if(this.cqbTau&&!this.cqbTau.cqbStub){const t=this.cqbTau(u,key,mate);if(t!=null&&isFinite(t))return t;}
 const C=FP.chain;return C.tauInf+(C.tau1-C.tauInf)*(1-this.cqbAvail(u,key));
};
/* The doorway decision (§7.3): FORCES' P.cqbDecide, or Hick-Hyman over what is newly in view [E, by analogy]. */
P.cqbDoorDecision=function(u     ,nNew     ,nPre     ,nUnexp     ){
 if(this.cqbDecide&&!this.cqbDecide.cqbStub){const r=this.cqbDecide(u,nNew,nPre,nUnexp,'door');if(r&&r.T!=null)return{T:r.T,stationary:r.stationary??0,frozen:!!r.frozen};}
 const H=FP.threshold,a=this.cqbAvail(u,'funnel'),s=this.cqbStressOf(u);
 const n=Math.max(0,nNew-nPre+nUnexp);
 const T=H.t0+(H.b0+H.b1*(1-a))*log2(n+1);
 const drift=1-s*(1-a);
 return{T,stationary:(1-a)*T/Math.max(H.freeze,drift),frozen:drift<H.freeze};
};

/* ---- the chain (§5.6) ------------------------------------------------------------------------------------------- */
function chainOf(sim     ,Q     ,entry     ,r     ,d     ){
 const key=d.x+':'+d.y+':'+r.id+':'+(Q.goAt??Q.since);
 let C=Q.chain;
 if(C&&C.key===key)return C;
 C=Q.chain={key,goAt:{},movedAt:{},throughAt:{},crossedAt:{},side:{},sides:null,read:null,stopUntil:{},frozen:{},onPointAt:{},
  lastPos:{},movedLast:sim.time,backstopAt:-99,holdOut:{},noPoint:{},moveCalled:{},heldSince:{},control:null,shortAt:null,ids:entry.map((u     )=>u.id)};
 (sim._cqbChains||(sim._cqbChains=new Set())).add(Q);
 return C;
}
/* When No. i (i >= 1) goes: the earliest of his cues, each its onset, his sensing of it, and his practised time over the
   cue's weight. Null while none has arrived. */
P.cqbGoTime=function(Q     ,C     ,u     ,i     ,entry     ,dark     ){
 const K=FP.chain,ahead=entry[i-1],now=this.time;
 const A=this.cqbAvail(u,'heels'),As=this.cqbAvail(u,'stack'),s=this.cqbStressOf(u);
 let t=Infinity;
 const moved=ahead?C.movedAt[ahead.id]:null;
 const through=ahead?C.throughAt[ahead.id]:null;
 /* FORCES' own race for the go cue, when its file is in (P.cqbGoAt: trained, calm or clinging); the same race below
    until then. */
 if(this.cqbGoAt&&!this.cqbGoAt.cqbStub){
  const g=this.cqbGoAt(u,ahead,{moved,touch:!!ahead&&dist(u,ahead)<=K.touch,through,dark});
  if(g&&g.at!=null&&isFinite(g.at))t=g.at;
 }else if(moved!=null){
  const near=dist(u,ahead)<=K.touch;
  const sensed=near?K.touchRT:K.sightRT+(dark?K.darkRT:0);
  if(A>K.eps)t=Math.min(t,moved+sensed+this.cqbLat(u,'heels',ahead)/A);
  const w=s*(1-As);
  if(w>K.eps)t=Math.min(t,moved+K.cling+K.cling/w);
 }
 if(!(this.cqbGoAt&&!this.cqbGoAt.cqbStub)&&through!=null&&1-A>K.eps){
  const Tn=FP.threshold.t0+.2*log2(K.nSeen+1);
  t=Math.min(t,through+K.unhurt+Tn/(1-A));
 }
 /* The leader's "GO!" (the backstop): a one-alternative command, heard. */
 const go=this.cqbHeard?this.cqbHeard(u,['GO'],C.backstopAt):null;
 if(go&&C.backstopAt>0)t=Math.min(t,go.t+K.command);
 return isFinite(t)?t:null;
};
/* The side No. i takes, from what the man ahead did (§5.4). */
function sideFor(sim     ,Q     ,C     ,u     ,i     ,entry     ,d     ,F     ,planned     ,open     ,dark     ){
 if(i===0)return planned[0];
 const K=FP.chain,H=FP.threshold,ahead=entry[i-1];
 let seen=null;
 const sees=!dark||dist(u,ahead)<=K.touch||!!u.nightSight;
 if(sees){
  const deep=(ahead.x-d.x)*F.nx+(ahead.y-d.y)*F.ny,along=(ahead.x-d.x)*F.tx+(ahead.y-d.y)*F.ty;
  if(deep>H.reveal&&Math.abs(along)>.15)seen=Math.sign(along);
  else{const v=(ahead._vx||0)*F.tx+(ahead._vy||0)*F.ty;if(Math.abs(v)>.2)seen=Math.sign(v);}
 }
 if(seen==null)seen=C.side[ahead.id]??planned[i-1];
 const opp=-seen;
 const Ao=sim.cqbAvail(u,'opposite'),As=sim.cqbAvail(u,'stack'),s=sim.cqbStressOf(u);
 const f=(1-Ao)+s*(1-As),o=Ao;
 const follow=f>0&&hash(u.id,(d.x*131+d.y)|0,i)<f/(f+o);
 if(follow||!open(opp))return seen;
 return opp;
}
/* The gap to the man ahead, every step, for the men in a chain (§5.6): v <= (s - s0)/T. */
function capStep(sim     ){
 const Qs=sim._cqbChains;if(!Qs||!Qs.size)return;
 const K=FP.chain;
 for(const Q of Qs){
  const C=Q.chain;
  if(!C||Q.done||Q.phase!=='entry'&&Q.phase!=='clear'||!part('chain')){
   if(C)for(const id of C.ids){const u=sim.unitById?sim.unitById(id):sim.units[id];if(u)u._vCap=null;}
   Qs.delete(Q);continue;
  }
  const men=C.ids.map((id     )=>sim.unitById?sim.unitById(id):sim.units[id]);
  for(let i=0;i<men.length;i++){
   const u=men[i];if(!u)continue;
   u._vCap=null;
   if(i===0||!u.alive||C.goAt[u.id]==null||sim.time<C.goAt[u.id]||C.insideAt&&C.insideAt[u.id]!=null)continue;
   const a=men[i-1];if(!a||!a.alive||a.incapacitated)continue;
   const g=Math.hypot(a.x-u.x,a.y-u.y);if(g>K.capRange)continue;
   /* Only a man ahead along his way: the first point of his route is beyond the man ahead. */
   const p=u.path&&u.path.length?u.path[0]:null;if(!p)continue;
   const wx=p.x-u.x,wy=p.y-u.y;if((a.x-u.x)*wx+(a.y-u.y)*wy<=0)continue;
   const Ah=sim.cqbAvail(u,'heels'),As=sim.cqbAvail(u,'stack'),s=sim.cqbStressOf(u);
   const c=clamp(s*(1-As)*(1-Ah),0,1);
   const T=(1-c)*(K.T-(K.T-K.Tdrill)*Ah)+c*K.Tcling;
   u._vCap=Math.max(0,(g-K.s0)/T);
  }
 }
}
if(S.onStepStart)S.onStepStart('cqbChain',function(         ){if(this._cqbChains&&this._cqbChains.size)capStep(this);});

/* A wedge that stops short of a friend (§5.7): the arc [face ± arc] cut back from each friend's bearing by 0.25 rad +
   0.3/d [E, about an arm's length at the far wall]. */
/* The leader's decision over what is left in the room (D3): FORCES' race (cqb-know.js), with n the alternatives in front
   of him, run on the drill's own ticks (at most half a second a tick, so a pause in it is not counted); true once he has
   decided. Without FORCES' file, his Hick-Hyman time (P.cqbDecide). */
function leaderDecided(sim     ,Q     ,L     ,n     ,now     ){
 let R=Q.roomRace;
 if(!R||R.lead!==L.id){R=Q.roomRace=sim.cqbRaceBegin?sim.cqbRaceBegin(L,'room',{n}):{E:0,done:false};R.lead=L.id;Q.raceT=now;}
 const dt=clamp(now-(Q.raceT??now),0,.5);Q.raceT=now;
 if(sim.cqbRaceStep)return sim.cqbRaceStep(L,R,dt);
 const D=sim.cqbDecide?sim.cqbDecide(L,n,0,0):{T:.5};R.E+=dt*(D.drift||1/D.T);return R.E>=1;
}
/* Whether a man's way from where he is to a search spot crosses in front of a doorway onto a room nobody has cleared,
   with a line from beyond it (6.3.4's own rule for its dead-space check). */
function exposedTo(sim     ,thr     ,m1     ,spot     ){
 return thr.some((t     )=>{const n1=Math.max(1,Math.ceil(dist(m1,spot)/.5));
  for(let k=0;k<=n1;k++){const q={x:m1.x+(spot.x-m1.x)*k/n1,y:m1.y+(spot.y-m1.y)*k/n1},dx=q.x-t.x,dy=q.y-t.y,dd=Math.hypot(dx,dy)||1;
   if(dd<7&&(dx*t.nx+dy*t.ny)/dd>.55&&!sim.ray({x:t.x-t.nx*.6,y:t.y-t.ny*.6,z:1.5},{x:q.x,y:q.y,z:1.3}))return true;}
  return false;});
}
/* What a room's look keeps, put back for the next room (cleared or held). */
function roomReset(Q     ){
 Q.deadChecked=false;Q.deadSpot=null;Q.deadMan=null;Q.deadAt=null;Q.deadArrived=null;Q.deadFace=null;Q.deadMoved=false;Q.deadDist=null;Q.read=null;Q.chain=null;
 Q.searched=null;Q.searchedAt=null;Q.pastDoors=false;Q.roomRace=null;Q.raceT=null;Q.bestLeft=null;Q.bestUnl=null;Q.leftIdle=0;Q.unlIdle=0;Q.holdOpen=null;Q.postTried=null;
 Q.stallSaid=false;Q.calledOn=null;
}
function wedge(u     ,p     ,face     ,arc     ,friends     ){
 const W=FP.wedge,c0=CinderDMath.atan2(face.y-p.y,face.x-p.x);
 let lo=-arc,hi=arc;
 for(const v of friends){
  if(v===u)continue;
  const d=Math.hypot(v.x-p.x,v.y-p.y);if(d<.3||d>12)continue;
  const b=wrapA(CinderDMath.atan2(v.y-p.y,v.x-p.x)-c0),m=W.margin+W.per/d;
  if(b>lo&&b<hi){if(b>0)hi=Math.min(hi,b-m);else lo=Math.max(lo,b+m);}
 }
 if(hi-lo<2*W.min){const mid=(hi+lo)/2;lo=mid-W.min;hi=mid+W.min;}
 const c=c0+(lo+hi)/2;
 return{face:{x:p.x+CinderDMath.cos(c)*3,y:p.y+CinderDMath.sin(c)*3},arc:(hi-lo)/2};
}

/* ---- the entry and the room, for a section's team (called by cqc.js) ------------------------------------------- */
P.cqbEntry=function(X     ){
 const {sec,men,b,Q,T,r,d,F,STK,stackAt}=X;
 let entry=X.entry;
 const H=S.cqcHelpers,setSlot=H.setSlot,inRoom=H.inRoom,roomSpan=H.roomSpan,CQC=H.model;
 const now=this.time,K=FP.chain,half=(d.w||1.2)/2;
 const SECTORS=part('sectors'),THRESH=part('threshold'),SIZE=part('size');
 const deep=(p     )=>(p.x-d.x)*F.nx+(p.y-d.y)*F.ny;
 const C=chainOf(this,Q,entry,r,d);
 /* (As dark as it is 7.421) the light in the room they are going into, where the battle has it, not the street's */
 const dark=!!(S.nightLit&&S.nightLit()&&this.isDark&&this.isDark()?(this.lightLevelAt?this.lightLevelAt({x:d.x+F.nx*1.5,y:d.y+F.ny*1.5})<.42:this.ambientLight()<.42):this.ambientLight&&this.ambientLight()<.35);
 const alone=entry.length===1;
 /* The read with the sides the men took (a man who went the other way is answered by the man behind him). */
 const planned=X.RM.sides||entry.map((u     ,i     )=>i%2?-1:1);
 const ext=X.RM.ext||{'1':2,'-1':2},open=(s     )=>(ext[s]||0)>=1;
 const readNow=()=>{
  const sides=entry.map((u     ,i     )=>C.side[u.id]??(i>0&&C.side[entry[i-1].id]!=null?-C.side[entry[i-1].id]:planned[i]));
  const key=sides.join(',');
  if(C.read&&C.readKey===key&&C.readN===entry.length)return C.read;
  C.readKey=key;C.readN=entry.length;
  C.read=key===planned.slice(0,entry.length).join(',')?X.RM:this.roomRead(b,d,r,F,STK,Math.max(1,entry.length),sec.team,sides);
  return C.read;
 };
 /* Progress of each man: moved off his place, over the line, through. */
 entry.forEach((u     ,i     )=>{
  const g=C.goAt[u.id];
  if(g!=null&&now>=g&&C.movedAt[u.id]==null){const p=stackAt(i);if(speedOf(u)>K.moved||dist(u,p)>K.moved)C.movedAt[u.id]=now;}
  const dp=deep(u);
  if(dp>FP.threshold.inside&&C.crossedAt[u.id]==null)C.crossedAt[u.id]=now;
  if(dp>K.through&&C.throughAt[u.id]==null)C.throughAt[u.id]=now;
  if(inRoom(r,u,1)&&dp>1){(C.insideAt||(C.insideAt={}))[u.id]??=now;}
 });
 /* Capacity, known or not; "SHORT ROOM!" from No. 1 or No. 2 on his point. */
 const plan=SIZE?Q.plan:null,cap=plan?plan.cap:Infinity;
 if(plan&&!plan.known&&cap<entry.length&&C.shortAt==null){
  for(let i=0;i<Math.min(2,entry.length);i++){
   const u=entry[i];const t0=C.onPointAt[u.id]??(C.throughAt[u.id]!=null?C.throughAt[u.id]+FP.short.lag:null);
   if(t0==null)continue;
   const lag=this.cqbLat(u,'size')+this.cqbLat(u,'calls');
   if(now>=t0+lag){C.shortAt=now;C.shortBy=u.id;this.shout?.(sec,u,'SHORT ROOM!','priority');this.cqbTeamLog?.(T,Q,'call','SHORT ROOM');break;}
  }
 }
 const read=readNow();
 const podOf=(i     )=>read.pods[i%read.pods.length];
 /* The people in the room (§4.5 condition 4, §5.11). Down is not done: a man on the floor, dead or not, is an open
    question until one of us has been to him and checked him (his hands, his weapon out of reach). An unarmed figure is
    resolved by a muzzle laid on him: the team leaves a man on him. A board of the drill that has gone down, and a man who
    has given himself up, are resolved already. */
 const downs=[],covers=[];
 if(Q.phase==='clear')for(const e of this.units){
  if(e.team===sec.team||e.vehicle||e.zombie||e.editorRemoved||e.pw||e.surrendered||e.captive)continue;
  if(!inRoom(r,e,-.1))continue;
  const T0=e.drillTarget;if(T0&&!T0.up)continue;
  const I=e.injury,down=!e.alive||e.incapacitated||I&&I.mobility&&I.mobility!=='walk'||e.downUntil>now;
  if(down&&e.cqbControl&&e.cqbControl.team===T.id)continue;
  if(!entry.some((m     )=>(m.spotted&&m.spotted[e.id]||0)>=.9||!this.ray({x:m.x,y:m.y,z:1.5},{x:e.x,y:e.y,z:.3})))continue;
  if(down){downs.push(e);continue;}
  const unarmed=T0?T0.kind==='noshoot':!!(e.civilian&&(!e.weapon||e.weapon==='NONE'||e.weapon==='UNARMED'));
  if(unarmed)covers.push(e);
 }
 /* The man who covers an unarmed figure: the one whose part matters least, nearest him. */
 if(covers.length){
  const keep=C.cover&&covers.includes(C.cover.e)&&entry.some((u     )=>u.id===C.cover.by);
  if(!keep){const inside=entry.filter((u     )=>inRoom(r,u,.4)&&!(C.control&&C.control.by===u.id));const pool=inside.length>2?inside.slice(2):inside;
   /* Nearest with a line to him first (eye to chest); nearest at all only when none of them has one. */
   const e0=covers[0],line=(v     )=>!this.ray({x:v.x,y:v.y,z:1.55},{x:e0.x,y:e0.y,z:1.2});
   const seeing=pool.filter(line),from=seeing.length?seeing:pool;
   C.cover=from.length?{e:e0,by:from.reduce((a     ,v     )=>dist(v,e0)<dist(a,e0)?v:a,from[0]).id}:null;}
 }else C.cover=null;
 if(downs.length&&(!C.control||!downs.includes(C.control.e))){
  /* The man whose part matters least: the last in, not the first two if there are more. */
  const inside=entry.filter((u     )=>inRoom(r,u,.4));
  const pool=inside.length>2?inside.slice(2):inside;
  if(pool.length){const e=downs[0],m=pool.reduce((a     ,v     )=>dist(v,e)<dist(a,e)?v:a,pool[0]);C.control={e,by:m.id,since:null,from:now};}
 }
 if(C.control&&!downs.includes(C.control.e))C.control=null;
 let held     =null;      // the man who stopped the chain, for the backstop's log
 entry.forEach((u     ,i     )=>{
  /* Who goes, and when. */
  if(C.goAt[u.id]==null){
   if(i===0)C.goAt[u.id]=Q.goAt??Q.since;
   else if(Q.phase==='clear')C.goAt[u.id]=now;
   else{const t=this.cqbGoTime(Q,C,u,i,entry,dark);if(t!=null)C.goAt[u.id]=t;}
  }else if(i>0&&now<C.goAt[u.id]){
   /* Close Quarters 1.1: the race runs on as his cues arrive. Raced once, the instant No. 1 moved, a calm townsman had only
      "go with him" (weighed by his fear) and waited up to 98 s; his mate through the door and all right never counted,
      and the leader's "GO!" he shouted himself did not move him. A cue only adds evidence, so the earliest answer stands. */
   const t=this.cqbGoTime(Q,C,u,i,entry,dark);if(t!=null&&t<C.goAt[u.id])C.goAt[u.id]=Math.max(now,t);
  }
  const go=C.goAt[u.id]!=null&&now>=C.goAt[u.id];
  if(!go){
   const p=stackAt(i);
   setSlot(u,{x:p.x,y:p.y,cqb:true,posture:'fire',cqcPosture:'stand',pace:'cqb',fire:{mode:'free'},face:STK.face,ready:true,task:'cqc',why:'Next through the door'});
   return;
  }
  if(C.side[u.id]==null){C.side[u.id]=sideFor(this,Q,C,u,i,entry,d,F,planned,open,dark);}
  const dp=deep(u),inside=inRoom(r,u,.3);
  /* SHORT ROOM: heard before the door, he holds outside; come in without it, he finds no point. */
  if(i>=cap){
   if(C.holdOut[u.id]==null&&dp<0&&C.shortAt!=null&&this.cqbHeard?.(u,['SHORT ROOM'],C.shortAt))C.holdOut[u.id]=now;
   if(C.holdOut[u.id]!=null){
    const p=stackAt(Math.min(i,1)),rear=i>cap;
    setSlot(u,{x:p.x,y:p.y,cqb:true,posture:'fire',cqcPosture:'crouch',pace:'cqb',fire:{mode:'free'},face:rear?STK.rear:{x:d.x,y:d.y},ready:true,task:'cqc',
     why:rear?'Short room: holding outside, covering the rear':'Short room: holding outside, on the door from its side'});
    return;
   }
   if(C.shortAt!=null||dp>0)C.noPoint[u.id]??=now;
  }
  /* (The arena 7.189) unless he is the man given the down man's control: held to his no-point slot, he never ran the control
     (and its give-up), and the entry waited on him for good (a held kill house, eight a side) */
  if(C.noPoint[u.id]!=null&&i>=cap&&!(C.control&&C.control.by===u.id)){
   const s=C.side[u.id]||1,q=this.floorIn(r,{x:d.x+F.nx*FP.short.inside+F.tx*s*(half+FP.short.off),y:d.y+F.ny*FP.short.inside+F.ty*s*(half+FP.short.off)});
   setSlot(u,{x:q.x,y:q.y,cqb:true,posture:'fire',cqcPosture:'stand',pace:inside?'cqb':'entry',forced:Q.phase==='entry',fire:{mode:'free'},
    face:{x:r.cx??(r.x0+r.x1)/2,y:r.cy??(r.y0+r.y1)/2},arc:.6,ready:true,task:'cqc',why:'No point for him: in, off the door\'s line, out of the funnel'});
   return;
  }
  /* The doorway decision: stopped, or frozen, in the door. */
  if(THRESH&&C.crossedAt[u.id]!=null&&C.stopUntil[u.id]==null){
   const plan2=this.planOf(b);
   const others=plan2.doors.filter((o     )=>o!==d&&o.rooms.includes(r.id)).length;
   const people=(u.seen||[]).length;
   const nNew=2+others+people,nPre=Math.round((plan?plan.seen:.3)*nNew*this.cqbAvail(u,'outside'));
   const D=this.cqbDoorDecision(u,nNew,nPre,0);
   C.stopUntil[u.id]=D.frozen?Infinity:now+D.stationary;
   if(D.frozen){C.frozen[u.id]=now;this.cqbEmit?.('cqb:freeze',u.id,{t:Math.round(now*10)/10});}
  }
  if(C.frozen[u.id]!=null){
   /* A freeze ends on a cue: "MOVE!" heard, a round past him, a hit; or when his fear has fallen enough to decide. */
   const f=C.frozen[u.id];
   const D=THRESH?this.cqbDoorDecision(u,2,0,0):{frozen:false};
   if(this.cqbHeard?.(u,['MOVE'],f)||(u.nearMissAt??-99)>f||(u.lastHitAt??-99)>f||!D.frozen){
    C.frozen[u.id]=null;C.stopUntil[u.id]=now;this.cqbEmit?.('cqb:freeze-end',u.id,{after:Math.round((now-f)*10)/10});
   }
  }
  if(C.stopUntil[u.id]!=null&&now<C.stopUntil[u.id]&&!inRoom(r,u,1)){
   setSlot(u,{x:u.x,y:u.y,cqb:true,posture:'fire',cqcPosture:'stand',pace:'cqb',forced:true,fire:{mode:'free'},
    face:{x:r.cx??(r.x0+r.x1)/2,y:r.cy??(r.y0+r.y1)/2},arc:1,ready:true,task:'cqc',why:C.frozen[u.id]!=null?'Frozen in the doorway':'Stopped in the doorway, taking the room in'});
   held=held||u;
   return;
  }
  /* Covering an unarmed figure: on his point, his muzzle laid on the figure. */
  if(C.cover&&C.cover.by===u.id&&inside&&!(Q.deadSpot&&Q.deadMan===u.id)){
   const e=C.cover.e;
   /* With no line to him from where he stands, he steps to one: towards the figure, 2.5 m off him, on the floor. */
   let at={x:u.x,y:u.y};
   if(this.ray({x:u.x,y:u.y,z:1.55},{x:e.x,y:e.y,z:1.2})){const d0=Math.max(.01,dist(u,e)),k=Math.min(1,2.5/d0);at=this.floorIn(r,{x:e.x+(u.x-e.x)*k,y:e.y+(u.y-e.y)*k});}
   setSlot(u,{x:at.x,y:at.y,cqb:true,posture:'fire',cqcPosture:'stand',pace:'cqb',fire:{mode:'free'},face:{x:e.x,y:e.y},arc:.25,
    sector:S.cqbSector(CinderDMath.atan2(e.y-u.y,e.x-u.x),.25),ready:true,task:'cqc',why:'Covering the man in the room: hands where he can see them'});
   return;
  }
  /* Controlling the down man (§5.11). */
  if(C.control&&C.control.by===u.id){
   const e=C.control.e,q=this.floorIn(r,{x:e.x+(u.x-e.x)*.3,y:e.y+(u.y-e.y)*.3});
   const at=dist(u,e)<=FP.down.reach;
   if(at)C.control.since??=now;else C.control.since=null;
   if(at&&now-C.control.since>=FP.down.check){e.cqbControl={team:T.id,t:now,by:u.id};C.control=null;this.cqbEmit?.('cqb:man-down',e.id,{controlled:true,by:u.id});}
   /* A man he cannot get to (in a corner behind the furniture): checked from as near as he can get, once he has stopped
      there, after 8 s [E]; logged, so a room is never held open for ever by a body nobody can reach. */
   else if(!at&&now-(C.control.from??now)>FP.down.giveUp&&speedOf(u)<.15){
    e.cqbControl={team:T.id,t:now,by:u.id,near:true};C.control=null;
    this.cqbEmit?.('cqb:man-down',e.id,{controlled:true,by:u.id,near:true});this.cqbTeamLog?.(T,Q,'stall',{who:u.id,why:'down man out of reach'});
   }
   setSlot(u,{x:q.x,y:q.y,cqb:true,posture:'fire',cqcPosture:'stand',pace:'cqb',fire:{mode:'free'},face:{x:e.x,y:e.y},arc:.4,ready:true,task:'cqc',
    why:at?'Checking the man on the floor: his hands, his weapon out of reach':'Going to the man on the floor'});
   return;
  }
  const pod=this.cqbPointFor(X,C,u,i,entry,podOf(i),read)||podOf(i);
  const checking=Q.phase==='clear'&&Q.deadSpot&&u.id===Q.deadMan;
  const p=checking?Q.deadSpot:pod;
  /* Out of the reach of a grenade he heard go in, until it has gone off (DEVICES' u.deviceHold). */
  const H0=u.deviceHold,Z=H0&&H0.until>now&&H0.zone;
  if(Z&&Math.hypot(p.x-Z.x,p.y-Z.y)<Z.r&&!inside){
   const q=stackAt(i);
   setSlot(u,{x:q.x,y:q.y,cqb:true,posture:'fire',cqcPosture:'crouch',pace:'cqb',fire:{mode:'free'},face:STK.face,ready:true,task:'cqc',why:"Out of the grenade's reach until it has gone off"});
   return;
  }
  let face,arc;
  /* Put on a doorway onto a room nobody has cleared (the leader's decision, below): from his point, his muzzle on it. */
  const post=!checking&&inside&&Q.phase==='clear'&&Q.holdOpen?Q.holdOpen[u.id]:null;
  if(post){face={x:post.x,y:post.y};arc=FP.post.arc;}
  else if(checking&&Q.deadFace){face={x:Q.deadFace.x,y:Q.deadFace.y};arc=roomSpan(p,r,SECTORS).width;}
  else if(checking||alone){const sp=roomSpan(p,r,SECTORS);face=sp.face;arc=sp.width;}
  else if(SECTORS&&inside){const w=wedge(u,p,pod.face,pod.arc,entry.filter((v     )=>inRoom(r,v,.3)));face=w.face;arc=w.arc;}
  else{face=pod.face;arc=pod.arc;}
  if(dist(u,p)<.6&&C.onPointAt[u.id]==null)C.onPointAt[u.id]=now;
  /* The corner he will see first on his side: SEE's (P.coverLead), or the read's. His sector, for SEE (inSector,
     dominated, "my sector clear"): the wedge's centre and half-width. */
  let first=inside||checking?null:pod.corner;
  if(first&&this.coverLead&&!this.coverLead.cqbStub){const L=this.coverLead(u,b,r,d,C.side[u.id]||1);if(L&&L.x!=null)first={x:L.x,y:L.y};}
  const sector=alone?null:S.cqbSector(CinderDMath.atan2(face.y-p.y,face.x-p.x),arc);
  setSlot(u,{x:p.x,y:p.y,cqb:true,posture:'fire',cqcPosture:'stand',pace:Q.phase==='entry'&&!inside?'entry':'cqb',forced:Q.phase==='entry',
   fire:{mode:'free'},via:inside||checking?null:pod.via,first,sector,
   face,arc,ready:true,task:'cqc',grenade:false,
   why:!inside?'Through the door':checking?'Checking the dead space':post?'Holding the doorway onto a room nobody has cleared':alone?'In the room, looking over all of it':'On his point, covering his part of the room'});
 });
 /* A man held behind a man stopped in the doorway: "MOVE!" (it ends a freeze, if it is heard). */
 entry.forEach((u     ,i     )=>{
  if(i===0)return;const a=entry[i-1];
  const stopped=C.stopUntil[a.id]!=null&&now<C.stopUntil[a.id];
  if(!stopped||dist(u,a)>1.6||C.goAt[u.id]==null||now<C.goAt[u.id]){C.heldSince[u.id]=null;return;}
  C.heldSince[u.id]??=now;
  if(now-C.heldSince[u.id]>=K.held&&now-(C.moveCalled[u.id]??-99)>=K.moveEvery){C.moveCalled[u.id]=now;this.shout?.(sec,u,'MOVE!','flash');}
 });
 /* The backstop: a chain that has not moved for 4 s gets the leader's "GO! GO!", logged as a stall with who and why. */
 if(Q.phase==='entry'){
  let moved=false;
  for(const u of entry){const L=C.lastPos[u.id];if(!L||Math.hypot(u.x-L.x,u.y-L.y)>K.moved){C.lastPos[u.id]={x:u.x,y:u.y};moved=true;}}
  if(moved)C.movedLast=now;
  else if(now-C.movedLast>K.backstop&&!entry.every((u     )=>inRoom(r,u,.4))){
   const lead=entry.find((u     )=>u.id===T.leader)||entry[entry.length-1];
   const who=held||entry.find((u     )=>!inRoom(r,u,.4));
   const why=who?(C.frozen[who.id]!=null?'frozen in the doorway':C.stopUntil[who.id]>now?'stopped in the doorway':C.goAt[who.id]==null?'no cue to go':'not moving'):'?';
   this.cqbEmit?.('cqb:stall',T.id,{who:who&&who.id,why,t:Math.round(now*10)/10});
   this.cqbTeamLog?.(T,Q,'stall',{who:who&&who.id,why});
   C.backstopAt=now;C.movedLast=now;
   if(lead)this.shout?.(sec,lead,'GO! GO!','flash');
  }
 }
 /* Shot up in the doorway: back out (6.3.4's rule). */
 const lost=(Q.entryMen||entry.length)-entry.length;
 if(Q.entryMen&&lost/Q.entryMen>=CQC.fallback&&entry.length<2){
  Q.attempts++;
  this.shout?.(sec,entry[0]||men[0],'BACK! BACK!','flash');
  this.log?.(sec.key+' / ENTRY FAILED',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+' was stopped in the doorway and has backed out.');
  Q.phase=Q.attempts>=CQC.attempts?'stalled':'stack';Q.since=now;Q.thrown=null;Q.chain=null;
  return false;
 }
 const goers=entry.filter((u     )=>C.holdOut[u.id]==null);
 const inAll=goers.every((u     )=>inRoom(r,u,.4));
 if(Q.phase==='entry'&&(inAll||now-Q.since>CQC.entryTime+entry.length*CQC.flow*4)){Q.phase='clear';Q.since=now;Q.quietSince=null;}
 if(Q.phase==='clear'&&!entry.some((u     )=>inRoom(r,u,.4))&&now-Q.since>8){
  Q.attempts++;Q.phase=Q.attempts>=CQC.attempts?'stalled':'stack';Q.since=now;Q.thrown=null;Q.chain=null;
  return false;
 }
 if(Q.phase!=='clear'){sec.status='CLEARING: ENTRY';return false;}
 /* The room: SEE's predicate when its file is in; 6.3.4's look and dead-space check (with Stage 1's corrections) until then. */
 const enemy=this.enemySeenIn(men,r);
 if(enemy){Q.quietSince=null;sec.status='CLEARING: FIGHTING IN THE ROOM';return false;}
 sec.status='CLEARING: IN THE ROOM';
 const inside=goers.filter((u     )=>inRoom(r,u,.4));
 const RC=this.roomCover&&!this.roomCover.cqbStub?this.roomCover(T,b,r):null;
 let clear=false;
 if(RC){
  this.cqbTeamState?.(T,Q,!!RC.dominated);
  /* No clock decides a clear (D3). The room ends one of three ways, and each is said:
     - SEE's predicate (§4.5): dominated, the danger left within the leader's tolerance, the openings held, the people
       resolved;
     - the leader's own reading, once he has looked and searched what he will: the contaminated danger left, weighted by
       his own danger weights, within his own tolerance (FORCES: .02 + .2·(1 − A_deadspace)), no opening onto uncleared
       space unheld, the people resolved. An untrained man calls the room with the low cells and the hard corners he
       never thought of still unseen; a drilled one searches until almost nothing is left. The room goes into SEE's
       building picture as clear (P.coverMark), so it can turn suspect and be cleared again like any other;
     - held, not cleared: what is left lies past doorways onto rooms nobody has cleared, or an opening onto such a room
       nobody can hold, or nothing is left to search from and the danger left is still over what he will accept. The
       stall is logged with its reason, and the team takes its next door from the room it holds (cqb-team.js); the room
       is cleared by SEE's picture as the rooms past its doorways are taken (cqc.js), or gone back into once they have
       been. It is never counted clear.
     Between his decisions the pause is his own: FORCES' race over what is in front of him (P.cqbRaceBegin/Step), begun
     when his men are settled (on their points, or the searcher stopped at his spot), never a fixed wait. The review of the
     merge found 359 of 904 rooms called by clocks (3 s, 20 s, 75 s), 21 of them with an armed figure standing in the
     room, and the trained man alone standing 20 s on a pocket he had already searched. */
  const people=/down|figure|person|people/.test(RC.why||'');
  /* Tied to a figure: covering an unarmed one, or controlling the down man. A man alone covering a figure is not tied:
     he owns the whole room, the figure stays in it while he searches, and nobody else can. */
  const busy=(v     )=>!!v&&(C.cover&&C.cover.by===v.id&&!alone||C.control&&C.control.by===v.id);
  const done=Q.searched||(Q.searched=[]);
  if(RC.clear&&!downs.length)clear=true;
  /* A searcher taken since for a figure (covering him, controlling the down man) hands the search back. */
  if(Q.deadSpot&&busy(entry.find((u     )=>u.id===Q.deadMan))){Q.deadSpot=null;Q.deadAt=null;Q.deadArrived=null;}
  if(Q.deadSpot){const mv=entry.find((u     )=>u.id===Q.deadMan);
   /* A spot he has not set off for in FP.searchMax [E] (no way to it, or he was taken by a fight) is given up, and said
      (M12); a man still walking to the far end of a long hall is not late. */
   const late=Q.deadArrived==null&&!Q.deadMoved&&Q.deadAt!=null&&now-Q.deadAt>FP.searchMax;
   if(late&&mv){this.cqbEmit?.('cqb:stall',T.id,{why:'search spot not reached',t:Math.round(now*10)/10});this.cqbTeamLog?.(T,Q,'stall',{why:'search spot not reached'});}
   /* There he stops and looks into the pocket (or feels into it, in the dark): the place is searched from, and he stays
      on it until the leader's next decision. A man who has set off and is stopped short of it, no nearer than a moment
      ago (the furniture in the way), searches from as near as he can get, the same. */
   if(mv&&Q.deadArrived==null){
    const dd=dist(mv,Q.deadSpot),sp=speedOf(mv);
    if(sp>.3)Q.deadMoved=true;
    const short=Q.deadMoved&&sp<FP.searchStill&&Q.deadDist!=null&&dd>=Q.deadDist-.02;
    Q.deadDist=dd;
    if(dd<.6&&sp<FP.searchStill||short){Q.deadArrived=now;done.push({x:Q.deadSpot.x,y:Q.deadSpot.y});}
   }
   if(!mv||late){if(late)done.push({x:Q.deadSpot.x,y:Q.deadSpot.y});Q.deadSpot=null;Q.deadAt=null;Q.deadArrived=null;}
  }
  const L=inside.find((u     )=>u.id===T.leader)||inside[0];
  const still=(u     )=>!(u.path&&u.path.length)&&speedOf(u)<.2;
  const settled=!clear&&!!L&&inside.every((u     )=>busy(u)||C.onPointAt[u.id]!=null||C.noPoint[u.id]!=null||still(u))&&(!Q.deadSpot||Q.deadArrived!=null);
  const unheld=(RC.openings||[]).filter((o     )=>o&&o.held===false);
  if(!settled)Q.raceT=now;
  else if(leaderDecided(this,Q,L,1+(RC.pockets||[]).length+unheld.length,now)){
   Q.roomRace=null;
   const W=this.cqbWeights?this.cqbWeights(L):null,tol=clamp(+((W||S.cqbDrilledWeights||{}).tolerance)||.02,0,1);
   const left=+RC.leftShare||0,blocked=people||downs.length>0||!!C.control;
   /* Whether looking still pays: a new best (by FP.gain of the room's danger) within his last FP.lookPatience decisions, for
      the danger left and for the danger in sight not yet seen. Counted in his own decisions, not seconds. */
   const unl=+RC.unlooked||0;
   if(Q.bestLeft==null||left<Q.bestLeft-FP.gain){Q.bestLeft=left;Q.leftIdle=0;}else Q.leftIdle=(Q.leftIdle||0)+1;
   if(Q.bestUnl==null||unl<Q.bestUnl-FP.gain){Q.bestUnl=unl;Q.unlIdle=0;}else Q.unlIdle=(Q.unlIdle||0)+1;
   const gaining=Q.leftIdle<FP.lookPatience,eyes=Q.unlIdle<FP.lookPatience;
   Q.deadSpot=null;Q.deadAt=null;Q.deadArrived=null;
   let act=null;
   /* 1. His reading: what is left is within what he will accept. */
   if(!blocked&&!unheld.length&&left<=tol)act='call';
   /* ...else first the room as it can be seen from where they stand: while more of the danger they have a line to is
      still unseen (SEE's `unlooked`) than he would accept, and their eyes are still taking it in, they are the remedy,
      not a search and not a call (dominate, then search). A drilled man looks until almost all of it is seen; an
      untrained one goes poking about first. */
   else if(unl>tol&&eyes)act='look';
   /* 2. The next pocket worth a look, the worst first. A place already searched from is not offered again (SEE gives the
      next best, or a place to feel into it from), and never past a doorway onto rooms nobody has cleared: a spot whose
      way from him crosses in front of one, with a line from beyond it, is set aside (6.3.4's own rule; the merge found
      the corridor searched to its far end past four uncleared doors). It is taken when those rooms have been. */
   if(!act&&this.searchSpot&&!this.searchSpot.cqbStub){
    const ss=this.searchSpot(T,b,r,{all:true,exclude:done}),list0=Array.isArray(ss)?ss:ss?[ss]:[];
    /* The worst first; among pockets about as bad as the worst left (FP.searchNear of it), the nearest to the man who
       has just searched (else the leader): a sweep, not a zig-zag down a long hall. */
    const prev=Q.deadMan!=null?inside.find((u     )=>u.id===Q.deadMan&&!busy(u))||null:null,ref=prev||L;
    const top=list0.reduce((m,q)=>Math.max(m,q&&q.pocket?q.pocket.danger:0),0),near=(q     )=>!!(q&&q.pocket&&q.pocket.danger>=FP.searchNear*top);
    const list=list0.slice().sort((a,c)=>(near(a)?0:1)-(near(c)?0:1)||(near(a)&&near(c)?dist(ref,a.spot||a)-dist(ref,c.spot||c):0));
    const thr=(read.threats||[]).filter((t     )=>!t.ext||this.sectionPicture(sec.key).some((rep     )=>now-rep.time<25&&Math.hypot(rep.x-t.x,rep.y-t.y)<12));
    for(const s0 of list){
     const spot=s0&&(s0.spot||s0);if(!spot||spot.x==null)continue;
     if(done.some((q     )=>Math.hypot(q.x-spot.x,q.y-spot.y)<1))continue;
     if(this.blocked&&this.blocked(spot.x,spot.y,.3))continue;          // nowhere a man can stand
     /* A man covering a figure or controlling the down man is not free to search; the nearest free man inside goes. */
     const m0=s0.man!=null?(typeof s0.man==='object'?s0.man:entry.find((u     )=>u.id===s0.man)):s0.manId!=null?entry.find((u     )=>u.id===s0.manId):null;
     let man=(busy(m0)?null:m0)||inside.filter((v     )=>!busy(v)).reduce((a     ,v     )=>a&&dist(a,spot)<dist(v,spot)?a:v,null);
     /* ...and the man who has just searched goes on to the next if he is nearer it, rather than walking back to his point
        while another walks the length of the room (SEE's choice keeps a man's own watch; his is a search spot, not his
        point). */
     if(prev&&(!man||dist(prev,spot)<dist(man,spot)))man=prev;
     if(!man)continue;
     if(exposedTo(this,thr,man,spot)){Q.pastDoors=true;continue;}
     Q.deadSpot={x:spot.x,y:spot.y};Q.deadMan=man.id;Q.deadAt=now;Q.deadMoved=false;Q.deadDist=null;Q.deadFace=s0.pocket?{x:s0.pocket.x,y:s0.pocket.y}:null;
     act='search';break;
    }
   }
   /* 3. An opening onto a room nobody has cleared that nobody holds: the free man nearest it with a line to it is put on
      it from his point ("cover the far doors and windows"), once an opening. */
   if(!act&&unheld.length){
    const posts=Q.holdOpen||(Q.holdOpen={}),tried=Q.postTried||(Q.postTried=[]);
    for(const o of unheld){
     if(tried.some((q     )=>Math.abs(q.x-o.x)<.01&&Math.abs(q.y-o.y)<.01))continue;
     tried.push({x:o.x,y:o.y});
     const q=this.floorIn?this.floorIn(r,{x:o.x,y:o.y}):o;
     const free=inside.filter((v     )=>!busy(v)&&!posts[v.id]&&!this.ray({x:v.x,y:v.y,z:1.5},{x:q.x,y:q.y,z:1.2}));
     const man=free.reduce((a     ,v     )=>a&&dist(a,q)<=dist(v,q)?a:v,null);
     if(man){posts[man.id]={x:q.x,y:q.y};act='post';break;}
    }
   }
   /* 4. His eyes still gaining on what is left: another look before he decides again. */
   if(!act&&gaining)act='look';
   if(!act&&!blocked)act='hold';
   if(act==='call'){clear=true;Q.calledOn='his reading';}
   else if(act==='hold'){
    const why=Q.pastDoors?'what is left lies past doorways onto rooms nobody has cleared':unheld.length?'an opening onto a room nobody has cleared that nobody can hold':
     'nothing left to search from, '+Math.round(100*left)+'% of the danger left against his '+Math.round(100*tol)+'%';
    this.cqbEmit?.('cqb:stall',T.id,{why:'room held, not cleared: '+why,t:Math.round(now*10)/10});
    this.cqbTeamLog?.(T,Q,'stall',{why:'room held, not cleared: '+why});
    const plan0=this.planOf(b);
    (Q.held||(Q.held=new Map())).set(r.id,{t:now,why,n:plan0.rooms.filter((q     )=>this.roomCleared(sec.team,b,q)).length});
    if(this.coverMark&&!this.coverMark.cqbStub)this.coverMark(T,b,r,'held');
    roomReset(Q);for(const u of entry)u._vCap=null;
    /* The next door from the room it holds (cqb-team.js knows held rooms); without the house order, held up. */
    Q.phase=part('house')?'pick':'stalled';Q.since=now;
    return false;
   }
  }
  /* The backstop only says so: a room still not clear FP.clearMax [E] into the look, with what it waits on (M12). */
  if(!clear&&!Q.stallSaid&&now-Q.since>FP.clearMax){Q.stallSaid=true;
   this.cqbEmit?.('cqb:stall',T.id,{why:'room not clear: '+(RC.why||'?'),t:Math.round(now*10)/10});
   this.cqbTeamLog?.(T,Q,'stall',{why:'room not clear: '+(RC.why||'?')});}
 }else{
  const podAt=(u     ,i     )=>Q.deadSpot&&u.id===Q.deadMan?Q.deadSpot:podOf(i);
  const still=(u     )=>!(u.path&&u.path.length)&&((u._vx||0)*(u._vx||0)+(u._vy||0)*(u._vy||0))<.04;
  const onIt=(u     ,i     )=>{const p=podAt(u,i),dd=dist(u,p);return dd<.45||dd<1.1&&((u._vx||0)*(u._vx||0)+(u._vy||0)*(u._vy||0))<.09;};
  const placed=entry.every((u     ,i     )=>C.holdOut[u.id]!=null||C.noPoint[u.id]!=null||C.control&&C.control.by===u.id||onIt(u,i)||now-Q.since>6&&still(u));
  if(placed||now-Q.since>12)Q.quietSince??=now;
  const eye=inside.reduce((s     ,u     )=>s+(this.skill?this.skill(u,'fieldcraft'):.5),0)/Math.max(1,inside.length);
  const hold=clamp((CQC.look[0]+(r.area||30)/(Math.max(1,inside.length)*CQC.areaPerMan))*(1.35-.7*eye),CQC.look[0],CQC.look[1]);
  const mover=Q.deadMan!=null?entry.find((u     )=>u.id===Q.deadMan):null;
  if(mover&&Q.deadSpot&&dist(mover,Q.deadSpot)>1.2)Q.quietSince=null;
  const done=Q.quietSince!=null&&now-Q.quietSince>=hold&&inside.length>0;
  if(done&&!Q.deadChecked){
   Q.deadChecked=true;
   const dead=this.deadSpace(inside,r);
   const RMt=read.threats||X.RM.threats||[];
   const threatsNow=SECTORS?RMt.filter((t     )=>!t.ext||this.sectionPicture(sec.key).some((rep     )=>now-rep.time<25&&Math.hypot(rep.x-t.x,rep.y-t.y)<12&&!this.buildingWith(rep,.2))):RMt;
   const exposed=dead&&threatsNow.some((t     )=>{
    const a=dead.man,b2=dead.spot,n=Math.max(1,Math.ceil(dist(a,b2)/.5));
    for(let k=0;k<=n;k++){const p={x:a.x+(b2.x-a.x)*k/n,y:a.y+(b2.y-a.y)*k/n},dx=p.x-t.x,dy=p.y-t.y,dd=Math.hypot(dx,dy)||1;
     if(dd<7&&(dx*t.nx+dy*t.ny)/dd>.55&&!this.ray({x:t.x-t.nx*.6,y:t.y-t.ny*.6,z:1.5},{x:p.x,y:p.y,z:1.3}))return true;}
    return false;
   });
   if(dead&&!exposed){Q.deadSpot=dead.spot;Q.deadMan=dead.man.id;Q.quietSince=null;return false;}
  }
  clear=done&&!downs.length&&!C.control;
 }
 if(clear){
  this.markCleared(sec.team,b,r,true);
  if(Q.held)Q.held.delete(r.id);
  /* ...and SEE's building picture has it, called on the predicate or on his reading (D3). */
  if(RC&&this.coverMark&&!this.coverMark.cqbStub)this.coverMark(T,b,r,'clear');
  if(this.cqbPractise&&!this.cqbPractise.cqbStub)for(const u of inside)this.cqbPractise(u,['funnel','corner','wall','muzzle','deadspace','stack','heels','opposite','sectors','size','calls'],.7,true);
  const caller=inside.find((u     )=>u.id===T.leader)||inside[0]||entry[0];
  this.shout?.(sec,caller,'ROOM CLEAR!','priority');
  this.cqbTeamLog?.(T,Q,'call','ROOM CLEAR');
  this.cqbEmit?.('cqb:room-clear',T.id,{b:b.id,r:r.id,t:Math.round(now*10)/10,on:Q.calledOn||(RC?'sight':'look')});
  Q.phase='pick';Q.since=now;roomReset(Q);
  for(const u of entry)u._vCap=null;
 }
 return false;
};

/* ---- one point chooser (§5.7): SEE's scoring when its file is in ------------------------------------------------
   Candidates are the read's points on his side and a lattice of places 0.5-1 m off the walls of his half, out of the
   funnel and 1.1 m from every point already taken. Each is scored by SEE's P.coverScore: the danger newly covered (gain),
   less the exposure on the way and at the point, the time to get there, and the crossing of an earlier man's point or
   sector [weights E]. Chosen once, when he goes; with coverage off (or before SEE's file is in), the read's point. */
FP.point={time:.1,cross:1,exposure:1,lattice:.75,off:[.5,1]};
/* The room (D3): clearMax only times the stall that is said, never a call [E]; searchMax gives up a spot he cannot reach
   [E]; searchNear, how bad a pocket must be against the worst left to be swept in order of the way [E]; searchStill,
   the speed under which he is stopped at it; gain, what his eyes must take off the danger left (a share
   of the room's) for looking to be paying, and lookPatience, in how many of his own decisions [E: about two fixations];
   post, the arc of a man put on a doorway. */
FP.clearMax=20;FP.searchMax=12;FP.searchNear=.5;FP.searchStill=.15;FP.gain=.005;FP.lookPatience=3;FP.post={arc:.35};
P.cqbPointFor=function(X     ,C     ,u     ,i     ,entry     ,pod     ,read     ){
 if(!(this.coverScore&&!this.coverScore.cqbStub))return null;
 const P0=C.point||(C.point={});
 if(P0[u.id]!==undefined)return P0[u.id];
 const {b,r,d,F,T}=X,side=C.side[u.id]||1,half=(d.w||1.2)/2,W=FP.point;
 const along=(p     )=>(p.x-d.x)*F.tx+(p.y-d.y)*F.ty,deep=(p     )=>(p.x-d.x)*F.nx+(p.y-d.y)*F.ny;
 const taken=entry.slice(0,i).map((v     )=>P0[v.id]||null).filter(Boolean);
 const ok=(p     )=>!(Math.abs(along(p))<half+.35&&deep(p)<2)&&!taken.some((q     )=>Math.hypot(q.x-p.x,q.y-p.y)<1.1)&&!this.blocked(p.x,p.y,.3);
 const cands=[];
 for(const q of read.pods)if(Math.sign(along(q))===side&&ok(q))cands.push({x:q.x,y:q.y,pod:q});
 for(let x=r.x0+W.off[0];x<=r.x1-W.off[0];x+=W.lattice)for(let y=r.y0+W.off[0];y<=r.y1-W.off[0];y+=W.lattice){
  const wall=Math.min(x-r.x0,r.x1-x,y-r.y0,r.y1-y);if(wall>W.off[1])continue;
  const q={x,y};if(Math.sign(along(q))!==side&&Math.abs(along(q))>.3)continue;
  if(ok(q))cands.push(q);
 }
 if(!cands.length){P0[u.id]=null;return null;}
 const sc=this.coverScore(T,b,r,cands,{door:d,taken:taken.map((q     )=>({x:q.x,y:q.y,sector:q.sector||null})),from:{x:u.x,y:u.y},speed:1.3,
  half:{c:CinderDMath.atan2(F.ny+F.ty*side*.7,F.nx+F.tx*side*.7),w:1.2}});
 if(!sc||!sc.length){P0[u.id]=null;return null;}
 let best=null,bs=-Infinity;
 for(let k=0;k<sc.length;k++){const q=sc[k];if(!q)continue;const v=(q.gain||0)-W.exposure*(q.exposure||0)-W.time*(q.time||0)-W.cross*(q.cross||0);if(v>bs){bs=v;best={q,c:cands[k]};}}
 if(!best){P0[u.id]=null;return null;}
 const c     =best.c,base=c.pod||pod;
 /* His way in and his corner stay the read's for his side; his place and the part he looks over are the chosen point's. */
 const pt={x:c.x,y:c.y,via:base.via,corner:base.corner,face:base.face,arc:base.arc,side};
 P0[u.id]=pt;
 return pt;
};

/* ---- halts out of doorways (§7.10) ------------------------------------------------------------------------------
   Where a man told to halt at `at` stops: beside a doorway, not in it, on the same side of it. FORCES' invocation sites
   (the police and outbreak halts) call it; the contract's off answer is `at` itself. */
P.cqbHaltSpot=function(u     ,at     ,b     ){
 if(!part('team')||!at)return at;
 const near=[];
 for(const bb of b?[b]:this.buildings||[]){
  if(!bb||Math.abs(at.x-bb.x)>bb.w/2+3||Math.abs(at.y-bb.y)>bb.d/2+3)continue;
  const plan=this.planOf(bb);if(!plan)continue;
  for(const d of plan.doors)if(Math.abs(at.x-d.x)<2.5&&Math.abs(at.y-d.y)<2.5)near.push(d);
 }
 for(const d of near){
  const half=(d.w||1.2)/2,tx=d.axis==='v'?0:1,ty=d.axis==='v'?1:0,nx=ty,ny=tx;
  const along=(at.x-d.x)*tx+(at.y-d.y)*ty,deep=(at.x-d.x)*nx+(at.y-d.y)*ny;
  if(Math.abs(along)>=half+.35||Math.abs(deep)>=1.6)continue;
  const sgn=Math.sign(deep)||1,side=Math.sign(along)||(u&&u.id%2?1:-1);
  for(const s of [side,-side]){
   const q={x:d.x+tx*s*(half+.55)+nx*sgn*.6,y:d.y+ty*s*(half+.55)+ny*sgn*.6};
   if(!this.blocked(q.x,q.y,.27))return q;
  }
 }
 return at;
};

/* ---- the aim that never finishes (§5.6) ------------------------------------------------------------------------- */
/* Whether `v` is about to fire on `u`: his weapon is laid on him, or he has just fired with his trunk on him. */
function onMe(sim     ,v     ,u     ){
 if(!v||!u)return false;
 if(v.aimTarget===u.id)return true;
 if(sim.time-(v.shotAt??-99)<1){const b=CinderDMath.atan2(u.y-v.y,u.x-v.x);return Math.abs(wrapA(b-(v.facing??v.angle??0)))<.3;}
 return false;
}
const baseSelect=P.selectTarget;
P.selectTarget=function(u     ,visible     ){
 const pick=baseSelect?baseSelect.call(this,u,visible):visible[0];
 if(!part('aim')||!pick||u.aimTarget==null)return pick;
 if(pick.id===u.aimTarget){
  /* Staying on him, unless another man is laid on him and this one is not: that man is the one about to fire. */
  if(onMe(this,pick,u))return pick;
  let threat=null;
  for(const v of visible)if(v&&v!==pick&&v.alive&&!v.incapacitated&&onMe(this,v,u)&&(!threat||Math.hypot(v.x-u.x,v.y-u.y)<Math.hypot(threat.x-u.x,threat.y-u.y)))threat=v;
  if(threat&&(!baseSelect||baseSelect.call(this,u,[threat])===threat))return threat;
  return pick;
 }
 const cur=visible.find((v     )=>v&&v.id===u.aimTarget);
 if(!cur||!cur.alive||cur.incapacitated||cur.surrendered||cur.pw)return pick;
 /* A man laid on him wins at once, unless the one he is on is laid on him too. */
 if(onMe(this,pick,u)&&!onMe(this,cur,u))return pick;
 /* The one he is on must still be one the rules let him shoot (a no-shoot figure, a man who has given up). */
 if(baseSelect&&baseSelect.call(this,u,[cur])!==cur)return pick;
 /* What finishing costs against what starting again costs: the HELD rule's own arithmetic (weapons.js). */
 const left=Math.max(0,(u.aimReady||0)-this.time);
 const w=this.ensureWeapon(u),H=u.aimPoint&&this.time-u.aimPoint.t<4?u.aimPoint:null;
 const off=H?Math.hypot(pick.x-H.x,pick.y-H.y):Infinity;
 const swing=off>=4?1:0;
 const fresh=(this.aimTime?this.aimTime(u,pick,w,dist(u,pick)):w.aim)*(1+(u.suppression||0))*(this.handlingFactor?.(u)||1)*swing;
 return left<=fresh?cur:pick;
};
/* Who is really aiming: the weapon's own shoot puts the label up each step it is still aiming. */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ,...rest       ){
 const r=baseShoot.call(this,u,target,...rest);
 if(u&&u.intent===ACQ&&part('aim'))u._aimAskAt=this.time;
 return r;
};
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 baseThink.call(this,u);
 if(!u||!u.alive||!part('aim'))return;
 const now=this.time,A=u.aimPoint,L=FP.aimLay;
 /* Laid on where he went: the target he was on is out of his sight, nobody else is in it, and his weapon is still on
    the place (his trunk within the held angle of it). The sight picture is kept, up to the vigilance limit. */
 const seen=u.seen&&u.seen.length;
 if(A&&!seen&&typeof A.id==='number'&&now-A.t<4){
  const from=u._layFrom&&u._layFrom.id===A.id?u._layFrom:(u._layFrom={id:A.id,t:A.t});
  const b=CinderDMath.atan2(A.y-u.y,A.x-u.x),on=Math.abs(wrapA(b-(u.facing??u.angle??0)))<L.on;
  if(on&&now-from.t<L.hold){A.t=now;u.intent='Covering where he went';u._aimAskAt=-99;return;}
 }else if(seen)u._layFrom=null;
 /* The label: nobody is aiming any more. */
 if(u.intent===ACQ&&now-(u._aimAskAt??-99)>.3)u.intent=u.slot&&u.slot.why||(u.aimTarget==null?'Watching his front':'Weapon up, waiting for a shot');
};
if(S.soldierShape)S.soldierShape.fields.push('cqbControl');
})();
