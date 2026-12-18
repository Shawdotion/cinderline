/* GENERATED from src/melee-contact.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The race (melee.md §4.1, §4.5-§4.8, §15.3 C2; MELEE-M1A-REVISED.md items 1, 3). Owner: C. Under S.meleeModel.

   M1a: men against the infected. A man in reach of one of them who means to hit it (the near-scan melee.js already
   makes, or a mind's rung, through P.meleeEngage) strikes with what he holds; one of them reaching for him is answered
   (grapple.js). Nothing here rolls an outcome. Each blow is a plan computed for this man and this object (body.js's
   P.bodyIntent when the Motor's subset is in; melee-arms.js's P.meleeDerive otherwise, the same physics): it starts
   after his own premotor time, arrives at an exact time with a speed and a mass behind it, and lands where the striking
   point is then — off his aim by an error that grows with its speed and shrinks with his skill (Harris & Wolpert 1998),
   on a body that may have walked on, glancing at an angle off the surface — and then the wound is the mechanism's:
   - AN EDGE spends its energy against what it meets: the clothing, the skin and fat, the muscle, the bone, at a cost
     per metre that the edge's sharpness, its included angle and how true it was held set (a slash is drawn along the
     skin, so little of its energy goes into depth; a chop drives in). So a leather sleeve stops a kitchen knife's slash
     that opens a bare forearm to the tendons, denim lets part of it through, and a fire axe goes through the skull.
   - A POINT goes in on little energy (the skin, then about 120 N along the track), until it meets bone it cannot pass
     or its guard; through the orbit, whose roof is a millimetre of bone, a knife reaches the brain.
   - A BLOW is a force, F = v·√(μ·k) (μ the reduced mass, k the stiffness of what is struck with the scalp in series):
     bones break above their own force (the skull by the impactor's size, Allsop; the forearm unbraced and braced,
     Begeman), and a broken skull over the brain is destroyed only by concentrated energy (melee.md D4, EST).
   - An axe whose wedge stops in bone sticks; a wall-hanger whose welded tang meets more bending moment than it holds
     snaps (a real katana's does not); a golf club's shaft bends.
   The infected take it through P.zStrike (the seam Stage 2 left empty; zbody.js's parts, bones and brain rule; FICTION:
   no pain, no knockout); men through seam 1 (P.woundWith: the site, side, bone and vessel this decided).

   Pairs live in a registry and advance in continuous time: every event (contact, the reach, a read, a weapon freed) has
   its exact time, and the events due inside a step are handled in time order at their own times (one heap for the
   battle, so a brawl's pairs keep one order); the step only moves bodies and runs minds. A man's own dice only
   (S.livingDice(seed ^ MELEE_SALT, his id, his own counter)); the battle's stream is never drawn.

   Off (S.meleeModel.on false) every wrapper passes through and nothing is made: the 6.3.4 exchange runs to the bit.

   THE CONTRACT:
   pair = {id, a, b (entity ids: a man's unit id; an infected row's S.Z_BASE + zid), why ('zReach'|'contact'|'near'|
           'grip'|'engage'|'quiet'|'help'), opened (t), measure ('out'|'long'|'striking'|'close'|'bound'), heap (the
           battle's S.EventHeap of melee events {t, kind ('contact'|'ready'|'read'|'reach'|'free'|...), a: the pair's id,
           b: the payload}), plans {[id]: plan}, grips [grip ids], want {[id]: true: he means to strike the other},
           scene (melee-log's scene id) | null, closed (t) | null}
   P.meleePairs() -> [pair]        the open pairs of this battle ([] while the model is off)
   P.meleeEngage(a, b, why) -> pair | null
   P.meleeSceneOf(u) -> scene id | null
   P.meleeWound(key, tech, hit, part, cover, opts) -> res   the mechanism (pure but for the struck one's own dice):
                                   hit {E, v, mu, cosT, edgeErr, along}; res {mech, part, region, side, E, En, F, depth,
                                   coverStopped, bone, boneName, brain, vessel, tendon, organ, severed, stuck, snapped,
                                   bent, Mtang}
   P.meleeWoundMan(u, res, by, key) the wound into the men's chain through seam 1
   P.woundWith(u, ctx, region, severity, cause, energy, owner)   SEAM 1's caller (unchanged from hands-0)
   P.mcAnswerReach(u, h, t0, tContact, n, telegraph) -> answer | null   his answer to one of them reaching for him
                                   (grapple.js calls it from P.zReach); u._mf.answer = {to, n, kind ('cover'|'back'|
                                   'aside'|'block'|'strike'), at (t it is in place), hands, side}
   P.mcSeeing(u, v) -> 0..1        what his eyes give him of v: the light on it × where it is in his field of view
   The infected take their wounds through P.zStrike(h, part, J, res, by) (filled here; z-store.js's empty seam off).
   Hooks for the minds (melee-mind.js, M): S.meleeRungs 'aim' (u, {target, key, tech}) -> part; 'strike' (u, {target,
   key}) -> false to hold a blow. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim,P=S.prototype;
const DM=()=>root.CinderDMath;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const MM=S.meleeModel||(S.meleeModel={on:true});
const on=()=>MM.on===true;
const SU=S.speedUpkeep||(S.speedUpkeep={on:true});
const OBJ=S.meleeObjects||{};
const MELEE_SALT=0x6d33c1a5;

/* ---- the numbers (EST unless cited; melee.md §4.3-§4.8, §13) ------------------------------------------------------- */
const C=MM.contact=Object.assign(MM.contact||{},{
 scanEvery:.25,                // s: the near-scan's call keeps a pair he means to fight fresh this often
 forget:2.5,leave:6,           // s without a reason to stay, m apart: the pair closes
 slack:.08,                    // m: a blow still meets a body this far past its reach (the body's own breadth)
 depth:.14,                    // m: from a standing man's middle to his front (his chest's box, below): a reach is measured to his front
 touch:.03,                    // m: the striking point meets a body this far outside its box (a bat's barrel, a fist, an axe's cheek: EST)
 sweep:[.08,.08],sweepDt:.004, // s before and after the planned contact the striking point's path is followed; s between its samples
 /* (Cold steel 7.392) followed from its launch a step at a time, it lands when it meets him (HANDLERS.early): dt the
    step looked ahead (s, the battle's own), back how far each look reaches behind its start (s) so no moment is skipped */
 early:{on:true,dt:1/60,back:.004},
 /* (Cold steel 7.392) the blood an edge leaves on itself: edge, m of it beyond the cut's own depth (EST: a hand's breadth) */
 wet:{edge:.06},
 cutsKept:16,                  // where a blade went into one of the infected: the most kept, the oldest let go
 fine:.1,                      // rad: the sd of the angle off the surface finer than the body's boxes resolve (the skull's curve, hair; EST)
 haftArea:20,                  // cm²: a haft or a handle striking (EST: a 3 cm bar laid across a curved skull meets it along 10-15 cm, 1.5-2 cm wide)
 lat:{base:.20,skill:.10,fear:.06},           // premotor time (body.js's rule, 61-body §2.5)
 /* his judgment of when it arrives (6.4.1): an error on the time to contact, as a share of it, sd .45 for a man who never
    fought down to .05 for an expert (EST; Lee 1976's tau: everyone sees it coming, training makes it exact), drawn once
    as it comes in and kept until he strikes */
 judge:{sd0:.05,sd:.45},
 readyAt:1.6,                  // m outside his reach at which he raises what he swings and holds it (EST: a second of a walker's approach)
 neckSoft:3,                   // the force to break the neck's column from the front, over the spine's own (EST)
 aimIn:.09,                    // m: a swing's head is laid on the near face of the part (about half a head: EST)
 standIn:.1,measure:4,comingOn:.3,brake:4,   // m/s: one closing on him faster than this he lets come; m/s²: a man stopping (EST)
       // m: he stops this far inside his reach, and walks the last this far outside it (EST)
 readyT:1.2,                  // s: or as far out as it comes in this long (the wind-up and a little more)
 windK:1.2,
 readyMass:1.5,                // kg: what is this heavy has a wind-up worth making before it comes (the axes, a sledge, a Halligan, a spade)
 err:{base:.02,v:.012,fear:.5},               // endpoint sd = base + v·speed·(1.15 − skill)·(1 + fear·.5) m (melee.md §4.7)
 vSd:.12,                      // sd of the delivered speed about his own (§4.7: 10-15 %, footing and how hard he means it)
 glance:{base:.25,skill:.35,fear:.2},         // sd (rad) of the angle off the surface's normal
 edgeSd:{base:.35,skill:.28,fear:.6},         // sd (rad) of the edge's alignment (body.js's figures)
 flat:.87,                     // rad: an edge this far off true strikes with the flat
 rest:.2,                      // restitution of a blow (§4.8)
 /* what each part weighs, as a body struck (§4.3: head 5, trunk 30, forearm 1.6, hand 0.6; the rest EST) */
 mass:{brain:5,eye:5,face:5,jaw:5,neck:5,cspine:5,trunk:30,spine:30,pelvis:30,humerus:2.5,forearm:1.6,hand:.6,femur:10,knee:4,tibia:4},
 groundK:4,                    // a head on the ground is braced by it: its mass as struck, times this
 /* cutting: tissue's wedge resistance for a sharp edge driven square (melee.md §4.8: a heavy edge cleaves while it has
    energy, about 400 N through tissue and 600 N more through bone); the skull's vault EST 4,000 N (thick, curved); a
    slash is drawn along the skin and puts only this share of its energy into depth (so melee.md's 2,500 N for a
    slash), a chop most of it */
 R0:400,Rbone:1000,Rskull:4000,Rbrain:150,slashShare:.25,chopShare:.85,
 /* a point: the skin (Knight 1975: about 50 N for a sharp knife, over a centimetre), then about 120 N along the track */
 skinJ:.6,Rpoint:120,
 /* clothing against an edge (J to part it, before the edge factor) and against a point: a cotton sleeve nothing, denim a
    few joules ("partly"), leather about twenty (a jacket stops a slash), an aramid sleeve forty and more; a vest's panel
    takes a point's 12 J (melee.md §4.8: spikes and edges part its weave), a plate stops it */
 coverCut:{bare:0,sleeve:1,jacket:6,leather:20,aramid:45,panel:60,plate:1e9},
 coverStab:{bare:0,sleeve:.5,jacket:2,leather:6,aramid:15,panel:12,plate:1e9},
 /* blows: the skull with a small impactor 1,800 N/mm and with a plate 4,200 (Allsop), in series with the scalp (EST
    1,000 N/mm); the face and jaw EST 800; a limb 1,000; the trunk 200; a fist's soft face on a face 175, on a forearm 80 */
 kHead:[1.8e6,4.2e6],kScalp:1.0e6,kFace:.8e6,kNeck:.3e6,kLimb:1.0e6,kTrunk:.2e6,kFistFace:.175e6,kFistLimb:.08e6,
 /* the bare fist's own soft face, 224 N/mm (what the face's 175 implies in series with the face's 800), is in series on
    the trunk and the neck too (6.4.1: it was left out there, and body punches came in a third too hard) */
 kFist:.224e6,
 kPlate:3e6,                   // (Blows 7.80) N/m: a frame's plate and its mounting struck by a hard thing (EST)
 /* the trunk under a blow (6.4.1): what lies inside is hurt by how far the wall is pushed in, the compression criterion
    (Kroell 1974; Viano & Lau 1988: serious injury inside, AIS 3+, at about a third of the chest's depth), not by the
    rib that broke there; the break is the injury model's own record, its pain and its count. Depth 0.23 m (EST, a man's
    chest front to back); a bruise .03; serious inside about 1 on the wound model's scale; .04 for each rib broken (the
    vital, beside the break's own pain); a rib every 2.5 cm under the contact (EST, a rib and its space) */
 trunkBlow:{depth:.23,c50:.34,cs:.04,bruise:.03,inner:1,rib:.04,pitch:2.5},
 /* bones' forces (Allsop: the skull 5 kN small impactor, 12.5 kN large; Begeman: the forearm 1.37 kN braced, about 2.9
    kN free, melee.md §4.8; the rest EST) */
 Fb:{skull:[5000,12500],jaw:1800,maxilla:2000,'orbital roof':800,vertebra:3000,ribs:2500,humerus:3500,forearm:2900,forearmBraced:1370,
  hand:1500,femur:6000,knee:4000,tibia:4500,pelvis:5000},
 /* the brain of one of them under a blow (FICTION; melee.md §4.8 and §12 D4, EST): it is destroyed only through a
    broken skull, by concentrated energy (a small impactor and 120 J; a skull already broken 40 J small, 150 J large;
    any 220 J; a head on the ground 80 J) */
 brainBlunt:{small:10,E:120,brokenSmall:40,brokenLarge:150,any:220,ground:80},
 brainDepth:.02,               // m into the brain past the bone: a blade or point there ends one of them (zbody.js's rule)
 /* sticking and snapping */
 stickWedge:.1,                // m: a heavy edge that stops within this of a bone it entered is held by it
 free:{base:.5,weak:.6,corpse:.8},            // s to wrench it out: base + weak·(1 − strength) (+ corpse: a foot on it)
 into:{blunt:.06,cut:.1,stab:.12},             // s: (Cold steel 7.392) a landed blow held where it came to rest in him, then back (melee-men.ts N.stop's)
 tangShare:.5,                 // of the wrists' torque driven through the blow into the tang (the hands keep on)
 ceiling:2.44,                 // m: a room's ceiling (8 ft, the American house; EST for the town's rooms)
 arcRays:5,                    // the arc check: five samples of the chamber (§4.3)
 stats:{pairs:0,plans:0,contacts:0,misses:0,landed:0,killed:0,stuck:0,snapped:0,bent:0,glanced:0,shortArcs:0,events:0,early:0}
});

/* ---- dice: a man's own (and a row's: a handle is permanent) ------------------------------------------------------- */
P.mcRand=function(u     ){
 u._mcN=(u._mcN|0)+1;
 return S.livingDice((this.diceSeed>>>0)^MELEE_SALT,typeof u.id==='number'?u.id:0,u._mcN);
};
P.mcGauss=function(u     ){const D=DM(),a=Math.max(1e-12,this.mcRand(u)),b=this.mcRand(u);return Math.sqrt(-2*D.ln(a))*D.cos(6.283185307179586*b);};

const ent=(sim     ,id     )=>id==null?null:sim.entity?sim.entity(id):sim.units[id];
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved);
const d2=(a     ,b     )=>{const x=a.x-b.x,y=a.y-b.y;return Math.sqrt(x*x+y*y);};
function fightOf(u     ){return u._mf||(u._mf={busyUntil:0,plan:null,stuck:null,answer:null,n:0,openKey:undefined,openR:0,openOld:0});}   // open*: meleeReadyScan's
P.meleeFight=function(u     ){return u?fightOf(u):null;};

/* ---- the registry ----------------------------------------------------------------------------------------------- */
const HANDLERS=S.meleeEventKinds||(S.meleeEventKinds={});
let hooked=false;
function state(sim     ){
 let s=sim._mc;
 if(!s){s=sim._mc={pairs:new Map(),of:new Map(),heap:new S.EventHeap(),seq:0};}
 return s;
}
P.mcPush=function(t     ,kind     ,pid     ,payload     ){C.stats.events++;return state(this).heap.push(t,kind,pid,payload||null);};
function link(s     ,id     ,pid     ){let l=s.of.get(id);if(!l)s.of.set(id,l=[]);if(!l.includes(pid))l.push(pid);}
function unlink(s     ,id     ,pid     ){const l=s.of.get(id);if(!l)return;const i=l.indexOf(pid);if(i>=0)l.splice(i,1);if(!l.length)s.of.delete(id);}
P.mcPairOf=function(a     ,b     ){
 const s=this._mc;if(!s)return null;
 const l=s.of.get(a);if(!l)return null;
 for(const pid of l){const p=s.pairs.get(pid);if(p&&p.closed==null&&(p.a===b||p.b===b))return p;}
 return null;
};
/* (From life 7.336) whether a man is in a fight that somebody in it means: an open pair of his where either man means to
   strike (it closes when they are apart or a while has passed with no reason to stay: C.leave, C.forget) */
/* (From life 7.336) whether his hands are about to be wanted for a fight: he cannot shoot, and a man of the other side he
   knows of (or one of the infected) is within what he holds can reach and C.readyAt more */
P.mcHandsWanted=function(u     ){
 if(!on()||!u||u.zombie||!u.seen||!u.seen.length||(this.canShoot&&this.canShoot(u)))return false;
 const arm=this.meleeWeapon?this.meleeWeapon(u):null,R=(arm?arm.reach+.35:1)+C.readyAt;
 for(const id of u.seen){
  const v=ent(this,id);
  if(!v||v===u||!alive(v)||!(v.zombie||v.team!==u.team&&!v.civilian&&!v.pw))continue;
  if(Math.abs(v.x-u.x)<R&&Math.abs(v.y-u.y)<R&&d2(u,v)<R)return true;
 }
 return false;
};
P.mcInFight=function(u     ){
 const s=this._mc;if(!s||!u)return false;
 const l=s.of.get(u.id);if(!l)return false;
 for(const pid of l){const p=s.pairs.get(pid);if(p&&p.closed==null&&(p.want[p.a]||p.want[p.b]))return true;}
 return false;
};
P.meleePairs=function(){
 if(!on()||!this._mc)return[];
 const out=[];for(const p of this._mc.pairs.values())if(p.closed==null)out.push(p);return out;
};
P.meleeEngage=function(a     ,b     ,why     ){
 if(!on())return null;
 const A=typeof a==='object'?a:ent(this,a),B=typeof b==='object'?b:ent(this,b);
 if(!A||!B||A===B||!alive(A)||!alive(B))return null;
 const s=state(this);
 let p=this.mcPairOf(A.id,B.id);
 /* a man means to strike what he engages, unless the pair was opened by its reach, a grip or a touch (bookkeeping) */
 const means=!A.zombie&&why!=='zReach'&&why!=='grip'&&why!=='contact';
 /* (From life 7.336) The handset goes down for a fight, as it does for an enemy close by (hands.ts radioDown, fire-pace.ts): a
    man who means to strike, and the man he means to strike. Two duellists made their contact report as they closed and
    fought the whole fight with it on the air: the act held their legs, so neither kept his distance, and a hand at
    the handset is not one that can raise a sword. */
 if(means&&this.radioDown){this.radioDown(A);if(!B.zombie)this.radioDown(B);}
 if(p){p.last=this.time;if(means)p.want[A.id]=true;return p;}
 p={id:++s.seq,a:A.id,b:B.id,why:why||'engage',opened:this.time,measure:'long',heap:s.heap,plans:{},grips:[],want:{},
  scene:null,closed:null,last:this.time,lastD:null,lastT:null,vClose:0};
 if(means)p.want[A.id]=true;
 s.pairs.set(p.id,p);link(s,A.id,p.id);link(s,B.id,p.id);
 C.stats.pairs++;
 if(this.meleeEvent)this.meleeEvent({kind:'engage',a:A.id,b:B.id,why:why||null});
 if(this.meleeSceneOf)p.scene=this.meleeSceneOf(A);
 return p;
};
P.mcClose=function(p     ,why     ){
 const s=this._mc;if(!s||p.closed!=null)return;
 p.closed=this.time;p.why_end=why||null;p.want={};
 unlink(s,p.a,p.id);unlink(s,p.b,p.id);s.pairs.delete(p.id);
};
P.meleeSceneOf=function(u     ){
 const L=this.meleeLog,id=u&&typeof u==='object'?u.id:u;
 return L&&L.of&&L.of[id]!=null?L.of[id]:null;
};

/* ---- the step: events in time order, the grips, the decisions ------------------------------------------------------ */
const baseStep=P.step;
P.step=function(dt     ){
 const r=baseStep.apply(this,arguments);
 if(this._mc&&on()&&!this.result)this.meleeAdvance(dt);
 return r;
};
P.meleeAdvance=function(dt     ){
 const s=this._mc,t=this.time;
 let n=0;
 while(s.heap.size>0&&s.heap.peekTime()<=t+1e-9&&n<20000){
  const e=s.heap.pop();n++;
  const f=HANDLERS[e.kind];
  if(f){const was=this._mcNow;this._mcNow=e.t;try{f.call(this,e);}finally{this._mcNow=was;}}
 }
 if(this.gripStep)this.gripStep(dt);
 for(const p of [...s.pairs.values()])if(p.closed==null)this.mcPairStep(p,dt);
 if(RR.on===true)this.mcReleaseRaises();
};
/* Reckoning 6.7.2 — A RAISE LASTS WHILE ITS REASON DOES (S.raiseReleaseModel). body.js holds a 'ready' raise until a new
   intent ends it, and against the infected nothing ever asked for one: a man who had raised his butt for a walker held it
   up after it was shot, while he fired forty rounds and walked a minute (measured: 263 of 290 raise-seconds after the
   reason had gone). Now, once the one he raised it for is down or past his reach and the slack, or he has fired since he
   raised it, and nothing else of theirs is inside that reach, the arms come down by the body's own recover plan, at his
   own latency. Raises against men (the yard, band against band) are melee-men.js's and are not touched. */
P.mcReleaseRaises=function(){
 const A=this._bodyActive;if(!A||!A.size)return;
 for(const u of A){
  const bp=u._bp,pl=bp&&bp.plan;
  if(!pl||pl.kind!=='ready'||bp.readyFor==null||!u.alive||u.dead)continue;
  const v=ent(this,bp.readyFor);if(v&&!v.zombie)continue;
  const R=(fightOf(u).reach||1)+C.readyAt,fired=(u.shotAt??-99)>pl.t0,gone=!alive(v)||d2(u,v)>R+RR.slack;
  if(!fired&&!gone)continue;
  let near=false;
  if(this.forInfectedNear)this.forInfectedNear(u.x,u.y,R,(z     )=>{if(!near&&z.alive&&!z.dead&&d2(u,z)<=R)near=true;});
  if(near)continue;
  this.bodyIntent(u,'recover',{obj:bp.objKey});
  bp.readyFor=null;u._rrAt=this.time;RR.stats.released++;
 }
};
/* The time an act starts: an event's own time inside its handler, the step's end otherwise. */
P.mcTime=function(){return this._mcNow!=null?this._mcNow:this.time;};

P.mcPairStep=function(p     ,dt     ){
 const t=this.time,A=ent(this,p.a),B=ent(this,p.b);
 if(!alive(A)||!alive(B)){this.mcClose(p,'down');return;}
 const d=d2(A,B);
 /* how fast it closes takes two looks (6.4.1: a blow decided on the first saw it standing still) */
 const firstLook=p.lastD==null;
 if(p.lastD!=null&&t>p.lastT){
  const dt_=t-p.lastT;p.vClose=(p.lastD-d)/dt_;
  /* and whose closing it is: each man's own, which he knows, and the other's, which he must judge (6.4.1) */
  const L=p.lastPos;if(L){p.vIn={};p.vIn[A.id]=(Math.hypot(L.bx-A.x,L.by-A.y)-d)/dt_;p.vIn[B.id]=(Math.hypot(L.ax-B.x,L.ay-B.y)-d)/dt_;}
 }
 p.lastD=d;p.lastT=t;p.lastPos={ax:A.x,ay:A.y,bx:B.x,by:B.y};
 const bound=this.gripsBetween?this.gripsBetween(A.id,B.id):0;
 if(bound)p.last=t;
 if(!bound&&(d>C.leave||t-p.last>C.forget)){this.mcClose(p,d>C.leave?'apart':'over');return;}
 /* who weighs his blow first within a step: the one who opened the pair, always, gave the other the read on every blow and
    won mirror fights two to one from one side (Steel 6.6); now they take it in turn, step by step (S.meleeFairModel) */
 const FM=S.meleeFairModel,swap=!!(FM&&FM.on&&MM.on&&!A.zombie&&!B.zombie&&((p._turn=(p._turn|0)+1)&1));
 for(const [u,v] of swap?[[B,A],[A,B]]:[[A,B],[B,A]]){
  if(u.zombie||!p.want[u.id]||firstLook)continue;
  this.mcConsiderStrike(u,v,p,d);
 }
 const f=fightOf(A.zombie?B:A),reach=f.reach||1;
 p.measure=bound?'bound':d>reach+1.2?'out':d>reach?'long':d>.55?'striking':'close';
};

/* ---- choosing a blow ------------------------------------------------------------------------------------------------ */
/* What he strikes with it, by what it is (EST): a knife stabs (the instinct, and the trained stab for the orbit), a
   frightened man slashes; a bayonet thrusts; a rifle is a butt stroke; everything with a head or an edge is swung; his
   fists punch. In a press, or too close for the head of a long thing, whatever has a point is thrust. */
function techFor(sim     ,u     ,key     ,v     ,d     ,fear     ){
 /* the minds may say (melee-steel.js, Steel 6.6: the way he holds it, or a thrust where there is no room to swing) */
 const TR=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('tech'):null;
 /* (The trial) bare-handed too, for the one thing a man with nothing in his hands does but punch: stamp a man down where
    he lies (melee-mind.js's hands) */
 if(key==null){if(TR){const t=TR.call(sim,u,{key,target:v,d,fear});if(t==='stamp')return t;}return'punch';}
 if(TR){const t=TR.call(sim,u,{key,target:v,d,fear});if(t)return t;}
 const o=OBJ[key];if(!o)return'punch';
 const ph=o.phys;
 if(key==='riflebutt')return'butt';
 if(key==='bayonet')return'thrust';
 if(o.kind==='knife')return fear>.6&&ph.edge?'cut':'thrust';
 /* (Cold steel 7.392) where his point has room on him (body.ts bodyPointFits): too near for it, it would start in him */
 if(d<ph.hit*.55&&ph.point&&ph.point.blade>.05&&(!sim.bodyPointFits||sim.bodyPointFits(u,key,v)))return'thrust';
 return'swing';
}
/* Where he aims. One of them stops only for its brain: a point goes for the orbit if he has the skill to put it there
   and for the middle of the face if not; a swing for the crown and the temple; a head on the ground is stamped or struck
   where it lies. The mind's rung may say otherwise. */
function aimFor(sim     ,u     ,key     ,tech     ,v     ,skill     ){
 const R=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('aim'):null;
 if(R){const a=R.call(sim,u,{target:v,key,tech});if(a)return a;}
 if(tech==='thrust')return skill>=.35?'eye':'face';
 if(tech==='punch')return'jaw';
 return'brain';
}
/* The height of a part on a figure above its feet (zbody.js's head on a standing figure: 1.512-1.80 m of 1.8, the orbits
   from .45 of it, the midface .25, the cranium .58; the neck 1.45 up; the trunk below). */
const HZ     ={brain:.79,eye:.515,face:.35,jaw:.12};
function partZ(sim     ,v     ,part     ,stand      ){
 const k=sim.bodyK?sim.bodyK(v):1,post=stand?'stand':v.posture;
 if(!stand&&(post==='prone'||v.bal&&(v.bal.mode==='down'||v.bal.mode==='falling')))return part in HZ?.14:.12;
 const H=(post==='crouch'?1.25:1.8)*k;
 if(part in HZ)return(1.512+.288*HZ[part])/1.8*H;
 if(part==='neck')return 1.48/1.8*H;
 if(part==='trunk')return 1.25/1.8*H;
 if(part==='forearm')return 1.15/1.8*H;
 if(part==='femur')return .7/1.8*H;
 if(part==='knee')return .5/1.8*H;               // Steel 6.6: a cut at the leg below a shield
 return 1.2/1.8*H;
}

/* ---- the body a blow meets (the 6.4 review) -------------------------------------------------------------------------
   The striking point is the plan's own: body.js's trajectory as it was made (P.bodyPointAt), carried with him as he
   moves and turns, off his aim by his own error across and up (plan.miss). The body is where it is at that moment: the
   game's figure as boxes in its own frame (wounds.js bodyVolumes: the head, chest, belly, the arms at its sides and the
   legs, by its size and posture). The blow lands where the point first enters one of them within C.sweep of the planned
   contact (the end of the strike, the start of the follow-through), so one that stepped aside as the axe came down is
   missed, and the drawn blow is the struck one. The angle off the surface is the point's path against the box's surface
   there, the box rounded as a body is (the normal of the ellipsoid through the point): a chop square on the crown lands
   full, the same chop on the side of the head glances, a flat swing that comes in high skims the top of it. A body on
   the ground is met (Cold steel 7.392) as one standing is, his boxes laid as he lies, and he bends to it (body.ts
   BM.stoop); with no path to follow, in plan, where it lies now (body.js planned from his standing shoulders, not bent
   over: B's to add), lying along its facing (EST: its head a hand's span high, its chest a forearm's). */
const SNAP=new WeakMap();
const LAY={
 stand:[['brain',0,0,.23,.23,1.51,.29],['chest',0,0,.28,.36,.96,.55],['abdomen',0,0,.27,.32,.64,.32],['arms',.02,.265,.16,.14,.85,.58],
  ['arms',.02,-.265,.16,.14,.85,.58],['legs',0,.105,.2,.15,0,.64],['legs',0,-.105,.2,.15,0,.64]],
 lie:[['brain',.62,0,.25,.25,0,.24],['chest',.23,0,.5,.36,0,.3],['abdomen',-.18,0,.32,.31,0,.26],['arms',.27,.25,.45,.14,0,.16],
  ['arms',.27,-.25,.45,.14,0,.16],['legs',-.62,.12,.58,.15,0,.18],['legs',-.62,-.12,.58,.15,0,.18]]
};
function lyingOf(v     ){
 if(v.posture==='prone')return true;
 const b=v.bal||v.mbal;
 return!!(b&&(b.mode==='down'||b.mode==='falling'));
}
/* Its boxes in its own frame: f forward, s to its left, z up from its ground; half-extents hf, hs (wounds.js's scaling) */
const SHB     ={head:[0,0,0],chest:[0,0,0],abdomen:[0,0,0]};
/* (Cold steel 7.392) the wound's own place and line, in his frame as he stands: where the steel met him (p), the surface
   there (n), and the line it leaves on his skin: the plane the steel cut through (an edge: its own line and the way it
   went; a point: its own line and its edge's way across it, edge down as a point is held, melee-figure.ts edgeOn) meets
   his skin along n x (axis x q), turned so that it runs toward a point's edge (the slit's sharp end) or the way an edge
   went (where a cut tails off). c: the cosine of its path to the surface; k: what made it; r: the part of him it met;
   down: met as he lay (p is then in his boxes as he lies), and then w, the world's point, and a, his facing then. */
function entryOf(m     ,mech     ,c     ,key     ,tg     ){
 const n=m.n,v=m.v,ax=m.ax||v,dot=(a     ,b     )=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const cr=(a     ,b     )=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const un=(a     )=>{const l=Math.sqrt(dot(a,a));return l>1e-6?[a[0]/l,a[1]/l,a[2]/l]:null;};
 let q     =v;
 if(mech==='stab')q=un([ax[2]*ax[0],ax[2]*ax[1],ax[2]*ax[2]-1])||un(cr(ax,[0,0,1]))||[1,0,0];
 let L=un(cr(n,cr(ax,q)));
 if(!L){const k=dot(q,n);L=un([q[0]-k*n[0],q[1]-k*n[1],q[2]-k*n[2]])||[0,1,0];}
 if(dot(L,q)<0)L=[-L[0],-L[1],-L[2]];
 const r3=(a     )=>a.map((x     )=>+(+x).toFixed(3));
 const e     ={p:r3([m.f,m.lat,m.zr]),n:r3(n),line:r3(L),c:+(+c).toFixed(3),mech,k:key,r:m.region,down:!!m.down&&!m.rest};
 if(e.down){e.w=r3([m.x,m.y,m.z]);e.a=+(+(tg&&tg.angle||0)).toFixed(4);}
 return e;
}
/* (Cold steel 7.392) one lying is struck where that part of him lies (mcStrike: his head, or his chest), low: bent and down
   on his heels (body.ts bodyLowReach), what he holds reaches so far. {at: the further of the two from him (world), short:
   how much nearer he must come to it, reach: from how far it does, now: how much short of the further he is as he faces
   (body.ts bodyLowShort, the bend bodyIntent will lay: more than 0, the blow cannot be laid from here)}; null: not lying, a
   stamp, or nothing to ask. Pure. */
function lowOf(sim     ,u     ,v     ,key     ,tech     ){
 if(!v||!u||!lyingOf(v)||!sim.bodyLowReach||tech==='stamp')return null;
 const D=DM(),a=v.angle||0,c=D.cos(a),s=D.sin(a),gh=sim.heightAt?(x     ,y     )=>sim.heightAt(x,y)||0:()=>0;
 let best     =null,now=-Infinity;
 for(const b of boxesOf(sim,v,true)){
  if(b.region!=='brain'&&b.region!=='chest')continue;
  const x=v.x+b.f*c+b.s*s,y=v.y+b.f*s-b.s*c;
  const z=(b.T?(b.z0+b.z1)/2:partZ(sim,v,b.region==='brain'?'brain':'trunk'))+gh(x,y)-gh(u.x,u.y),R=sim.bodyLowReach(u,key,tech,z);
  if(R==null)continue;
  const sh=Math.hypot(x-u.x,y-u.y)-R,nw=sim.bodyLowShort?sim.bodyLowShort(u,key,tech,{x,y,z}):null;
  if(nw!=null&&nw>now)now=nw;
  if(!best||sh>best.short)best={at:{x,y},short:sh,reach:R,now:0};
 }
 if(best)best.now=now;
 return best;
}
/* (From life 7.336) how far a man's front is from his middle, toward one who faces him: C.depth as he stands square, and a
   fighter's head is before his hips by his stance (body.ts bodyFront). A reach is measured to it. */
P.mcFront=function(v     ){return C.depth+(this.bodyFront?this.bodyFront(v):0);};
/* (From life 7.336) In reach: his reach and the slack it always had, to one standing square, and further by as much as the
   other's stance brings his front toward him. The one measure for throwing a blow, answering with one and opening the
   fight; his stopping place (meleeStandOff) lies C.slack + C.standIn - C.depth inside it (4 cm). */
P.mcInReach=function(v     ,der     ){return der.reach+C.slack+(this.mcFront(v)-C.depth);};
/* (Cold steel 7.392) a place on him as he stands, where it is now (T: his part's, body.ts bodyParts), and back */
function nowOf(T     ,p     ){const M=T.M,d0=p[0]-T.a0[0],d1=p[1]-T.a0[1],d2=p[2]-T.a0[2];
 return[T.a1[0]+M[0]*d0+M[1]*d1+M[2]*d2,T.a1[1]+M[3]*d0+M[4]*d1+M[5]*d2,T.a1[2]+M[6]*d0+M[7]*d1+M[8]*d2];}
function restOf(T     ,p     ){const M=T.Mi,d0=p[0]-T.a1[0],d1=p[1]-T.a1[1],d2=p[2]-T.a1[2];
 return[T.a0[0]+M[0]*d0+M[1]*d1+M[2]*d2,T.a0[1]+M[3]*d0+M[4]*d1+M[5]*d2,T.a0[2]+M[6]*d0+M[7]*d1+M[8]*d2];}
/* a way in his frame now, as he stands (turned back only: a surface's or a path's way) */
function wayBack(T     ,w     ){const R=T.R;const r=[R[0]*w[0]+R[3]*w[1]+R[6]*w[2],R[1]*w[0]+R[4]*w[1]+R[7]*w[2],R[2]*w[0]+R[5]*w[1]+R[8]*w[2]];
 const l=Math.sqrt(r[0]*r[0]+r[1]*r[1]+r[2]*r[2])||1;return[r[0]/l,r[1]/l,r[2]/l];}
/* a box carried with its part: as it stood (rest), and now: its middle where that place is, its half-sizes those of the box
   round it as it is turned (what the quick look asks; enterBox meets the turned box itself, in the part's own frame) */
function carry(bx     ,T     ){
 const c0=[bx.f,bx.s,(bx.z0+bx.z1)/2],h0=[bx.hf,bx.hs,(bx.z1-bx.z0)/2],M=T.M,c1=nowOf(T,c0),h1=[0,0,0];
 for(let i=0;i<3;i++)h1[i]=Math.abs(M[i*3])*h0[0]+Math.abs(M[i*3+1])*h0[1]+Math.abs(M[i*3+2])*h0[2];
 bx.rest={region:bx.region,f:c0[0],s:c0[1],hf:h0[0],hs:h0[1],z0:bx.z0,z1:bx.z1,df:0,ds:0,dz:0};
 bx.f=c1[0];bx.s=c1[1];bx.hf=h1[0];bx.hs=h1[1];bx.z0=c1[2]-h1[2];bx.z1=c1[2]+h1[2];
 bx.df=c1[0]-c0[0];bx.ds=c1[1]-c0[1];bx.dz=c1[2]-c0[2];bx.T=T;
}
function boxesOf(sim     ,v     ,down     ){
 const B=sim.bodyBox?sim.bodyBox(v):null,Bz=B?B.z:1,Bw=B?B.w:1,Bd=B?B.d:1,Bh=B?B.head:1;
 /* (Cold steel 7.392) with his body known (body.ts bodyParts), every box is laid as he stands and carried with the part of his
    body it is, turned and stretched with it: as he leans, crouches, falls, lies and gets up, his boxes are his body. Before,
    a man getting up (crouched, as the battle has it) was met on boxes seven tenths of his standing height, his head's half
    a metre above the head drawn; one falling on boxes laid as if already down along his facing, his head's in front of him
    where it was going behind. Without it, as before: */
 const BP=sim.bodyParts?sim.bodyParts(v,{}):null,dn=!!down&&!BP;
 const k=!BP&&!down&&v.posture==='crouch'?.7:1,out=[];
 /* (From life 7.336) a standing man's head and trunk are where his body has them (body.ts bodyShift), not over his feet: df, ds,
    dz, how far that box is off where it stands upright (his limbs' boxes are still as he stands) */
 const sh=!BP&&!down&&sim.bodyShift?sim.bodyShift(v,SHB):null;
 /* (Blows 7.80) a frame is struck on what it still has, as machines.js bodyVolumes draws it for a round: no head once its
    head is off, no arm or leg lost at its root (its left is s >= 0) */
 const mb=v.mech&&v.form!=='hound'&&sim.mechBody?sim.mechBody(v):null;
 for(const [region,fw,sd,len,wid,z,h] of dn?LAY.lie:LAY.stand       ){
  if(mb&&(region==='brain'&&mb.headOff||(region==='arms'||region==='legs')&&mb.limbs&&
   (mb.limbs[(sd>=0?'l':'r')+(region==='arms'?'a':'l')]||{}).lost==='root'))continue;
  const hd=region==='brain',fa=dn?Bz:hd?Bh:Bd,la=hd?Bh:dn?Bz:Bd,sa=hd?Bh:Bw,za=(dn?(hd?Bh:Bd):Bz)*k;
  const bx     ={region,f:fw*fa,s:sd*sa,hf:len*la/2,hs:wid*sa/2,z0:z*za,z1:(z+h)*za,df:0,ds:0,dz:0,T:null,rest:null};
  if(BP){carry(bx,BP[hd?'head':region==='chest'?'chest':region==='abdomen'?'abdomen':region==='arms'?(sd>=0?'lArm':'rArm'):(sd>=0?'lLeg':'rLeg')]);out.push(bx);continue;}
  const d=sh?(region==='brain'?sh.head:region==='chest'?sh.chest:region==='abdomen'?sh.abdomen:null):null;
  if(d){bx.df=d[0];bx.ds=d[1];bx.dz=k===1?d[2]:0;bx.f+=bx.df;bx.s+=bx.ds;bx.z0+=bx.dz;bx.z1+=bx.dz;}
  out.push(bx);
 }
 return out;
}
/* (Harness 6.8) his boxes as the blows meet them, for harness.js's gaps on a man lying (reads only) */
P.mcBoxesOf=function(v     ,down     ){return boxesOf(this,v,!!down);};
/* The first box the segment a -> b (its frame) enters, its boxes grown by sl: {box, tau (0..1 along it), p}. */
function enterBox(boxes     ,a     ,b     ,sl     ){
 let best=null;
 for(const bx of boxes){
  /* (Cold steel 7.392) a box carried with its part is met as it is, turned: the segment taken into the part's frame as he
     stands, where the box is square again (a place a share of the way along the one is the same share along the other) */
  const r=bx.T?bx.rest:bx,A=bx.T?restOf(bx.T,a):a,Bq=bx.T?restOf(bx.T,b):b;
  const lo=[r.f-r.hf-sl,r.s-r.hs-sl,r.z0-sl],hi=[r.f+r.hf+sl,r.s+r.hs+sl,r.z1+sl];
  let t0=0,t1=1;
  for(let k=0;k<3&&t0<=t1;k++){
   const d=Bq[k]-A[k];
   if(Math.abs(d)<1e-12){if(A[k]<lo[k]||A[k]>hi[k])t0=2;continue;}
   let u0=(lo[k]-A[k])/d,u1=(hi[k]-A[k])/d;if(u0>u1){const x=u0;u0=u1;u1=x;}
   if(u0>t0)t0=u0;if(u1<t1)t1=u1;
  }
  if(t0<=t1&&t0<=1&&(!best||t0<best.tau))best={box:bx,tau:t0,p:[a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0,a[2]+(b[2]-a[2])*t0]};
 }
 return best;
}
/* A man's part where the point entered, by its height in the box (zbody.js's figure: the head's parts from the chin, the
   neck from 1.45 m, the thigh below 0.85 m, the upper arm above 1.25 m and the forearm above 1.07 m, the knee 0.45-0.55 m) */
/* (From life 7.336) the joint of his body nearest the part a blow met (body.ts's joints): its momentum goes in there */
function jointOfPart(part     ,region     ,side     ){
 const L=side==='l'||side==='L';
 if(part in HZ)return'head';
 if(part==='neck')return'neck';
 if(part==='humerus')return L?'lEl':'rEl';
 if(part==='forearm'||part==='hand')return L?'lWr':'rWr';
 if(part==='femur'&&region==='legs'||part==='knee')return L?'lKn':'rKn';
 if(part==='tibia')return L?'lAn':'rAn';
 return region==='abdomen'?'pelvis':'chest';
}
function manPart(m     ){
 const b=m.box,f=clamp((m.zr-b.z0)/Math.max(1e-6,b.z1-b.z0),0,1);
 if(m.down)return m.region==='brain'?'brain':m.region==='arms'?'forearm':m.region==='legs'?'femur':'trunk';
 if(m.region==='brain')return f>=.58?'brain':f>=.45?'eye':f>=.25?'face':'jaw';
 if(m.region==='chest')return f>=.89?'neck':'trunk';
 if(m.region==='abdomen')return f>=.66?'trunk':'femur';
 if(m.region==='arms')return f>=.69?'humerus':f>=.38?'forearm':'hand';
 return f>=.86?'femur':f>=.7?'knee':'tibia';
}
/* Where the blow meets v: {x, y, z (world), zr (over its ground), f, lat (its frame), region, box, down, speed (m/s),
   cos (its path on the surface), dir (unit, world), t} or {miss, why ('the ground'|'checked'|null)}. */
P.mcMeet=function(u     ,v     ,plan     ,w0      ,w1      ){
 const D=DM(),gh=this.heightAt?(x     ,y     )=>this.heightAt(x,y)||0:()=>0,t=this.mcTime();
 const down=lyingOf(v),boxes=boxesOf(this,v,down),sl=C.touch;
 const miss=plan.miss||{across:0,up:0,along:0},A=plan.aimW||{x:v.x,y:v.y,z:partZ(this,v,'trunk')},F=plan.from||{x:u.x,y:u.y};
 const hx=A.x-F.x,hy=A.y-F.y,hl=Math.sqrt(hx*hx+hy*hy)||1,ex=hx/hl,ey=hy/hl;
 const ox=-ey*(miss.across||0),oy=ex*(miss.across||0),oz=miss.up||0;
 const va=v.angle||0,ca=D.cos(va),sa=D.sin(va),gv=gh(v.x,v.y),gu=gh(u.x,u.y);
 /* (Right-handed) his frame: lat to his left, (sin a, -cos a) in this world (x east, y south) */
 const loc=(x     ,y     ,z     )=>{const dx=x-v.x,dy=y-v.y;return[dx*ca+dy*sa,dx*sa-dy*ca,z-gv];};
 /* (Cold steel 7.392) one lying is met as one standing is, where the steel's own path first enters his body as it lies
    (below): body.ts bends a man to strike one on the ground. Without a path (the Motor's subset not in) it is met in
    plan as before; with one it had been, the blow landing the moment it was planned, the point by then at his aim in
    the middle of his head, 10 cm under where the battle said it met him (and, before he bent, 20-30 cm above it). */
 const sn=SNAP.get(plan);
 if(down&&!(sn&&this.bodyPointAt&&u._bp)){
  /* in plan: where he brings it down (his aim, moved with him, off by his error across and along), on what lies there now */
  const al=miss.along||0,x=A.x+u.x-F.x+ox+ex*al,y=A.y+u.y-F.y+oy+ey*al,q=loc(x,y,0);
  let best=null,br=Infinity;
  for(const b of boxes){const ef=(q[0]-b.f)/(b.hf+sl),es=(q[1]-b.s)/(b.hs+sl),r=ef*ef+es*es;if(Math.abs(ef)<=1&&Math.abs(es)<=1&&r<br){br=r;best=b;}}
  if(!best)return{miss:true,why:'the ground'};
  /* coming down onto it: square on its top, glancing toward its edges as a rounded thing's surface turns away */
  const ef=(q[0]-best.f)/best.hf,es=(q[1]-best.s)/best.hs,pr=best.T?restOf(best.T,[q[0],q[1],best.z1]):[q[0],q[1],best.z1];
  return{down:true,x,y,z:gv+best.z1,zr:pr[2],f:pr[0],lat:pr[1],region:best.region,box:best.T?best.rest:best,speed:plan.v,rest:!!best.T,
   cos:Math.sqrt(clamp(1-ef*ef-es*es,.05,1)),dir:[0,0,-1],t};
 }
 /* the points of the object followed: its striking point, and for a swing the rest of it beyond his hands (too close
    for the striking point, the blade's inner part or the haft meets the body first: a jammed blow) */
 const o=plan.obj&&OBJ[plan.obj]?OBJ[plan.obj].phys:null,swing=plan.tech==='swing'||plan.tech==='cut';
 const al=[null];
 /* (Cold steel 7.392) the object's lengths run from its butt, and a point of it is followed from his hands (body.ts
    bodyPointAt): each is taken from where his leading hand holds it (phys.grip). Measured from the butt they ran past
    the steel by that much: 20 cm past a katana's point, 1.05 m past a poleaxe's head. */
 const gp=o&&o.grip>=0&&o.grip<o.L?o.grip:0;
 if(sn&&o&&swing&&o.L>0){
  const lo=Math.max(.08,(o.grips||[]).reduce((m     ,g     )=>Math.max(m,(g.at||0)+(g.len||0)),0)-gp),hi=o.L-gp;
  for(let k=0;k<5;k++){const a=lo+(hi-lo)*k/4;if(Math.abs(a-o.hit)>.02)al.push(a       );}
 }
 let pt,tS=plan.tContact-(plan.T||.2);
 if(sn&&this.bodyPointAt&&u._bp){
  /* his arms on another intent since, and already moving to it before this one arrived: braked, it never got there */
  const sup=u._bp.plan;
  if(sup&&sup!==plan&&sup.t0!=null&&sup.t0<=t-1e-9)return{miss:true,why:'checked'};
  tS=sn.tS;
  pt=(tt     ,out     )=>{const bp=u._bp,a=bp.plan,g=bp.geo,s=bp.segs;bp.plan=sn.plan;bp.geo=sn.geo;bp.segs=sn.segs;
   try{for(let k=0;k<al.length;k++){const r=this.bodyPointAt(u,tt,al[k]);out[k]=r?r.p:null;}}finally{bp.plan=a;bp.geo=g;bp.segs=s;}};
 }else{
  /* no trajectory (the Motor's subset not in): a straight line through his aim at the blow's speed */
  pt=(tt     ,out     )=>{const k=plan.v*(tt-plan.tContact);out[0]=[A.x+u.x-F.x+ex*k,A.y+u.y-F.y+ey*k,A.z];};
 }
 /* w0, w1: a window of its own (HANDLERS.early's look a step ahead), else about the moment it is asked at */
 const t0=Math.max(tS,w0!=null?w0:t-C.sweep[0]),t1=w1!=null?w1:t+Math.min(C.sweep[1],Math.max(.02,(plan.recover||.2)*.5));
 if(!(t1>t0))return{miss:true,why:null};
 const n=clamp(Math.ceil((t1-t0)/C.sweepDt),4,60);
 let pa       =[],qa=[],ta=0;const raw       =[];
 for(let i=0;i<=n;i++){
  const tt=t0+(t1-t0)*i/n;pt(tt,raw);
  const qs       =raw.map(p=>p?loc(p[0]+ox,p[1]+oy,p[2]+gu+oz):null);
  if(i>0){
   let best     =null,bk=0;
   for(let k=0;k<qs.length;k++){if(!qs[k]||!pa[k])continue;const h     =enterBox(boxes,pa[k],qs[k],sl);if(h&&(!best||h.tau<best.tau)){best=h;bk=k;}}
   if(best){
    const dt=tt-ta,q     =qs[bk],p0       =pa[bk],vx=(q[0]-p0[0])/dt,vy=(q[1]-p0[1])/dt,vz=(q[2]-p0[2])/dt,sp=Math.sqrt(vx*vx+vy*vy+vz*vz)||1e-9;
    const b=best.box,e=best.p,br=b.T?b.rest:b,pr=b.T?restOf(b.T,e):[e[0]-b.df,e[1]-b.ds,e[2]-b.dz],zc=(br.z0+br.z1)/2,hz=(br.z1-br.z0)/2;
    /* the surface there: the normal of the rounded box through the point, as he stands; carried, it is turned to where the
       part is (by the inverse's transpose, as a surface's way goes under a stretch) */
    let nx=(pr[0]-br.f)/(br.hf*br.hf),ny=(pr[1]-br.s)/(br.hs*br.hs),nz=(pr[2]-zc)/(hz*hz);
    if(b.T){const Q=b.T.Mi,x0=nx,y0=ny,z0=nz;nx=Q[0]*x0+Q[3]*y0+Q[6]*z0;ny=Q[1]*x0+Q[4]*y0+Q[7]*z0;nz=Q[2]*x0+Q[5]*y0+Q[8]*z0;}
    const nl=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
    /* off the striking point: the mass it brings goes as the square of the speeds (a rotation: m·r² the same), and the
       part of the object that met it (its edge or head, or the haft or the hilt short of them) */
    const a=al[bk];let me=plan.me,haft=false;
    if(a!=null){
     const q0=qs[0],r0       =pa[0],s0=q0&&r0?Math.sqrt((q0[0]-r0[0])**2+(q0[1]-r0[1])**2+(q0[2]-r0[2])**2)/dt:sp;
     me=plan.me*clamp((s0/sp)*(s0/sp),.3,6);
     const z=strikeZone(o),ab=(a       )+gp;haft=!!z&&(ab<z[0]-1e-6||ab>z[1]+1e-6);
    }
    /* where it landed on him is said as he stands (the box where it stands upright, and the place in it), so what reads
       it (the part by its height, a harness's gaps) reads his body, not where his body was leaning */
    const b0=b.T?b.rest:b.df||b.ds||b.dz?{region:b.region,f:b.f-b.df,s:b.s-b.ds,hf:b.hf,hs:b.hs,z0:b.z0-b.dz,z1:b.z1-b.dz,df:0,ds:0,dz:0}:b;
    /* (Cold steel 7.392) for the wound's own line (HANDLERS.contact, entryOf): the surface there (n) and the way the
       object lay as it met him (ax), both in his frame; the path is v */
    const tm=ta+dt*best.tau;let ax     =null;
    if(sn&&this.bodyAxisAt&&u._bp){const bp=u._bp,a0=bp.plan,g0=bp.geo,s0=bp.segs;bp.plan=sn.plan;bp.geo=sn.geo;bp.segs=sn.segs;
     try{const w=this.bodyAxisAt(u,tm);if(w)ax=[w[0]*ca+w[1]*sa,w[0]*sa-w[1]*ca,w[2]];}finally{bp.plan=a0;bp.geo=g0;bp.segs=s0;}}
    /* for the wound, its surface, path and the object's way as he stands, with the place (rest: said in his standing frame) */
    const nn=[nx/nl,ny/nl,nz/nl],vv=[vx/sp,vy/sp,vz/sp],T=b.T;
    return{down,x:v.x+e[0]*ca+e[1]*sa,y:v.y+e[0]*sa-e[1]*ca,z:e[2]+gv,zr:pr[2],f:pr[0],lat:pr[1],region:b.region,box:b0,
     speed:sp,cos:Math.abs(vx*nx+vy*ny+vz*nz)/(nl*sp),dir:[(vx*ca+vy*sa)/sp,(vx*sa-vy*ca)/sp,vz/sp],t:tm,
     along:a!=null?a-o.hit:0,me,haft,n:T?wayBack(T,nn):nn,v:T?wayBack(T,vv):vv,ax:T&&ax?wayBack(T,ax):ax,rest:!!T};
   }
  }
  pa=qs;ta=tt;
 }
 return{miss:true,why:null};
};
/* The part of an object that strikes as it is meant to: a long blade its edge, a head on a haft its head, a club its
   barrel (EST, from the objects table's lengths); short of it is the haft or the hilt, which strikes as a thin bar. */
function strikeZone(o     ){
 if(!o||!(o.L>0))return null;
 /* a blade that is not at the far end (a spade's, an entrenching tool's: 6.4.1) has its edge about the striking point;
    m from the butt, as the record's lengths are (Cold steel 7.392: the striking point is from his hand, phys.grip on) */
 const h=o.hit+(o.grip>=0&&o.grip<o.L?o.grip:0);
 if(o.edge&&o.edge.len>=.15)return h>=o.L-o.edge.len-1e-6?[o.L-o.edge.len,o.L]:[h-o.edge.len/2-.04,h+o.edge.len/2+.04];
 if((o.head||0)>=.4&&o.headAt>0)return[o.headAt-.08,o.L];
 return[o.L*.5,o.L];
}
P.mcConsiderStrike=function(u     ,v     ,p     ,d     ){
 const t=this.time,f=fightOf(u);
 if(t<f.busyUntil||f.stuck||u.incapacitated||!u.alive)return;
 if(u.downUntil>t&&!(this.gripsOn&&this.gripsOn(u).length))return;
 const R=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('strike'):null;
 const key=this.meleeObjOf(u),skill=this.cqcSkillOf(u),fear=this.meleeFear(u);
 if(R&&R.call(this,u,{target:v,key,pair:p})===false)return;
 if(this.gripHandsFree&&this.gripHandsFree(u)<1)return;
 const tech=techFor(this,u,key,v,d,fear);
 const der=this.meleeDerive(u,key,tech);
 if(!der)return;
 f.reach=der.reach;
 /* the wind-up is part of the time it takes (6.4.1): none left once what he swings is raised and held (body.js 'ready'),
    what remains of it while it is going up, else about as long again as the blow itself (C.windK, EST from body.js's plans:
    a fire axe 0.6 s up for 0.48 s down, a bat 0.3 for 0.23); a thrust and a punch have none */
 const sw=tech==='swing'||tech==='cut'||tech==='butt',bp=u._bp,pl=bp&&bp.plan;
 const wind=!sw||!this.bodyIntent?0:pl&&pl.kind==='ready'&&bp.objKey===key?Math.max(0,pl.tContact-t):der.T*C.windK;
 const lat=Math.max(0,C.lat.base-C.lat.skill*skill+C.lat.fear*fear),lead=lat+wind+der.T;
 /* Timing (6.4.1): every man starts so that the blow lands as it arrives, judging when by how fast it grows in his eyes;
    his skill is how exact that judgment is (C.judge: one error a closing, kept until he strikes, so the untrained man is
    sometimes far too early and sometimes late enough to be inside his own weapon's head), and the frightened one starts
    too soon (EST). Before, the untrained man counted none of the closing and the trained one a third: the walker always
    came in past an axe's head, and only the haft landed. */
 const J=p.judge||(p.judge={});
 if(J[u.id]==null)J[u.id]=clamp(1+this.mcGauss(u)*(C.judge.sd0+(C.judge.sd-C.judge.sd0)*(1-skill)),0,2.5);
 /* his own coming on he knows, and it ends where he stops (meleeStandOff); the other's he judges */
 const vc=Math.max(0,p.vClose||0),vin=p.vIn&&p.vIn[u.id]!=null?Math.max(0,p.vIn[u.id]):vc,vown=Math.max(0,vc-vin);
 /* one coming on, he holds once it is within his reach and C.measure (meleeStandOff): his own way left is to there, and
    then his braking */
 const own=Math.min(vown*lead,vin>C.comingOn?Math.max(0,d-der.reach-C.measure)+vown*vown/(2*C.brake):Math.max(0,d-Math.max(.5,der.reach-C.standIn+this.mcFront(v))));
 const dPred=d-own-vin*lead*J[u.id]-(1-skill)*fear*.3;
 /* not in reach yet and not raised: raising it first costs nothing (the blow from the guard would make the same wind-up)
    and lets him time the blow from up there */
 /* (From life 7.336) "In reach" is measured as his stopping place is (meleeStandOff): to the other's front (mcInReach). It
    was measured to his middle, while the men now stop a front's depth further out: a man stood 3 cm beyond what he
    would throw from, and struck only as the other came onto him. */
 const inR=this.mcInReach(v,der);
 /* (Cold steel 7.392) one lying is in reach when what he holds gets down to both his head and his chest from here, bent as
    he faces (lowOf): one behind him, or off to his side, he must face first */
 const lw=lowOf(this,u,v,key,tech);
 const raise=sw&&this.bodyIntent&&d>inR&&!(pl&&pl.kind==='ready'&&bp.objKey===key);
 if(raise||dPred>inR||lw&&lw.now>0){
  /* not yet: what he swings he raises as it comes (6.4.1, body.js 'ready'), and holds it up, so that only the blow is
     left when it is in reach; his arms are not taken from anything else they are doing */
  /* ...and not while his hands are busy with a weapon (hands.js): the act has the arms until it is done */
  if(sw&&d<=der.reach+Math.max(C.readyAt,vc*C.readyT)&&this.bodyIntent&&!(RR.on===true&&t-(u._rrAt??-99)<RR.hold)&&!u.hands){
   if(!pl||t>=bp.until||pl.kind!=='ready'&&pl.kind!=='frame'&&pl.kind!=='grab'&&pl.kind!=='parry'&&pl.kind!=='brace'||pl.kind==='ready'&&bp.objKey!==key){
    this.bodyIntent(u,'ready',{obj:key,tech,target:{x:v.x,y:v.y,z:partZ(this,v,'brain')},line:'diag',arc:this.meleeArc(u,key,tech,'diag',t,v.id),skill,other:v.id});
    if(RR.on===true&&u._bp&&u._bp.plan&&u._bp.plan.kind==='ready')u._bp.readyFor=v.id;
   }
  }
  return;
 }
 delete J[u.id];
 this.mcStrike(u,v,p,key,tech,aimFor(this,u,key,tech,v,skill),t);
};

/* ---- the arc check (§4.3): how much of the chamber is clear of walls, a ceiling and bodies --------------------------- */
/* 6.5.1: the chamber is laid over the ground he stands on, in battles as in duels (S.meleeArcGroundModel; off, a battle
   measures it from nought as 6.5 did, and only a duel's raised ground is stood on) */
const AG=S.meleeArcGroundModel||(S.meleeArcGroundModel={on:true});
const FMM=S.meleeFairModel||(S.meleeFairModel={on:true});for(const L of [S.meleeSwitches,S.livingSwitches||(S.livingSwitches=[])])if(L&&!L.includes('meleeFairModel'))L.push('meleeFairModel');void FMM;
for(const L of [S.meleeSwitches,S.livingSwitches||(S.livingSwitches=[])])if(L&&!L.includes('meleeArcGroundModel'))L.push('meleeArcGroundModel');
/* Reckoning 6.7.2 (mcReleaseRaises, above): slack, m past the reach before the one it was raised for counts as gone; hold,
   s after a release before he raises again for the next (he can still strike one in reach). */
const RR=S.raiseReleaseModel||(S.raiseReleaseModel={on:true,slack:1,hold:1,stats:{released:0}});
for(const L of [S.meleeSwitches,S.livingSwitches||(S.livingSwitches=[])])if(L&&!L.includes('raiseReleaseModel'))L.push('raiseReleaseModel');
P.meleeArc=function(u     ,key     ,tech     ,line     ,at     ,other     ){
 const o=key&&OBJ[key]?OBJ[key].phys:null;
 if(!o||tech==='thrust'||tech==='punch')return null;
 const D=DM(),b=this.bodyOf?this.bodyOf(u):S.bodyOf(u),seg=b.seg;
 const R=.45*(seg.arm/.77)+o.hit,crouch=u.posture==='crouch';
 const pz=seg.shoulderH*(crouch?.78:1);
 const a=u.angle||0,fx=D.cos(a),fy=D.sin(a),rx=-fy,ry=fx;      // forward, and his right ((Right-handed) (-sin, cos) in this world)
 const Th=(tech==='cut'?1.3:tech==='butt'?1.6:2.4)*1.15;
 const indoors=this.indoors?this.indoors(u):false,ceil=indoors?C.ceiling:1e9;
 /* The chamber is over the ground he stands on. Measured from nought, a man on a rise higher than his shoulder swung
    inside the hill under him and found every arc closed: he could not strike, and the one coming at him walked in and
    took hold of him (6.5.1; the duel's roof and ledge found it first, 6.5). In a trench or a hollow it is the other way:
    the chamber is down among the walls he stands between, not a metre over them. */
 const g0=(AG.on||this.duelGround)&&this.heightAt?this.heightAt(u.x,u.y)||0:0;
 const n=C.arcRays;let clear=Th;
 for(let k=1;k<=n;k++){
  const th=Th*k/n,c=D.cos(th),s=D.sin(th);
  /* a point on the chamber's arc: from the line of the blow back over his shoulder (down: straight up and back;
     diag: up and to his right; flat: round to his right) */
  let x,y,z;
  if(line==='down'){x=u.x+fx*R*c;y=u.y+fy*R*c;z=pz+R*s;}
  else if(line==='flat'){x=u.x+(fx*c+rx*s)*R;y=u.y+(fy*c+ry*s)*R;z=pz;}
  else{const h=.7;x=u.x+(fx*c+rx*s*.7)*R;y=u.y+(fy*c+ry*s*.7)*R;z=pz+R*s*h;}
  let hit=z>ceil-.05;
  if(!hit&&this.ray)hit=!!this.ray({x:u.x,y:u.y,z:pz+g0},{x,y,z:z+g0});
  /* a body in the way of the wind-up: a friend at his shoulder, or another of them crowding in (not the one he swings
     at); a body's own breadth, 0.3 m (EST) */
  if(!hit&&this.menNear){
   const ids=this.menNear(x,y,.35,this._mcNear||(this._mcNear=[]));
   for(const i of ids){const w=this.units[i];if(w&&w!==u&&w.id!==other&&w.alive&&!w.editorRemoved){const dx=w.x-x,dy=w.y-y;if(dx*dx+dy*dy<.09){hit=true;break;}}}
  }
  if(!hit&&this.Z&&this.Z.open&&this.forInfectedNear)
   this.forInfectedNear(x,y,.35,(w     )=>{if(hit||w.id===other||!w.alive)return;const dx=w.x-x,dy=w.y-y;if(dx*dx+dy*dy<.09)hit=true;});
  if(hit){clear=Th*(k-1)/n;break;}
 }
 return clear;
};

/* ---- a blow, planned ----------------------------------------------------------------------------------------------- */
P.mcStrike=function(u     ,v     ,p     ,key     ,tech     ,part     ,at     ){
 const f=fightOf(u),skill=this.cqcSkillOf(u),fear=this.meleeFear(u);
 const zAim=partZ(this,v,part);
 /* where the part is: on one standing, over its feet; on one lying, where that part of it lies (its own boxes); the
    height in his frame, above his own ground (a man on a step strikes down at one below it) */
 const gh=this.heightAt?(x     ,y     )=>this.heightAt(x,y)||0:()=>0,down=lyingOf(v);
 let ax=v.x,ay=v.y,dzAim=0;
 /* (From life 7.336) on one standing whose body is known, where that part of him is now (his head forward in his stance,
    further as he leans into a blow of his own): he is aimed at where he is */
 /* (Cold steel 7.392) with his body known, the part's place as he stands (its height on his middle; a forearm's or a thigh's on
    the side of him nearer), carried to where that part of him is now (body.ts bodyParts), standing, crouched, falling,
    lying or getting up: the same carrying his boxes have (boxesOf) */
 const BPa=this.bodyParts?this.bodyParts(v,{}):null;
 if(BPa){
  const lim=part==='forearm'?'Arm':part==='femur'||part==='knee'?'Leg':null,D=DM(),a=v.angle||0,c=D.cos(a),s=D.sin(a);
  const zs=partZ(this,v,part,true),at=(T     )=>nowOf(T,[0,lim?T.a0[1]:0,zs]),W=(q     )=>[v.x+q[0]*c+q[1]*s,v.y+q[0]*s-q[1]*c];
  let q=lim?at(BPa['l'+lim]):at(BPa[part in HZ||part==='neck'?'head':'chest']);
  if(lim){const q2=at(BPa['r'+lim]),w1=W(q),w2=W(q2);if(Math.hypot(w2[0]-u.x,w2[1]-u.y)<Math.hypot(w1[0]-u.x,w1[1]-u.y))q=q2;}
  const w=W(q);ax=w[0];ay=w[1];dzAim=q[2]-zAim;
 }else{
 if(!down&&this.bodyShift&&part!=='forearm'&&part!=='femur'&&part!=='knee'){
  const sh=this.bodyShift(v,SHB),d=sh?(part in HZ||part==='neck'?sh.head:sh.chest):null;
  if(d){const D=DM(),a=v.angle||0,c=D.cos(a),s=D.sin(a);ax+=d[0]*c+d[1]*s;ay+=d[0]*s-d[1]*c;if(v.posture!=='crouch')dzAim=d[2];}
 }
 if(down){const b=boxesOf(this,v,true).find(x=>x.region===(part in HZ?'brain':'chest'));
  if(b){const D=DM(),a=v.angle||0,c=D.cos(a),s=D.sin(a);ax=v.x+b.f*c+b.s*s;ay=v.y+b.f*s-b.s*c;}}
 }
 /* a swing is laid to bring its head onto the near face of what it strikes, not its middle (6.4.1: aimed at the middle,
    the arc met the near face early and the haft a hand behind the head met it too) */
 if(!down&&(tech==='swing'||tech==='cut')){const dx=ax-u.x,dy=ay-u.y,dd=Math.hypot(dx,dy)||1,k=Math.min(C.aimIn,dd*.5)/dd;ax-=dx*k;ay-=dy*k;}
 /* (From life 7.336) a fist or a butt is laid on the near face too. It was sent to the middle of what it struck, as a point
    is: drawn, it stopped inside his head. A blunt thing stops at the surface (the body gives a little under it). */
 if(!down&&(tech==='punch'||tech==='butt')){const dx=ax-u.x,dy=ay-u.y,dd=Math.hypot(dx,dy)||1,k=Math.min(part in HZ?C.aimIn:C.depth-.02,dd*.5)/dd;ax-=dx*k;ay-=dy*k;}
 const target={x:ax,y:ay,z:zAim+dzAim+gh(ax,ay)-gh(u.x,u.y)};
 /* a gap he chose (melee-steel.js, Steel 6.6: the armpit, the groin, the eye-slit), laid off the part's middle in the
    other man's own frame: lat to his left, dz up */
 const AX=u._aimAt;
 if(AX){u._aimAt=null;if(AX.part===part&&!down){const D=DM(),a=v.angle||0,l=AX.lat||0;target.x+=D.sin(a)*l;target.y-=D.cos(a)*l;target.z+=AX.dz||0;}
  /* (Harness 6.8) on a man lying, a gap's place along him (harness.js S.harnessGapsOf's plan: f toward his head, s to his left) */
  else if(AX.part===part&&down&&AX.plan){const D=DM(),a=v.angle||0,c=D.cos(a),sn=D.sin(a);target.x=v.x+AX.plan.f*c+AX.plan.s*sn;target.y=v.y+AX.plan.f*sn-AX.plan.s*c;}}
 /* The line with the most room (a trained man looks for it; the untrained one swings his habit, diagonal, and his wind-up
    finds whatever is in the way) */
 let line='diag',arc=null;
 if(tech==='swing'||tech==='butt'||tech==='cut'){
  const aD=this.meleeArc(u,key,tech,'diag',at,v.id);
  arc=aD;
  if(skill>=.4&&aD!=null&&aD<1.6){
   const aF=this.meleeArc(u,key,tech,'flat',at,v.id),aW=this.meleeArc(u,key,tech,'down',at,v.id);
   if(aW!=null&&aW>arc){arc=aW;line='down';}
   if(aF!=null&&aF>arc){arc=aF;line='flat';}
  }
  if(arc!=null&&arc<1.2)C.stats.shortArcs++;
 }
 /* against a man the line is chosen (M1b, melee-men.js meleeLineFor): the side his guard leaves open, the room, and
    not again the line he has just turned aside; null leaves the habit above */
 let side;
 /* (The trial) a punch thrown with the hand the mind says (melee-mind.js's hands: the left when the right is broken) */
 if(tech==='punch'){const SR=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('side'):null;const s=SR?SR.call(this,u,{target:v,key,tech}):null;if(s==='L'||s==='R')side=s;}
 if(this.meleeLineFor&&(tech==='swing'||tech==='butt'||tech==='cut')){
  const L=this.meleeLineFor(u,v,key,tech,line,arc,skill,at);
  if(L){line=L.line;side=L.side;if(L.arc!==undefined)arc=L.arc;}
 }
 let plan=null;
 if(S.bodyMotor&&this.bodyIntent){
  plan=this.bodyIntent(u,'strike',{obj:key,tech,target,part,line,arc,skill,other:v.id,at,side});
  /* a swing his body cannot make from where he is (body.js plans no speed: a man lying, clubbing at a head on the ground)
     is no blow: the integrator's join at 6.4, where a plan with no contact time had reached the event heap */
  if(!plan||!Number.isFinite(plan.tContact)||!Number.isFinite(plan.tEnd))return null;
 }else{
  const der=this.meleeDerive(u,key,tech,{arc});
  if(!der)return null;
  const lat=Math.max(0,C.lat.base-C.lat.skill*skill+C.lat.fear*fear),t0=at+lat;
  const o=key&&OBJ[key]?OBJ[key].phys:OBJ.fist.phys;
  const sd=C.err.base+C.err.v*der.v*(1.15-skill)*(1+C.err.fear*fear);
  const rec=der.T*.6+.12+(o.m||0)*.06;
  plan={kind:'strike',tech,side:side||'R',hands:o.hands||1,obj:key,t0,T:der.T,tContact:t0+der.T,tEnd:t0+der.T+rec,v:der.v,me:der.me,
   E:der.E,reach:der.reach,chamber:der.chamber,lat,cue:t0-.18+.14*skill,err:sd,recover:rec,
   miss:{across:sd*this.mcGauss(u),up:sd*this.mcGauss(u),along:sd*.8*this.mcGauss(u)},
   edgeErr:(C.edgeSd.base-C.edgeSd.skill*skill+C.edgeSd.fear*fear*.35)*this.mcGauss(u),mine:true};
 }
 C.stats.plans++;
 /* the blow as planned: where it was aimed and from where (the world, then), and body.js's trajectory as it was made,
    which the contact follows (HANDLERS.contact, mcMeet) even if a later intent replaces it on his arms */
 plan.aimW=target;plan.from={x:u.x,y:u.y,a:u.angle||0};
 /* committed: his trunk keeps the facing he laid the blow out from until it has landed (its arc is laid about his feet;
    senses.js's deliberate turn, which wins over the turn toward his path: the 6.4 review, a man rushing in turned his
    trunk to his path while the blow was in the air, and it went where his trunk went) */
 if(!u.zombie){u._turnTo=u.angle||0;u._turnUntil=Math.max(u._turnUntil||0,plan.tContact+C.sweep[1]);}
 const bp=u._bp;
 if(bp&&bp.plan===plan&&bp.segs){const st=bp.segs.find((s     )=>s.ph==='strike');SNAP.set(plan,{plan,geo:bp.geo,segs:bp.segs,tS:st?st.t0:plan.t0});}
 f.plan=plan;f.reach=plan.reach;f.busyUntil=plan.tEnd;f.n++;
 p.plans[u.id]=plan;
 this.mcPush(plan.tContact,'contact',p.id,{by:u.id,on:v.id,part,tech,key,line,zAim,n:f.n});
 if(C.early.on&&!u.zombie&&SNAP.has(plan))this.mcPush(Math.max(this.mcTime(),SNAP.get(plan).tS),'early',p.id,{by:u.id,on:v.id,part,tech,key,line,zAim,n:f.n});
 this.mcPush(plan.tEnd,'ready',p.id,{by:u.id,n:f.n});
 return plan;
};
HANDLERS.ready=function(e     ){
 const u=ent(this,e.b.by);if(!u)return;const f=fightOf(u);
 if(f.n===e.b.n)f.plan=null;
};

/* ---- (Cold steel 7.392) it lands when it meets him --------------------------------------------------------------------
   A blow is planned to arrive at a moment (tContact), at the place he aimed at when he laid it out. The man it is aimed
   at moves meanwhile: a step in and the steel meets him well before that moment, and it was dealt with only then,
   the plan by then most of the way through him (a knife's point 28 cm past the skin in the picture before it, the
   wound a twentieth of a second late). So its path is followed from when it is launched, a step ahead at a time, on
   him where he is at each look; met within it, the contact is at the moment it met (marked early, so the planned one
   after it does nothing). Not met before the planned moment, that one looks about itself as before. */
HANDLERS.early=function(e     ){
 const B=e.b,u=ent(this,B.by),v=ent(this,B.on),t=e.t;
 const s=this._mc,p=s&&s.pairs.get(e.a);
 if(!alive(u)||!alive(v))return;
 const f=fightOf(u),plan=p&&p.plans[u.id];
 if(!plan||f.n!==B.n||plan._mcAt!=null||!(plan.tContact>t+1e-4))return;
 const E=C.early,t1=Math.min(t+E.dt,plan.tContact),m=this.mcMeet(u,v,plan,t-E.back,t1);
 if(m.miss){if(m.why!=='checked'&&t1<plan.tContact-1e-4)this.mcPush(t1,'early',e.a,B);return;}
 plan._mcAt=Math.max(t,m.t);C.stats.early++;
 this.mcPush(plan._mcAt,'contact',e.a,Object.assign({},B,{early:true}));
};

/* ---- contact ------------------------------------------------------------------------------------------------------- */
HANDLERS.contact=function(e     ){
 const P_=e.b,u=ent(this,P_.by),v=ent(this,P_.on),t=e.t;
 const s=this._mc,p=s&&s.pairs.get(e.a);
 if(!alive(u)||!v)return;
 const f=fightOf(u),plan=p&&p.plans[u.id];
 if(!plan||f.n!==P_.n)return;
 if(plan._mcAt!=null&&!P_.early)return;   // it met him early (HANDLERS.early) and was dealt with then
 C.stats.contacts++;
 const key=P_.key,o=key&&OBJ[key]?OBJ[key].phys:OBJ.fist.phys;
 const ev     ={kind:'contact',a:u.id,b:v.id,tech:P_.tech,obj:key,part:null,side:null,mech:null,E:null,depth:null,F:null,out:null,x:v.x,y:v.y,t,J:null,z:null,cover:null};   // J: the push it gave (N s); z: how high it met him (m); cover: what lay over the part
 if(!alive(v)){ev.out='miss';ev.why='down already';if(this.meleeEvent)this.meleeEvent(ev);return;}
 /* 1. the geometry: where the striking point goes about its planned contact, off his aim by his own error, and the
    first place it meets the body where the body is now (mcMeet); one that has stepped out of its path is missed */
 const D=DM(),miss=plan.miss||{across:0,up:0,along:0};
 const m=this.mcMeet(u,v,plan);
 if(m.miss){
  C.stats.misses++;ev.out='miss';ev.why=m.why||null;
  if(m.why!=='checked'){
   const dx=v.x-u.x,dy=v.y-u.y,d=Math.sqrt(dx*dx+dy*dy)||1;
   const J=plan.overreach||{x:dx/d*plan.me*plan.v*.25,y:dy/d*plan.me*plan.v*.25};
   if(this.bodyImpulse)this.bodyImpulse(u,'com',{x:J.x,y:J.y,why:'overreach'},t);
  }
  if(this.meleeEvent)this.meleeEvent(ev);
  return;
 }
 /* 2. what it met: the part where the point entered (the infected by zbody.js's figure, a man by the same heights) */
 const down=m.down;
 let part,side;
 ev.x=m.x;ev.y=m.y;
 if(v.zombie&&this.hitPart){
  /* (zbody.ts S.skullModel) in its head box, the part of the head its line meets, standing or lying (null when off) */
  const hd=m.region==='brain'&&this.zHeadPart?this.zHeadPart(v,[m.x,m.y,m.z],m.dir):null;
  const hp=hd?hd:down?this.hitPart(v,{x:m.x,y:m.y,z:m.z,energy:0,hitRegion:m.region,counted:true})
   :this.hitPart(v,{x:m.x,y:m.y,z:m.z,energy:0,hitRegion:m.region});
  part=hp.part;side=hp.side;
 }else{
  part=manPart(m);side=m.lat>=0?'l':'r';
  ev.region=m.region;
  /* Harness 6.8 (harness.js): a man lying in harness is struck in his parts as one standing is (the slit on his face) */
  if(down&&S.harnessLyingPart)part=S.harnessLyingPart(this,v,m,part);
 }
 /* the temple: a blow on the side of the head (EST: 4.5 cm off the midline); too close, the haft */
 if(part==='brain'&&Math.abs(m.lat)>.045)ev.why='temple';
 if(m.haft)ev.why='haft';
 /* 3. how it arrives: the striking point's own speed there, varied about his own (§4.7); the angle between its path
    and the surface it met (and a little finer than the boxes see, his own dice); the edge's truth */
 const vel=m.speed*(plan.mine||!plan.vVaried?clamp(1+C.vSd*this.mcGauss(u),.6,1.35):1);
 const th=Math.abs(D.acos(clamp(m.cos,0,1))+C.fine*this.mcGauss(u));
 const cosT=D.cos(Math.min(th,1.45));
 /* the struck part's mass (P.meleeStruckMass; (Blows 7.80) a frame's by its own mass, its joints held) */
 const mt=this.meleeStruckMass(v,part,down),me=m.me||plan.me;
 const mu=me*mt/(me+mt);
 const E=.5*mu*vel*vel;
 if(m){m.tech=m.haft?'haft':P_.tech;m.th=th;m.key=key;}   // what met him and how (harness.js: a gap lets a point in; past its skid it slides)
 /* (Blows 7.80) a frame of the Foundry is plated all over: a blade stops on it (coverCut, coverStab: plate); a lens has
    nothing in front of it (machines.js mechArmourAt: an optic's rating is 0) */
 const cover=v.zombie?zCover(this,v,part):v.mech?(part==='eye'?'bare':'plate'):this.coverAt?this.coverAt(v,coverPart(part),m,part):'sleeve';
 if(m.harnPart)part=m.harnPart;                // (Harness 6.8) the gap's own part: through a slit off his eyes, the cheek or the brow
 /* a man who read it coming in time braces his neck (§4.8): what he saw of the striker, his reaction, by his strength */
 let braced=0;
 if(!v.zombie&&HZ[part]!=null){
  const see=this.mcSeeing(v,u),rd=clamp(AN.base+(1-AN.base)*this.cqcSkillOf(v),0,1)*see;
  const lead=t-(plan.cue!=null?plan.cue:plan.t0!=null?plan.t0:t)-(AN.react+AN.choice*(1-rd));
  if(see>.05&&lead>=KO.lead)braced=clamp(see*(.5+.5*(this.bodyOf?this.bodyOf(v):S.bodyOf(v)).strength.index),0,1);
 }
 const res=this.meleeWound(key,m.haft?'haft':P_.tech,{E,v:vel,mu,cosT,edgeErr:plan.edgeErr||0,along:(miss.along||0)+(m.along||0)},part,cover,
  {target:v,down,side,temple:ev.why==='temple',region:ev.region||null,hands:o.hands||1,by:u,braced,area:m.haft?C.haftArea:null,harn:m.harn||null});
 if(th>1.1)res.glanced=true;
 res.dir=m.dir;res.at=[m.x,m.y,m.z];           // (Blows 7.80) the blow's line and where it met, for a frame's own parts (machines.js mechStruck)
 res.obj=key;                                  // what struck (zbody.ts zHeadStrike: a point's width, an edge's length)
 if(m.harn&&this.harnessStruck)this.harnessStruck(v,m,res,key,u);   // (Harness 6.8) what the blow did to what he wears
 ev.part=part;ev.cover=cover||null;ev.side=side==='l'?'L':'R';ev.mech=res.mech;ev.E=Math.round(res.E);ev.depth=+res.depth.toFixed(3);ev.F=Math.round(res.F);
 /* 4. into the body: the infected through their seam, men through seam 1 */
 /* (Cold steel 7.392) where it went into him and the line it left on his skin, in his frame as he stands (the boxes'), for
    the wound as it is drawn (melee-figure.ts drawWounds); and the blood left on the steel, by how far it went in */
 if(key!=null&&(res.mech==='stab'||res.mech==='cut')&&res.depth>.001&&m.n&&m.v){
  res.entry=entryOf(m,res.mech,cosT,key,v);
  const ph=OBJ[key]&&OBJ[key].phys;
  if(ph){
   const Lb=ph.grip>=0&&ph.grip<ph.L?ph.L-ph.grip:ph.L,W=u._bladeWet&&u._bladeWet.key===key?u._bladeWet:(u._bladeWet={key,from:Lb,len:0,t});
   /* m from its point: a point wet as far as it went in; an edge about where it struck, as wide as the cut was deep and
      a hand's breadth of edge more (EST) */
   if(res.mech==='stab'){W.from=0;W.len=Math.max(W.len,Math.min(Lb,res.depth));}
   else{const h=Math.max(0,Lb-ph.hit),bd=C.wet.edge+res.depth;W.from=Math.min(W.from,Math.max(0,h-bd/2));W.len=Math.max(W.len,Math.min(Lb,h+bd/2));}
   W.t=t;
  }
 }
 const wasAlive=alive(v);
 if(v.zombie)this.zStrike(v,part,res.E,res,u.id);
 else this.meleeWoundMan(v,res,u.id,key);
 /* (Blows 7.80) the fist takes back what it gave (P.meleeFistBack), whoever it landed on; the hand that struck is the
    blow's own plan's (a later intent may have replaced u._bp.plan); a stamp is a foot, not a fist */
 if(key==null&&P_.tech!=='stamp'&&res.mech==='blunt'&&res.F>0&&this.meleeFistBack)this.meleeFistBack(u,res,v,plan);
 /* the push: the blow's momentum, little of a cut's (EST: most of it goes into the cutting), along the striking point's
    path (a chop down onto the crown drives down, not back) */
 /* (From life 7.336) the blow that puts a man out sends him down as well (men-balance.ts keeps which way): only a man still in
    the fight was given it, so the one blow that felled a man moved him nowhere */
 const FI=S.fighter,imp=!!(FI&&FI.on&&FI.impact&&FI.impact.on);
 if((alive(v)||imp&&!down&&v&&!v.editorRemoved)&&this.bodyImpulse){
  const k=res.mech==='blunt'?1+C.rest:res.mech==='stab'?.8:.3,J=mu*vel*k*cosT;
  /* (From life 7.336) into the part it met, with its rise or fall, not level into his middle: body.ts keeps it for that
     joint (the drawn body's struck part takes J over its own mass: a head of 5.6 kg and 14 N·s leave at 2.5 m/s),
     and his balance takes it by its height above his ankles (a blow to the head tips him 1.6 times as far as the
     same blow to his middle). Every landed blow went to his middle: measured on the drawn body, a 2 to 3 kN fist on
     the jaw moved his head nowhere it was not already going. */
  const jn=!down&&imp?jointOfPart(part,ev.region,side):'com';
  ev.J=+J.toFixed(1);ev.z=+(+m.z).toFixed(2);
  this.bodyImpulse(v,jn,{x:m.dir[0]*J,y:m.dir[1]*J,z:m.dir[2]*J,p:[m.x,m.y,m.z],why:'blow'},t);
 }
 /* 5. what became of the object */
 /* snapped: the blade is gone from his hands, and falls (6.4.1: it was still drawn whole) */
 if(res.snapped){C.stats.snapped++;(u._mfBroken||(u._mfBroken={}))[key]=true;if(u.meleeObj===key||S.meleeBaseKey&&S.meleeBaseKey(key)===u.meleeObj){(u._mfBroken[u.meleeObj]=true);u.meleeObj=null;}
  if(u._bp&&u._bp.objKey===key){u._bp.objKey=null;u._bp.objIn=null;}u._mfDrop={key,at:t};}
 else if(res.bent){C.stats.bent++;(u._mfBent||(u._mfBent={}))[key]=true;}
 /* (Cold steel 7.392) how far into him it went along its own way: a point its wound's depth, an edge its depth over the
    cosine of its path to the skin (three times it at most: a glancing edge runs along him, not into him), a blow none.
    A limb taken off lets it go on through. Kept on the plan for melee-men.ts, which holds a man's blow its own time. */
 const IN=res.severed?{through:true}:m.t!=null?{t:m.t,s:res.mech==='stab'?res.depth:res.mech==='cut'?res.depth/Math.max(cosT,.35):0,
  along:m.along?o.hit+m.along:null}:null;
 plan._in=IN;
 if(res.stuck&&key){
  C.stats.stuck++;
  const b=this.bodyOf?this.bodyOf(u):S.bodyOf(u),str=b.strength&&b.strength.index||1;
  const until=t+C.free.base+C.free.weak*clamp(1-str*.6,0,1)+(alive(v)?0:C.free.corpse);
  f.stuck={key,in:v.id,until};f.busyUntil=Math.max(f.busyUntil,until);
  /* his hands stay where the blow left them while he works it free (6.4.1: it was drawn back overhead at once), the
     steel as far in as it went (Cold steel 7.392: it was held where the plan's strike would have ended) */
  if(IN&&!IN.through&&this.bodyInto&&u._bp&&u._bp.plan===plan)this.bodyInto(u,IN.t,IN.s,until,false,IN.along);
  else{
   /* his next plan chosen and not yet begun: the drawing's memory of this one goes in and stays (body.ts bodyIntoPrev) */
   if(IN&&!IN.through&&this.bodyIntoPrev)this.bodyIntoPrev(u,plan,IN.t,IN.s,IN.along);
   if(this.bodyHold)this.bodyHold(u,until);
  }
  this.mcPush(until,'free',p.id,{by:u.id,in:v.id,key});
 }else if(IN&&!IN.through&&this.bodyInto&&u._bp&&u._bp.plan===plan){
  /* landed: held a moment where it came to rest in him, then back to his guard (a blow on one of the infected ran on
     through it; melee-men.ts holds a man's blow on a man its own time and brings it back itself) */
  const k=res.mech==='stab'?C.into.stab:res.mech==='cut'?C.into.cut:C.into.blunt;
  this.bodyInto(u,IN.t,IN.s,0,true,IN.along,k);
 }else if(IN&&!IN.through&&this.bodyIntoPrev)this.bodyIntoPrev(u,plan,IN.t,IN.s,IN.along);   // landed on the plan he is leaving
 const killed=wasAlive&&!alive(v);
 ev.out=killed?'killed':res.snapped?'snapped':res.stuck?'stuck':res.glanced?'glanced':'landed';
 if(killed)C.stats.killed++;else C.stats.landed++;
 if(res.glanced)C.stats.glanced++;
 if(this.meleeEvent)this.meleeEvent(ev);
 if(res.snapped&&this.meleeEvent)this.meleeEvent({kind:'weapon',a:u.id,b:null,obj:key,out:'snapped',x:v.x,y:v.y,t});
};
/* A weapon stuck in a body comes out, or is lost with it (it walked off, or fell away, with the axe in it). */
HANDLERS.free=function(e     ){
 const u=ent(this,e.b.by),v=ent(this,e.b.in);if(!u)return;
 const f=fightOf(u);if(!f.stuck||f.stuck.in!==e.b.in)return;
 const far=!v||d2(u,v)>1.3;
 f.stuck=null;
 if(far||!alive(u)){
  u._mfLost={key:e.b.key,with:e.b.in,t:e.t,x:v?v.x:u.x,y:v?v.y:u.y};
  if(u.meleeObj===e.b.key||S.meleeBaseKey&&S.meleeBaseKey(e.b.key)===u.meleeObj)u.meleeObj=null;
  if(this.meleeDrop)this.meleeDrop({key:e.b.key,x:u._mfLost.x,y:u._mfLost.y,owner:u.id,t:e.t,in:e.b.in});
  if(this.meleeEvent)this.meleeEvent({kind:'weapon',a:u.id,b:e.b.in,obj:e.b.key,out:'dropped',why:'stuck in it',t:e.t});
 }
};

/* ---- what covers a part ------------------------------------------------------------------------------------------- */
function coverPart(part     ){
 return part==='forearm'?'forearm':part==='hand'?'hand':part==='humerus'?'upper':part==='neck'?'neck':
  part==='trunk'||part==='spine'||part==='pelvis'?'trunk':part==='femur'||part==='knee'||part==='tibia'?'leg':'face';
}
/* One of them wears what the person wore (FICTION, and the Looks & Kit stage's to draw): u.cover if it has one, else a
   townsman's clothes for the season; the head bare. */
function zCover(sim     ,v     ,part     ){
 const cp=coverPart(part);
 if(v.cover&&v.cover[cp])return v.cover[cp];
 if(cp==='face'||cp==='neck'||cp==='hand')return'bare';
 const season=S.settings&&(S.settings.environment==='winter'||S.settings.biome==='winter')?'winter':'summer';
 if(cp==='leg')return season==='winter'?'jacket':'jacket';
 return S.biteCover?S.biteCover('civilian',cp,season):'sleeve';
}
P.meleeCoverPart=coverPart;
/* What a struck part weighs as the blow meets it (HANDLERS.contact; the tests and probes read the same): a man's part
   (C.mass), his head braced by the ground he lies on (C.groundK). (Blows 7.80) A frame's part: a man's part's mass by the
   frame's own mass, its build being a man's shape (physique.js S.bodyBuilt); its joints held by its actuators, so its
   head as a man's when he braces his neck (KO.braced over KO.head), or as the ground holds it. The same holding its arm
   gets when it strikes (body.js: the thrust's coupling at its locked end). */
P.meleeStruckMass=function(v     ,part     ,down     ){
 const head=part in HZ||part==='neck';
 if(!v||!v.mech)return (C.mass[part]||5)*(down&&head?C.groundK:1);
 const b=this.bodyOf?this.bodyOf(v):S.bodyOf(v),BS=S.bodySizeModel,std=BS&&BS.std&&BS.std.mass>0?BS.std.mass:80;
 return (C.mass[part]||5)*(b.mass/std)*(head?Math.max(KO.braced/KO.head,down?C.groundK:1):1);
};

/* ---- wounds by mechanism (§4.8) ------------------------------------------------------------------------------------
   The body under each part, struck from the front or the side (EST unless cited): soft tissue before the bone, the bone
   and how thick, what lies past and where. The forearm raised in defence shows its ulnar border, the ulna just under the
   skin (the nightstick fracture), the flexor tendons and the radial and ulnar arteries 8 mm in (melee.md: past it the hand
   no longer grips); the chest wall 4.2 cm (CT studies), its tracks meeting a rib .42 of the time (injuries.js); the neck's
   vessels 1.5 cm under the skin; the orbit's roof a millimetre, the brain about 4.5 cm in. */
const ANAT     ={
 brain:{soft:.006,bone:{name:'skull',at:.006,thick:.007,point:70,pointTemple:22,skull:true},brainAt:.013,limit:.2},
 eye:{soft:.024,bone:{name:'orbital roof',at:.026,thick:.001,point:2},brainAt:.045,limit:.2,eye:true},
 face:{soft:.012,bone:{name:'maxilla',at:.012,thick:.006,point:15},brainAt:.08,limit:.2},
 jaw:{soft:.008,bone:{name:'jaw',at:.008,thick:.01,point:40},limit:.12},
 neck:{soft:.06,vessel:{at:.015,arterial:.6},bone:{name:'vertebra',at:.06,thick:.02,point:40},limit:.12},
 cspine:{soft:.03,bone:{name:'vertebra',at:.03,thick:.02,point:40},limit:.12},
 trunk:{soft:.042,bone:{name:'ribs',at:.012,thick:.012,point:6,meet:.42},organ:'chest',limit:.3},
 spine:{soft:.04,bone:{name:'vertebra',at:.04,thick:.03,point:40},limit:.3},
 pelvis:{soft:.04,bone:{name:'pelvis',at:.04,thick:.02,point:30},organ:'abdomen',limit:.3},
 humerus:{soft:.03,vessel:{at:.03,arterial:.1},bone:{name:'humerus',at:.03,thick:.025,point:30},limit:.1},
 /* the forearm's faces: skin and fascia, the tendons (extensors on the back, flexors on the front, 4-8 mm in), the radial and
    ulnar arteries near the wrist, then the muscle bellies over the bones; a blow on its raised ulnar border meets the ulna
    under the skin (its force, not this depth, decides the break: the nightstick fracture) */
 forearm:{soft:.004,tendon:.006,vessel:{at:.008,arterial:.35},bone:{name:'forearm',at:.015,thick:.015,point:25},limit:.08},
 hand:{soft:.003,tendon:.003,vessel:{at:.005,arterial:.15},bone:{name:'hand',at:.006,thick:.008,point:10},limit:.03},
 femur:{soft:.04,vessel:{at:.04,arterial:.25},bone:{name:'femur',at:.05,thick:.03,point:40},limit:.16},
 knee:{soft:.01,bone:{name:'knee',at:.01,thick:.03,point:30},limit:.12},
 tibia:{soft:.005,bone:{name:'tibia',at:.005,thick:.02,point:30},limit:.1}
};
MM.anatomy=ANAT;
S.meleeStrikeZone=(k     )=>k&&OBJ[k]?strikeZone(OBJ[k].phys):null;      // where along it the head is (grapple.js: too close for it)
const HEAD=new Set(['brain','eye','face','jaw']);
/* An edge's factor against tissue: its included angle (a thin edge parts tissue on less) and how sharp it is, against a
   sharp 25° reference (EST); held off true by φ it cuts worse, and past `flat` it is the flat that strikes. */
function edgeK(edge     ,phi     ){
 const g=Math.sqrt(Math.max(5,edge.angle)/25)*Math.max(.5,1+2.5*(.8-edge.sharp));
 return g*(1+2*(1-DM().cos(Math.min(Math.abs(phi),1.5))));
}
function pointK(pt     ){return Math.sqrt(Math.max(5,pt.angle)/30)*Math.max(.5,1+3*(.8-pt.sharp));}
/* (Harness 6.8) the arrowhead Williams's plate figures are for: a bodkin, slender and square, a centimetre across (EST) */
const BODKIN={sharp:.85,angle:20,width:.01};
function lerpLog(a     ,b     ,x0     ,x1     ,x     ){const D=DM(),f=clamp((D.ln(Math.max(x,1e-3))-D.ln(x0))/(D.ln(x1)-D.ln(x0)),0,1);return a+(b-a)*f;}

P.meleeWound=function(key     ,tech     ,hit     ,part     ,cover     ,opts     ){
 opts=opts||{};
 const o=key&&OBJ[key]?OBJ[key].phys:OBJ.fist.phys,A=ANAT[part]||ANAT.trunk;
 const E=Math.max(0,hit.E||0),cosT=hit.cosT!=null?hit.cosT:1,v=hit.v||0,mu=hit.mu||1;
 const V=opts.target||null,rnd=()=>V?this.mcRand(V):.5;
 const res     ={mech:'blunt',part,region:opts.region||null,side:opts.side||null,E,En:0,F:0,depth:0,coverStopped:false,bone:false,
  boneName:null,brain:false,vessel:undefined,tendon:false,organ:null,severed:false,stuck:false,snapped:false,bent:false,
  glanced:cosT<.45,Mtang:0,cover,mu,v,cosT,braced:opts.braced||0};
 const phi=hit.edgeErr||0;
 const edgeOn=o.edge&&(tech==='swing'||tech==='cut')&&Math.abs(phi)<C.flat;
 const pointOn=o.point&&tech==='thrust';
 let Fmax=0;
 if(pointOn){
  /* ---- a point ---- */
  res.mech='stab';
  const g=pointK(o.point),HN=opts.harn||null;
  let En,cc;
  /* Harness 6.8 (harness.js, the meeting's stack): through plate the work is to part the steel along the line the point
     takes, its thickness over the cosine of the angle (obliquity counted here once, not again as cos²), by Williams's law
     (55 J for 1 mm of mild steel struck square, as the thickness to the 1.6), the steel's quality, and the point's own
     shape against the bodkin those figures are for (EST); with what is under the plate after it. Past the angle its
     sharpness lets it bite at, it skids (and harness.js has already run it on along the plate). In a gap the point that
     slid there comes in square, with what the plate left it. */
  if(HN&&HN.plate){const th=DM().acos(clamp(cosT,0,1)),pt=o.point;En=E*(HN.Ek!=null?HN.Ek:1);
   if(S.harnessSkid&&th>S.harnessSkid(pt)){res.skid=true;res.glanced=true;cc=Infinity;}
   else{const sh=g/pointK(BODKIN)*Math.sqrt(Math.max(.004,pt.width||BODKIN.width)/BODKIN.width);
    cc=HN.plate.E1*DM().pow(HN.plate.t/Math.max(.2,DM().cos(th)),1.6)*HN.plate.q*sh+(HN.stab||0)*g;res.plateNeed=cc;}}
  else{En=E*(HN&&HN.square?1:cosT*cosT)*(HN&&HN.Ek!=null?HN.Ek:1);cc=(HN&&HN.stab!=null?HN.stab:C.coverStab[cover]!=null?C.coverStab[cover]:0)*g;}
  res.En=En;
  if(En<=cc){res.coverStopped=true;res.F=En/.005;Fmax=res.F;}
  else{
   En-=cc;En-=C.skinJ*g;
   /* (Harness 6.8, wrestle.js: a point pressed in, not struck, goes as far as the arms drive it and no further: opts.stroke) */
   const lim=Math.min(o.point.blade,A.limit,opts.stroke>0?opts.stroke:Infinity),R=C.Rpoint*g;
   let d=0;
   if(En>0){
    const b=A.bone,meets=b&&(b.meet==null||rnd()<b.meet);
    const toBone=meets?b.at:lim;
    const dd=Math.min(En/R,toBone,lim);d=dd;En-=dd*R;
    if(meets&&d>=b.at-1e-6&&d<lim){
     const need=(opts.temple&&b.pointTemple!=null?b.pointTemple:b.point)*g;
     Fmax=Math.max(Fmax,need/Math.max(.002,b.thick));
     if(En>=need){En-=need;d+=b.thick;res.bone=true;res.boneName=b.name;if(b.skull||b.name==='vertebra')res.stuck=true;
      const R2=(A.brainAt!=null&&d>=A.brainAt-1e-6?C.Rbrain:C.Rpoint)*g;const more=Math.min(Math.max(0,En)/R2,lim-d);d+=more;En-=more*R2;}
     else{res.boneName=b.name;res.boneStop=true;}
    }
    if(!meets&&b&&b.meet!=null)res.missedBone=true;
   }
   res.depth=Math.max(0,d);res.F=Math.max(Fmax,R);
  }
 }else if(edgeOn){
  /* ---- an edge ---- */
  res.mech='cut';
  /* heavy: it chops; a wedge: a thick head behind a blunt angle (an axe, a hatchet, a machete, a spade), whose cheeks the
     bone it has split closes on, so it sticks where it stops (a thin katana parts the bone and comes out) */
  const g=edgeK(o.edge,phi),heavy=(o.head||0)>=.4||o.m>=.5,wedge=heavy&&(o.head||0)>=.4&&o.edge.angle>=28;
  const share=tech==='cut'?C.slashShare:heavy?C.chopShare:(C.slashShare+C.chopShare)/2;
  let En=E*share*cosT*cosT;res.En=En;
  const cc=(opts.harn&&opts.harn.cut!=null?opts.harn.cut:C.coverCut[cover]!=null?C.coverCut[cover]:0)*g;   // (6.8: the stack's own, a strap and butted rings with it)
  if(En<=cc){res.coverStopped=true;Fmax=C.R0*g;}
  else{
   En-=cc;
   const R=C.R0*g,b=A.bone,lim=A.limit;
   let d=Math.min(En/R,b?b.at:lim,lim);En-=d*R;Fmax=R;
   if(b&&d>=b.at-1e-6&&En>0){
    const Rb=(b.skull?C.Rskull:C.Rbone)*g,need=Rb*b.thick;Fmax=Math.max(Fmax,Rb);
    if(En>=need){En-=need;d+=b.thick;res.bone=true;res.boneName=b.name;
     const Rp=(A.brainAt!=null?C.Rbrain:C.R0)*g,more=Math.min(Math.max(0,En)/Rp,lim-d);d+=more;En-=more*Rp;
     if(d<lim-1e-6&&(wedge||heavy&&more<C.stickWedge))res.stuck=true;
     if(d>=lim-1e-6&&(part==='forearm'||part==='hand'||part==='humerus'||part==='tibia'||part==='femur'))res.severed=true;}
    else{const into=En/Rb;d+=into;En=0;res.boneName=b.name;
     if(into>b.thick*.5){res.bone=true;}
     if(heavy&&into>.003)res.stuck=true;}
   }
   res.depth=Math.max(0,d);
  }
  res.F=Fmax;
 }else{
  /* ---- a blow (the flat of a blade, a club, a fist, a butt) ---- */
  res.mech='blunt';
  /* through armour (harness.js, Steel 6.6): a plate spreads the blow over what it covers, the padding under it gives
     in series with the body, and a padded helmet draws the blow out in time (C.coverBlunt by cover; none for cloth) */
  const CB=opts.harn&&opts.harn.blunt!==undefined?opts.harn.blunt:C.coverBlunt&&C.coverBlunt[cover];   // (6.8: a dent there has spent the padding)
  /* (Blows 7.80) a fist is a bare hand that punches; a stamp meets the part as a hard thing does (no boot's give is known) */
  let area=opts.area!=null?opts.area:o.blunt?o.blunt.area:40;const fist=key==null&&tech!=='stamp';
  /* (Blows 7.80) whose fist: a man's has its own soft face (C.kFist; in the fitted kFistFace and kFistLimb); a frame's is
     its plate (C.kPlate), a hard thing that meets a part as a club's face does, its plate in series */
  const U=opts.by||null,steel=fist&&!!(U&&U.mech),soft=fist&&!steel;
  if(CB&&CB.area)area=Math.max(area,CB.area);
  res.area=area;                               // cm2 (zbody.ts zHeadStrike: the face a plate of the skull is struck over)
  let k;
  if(HEAD.has(part)){
   if(part==='brain'||part==='eye'){const kS=lerpLog(C.kHead[0],C.kHead[1],10,40,area);k=1/(1/kS+1/C.kScalp);}
   else k=soft?C.kFistFace:C.kFace;
  }else if(part==='neck'||part==='cspine')k=C.kNeck;
  else if(part==='trunk'||part==='spine'||part==='pelvis')k=C.kTrunk;
  else k=soft?C.kFistLimb:C.kLimb;
  /* the fist's own give in series wherever it lands (6.4.1 put it on the neck and the trunk; (Blows 7.80) on the crown and
     the eye too: the skull and the scalp alone, 0.79 MN/m, made a forehead harder on the knuckles than a frame's plate,
     and a bare fist broke a skull at 9 to 12 kN) */
  if(soft&&(part==='neck'||part==='cspine'||part==='trunk'||part==='spine'||part==='pelvis'||part==='brain'||part==='eye'))k=1/(1/k+1/C.kFist);
  if(steel)k=1/(1/k+1/C.kPlate);
  if(CB&&CB.k)k=1/(1/k+1/CB.k);
  /* (Blows 7.80) a frame's part is its plate (C.kPlate, EST): what struck it meets that, in series with its own give (a
     man's fist, a frame's plate; a club's or a butt's own is not counted, as on a man) */
  if(V&&V.mech)k=1/((soft?1/C.kFist:steel?1/C.kPlate:0)+1/C.kPlate);
  if(CB&&CB.tau)res.tau=CB.tau;
  if(CB&&CB.absorb)res.absorbed=E*CB.absorb;     // what a helmet's lining crushes and keeps from the head (EST)
  const F=v*cosT*Math.sqrt(mu*k);res.F=F;Fmax=F;
  res.k=k;
  res.En=E*cosT*cosT;
  const b=A.bone;
  if(b){
   let Fb;
   if(b.skull)Fb=lerpLog(C.Fb.skull[0],C.Fb.skull[1],10,40,area);
   else if(b.name==='forearm')Fb=opts.braced?C.Fb.forearmBraced:C.Fb.forearm;
   else Fb=C.Fb[b.name]||3000;
   if(part==='eye'||part==='face')Fb=C.Fb.maxilla;
   /* the front of the neck: the column lies behind its soft front, which takes the blow first (6.4.1: a 3 kN punch broke a
      vertebra and the man could not breathe) */
   if(part==='neck')Fb*=C.neckSoft;
   if(F>=Fb&&!(V&&V.mech)){res.bone=true;res.boneName=b.skull?'skull':b.name;   // (Blows 7.80) a frame has no bones under its plate
    /* ribs: one for each time the force passes a rib's, no more than lie under the contact */
    if(b.name==='ribs'){const under=Math.max(1,Math.round(Math.sqrt(area)/C.trunkBlow.pitch));res.ribs=clamp(Math.floor(F/Fb),1,under);}}
  }
  /* the brain of one of them (FICTION, D4): only through a broken skull, by concentrated energy */
  if(V&&V.zombie&&(part==='brain'||part==='eye'||part==='face')){
   const BB=C.brainBlunt,broken=!!(V.zb&&V.zb.skullBroken),En2=res.En;
   const skullNow=res.bone&&(part==='brain'||part==='eye');
   if(skullNow||broken){
    if(area<=BB.small&&En2>=BB.E||broken&&(area<=BB.small?En2>=BB.brokenSmall:En2>=BB.brokenLarge)||En2>=BB.any||opts.down&&En2>=BB.ground)res.brain=true;
   }
   if(skullNow)res.skullBroken=true;
  }
 }
 /* ---- what lies past (the depth reached) ---- */
 if(res.mech!=='blunt'&&res.depth>0){
  if(A.brainAt!=null&&res.depth>=A.brainAt+C.brainDepth&&(res.bone||A.eye))res.brain=true;
  if(A.eye&&res.depth>.004)res.eye=true;
  if(A.tendon!=null&&res.depth>=A.tendon)res.tendon=true;
  if(A.vessel&&res.depth>=A.vessel.at)res.vessel=rnd()<A.vessel.arterial*(res.mech==='stab'?1:.8)?'arterial':'venous';
  else res.vessel=res.depth>.003?'venous':'capillary';
  if(A.organ&&res.depth>=A.soft){
   /* past the wall (melee.md §4.8: heart .22, great vessel .13, else lung; the abdomen an artery .15, else viscera) */
   const r=rnd();
   const chest=A.organ==='chest'&&(res.region==null||res.region==='chest');
   res.organ=chest?(r<.22?'heart':r<.35?'great vessel':'lung'):(r<.15?'artery':'viscera');
   res.vessel=res.organ==='heart'||res.organ==='great vessel'||res.organ==='artery'?'arterial':res.vessel==='arterial'?'arterial':'venous';
  }
 }else if(res.mech==='blunt')res.vessel=res.bone&&!HEAD.has(part)?'venous':undefined;
 /* ---- the object: the bending moment at its weakest section (the tang): the force met times how far off the centre of
    percussion it struck, and what the hands drive through it (EST) ---- */
 const M_=o.material;
 if(M_&&M_.yield&&key){
  const dHit=o.hit+(hit.along||0),cop=o.cop!=null?o.cop:o.hit;
  const tauW=(o.hands===2?50:25)*C.tangShare;
  const Mt=Fmax*Math.abs(dHit-cop)*.5+tauW;
  res.Mtang=Mt;
  if(Mt>M_.yield){if((M_.brittle||0)>=.5){res.snapped=true;res.stuck=false;}else res.bent=true;}
 }
 return res;
};

/* ---- the men's chain (seam 1) ---------------------------------------------------------------------------------------
   The part to the wound model's region and site (injuries.js INJ.sites), the side, whether the bone broke, the vessel;
   the severity (on the wound model's scale, about 1 serious and 2 not survivable) from the depth and what was opened
   (EST, the prototype's wound()): a skin cut .05, muscle up to .35 at 3 cm, a tendon .1 more, a vein .25, an artery in a
   limb .5 and in the neck or trunk .9, an organ .6 and the heart 1.2; a blow by its force and its break; a blow to the
   head by its energy (injuries.js reads the head). The neck is wounded as the chest's region (the 6.2 review: a neck is
   not a brain), with its vessel named. */
/* A blow to a man's head: knocked out or not, by its rotational acceleration (§4.8). The reduced mass's momentum, with
   restitution .2, changes the head's speed over a contact of 7 ms (EST); the head turns about the neck at α = a/r. How
   much of his body takes it is how braced he is: an unaware man's head alone (5 kg, r 0.09 m: Walilko's 58 g and 6,343
   rad/s² imply that radius), a man who read it coming at least 100 ms before (EST, the anticipatory neck contraction:
   Eckner et al. 2014, as recalled) locks head and neck to his upper trunk (toward 12.5 kg, the pivot lower, EST r 0.2 m),
   by his neck's strength (his strength index, EST). He is out on a logistic about 9,000 rad/s² (EST, spread 1,500), his
   own dice; how long is injuries.js's (INJ.out.blunt). So an Olympic punch puts an unaware man out about one time in
   seven, an aware and braced one almost never, and the unseen punch is the knockout. */
const KO=MM.knockout=Object.assign(MM.knockout||{},{head:5,braced:12.5,r:[.09,.2],tau:.007,e:.2,at:9000,spread:1500,lead:.1});
P.meleeKnockout=function(v     ,res     ,braced     ){
 const b=clamp(braced||0,0,1),m=KO.head+(KO.braced-KO.head)*b,r=KO.r[0]+(KO.r[1]-KO.r[0])*b;
 const mu=res.mu||0,vel=res.v||0,dv=(1+KO.e)*mu*vel*(res.cosT!=null?res.cosT:1)/m;
 const alpha=dv/(res.tau||KO.tau)/r,p=1/(1+DM().exp(-(alpha-KO.at)/KO.spread));
 return{alpha,p,ko:this.mcRand(v)<p};
};
const SITE     ={forearm:'forearm',hand:'wrist',humerus:'upper arm',femur:'thigh',knee:'knee',tibia:'shin'};
const JOINT     ={brain:'head',eye:'head',face:'head',jaw:'head',neck:'neck',cspine:'neck',trunk:'chest',spine:'chest',pelvis:'pelvis',
 humerus:'Sh',forearm:'El',hand:'Wr',femur:'Hip',knee:'Kn',tibia:'An'};
P.meleeWoundMan=function(u     ,res     ,by     ,key     ){
 if(!u||u.zombie||u.dead)return;
 /* (Blows 7.80) a frame: no flesh under the plate to bruise or bone to break, and no brain to put out. The blow meets the
    frame's own parts as a round does (machines.js P.mechStruck: the part and the side the melee found, its plate or its
    housing, a lens with nothing in front of it), and the frame keeps of it only what its plate's give stores at the peak,
    F^2 / 2 kPlate; the rest is in what struck it (the fist's own: P.meleeFistBack) */
 if(u.mech){
  if(this.mechStruck){
   const keep=res.mech==='blunt'&&res.F>0?res.F*res.F/(2*C.kPlate):0;
   this.mechStruck(u,{part:res.part,side:res.side,mech:res.mech,E:res.E,keep,F:res.F,dir:res.dir,at:res.at,owner:by});
  }
  return;
 }
 const part=res.part,side=res.side==='l'?'L':res.side==='r'?'R':(res.side||'R');
 let region;
 if(HEAD.has(part))region='brain';
 else if(part==='neck'||part==='cspine'||part==='spine')region='chest';
 else if(part==='trunk')region=res.region==='abdomen'?'abdomen':'chest';
 else if(part==='pelvis')region='abdomen';
 else if(part==='humerus'||part==='forearm'||part==='hand')region='arms';
 else region='legs';
 let sev;
 if(res.mech==='blunt'){
  if(region==='brain')sev=clamp((res.E-(res.absorbed||0))/300,.03,1.4);
  else if(part==='trunk'||part==='pelvis'){
   const TB=C.trunkBlow,c=res.F/C.kTrunk/TB.depth;
   sev=TB.bruise+TB.inner/(1+DM().exp(-(c-TB.c50)/TB.cs))+(res.bone?TB.rib*(res.ribs||1):0);
  }else if(part==='neck')sev=clamp(res.F/40000,.02,.25)+(res.bone?.35:0);   // bruised, winded, hurt: seldom more (EST)
  else sev=clamp(res.F/20000,.02,.4)+(res.bone?.35:0);
 }else{
  const d=res.depth;
  sev=d<.005?.05:.1+clamp(d,0,.03)*8;
  if(res.tendon)sev+=.1;
  if(res.vessel==='venous')sev+=.25;
  if(res.vessel==='arterial')sev+=region==='arms'||region==='legs'?.5:.9;
  if(res.organ)sev+=res.organ==='heart'?1.2:res.organ==='great vessel'?1:.6;
  if(res.bone)sev+=.3;
  if(res.severed)sev+=.6;
  if(res.coverStopped)sev=.02;
 }
 const J=JOINT[part]||'chest',joint=J.length===2?side.toLowerCase()+J:J;
 const ctx     ={part:joint,site:region==='arms'||region==='legs'?SITE[part]:region==='chest'?'chest wall':region==='abdomen'?'belly':undefined,
  side:region==='arms'||region==='legs'?side:undefined,bone:res.bone,vessel:res.vessel,depth:+res.depth.toFixed(3),
  energy:Math.round(res.E),force:Math.round(res.F),mech:res.mech,obj:key||null,ribs:res.ribs||undefined,entry:res.entry||undefined};
 if(part==='neck')ctx.site=undefined;
 /* a blow to the head: out or not by its rotational acceleration (request I-c1: injuries.js's headStruck reads ctx.ko) */
 if(res.mech==='blunt'&&region==='brain'&&res.mu){const k=this.meleeKnockout(u,res,res.braced);ctx.ko=k.ko;ctx.alpha=Math.round(k.alpha);}
 const cause=res.mech==='blunt'?'blunt':res.bone&&res.mech==='cut'?'chop':'blade';
 const Ein=res.mech==='blunt'&&region==='brain'&&res.absorbed?res.E-res.absorbed:res.E;   // what reached the head (harness.js)
 if(Ein!==res.E)ctx.energy=Math.round(Ein);
 this.woundWith(u,ctx,region,clamp(sev,.01,2),cause,Ein,by);
 /* the flexors cut: that hand no longer grips, and what it held falls (the weapon hand is the right, EST) */
 if(res.tendon&&(part==='forearm'||part==='hand')&&side==='R'){
  const k=this.meleeObjOf?this.meleeObjOf(u):null;
  if(k){const kb=S.meleeBaseKey?S.meleeBaseKey(k):k;u._mfLost={key:kb,t:this.time,x:u.x,y:u.y,why:'hand'};if(u.meleeObj===kb)u.meleeObj=null;
   if(u._bp&&u._bp.objKey===k){u._bp.objKey=null;u._bp.objIn=null;}u._mfDrop={key:k,at:this.time};
   if(this.meleeDrop&&k!=='riflebutt'&&k!=='bayonet')this.meleeDrop({key:k,x:u.x,y:u.y,owner:u.id,t:this.time});
   if(this.meleeEvent)this.meleeEvent({kind:'weapon',a:u.id,b:null,obj:k,out:'dropped',why:'tendons'});}
 }
};

/* ---- the infected's seam (z-store.js P.zStrike, empty until now) --------------------------------------------------- */
const REGION     ={brain:'brain',eye:'brain',face:'brain',jaw:'brain',neck:'chest',cspine:'chest',trunk:'chest',spine:'chest',
 pelvis:'abdomen',humerus:'arms',forearm:'arms',hand:'arms',femur:'legs',knee:'legs',tibia:'legs'};
const baseStrike=P.zStrike;
P.zStrike=function(h     ,part     ,J     ,tool     ,by     ){
 if(!on()||!h||!h.zombie||h.dead||!this.zInjure)return baseStrike?baseStrike.apply(this,arguments):undefined;
 const r=tool||{},zb=this.zBody(h),ZB=S.zbodyModel;
 /* (Cold steel 7.392) where a blade went into it, kept with its body (zbody.ts zb.cuts) for its wounds as drawn: the infected
    have no wound records, and the steel left nothing on them */
 if(r.entry){const L=zb.cuts||(zb.cuts=[]),d=+(+r.depth||0).toFixed(3);
  L.push({entry:r.entry,depth:d,time:this.time,mech:r.entry.mech,region:r.entry.r,severity:Math.min(1,.2+d/.06),bleed:0});
  if(L.length>C.cutsKept)L.shift();}
 const side=r.side==='r'||r.side==='R'?'r':'l';
 /* (zbody.ts S.skullModel) at the head, or a blade at the neck: the blow or the blade as structures, along its own line,
    in place of the brain rule above (meleeWound's r.brain); false when off */
 const atHead=part==='brain'||part==='eye'||part==='face'||part==='jaw'||r.mech!=='blunt'&&(part==='neck'||part==='cspine');
 if(atHead&&this.zHeadStrike&&this.zHeadStrike(h,part,r,by))return true;
 if(r.brain){
  const why=r.mech==='blunt'?'skull crushed':r.mech==='cut'?'cleaved into the brain':'blade into the brain';
  if(ZB&&ZB.stats){ZB.stats.hits++;ZB.stats.parts[part]=(ZB.stats.parts[part]||0)+1;}
  zb.lastPart={part,side,time:this.time,kind:r.mech||'blade'};
  this.stats.zombieHeadKills=(this.stats.zombieHeadKills||0)+1;
  this.zKill(h,why,'dropped',by);
  return true;
 }
 if(r.skullBroken)zb.skullBroken=true;
 if(r.tendon&&(part==='forearm'||part==='hand'))zb.arms[side].hand=false;
 const bones=ZB&&ZB.bones||{};
 const hp={region:REGION[part]||'chest',part,side,noBone:!r.bone,forceBone:!!r.bone&&!!bones[part]};
 let E=Math.max(0,J||0);
 if(hp.forceBone)E=Math.max(E,bones[part].frac/((ZB&&ZB.boneShare)||.55)+1);
 if(part==='brain')E=Math.min(E,((ZB&&ZB.skull)||150)-1);
 this.zInjure(h,hp,E,r.mech==='blunt'?'blunt':'blade',by);
 if(r.severed&&!h.dead){const L=hp.region==='legs'?zb.legs[side]:zb.arms[side];if(L){L.broken=true;L.cap=0;if('hand' in L)L.hand=false;}}
 return true;
};

/* ---- the near-scan's blow at one of them becomes an engagement ------------------------------------------------------
   melee.js's loop finds the nearest enemy in reach for every man and calls meleeAttack: for one of the infected, with the
   model on, that is a man who means to hit it, and the pair's own clock decides when, with what and where. Men against
   men stay the 6.1 exchange in battle until M1b; in the duel yard (where the weapons are judged) they fight here
   too, both meaning it: each blow a timed, physical race on a man's body (the knockout, the wound by mechanism), with
   neither yet reading the other's blow nor parrying it (M1b's, and the yard says so). */
/* ---- closing in: where he stops (6.4.1) -------------------------------------------------------------------------------
   ai-soldier.js's man going hand to hand sprinted at the other's feet and stopped at the old exchange's reach, so a man
   with an axe ran into its arms and only the haft could land. He stops where what he holds strikes (his own reach with
   it, a hand inside so it lands with the head), and comes the last of it at a walk (a man at a run cannot stop where he
   means to: he reads the distance as he comes, the measure). One coming on at him he lets come. */
P.meleeStandOff=function(u     ,v     ,d     ){
 if(!on()||!u||u.zombie||!v)return null;
 const key=this.meleeObjOf(u),tech=techFor(this,u,key,v,d,0),der=this.meleeDerive(u,key,tech);
 if(!der)return null;
 /* (Cold steel 7.392) one lying: he goes to where it lies until it is within what reaches it bent (lowOf), at a walk (at:
    the place to go to, ai-soldier.ts). He had stopped at his reach to one standing and struck at the ground short of
    it, or (when body.ts says it cannot be reached from there) not at all until it rose. */
 const lw=lowOf(this,u,v,key,tech);
 if(lw){const da=lw.short+lw.reach;return{stop:lw.reach,pace:da<lw.reach+C.measure?'walk':da<6?'run':null,at:lw.at};}
 const stop=Math.max(.5,der.reach-C.standIn+this.mcFront(v)),p=this.mcPairOf(u.id,v.id),vin=p&&p.vIn?p.vIn[u.id]||0:0;
 /* it is coming on: he holds his ground where he is and lets it come into his reach */
 if(vin>C.comingOn&&d<der.reach+C.measure)return{stop:Math.max(stop,d+.01),pace:'walk',hold:true};
 return{stop,pace:d<der.reach+C.measure?'walk':d<6?'run':null};
};
/* ---- raising it as it comes (6.4.1) ----------------------------------------------------------------------------------
   melee.js's scan finds an enemy only once he is in reach, and by then a walker coming on is a third of a second from his
   collar. A man holding something heavy to swing (a wind-up he cannot make in that time: an axe, a sledge, a Halligan, a
   spade), with nobody in reach, watches the nearest of them coming within his reach and C.readyAt: the pair is opened,
   and mcConsiderStrike has him raise it and hold it until it is in reach. In the yard the man he faces counts too. */
P.meleeReadyScan=function(u     ){
 if(!on()||!u||u.zombie||!alive(u)||u.incapacitated)return;
 /* (Speed 7.3, S.speedUpkeep) With no infected store open and no yard there is nobody below he could watch coming,
    and what is in his hands and how he would strike with it are only read (meleeObjOf, techFor with no one to strike:
    nothing moved or drawn), so the answer is known before they are asked: nothing. */
 if(SU.on&&!this.duelYard&&!(this.Z&&this.Z.open&&this.forInfectedNear))return;
 const key=this.meleeObjOf(u),O=key&&OBJ[key],yard=!!this.duelYard;
 const heavy=!!(O&&O.phys.m>=C.readyMass&&techFor(this,u,key,null,9,0)==='swing');
 /* (From life 7.336) The scan that calls this looks as far as the old exchange's table of reaches (melee.ts), and a man
    stops where what he holds strikes (meleeStandOff). With a sword, a mace, a baton or a spear that is further out than
    the scan looks: he stood at his striking distance with the fight never opened and never struck (two spearmen never
    had; with the stop measured to a man's front, as far out as a fist lands, the swords stopped too). So a man
    whose stopping place lies beyond the scan's reach looks as far as that himself. His reach with what he holds is
    worked out once (the fight's record), and a rifle, a knife or his fists, which the scan covers, cost nothing more. */
 let R=C.leave-.2;
 if(!heavy){
  const f=fightOf(u);
  if(f.openKey!==key){
   const der=this.meleeDerive(u,key,techFor(this,u,key,null,9,0)),arm=this.meleeWeapon?this.meleeWeapon(u):null;
   f.openKey=key;f.openR=der?der.reach-C.standIn+C.slack:0;f.openOld=arm?arm.reach+.35:0;
  }
  R=f.openR;                                          // and the front of whoever it is, below
  if(!(R>0)||!yard&&R+C.depth<=f.openOld)return;      // (the infected stand square: the scan has looked that far)
 }
 let best=null,bd=Infinity;
 const look=(v     )=>{
  if(!alive(v)||v===u||v.team===u.team||!v.zombie&&!yard)return;
  const d=d2(u,v);
  if(d<bd&&d<(heavy?R:R+this.mcFront(v))){bd=d;best=v;}
 };
 if(this.Z&&this.Z.open&&this.forInfectedNear)this.forInfectedNear(u.x,u.y,heavy?R:R+C.depth,look);
 if(yard)for(const v of this.units)look(v);
 if(best)this.meleeEngage(u,best,'near');
};
const baseAttack=P.meleeAttack;
P.meleeAttack=function(a     ,d     ){
 const yard=!!(this.duelYard&&a&&d&&!a.zombie&&!d.zombie);
 if(!on()||!a||!d||a.zombie||!d.zombie&&!yard)return baseAttack.apply(this,arguments);
 if(this.initMelee)this.initMelee(a);
 if(a.melee)a.melee.nextAt=this.time+C.scanEvery;
 const p=this.meleeEngage(a,d,'near');
 if(p&&yard)p.want[d.id]=true;
 return null;
};
/* In a fight: the old test, or a blow on its way, a grip on him or by him. */
const baseIn=P.inMelee;
P.inMelee=function(u     ){
 if(baseIn&&baseIn.call(this,u))return true;
 if(!on()||!u||!this._mc)return false;
 const f=u._mf;if(f&&(this.time<f.busyUntil+1||f.stuck))return true;
 return!!(this.gripsOn&&this.gripsOn(u).length);
};

/* ---- the rows touching a man (the crowd kernel's zc_contacts): a pair, in close measure, for the minds to see ------- */
const baseTouched=P.zTouched;
P.zTouched=function(r     ,u     ,q     ){
 if(baseTouched)baseTouched.apply(this,arguments);
 if(!on()||!u||!alive(u)||u.zombie||!this.Z)return;
 const h=this.Z.handle?this.Z.handle(r):null;
 if(h&&alive(h)){const p=this.meleeEngage(u,h,'contact');if(p&&p.why==='contact')p.measure='close';}
};

/* ---- answering one of them reaching for him (§4.5-§4.6, against a grab) ---------------------------------------------
   Its lurch is readable from the moment it starts (its arms come up, it leans in: GR.telegraph); he reads it if he can see
   it — the light on it and where it is in his field of view (§4.5) — after his reaction (.19 s, never trained away, more
   for fear and a little noise, his own dice). What he can do is what fits in the time left before its hands arrive: put
   his arms up (cover: it gets a sleeve, not his collar), step back or aside out of its reach, knock its arms aside with his
   hands (block), or hit it first with what he holds. He takes the one with the least expected harm by his own estimate,
   whose spread his skill narrows (§4.6); the untrained man covers or backs away. The minds may say otherwise
   (S.meleeRungs 'answer'). An answer that needs his feet moves him at its time (a placement, as a stagger is). */
const AN=MM.answer=Object.assign(MM.answer||{},{
 react:.19,choice:.07,fear:.04,sd:.03,      // s: simple reaction (Lewinski; the general order), Hick's share (Mori 2002), fear, noise
 base:.35,                                  // of the lurch an untrained man reads (a lumbering reach is plain to see)
 light:[.01,10],                            // lux: below the first nothing is read, above the second all (§4.5)
 field:{full:.985,half:.5},                 // cosines: within 10° of his gaze all, at 60° .4, behind him nothing (§4.5)
 cover:.12,step:.25,aside:.28,back:.35,side:.35,hand:{base:.12,skill:.1},   // s for arms up, a step back, a step aside; m of each; s for his hands
 cost:{back:.1,aside:.05,block:.1,strike:.1},harm:{grip:1,sleeve:.6},
 stats:{unseen:0,late:0,answered:0,kinds:{}}
});
/* What his eyes give him of v now: the light on it times where it is in his field of view (0..1). */
P.mcSeeing=function(u     ,v     ){
 const D=DM(),a=u.head!=null?u.head:u.angle||0,dx=v.x-u.x,dy=v.y-u.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6;
 const c=(dx*D.cos(a)+dy*D.sin(a))/d,F=AN.field;
 const field=c>=F.full?1:c>=F.half?.4+.6*(c-F.half)/(F.full-F.half):c>0?.4*c/F.half:0;
 if(field<=0)return 0;
 let light=1;
 if(this.luxAt){const E=this.luxAt(v),L=AN.light;light=E>=L[1]?1:E<=L[0]?0:(D.ln(E)-D.ln(L[0]))/(D.ln(L[1])-D.ln(L[0]));}
 return field*light;
};
P.mcAnswerReach=function(u     ,h     ,t0     ,tC     ,n     ,tele     ){
 if(!on()||!alive(u)||u.zombie||u.incapacitated)return null;
 const f=fightOf(u),see=this.mcSeeing(u,h);
 if(see<.05){AN.stats.unseen++;return null;}
 const skill=this.cqcSkillOf(u),fear=this.meleeFear(u);
 const reading=clamp(AN.base+(1-AN.base)*skill,0,1)*see;
 const tRead=t0+AN.react+AN.choice*(1-reading)+AN.fear*fear+AN.sd*Math.abs(this.mcGauss(u))-(tele||0)*reading;
 const tl=tC-tRead;
 if(tl<AN.cover*.5){AN.stats.late++;return null;}
 const held=!!(this.gripsOn&&this.gripsOn(u).some((g     )=>g.held===u.id&&g.what!=='haul'));
 const free=this.gripHandsFree?this.gripHandsFree(u):2,key=this.meleeObjOf(u);
 const sd=.25-.2*skill,est=(x     )=>clamp(x+sd*this.mcGauss(u),0,1);
 const dx=u.x-h.x,dy=u.y-h.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6,ux=dx/d,uy=dy/d;
 const opts=[{kind:'none',H:AN.harm.grip}];
 if(tl>=AN.cover)opts.push({kind:'cover',H:AN.harm.sleeve});
 const room=(x     ,y     )=>!(this.blocked&&this.blocked(x,y,.25));
 if(!held&&tl>=AN.step*.6&&room(u.x+ux*AN.back,u.y+uy*AN.back))
  opts.push({kind:'back',H:est(clamp(.5-(tl-AN.step)/.2,0,1))*AN.harm.grip+AN.cost.back});
 if(skill>=.25&&!held&&tl>=AN.aside*.6){
  /* (Right-handed) aside first the way the mirrored man had stepped, (uy, -ux) here, else the other */
  const sx=-uy,sy=ux,side=room(u.x-sx*AN.side,u.y-sy*AN.side)?-1:room(u.x+sx*AN.side,u.y+sy*AN.side)?1:0;
  if(side)opts.push({kind:'aside',side,H:est(clamp(.6-(tl-AN.aside)/.2,0,1))*AN.harm.grip+AN.cost.aside}       );
 }
 const hT=AN.hand.base+AN.hand.skill*(1-skill),ph=key&&OBJ[key]?OBJ[key].phys:null;
 if(skill>=.25&&free>=1&&tl>=hT)
  opts.push({kind:'block',hands:ph?(ph.hands===2?2:1):Math.min(2,free),H:est(clamp(.4-(tl-hT)/.15,0,1))*AN.harm.grip+AN.cost.block}       );
 let tech=null;
 if(key&&free>=1){
  tech=techFor(this,u,key,h,d,fear);
  const der=this.meleeDerive(u,key,tech),lat=Math.max(0,C.lat.base-C.lat.skill*skill+C.lat.fear*fear);
  const k=MM.grapple&&MM.grapple.stop&&MM.grapple.stop[OBJ[key].kind]||[.1,.2];
  if(der&&lat+der.T<tl+.05&&d<=this.mcInReach(h,der))opts.push({kind:'strike',H:(1-est(k[0]+k[1]*skill))*AN.harm.grip+AN.cost.strike});
 }
 let best     =opts[0];for(const o of opts)if(o.H<best.H)best=o;
 const R=S.meleeRungs&&S.meleeRungs.get?S.meleeRungs.get('answer'):null;
 if(R){const c=R.call(this,u,{other:h,tl,opts});if(c){const o=opts.find(x=>x.kind===c);if(o)best=o;}}
 AN.stats.answered++;AN.stats.kinds[best.kind]=(AN.stats.kinds[best.kind]||0)+1;
 if(best.kind==='none')return null;
 const A={to:h.id,n,kind:best.kind,at:tRead,hands:best.hands||0,side:best.side||0};
 if(best.kind==='cover')A.at=tRead+AN.cover;
 else if(best.kind==='block')A.at=tRead+hT;
 f.answer=A;
 if(best.kind==='back'||best.kind==='aside')this.mcPush(tRead,'answer',0,{by:u.id,to:h.id,n,tC});
 else if(best.kind==='strike'){
  const p=this.meleeEngage(u,h,'engage');
  if(p){p.want[u.id]=true;if(!(this.time<f.busyUntil))this.mcStrike(u,h,p,key,tech,aimFor(this,u,key,tech,h,skill),tRead);}
 }
 if(this.meleeEvent)this.meleeEvent({kind:'tech',t:tRead,a:u.id,b:h.id,tech:best.kind==='cover'||best.kind==='block'?'frame':best.kind==='strike'?tech:'flee',
  mech:null,out:null,x:u.x,y:u.y,why:best.kind});
 return A;
};
/* A step back or aside, made by the time its hands arrive as far as his time lets him (EST: a full step in AN.step s). */
HANDLERS.answer=function(e     ){
 const u=ent(this,e.b.by),h=ent(this,e.b.to);if(!alive(u)||!h)return;
 const A=u._mf&&u._mf.answer;if(!A||A.n!==e.b.n||A.to!==e.b.to)return;
 const frac=clamp((e.b.tC-e.t)/(A.kind==='back'?AN.step:AN.aside),0,1);
 const dx=u.x-h.x,dy=u.y-h.y,d=Math.sqrt(dx*dx+dy*dy)||1e-6,ux=dx/d,uy=dy/d;
 const mx=A.kind==='back'?ux*AN.back*frac:-uy*A.side*AN.side*frac,my=A.kind==='back'?uy*AN.back*frac:ux*A.side*AN.side*frac;
 const nx=u.x+mx,ny=u.y+my;
 if(this.blocked&&this.blocked(nx,ny,.23))return;
 u.x=nx;u.y=ny;if(this.menMoved)this.menMoved(u);
 A.at=e.t;
};

/* (Blows 7.80) A fist that lands takes back through itself the blow's peak force (Newton's third law): the force the melee
   put on the part, F = v cos(theta) sqrt(mu k), its k the fist and the part in series, whatever it landed on (a man, one
   of the infected, a frame). A hand's bones break past what they hold: a man's bare knuckles about 4.8 kN (EST: a man's
   hard punch to a jaw puts about 4 kN back into his hand, and seldom breaks it; bare-knuckle blows to the skull break
   the fifth metacarpal often enough to give it its name, the boxer's fracture). The fist's own give is most of k, so a
   plate is only a little harder than a jaw for that, but a frame's part has the frame's weight behind it and its joints
   held where a jaw has a head's 5 kg: past what the hand holds. A frame's fist is its plate: it keeps what its own give
   stores, F^2 / 2 kPlate, and its hand meets that as machines.js's frame meets a blow (P.mechStruck). */
const FB=MM.fistBack=Object.assign(MM.fistBack||{},{F:4800,stats:{blows:0,broken:0,maxF:0}});
P.meleeFistBack=function(u     ,res     ,v     ,plan     ){
 if(!u||u.zombie||!u.alive)return;
 /* the hand that struck: the blow's own plan's side ('L' or 'R'; a punch is the right's unless it says) */
 const pl=plan||(u._bp&&u._bp.plan),left=!!pl&&(pl.side==='L'||pl.side==='l');
 if(u.mech){
  /* its own hand meets its share as its frame meets a blow, counted apart (back: not a blow on it) */
  if(this.mechStruck&&res.F>0){
   const d=res.dir;
   this.mechStruck(u,{part:'hand',side:left?'l':'r',mech:'blunt',E:res.E,keep:res.F*res.F/(2*C.kPlate),F:res.F,dir:d?[-d[0],-d[1],-(d[2]||0)]:null,owner:v?v.id:null,back:true});
  }
  return;
 }
 FB.stats.blows++;if(res.F>FB.stats.maxF)FB.stats.maxF=Math.round(res.F);
 if(!(res.F>FB.F))return;
 FB.stats.broken++;
 /* a bone broken in his hand, as the melee books a broken bone in the arms (meleeWoundMan: F/20000 and 0.35 for the
    break); a closed break, the skin whole over it: what bleeds is the bruise's ooze under it (capillary), not a vein a
    tourniquet is for */
 const sev=clamp(res.F/20000,.02,.4)+.35,side=left?'L':'R';
 this.woundWith(u,{part:side.toLowerCase()+'Wr',site:SITE.hand,side,bone:true,vessel:'capillary',depth:0,energy:Math.round(res.E),force:Math.round(res.F),mech:'blunt',obj:null},
  'arms',sev,'blunt',Math.round(res.E*.2),null);
 if(u.alive)u.intent='Broke his hand on '+(v&&v.mech?'the frame':'him');
};

/* ---- seam 1's caller (hands-0, unchanged) -------------------------------------------------------------------------- */
P.woundWith=function(u     ,ctx     ,region     ,severity     ,cause     ,energy     ,owner     ){
 const outer=this._woundCtx;
 this._woundCtx=ctx||null;
 try{return this.addWound(u,region,severity,cause,energy,owner);}
 finally{this._woundCtx=outer||null;}
};
})(typeof globalThis!=='undefined'?globalThis:this);
